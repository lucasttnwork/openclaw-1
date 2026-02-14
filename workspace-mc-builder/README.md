# Mission Control UI Redesign - Complete Specification

## 📦 Deliverables

This package contains complete specifications for redesigning the Mission Control dashboard using **shadCN/ui + Framer Motion**.

### Core Documents (Read in Order)

1. **[SUMMARY.md](./SUMMARY.md)** - Executive summary (start here)
   - 10-day timeline
   - Success metrics
   - Risk assessment

2. **[COMPONENT_SPECS.md](./COMPONENT_SPECS.md)** - Technical design system (27 KB)
   - Complete Tailwind token definitions
   - Component mapping table
   - Animation patterns
   - Full KanbanColumn example
   - Real-time integration strategy

3. **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - Installation & migration (19 KB)
   - Step-by-step implementation
   - Dependency installation
   - Testing checklist
   - Rollout plan (Phase 1-4)

4. **[MIGRATION_CHECKLIST.md](./MIGRATION_CHECKLIST.md)** - Progress tracker (9 KB)
   - Component-by-component status
   - Quality gates
   - Implementation order

5. **[ANIMATION_VARIANTS.md](./ANIMATION_VARIANTS.md)** - Motion patterns (7 KB)
   - 15+ reusable variants
   - Context-specific animations
   - Performance tips

6. **[PERFORMANCE_BEST_PRACTICES.md](./PERFORMANCE_BEST_PRACTICES.md)** - Optimization (13 KB)
   - Memoization patterns
   - Virtualization guide
   - Bundle optimization
   - Monitoring setup

7. **[ACCESSIBILITY_GUIDELINES.md](./ACCESSIBILITY_GUIDELINES.md)** - A11y compliance (14 KB)
   - WCAG 2.1 AA checklist
   - Keyboard navigation
   - Screen reader support
   - Testing procedures

---

## 💻 Code Examples (Files/)

Ready-to-use implementations:

### Animation System
```
FILES/lib/animations/variants.ts
```
- 12+ Framer Motion variants
- Staggered containers
- Context-specific (kanban, taskCard, etc.)
- Reduced motion support

### Hooks
```
FILES/hooks/use-realtime-tasks.ts
```
- Supabase Realtime subscription
- Connection retry logic
- Task filtering by status
- Loading & error states

### Components
```
FILES/apps/dashboard/components/
├── TaskCard.tsx           (enhanced with a11y + animations)
├── KanbanColumn.tsx       (with skeleton + realtime)
├── types/index.ts         (comprehensive TypeScript types)
```

**Note:** These are drop-in replacements for existing components.

---

## 🎯 Quick Start

