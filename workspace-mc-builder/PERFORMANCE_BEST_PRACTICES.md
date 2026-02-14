# Performance Best Practices for Mission Control

## 1. React Component Optimization

### Memoization Strategy

**UseMemo for Expensive Computations**
```typescript
// ✅ GOOD: Memoize filtered/derived data
const tasksByColumn = useMemo(() => {
  return tasks.reduce((acc, task) => {
    const { status } = task;
    if (!acc[status]) acc[status] = [];
    acc[status].push(task);
    return acc;
  }, {} as Record<TaskStatus, Task[]>);
}, [tasks]);

// ❌ BAD: Computed directly in render (recomputes on every render)
const tasksByColumn = tasks.reduce(...); // Outside useMemo
```

**UseCallback for Event Handlers**
```typescript
// ✅ GOOD: Memoize to prevent child re-renders
const handleTaskClick = useCallback((task: Task) => {
  setSelectedTask(task);
}, []);

const handleStatusChange = useCallback(async (taskId: string, status: TaskStatus) => {
  await api.updateTask(taskId, { status });
}, []);

// ❌ BAD: Inline arrow functions passed as props
<TaskCard onClick={(task) => setSelectedTask(task)} />
// Child re-renders every parent render due to new function reference
```

**Memoize Component Instances**
```typescript
// ✅ GOOD: Heavy components that rarely change
const TaskCardMemo = useMemo(
  () => memo(TaskCard),
  []
);

// Use in render
return (
  <TaskCardMemo task={task} onClick={handleTaskClick} />
);
```

### Proper Dependency Arrays

```typescript
// ✅ GOOD: Explicit dependencies
useEffect(() => {
  fetchTasks();
}, [fetchTasks]); // fetchTasks wrapped in useCallback

// ✅ GOOD: Empty deps for subscription cleanup only
useEffect(() => {
  const subscription = subscribeToUpdates(handleUpdate);
  return () => subscription.unsubscribe();
}, []); // handleUpdate wrapped in useCallback with stable refs

// ❌ BAD: Missing dependencies causes stale closures
useEffect(() => {
  setTasks(data);
}, [data]); // Missing setTasks (built-in, ok) and other closure vars
```

## 2. Realtime Subscription Optimization

### Debounce Rapid Updates

```typescript
// When Supabase sends bursts of updates, debounce state updates
import { debounce } from 'lodash-es';

const [tasks, setTasks] = useState<Task[]>([]);

const debouncedUpdate = useMemo(
  () => debounce((newTasks: Task[]) => {
    setTasks(newTasks);
  }, 100), // 100ms debounce
  []
);

// In realtime handler
useEffect(() => {
  if (updates.length > 0) {
    const merged = mergeTasks(tasks, updates);
    debouncedUpdate(merged);
  }
}, [updates, tasks, debouncedUpdate]);
```

### Batch Supabase Queries

```typescript
// ❌ BAD: Multiple sequential queries
const [tasks, setTasks] = useState([]);
const [agents, setAgents] = useState([]);
useEffect(() => {
  fetchTasks().then(setTasks);
  fetchAgents().then(setAgents);
}, []);

// ✅ GOOD: Parallel queries with Promise.all
useEffect(() => {
  const [tasks, agents] = await Promise.all([
    fetchTasks(),
    fetchAgents()
  ]);
  setTasks(tasks);
  setAgents(agents);
}, []);
```

### Subscription Filtering

```typescript
// Only subscribe to what you need
const { tasks } = useRealtimeTasks({
  squadId,
  status: 'in_progress', // Filter on server, not client
  enabled: showRealTime
});

// Don't fetch all tasks and filter client-side
// Filter on Supabase to reduce payload size
```

## 3. List Virtualization

### When to Virtualize

Virtualize when:
- >50 items in a single scrollable container
- Each item >100px height
- Frequent updates (realtime)

Implement with `@tanstack/react-virtual`:

```typescript
import { useVirtualizer } from '@tanstack/react-virtual';

const parentRef = useRef<HTMLDivElement>(null);

const virtualizer = useVirtualizer({
  count: tasks.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 120, // Estimated height per task card
  overscan: 5, // Render 5 extra items above/below viewport
});

return (
  <div
    ref={parentRef}
    className="h-[600px] overflow-auto"
    style={{ contain: 'strict' }} // Performance optimization
  >
    <div
      style={{
        height: `${virtualizer.getTotalSize()}px`,
        width: '100%',
        position: 'relative'
      }}
    >
      {virtualizer.getVirtualItems().map((virtualItem) => (
        <div
          key={tasks[virtualItem.index].id}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: `${virtualItem.size}px`,
            transform: `translateY(${virtualItem.start}px)`
          }}
        >
          <TaskCard task={tasks[virtualItem.index]} />
        </div>
      ))}
    </div>
  </div>
);
```

