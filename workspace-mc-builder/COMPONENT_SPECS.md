# COMPONENT_SPECS.md — Mission Control UI Components

**Status:** ⚠️ MCP SEARCH INCOMPLETE — Pending 21st.dev MCP server availability  
**Date:** 2025-02-14  
**Design System:** Apple Liquid Glass (iOS 26)  
**Source:** 21st.dev Community Components via Magic MCP  

---

## ⚠️ Important Note

**The 21st.dev MCP searches were attempted but failed due to server timeout/unavailability.** All searches using `node skills/21dev-mcp/scripts/search.js` returned either timeout or connection errors. This appears to be an infrastructure issue (MCP server not starting, network restrictions, or missing dependencies).

**Next steps required:**
1. Verify MCP server can start: `npx @21st-dev/magic@latest --version`
2. Check API key in `skills/21dev-mcp/mcp-config.json` is valid
3. Ensure Node environment can reach 21st.dev services
4. Once MCP is operational, rerun all searches below and populate component IDs

The following document contains:
- **Exact search queries** that must be used
- **Apple compliance evaluation criteria**
- **Component specifications structure** (to be filled after search)
- **Customization guidelines** (ready for use)
- **Reference table** (placeholders pending search)

---

## Search Queries (To Be Executed)

Run these commands **once MCP is functional** and capture the output:

```bash
# Navigation/Sidebar
node skills/21dev-mcp/scripts/search.js "glassmorphism navigation sidebar ios"

# Kanban column
node skills/21dev-mcp/scripts/search.js "glassmorphism kanban column drag drop spring"

# Task card
node skills/21dev-mcp/scripts/search.js "glass card hover effect ios style"

# Modal/Dialog
node skills/21dev-mcp/scripts/search.js "glass modal backdrop blur spring animation"

# Activity feed item
node skills/21dev-mcp/scripts/search.js "list item staggered animation ios"

# Toast notification
node skills/21dev-mcp/scripts/search.js "toast notification ios style"

# Button variants
node skills/21dev-mcp/scripts/search.js "liquid glass button hover active"

# Status badge
node skills/21dev-mcp/scripts/search.js "badge gradient pulse animation"

# Avatar group
node skills/21dev-mcp/scripts/search.js "avatar group overflow indicator ios"

# Input/Search
node skills/21dev-mcp/scripts/search.js "search bar glass effect ios"

# Tabs
node skills/21dev-mcp/scripts/search.js "tabs underline indicator ios"
```

For each search result, extract:
- Component name and 21st.dev ID (e.g., `glass-navigation-sidebar`)
- Author
- Preview URL
- Install command
- Dependencies

---

## Apple iOS 26 Compliance Checklist

When evaluating components, check **ALL** criteria:

