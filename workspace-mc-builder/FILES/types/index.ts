// Comprehensive type definitions for Mission Control
// This file consolidates all core types used across the dashboard

export type TaskStatus =
  | 'inbox'
  | 'assigned'
  | 'in_progress'
  | 'review'
  | 'done'
  | 'blocked';

export type TaskPriority = 'low' | 'normal' | 'high' | 'urgent';

export type ActivityType =
  | 'task_created'
  | 'task_status_changed'
  | 'task_assigned'
  | 'message_sent'
  | 'agent_status_changed'
  | 'comment_added'
  | 'squad_created';

export type AgentStatus = 'idle' | 'active' | 'blocked' | 'offline';

export interface Squad {
  id: string;
  name: string;
  description?: string;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface AgentSpec {
  id: string;
  squad_id: string;
  name: string;
  role: string;
  personality: string;
  expertise: string[];
  model?: string;
  soul_md: string;
  soul_md_hash: string;
  created_at: string;
  updated_at: string;
}

export interface Agent {
  id: string;
  squad_id: string;
  spec_id: string;
  name: string;
  status: AgentStatus;
  current_task_id?: string;
  last_heartbeat?: string;
  last_soul_sync?: string;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  squad_id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  created_by_id?: string;
  assignees: string[]; // Agent names
  assignee_ids?: string[]; // Agent UUIDs
  created_at: string;
  updated_at: string;
  completed_at?: string;
  blocked_reason?: string;
  metadata?: {
    comment_count?: number;
    attachments?: Attachment[];
  };
}

export interface TaskComment {
  id: string;
  task_id: string;
  author_id: string;
  author_name: string;
  content: string;
  mentions: string[]; // Agent IDs mentioned
  created_at: string;
}

export interface TaskAssignee {
  task_id: string;
  agent_id: string;
  agent_name: string;
  assigned_at: string;
}

export interface Activity {
  id: string;
  squad_id: string;
  type: ActivityType;
  actor_id?: string;
  actor_name?: string;
  task_id?: string;
  task_title?: string;
  message_id?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface Notification {
  id: string;
  agent_id: string;
  type: 'mention' | 'assignment' | 'system';
  message_id?: string;
  content: string;
  delivered: boolean;
  created_at: string;
}

export interface SquadChatMessage {
  id: string;
  squad_id: string;
  author_id?: string;
  author_name?: string;
  content: string;
  priority: 'normal' | 'urgent';
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  size: number;
  mime_type: string;
}

// API Request/Response types
export interface HeartbeatRequest {
  status: AgentStatus;
  current_task_id?: string | null;
  soul_md_hash: string;
}

export interface HeartbeatResponse {
  success: boolean;
  notifications: Notification[];
  soul_update?: {
    hash: string;
    content: string;
  };
}

export interface ApiTaskListParams {
  assigned_to?: string;
  status?: TaskStatus | `${TaskStatus}` | `${TaskStatus}`[]; // Can be string or array
  priority?: TaskPriority;
  limit?: number;
  offset?: number;
}

export interface CreateTaskRequest {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignees?: string[];
}

export interface UpdateTaskRequest {
  status?: TaskStatus;
  priority?: TaskPriority;
  description?: string;
  blocked_reason?: string;
}

export interface CommentRequest {
  content: string;
  mentions?: string[];
}

export interface SquadChatRequest {
  content: string;
  priority?: 'normal' | 'urgent';
  metadata?: Record<string, unknown>;
}

// Column definition for Kanban
export interface Column {
  id: TaskStatus;
  title: string;
}

// UI State types
export interface KanbanState {
  tasks: Task[];
  activeTask: Task | null;
  selectedTask: Task | null;
}

export interface RealtimeState<T> {
  data: T[];
  isConnected: boolean;
  isLoading: boolean;
  error: Error | null;
}

// Hook return types
export interface UseRealtimeTasksReturn {
  tasks: Task[];
  isConnected: boolean;
  isLoading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
}

export interface UseSquadReturn {
  squad: Squad | null;
  agents: Agent[];
  isLoading: boolean;
  error: Error | null;
}

// Animation variants
export interface MotionVariants {
  hidden: Record<string, unknown>;
  visible: Record<string, unknown>;
  exit?: Record<string, unknown>;
}

// Component Props types
export interface TaskCardProps {
  task: Task;
  isDragging?: boolean;
  onClick?: () => void;
  showActivity?: boolean;
  className?: string;
}

export interface KanbanColumnProps {
  column: Column;
  tasks: Task[];
  totalCount: number;
  squadId: string;
  showRealTime?: boolean;
  onTaskClick?: (task: Task) => void;
  onTaskCreate?: (title: string, status: TaskStatus) => Promise<void>;
  className?: string;
}

export interface KanbanBoardProps {
  initialTasks?: Task[];
  squadId: string;
  showRealTime?: boolean;
  onTaskSelect?: (task: Task) => void;
  onTaskUpdate?: (task: Task) => void;
  className?: string;
}

export interface ActivityFeedProps {
  activities: Activity[];
  isLoading?: boolean;
  maxItems?: number;
  showTimestamp?: boolean;
  onLoadMore?: () => void;
  className?: string;
}

export interface ActivityItemProps {
  activity: Activity;
  showTimestamp?: boolean;
  className?: string;
}

export interface SquadChatProps {
  messages: SquadChatMessage[];
  onSendMessage: (content: string, priority?: 'normal' | 'urgent') => Promise<void>;
  currentUser?: Agent;
  isLoading?: boolean;
  className?: string;
}

export interface SquadChatMessageProps {
  message: SquadChatMessage;
  isOwn: boolean;
  showTimestamp?: boolean;
  className?: string;
}

export interface AgentSidebarProps {
  agents: Agent[];
  selectedAgentId?: string;
  onAgentSelect?: (agent: Agent) => void;
  showStatus?: boolean;
  className?: string;
}

export interface AgentStatusIndicatorProps {
  status: AgentStatus;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// Utility types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends (infer U)[]
    ? DeepPartial<U>[]
    : T[P] extends object | undefined
    ? DeepPartial<T[P]>
    : T[P];
};

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

// Form types
export interface TaskFormValues {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignees: string[];
}

export interface AgentFormValues {
  name: string;
  role: string;
  personality?: string;
  expertise: string[];
  model?: string;
}
