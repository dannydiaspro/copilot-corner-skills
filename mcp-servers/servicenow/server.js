// ServiceNow MCP server for Copilot Cowork.
// Lets Cowork read ServiceNow tickets and, if you allow it, add notes to them.
// All settings come from environment variables. See .env.example and README.md.

import express from "express";
import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

// ---------------------------------------------------------------- Settings
const env = (k) => (process.env[k] || "").trim();
const INSTANCE = env("SNOW_INSTANCE").replace(/^https?:\/\//, "").replace(/\/.*$/, "");
const USER = env("SNOW_USER");
const PASS = process.env.SNOW_PASS || "";
const CLIENT_ID = env("SNOW_CLIENT_ID");
const CLIENT_SECRET = process.env.SNOW_CLIENT_SECRET || "";
const TICKET_FILTER = env("TICKET_FILTER").replace(/^\^+|\^+$/g, "");
const ALLOW_WRITES = env("ALLOW_WRITES").toLowerCase() === "true";
const API_KEY = env("MCP_API_KEY");
const PORT = Number(env("PORT") || 3000);
const HOST = env("HOST") || "localhost";

const problems = [];
for (const [name, value] of Object.entries({
  SNOW_INSTANCE: INSTANCE, SNOW_USER: USER, SNOW_PASS: PASS,
  SNOW_CLIENT_ID: CLIENT_ID, SNOW_CLIENT_SECRET: CLIENT_SECRET,
})) if (!value || /^your-/.test(value)) problems.push(`${name} is not set`);
if (API_KEY.length < 32) problems.push("MCP_API_KEY must be at least 32 characters (run: npm run new-key)");
// "^NQ" starts a separate query in ServiceNow, which would escape the filter.
if (/\^NQ/i.test(TICKET_FILTER)) problems.push("TICKET_FILTER can't contain ^NQ");
if (problems.length) {
  console.error("The server can't start. Fix these in your .env file:\n  - " + problems.join("\n  - "));
  process.exit(1);
}

// ------------------------------------------------- ServiceNow sign-in (OAuth)
let token = null;
let tokenExpiresAt = 0;
let refreshToken = null;

async function getToken() {
  if (token && Date.now() < tokenExpiresAt - 60_000) return token;
  const grant = refreshToken
    ? { grant_type: "refresh_token", refresh_token: refreshToken }
    : { grant_type: "password", username: USER, password: PASS };
  const res = await fetch(`https://${INSTANCE}/oauth_token.do`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ ...grant, client_id: CLIENT_ID, client_secret: CLIENT_SECRET }),
  });
  if (!res.ok && refreshToken) { // expired refresh token: sign in again once
    refreshToken = null;
    return getToken();
  }
  if (!res.ok) throw new Error(`ServiceNow sign-in failed (${res.status}). Check the SNOW_ values in .env.`);
  const json = await res.json();
  token = json.access_token;
  refreshToken = json.refresh_token || refreshToken;
  tokenExpiresAt = Date.now() + (json.expires_in || 1800) * 1000;
  return token;
}

async function snow(path, params = {}, options = {}) {
  const url = new URL(`https://${INSTANCE}/api/now/table/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, {
    method: options.method || "GET",
    headers: {
      Authorization: `Bearer ${await getToken()}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) throw new Error(`ServiceNow returned ${res.status} for ${path.split("/")[0]}.`);
  return (await res.json()).result;
}

// ----------------------------------------------------------------- Tickets
const FIELDS = [
  "number", "sys_id", "short_description", "description", "state", "priority", "contact_type",
  "company", "caller_id", "assigned_to", "opened_at", "follow_up", "due_date", "closed_at", "close_notes",
].join(",");

// "^" separates conditions in a ServiceNow query. Removing it from anything the
// model passes in means a search can never reach past TICKET_FILTER.
const safe = (s) => String(s).replace(/[\^\r\n]/g, " ").trim();
const TicketNumber = z.string().trim().regex(/^[A-Za-z]{2,10}\d{3,15}$/, "Use a ticket number such as INC0010001.");