### Virtualization Tips
- Keep item height consistent for best performance
- Use `contain: 'strict'` on scroll container
- Avoid nested scrolling (one scroll container per viewport)
- Set `overscan: 3-5` based on item complexity

## 4. Drag & Drop Performance

### dnd-kit Optimizations

```typescript
// ✅ GOOD: Wrap sensors in useSensor + useSensors
const sensors = useSensors(
  useSensor(PointerSensor, {
    activationConstraint: {
      distance: 8, // 8px drag required to activate
    },
  })
);

// ✅ GOOD: Use closestCorners collision detection (O(log n))
<DndContext collisionDetection={closestCorners} sensors={sensors}>
  ...
</DndContext>

// ✅ GOOD: Disable animations during drag for smoother performance
const handleDragStart = () => {
  // Set global flag to disable non-essential animations
  document.body.classList.add('dragging');
};

const handleDragEnd = () => {
  document.body.classList.remove('dragging');
};

// In CSS:
.dragging * {
  transition-duration: 0ms !important;
}
```

### Limit Sortable Context Scope

```typescript
// ❌ BAD: Single SortableContext for all columns (causes O(n²) collision checks)
<SortableContext items={allTasks}>
  {columns.map(col => <Column tasks={col.tasks} />)}
</SortableContext>

// ✅ GOOD: Per-column SortableContext (O(n) per column)
{columns.map(col => (
  <SortableContext key={col.id} items={col.tasks}>
    <Column tasks={col.tasks} />
  </SortableContext>
))}
```

## 5. Image Optimization

```typescript
// Use next/image for avatars (if external URLs)
import Image from 'next/image';

<Avatar>
  <AvatarImage
    src={`https://avatar.vercel.sh/${assignee}.png`}
    alt=""
    width={24}
    height={24}
    loading="lazy"
  />
  <AvatarFallback>{initials}</AvatarFallback>
</Avatar>

// Local avatars: Use img with proper sizing
<img
  src="/avatars/lead.png"
  alt=""
  width={24}
  height={24}
  className="w-6 h-6 rounded-full object-cover"
  loading="lazy"
/>
```

## 6. Bundle Size Optimization

### Code Splitting (Already Implemented)

```typescript
// ✅ Already using dynamic imports in page.tsx
const KanbanBoard = dynamic(
  () => import('./components/kanban-board'),
  { ssr: false, loading: () => <Skeleton className="h-96" /> }
);
```

### Tree Shaking

```json
// package.json: Ensure using 'export' not 'module' for ES modules
{
  "exports": {
    ".": "./dist/index.js",
    "./components/*": "./dist/components/*"
  }
}
```

### Avoid Large Dependencies

```json
// ❌ Avoid: moment.js (300KB)
// ✅ Use: date-fns (modular, ~20KB per function)

import { formatDistanceToNow } from 'date-fns';

// ❌ Avoid: lodash (entire bundle ~70KB)
// ✅ Use: lodash-es with tree-shaking OR specific functions
import debounce from 'lodash-es/debounce'; // Only import what you need
```

## 7. CSS Optimization

### Critical CSS

```typescript
// globals.css: Keep minimal critical CSS
// Component-specific styles go in component CSS modules or Tailwind classes

// Avoid: Deep selector nesting
.nested .component .element { ... } // Bad - increases CSS size

// Prefer: Flat Tailwind utility classes
<div className="p-4 border rounded-lg" />
```

### Containment

```css
/* Use CSS containment for scroll areas */
.overflow-auto {
  contain: layout style paint; /* Optimizes rendering */
}

/* Also on virtualized containers */
.virtual-list {
  contain: strict;
}
```

## 8. State Management

### Lifting State Minimally

```typescript
// ❌ BAD: All state in parent, passes down many props
const [tasks, setTasks] = useState<Task[]>([]);
const [selectedTask, setSelectedTask] = useState<Task | null>(null);
const [filters, setFilters] = useState({ status: 'all' });
const [search, setSearch] = useState('');

// ✅ GOOD: Colocate state where used
// TaskCard manages its own "isHovered" state
// Column manages its own "isAddingTask" state
// Use context/global state only for cross-component data
```

### Zustand/Context for Global State

If you need global state (e.g., current squad, user auth), use Zustand:

```typescript
// store/squadStore.ts
import { create } from 'zustand';

interface SquadStore {
  squadId: string;
  setSquadId: (id: string) => void;
  agents: Agent[];
  setAgents: (agents: Agent[]) => void;
}

