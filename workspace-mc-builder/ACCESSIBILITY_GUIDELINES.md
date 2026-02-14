# Accessibility Guidelines for Mission Control

## 1. Core Principles

Mission Control follows WCAG 2.1 AA guidelines:
- **Perceivable:** Content must be presentable in ways users can perceive
- **Operable:** Interface must be navigable and operable
- **Understandable:** Content must be readable and predictable
- **Robust:** Content must work with current and future tools (including assistive tech)

## 2. Keyboard Navigation

### Tab Order

```typescript
// ✅ Logical tab order follows visual flow
// 1. Header (logo, navigation, user menu)
// 2. Sidebar (agent list)
// 3. Kanban board (column 1 → column N)
// 4. Activity feed
// 5. Squad chat
// 6. Modals (trap focus)
```

### Focus Management

```typescript
// TaskCard: Focusable and actionable
export default function TaskCard({ onClick }: TaskCardProps) {
  return (
    <div
      role="button"
      tabIndex={0} // Makes div focusable
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      aria-label="Task: Setup database schema"
    >
      {/* Content */}
    </div>
  );
}
```

**Focus Trap in Modals**

```typescript
import { useFocusTrap } from '@dnd-kit/accessibility';
import { useEffect } from 'react';

function TaskDetailModal({ isOpen, onClose }) {
  const trapRef = useFocusTrap(isOpen);

  // Return focus to trigger element when closing
  useEffect(() => {
    if (!isOpen) {
      triggerElementRef.current?.focus();
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent ref={trapRef}>
        {/* Modal content */}
      </DialogContent>
    </Dialog>
  );
}
```

### Skip Links

```html
<!-- In layout.tsx, before main content -->
<a
  href="#main-content"
  className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-primary text-primary-foreground px-4 py-2 rounded-md z-50"
>
  Skip to main content
</a>

<main id="main-content" tabIndex="-1">
  {/* Dashboard content */}
</main>
```

## 3. Screen Reader Support

### Live Regions

```typescript
// Announce important updates to screen readers
import { LiveAnnouncer } from '@dnd-kit/accessibility';

// Wrap DndContext
<DndContext
  accessibility={{
    announcements: {
      onDragStart: ({ active }) => `Moved task ${active.id}`,
      onDragEnd: ({ active, over }) =>
        over ? `Placed ${active.id} in ${over.id}` : `Cancelled move`
    }
  }}
>
  <LiveAnnouncer />
  {/* ... */}
</DndContext>

// Custom announcements for realtime updates
const [announcement, setAnnouncement] = useState('');

useEffect(() => {
  if (newTaskAdded) {
    setAnnouncement(`New task "${newTask.title}" added to ${newTask.status} column`);
    // Clear after 1秒
    setTimeout(() => setAnnouncement(''), 1000);
  }
}, [newTaskAdded]);

return (
  <div aria-live="polite" aria-atomic="true" className="sr-only">
    {announcement}
  </div>
);
```

### ARIA Labels & Descriptions

```typescript
// TaskCard with comprehensive aria
<div
  role="button"
  aria-label={`Task: ${task.title}. Priority: ${task.priority}. ${task.assignees.length} assignees. ${commentCount} comments`}
  aria-describedby={`task-desc-${task.id} task-meta-${task.id}`}
>
  <h4 id={`task-title-${task.id}`}>{task.title}</h4>
  {task.description && (
    <p id={`task-desc-${task.id}`}>{task.description}</p>
  )}
  <div id={`task-meta-${task.id}`}>
    Priority: {task.priority}, Status: {task.status}
  </div>
</div>
```

### Landmark Roles

```typescript
// KanbanColumn as landmark
<div role="region" aria-label="In Progress column">
  <h2>In Progress</h2>
  {/* Tasks */}
</div>

// Dashboard layout
<header role="banner">...</header>
<nav aria-label="Main navigation">...</nav>
<main role="main">...</main>
<aside aria-label="Agent sidebar">...</aside>
<footer role="contentinfo">...</footer>
```

## 4. Focus Indicators

### Visible Focus States

```css
/* In globals.css */
:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}

/* Custom focus for interactive elements */
button:focus-visible {
  outline: 2px solid hsl(var(--primary));
  outline-offset: 2px;
}

/* For drag handles (no default focus) */
.drag-handle:focus-visible {
  outline: 2px solid hsl(var(--ring));
  border-radius: 4px;
}

/* Remove outline for mouse users only */
button:focus:not(:focus-visible) {
  outline: none;
}
```

### Skip Focus Trap

