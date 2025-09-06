// script.js (defer loaded)
// Class 6 To-Do List with array state + localStorage persistence

"use strict";

// --- Select DOM elements
const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const listEl = document.getElementById("todo-list");
const clearCompletedBtn = document.getElementById("clear-completed");
const clearAllBtn = document.getElementById("clear-all");

const STORAGE_KEY = "class6_todos_v1";

// --- App state: array of { id, text, completed }
let todos = [];

// --- Helpers
const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// Load from localStorage if present
function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    todos = JSON.parse(raw);
  } catch (err) {
    console.error("Failed to load todos", err);
    todos = [];
  }
}

// Save to localStorage
function saveTodos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (err) {
    console.error("Failed to save todos", err);
  }
}

// Create DOM element for one todo item
function createTodoElement(todo) {
  const li = document.createElement("li");
  li.className = "todo-item" + (todo.completed ? " completed" : "");
  li.dataset.id = todo.id;

  // Checkbox (toggle complete)
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = !!todo.completed;
  checkbox.setAttribute(
    "aria-label",
    todo.text + (todo.completed ? " completed" : "")
  );

  // Text
  const span = document.createElement("span");
  span.className = "todo-text";
  span.textContent = todo.text;

  // Actions container
  const actions = document.createElement("div");
  actions.className = "todo-actions";

  // Delete button
  const delBtn = document.createElement("button");
  delBtn.textContent = "Delete";
  delBtn.setAttribute("aria-label", "Delete " + todo.text);

  // Append children
  actions.appendChild(delBtn);
  li.appendChild(checkbox);
  li.appendChild(span);
  li.appendChild(actions);

  // Event listeners
  checkbox.addEventListener("change", () => {
    toggleTodoComplete(todo.id);
  });

  delBtn.addEventListener("click", () => {
    removeTodo(todo.id);
  });

  // Enable enter-to-edit (optional) — double click to edit
  span.addEventListener("dblclick", () => {
    enterEditMode(li, todo);
  });

  return li;
}

// Render all todos to the DOM
function render() {
  // Clear existing
  listEl.innerHTML = "";

  if (todos.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "No tasks yet — add one!";
    empty.style.color = "#666";
    listEl.appendChild(empty);
    return;
  }

  // Create a fragment for performance
  const frag = document.createDocumentFragment();
  for (const todo of todos) {
    frag.appendChild(createTodoElement(todo));
  }
  listEl.appendChild(frag);
}

// Add todo (with validation)
function addTodo(text) {
  const trimmed = text.trim();
  if (!trimmed) {
    alert("Please enter a task.");
    return;
  }

  // Optional: prevent duplicate exact text
  const exists = todos.some(
    (t) => t.text.toLowerCase() === trimmed.toLowerCase()
  );
  if (exists) {
    alert("Task already exists.");
    return;
  }

  const newTodo = { id: uid(), text: trimmed, completed: false };
  todos.unshift(newTodo); // newest first
  saveTodos();
  render();
}

// Toggle complete
function toggleTodoComplete(id) {
  todos = todos.map((t) =>
    t.id === id ? { ...t, completed: !t.completed } : t
  );
  saveTodos();
  render();
}

// Remove todo
function removeTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  saveTodos();
  render();
}

// Clear completed
function clearCompleted() {
  todos = todos.filter((t) => !t.completed);
  saveTodos();
  render();
}

// Clear all (with confirmation)
function clearAll() {
  if (!confirm("Clear all tasks?")) return;
  todos = [];
  saveTodos();
  render();
}

// Edit mode (inline) — simple implementation
function enterEditMode(li, todo) {
  const span = li.querySelector(".todo-text");
  const inputEdit = document.createElement("input");
  inputEdit.type = "text";
  inputEdit.value = todo.text;
  inputEdit.className = "edit-input";
  span.replaceWith(inputEdit);
  inputEdit.focus();

  function commit() {
    const newValue = inputEdit.value.trim();
    if (newValue) {
      todos = todos.map((t) =>
        t.id === todo.id ? { ...t, text: newValue } : t
      );
      saveTodos();
      render();
    } else {
      // If empty, cancel edit and render original
      render();
    }
  }

  inputEdit.addEventListener("blur", commit);
  inputEdit.addEventListener("keydown", (e) => {
    if (e.key === "Enter") commit();
    if (e.key === "Escape") render();
  });
}

// --- Event wiring
form.addEventListener("submit", (e) => {
  e.preventDefault();
  addTodo(input.value);
  input.value = "";
  input.focus();
});

clearCompletedBtn.addEventListener("click", clearCompleted);
clearAllBtn.addEventListener("click", clearAll);

// Initialize app
loadTodos();
render();
