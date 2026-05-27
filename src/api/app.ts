import path from "path";
import express, { NextFunction, Request, Response } from "express";
import { NotFoundError, ValidationError } from "../domain/errors";
import { QueueService, createQueueService } from "../services/queueService";

interface HttpError extends Error {
  statusCode?: number;
}

export function createApp(queueService: QueueService = createQueueService()) {
  const app = express();

  app.use(express.json());
  app.use(express.static(path.join(process.cwd(), "public")));

  app.get("/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.get("/queues", (_request, response) => {
    response.json({ data: queueService.listQueues() });
  });

  app.get("/queues/:id", (request, response, next) => {
    const queue = queueService.getQueueById(request.params.id);

    if (!queue) {
      next(new NotFoundError(`Queue ${request.params.id} was not found.`));
      return;
    }

    response.json({ data: queue });
  });

  app.post("/queues", (request, response, next) => {
    try {
      const queue = queueService.createQueue(request.body);
      response.status(201).json({ data: queue });
    } catch (error) {
      next(error);
    }
  });

  app.patch("/queues/:id", (request, response, next) => {
    try {
      const queue = queueService.updateQueue(request.params.id, request.body);
      response.json({ data: queue });
    } catch (error) {
      next(error);
    }
  });

  app.use((error: HttpError, _request: Request, response: Response, _next: NextFunction) => {
    const statusCode =
      error instanceof ValidationError || error instanceof NotFoundError
        ? error.statusCode
        : error.statusCode ?? 500;

    response.status(statusCode).json({
      error: {
        message: error.message || "Unexpected error."
      }
    });
  });

  return app;
}