```typescript
// Ensure first focusable element in modal is focused on open
useEffect(() => {
  if (isOpen) {
    const focusable = modalRef.current?.querySelector<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusable?.focus();
  }
}, [isOpen]);
```

## 5. Color Contrast

### Checking Contrast

```css
/* shadCN/ui components already meet AA contrast */
/* Verify with these tools:
   - Lighthouse DevTools
   - axe DevTools
   - WebAIM Contrast Checker
*/

/* Example: Primary button */
.bg-primary.text-primary-foreground {
  /* Primary: #0f172a (dark slate)
     Foreground: #f8fafc (light slate)
     Contrast ratio: 16.1:1 ✓ AA (4.5:1), AAA (7:1) */
}

/* Example: Muted text */
.text-muted-foreground {
  /* Foreground: #64748b (slate 500)
     Background: #ffffff (white)
     Contrast ratio: 7.4:1 ✓ AA */
}
```

### Contrast Testing Script

```bash
# Use pa11y CI/CD
npx pa11y-cli https://localhost:3000 --standard WCAG2AA
```

## 6. Headings & Structure

### Hierarchical Headings

```tsx
// ✅ GOOD: h1 → h2 → h3 sequence
<main>
  <h1>Dashboard</h1>
  <section>
    <h2>Kanban Board</h2>
    <div role="group" aria-labelledby="kanban-heading">
      <h3 id="kanban-heading">In Progress</h3>
      {/* Column */}
    </div>
  </section>
</main>

// ❌ BAD: Skip levels
<h1>Dashboard</h1>
<h3>Kanban Board</h3> // Missing h2
```

## 7. Form Accessibility

### Labels & Instructions

```typescript
// ✅ Label every input
<div>
  <Label htmlFor="task-title">Task Title</Label>
  <Input
    id="task-title"
    aria-describedby="task-title-help"
  />
  <p id="task-title-help" className="text-sm text-muted-foreground">
    Enter a concise title (max 100 characters)
  </p>
</div>

// ❌ Missing label
<Input placeholder="Task title..." /> // No programmatic label
```

### Error States

```typescript
// ✅ Associate errors with inputs
<Input
  id="email"
  aria-invalid={!!error}
  aria-describedby="email-error"
/>
{error && (
  <p id="email-error" className="text-sm text-destructive" role="alert">
    {error}
  </p>
)}

// ✅ Inline validation (not just on submit)
<form noValidate onSubmit={handleSubmit}>
  {/* Real-time validation with aria-live */}
  <Input aria-describedby="validation-message" />
  <div aria-live="polite">
    {validationError && <p>{validationError}</p>}
  </div>
</form>
```

## 8. Drag & Drop Accessibility

### dnd-kit Built-in Accessibility

```typescript
<DndContext
  accessibility={{
    // Restrict dragged items to viewport
    restrictDraggingToViewport: true,

    // Custom announcements
    announcements: {
      onDragStart: ({ active }) => ({
        message: `Picked up ${active.id}`,
        // Optional: { assertion: 'polite' | 'assertive' }
      }),
      onDragOver: ({ active, over }) => ({
        message: over ? `${active.id} over ${over.id}` : '',
      }),
      onDragEnd: ({ active, over }) => ({
        message: over
          ? `Dropped ${active.id} onto ${over.id}`
          : `Cancelled drag of ${active.id}`,
      }),
      onDragCancel: ({ active }) => ({
        message: `Cancelled drag of ${active.id}`,
      }),
    },

    // Screen reader hint for draggable items
    draggableDraggingMessage: 'Dragging {item}. Press space to drop.',
  }}
>
  <LiveAnnouncer />
  {/* ... */}
</DndContext>
```

### Manual Enhancements

```typescript
// Drag handle with proper labeling
<button
  {...listeners} // dnd-kit attributes
  aria-label="Drag to reorder task"
  role="button"
  tabIndex={0}
>
  <GripVertical />
</button>

// Drop zone indicators
<div
  role="button"
  aria-dropeffect="move"
  data-is-over={isOver ? 'true' : undefined}
>
  {/* Column content */}
</div>
```

## 9. Loading States

### Skeleton Loading

```typescript
// ✅ Use Skeleton for content loading
import { Skeleton } from '@/components/ui/skeleton';

// Good: Skeleton mimics actual content shape
<div className="space-y-3">
  {[1, 2, 3].map(i => (
    <Skeleton key={i} className="h-24 w-full" />
  ))}
</div>

// ❌ Bad: Spinner for content regions
<div className="spinner"></div> // Not meaningful to screen readers

// ✅ Good: Include sr-only text
<div aria-busy="true" aria-label="Loading tasks">
  <Spinner />
  <span className="sr-only">Loading tasks, please wait</span>
</div>
```

