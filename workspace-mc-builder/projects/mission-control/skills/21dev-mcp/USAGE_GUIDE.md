# 21st.dev Component Library Skill

**Skill ID:** `21dev-mcp`  
**Category:** components  
**Description:** Search and use pre-built UI components from 21st.dev community library (Magic MCP). No AI generation — only existing components.  
**Version:** 1.0.0  
**Maintainer:** MC Builder  
**Source:** https://21st.dev/community/components

---

## Purpose

Provide access to **hundreds of beautiful, production-ready UI components** from the 21st.dev community. Agents should **ALWAYS** search this library before building any component from scratch.

---

## When to Use

### ✅ USE for:
- Any new UI component (buttons, cards, forms, navigation, hero sections)
- Complex components (data tables, modals, dropdowns, tabs)
- Layout patterns (grids, flex containers, sidebars)
- Interactive elements (accordions, carousels, tooltips)
- Animation-heavy components (parallax, scroll effects)
- Components that need to be "elegant" or "Apple-like"

### ❌ DO NOT USE for:
- Business logic (API calls, state management)
- Backend components
- AI-generated components (use `21st_magic_component_builder` is blocked)
- Components that require custom brand-specific design (unless similar exists)

---

## How to Use

### Step 1: Search for Components

```bash
# Via script
node skills/21dev-mcp/scripts/search.js "navbar with logo and search"

# Via MCP tool directly
Tool: 21st_magic_component_inspiration
Input: { "message": "responsive navbar with logo and dark mode" }
```

### Step 2: Review Results

Returns:
- Component name, author, preview URL
- Install command (usually `npx shadcn@latest add "URL"`)
- Source code snippet
- Dependencies list

**Example response:**
```json
{
  "components": [
    {
      "name": "GlassNavigation",
      "author": "designer123",
      "preview": "https://21st.dev/community/components/designer123/glass-navigation/default",
      "install": "npx shadcn@latest add \"https://21st.dev/r/designer123/glass-navigation\"",
      "dependencies": ["class-variance-authority", "clsx", "tailwind-merge"]
    }
  ]
}
```

### Step 3: Install & Integrate

```bash
# Copy from 21st.dev directly into shadcn components
npx shadcn@latest add "https://21st.dev/r/author/component-name"

# Or manually copy source code to:
# src/components/ui/[component-name].tsx
```

### Step 4: Customize

- Keep `// Source: 21st.dev/author/component-name` comment
- Adjust props/types to match project needs
- Update styling to match design tokens (see `vercel-ui-ux-design` skill)
- Ensure a11y compliance (keyboard nav, ARIA)

---

## Search Query Examples

### For Mission Control (Dashboard UI)

```
"dashboard sidebar with dark mode"
"kanban board with drag and drop smooth"
"glassmorphism card with blur effect"
"data table with sorting and filtering"
"modal with backdrop blur and scale animation"
"notification toast with progress bar"
"activity feed with staggered animations"
"search input with clear button"
"avatar group with overflow indicator"
"badge with gradient and pulse animation"
"tabs with underline indicator"
"dropdown menu with icons"
"tooltip with arrow and delay"
"spinner with gradient"
"skeleton loader with shimmer"
```

### For Apple/iOS Style (Liquid Glass)

```
"glassmorphism card with backdrop blur"
"frosted glass effect navigation"
"translucent modal with border highlight"
"ios-style segmented control"
"apple watch inspired ring progress"
"liquid glass button with hover"
"macos inspired window controls"
"spring physics animation"
"scrollview with inertial scrolling"
"swipeable card with physics"
"blurred background with noise texture"
"dynamic island style component"
"rounded corners with 20px radius"
"soft shadow with diffusion"
"text gradient with transparency"
```

---

## Design Principles for Apple/iOS 26 Style

### 1. Liquid Glass / Frosted Glass

```typescript
// Glass effect with backdrop blur and subtle border
const glassStyle = "bg-white/10 backdrop-blur-md border border-white/20 shadow-lg";

// Dark mode variant
const glassDark = "bg-black/20 backdrop-blur-md border border-white/10";
```

**Components to search:**
- `"glassmorphism card"`
- `"frosted glass navigation"`
- `"translucent modal"`

### 2. Spring Animations (iOS Physics)

```typescript
// Use Motion with spring easing (per vercel-aeb-design)
<motion.div
  initial={{ opacity: 0, scale: 0.9 }}
  animate={{ opacity: 1, scale: 1 }}
  transition={{
    type: "spring",
    stiffness: 300,
    damping: 25
  }}
>
  Content
</motion.div>
```

**Components to search:**
- `"spring animation modal"`
- `"physics-based draggable"`
- `"inertial scroll container"`

### 3. Typography & Spacing (Apple Standards)

- **Font:** SF Pro Display / Inter (if SF not available)
- **Weight:** 400 (regular), 500 (medium), 600 (semibold), 700 (bold)
- **Size scale:** 12, 14, 16, 18, 20, 24, 28, 32, 40, 48, 64px
- **Line height:** 1.2 (headings), 1.5 (body)
- **Letter spacing:** -0.02em (headings), 0 (body)
- **Radius:** 12px (cards), 20px (large blobs), 9999px (pills)

