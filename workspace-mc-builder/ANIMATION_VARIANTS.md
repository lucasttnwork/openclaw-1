# Framer Motion Animation Variants

Standardized animation configurations for Mission Control.

## Usage

```typescript
import { motion } from 'framer-motion';
import { fadeInUp, staggeredContainer } from '@/lib/animations/variants';

// Simple fade in
<motion.div
  initial="hidden"
  animate="visible"
  variants={fadeInUp}
>
  Content
</motion.div>

// Staggered list
<motion.ul
  initial="hidden"
  animate="visible"
  variants={staggeredContainer}
>
  {items.map(item => (
    <motion.li key={item.id} variants={fadeInUp}>
      {item.content}
    </motion.li>
  ))}
</motion.ul>

// Layout animations (automatic)
<motion.div layout>
  Moves smoothly when siblings change size
</motion.div>
```

## Variants

### Fade Variants

**fadeIn**
```typescript
{
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } },
  exit: { opacity: 0, transition: { duration: 0.2 } }
}
```
Use: Modal overlays, backdrop, simple fades.

**fadeInUp**
```typescript
{
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: [0, 0, 0.2, 1] }
  },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } }
}
```
Use: List items, cards entering from below.

**fadeInDown**
```typescript
{
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, y: 10 }
}
```
Use: Dropdowns, tooltips appearing above.

### Scale Variants

**scaleIn**
```typescript
{
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.2, ease: [0.175, 0.885, 0.32, 1.275] }
  },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.15 } }
}
```
Use: Details modal, popovers, alert dialogs.

**scaleInFromSide**
```typescript
{
  hidden: { opacity: 0, scale: 0.9, x: 40 },
  visible: {
    opacity: 1,
    scale: 1,
    x: 0,
    transition: { duration: 0.3, ease: [0, 0, 0.2, 1] }
  }
}
```
Use: Side panels, drawer navigation.

### Slide Variants

**slideInRight**
```typescript
{
  hidden: { opacity: 0, x: 30 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: [0, 0, 0.2, 1] }
  },
  exit: { opacity: 0, x: 30 }
}
```
Use: User messages in chat, floating panels.

**slideInLeft**
```typescript
{
  hidden: { opacity: 0, x: -30 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, x: -30 }
}
```
Use: Incoming chat messages, notifications.

### Container Variants

**staggeredContainer**
```typescript
{
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.1 }
  }
}
```
Use: Lists, grids, feed items. Children must have individual variants.

**staggeredContainerFast**
```typescript
{
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.025 }
  }
}
```
Use: Dense lists where 25ms gap is appropriate.

### Context-specific Variants

**kanbanColumn**
```typescript
{
  hidden: { opacity: 0, y: 30, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: [0, 0, 0.2, 1] }
  },
  exit: { opacity: 0, scale: 0.98, transition: { duration: 0.2 } }
}
```
Use: Kanban column mount/unmount.

**taskCard**
```typescript
{
  hidden: { opacity: 0, y: 10, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.25, ease: [0.175, 0.885, 0.32, 1.275] }
  },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.15 } }
}
```
Use: Task card appear/disappear.

**activityFeedItem**
```typescript
{
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  exit: { opacity: 0, x: 10, transition: { duration: 0.2 } }
}
```
Use: Activity log entries.

**squadChatMessage**
```typescript
const userMessage = {
  hidden: { opacity: 0, x: 20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.25, ease: [0.175, 0.885, 0.32, 1.275] }
  }
};

const otherMessage = {
  hidden: { opacity: 0, x: -20 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.25 }
  }
};
```
Use: Team chat bubbles (directional based on sender).

## Layout Animations

Use `layout` prop for automatic position/size animations:

```typescript
<motion.div layout>
  Automatically animates when container size/position changes
</motion.div>

// Add spring physics for bouncy feel
<motion.div layout transition={{ type: 'spring', stiffness: 300, damping: 30 }}>
  Spring layout animation
</motion.div>
```

Apply `layout` to:
- Sortable items (TaskCard)
- Columns (KanbanColumn)
- Any element that reorders visually

## Drag & Drop Specific

```typescript
// Drag overlay (floating copy)
<motion.div
  drag
  dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
  dragElastic={0.2}
  whileDrag={{ scale: 1.05, rotate: 2, zIndex: 9999 }}
  style={{ cursor: 'grabbing' }}
>
  Draggable item
</motion.div>

// Visual feedback during drag
const dragVariants = {
  idle: { scale: 1 },
  dragging: { scale: 1.1, boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }
};

<motion.div
  animate={isDragging ? 'dragging' : 'idle'}
  variants={dragVariants}
>
```

## Realtime Update Indication

```typescript
// Highlight task when updated externally
const [justUpdated, setJustUpdated] = useState(false);

useEffect(() => {
  if (taskUpdatedRemotely) {
    setJustUpdated(true);
    const timer = setTimeout(() => setJustUpdated(false), 1500);
    return () => clearTimeout(timer);
  }
}, [taskUpdatedRemotely]);

<motion.div
  animate={
    justUpdated
      ? { backgroundColor: ['rgba(59, 130, 246, 0.1)', 'transparent'] }
      : {}
  }
  transition={{ duration: 1.5 }}
>
  Updated content
</motion.div>
```

## Performance Tips

1. **Avoid animating layout properties** on large lists; use `transform` and `opacity` only.
2. **Limit concurrent animations** to <20 elements to maintain 60fps.
3. **Use `layoutId`** for shared element transitions between routes.
4. **Disable animations for reduced motion**:
   ```typescript
   const shouldReduceMotion = useReducedMotion();
   const variants = shouldReduceMotion ? {} : fadeInUp;
   ```
5. **GPU acceleration**: Always animate `transform` and `opacity`.

## Common Patterns

### Staggered List Entry
```tsx
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.2 }
  }
};

<ListContainer variants={containerVariants} initial="hidden" animate="visible">
  {items.map(item => (
    <ListItem key={item.id} variants={listItemVariant} />
  ))}
</ListContainer>
```

### Route Transitions
```tsx
// layout.tsx
export default function RootLayout({ children }) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      exit="hidden"
      variants={pageTransition}
    >
      {children}
    </motion.div>
  );
}
```

### Conditional Rendering with AnimatePresence
```tsx
<AnimatePresence mode="wait">
  {isModalOpen && (
    <motion.div
      variants={modalVariants}
      initial="hidden"
      animate="visible"
      exit="hidden"
    >
      <ModalContent />
    </motion.div>
  )}
</AnimatePresence>
```

---

**Bundle Size:** ~35 KB gzipped. Ensure code splitting for pages not needing animations.
