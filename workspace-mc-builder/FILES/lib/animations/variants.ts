// lib/animations/variants.ts
import { Variants } from 'framer-motion';

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.3, ease: [0, 0, 0.2, 1] }
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.2 }
  }
};

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: [0, 0, 0.2, 1] }
  },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } }
};

export const fadeInDown: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, y: 10, transition: { duration: 0.2 } }
};

export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 30 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: [0, 0, 0.2, 1] }
  },
  exit: { opacity: 0, x: 30, transition: { duration: 0.2 } }
};

export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -30 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3 }
  },
  exit: { opacity: 0, x: -30 }
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.25, ease: [0.175, 0.885, 0.32, 1.275] }
  },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.15 } }
};

export const staggeredContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.1 }
  },
  exit: {
    opacity: 0,
    transition: { staggerChildren: 0.03, staggerDirection: -1 }
  }
};

export const staggeredContainerFast: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.025 }
  }
};

// Context-specific variants
export const kanbanColumn: Variants = {
  hidden: { opacity: 0, y: 30, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: [0, 0, 0.2, 1] }
  },
  exit: { opacity: 0, scale: 0.98, transition: { duration: 0.2 } }
};

export const taskCard: Variants = {
  hidden: { opacity: 0, y: 10, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.25, ease: [0.175, 0.885, 0.32, 1.275] }
  },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.15 } }
};

export const activityFeedItem: Variants = {
  hidden: { opacity: 0, x: -15 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  exit: { opacity: 0, x: 10, transition: { duration: 0.2 } }
};

export const squadChatMessage: Variants = {
  user: {
    hidden: { opacity: 0, x: 20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.25, ease: [0.175, 0.885, 0.32, 1.275] }
    }
  },
  other: {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.25 }
    }
  }
};

export const skeleton: Variants = {
  animate: {
    backgroundPosition: ['-200% 0', '200% 0'],
    transition: { repeat: Infinity, duration: 1.5, ease: 'linear' }
  }
};

// Layout animation (no variants needed, just use `layout` prop)
// Use transition config for layout animation smoothness
export const layoutPreserve = {
  transition: { duration: 0.3, ease: [0, 0, 0.2, 1] }
};

// Modal transitions
export const modalOverlay: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } }
};

export const modalContent: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.2, ease: [0.175, 0.885, 0.32, 1.275] }
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 10,
    transition: { duration: 0.15 }
  }
};
