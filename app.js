"use strict";

const STORAGE_KEY = "edbytes-milestone-3-tasks";
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");
const count = document.querySelector("#task-count");
const countLabel = document.querySelector("#count-label");
const emptyState = document.querySelector("#empty-state");
const formMessage = document.querySelector("#form-message");

/** Load saved tasks from this browser. Invalid saved data is treated as an empty list. */
function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter((task) =>
      task && typeof task.id === "string" && typeof task.text === "string" && task.text.trim().length > 0
    );
  } catch (error) {
    // A missing, blocked, or malformed storage value should not stop the app from loading.
    return [];
  }
}

/** Save the current task list so it is restored after a refresh. */
function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    showMessage("Your browser could not save this list. Check its storage settings.");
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
    item.className = "task-item";

    const text = document.createElement("span");
    text.className = "task-text";
    // textContent keeps user-entered text safe; it is never interpreted as HTML.
    text.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.dataset.taskId = task.id;
    deleteButton.setAttribute("aria-label", `Delete task: ${task.text}`);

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

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();

  if (!text) {
    showMessage("Please enter a task before adding.");
    input.focus();
    return;
  }

  tasks.push({ id: createTaskId(), text });
  const saved = saveTasks(tasks);
  renderTasks();
  input.value = "";
  if (saved) showMessage("");
  input.focus();
});

list.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-task-id]");
  if (!button) return;

  const taskId = button.dataset.taskId;
  tasks = tasks.filter((task) => task.id !== taskId);
  const saved = saveTasks(tasks);
  renderTasks();
  if (saved) showMessage("");
  input.focus();
});

// Restore saved tasks immediately when the page opens or is refreshed.
renderTasks();
