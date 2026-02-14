# Component Migration Checklist

Use this checklist to track refactoring progress from current implementation to shadCN/ui + Framer Motion.

## Current Components Status

| Component | Status | shadCN Used? | Animations | A11y | Notes |
|-----------|--------|--------------|------------|------|-------|
| **Button** | ✅ Complete | Yes (custom) | No | ✅ | Already shadCN Button |
| **Card** | ✅ Complete | Yes (Card, CardHeader, etc) | No | ✅ | Use in TaskCard, Stats |
| **Input** | ✅ Complete | Yes | No | ✅ | Form fields |
| **Textarea** | ✅ Complete | Yes | No | ✅ | Task creation |
| **Label** | ✅ Complete | Yes | No | ✅ | Forms |
| **ScrollArea** | ✅ Complete | Yes | No | ⚠️ | Add aria-label |
| **TaskCard** | 🔄 In Progress | No (custom div) | ✅ (Framer) | ⚠️ | Needs aria-label, role="button", keyboard |
| **KanbanColumn** | 🔄 In Progress | Partial (Button, Skeleton) | ✅ (Framer) | ⚠️ | Needs role="region", aria-label |
| **KanbanBoard** | 🔄 In Progress | No custom wrap | ✅ (staggered) | ⚠️ | Wrap in landmark, add skip links |
| **ActivityFeed** | 🔄 In Progress | No (ul/li) | ✅ (slideIn) | ⚠️ | Needs aria-live regions |
| **SquadChat** | 🔄 In Progress | No (messages) | ✅ (directional) | ⚠️ | Needs role="log", aria-live |
| **AgentSidebar** | ⚠️ Partial | No (list) | No | ⚠️ | Needs headings, landmarks |
| **Header** | ✅ Complete | N/A | No | ✅ | Already accessible |
| **TaskDetailModal** | ❌ Todo | No (custom) | No | ❌ | Convert to Dialog component |
| **Stats Cards** | ✅ Complete | Card | No | ✅ | Already good |

**Legends:**
- ✅ Complete: Uses shadCN, accessible, ready
- 🔄 In Progress: Partially migrated
- ⚠️ Partial: Needs accessibility fixes
- ❌ Todo: Not started

---

## Detailed Migration Tasks

### TaskCard (Priority: HIGH)

**Current:**
- Custom `div` with onClick
- Manual drag handle button
- No ARIA labels

**Target:**
- Role="button", tabIndex={0}
- Full aria-label with title, priority, assignees, comment count
- Drag handle labeled properly
- Keyboard handler (Enter, Space)
- Framer Motion variants (taskCard)
- Highlight animation on realtime update

**Acceptance:**
```tsx
<TaskCard
  task={task}
  onClick={() => setSelectedTask(task)}
  showActivity={showRealTime}
/>
```

**Files to modify:**
- `apps/dashboard/components/TaskCard.tsx` (replace with FILES version)

---

### KanbanColumn (Priority: HIGH)

**Current:**
- Basic column layout
- No loading states
- Simple task list

**Target:**
- Skeleton loader when realtime connecting
- Error state with retry button
- Realtime connection indicator
- Add task form (Expandable with Framer Motion)
- Framer Motion layout + kanbanColumn variants
- Role="region", aria-label with count
- Progress bar

**Acceptance:**
```tsx
<KanbanColumn
  column={column}
  tasks={tasks}
  totalCount={totalTasks}
  squadId={squadId}
  showRealTime={true}
  onTaskClick={handleTaskClick}
  onTaskCreate={handleCreateTask}
/>
```

**Files to modify:**
- `apps/dashboard/components/kanban-column.tsx` (replace with FILES version)

---

### KanbanBoard (Priority: HIGH)

**Current:**
- Manual column rendering
- No stagger animation
- Single SortableContext for all columns

**Target:**
- AnimatePresence mode="popLayout"
- StaggeredContainer variants for columns entrance
- Per-column SortableContext (better performance)
- DragOverlay with scale/shadow animation
- Skip link to main content
- Overall landmark structure

**Files to modify:**
- `apps/dashboard/components/kanban-board.tsx`

---

### ActivityFeed (Priority: MEDIUM)

**Current:**
- Simple list
- No animations

**Target:**
- ScrollArea component
- SlideInLeft animation per item
- StaggeredContainer for initial load
- New items highlighted with pulse
- aria-live="polite" for updates
- Time formatting (date-fns)

**Files to modify:**
- `apps/dashboard/components/activity-feed.tsx`

---

### SquadChat (Priority: MEDIUM)

**Current:**
- Basic chat UI

**Target:**
- ScrollArea for message list
- Directional variants (user vs other)
- Send button with loading state
- Real-time scroll to bottom
- Priority toggle for broadcast messages
- aria-live="polite" for new messages

**Files to modify:**
- `apps/dashboard/components/squad-chat.tsx`

---

### TaskDetailModal (Priority: HIGH)

**Current:**
- Not implemented or custom

**Target:**
- shadCN Dialog component
- Framer Motion modalContent + modalOverlay variants
- Focus trap
- Task status PATCH controls
- Comment list + form
- Assignee Select dropdown
- Delete task button (destructive)
- Mark as done/blocked quick actions

