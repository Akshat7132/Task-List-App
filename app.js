
"use strict";

const STORAGE_KEY = "edbytes-milestone-3-tasks";

const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");
const count = document.querySelector("#task-count");
const countLabel = document.querySelector("#count-label");
const emptyState = document.querySelector("#empty-state");
const formMessage = document.querySelector("#form-message");

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(task =>
        task &&
        typeof task.id === "string" &&
        typeof task.text === "string" &&
        task.text.trim().length > 0
      )
      .map(task => ({
        ...task,
        completed: task.completed === true
      }));

  } catch (error) {
    return [];
  }
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    showMessage("Your browser could not save this list.");
    return false;
  }
}

let tasks = loadTasks();

function showMessage(message = "") {
  formMessage.textContent = message;
}

function createTaskId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function renderTasks() {
  list.replaceChildren();

  count.textContent = String(tasks.length);
  countLabel.textContent = tasks.length === 1 ? " task" : " tasks";

  emptyState.hidden = tasks.length > 0;

  for (const task of tasks) {
    const item = document.createElement("li");

    item.className = task.completed
      ? "task-item is-completed"
      : "task-item";

    const text = document.createElement("label");
    text.className = "task-text";
    text.textContent = task.text;

    // Checkbox for completing a task
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "complete-checkbox";
    checkbox.checked = task.completed;
    checkbox.dataset.taskId = task.id;

    checkbox.setAttribute(
      "aria-label",
      task.completed
        ? `Mark ${task.text} as incomplete`
        : `Mark ${task.text} as completed`
    );

    text.append(checkbox);

    // Delete button
    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.dataset.taskId = task.id;

    deleteButton.setAttribute(
      "aria-label",
      `Delete task: ${task.text}`
    );

    const deleteIcon = document.createElement("span");
    deleteIcon.className = "delete-icon";
    deleteIcon.setAttribute("aria-hidden", "true");
    deleteIcon.textContent = "×";

    const deleteLabel = document.createElement("span");
    deleteLabel.textContent = "Delete";

    deleteButton.append(deleteIcon, deleteLabel);

    item.append(text, deleteButton);
    list.append(item);
  }
}

// Add new task
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = input.value.trim();

  if (!text) {
    showMessage("Please enter a task before adding.");
    input.focus();
    return;
  }

  tasks.push({
    id: createTaskId(),
    text,
    completed: false
  });

  const saved = saveTasks(tasks);

  renderTasks();
  input.value = "";

  if (saved) showMessage("");

  input.focus();
});

// Mark task as completed or incomplete
list.addEventListener("change", (event) => {
  const checkbox = event.target;

  if (
    checkbox.type !== "checkbox" ||
    !checkbox.dataset.taskId
  ) {
    return;
  }

  const task = tasks.find(
    task => task.id === checkbox.dataset.taskId
  );

  if (!task) return;

  task.completed = checkbox.checked;

  const saved = saveTasks(tasks);

  renderTasks();

  if (saved) showMessage("");
});

// Delete task
list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-task-id]");

  if (!button) return;

  const taskId = button.dataset.taskId;

  tasks = tasks.filter(task => task.id !== taskId);

  const saved = saveTasks(tasks);

  renderTasks();

  if (saved) showMessage("");

  input.focus();
});

// Load saved tasks on page refresh
renderTasks();
