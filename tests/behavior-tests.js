"use strict";

// Lightweight, dependency-free DOM harness for the task-list behavior.
// Run from this folder with: node tests/behavior-tests.js
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const appSource = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");

class FakeElement {
  constructor(tagName = "div") {
    this.tagName = tagName.toUpperCase();
    this.children = [];
    this.listeners = {};
    this.dataset = {};
    this.attributes = {};
    this.className = "";
    this.textContent = "";
    this.value = "";
    this.hidden = false;
  }
  addEventListener(type, callback) { this.listeners[type] = callback; }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = [...nodes]; }
  setAttribute(name, value) { this.attributes[name] = value; }
  focus() { this.focused = true; }
  closest(selector) {
    if (selector === "button[data-task-id]" && this.tagName === "BUTTON" && this.dataset.taskId) return this;
    return null;
  }
}

class FakeStorage {
  constructor(seed = null) { this.values = new Map(); if (seed !== null) this.values.set("edbytes-milestone-3-tasks", seed); }
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
  setItem(key, value) { this.values.set(key, String(value)); }
}

function makeApp(storage = new FakeStorage()) {
  const selectors = ["#task-form", "#task-input", "#task-list", "#task-count", "#count-label", "#empty-state", "#form-message"];
  const elements = Object.fromEntries(selectors.map((selector) => [selector, new FakeElement()]));
  elements["#task-form"].tagName = "FORM";
  const document = {
    querySelector(selector) { return elements[selector]; },
    createElement(tagName) { return new FakeElement(tagName); }
  };
  const context = {
    document,
    localStorage: storage,
    window: { crypto: { randomUUID: (() => { let id = 0; return () => `test-id-${++id}`; })() } },
    console,
    Math,
    JSON,
    String,
    Array
  };
  vm.createContext(context);
  vm.runInContext(appSource, context, { filename: "app.js" });
  return { elements, storage };
}

function assert(condition, message) {
  if (!condition) throw new Error(`FAIL: ${message}`);
  console.log(`PASS: ${message}`);
}

// Start empty, reject whitespace, then add a normal task.
const storage = new FakeStorage();
let app = makeApp(storage);
const form = app.elements["#task-form"];
const input = app.elements["#task-input"];
const list = app.elements["#task-list"];
assert(list.children.length === 0 && app.elements["#empty-state"].hidden === false, "initial view shows an empty list");
input.value = "   \t  ";
form.listeners.submit({ preventDefault() {} });
assert(list.children.length === 0 && app.elements["#form-message"].textContent.includes("Please enter"), "blank and whitespace-only text is rejected");
input.value = "Finish Java practice";
form.listeners.submit({ preventDefault() {} });
assert(list.children.length === 1 && list.children[0].children[0].textContent === "Finish Java practice", "a nonblank task is added");
assert(JSON.parse(storage.getItem("edbytes-milestone-3-tasks")).length === 1, "task is saved after adding");

// Reinitialize with the same storage to simulate a page refresh.
app = makeApp(storage);
assert(app.elements["#task-list"].children.length === 1, "saved task is restored after refresh");
const deleteButton = app.elements["#task-list"].children[0].children[1];
app.elements["#task-list"].listeners.click({ target: deleteButton });
assert(app.elements["#task-list"].children.length === 0, "delete action removes the selected task");
assert(JSON.parse(storage.getItem("edbytes-milestone-3-tasks")).length === 0, "deletion is saved to storage");

// Malformed stored JSON should not crash app startup.
const brokenStorage = new FakeStorage("{not-valid-json");
const recoveredApp = makeApp(brokenStorage);
assert(recoveredApp.elements["#task-list"].children.length === 0, "malformed saved data is handled safely");

// Task text is rendered as text, not HTML markup.
const safeStorage = new FakeStorage(JSON.stringify([{ id: "safe-1", text: "<script>not markup</script>" }]));
const safeApp = makeApp(safeStorage);
const renderedText = safeApp.elements["#task-list"].children[0].children[0].textContent;
assert(renderedText === "<script>not markup</script>", "user-entered content is rendered as text");

console.log("\nAll 9 behavior checks passed.");
