import { randomUUID } from "crypto";
import { NotFoundError } from "../domain/errors";
import { CreateQueueInput, Queue, UpdateQueueInput, Workflow } from "../domain/models";
import { assertNonEmptyName, assertQueueMetrics, assertQueuePriority } from "../domain/validation";
import { seedData } from "../data/seed";
import { WorkflowStore } from "./workflowStore";

type IdGenerator = () => string;

const emptyMetrics = {
  completedCount: 0,
  avgCompletionHours: 0
};

export class QueueService {
  constructor(
    private readonly store: WorkflowStore,
    private readonly generateId: IdGenerator = randomUUID
  ) {}

  createQueue(input: CreateQueueInput): Queue {
    const queueId = this.generateId();
    const workflow: Workflow = {
      id: this.generateId(),
      queueId,
      steps: []
    };

    const queue: Queue = {
      id: queueId,
      name: assertNonEmptyName(input.name),
      priority: assertQueuePriority(input.priority),
      taskIds: [],
      workflowId: workflow.id,
      metrics: emptyMetrics
    };

    this.store.saveWorkflow(workflow);
    return this.store.saveQueue(queue);
  }

  updateQueue(id: string, input: UpdateQueueInput): Queue {
    const existingQueue = this.getQueueOrThrow(id);

    const nextQueue: Queue = {
      ...existingQueue,
      name: input.name === undefined ? existingQueue.name : assertNonEmptyName(input.name),
      priority:
        input.priority === undefined ? existingQueue.priority : assertQueuePriority(input.priority),
      metrics: input.metrics === undefined ? existingQueue.metrics : assertQueueMetrics(input.metrics)
    };

    return this.store.saveQueue(nextQueue);
  }

  listQueues(): Queue[] {
    return this.store.listQueues();
  }

  getQueueById(id: string): Queue | undefined {
    return this.store.getQueueById(id);
  }

  private getQueueOrThrow(id: string): Queue {
    const queue = this.store.getQueueById(id);

    if (!queue) {
      throw new NotFoundError(`Queue ${id} was not found.`);
    }

    return queue;
  }
}

export function createQueueService(): QueueService {
  return new QueueService(new WorkflowStore(seedData));
}
