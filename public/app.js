const state = {
  queues: [],
  selectedQueueId: null
};

const elements = {
  totalQueues: document.querySelector("#totalQueues"),
  totalTasks: document.querySelector("#totalTasks"),
  highPriorityQueues: document.querySelector("#highPriorityQueues"),
  avgCompletion: document.querySelector("#avgCompletion"),
  queueRows: document.querySelector("#queueRows"),
  apiStatus: document.querySelector("#apiStatus"),
  refreshButton: document.querySelector("#refreshButton"),
  detailName: document.querySelector("#detailName"),
  detailPriority: document.querySelector("#detailPriority"),
  detailWorkflow: document.querySelector("#detailWorkflow"),
  detailTasks: document.querySelector("#detailTasks"),
  detailMetrics: document.querySelector("#detailMetrics"),
  updateQueueForm: document.querySelector("#updateQueueForm"),
  updateName: document.querySelector("#updateName"),
  updatePriority: document.querySelector("#updatePriority"),
  updateButton: document.querySelector("#updateButton"),
  createQueueForm: document.querySelector("#createQueueForm"),
  createName: document.querySelector("#createName"),
  createPriority: document.querySelector("#createPriority"),
  toast: document.querySelector("#toast")
};

async function requestJson(url, options) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json"
    },
    ...options
  });
  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.error?.message ?? "Request failed.");
  }

  return payload.data;
}

async function loadQueues() {
  elements.apiStatus.textContent = "Loading";
  elements.apiStatus.classList.remove("error");

  try {
    state.queues = await requestJson("/queues");
    if (!state.selectedQueueId && state.queues.length > 0) {
      state.selectedQueueId = state.queues[0].id;
    }
    if (!state.queues.some((queue) => queue.id === state.selectedQueueId)) {
      state.selectedQueueId = state.queues[0]?.id ?? null;
    }

    elements.apiStatus.textContent = "Online";
    render();
  } catch (error) {
    elements.apiStatus.textContent = "Error";
    elements.apiStatus.classList.add("error");
    showToast(error.message, true);
  }
}

function render() {
  renderSummary();
  renderRows();
  renderDetail();
}

function renderSummary() {
  const totalTasks = state.queues.reduce((sum, queue) => sum + queue.taskIds.length, 0);
  const highPriorityQueues = state.queues.filter((queue) => queue.priority === "high").length;
  const completedQueues = state.queues.filter((queue) => queue.metrics.completedCount > 0);
  const avgCompletion =
    completedQueues.length === 0
      ? 0
      : completedQueues.reduce((sum, queue) => sum + queue.metrics.avgCompletionHours, 0) /
        completedQueues.length;

  elements.totalQueues.textContent = String(state.queues.length);
  elements.totalTasks.textContent = String(totalTasks);
  elements.highPriorityQueues.textContent = String(highPriorityQueues);
  elements.avgCompletion.textContent = `${avgCompletion.toFixed(1)}h`;
}

function renderRows() {
  elements.queueRows.replaceChildren();

  state.queues.forEach((queue) => {
    const row = document.createElement("tr");
    row.className = queue.id === state.selectedQueueId ? "selected" : "";

    row.innerHTML = `
      <td>
        <button type="button" data-queue-id="${queue.id}">
          <span class="queue-name"></span>
          <span class="queue-id"></span>
        </button>
      </td>
      <td><span class="priority-pill ${queue.priority}"></span></td>
      <td></td>
      <td></td>
    `;

    row.querySelector(".queue-name").textContent = queue.name;
    row.querySelector(".queue-id").textContent = queue.id;
    row.querySelector(".priority-pill").textContent = queue.priority;
    row.children[2].textContent = String(queue.taskIds.length);
    row.children[3].textContent = String(queue.metrics.completedCount);
    elements.queueRows.append(row);
  });
}

function renderDetail() {
  const queue = getSelectedQueue();
  const hasQueue = Boolean(queue);

  elements.updateName.disabled = !hasQueue;
  elements.updatePriority.disabled = !hasQueue;
  elements.updateButton.disabled = !hasQueue;

  if (!queue) {
    elements.detailName.textContent = "Select a queue";
    elements.detailPriority.textContent = "-";
    elements.detailWorkflow.textContent = "-";
    elements.detailTasks.textContent = "-";
    elements.detailMetrics.textContent = "-";
    elements.updateName.value = "";
    elements.updatePriority.value = "medium";
    return;
  }

  elements.detailName.textContent = queue.name;
  elements.detailPriority.textContent = queue.priority;
  elements.detailWorkflow.textContent = queue.workflowId;
  elements.detailTasks.textContent = queue.taskIds.join(", ") || "No tasks";
  elements.detailMetrics.textContent =
    `${queue.metrics.completedCount} completed, ${queue.metrics.avgCompletionHours}h average`;
  elements.updateName.value = queue.name;
  elements.updatePriority.value = queue.priority;
}

function getSelectedQueue() {
  return state.queues.find((queue) => queue.id === state.selectedQueueId);
}

function selectQueue(id) {
  state.selectedQueueId = id;
  render();
}

async function createQueue(event) {
  event.preventDefault();

  try {
    const queue = await requestJson("/queues", {
      method: "POST",
      body: JSON.stringify({
        name: elements.createName.value,
        priority: elements.createPriority.value
      })
    });

    elements.createQueueForm.reset();
    elements.createPriority.value = "medium";
    state.selectedQueueId = queue.id;
    await loadQueues();
    showToast("Queue created.");
  } catch (error) {
    showToast(error.message, true);
  }
}

async function updateQueue(event) {
  event.preventDefault();
  const queue = getSelectedQueue();

  if (!queue) {
    return;
  }

  try {
    await requestJson(`/queues/${queue.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        name: elements.updateName.value,
        priority: elements.updatePriority.value
      })
    });

    await loadQueues();
    showToast("Queue updated.");
  } catch (error) {
    showToast(error.message, true);
  }
}

function showToast(message, isError = false) {
  elements.toast.textContent = message;
  elements.toast.classList.toggle("error", isError);
  elements.toast.classList.add("visible");

  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => {
    elements.toast.classList.remove("visible");
  }, 2600);
}

elements.refreshButton.addEventListener("click", loadQueues);
elements.queueRows.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-queue-id]");

  if (button) {
    selectQueue(button.dataset.queueId);
  }
});
elements.createQueueForm.addEventListener("submit", createQueue);
elements.updateQueueForm.addEventListener("submit", updateQueue);

loadQueues();
