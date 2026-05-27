import { QueueMetrics, QueuePriority } from "./models";
import { ValidationError } from "./errors";

const queuePriorities: QueuePriority[] = ["low", "medium", "high"];

export function assertNonEmptyName(value: unknown): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ValidationError("Queue name is required.");
  }

  return value.trim();
}

export function assertQueuePriority(value: unknown): QueuePriority {
  if (!queuePriorities.includes(value as QueuePriority)) {
    throw new ValidationError("Queue priority must be low, medium, or high.");
  }

  return value as QueuePriority;
}

export function assertQueueMetrics(value: unknown): QueueMetrics {
  if (
    !value ||
    typeof value !== "object" ||
    typeof (value as QueueMetrics).completedCount !== "number" ||
    typeof (value as QueueMetrics).avgCompletionHours !== "number"
  ) {
    throw new ValidationError("Queue metrics must include completedCount and avgCompletionHours.");
  }

  const metrics = value as QueueMetrics;

  if (metrics.completedCount < 0 || metrics.avgCompletionHours < 0) {
    throw new ValidationError("Queue metrics cannot be negative.");
  }

  return {
    completedCount: metrics.completedCount,
    avgCompletionHours: metrics.avgCompletionHours
  };
}
