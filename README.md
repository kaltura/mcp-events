# 🤖 Kaltura Events MCP Server
A production-ready [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server for Kaltura Events Platform API.

## Table of Contents

- [Overview](#-overview)
  - [Tools](#tools)
  - [Resources](#resources)
- [Installation](#%EF%B8%8F-installation)
  - [Stdio Mode](#stdio-mode)
  <!-- - [HTTP Mode](#http-mode) # uncomment once auth-gateway is deployed..-->
- [Environment Variables](#%EF%B8%8F-environment-variables)

---

## ☰ Overview

MCP server for Kaltura's Event Platform API.


### Tools

| Domain | Tool | Description |
|--------|------|-------------|
| Events | `create-event` | Create a new virtual event with specified configuration |
| | `list-events` | Retrieve a list of events with filtering and pagination |
| | `update-event` | Modify existing event properties |
| | `delete-event` | Remove an event and its associated resources |
| | `duplicate-event` | Create a copy of an existing event with all its configurations |
| Sessions | `create-event-session` | Add a new session to an existing event |
| | `list-event-sessions` | Get all sessions for a specific event |
| | `update-event-session` | Update a session's properties and/or visibility |
| | `delete-event-session` | Permanently delete a session from an event |
| Event Users | `invite-event-user` | Invite a user to an event with specified roles |
| | `list-event-users` | List users registered for an event with filtering |
| | `update-event-user` | Update an event user's profile and roles |
| | `delete-event-user` | Remove a user from an event |
| Session Participants | `add-session-participants` | Add speakers or moderators to a session |
| | `update-session-participants` | Update role, order, or visibility of existing session speakers |
| | `list-session-participants` | List speakers and moderators for a session |
| | `remove-session-participants` | Remove speakers or moderators from a session |
| Media | `list-event-media` | List an event's media entries with filtering, sorting and pagination |
| | `update-event-media` | Update a media entry's name, description or visibility |
| | `delete-event-media` | Permanently delete a media entry from an event |
| Registration | `set-event-registration-status` | Open or close registration for an event |
| Custom Domains | `get-event-custom-domain` | Get an event's custom domain and verification status |
| | `list-allowed-custom-domains` | List the domain suffixes the account may use |
| | `set-event-custom-domain` | Assign or replace an event's custom domain |
| | `unset-event-custom-domain` | Remove an event's custom domain |



---

## 🗄️ Installation

### Stdio Mode

#### Claude Code CLI:

```bash
claude mcp add kaltura-events -s user -- docker run -i --rm -e KALTURA_KS ghcr.io/kaltura/mcp-events:latest
```
_Next time you open Claude make sure `KALTURA_KS` env var is **EXPORT'ed**, and that's it!_

<br/>

#### Manual / Claude Desktop
Add to `claude_desktop_config.json` and restart:
- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "kaltura-events": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "-e", "KALTURA_KS", "ghcr.io/kaltura/mcp-events:latest"],
      "env": {}
    }
  }
}
```


---

## ⚙️ Environment Variables

| Variable | Description | Default | Mode | Required |
|----------|-------------|---------|------|----------|
| `KALTURA_KS` | Kaltura Session token — passed at startup | — | stdio | yes |
| `KALTURA_ENV` | API environment: `NVP` (North America, default), `EU` (European region, IRP), `DE` (German region, FRP) | `NVP` | both | no |
| `KALTURA_PUBLIC_API` | Custom API base URL (overrides `KALTURA_ENV`) | — | both | no |
| `KALTURA_MCP_SERVER_PORT` | Port the HTTP server listens on | `3000` | http | no |

---

Made with ❤️ by Kaltura.

<!-- 

# For NVQ2 environment Server Setup
> claude mcp add --transport http events-mcp-nvq2 http://127.0.0.1:<SDM-PORT-OF-EVENTS-MCP-NVQ2>/mcp --scope user 

-->