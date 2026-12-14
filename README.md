# ClientFlow MCP — Interactive Client Onboarding Portals (Zero AI Inside)

> **Build a business that runs on Claude, with no AI inside it.**  
> Your customer's Claude builds the onboarding portal via **MCP (Model Context Protocol)**. **ClientFlow** hosts it live 24/7, lets you visually edit every step, collects real client intake & digital sign-offs, fires webhooks, and lets Claude query live submissions back.

## Why ClientFlow?
- **0% AI Inside the App**: No OpenAI, Anthropic, or LLM SDKs/keys anywhere in this codebase.
- **98% Gross Margin SaaS**: Customers bring their own Claude Pro/Team plan. You only pay for hosting.
- **What Claude Can't Do Alone**: Persistent branded `/p/[slug]` URLs, passcode protection, visual field editing, 24/7 client submissions & digital signatures, CSV export, and real-time webhooks.

---

## Quick Start (Local)

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Demo Studio Credentials
- **Email**: `demo@clientflow.app`
- **Password**: `demo1234`

---

## Connecting Claude via MCP

- **Remote MCP Endpoint (Streamable HTTP)**: `https://<your-domain>/api/mcp`
- **Workspace Demo API Key**: `cf_live_demo_9f8e7d6c5b4a3210`

### 1. Claude.ai (Web / Custom Connector)
1. Go to **Settings → Connectors → Add Custom Connector**.
2. Paste `https://<your-domain>/api/mcp`.

### 2. Claude Desktop (`claude_desktop_config.json`)
```json
{
  "mcpServers": {
    "clientflow": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://<your-domain>/api/mcp",
        "--header",
        "Authorization:Bearer cf_live_demo_9f8e7d6c5b4a3210"
      ]
    }
  }
}
```

### Available MCP Tools
- `create_portal` — Create & publish a multi-step onboarding portal (form fields, checklists, sign-off).
- `list_portals` — List all portals with view and submission counts.
- `get_portal` — Fetch full portal structure by ID or slug.
- `update_portal` — Update metadata, status, or steps.
- `add_portal_step` — Append a form, checklist, or sign-off step.
- `list_submissions` — Query real client submissions.
- `update_submission_status` — Mark submissions `in_review`, `approved`, or `needs_changes`.
- `get_portal_analytics` — View workspace KPIs and recent activity.

---

## Deploy to Vercel

1. Push this repo to GitHub and import into Vercel (`vercel --prod` or Vercel Dashboard).
2. No AI keys needed! Optionally set:
   - `DEMO_USER_EMAIL` (default: `demo@clientflow.app`)
   - `DEMO_USER_PASSWORD` (default: `demo1234`)
   - `SESSION_SECRET` (random 32+ char string)
   - `MCP_REQUIRE_AUTH=true` (if you want to require the Bearer key on `/api/mcp`)
