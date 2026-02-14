# Mission Control UI Redesign: Setup & Installation Guide

## Overview

This guide covers migrating the Mission Control dashboard to use:
- **shadCN/ui** for accessible, themeable components
- **Framer Motion** for smooth animations
- **Performance optimizations** (virtualization, memoization)
- **Full accessibility compliance** (WCAG 2.1 AA)

---

## 1. Prerequisites Check

```bash
# Current stack (already installed):
- Next.js 16.1.6
- React 19.2.3
- Tailwind CSS 4.x (CSS-first)
- TypeScript 5.x
- @dnd-kit/core (6.3.1) & @dnd-kit/sortable (10.0.0)
- Supabase client (2.49.1)
- shadCN/ui primitives (Button, Card, Input, Label, ScrollArea)

# Required additions:
- Framer Motion (latest)
- @tanstack/react-virtual (for virtualization)
- @radix-ui/react-avatar (for avatars)
- @radix-ui/react-dialog (for modals)
- @radix-ui/react-select (for dropdowns)
- @radix-ui/react-checkbox (for filters)
- @radix-ui/react-toast (for notifications)
```

---

## 2. Install Dependencies

```bash
cd apps/dashboard

# Install Framer Motion
pnpm add framer-motion

# Install virtualization
pnpm add @tanstack/react-virtual

# Install remaining shadCN/ui components (see package.json)
pnpm dlx shadcn@latest add avatar
pnpm dlx shadcn@latest add dialog
pnpm dlx shadcn@latest add select
pnpm dlx shadcn@latest add checkbox
pnpm dlx shadcn@latest add toast
pnpm dlx shadcn@latest add badge
pnpm dlx shadcn@latest add skeleton
pnpm dlx shadcn@latest add separator
pnpm dlx shadcn@latest add tabs
pnpm dlx shadcn@latest add dropdown-menu
pnpm dlx shadcn@latest add tooltip

# Dev dependencies (for testing)
pnpm add -D @dnd-kit/accessibility jest-axe @testing-library/user-event
```

---

## 3. Configure Design Tokens

### 3.1 Update `app/globals.css`

Replace current theme with enhanced tokens:

```css
@import "tailwindcss";

@theme inline {
  /* Colors */
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);

  /* Status colors (new) */
  --color-success: var(--success);
  --color-success-foreground: var(--success-foreground);
  --color-warning: var(--warning);
  --color-warning-foreground: var(--warning-foreground);
  --color-error: var(--error);
  --color-error-foreground: var(--error-foreground);
  --color-info: var(--info);
  --color-info-foreground: var(--info-foreground);

  /* Radius */
  --radius: 0.5rem;

  /* Fonts */
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

:root {
  /* Existing palette... */
  --background: #ffffff;
  --foreground: #020817;
  /* ... */

  /* New status colors (light mode) */
  --success: #10b981;
  --success-foreground: #f0fdf4;
  --warning: #f59e0b;
  --warning-foreground: #fef3c7;
  --error: #ef4444;
  --error-foreground: #fef2f2;
  --info: #3b82f6;
  --info-foreground: #eff6ff;
}

@media (prefers-color-scheme: dark) {
  :root {
    /* Dark mode status colors */
    --success: #34d399;
    --success-foreground: #022c22;
    --warning: #fbbf24;
    --warning-foreground: #422006;
    --error: #f87171;
    --error-foreground: #450a0a;
    --info: #60a5fa;
    --info-foreground: #172554;
  }
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

/* Focus visible */
:focus-visible {
  outline: 2px solid var(--ring);
  outline-offget: 2px;
}

/* Skip link */
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  background: var(--primary);
  color: var(--primary-foreground);
  padding: 8px;
  z-index: 100;
}

.skip-link:focus {
  top: 0;
}

/* Utility: Hide visually but keep for screen readers */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* Containment for virtual lists */
.contain-strict {
  contain: strict;
}
```

---

## 4. Create Animation Variants

Create `lib/animations/variants.ts` (copy from VARIABLES file in this package)

```bash
mkdir -p lib/animations
# Copy the variants.ts content from FILES/lib/animations/variants.ts
```

---

## 5. Update Task Types

