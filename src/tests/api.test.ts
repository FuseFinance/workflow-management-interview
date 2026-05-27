import request from "supertest";
import { createApp } from "../api/app";
import { seedData } from "../data/seed";
import { QueueService } from "../services/queueService";
import { WorkflowStore } from "../services/workflowStore";

function buildApp(ids: string[] = []) {
  const service = new QueueService(new WorkflowStore(seedData), () => ids.shift() ?? "generated-id");
  return createApp(service);
}

describe("queue API", () => {
  it("serves the queue workspace", async () => {
    const response = await request(buildApp()).get("/");

    expect(response.status).toBe(200);
    expect(response.text).toContain("Workflow queues");
  });

  it("returns the list of queues", async () => {
    const response = await request(buildApp()).get("/queues");

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(3);
    expect(response.body.data[0]).toMatchObject({
      id: "queue-funding-review",
      name: "Funding Review"
    });
  });

  it("returns a queue by id", async () => {
    const response = await request(buildApp()).get("/queues/queue-fraud-checks");

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      id: "queue-fraud-checks",
      priority: "high",
      workflowId: "workflow-fraud-checks"
    });
  });

  it("creates a queue", async () => {
    const response = await request(buildApp(["queue-legal-review", "workflow-legal-review"]))
      .post("/queues")
      .send({
        name: "Legal Review",
        priority: "low"
      });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      id: "queue-legal-review",
      name: "Legal Review",
      priority: "low",
      taskIds: [],
      workflowId: "workflow-legal-review",
      metrics: {
        completedCount: 0,
        avgCompletionHours: 0
      }
    });
  });

  it("updates a queue", async () => {
    const response = await request(buildApp())
      .patch("/queues/queue-income-verification")
      .send({
        name: "Income Verification - Priority",
        priority: "high"
      });

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      id: "queue-income-verification",
      name: "Income Verification - Priority",
      priority: "high",
      workflowId: "workflow-income-verification"
    });
  });

  it("returns validation errors", async () => {
    const response = await request(buildApp()).post("/queues").send({
      name: "",
      priority: "urgent"
    });

    expect(response.status).toBe(400);
    expect(response.body.error.message).toBe("Queue name is required.");
  });
});