1. **Read SUMMARY.md** for overview
2. **Follow SETUP_GUIDE.md** for installation
3. **Use MIGRATION_CHECKLIST.md** to track progress
4. **Copy files from FILES/** to replace components
5. **Run tests** (`pnpm test`) before each phase

---

## 📊 Current Project State

**What Already Exists:**
- ✅ Next.js 16 + React 19 + Tailwind v4
- ✅ shadCN/ui primitives (Button, Card, Input, Label, ScrollArea)
- ✅ dnd-kit drag & drop (functional but needs animations)
- ✅ Supabase integration (Realtime subscription exists but basic)
- ✅ TypeScript strict mode
- ✅ Vitest setup (30+ tests passing)
- ✅ 60% component completion

**What Needs Migration:**
- 🔄 TaskCard, KanbanColumn, KanbanBoard (70%)
- ⚠️ ActivityFeed, SquadChat (30%)
- ❌ TaskDetailModal (0%, needs Dialog component)
- ⚠️ AgentSidebar (50%)

---

## 🎨 Design System Overview

### Colors (Light/Dark)
```
Primary:   Slate 900 / Slate 50
Success:   Emerald 500
Warning:   Amber 500
Error:     Rose 500
Info:      Blue 500
Radius:    0.5rem (8px)
```

### Animation Timings
```
Fast:   150ms
Normal: 300ms
Slow:   500ms
Stagger: 50ms between items
```

### Performance Targets
```
Initial Bundle:   <200 KB gzipped
Time to Interactive: <3s
Animations:       60fps (GPU only)
A11y Violations:  0 (axe-core)
Test Coverage:    >80%
```

---

## 🚀 Implementation Phases

### Phase 1: Foundation (Week 1)
- Install Framer Motion
- Create animation variants
- Refactor TaskCard
- Refactor KanbanColumn

**Deliverable:** Two core components with animations + a11y

### Phase 2: Integration (Week 2)
- Update KanbanBoard with staggered entrance
- Implement TaskDetailModal (shadCN Dialog)
- Integrate ActivityFeed + SquadChat animations
- Add real-time hook

**Deliverable:** Complete dashboard with real-time flow

### Phase 3: Polish (Week 3)
- Accessibility audit (0 violations)
- Performance profiling
- Virtualization (if >50 tasks per column)
- Mobile testing

**Deliverable:** Performance-optimized, accessible UI

### Phase 4: Production (Week 4)
- E2E tests (Playwright)
- Bundle analysis
- Lighthouse audit (>90)
- Deploy to staging + production

**Deliverable:** Production-ready dashboard

---

## ✅ Quality Gates

Before each phase advance:

- [ ] ✅ Feature complete per spec
- [ ] ✅ Tests passing (`pnpm test`)
- [ ] ✅ 0 axe-core violations
- [ ] ✅ No console errors/warnings
- [ ] ✅ Code review score ≥4/5
- [ ] ✅ Bundle size acceptable (<200KB initial)

---

## 📈 Success Criteria

| Area | Target | Verification |
|------|--------|--------------|
| Performance | FPS ≥60 | Chrome DevTools |
| Accessibility | 0 violations | axe-core CLI |
| Bundle Size | <200KB | @next/bundle-analyzer |
| Tests | >80% coverage | `pnpm test:coverage` |
| UX | Smooth drag & drop | Manual testing |
| A11y | Keyboard full nav | NVDA/VoiceOver manual test |

---

## 📚 References

**Current Project Structure:**
```
/home/jarvis/.openclaw/workspace/projects/mission-control/
├── apps/dashboard/           (Next.js app)
│   ├── app/
│   ├── components/
│   └── lib/
├── packages/database/        (Supabase migrations)
└── skills/
```

**Key Files to Modify:**
```
apps/dashboard/app/(dashboard)/page.tsx
apps/dashboard/app/(dashboard)/components/
  ├── kanban-board.tsx
  ├── kanban-column.tsx ✅ Copy from FILES/
  ├── TaskCard.tsx ✅ Copy from FILES/
  ├── activity-feed.tsx
  ├── squad-chat.tsx
  ├── task-detail-modal.tsx
  └── agent-sidebar.tsx

apps/dashboard/lib/
  ├── animations/variants.ts ✅ Create from FILES/
  └── hooks/use-realtime-tasks.ts ✅ Create from FILES/

apps/dashboard/types/index.ts ✅ Update with FILES/types/
apps/dashboard/app/globals.css ✅ Update with status colors
```

---

## 🆘 Support

**Issues?** Check:
1. SETUP_GUIDE.md troubleshooting section
2. PERFORMANCE_BEST_PRACTICES.md common pitfalls
3. ACCESSIBILITY_GUIDELINES.md testing section

**Need Help?**
- Technical: Review COMPONENT_SPECS.md for component architecture
- Implementation: Follow SETUP_GUIDE.md step-by-step
- Progress: Use MIGRATION_CHECKLIST.md

---

## 🎓 Learning Resources

**Framer Motion:**
- [Official Docs](https://www.framer.com/motion/)
- [Accessibility](https://www.framer.com/motion/accessibility/)
- [Layout Animations](https://www.framer.com/motion/layout-animations/)

**shadCN/ui:**
- [Documentation](https://ui.shadcn.com/)
- [Radix Primitives](https://www.radix-ui.com/)

**dnd-kit:**
- [Accessibility Guide](https://docs.dndkit.com/accessibility)
- [Sortable Tutorial](https://docs.dndkit.com/guides/utilities/sortable)

**WCAG 2.1:**
- [Quick Reference](https://www.w3.org/WAI/WCAG21/quickref/)

---

## 📝 License & Credits

**Specification created by:** Frontend Architect Agent
**Date:** 2026-02-14
**Project:** Mission Control (mc-builder)
**Stack:** Next.js 16, React 19, Tailwind v4, shadCN/ui, Framer Motion

**Based on:**
- shadCN/ui (https://ui.shadcn.com/)
- Framer Motion (https://www.framer.com/motion/)
- dnd-kit (https://dndkit.com/)
- Tailwind CSS (https://tailwindcss.com/)
- Mission Control SPECS.md (original technical specification)

---

**Ready to implement?** Start with `SUMMARY.md` → `SETUP_GUIDE.md`.

**Status:** Specification Complete ✅ | Implementation Pending ⏳