export const useSquadStore = create<SquadStore>((set) => ({
  squadId: '',
  setSquadId: (id) => set({ squadId: id }),
  agents: [],
  setAgents: (agents) => set({ agents })
}));
```

## 9. Animations Performance

### Framer Motion Best Practices

```typescript
// ✅ GOOD: Use layout for smooth position changes
<motion.div layout>
  Reorders smoothly without explicit position animation
</motion.div>

// ✅ GOOD: Limit layout animations to small components
// Avoid layout on large containers (expensive)

// ✅ GOOD: Use will-change sparingly - Framer handles this
// Only add manually if you see jank in DevTools Performance tab

// ❌ BAD: Animating box-shadow or border-radius (causes repaints)
<motion.div animate={{ boxShadow: '...' }} /> // Bad for performance

// ✅ GOOD: Transform and opacity only
<motion.div animate={{ scale: 1.1, opacity: 0.8 }} />
```

### Reduced Motion Support

```typescript
import { useReducedMotion } from 'framer-motion';

function Component() {
  const shouldReduce = useReducedMotion();

  const variants = shouldReduce
    ? { hidden: {}, visible: {} } // No animation
    : fadeInUp;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={variants}
    />
  );
}
```

## 10. Monitoring & Metrics

### React DevTools Profiler

1. Open DevTools → Profiler
2. Record interaction (e.g., drag task, add task)
3. Look for:
   - **High commit time** (>16ms = drop below 60fps)
   - **Unnecessary re-renders** (check "Highlight updates")
   - **Component flame graph** (find bottlenecks)

### Bundle Analysis

```bash
pnpm build
pnpm dlx @next/bundle-analyzer --open
```

Check for:
- Large dependencies (>50KB gzipped)
- Duplicate packages
- Unused exports

### Lighthouse Audit

```bash
pnpm dlx lighthouse https://localhost:3000 --view
```

Target:
- Performance >90
- First Contentful Paint <1.5s
- Time to Interactive <3s
- Total Blocking Time <150ms

## 11. Specific to Mission Control

### Kanban Board Optimizations

1. **Virtualize long columns (>50 tasks)**
```typescript
// Use @tanstack/react-virtual for columns with >50 items
// Estimate 120px per task card height
```

2. **Batch realtime updates**
```typescript
// Debounce updates by 100ms
// Prevent re-render per individual task change
```

3. **Memoize column filters**
```typescript
const tasksByStatus = useMemo(() => {
  return tasks.groupBy(t => t.status);
}, [tasks]);
```

### Activity Feed

1. **Limit to 50 items**
```typescript
const { data, error } = await supabase
  .from('activities')
  .select('*')
  .order('created_at', { ascending: false })
  .limit(50); // Server-side limit
```

2. **Virtualize if >20 items visible**
```typescript
// Typically activity feed shows 10-15 items, no virtualization needed
// But if showing history (100+), use virtual list
```

### Squad Chat

1. **Paginate messages**
```typescript
// Load initial 50, fetch more on scroll to top
const { data, error } = await supabase
  .from('squad_chat')
  .select('*')
  .order('created_at', { ascending: false })
  .limit(50);
```

2. **Optimistic UI for sent messages**
```typescript
// Show message immediately, rollback on error
setMessages(prev => [optimisticMessage, ...prev]);
```

### Agent Sidebar

1. **Static data = no optimization needed**
- Only 3-5 agents
- Refresh on heartbeat only (every 2-5 min)

## 12. Development Checklist

Before committing performance changes:

- [ ] Test with React DevTools Profiler (no unnecessary re-renders)
- [ ] Bundle size analysis (bundle-analyzer)
- [ ] Lighthouse score >90
- [ ] Test on low-end device/slow 3G
- [ ] Verify `useMemo`/`useCallback` actually improve (measure)
- [ ] Check realtime updates don't cause jank
- [ ] Validate reduced-motion media query respect

## 13. Common Pitfalls

| Issue | Cause | Fix |
|-------|-------|-----|
| List flickers on reorder | Missing `layout` prop | Add `layout` to sortable items |
| Drag lag | Too many items in single Context | Split into per-column contexts |
| Realtime updates slow | No debouncing | Add 100ms debounce to setState |
| Bundle too large | Unoptimized imports | Use dynamic imports, check bundle-analyzer |
| Memory leak | Forgetting cleanup | Ensure useEffect returns cleanup function |
| Stale state | Missing deps | Add ESLint exhaustive-deps rule |

### ESLint Rules

```json
{
  "plugins": ["react-hooks"],
  "rules": {
    "react-hooks/exhaustive-deps": "error",
    "react-hooks/rules-of-hooks": "error"
  }
}
```

---

**Remember:** Measure before optimizing. Use DevTools Profiler to identify actual bottlenecks, not guessed ones.