### Async Operations

```typescript
// ✅ Announced to screen readers
const [statusMessage, setStatusMessage] = useState('');

const handleSubmit = async () => {
  setStatusMessage('Saving...');
  await saveTask();
  setStatusMessage('Task saved successfully');
  setTimeout(() => setStatusMessage(''), 3000);
};

return (
  <div aria-live="polite" aria-atomic="true" className="sr-only">
    {statusMessage}
  </div>
);
```

## 10. Animations & Reduced Motion

### Respects User Preference

```typescript
import { useReducedMotion } from 'framer-motion';

function TaskCard() {
  const shouldReduce = useReducedMotion();

  const variants = shouldReduce
    ? { hidden: {}, visible: {} }
    : taskCard;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={variants}
    >
      {/* Content */}
    </motion.div>
  );
}
```

### CSS Motion Reduction

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

## 11. Testing Accessibility

### Tools

```bash
# ESLint plugin
pnpm add -D eslint-plugin-jsx-a11y
```

```json
// .eslintrc.json
{
  "plugins": ["jsx-a11y"],
  "rules": {
    "jsx-a11y/anchor-is-valid": "error",
    "jsx-a11y/aria-props": "error",
    "jsx-a11y/aria-proptypes": "error",
    "jsx-a11y/aria-unsupported-elements": "error",
    "jsx-a11y/role-has-required-aria-props": "error",
    "jsx-a11y/role-supports-aria-props": "error"
  }
}
```

### Automated Testing

```typescript
// vitest + @testing-library/react
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

test('TaskCard is keyboard accessible', async () => {
  render(<TaskCard task={task} onClick={mockOnClick} />);

  // Should be focusable
  const card = screen.getByRole('button');
  expect(card).toHaveAttribute('tabIndex', '0');

  // Should respond to Enter key
  await userEvent.keyboard('{Enter}');
  expect(mockOnClick).toHaveBeenCalled();

  // Should have accessible label
  expect(card).toHaveAttribute('aria-label', expect.stringContaining(task.title));
});
```

```typescript
// axe-core integration
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

test('no accessibility violations', async () => {
  const { container } = render(<KanbanBoard />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

### Manual Testing Checklist

- [ ] All interactive elements reachable via Tab (no tab traps)
- [ ] Focus visible on all interactive elements (2px minimum)
- [ ] Screen reader reads content logically (NVDA, JAWS, VoiceOver)
- [ ] Headings in correct order (h1 → h2 → h3)
- [ ] Images have alt text (or alt="" if decorative)
- [ ] Form inputs have labels
- [ ] Error messages associated with inputs
- [ ] Color contrast ≥4.5:1 for normal text, 3:1 for large text
- [ ] No reliance on color alone (e.g., "red items" also have icons)
- [ ] Keyboard operable drag & drop (dnd-kit supports this)
- [ ] Reduced motion disables non-essential animations

## 12. Component Accessibility Checklist

Every component must pass:

```markdown
- [ ] Keyboard navigable (Tab, Enter, Space, Arrow keys as appropriate)
- [ ] Proper ARIA roles/attributes
- [ ] Focus management (no focus loss)
- [ ] Visible focus indicator (2px+ offset)
- [ ] Color contrast compliant
- [ ] Screen reader announcements for dynamic content
- [ ] Respects `prefers-reduced-motion`
- [ ] Text resizable up to 200% without clipping
- [ ] Touch target ≥44×44px (mobile)
- [ ] Language attribute set (`lang="en"`)
```

## 13. Next Steps

1. **Run automated audits:**
   ```bash
   pnpm dlx lighthouse https://localhost:3000 --view
   pnpm dlx pa11y https://localhost:3000
   ```

2. **Manual keyboard testing:**
   - Tab through entire dashboard
   - Use only keyboard to complete a task: create → assign → comment → complete

3. **Screen reader testing:**
   - NVDA (Windows)
   - VoiceOver (macOS/iOS)
   - JAWS (if available)

4. **Mobile testing:**
   - Touch target size (≥44×44px)
   - Zoom 200% (text should reflow)
   - Screen reader gesture navigation

5. **Code review checklist** (add to REVIEWER.md):
   - All new components pass axe-core audit
   - Focus visible on interactive elements
   - ARIA labels present where needed
   - Keyboard navigation tested

---

**Resources:**
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)
- [dnd-kit Accessibility](https://docs.dndkit.com/accessibility)
- [Framer Motion Reduced Motion](https://www.framer.com/motion/accessibility/#reduced-motion)
- [React.Aria](https://react-spectrum.adobe.com/react-aria/) (use for complex widgets in v2)