Ensure `types/index.ts` includes:

```typescript
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignees: string[];
  created_by_id?: string;
  created_at: string;
  updated_at: string;
  completed_at?: string;
  blocked_reason?: string;
  metadata?: {
    comment_count?: number;
    // Other computed fields
  };
}

export type TaskStatus =
  | 'inbox'
  | 'assigned'
  | 'in_progress'
  | 'review'
  | 'done'
  | 'blocked';

export type TaskPriority = 'low' | 'normal' | 'high' | 'urgent';
```

---

## 6. Create New Components

### 6.1 Copy Enhanced TaskCard

```bash
cp FILES/apps/dashboard/components/TaskCard.tsx apps/dashboard/components/
```

### 6.2 Copy Enhanced KanbanColumn

```bash
cp FILES/apps/dashboard/components/KanbanColumn.tsx apps/dashboard/components/
```

### 6.3 Update KanbanBoard to use new components

```tsx
// apps/dashboard/components/kanban-board.tsx
'use client';

import { useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { motion, AnimatePresence } from 'framer-motion';
import { staggeredContainer } from '@/lib/animations/variants';
import KanbanColumn from './KanbanColumn'; // Updated import
import TaskCard from './TaskCard'; // New component
import TaskDetailModal from './task-detail-modal';
import type { Task, Column, TaskStatus } from './types';

const columns: Column[] = [
  { id: 'inbox', title: 'Inbox' },
  { id: 'assigned', title: 'Assigned' },
  { id: 'in_progress', title: 'In Progress' },
  { id: 'review', title: 'Review' },
  { id: 'done', title: 'Done' },
  { id: 'blocked', title: 'Blocked' },
];

// TODO: Fetch from API
const initialTasks: Task[] = [];

export default function KanbanBoard() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const getTasksByColumn = (columnId: TaskStatus) => {
    return tasks.filter((task) => task.status === columnId);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find((t) => t.id === active.id);
    setActiveTask(task || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id as string;
    const overId = over.id as string;

    const targetColumn = columns.find((col) => col.id === overId);
    if (targetColumn) {
      setTasks((prev) =>
        prev.map((task) => (task.id === taskId ? { ...task, status: targetColumn.id } : task))
      );
      // PATCH /api/tasks/{taskId} with new status
      await api.updateTask(taskId, { status: targetColumn.id });
      return;
    }

    const overTask = tasks.find((t) => t.id === overId);
    if (overTask) {
      const column = columns.find((col) => col.id === overTask.status);
      if (column) {
        setTasks((prev) =>
          prev.map((task) => (task.id === taskId ? { ...task, status: column.id } : task))
        );
      }
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <AnimatePresence mode="sync">
        <motion.div
          className="flex gap-6 overflow-x-auto pb-4"
          variants={staggeredContainer}
          initial="hidden"
          animate="visible"
        >
          {columns.map((column) => (
            <SortableContext
              key={column.id}
              id={column.id}
              items={getTasksByColumn(column.id).map((t) => t.id)}
              strategy={verticalListSortingStrategy}
            >
              <KanbanColumn
                column={column}
                tasks={getTasksByColumn(column.id)}
                totalCount={tasks.length}
                squadId="demo-squad-123" // TODO: from context
                showRealTime={true}
                onTaskClick={setSelectedTask}
                onTaskCreate={async (title, status) => {
                  // POST /api/tasks
                  const newTask = await api.createTask({ title, status });
                  setTasks((prev) => [newTask, ...prev]);
                }}
              />
            </SortableContext>
          ))}
        </motion.div>
      </AnimatePresence>

      <DragOverlay>
        {activeTask ? (
          <TaskCard task={activeTask} isDragging />
        ) : null}
      </DragOverlay>

      <TaskDetailModal
        task={selectedTask}
        isOpen={selectedTask !== null}
        onClose={() => setSelectedTask(null)}
        onStatusChange={async (taskId, status) => {
          await api.updateTask(taskId, { status });
          setTasks((prev) =>
            prev.map((t) => (t.id === taskId ? { ...t, status } : t))
          );
        }}
      />
    </DndContext>
  );
}
```

---

## 7. Add Real-time Hook

