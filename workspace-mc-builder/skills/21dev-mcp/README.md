# 21st.dev MCP Skill

Search and integrate UI components from [21st.dev](https://21st.dev) via Magic MCP.

## Setup

API key is pre-configured in `mcp-config.json`. No action needed.

## For Agents

Read `SKILL.md` for full instructions. TL;DR:

1. Use MCP tool `21st_magic_component_inspiration` with `{ "message": "your search query" }`
2. Review results
3. Install with `npx shadcn@latest add "URL"` or copy code directly

## Files

- `SKILL.md` — Agent instructions
- `mcp-config.json` — MCP server config (API key)
- `scripts/search.js` — CLI wrapper for quick searches