**Search for:**
- `"typography hierarchy component"`
- `"text gradient effect"`

### 4. Color Palette (iOS 26 Inspired)

```css
:root {
  /* iOS System Colors */
  --ios-blue: #007AFF;
  --ios-green: #34C759;
  --ios-orange: #FF9500;
  --ios-red: #FF3B30;
  --ios-gray: #8E8E93;
  --ios-background: #F2F2F7; /* Light */
  --ios-background-dark: #000000; /* Dark */
  --ios-card: #FFFFFF;
  --ios-card-dark: #1C1C1E;
  --ios-separator: #C6C6C8;
}
```

**Search for:**
- `"ios color palette component"`
- `"system color scheme"`

### 5. Interactions (Micro-interactions)

- **Hover:** Subtle scale (1.02x) + shadow increase
- **Press:** Scale down to 0.98
- **Long press:** Show contextual menu after 500ms
- **Swipe:** Smooth physics with snap points
- **Pull to refresh:** Elastic rebound effect

**Search for:**
- `"hover scale animation"`
- `"long press gesture"`
- `"swipeable list item"`

---

## Integration with Design System

1. **Install component from 21st.dev**
2. **Apply project tokens** (from `vercel-ui-ux-design` and Apple guidelines):
   - Replace arbitrary colors with CSS variables
   - Use spacing scale (8px base)
   - Apply border radius standards
3. **Add animations** (from `vercel-aeb-design`):
   - Use fadeInUp/slideInRight variants
   - Add spring transitions for iOS feel
4. **Ensure accessibility**:
   - Keyboard nav (Tab, Enter, Space)
   - Screen reader labels
   - Reduced motion support
5. **Test responsiveness** (mobile-first)

---

## Agent Workflow (MANDATORY)

**Before building ANY component:**

```
1. SEARCH: Use 21dev-mcp to find existing component
   - Query: "descriptive search term"
   - Review results
   
2. EVALUATE: Does it match Apple/iOS design language?
   - Check preview
   - Check if adaptable to Liquid Glass style
   
3. INSTALL: If good match → install/copy
   - Keep source attribution comment
   
4. CUSTOMIZE: Adapt to project tokens and style guide
   - Apply glass effects where needed
   - Add spring animations
   - Ensure a11y
   
5. DOCUMENT: In code comments, note:
   // Source: 21st.dev/author/component-name
   // Style: Apple Liquid Glass (per design system)
   
6. TEST: Verify performance, a11y, responsive
```

**If no suitable component exists:**
- Document why none found (too specific, different pattern)
- Ask Frontend-Architect for custom design approval
- Still follow Apple/iOS style guidelines when building

---

## Frontend-Architect Responsibilities

- **Curate component selection** from 21st.dev results
- **Ensure Apple style consistency** across all chosen components
- **Create custom variants** when needed (e.g., `GlassCard` variant of standard Card)
- **Maintain design tokens** that map to iOS 26 aesthetics
- **Review all 21st.dev integrations** for quality and compliance

---

## Reviewer Checklist

For every PR that adds/use 21st.dev components:

- [ ] Component was **searched first** (not built from scratch)?
- [ ] Component style aligns with **Apple/iOS 26** guidelines?
- [ ] Source attribution present (`// Source: 21st.dev/...`)?
- [ ] Design tokens applied (spacing, colors, radius)?
- [ ] Animations use Motion spring (iOS physics)?
- [ ] Glass effects use backdrop-blur and transparency?
- [ ] Accessibility maintained (ARIA, keyboard)?
- [ ] Component customized (not just copy-paste with no adaptation)?

**Score deduction:** -1 point per violation of 21st.dev usage policy.

---

## Quick Commands

```bash
# Search
node skills/21dev-mcp/scripts/search.js "navbar glassmorphism"

# List all available script
dir skills/21dev-mcp/scripts/

# Setup (if MCP server not running)
npx -y @21st-dev/magic@latest
```

---

## Resources

- **21st.dev Community:** https://21st.dev/community/components
- **Magic MCP Server:** `@21st-dev/magic`
- **Design Guidelines:** See `vercel-ui-ux-design` skill + this document's Apple/iOS specs
- **Animation Patterns:** See `vercel-aeb-design` skill

---

## Maintenance

**When to update component choices:**
- New iOS design updates (WWDC announcements)
- Better components appear on 21st.dev
- Performance improvements available

**How to propose changes:**
1. Search 21st.dev for improved component
2. Test in sandbox
3. PR to update component with justification
4. Reviewer validates against Apple style guide

---

**Remember:** 21st.dev is your **first stop** for any UI component. Don't reinvent the wheel — the community already built beautiful, production-ready components. Just adapt them to your Apple/iOS aesthetic.

---

**Ready to build with elegance!** ✨