async function attachTimeline(rows) {
  if (!rows.length) return rows;
  const journal = await snow("sys_journal_field", {
    sysparm_query: `elementINwork_notes,comments^element_idIN${rows.map((r) => r.sys_id.value).join(",")}^ORDERBYsys_created_on`,
    sysparm_fields: "element_id,element,value,sys_created_on",
    sysparm_limit: "2000",
  });
  const byId = {};
  for (const j of journal) {
    (byId[j.element_id] ||= []).push({
      type: j.element === "comments" ? "customer-visible comment" : "internal work note",
      at: j.sys_created_on ? `${j.sys_created_on} UTC` : null,
      text: j.value,
    });
  }
  for (const r of rows) r.timeline = byId[r.sys_id.value] || [];
  return rows;
}

function toTicket(raw) {
  const show = (f) => raw[f]?.display_value || null;
  const utc = (f) => (raw[f]?.value ? `${raw[f].value} UTC` : null);
  return {
    number: show("number"),
    customer: show("caller_id") || show("company"),
    company: show("company"),
    title: show("short_description"),
    description: show("description"),
    state: show("state"),
    is_open: !["6", "7", "8"].includes(String(raw.state?.value)),
    priority: show("priority"),
    channel: show("contact_type"),
    assigned_to: show("assigned_to"),
    opened_at: utc("opened_at"),
    follow_up_by: utc("follow_up"),
    due_by: utc("due_date"),
    closed_at: utc("closed_at"),
    resolution: show("close_notes"),
    timeline: raw.timeline || [],
  };
}

async function fetchRows({ customer, number, status = "all", limit = 25 }) {
  const parts = [];
  if (TICKET_FILTER) parts.push(TICKET_FILTER);
  if (number) parts.push(`number=${safe(number).toUpperCase()}`);
  if (customer) parts.push(`caller_id.nameLIKE${safe(customer)}^ORcompany.nameLIKE${safe(customer)}`);
  if (status === "open") parts.push("stateNOT IN6,7,8");
  if (status === "resolved") parts.push("stateIN6,7");
  const rows = await snow("incident", {
    sysparm_query: [...parts, "ORDERBYDESCopened_at"].join("^"),
    sysparm_fields: FIELDS,
    sysparm_limit: String(limit),
    sysparm_display_value: "all",
  });
  return attachTimeline(rows);
}

// ------------------------------------------------------------------- Tools
const ok = (data) => ({ content: [{ type: "text", text: JSON.stringify(data, null, 2) }] });
const run = (fn) => async (args) => {
  try { return ok(await fn(args)); }
  catch (e) { return { content: [{ type: "text", text: `Error: ${e.message}` }], isError: true }; }
};

function buildServer() {
  const server = new McpServer({ name: "servicenow-tickets", version: "1.0.0" });

  server.registerTool("search_service_tickets", {
    title: "Search service tickets",
    description:
      "List ServiceNow tickets, newest first, optionally for one customer. Each ticket includes the customer, " +
      "priority, owner, dates, state and full timeline of internal work notes and customer-visible comments. " +
      "All times are UTC. Several tickets from one customer may describe the same problem, and promises made " +
      "in the notes may not have been kept.",
    inputSchema: {
      customer: z.string().max(100).optional().describe("Customer name, a person or a company. Omit for all customers."),
      only: z.enum(["open", "resolved", "all"]).default("open").describe("Which tickets to return."),
      limit: z.number().int().min(1).max(100).default(25).describe("Maximum tickets to return."),
    },
    annotations: { title: "Search service tickets", readOnlyHint: true },
  }, run(async ({ customer, only, limit }) => {
    const tickets = (await fetchRows({ customer, status: only, limit })).map(toTicket);
    return { customer: customer || "all", count: tickets.length, may_be_more: tickets.length === limit, tickets };
  }));

  server.registerTool("get_service_ticket", {
    title: "Get one service ticket",
    description: "Get one ServiceNow ticket by number, with its full timeline of work notes and comments.",
    inputSchema: { number: TicketNumber.describe("Ticket number, e.g. INC0010001.") },
    annotations: { title: "Get one service ticket", readOnlyHint: true },
  }, run(async ({ number }) => {
    const [row] = await fetchRows({ number, limit: 1 });
    return row ? { found: true, ticket: toTicket(row) } : { found: false, number };
  }));

  server.registerTool("add_ticket_note", {
    title: "Add a note to a service ticket",
    description:
      "Add a note to a ServiceNow ticket. 'internal' is a work note the customer can't see. 'customer' is a " +
      "comment the customer can see and may be emailed. Only call this after the user has reviewed the exact " +
      "text. This changes the ticket.",
    inputSchema: {
      number: TicketNumber.describe("Ticket number, e.g. INC0010001."),
      note: z.string().trim().min(1).max(8000).describe("The note text, in plain sentences."),
      visibility: z.enum(["internal", "customer"]).default("internal")
        .describe("'internal' = work note, 'customer' = customer-visible comment."),
    },
    annotations: { title: "Add a note to a service ticket", readOnlyHint: false, destructiveHint: true },
  }, run(async ({ number, note, visibility }) => {
    if (!ALLOW_WRITES) return { updated: false, number, reason: "This server is read-only. An administrator can set ALLOW_WRITES=true." };
    const [row] = await fetchRows({ number, limit: 1 });
    if (!row) return { updated: false, number, reason: "No ticket found with that number." };
    if (row.timeline.some((t) => t.text.trim() === note)) {
      return { updated: false, number, reason: "This exact note is already on the ticket." };
    }
    const field = visibility === "customer" ? "comments" : "work_notes";
    await snow(`incident/${row.sys_id.value}`, {}, { method: "PATCH", body: { [field]: note } });
    return { updated: true, number, logged_as: visibility === "customer" ? "customer-visible comment" : "internal work note", note };
  }));

  return server;
}