Copy `use-realtime-tasks.ts` to `hooks/use-realtime-tasks.ts`:

```bash
cp FILES/hooks/use-realtime-tasks.ts hooks/
```

Ensure Supabase client is set up at `lib/supabase/client.ts`:

```typescript
// lib/supabase/client.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const createClient = () =>
  createClient(supabaseUrl, supabaseAnonKey, {
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  });
```

---

## 8. Update shadCN Components

Ensure these components are installed and styled with Framer Motion where appropriate:

```bash
# Already installed (verify):
- Button ✓
- Card ✓
- Input ✓
- Label ✓
- Textarea ✓
- Skeleton ✓
- Badge ✓

# Need to add:
- Avatar (for assignee avatars)
- Dialog (for TaskDetailModal)
- Select (for assignee dropdown)
- ScrollArea (for feed overflow - already have, but verify)
```

### Migrate TaskDetailModal to Dialog

```tsx
// apps/dashboard/components/task-detail-modal.tsx
'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select'; // TODO: implement
import { TaskDetailModalProps } from './types';

export default function TaskDetailModal({
  task,
  isOpen,
  onClose,
  onStatusChange,
  onCommentAdd,
}: TaskDetailModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{task.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Task details: description, assignees, priority */}
          {/* Comment section */}
          {/* Status update controls */}
        </div>

        <DialogFooter className="flex justify-between">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <div className="flex gap-2">
            <Button onClick={markAsDone}>Complete</Button>
            <Button onClick={markAsBlocked}>Block</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

---

## 9. Add ScrollArea to ActivityFeed & SquadChat

```tsx
// apps/dashboard/components/activity-feed.tsx
import { ScrollArea } from '@/components/ui/scroll-area';

export default function ActivityFeed({ activities }) {
  return (
    <ScrollArea className="h-96 pr-4">
      <ul className="space-y-3">
        {activities.map((activity) => (
          <ActivityItem key={activity.id} activity={activity} />
        ))}
      </ul>
    </ScrollArea>
  );
}
```

---

## 10. Performance Optimizations

### 10.1 Virtualization

For columns with >50 tasks, implement virtualization:

```tsx
import { useVirtualizer } from '@tanstack/react-virtual';

const parentRef = useRef<HTMLDivElement>(null);

const virtualizer = useVirtualizer({
  count: tasks.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 120,
  overscan: 5,
});

return (
  <div ref={parentRef} className="flex-1 overflow-auto" style={{ contain: 'strict' }}>
    <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
      {virtualizer.getVirtualItems().map((item) => (
        <div
          key={tasks[item.index].id}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: `${item.size}px`,
            transform: `translateY(${item.start}px)`
          }}
        >
          <TaskCard task={tasks[item.index]} />
        </div>
      ))}
    </div>
  </div>
);
```

### 10.2 Memoization

Add these to KanbanColumn.tsx (already in example):

```typescript
const mergedTasks = useMemo(() => {
  // realtime merge logic
}, [tasks, realtimeTasks, isConnected]);

const columnProgress = useMemo(() => {
  return totalCount > 0 ? Math.round((mergedTasks.length / totalCount) * 100) : 0;
}, [mergedTasks.length, totalCount]);
```

---

## 11. Testing

### 11.1 Update Tests

New components need tests:

```typescript
// __tests__/TaskCard.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskCard from '../components/TaskCard';

describe('TaskCard', () => {
  it('is keyboard accessible', async () => {
    const mockClick = vi.fn();
    render(<TaskCard task={task} onClick={mockClick} />);

    const card = screen.getByRole('button');
    expect(card).toHaveAttribute('tabIndex', '0');

    await userEvent.keyboard('{Enter}');
    expect(mockClick).toHaveBeenCalled();
  });

  it('shows priority badge with correct color', () => {
    render(<TaskCard task={{ ...task, priority: 'urgent' }} />);
    expect(screen.getByText('urgent')).toHaveClass('bg-red-100');
  });
});
```

### 11.2 Run Tests

```bash
pnpm test
pnpm test:coverage
```

Ensure >80% coverage for new components.

---

## 12. Accessibility Audit

```bash
# Install axe DevTools browser extension OR use pa11y
pnpm add -D @axe-core/cli

