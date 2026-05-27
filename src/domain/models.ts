export type QueuePriority = "low" | "medium" | "high";

export interface QueueMetrics {
  completedCount: number;
  avgCompletionHours: number;
}

export interface Queue {
  id: string;
  name: string;
  priority: QueuePriority;
  taskIds: string[];
  workflowId: string;
  metrics: QueueMetrics;
}

export interface Task {
  id: string;
  queueId: string;
  title: string;
  assigneeRole: string;
  requiredDocs: string[];
}

export interface WorkflowStep {
  id: string;
  name: string;
  rule: string;
}

export interface Workflow {
  id: string;
  queueId: string;
  steps: WorkflowStep[];
}

export interface StoreState {
  queues: Queue[];
  tasks: Task[];
  workflows: Workflow[];
}

export interface CreateQueueInput {
  name: string;
  priority: QueuePriority;
}

export interface UpdateQueueInput {
  name?: string;
  priority?: QueuePriority;
  metrics?: QueueMetrics;
}
