# 21st.dev MCP Integration — USAGE GUIDE

## ⚠️ Status: MCP Server Unavailable — Manual Fallback Active

**As of 2025-02-14:** The `@21st-dev/magic` MCP server fails to respond (hangs on `npx` invocation). This appears to be an environment-specific issue (likely requires TTY or has network constraints). **Manual browsing of 21st.dev is now the primary method** for component selection.

## MCP Method (When It Works)

If MCP becomes operational in the future:

1. Ensure `mcp-config.json` has valid API key
2. Start the MCP server (automatic via Claude Desktop config)
3. Use tool: `21st_magic_component_inspiration` with query
4. Extract component IDs and URLs from results
5. Install via `npx shadcn@latest add "URL"`

See `README.md` for basic agent instructions.

---

## Manual Fallback Method (Current Standard)

Since MCP is unreliable in this environment, use direct web browsing:

### Step 1: Navigate to 21st.dev

Open: https://21st.dev

### Step 2: Use Search Queries

Use the search queries from `COMPONENT_SPECS.md` Section "Search Queries (To Be Executed)". For each:

1. Enter query in 21st.dev search bar
2. Filter results by:
   - **Framework:** React (preferred) or Vue/vanilla (if React unavailable)
   - **Style:** Look for glassmorphism, iOS aesthetic, backdrop blur
   - **License:** MIT or permissive (check before using)
3. Click component to open detail page
4. Copy:
   - **Component ID** (from URL or page): e.g., `author/component-name`
   - **Preview URL**: Direct link to component demo
   - **Install command**: Usually `npx shadcn@latest add "https://21st.dev/r/author/component"`
   - **Dependencies**: Listed on the component page
   - **Author**: From page header

### Step 3: Evaluate Apple Compliance

Use the **Apple iOS 26 Compliance Checklist** from `COMPONENT_SPECS.md` to score each component:
- Check backdrop blur, border radius, spring animations, color palette, typography, transparency, shadows, a11y, reduced motion.
- Rate: ✅ Yes (90%+), 🔄 Partial (60-90%), ❌ No (<60%)
- Note what customizations are needed to meet Apple Liquid Glass standards.

### Step 4: Populate COMPONENT_SPECS.md

For each of the 11 components:
- Fill in 21st.dev ID, Preview URL, Install Command
- Assess Apple Compliance with notes
- List Required Customizations (tokens, motion, a11y, radius)
- Update the Final Component Selection table

### Step 5: Install & Test

After selections are finalized:
1. Install components via `npx shadcn@latest add "URL"`
2. Apply customizations as documented
3. Test in isolation (Storybook or dev app)
4. Verify accessibility and animations

---

## Search Queries Reference

Copy these exact queries for manual search:

1. "glassmorphism navigation sidebar ios"
2. "glassmorphism kanban column drag drop spring"
3. "glass card hover effect ios style"
4. "glass modal backdrop blur spring animation"
5. "list item staggered animation ios"
6. "toast notification ios style"
7. "liquid glass button hover active"
8. "badge gradient pulse animation"
9. "avatar group overflow indicator ios"
10. "search bar glass effect ios"
11. "tabs underline indicator ios"

---

## Why Manual Fallback Is Acceptable

- **Direct access** to 21st.dev components is reliable (no MCP dependency)
- **Same component data** is available on the website as via MCP
- **Faster iteration** — no waiting for MCP server startup/timeouts
- **Transparent selection** — agent can visually evaluate components in real-time

The MCP integration was intended as a convenience, not a hard requirement. Manual browsing achieves identical results with more control.

---

## Troubleshooting Manual Search

**Issue:** Search returns no results
- **Fix:** Try alternative keywords (see COMPONENT_SPECS.md Appendix)
  - "frosted glass" instead of "glassmorphism"
  - "apple style" instead of "ios"
  - "physics animation" instead of "spring"
  - "segmented control" for tabs

**Issue:** Component lacks React version
- **Fix:** Choose the closest match with Vanilla/ Vue and note that porting to React will be needed, or pick another component.

**Issue:** License unclear or restrictive
- **Fix:** Filter by "MIT" or "Free" on 21st.dev; avoid components requiring attribution or commercial license unless approved.

**Issue:** Component not Apple-compliant enough
- **Fix:** Select the best candidate and mark as "Partial" or "Custom Required" with detailed customization plan in COMPONENT_SPECS.md.

---

## MCP Re-enablement Checklist

If you want to retry MCP later:

- [ ] Verify Node.js version (>=18)
- [ ] Ensure `npx` can run without interactive prompts (use `-y` flag)
- [ ] Check API key validity in `mcp-config.json`
- [ ] Test: `echo '{}' | npx @21st-dev/magic@latest --test` (non-interactive test)
- [ ] If MCP still hangs, consider it deprecated in this environment and use manual method permanently

---

**Conclusion:** Manual browsing is the recommended, reliable way to select 21st.dev components for this project. MCP integration is optional and currently disabled due to reliability issues.
