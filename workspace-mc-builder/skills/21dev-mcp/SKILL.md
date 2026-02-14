---
name: 21dev-mcp
description: "Search and use pre-built UI components from 21st.dev via Magic MCP server. Search only — no AI generation."
---

# 21st.dev Component Library (via Magic MCP)

Search and integrate beautiful, community-made UI components from [21st.dev](https://21st.dev).

## How It Works

This skill uses the **Magic MCP server** (`@21st-dev/magic`) which provides tools to search and fetch components. The MCP server is configured in `mcp-config.json` with the API key already set.

## Available MCP Tools

The Magic MCP server exposes these tools (call via `npx -y @21st-dev/magic@latest`):

### `21st_magic_component_inspiration`
Search for components by description. Returns matching components with preview URLs and metadata.

**Input:** `{ "message": "hero section with gradient background" }`
**Returns:** Component suggestions with code, dependencies, and install instructions.

### `21st_magic_component_builder` ⛔ DO NOT USE
AI-generates components. **Blocked** — we only use existing community components.

## Usage for Agents

### Step 1: Search for a component

Use the MCP tool directly:
```
Tool: 21st_magic_component_inspiration
Input: { "message": "responsive navbar with logo" }
```

Or run the wrapper script:
```bash
node skills/21dev-mcp/scripts/search.js "responsive navbar with logo"
```

### Step 2: Review results

The MCP returns component suggestions with:
- Component name and author
- Preview URL (e.g., `https://21st.dev/community/components/author/name/default`)
- Install command (usually `npx shadcn@latest add "URL"`)
- Source code
- Dependencies

### Step 3: Install the component

Use the install command from the results:
```bash
npx shadcn@latest add "https://21st.dev/r/author/component-name"
```

Or copy the source code directly into your project.

## Rules

- ✅ **Search** existing components — always check 21st.dev before building from scratch
- ✅ **Copy/install** components into project
- ✅ **Customize** after copying (keep `// Source: 21st.dev/...` comment)
- ⛔ **NEVER** use `21st_magic_component_builder` (AI generation)
- ⛔ **NEVER** generate components — only search and copy existing ones

## Configuration

API key is pre-configured in `mcp-config.json`. No setup needed.

To run the MCP server manually:
```bash
npx -y @21st-dev/magic@latest
```

Environment variable (already set):
```
API_KEY=<configured in mcp-config.json>
```

## Browse Components

- **All components:** https://21st.dev/community/components
- **By category:** Heroes, Buttons, Cards, Forms, Navigation, etc.
- **Best of the Week:** https://21st.dev/community/components/week/current

---

**Status:** 🟢 Ready
