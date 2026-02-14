'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, MessageSquare, Users, Clock, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import type { Task, TaskPriority, TaskStatus } from '@/types';
import { taskCard, fadeInUp } from '@/lib/animations/variants';

interface TaskCardProps {
  task: Task;
  isDragging?: boolean;
  onClick?: () => void;
  showActivity?: boolean;
}

/**
 * TaskCard Component
 *
 * Displays a single task in a Kanban column with:
 * - Priority badge
 * - Title & description
 * - Assignee avatars
* - Comment count indicator
 * - Drag handle
 * - Activity pulse animation
 *
 * Implements:
 * - Full keyboard navigation
 * - ARIA labels for screen readers
 * - Smooth drag & drop animations
 * - Realtime update indication
 */
export default function TaskCard({
  task,
  isDragging = false,
  onClick,
  showActivity = false
}: TaskCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const [isUpdated, setIsUpdated] = useState(false);
  const prevTaskRef = useRef(task);

  // Detect realtime changes and trigger pulse animation
  useEffect(() => {
    if (
      prevTaskRef.current.updated_at !== task.updated_at ||
      prevTaskRef.current.status !== task.status
    ) {
      setIsUpdated(true);
      const timer = setTimeout(() => setIsUpdated(false), 1500);
      return () => clearTimeout(timer);
    }
    prevTaskRef.current = task;
  }, [task.updated_at, task.status]);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({
    id: task.id,
    disabled: !isDragging, // Only enable sorting when in drag overlay mode
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: shouldReduce Motion
      ? undefined
      : isDragging
        ? undefined
        : transition,
    opacity: isSortableDragging ? 0.5 : 1,
  };

  // Priority badge colors with proper contrast
  const priorityStyles = {
    low: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    normal: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    urgent: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  };

  // Comment count (would come from API in production)
  const commentCount = task.metadata?.comment_count as number || 0;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      variants={shouldReduceMotion ? undefined : taskCard}
      initial="hidden"
      animate={isUpdated ? { scale: [1, 1.02, 1] } : 'visible'}
      exit="exit"
      transition={shouldReduceMotion ? { duration: 0 } : undefined}
      className={cn(
        'bg-card rounded-md border shadow-sm cursor-grab active:cursor-grabbing',
        'hover:border-primary/50 hover:shadow-md',
        'transition-colors',
        isDragging && 'shadow-lg ring-2 ring-primary scale-105 z-50',
        isUpdated && 'ring-2 ring-blue-500 ring-offset-1'
      )}
      {...attributes}
      {...(isDragging ? {} : listeners)} // Disable listeners when not dragging (card click)
      onClick={(e) => {
        // Prevent drag handler from firing click
        e.stopPropagation();
        onClick?.();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`Task: ${task.title}. Priority: ${task.priority}. Status: ${task.status}. ${task.assignees.length} assignee${task.assignees.length !== 1 ? 's' : ''}. ${commentCount} comment${commentCount !== 1 ? 's' : ''}`}
      aria-pressed={false}
    >
      <div className="p-3 space-y-3">
        {/* Header: Priority + Drag handle */}
        <div className="flex items-start justify-between gap-2">
          <Badge
            variant="secondary"
            className={cn('text-xs font-medium px-2 py-0.5', priorityStyles[task.priority as TaskPriority] || priorityStyles.normal)}
          >
            {task.priority}
          </Badge>

          {/* Drag handle - visually hidden but accessible */}
          <button
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            aria-label="Drag to reorder task"
            {...listeners}
          >
            <GripVertical size={16} />
          </button>
        </div>

        {/* Title */}
        <h4 className="text-sm font-medium text-card-foreground leading-snug line-clamp-2">
          {task.title}
        </h4>

        {/* Description */}
        {task.description && task.description.trim() && (
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-1">
          {/* Assignees */}
          {task.assignees.length > 0 && (
            <div
              className="flex items-center -space-x-2"
              aria-label={`Assigned to: ${task.assignees.join(', ')}`}
            >
              {task.assignees.slice(0, 3).map((assignee, idx) => (
                <Avatar
                  key={idx}
                  className="w-6 h-6 border-2 border-background"
                  title={assignee}
                >
                  <AvatarImage src={`https://avatar.vercel.sh/${assignee}.png`} alt="" />
                  <AvatarFallback className="text-[10px] bg-primary text-primary-foreground">
                    {assignee.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              ))}

              {task.assignees.length > 3 && (
                <div className="w-6 h-6 rounded-full bg-muted border-2 border-background flex items-center justify-center text-[10px] text-muted-foreground font-medium">
                  +{task.assignees.length - 3}
                </div>
              )}
            </div>
          )}

          {/* Stats: Comments */}
          {commentCount > 0 && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MessageSquare size={12} />
              <span>{commentCount}</span>
            </div>
          )}
        </div>
      </div>

      {/* Activity pulse border */}
      <AnimatePresence>
        {isUpdated && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 rounded-md border-2 border-blue-500 pointer-events-none"
            style={{ zIndex: -1 }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
