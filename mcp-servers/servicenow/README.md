# ServiceNow MCP server for Copilot Cowork

Connects Copilot Cowork to your ServiceNow tickets, so you can use the prompts in **Get started with Service for Cowork** with your own service desk.

**Who should set this up:** someone in IT or a developer, working with your ServiceNow admin. Start with a ServiceNow development instance, not production.

## What Cowork can do with it

| Tool | Changes tickets? | What it does |
|---|---|---|
| `search_service_tickets` | No | Lists tickets with their full history, for one customer or all |
| `get_service_ticket` | No | Opens one ticket by number |
| `add_ticket_note` | **Yes** | Adds an internal note or a customer-visible comment. Off until you turn it on |

It works with ServiceNow **incidents**.

## How it fits together

Copilot Cowork → secure web address → this server → ServiceNow

Cowork sends an API key with every request. The server refuses anyone without it, then signs in to ServiceNow with its own account. **Everyone who uses the plugin sees tickets through that one account**, so give it only the access that all of them should have.

## Before you start

- [Node.js](https://nodejs.org) 20.6 or later
- A ServiceNow instance, and an admin who can create a user and an OAuth client
- Permission to upload a plugin to Cowork in your Microsoft 365 tenant
- For testing: the [Dev Tunnels command-line tool](https://learn.microsoft.com/azure/developer/dev-tunnels/get-started)

## Set it up

### 1. Prepare ServiceNow
1. Create a user just for this connection. Don't use an admin account.
2. Give it read access to incidents and to their notes and comments (the `sys_journal_field` table). Add write access to incidents only if you want Cowork to add notes.
3. Go to **System OAuth > Application Registry**, select **New**, and create an OAuth API endpoint for external clients. Keep the client ID and client secret for step 3.

### 2. Get the files
On the repository's main page, select **Code > Download ZIP**, extract it, and open a terminal in `mcp-servers/servicenow`.

### 3. Add your settings
**Windows:** run the setup script. It installs what's missing, creates your `.env` file with a new API key, and opens it for you.
```powershell
powershell -ExecutionPolicy Bypass -File .\setup.ps1
```
**Mac or Linux:**
```bash
npm install
cp .env.example .env
npm run new-key      # paste the result after MCP_API_KEY= in .env
```
Fill in the ServiceNow values in `.env`. Two optional settings limit what Cowork can reach:

| Setting | What it does |
|---|---|
| `TICKET_FILTER` | Shows only tickets that match a ServiceNow query, such as `assignment_group.name=Customer Support` |
| `ALLOW_WRITES` | `false` keeps the server read-only. `true` lets Cowork add notes |

### 4. Start the server
**Windows:** this also opens the tunnel and checks both connections.
```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1
```
**Mac or Linux:** run the server in one terminal and the tunnel in another.
```bash
npm start
```
```bash
devtunnel user login
devtunnel create                                   # shows your tunnel ID
devtunnel port create <tunnel-id> -p 3000 --protocol http
devtunnel access create <tunnel-id> -p 3000 --anonymous
devtunnel host <tunnel-id>
```
The first time, open the "Connect via browser" address from the tunnel window and select **Continue**.

"Anonymous" means Cowork can reach the address without a tunnel sign-in. The API key still protects your tickets.

To check the ServiceNow sign-in, replace the key with yours:
```bash
curl -H "x-api-key: YOUR_KEY" http://localhost:3000/check
```
You should see `"servicenow":"connected"`.

### 5. Register the API key with Microsoft 365
1. Open the [Teams Developer Portal](https://dev.teams.microsoft.com/tools) and go to **Tools > API key registration > New API key**.
2. Select **Add secret** and paste the `MCP_API_KEY` value from your `.env` file.
3. For **Base URL**, enter your server's `https://` address.
4. For **Target tenant**, select **Home tenant**. For **Target Teams app**, select **Any Teams app**.
5. Save, then copy the **registration ID**. It isn't the key itself.

### 6. Build the plugin and add it to Cowork
```bash
npm run build-plugin -- --url https://YOUR-ADDRESS --key-id YOUR-REGISTRATION-ID
```
Add `--name`, `--company` and `--website` to use your own details. This creates `servicenow-plugin.zip`. In the Copilot app, open **Plugins**, select the arrow next to **Add**, select **Upload**, and choose the file.

### 7. Try it
Start a new Cowork task:
> Show me my open service tickets and tell me which one to handle first.

The guide's prompts mention "Contoso Service Desk". Use your plugin's name instead.

## Before you use it for real work

- **Host it properly.** A dev tunnel is for testing. For daily use, run the server on a service your company approves, such as Azure App Service, and keep the settings in a secret store.
- **Review the access** with your ServiceNow and security teams.
- **Be careful with customer-visible comments.** ServiceNow may email them to the customer.
- **Stop the server and the tunnel** when you finish testing.
- **If the key leaks,** create a new one, update `.env` and the Developer Portal, and restart.

## If something doesn't work

| What you see | What to try |
|---|---|
| "The server can't start" | The message lists which settings are missing in `.env` |
| ServiceNow sign-in failed | Check the user, password, client ID and secret. Confirm the user isn't locked out |
| Tickets show, but their history is empty | The ServiceNow user can't read `sys_journal_field` |
| 401 in Cowork | The key in the Developer Portal doesn't match `.env`, or the base URL is different |
| 502 from the tunnel | The server isn't running, or the tunnel port isn't set to `http` |
| "This server is read-only" | Set `ALLOW_WRITES=true` in `.env` and restart |
| The plugin doesn't appear | Start a new task. If it's still missing, ask your admin whether custom plugins are allowed |