**Files to modify:**
- `apps/dashboard/components/task-detail-modal.tsx`

---

### AgentSidebar (Priority: LOW)

**Current:**
- List of agents with status dots

**Target:**
- Avatar component for agent icons
- Status badges with colors
- Last heartbeat humanized (e.g., "2 min ago")
- Click to navigate to agent profile
- Role="navigation", aria-label

**Files to modify:**
- `apps/dashboard/components/agent-sidebar.tsx`

---

## Testing Checklist

For each refactored component:

- [ ] Unit test exists or updated
- [ ] Passes axe-core a11y audit (0 violations)
- [ ] Keyboard navigation tested (Tab, Enter, Space, Escape)
- [ ] Screen reader labels present
- [ ] Focus visible on interactive elements
- [ ] Real-time update animations smooth (60fps)
- [ ] Drag & drop works with new structure
- [ ] Reduced motion respected
- [ ] Skeleton loading states cover all async states
- [ ] Error states handled gracefully

---

## Files Structure

```
apps/dashboard/
├── app/
│   ├── globals.css              # ✅ Updated with status colors, reduced motion
│   ├── layout.tsx               # ✅ Skip link, lang attribute
│   └── (dashboard)/
│       ├── page.tsx             # 🔄 Staggered animations added
│       ├── components/
│       │   ├── TaskCard.tsx         # 🔄 Replace with FILES version
│       │   ├── KanbanColumn.tsx     # 🔄 Replace with FILES version
│       │   ├── KanbanBoard.tsx      # 🔄 Update with AnimatePresence
│       │   ├── ActivityFeed.tsx     # 🔄 Add ScrollArea + staggered
│       │   ├── SquadChat.tsx        # 🔄 Add ScrollArea + motion
│       │   ├── TaskDetailModal.tsx  # ❌ Build with Dialog
│       │   ├── AgentSidebar.tsx     # ⚠️ Add Avatar role="navigation"
│       │   ├── Header.tsx
│       │   └── KanbanColumnHeader.tsx
│       └── components/ui/            # ✅ shadCN components already installed
├── lib/
│   ├── animations/
│   │   └── variants.ts         # ✅ Create from FILES
│   ├── hooks/
│   │   └── use-realtime-tasks.ts  # ✅ Create from FILES
│   └── supabase/
│       └── client.ts           # ✅ Ensure Supabase client exists
└── types/
    └── index.ts               # ✅ Ensure Task types match
```

---

## Implementation Order

1. **Week 1: Core Primitives**
   - Day 1: Install Framer Motion, variants.ts
   - Day 2: Refactor TaskCard + unit tests
   - Day 3: Refactor KanbanColumn + skeleton loading
   - Day 4: Update KanbanBoard with staggered animation

2. **Week 2: Overlays & Real-time**
   - Day 1: useRealtimeTasks hook integration
   - Day 2: TaskDetailModal with Dialog
   - Day 3: ActivityFeed + SquadChat animations
   - Day 4: AgentSidebar + profile page basics

3. **Week 3: Polish & Testing**
   - Day 1: Accessibility audit (axe-core)
   - Day 2: Keyboard navigation testing
   - Day 3: Screen reader testing
   - Day 4: Bundle analysis, Lighthouse audit

4. **Week 4: Performance & Launch**
   - Day 1: Add virtualization (if needed, >50 tasks)
   - Day 2: Memoization optimization
   - Day 3: Cross-browser testing
   - Day 4: Deploy to staging + production

---

## Quality Gates

Before moving to next phase:

- [ ] **Feature Complete**: All components migrated per spec
- [ ] **Tests Green**: `pnpm test` passes with >80% coverage
- [ ] **A11y Zero Violations**: `pnpm dlx axe` reports 0 issues
- [ ] **Performance**: No dropped frames in drag & drop (Chrome DevTools)
- [ ] **Bundle**: Initial JS <200KB (verify bundle-analyzer)
- [ ] **Code Review**: Score ≥4/5 from reviewer

---

## Rollback Plan

If animations cause performance issues:

1. **Disable Framer Motion temporarily:**
   ```tsx
   // Replace motion.div with div
   // Comment out variants={...}
   // Use CSS transitions instead (simpler)
   ```

2. **Revert to shadCN primitives only** (keep shadCN, remove Framer)

3. **Feature flags:**
   ```ts
   const ENABLE_ANIMATIONS = process.env.NEXT_PUBLIC_ANIMATIONS === 'true';
   // Use conditional variants based on flag
   ```

---

## Success Metrics

- [ ] **User Experience:** Smooth animations (60fps), no jank during drag & drop
- [ ] **Accessibility:** WCAG 2.1 AA compliant (verified by axe + manual testing)
- [ ] **Performance:** Initial page load <2s on 3G, bundle <200KB
- [ ] **Code Quality:** TypeScript strict mode, ESLint clean, 4/5 review score
- [ ] **Developer Experience:** Clear component API, reusable variants, well-documented

---

**Ready to start?** Begin with Step 1 in SETUP_GUIDE.md.