# Run audit
pnpm dlx axe https://localhost:3000

# Or use jest-axe in tests
pnpm add -D jest-axe
```

---

## 13. Bundle Analysis

```bash
pnpm build
pnpm dlx @next/bundle-analyzer --open

# Target:
# Initial JS: <200KB
# KanbanBoard route: <100KB (with lazy loading)
```

---

## 14. Rollout Plan

### Phase 1: Development (1 week)
- [ ] Install dependencies (Steps 1-4)
- [ ] Create animation variants
- [ ] Implement enhanced TaskCard & KanbanColumn
- [ ] Migrate TaskDetailModal to Dialog
- [ ] Add ScrollArea to feeds
- [ ] Unit tests for new components (80%+ coverage)
- [ ] Accessibility audit (0 violations)
- [ ] Performance profiling (no dropped frames)

### Phase 2: Integration (3 days)
- [ ] Replace old components in dashboard/page.tsx
- [ ] Connect real-time hook
- [ ] Verify realtime updates with animations
- [ ] Test drag & drop with new TaskCard
- [ ] Mobile responsive testing

### Phase 3: Polish (2 days)
- [ ] Refine animations based on feedback
- [ ] Add skeleton loaders for all data fetch states
- [ ] Implement reduced motion fallbacks
- [ ] Cross-browser testing (Chrome, Firefox, Safari)
- [ ] Screen reader testing (VoiceOver, NVDA)

### Phase 4: Production (1 day)
- [ ] Bundle analysis (<200KB initial)
- [ ] Lighthouse audit (>90 score)
- [ ] Deploy to staging (Vercel preview)
- [ ] End-to-end tests (Playwright)
- [ ] Deploy to production

---

## 15. Migration Checklist

- [x] Framer Motion installed
- [x] Animation variants created
- [x] TaskCard refactored (shadCN + Framer Motion)
- [ ] KanbanColumn refactored (with skeleton loading)
- [ ] KanbanBoard updated (staggered animation)
- [ ] useRealtimeTasks hook implemented
- [ ] TaskDetailModal converted to Dialog
- [ ] Avatar component added for assignees
- [ ] ScrollArea integrated in feeds
- [ ] Badge used for priorities
- [ ] Skeleton loaders for all loading states
- [ ] Keyboard navigation verified
- [ ] Screen reader testing passed
- [ ] Reduced motion tested
- [ ] Performance profiling completed
- [ ] Unit tests >80%
- [ ] E2E tests passing
- [ ] Bundle size <200KB initial
- [ ] Lighthouse >90

---

## 16. Environment Variables

Ensure `.env.local` has:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key
```

---

## 17. Troubleshooting

### Issue: Animations not working
**Fix:** Ensure `framer-motion` imported and component wrapped with `motion.div`.

### Issue: Realtime not updating
**Fix:** Verify Supabase RLS policies and subscriptions. Check browser console for connection errors.

### Issue: Drag & drop lag
**Fix:** Enable sensor activation constraint (distance: 8px). Avoid layout animations on large containers.

### Issue: Skeleton shows forever
**Fix:** Check `isConnected` state. Realtime hook may be stuck; verify Supabase URL/key.

### Issue: Focus lost after modal close
**Fix:** Implement focus return to trigger element. Use `useFocusTrap` from `@dnd-kit/accessibility`.

---

## 18. Next Steps After Completion

Once Phase 1 done:
1. Add virtualization for columns with >50 tasks (`@tanstack/react-virtual`)
2. Implement filter & sort controls (with accessible Select components)
3. Add bulk task operations (checkboxes + keyboard)
4. Create agent profile page with editable SOUL.md (live sync)
5. Build onboarding wizard with animated page transitions

---

**Estimated Time:** 7-10 days for full implementation (1 developer)

**Key Risks:**
- Realtime integration may require Supabase schema adjustments
- Virtualization complexity for large task sets
- Accessibility testing may reveal systemic issues needing refactor

**Support:** Refer to `COMPONENT_SPECS.md` for detailed design system, `ANIMATION_VARIANTS.md` for motion patterns, and `PERFORMANCE_BEST_PRACTICES.md` for optimization strategies.
