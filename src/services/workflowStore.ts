import { Queue, StoreState, Task, Workflow } from "../domain/models";

function copy<T>(value: T): T {
  return structuredClone(value);
}

export class WorkflowStore {
  private state: StoreState;

  constructor(initialState: StoreState) {
    this.state = copy(initialState);
  }

  listQueues(): Queue[] {
    return copy(this.state.queues);
  }

  getQueueById(id: string): Queue | undefined {
    const queue = this.state.queues.find((item) => item.id === id);
    return queue ? copy(queue) : undefined;
  }

  saveQueue(queue: Queue): Queue {
    const index = this.state.queues.findIndex((item) => item.id === queue.id);

    if (index >= 0) {
      this.state.queues[index] = copy(queue);
    } else {
      this.state.queues.push(copy(queue));
    }

    return copy(queue);
  }

  listTasksByQueueId(queueId: string): Task[] {
    return copy(this.state.tasks.filter((task) => task.queueId === queueId));
  }

  saveTask(task: Task): Task {
    const index = this.state.tasks.findIndex((item) => item.id === task.id);

    if (index >= 0) {
      this.state.tasks[index] = copy(task);
    } else {
      this.state.tasks.push(copy(task));
    }

    return copy(task);
  }

  getWorkflowByQueueId(queueId: string): Workflow | undefined {
    const workflow = this.state.workflows.find((item) => item.queueId === queueId);
    return workflow ? copy(workflow) : undefined;
  }

  saveWorkflow(workflow: Workflow): Workflow {
    const index = this.state.workflows.findIndex((item) => item.id === workflow.id);

    if (index >= 0) {
      this.state.workflows[index] = copy(workflow);
    } else {
      this.state.workflows.push(copy(workflow));
    }

    return copy(workflow);
  }
}