| Criterion | Requirement | Why It Matters |
|-----------|-------------|----------------|
| **Backdrop Blur** | Must use `backdrop-blur-*` (md, lg, xl) on translucent elements | Core Liquid Glass effect, iOS 26 visual language |
| **Border Radius** | Cards: 12-16px; Large blobs: 20-24px; Pills: 9999px | Apple's rounded corner standards |
| **Spring Animations** | Use `type: "spring"` with stiffness 300-400, damping 20-30 | iOS physics feel, not linear/ease |
| **Color Palette** | iOS system colors (#007AFF, #34C759, etc.) or close variants | Brand consistency with Apple ecosystem |
| **Typography** | SF Pro or Inter; weights 400/500/600/700; line-height 1.2-1.5 | Apple's type hierarchy |
| **Opacity/Transparency** | 10-20% opacity on glass backgrounds; 20-40% border opacity | Frosted glass depth |
| **Shadows** | Soft, diffuse shadows with low spread; not harsh | Premium, elevated feel |
| **A11y** | Keyboard nav, ARIA labels, focus rings (subtle) | Accessibility mandatory |
| **Reduced Motion** | Respect `prefers-reduced-motion` | Accessibility compliance |

**Scoring:**
- **✅ Yes (90%+):** Component nearly compliant, minor tweaks needed
- **🔄 Partial (60-90%):** Requires significant customization but feasible
- **❌ No (<60%):** Not suitable — mark as "CUSTOM REQUIRED"

---

## Component Specifications Template

For each component, after search results are obtained, create a section like this:

---

### 1. Navigation/Sidebar

**21st.dev ID:** `[FILL AFTER SEARCH]`  
**Component Name:** `[FILL AFTER SEARCH]`  
**Author:** `[FILL AFTER SEARCH]`  
**Preview URL:** `[FILL AFTER SEARCH]`  
**Install Command:** `[FILL AFTER SEARCH]`  

**Status:** ⏳ Pending Search | ✅ Selected | ❌ Reject | 🔄 Custom Required

**Apple Compliance Assessment:**
- Backdrop blur: [Yes/No/Can add]
- Border radius: [e.g., 16px default, adjust to 12px]
- Spring animations: [Yes/No/Can add]
- iOS palette compatible: [Yes/No]
- A11y features: [List]

**Why Chosen:**  
[Explain selection criteria: matches Apple aesthetic, uses glassmorphism, supports iOS-style interactions]

**Required Customizations:**

- **Tokens:** Replace arbitrary colors with Apple CSS variables:
  ```css
  :root {
    --glass-bg: rgba(255, 255, 255, 0.1);
    --glass-border: rgba(255, 255, 255, 0.2);
    --ios-blue: #007AFF;
    --ios-gray: #8E8E93;
  }
  ```

- **Motion:** Add spring animations on hover/focus:
  ```tsx
  const springTransition = {
    type: "spring",
    stiffness: 300,
    damping: 25
  };
  ```

- **A11y:** Ensure keyboard navigation (Tab, Arrow keys), add `aria-label` to icon-only buttons, implement focus-visible styles.

- **Radius:** Increase to 12px minimum for cards; 20px for outer container if applicable.

**Dependencies to Install:**
```
[From search result: e.g., clsx, tailwind-merge, @radix-ui/react-dropdown-menu]
```

**Before (21st.dev default):**  
```tsx
// Example placeholder — replace with actual component code from 21st.dev
<Navbar className="bg-white/50 backdrop-blur">
  <NavItem>Home</NavItem>
</Navbar>
```

**After (Apple Customized):**
```tsx
// With Liquid Glass styling
<nav className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl">
  <NavItem 
    className="hover:scale-[1.02] transition-spring"
    aria-label="Dashboard"
  >
    Dashboard
  </NavItem>
</nav>
```

**Animation Variants to Use** (from vercel-aeb-design):
- `fadeInUp` for menu appearance
- `slideInRight` for sub-navigation
- Spring transitions for hover states

**Accessibility Requirements:**
- Keyboard navigable via Tab/Shift+Tab
- Arrow key navigation within menu items
- `aria-current="page"` for active item
- `role="navigation"` and `aria-label="Sidebar"`
- Focus ring: `focus-visible:ring-2 ring-ios-blue ring-offset-2`

---

Repeat for each component (2-11 below).

---

### 2. Kanban Column

**21st.dev ID:** `[FILL AFTER SEARCH]`  
**Component Name:** `[FILL AFTER SEARCH]`  
**Preview URL:** `[FILL AFTER SEARCH]`  
**Install Command:** `[FILL AFTER SEARCH]`  

**Apple Compliance Assessment:**
- Drag-drop physics: [spring-based?]
- Column styling: [glass effect?]
- Border radius: [check]
- A11y: [drag handlers, keyboard move?]

**Why Chosen:** Kanban is core to Dashboard (F2). Must feel fluid and iOS-like.

**Required Customizations:**
- Apply glass effect to column header and background
- Use spring animations for card movement during drag
- Ensure keyboard reordering (accessibility)
- Add status color indicators using iOS palette (blue for Todo, yellow for In Progress, green for Done)

**Dependencies:** dnd-kit or @hello-pangea/dnd (verify with component)

---

### 3. Task Card

**21st.dev ID:** `[FILL AFTER SEARCH]`  
**Preview URL:** `[FILL AFTER SEARCH]`  

**Apple Compliance Assessment:**
- Hover effect: [scale? shadow?]
- Glass styling: [backdrop-blur?]
- Border radius: [should be 12-16px]

**Customizations:**
- Add spring hover: `hover:scale-[1.02] transition-spring`
- Glass effect: `bg-white/10 backdrop-blur-md border border-white/20`
- Status badge: iOS color dots
- Assignee avatar: circular with border
- Priority indicator: subtle left border in iOS color

**A11y:** Card as button if clickable; `role="article"`; `tabIndex="0"`.

---

### 4. Modal/Dialog

**21st.dev ID:** `[FILL AFTER SEARCH]`  

**Apple Compliance Assessment:**
- Backdrop: [blur + dim?]
- Animation: [spring scale/fade?]
- Radius: [16-20px?]

**Customizations:**
- Backdrop: `bg-black/20 backdrop-blur-sm`
- Modal: `bg-white/10 backdrop-blur-xl border border-white/30 rounded-2xl`
- Open animation: spring scale from 0.95 to 1, fade in
- Close: spring scale down, fade out
- Cancel button: iOS blue; confirm: bold

**A11y:** `role="dialog"`, `aria-modal="true"`, focus trap, Escape key closes.

---

### 5. Activity Feed Item

**21st.dev ID:** `[FILL AFTER SEARCH]`  

**Apple Compliance Assessment:**
- Staggered animation: [yes?]
- List styling: [clean lines?]
- Timestamp: [subtle gray?]

**Customizations:**
- Vertical list with separator lines (iOS separator color)
- Staggered entrance using `stagger` variant from vercel-aeb-design
- Icons: SF Symbols or lucide-react with iOS colors
- Avatar: small, circular, border

**A11y:** `role="listitem"`, time element with `datetime`.

---

### 6. Toast Notification

**21st.dev ID:** `[FILL AFTER SEARCH]`  

**Apple Compliance Assessment:**
- Position: [bottom/top?]
- Animation: [slide + fade?]
- Glass effect: [translucent?]

**Customizations:**
- Position: bottom-center or top-right
- Style: `bg-white/20 backdrop-blur-md border border-white/30 rounded-xl`
- Auto-dismiss after 4s with progress bar
- Spring slide-in from bottom, fade out
- Types: success (green), error (red), info (blue)

**A11y:** `role="alert"`, `aria-live="polite"` for non-urgent, `assertive` for errors.

---

### 7. Button Variants

**21st.dev ID:** `[FILL AFTER SEARCH]`  

**Apple Compliance Assessment:**
- Primary: [iOS blue gradient?]
- Secondary: [glass effect?]
- Hover/active: [scale?]

**Customizations:**
- Primary: `bg-ios-blue text-white hover:bg-blue-600 active:scale-95 transition-spring`
- Secondary: `bg-white/10 backdrop-blur border border-white/20 hover:bg-white/20`
- Sizes: sm (h-8), md (h-10), lg (h-12) — follow iOS tap targets (min 44x44)
- Radius: `rounded-lg` (8px) for buttons, `rounded-full` for pills

**A11y:** Focus ring: `focus-visible:ring-2 ring-ios-blue ring-offset-2`

---

### 8. Status Badge

**21st.dev ID:** `[FILL AFTER SEARCH]`  

**Apple Compliance Assessment:**
- Pulse animation: [CSS keyframes?]
- Gradient: [iOS colors?]
- Size: [compact?]

**Customizations:**
- Small pill badge: `px-2 py-0.5 rounded-full text-xs font-medium`
- Colors: 
  - Todo: `bg-gray-500/20 text-gray-600`
  - In Progress: `bg-ios-blue/20 text-ios-blue`
  - Done: `bg-ios-green/20 text-ios-green`
  - Blocked: `bg-ios-red/20 text-ios-red`
- Pulse: `animate-pulse` for "active" statuses, using opacity instead of scale for subtlety

**A11y:** `aria-label="Status: In Progress"`; decorative only otherwise.

---

### 9. Avatar Group

**21st.dev ID:** `[FILL AFTER SEARCH]`  

**Apple Compliance Assessment:**
- Overflow: [+N indicator?]
- Stacking: [overlap?]
- Size: [24-32px?]

**Customizations:**
- Avatars: 32px circular with 2px white border
- Stack: negative margin `-ml-2`
- First 3 visible, remaining as `+N` badge
- `+N` badge: `bg-gray-200 text-gray-700 rounded-full` (or glass)
- Click to expand: dropdown with full member list

**A11y:** `aria-label="5 members, 3 visible"`; each avatar `alt="User name"`.

---

### 10. Input/Search

**21st.dev ID:** `[FILL AFTER SEARCH]`  

**Apple Compliance Assessment:**
- Glass effect: [background blur?]
- Clear button: [x icon?]
- Focus: [border color change?]

**Customizations:**
- Style: `bg-white/10 backdrop-blur-md border border-white/20 rounded-xl`
- Focus: `ring-2 ring-ios-blue ring-offset-2`
- Placeholder: `text-gray-400`
- Search icon: left, gray
- Clear button: appears on input, hover:text-gray-600
- Debounced input (300ms) for search

**A11y:** `role="search"`, `aria-label="Search tasks"`, `type="search"`.

---

### 11. Tabs

**21st.dev ID:** `[FILL AFTER SEARCH]`  

**Apple Compliance Assessment:**
- Indicator: [underline sliding?]
- Active: [bold/colored?]
- Animation: [spring slide?]

**Customizations:**
- Tabs: `text-gray-600 hover:text-ios-blue`
- Active tab: `text-ios-blue border-b-2 border-ios-blue`
- Underline indicator: animated sliding with spring
- Scrollable horizontal if many tabs
- iOS segmented control alternative for 2-4 options

**A11y:** `role="tablist"`, `role="tab"`, `aria-selected`, keyboard arrow nav.

---

## Reference Table (To Be Completed)

| # | Component | 21st.dev ID | Status | Apple Compliant? | Customizations Needed |
|---|-----------|-------------|--------|------------------|----------------------|
| 1 | Navigation/Sidebar | `[TBD]` | ⏳ Pending Search | [TBD] | [TBD] |
| 2 | Kanban Column | `[TBD]` | ⏳ Pending Search | [TBD] | [TBD] |
| 3 | Task Card | `[TBD]` | ⏳ Pending Search | [TBD] | [TBD] |
| 4 | Modal/Dialog | `[TBD]` | ⏳ Pending Search | [TBD] | [TBD] |
| 5 | Activity Feed Item | `[TBD]` | ⏳ Pending Search | [TBD] | [TBD] |
| 6 | Toast Notification | `[TBD]` | ⏳ Pending Search | [TBD] | [TBD] |
| 7 | Button Variants | `[TBD]` | ⏳ Pending Search | [TBD] | [TBD] |
| 8 | Status Badge | `[TBD]` | ⏳ Pending Search | [TBD] | [TBD] |
| 9 | Avatar Group | `[TBD]` | ⏳ Pending Search | [TBD] | [TBD] |
| 10 | Input/Search | `[TBD]` | ⏳ Pending Search | [TBD] | [TBD] |
| 11 | Tabs | `[TBD]` | ⏳ Pending Search | [TBD] | [TBD] |

**Total Components Required:** 11  
**Components Found:** 0 (MCP search failed)  
**Gaps:** All components pending search

---

## Dependencies Overview

Based on typical 21st.dev components, expect to install:

**Core:**
- `clsx` — classname utility
- `tailwind-merge` — merge Tailwind classes
- `class-variance-authority` — component variants

**Animations:**
- `motion` (framer-motion) — spring animations
- `@vercel/aeb-design` — animation presets (if used)

**Accessibility:**
- `@radix-ui/react-*` — accessible primitives (dropdown, dialog, tabs, etc.)
- `react-aria` — alternative

**Icons:**
- `lucide-react` — iOS-style icons

**Utilities:**
- `date-fns` or `dayjs` — timestamps
- `use-debounce` — search input

**Drag & Drop:**
- `@dnd-kit/core` + `@dnd-kit/sortable` + `@dnd-kit/utilities`
- or `@hello-pangea/dnd`

---

## Post-Search Workflow

Once MCP is operational:

1. Run all search queries (see above)
2. For each component:
   - Select the most Apple-like candidate
   - Verify against Compliance Checklist
   - Populate this document with actual IDs/URLs
   - Install via `npx shadcn@latest add "URL"` or copy source
3. Apply customizations (see per-component section)
4. Test in Storybook or isolated dev environment
5. Update reference table with final status
6. Notify MC Builder: search complete, X/11 components found, Y custom required
7. Hand off to DEV team with COMPONENT_SPECS.md as implementation guide

---

## Custom Design Required (If Not Found)

If any component has **no suitable match** on 21st.dev after thorough search:

### Mark as: `CUSTOM REQUIRED`

Describe the custom build:

**Example for missing component:**
- **Component:** Activity Feed Item
- **Reason not found:** 21st.dev components lack staggered list animation with iOS physics
- **Custom Approach:** Build using `motion`'s `stagger` variant, glassmorphism cards, and optimized rendering with `virtual-list` if >50 items
- **Effort Estimate:** 1-2 days
- **Reference:** Apple's Activity app UI patterns

Document each custom component with:
- Design specs (size, spacing, colors from Apple guidelines)
- Interactions (tap, swipe, long-press)
- Animation requirements (spring, duration, easing)
- A11y considerations
- Performance constraints (virtualization if list >100)

---

## Notes on Apple Liquid Glass Style

From `skills/21dev-mcp/USAGE_GUIDE.md`:

- **Glass effect:** `bg-white/10 backdrop-blur-md border border-white/20` (light mode); adjust for dark mode (`bg-black/20`)
- **Spring animations:** `type: "spring", stiffness: 300, damping: 25`
- **Typography:** Inter (fallback), weights 400/500/600/700, headings: 1.2 line-height, body: 1.5
- **Radius:** Cards 12-16px, containers 16-20px, pills 9999px
- **Colors:** Use iOS system palette (#007AFF, #34C759, #FF9500, #FF3B30, #8E8E93)
- **Shadows:** `shadow-lg` with subtle color, not pure black
- **Interaction:** hover scale 1.02, active scale 0.98, smooth spring transitions

Apply these consistently to all components.

---

## Appendix: Search Query Rationale

Why these specific queries?

- Include **"glassmorphism"** and **"ios"** to bias toward Apple-style components
- Include **"spring"** for physics-based animations
- Include **"backdrop blur"** for glass effect
- Include **"drag drop"** for kanban functionality
- Be descriptive but concise; 21st.dev search matches keywords

If no results: try synonyms:
- "frosted glass" instead of "glassmorphism"
- "ios style" → "apple style"
- "spring animation" → "physics animation"
- "underlined tabs" → "tabs with active indicator"

---

**END OF DOCUMENT** — Populate with real search results when MCP available.
