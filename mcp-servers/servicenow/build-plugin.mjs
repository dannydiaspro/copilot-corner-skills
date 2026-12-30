// Builds the Cowork plugin package (servicenow-plugin.zip) for your server.
//   npm run build-plugin -- --url https://<your-address> --key-id <API key registration ID>
// Optional: --name "Service Desk" --company "Your company" --website https://yourcompany.com
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { parseArgs } from "node:util";
import { zipSync, strToU8 } from "fflate";

const { values: a } = parseArgs({ options: {
  url: { type: "string" }, "key-id": { type: "string" }, name: { type: "string", default: "Service Desk" },
  company: { type: "string", default: "Contoso" }, website: { type: "string", default: "https://www.contoso.com" },
} });
const stop = (m) => { console.error(m); process.exit(1); };
if (!a.url || !a["key-id"]) stop("Usage: npm run build-plugin -- --url https://<your-address> --key-id <API key registration ID>");
let url;
try { url = new URL(a.url); } catch { stop("--url isn't a valid address."); }
if (url.protocol !== "https:") stop("--url must start with https://");
if (a.name.length > 30) stop("--name must be 30 characters or fewer.");
const server = url.origin + "/mcp";

// Keep the same plugin ID between builds, so a new build updates the old one.
const at = (f) => new URL(f, import.meta.url);
if (!existsSync(at(".plugin-id"))) writeFileSync(at(".plugin-id"), randomUUID());
const v = { PLUGIN_ID: readFileSync(at(".plugin-id"), "utf8").trim(), COMPANY: a.company, WEBSITE: a.website.replace(/\/+$/, ""), NAME: a.name, SERVER_URL: server, KEY_ID: a["key-id"] };
const manifest = readFileSync(at("plugin/manifest.template.json"), "utf8")
  .replace(/{{(\w+)}}/g, (_, k) => JSON.stringify(v[k]).slice(1, -1));
JSON.parse(manifest);

const file = (f) => new Uint8Array(readFileSync(at("plugin/" + f)));
writeFileSync(at("servicenow-plugin.zip"), zipSync({
  "manifest.json": strToU8(manifest), "color.png": file("color.png"), "outline.png": file("outline.png"),
  "tools/servicenow-tools.json": file("tools/servicenow-tools.json"),
}));
console.log(`Created servicenow-plugin.zip for ${server}`);