// -------------------------------------------------------------- Web endpoint
const digest = (s) => createHash("sha256").update(s).digest();
const expected = digest(API_KEY);
function requireKey(req, res, next) {
  const bearer = (req.headers.authorization || "").match(/^Bearer\s+(.+)$/i)?.[1];
  const given = bearer || req.headers["x-api-key"] || "";
  if (timingSafeEqual(digest(String(given)), expected)) return next();
  res.status(401).json({ jsonrpc: "2.0", error: { code: -32001, message: "Missing or wrong API key" }, id: null });
}

const app = express();
app.disable("x-powered-by");
app.get("/health", (_req, res) => res.json({ ok: true }));
app.use(requireKey);
app.use(express.json({ limit: "1mb" }));

// Signs in to ServiceNow, so you can check the whole path. Needs the API key.
app.get("/check", async (_req, res) => {
  try { await getToken(); res.json({ ok: true, servicenow: "connected", writes: ALLOW_WRITES }); }
  catch (e) { res.status(502).json({ ok: false, servicenow: e.message }); }
});

const sessions = new Map(); // id -> { transport, lastUsed }
setInterval(() => {
  for (const [id, s] of sessions) if (Date.now() - s.lastUsed > 60 * 60_000) { sessions.delete(id); s.transport.close(); }
}, 10 * 60_000).unref();

app.post("/mcp", async (req, res) => {
  try {
    const id = req.headers["mcp-session-id"];
    let transport = id ? sessions.get(id)?.transport : undefined;
    if (id && !transport) return res.status(404).json({ jsonrpc: "2.0", error: { code: -32001, message: "Session not found" }, id: null });
    if (transport) sessions.get(id).lastUsed = Date.now();
    else {
      transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: () => randomUUID(),
        onsessioninitialized: (sid) => { sessions.set(sid, { transport, lastUsed: Date.now() }); },
      });
      transport.onclose = () => { if (transport.sessionId) sessions.delete(transport.sessionId); };
      await buildServer().connect(transport);
    }
    await transport.handleRequest(req, res, req.body);
  } catch (e) {
    console.error("Request failed:", e.message);
    if (!res.headersSent) res.status(500).json({ jsonrpc: "2.0", error: { code: -32603, message: "Internal error" }, id: null });
  }
});
const reuse = async (req, res) => {
  const s = sessions.get(req.headers["mcp-session-id"]);
  if (!s) return res.status(404).send("Session not found");
  s.lastUsed = Date.now();
  await s.transport.handleRequest(req, res);
};
app.get("/mcp", reuse);
app.delete("/mcp", reuse);

app.listen(PORT, HOST, () => {
  console.log(`ServiceNow MCP server is running at http://localhost:${PORT}/mcp`);
  console.log(`  Tickets : ${TICKET_FILTER ? "limited by TICKET_FILTER" : "every ticket this ServiceNow user can read"}`);
  console.log(`  Notes   : ${ALLOW_WRITES ? "Cowork can add notes" : "read-only"}`);
});
