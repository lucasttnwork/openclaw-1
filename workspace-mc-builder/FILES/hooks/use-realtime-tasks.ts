import { useEffect, useState, useCallback, useRef } from 'react';
import { RealtimeChannel } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';
import type { Task, TaskStatus } from '@/types';

interface UseRealtimeTasksOptions {
  squadId: string;
  status?: TaskStatus;
  enabled?: boolean;
}

/**
 * Hook for real-time task updates via Supabase Realtime.
 *
 * Features:
 * - Automatic subscription to task changes filtered by squad + status
 * - Merges INSERT/UPDATE/DELETE events into state
 * - Connection status tracking
 * - Error handling with retry logic
 *
 * @example
 * const { tasks, isConnected, error } = useRealtimeTasks({
 *   squadId: 'demo-squad-123',
 *   status: 'in_progress',
 *   enabled: true
 * });
 */
export function useRealtimeTasks({
  squadId,
  status,
  enabled = true
}: UseRealtimeTasksOptions) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const channelRef = useRef<RealtimeChannel | null>(null);
  const retryCountRef = useRef(0);
  const maxRetries = 3;

  // Fetch initial tasks
  const fetchInitialTasks = useCallback(async () => {
    try {
      setIsLoading(true);
      const supabase = createClient();

      const { data, error: fetchError } = await supabase
        .from('tasks')
        .select('*')
        .eq('squad_id', squadId)
        .eq('status', status)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setTasks(data || []);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, [squadId, status]);

  // Set up realtime subscription
  const subscribe = useCallback(() => {
    const supabase = createClient();
    const channelName = `tasks:${squadId}:${status || 'all'}`;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `squad_id=eq.${squadId}${status ? ` AND status=eq.${status}` : ''}`
        },
        (payload) => {
          // Batch updates to prevent excessive re-renders
          setTasks((prev) => {
            switch (payload.eventType) {
              case 'INSERT':
                // New task appears at top (assuming order by created_at desc)
                return [payload.new as Task, ...prev];
              case 'UPDATE':
                return prev.map((task) =>
                  task.id === payload.new.id ? { ...task, ...(payload.new as Task) } : task
                );
              case 'DELETE':
                return prev.filter((task) => task.id !== payload.old.id);
              default:
                return prev;
            }
          });
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsConnected(true);
          setIsLoading(false);
          retryCountRef.current = 0; // Reset retry counter on success
        } else if (status === 'CHANNEL_ERROR') {
          setIsConnected(false);
        }
      });

    channelRef.current = channel;
    return channel;
  }, [squadId, status]);

  // Retry subscription with exponential backoff
  const retrySubscribe = useCallback(() => {
    if (retryCountRef.current >= maxRetries) {
      setError(new Error('Max reconnection attempts reached'));
      return;
    }

    retryCountRef.current += 1;
    const delay = Math.min(1000 * Math.pow(2, retryCountRef.current), 10000); // Cap at 10s

    setTimeout(() => {
      subscribe();
    }, delay);
  }, [subscribe]);

  // Main effect
  useEffect(() => {
    if (!enabled) {
      setIsConnected(false);
      setIsLoading(false);
      return;
    }

    // Initial fetch
    fetchInitialTasks();

    // Subscribe to realtime
    const channel = subscribe();

    // Cleanup
    return () => {
      if (channelRef.current) {
        const supabase = createClient();
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [enabled, fetchInitialTasks, subscribe]);

  // Handle disconnection
  useEffect(() => {
    if (!isConnected && enabled && retryCountRef.current < maxRetries) {
      const timer = setTimeout(retrySubscribe, 3000);
      return () => clearTimeout(timer);
    }
  }, [isConnected, enabled, retrySubscribe]);

  // Manual refresh
  const refresh = useCallback(async () => {
    retryCountRef.current = 0;
    await fetchInitialTasks();
  }, [fetchInitialTasks]);

  return {
    tasks,
    isConnected,
    isLoading,
    error,
    refresh
  };
}
