'use client';

import { useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, Loader2 } from 'lucide-react';
import KanbanColumnHeader from './kanban-column-header';
import TaskCard from './TaskCard';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { useRealtimeTasks } from '@/hooks/use-realtime-tasks';
import type { Column, Task, TaskStatus } from '@/types';
import { kanbanColumn, taskCard, staggeredContainer } from '@/lib/animations/variants';

interface KanbanColumnProps {
  column: Column;
  tasks: Task[];
  totalCount: number;
  squadId: string;
  showRealTime?: boolean;
  onTaskClick?: (task: Task) => void;
  onTaskCreate?: (title: string, status: TaskStatus) => Promise<void>;
}

/**
 * KanbanColumn Component
 *
 * Displays tasks for a single column with:
 * - Drag & drop support (dnd-kit)
 * - Framer Motion layout animations
 * - Real-time updates via Supabase
 * - Loading skeleton states
 * - Add task inline form
 * - Progress indicator
 * - Full accessibility (ARIA landmarks)
 *
 * @example
 * <KanbanColumn
 *   column={{ id: 'in_progress', title: 'In Progress' }}
 *   tasks={tasks}
 *   totalCount={totalTasks}
 *   squadId="demo-squad-123"
 *   showRealTime={true}
 *   onTaskClick={handleTaskSelect}
 * />
 */
export default function KanbanColumn({
  column,
  tasks,
  totalCount,
  squadId,
  showRealTime = false,
  onTaskClick,
  onTaskCreate
}: KanbanColumnProps) {
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Real-time subscription for this column's tasks
  const { tasks: realtimeTasks, isConnected, error, isLoading } = useRealtimeTasks({
    squadId,
    status: column.id,
    enabled: showRealTime
  });

  // Merge local + realtime tasks
  // Strategy: Use realtime as source of truth when connected, fallback to local tasks
  const mergedTasks = useMemo(() => {
    if (!showRealTime || !isConnected || realtimeTasks.length === 0) {
      return tasks;
    }
    return realtimeTasks;
  }, [tasks, realtimeTasks, showRealTime, isConnected]);

  const columnProgress = useMemo(() => {
    return totalCount > 0 ? Math.round((mergedTasks.length / totalCount) * 100) : 0;
  }, [mergedTasks.length, totalCount]);

  // Handlers with proper memoization
  const handleCreateTask = useCallback(async () => {
    if (!newTaskTitle.trim()) return;

    setIsCreating(true);
    try {
      await onTaskCreate?.(newTaskTitle.trim(), column.id);
      setNewTaskTitle('');
      setIsAddingTask(false);
    } catch (error) {
      console.error('Failed to create task:', error);
      // TODO: Show toast notification
    } finally {
      setIsCreating(false);
    }
  }, [newTaskTitle, column.id, onTaskCreate]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleCreateTask();
    }
    if (e.key === 'Escape') {
      setIsAddingTask(false);
      setNewTaskTitle('');
    }
  }, [handleCreateTask]);

  // Loading state for realtime connection
  if (isLoading) {
    return (
      <div className="flex-shrink-0 w-80 bg-muted/50 rounded-lg border border-border flex flex-col">
        <div className="p-4 border-b space-y-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-3 w-16" />
        </div>
        <div className="flex-1 p-3 space-y-3 min-h-[200px]">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex-shrink-0 w-80 bg-destructive/5 rounded-lg border border-destructive/20 flex flex-col items-center justify-center p-6">
        <AlertCircle className="h-8 w-8 text-destructive mb-2" />
        <p className="text-sm text-destructive-foreground text-center">
          Realtime connection failed
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={() => window.location.reload()}
        >
          Retry
        </Button>
      </div>
    );
  }

  return (
    <SortableContext
      id={column.id}
      items={mergedTasks.map((t) => t.id)}
      strategy={verticalListSortingStrategy}
    >
      <motion.div
        layout
        initial="hidden"
        animate="visible"
        exit="exit"
        variants={kanbanColumn}
        className="flex-shrink-0 w-80 bg-card rounded-lg border shadow-sm flex flex-col max-h-full group"
        data-column={column.id}
        role="region"
        aria-roledescription="kanban column"
        aria-label={`${column.title} column, ${mergedTasks.length} task${mergedTasks.length !== 1 ? 's' : ''}`}
      >
        {/* Header */}
        <KanbanColumnHeader
          column={column}
          taskCount={mergedTasks.length}
          progress={columnProgress}
        />

        {/* Task List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-[200px]">
          <AnimatePresence mode="popLayout" initial={false}>
            {mergedTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onClick={() => onTaskClick?.(task)}
                showActivity={showRealTime}
              />
            ))}
          </AnimatePresence>

          {mergedTasks.length === 0 && !isAddingTask && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-8 text-muted-foreground text-sm border-2 border-dashed border-muted rounded-md"
            >
              No tasks in this column
            </motion.div>
          )}
        </div>

        {/* Add Task Section */}
        <div className="p-3 border-t bg-muted/30">
          {isAddingTask ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2"
            >
              <Textarea
                autoFocus
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Enter task title..."
                className="resize-none min-h-[60px] text-sm"
                maxLength={200}
                rows={2}
                onKeyDown={handleKeyDown}
                aria-label="New task title"
              />
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={handleCreateTask}
                  disabled={!newTaskTitle.trim() || isCreating}
                  className="flex-1"
                >
                  {isCreating ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Plus className="h-4 w-4 mr-2" />
                  )}
                  {isCreating ? 'Creating...' : 'Create'}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setIsAddingTask(false);
                    setNewTaskTitle('');
                  }}
                  disabled={isCreating}
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-muted-foreground hover:text-foreground"
              onClick={() => setIsAddingTask(true)}
              aria-label={`Add task to ${column.title} column`}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Task
            </Button>
          )}
        </div>

        {/* Realtime connection indicator */}
        {showRealTime && (
          <div
            className="absolute top-4 right-4 w-2 h-2 rounded-full ring-2 ring-background"
            aria-label="Realtime connection status"
            title={isConnected ? 'Connected' : 'Disconnected'}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-full h-full rounded-full"
              style={{
                backgroundColor: isConnected ? 'hsl(var(--success))' : 'hsl(var(--warning))',
              }}
            />
          </div>
        )}
      </motion.div>
    </SortableContext>
  );
}
