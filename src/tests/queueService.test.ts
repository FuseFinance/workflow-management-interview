import { seedData } from "../data/seed";
import { QueueService } from "../services/queueService";
import { WorkflowStore } from "../services/workflowStore";

function buildService(ids: string[] = []) {
  return new QueueService(new WorkflowStore(seedData), () => ids.shift() ?? "generated-id");
}

describe("QueueService", () => {
  it("lists seeded queues", () => {
    const service = buildService();

    const queues = service.listQueues();

    expect(queues).toHaveLength(3);
    expect(queues.map((queue) => queue.name)).toEqual([
      "Funding Review",
      "Income Verification",
      "Fraud Checks"
    ]);
  });

  it("gets a queue by id", () => {
    const service = buildService();

    const queue = service.getQueueById("queue-funding-review");

    expect(queue).toMatchObject({
      id: "queue-funding-review",
      name: "Funding Review",
      priority: "high",
      workflowId: "workflow-funding-review",
      taskIds: ["task-funding-bank-statements", "task-funding-dealer-review"]
    });
  });

  it("creates a queue with empty operational metrics and a workflow", () => {
    const service = buildService(["queue-manual-underwriting", "workflow-manual-underwriting"]);

    const queue = service.createQueue({
      name: "Manual Underwriting",
      priority: "medium"
    });

    expect(queue).toEqual({
      id: "queue-manual-underwriting",
      name: "Manual Underwriting",
      priority: "medium",
      taskIds: [],
      workflowId: "workflow-manual-underwriting",
      metrics: {
        completedCount: 0,
        avgCompletionHours: 0
      }
    });
  });

  it("updates queue fields without replacing relationships", () => {
    const service = buildService();

    const queue = service.updateQueue("queue-income-verification", {
      name: "Income Verification - Escalations",
      priority: "high",
      metrics: {
        completedCount: 101,
        avgCompletionHours: 6.9
      }
    });

    expect(queue).toMatchObject({
      id: "queue-income-verification",
      name: "Income Verification - Escalations",
      priority: "high",
      workflowId: "workflow-income-verification",
      taskIds: ["task-income-paystub", "task-income-employer-call"],
      metrics: {
        completedCount: 101,
        avgCompletionHours: 6.9
      }
    });
  });

  it("does not expose mutable queue state", () => {
    const service = buildService();
    const queue = service.getQueueById("queue-funding-review");

    queue?.taskIds.push("unexpected-task");
    if (queue) {
      queue.metrics.completedCount = 0;
    }

    expect(service.getQueueById("queue-funding-review")).toMatchObject({
      taskIds: ["task-funding-bank-statements", "task-funding-dealer-review"],
      metrics: {
        completedCount: 182,
        avgCompletionHours: 4.6
      }
    });
  });
});
