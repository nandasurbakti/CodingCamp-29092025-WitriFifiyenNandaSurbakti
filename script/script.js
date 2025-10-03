let todos = [];
let currentFilter = "all";
let searchQuery = "";

const form = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const dateInput = document.getElementById("dateInput");
const searchInput = document.getElementById("searchInput");
const taskList = document.getElementById("taskList");
const filterBtn = document.getElementById("filterBtn");
const filterModal = document.getElementById("filterModal");
const deleteAllBtn = document.getElementById("deleteAllBtn");
const todoError = document.getElementById("todoError");
const dateError = document.getElementById("dateError");

const today = new Date().toISOString().split("T")[0];
dateInput.value = today;

form.addEventListener("submit", (e) => {
  e.preventDefault();

  todoError.classList.remove("show");
  dateError.classList.remove("show");

  const todoText = todoInput.value.trim();
  const todoDate = dateInput.value;

  let isValid = true;

  if (todoText === "") {
    todoError.classList.add("show");
    isValid = false;
  }

  if (todoDate === "") {
    dateError.classList.add("show");
    isValid = false;
  }

  if (!isValid) return;

  const todo = {
    id: Date.now(),
    text: todoText,
    date: todoDate,
    completed: false,
  };

  todos.push(todo);
  todoInput.value = "";
  dateInput.value = today;

  renderTasks();
});

searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value.toLowerCase();
  renderTasks();
});

filterBtn.addEventListener("click", () => {
  filterModal.classList.add("show");
});

filterModal.addEventListener("click", (e) => {
  if (e.target === filterModal) {
    filterModal.classList.remove("show");
  }
});

document.querySelectorAll(".filter-option").forEach((option) => {
  option.addEventListener("click", () => {
    document
      .querySelectorAll(".filter-option")
      .forEach((o) => o.classList.remove("active"));
    option.classList.add("active");
    currentFilter = option.dataset.filter;
    filterModal.classList.remove("show");
    renderTasks();
  });
});

deleteAllBtn.addEventListener("click", () => {
  if (confirm("Apakah kamu yakin untuk menghapus semuanya?")) {
    todos = [];
    renderTasks();
  }
});

function toggleComplete(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    renderTasks();
  }
}

function deleteTask(id) {
  if (confirm("Hapus tugas/kegiatan ini?")) {
    todos = todos.filter((t) => t.id !== id);
    renderTasks();
  }
}

function getFilteredTasks() {
  const today = new Date().toISOString().split("T")[0];

  let filtered = [...todos];

  if (currentFilter === "today") {
    filtered = filtered.filter((t) => t.date === today);
  } else if (currentFilter === "upcoming") {
    filtered = filtered.filter((t) => t.date > today && !t.completed);
  } else if (currentFilter === "completed") {
    filtered = filtered.filter((t) => t.completed);
  } else if (currentFilter === "pending") {
    filtered = filtered.filter((t) => !t.completed);
  }

  if (searchQuery) {
    filtered = filtered.filter((t) =>
      t.text.toLowerCase().includes(searchQuery)
    );
  }

  filtered.sort((a, b) => new Date(a.date) - new Date(b.date));

  return filtered;
}

function getStatus(todo) {
  if (todo.completed) return "completed";
  const today = new Date().toISOString().split("T")[0];
  if (todo.date < today) return "overdue";
  return "pending";
}

function formatDate(dateStr) {
  const date = new Date(dateStr + "T00:00:00");
  const options = { day: "numeric", month: "short", year: "numeric" };
  return date.toLocaleDateString("en-US", options);
}

function renderTasks() {
  const filtered = getFilteredTasks();

  if (filtered.length === 0) {
    taskList.innerHTML = `
                    <div class="empty-state">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M9 11l3 3L22 4"></path>
                            <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"></path>
                        </svg>
                        <p>Tidak ada tugas/kegiatan</p>
                    </div>
                `;
  } else {
    taskList.innerHTML = filtered
      .map((todo) => {
        const status = getStatus(todo);
        return `
                        <div class="task-row">
                            <div class="task-name">
                                <div class="task-checkbox ${
                                  todo.completed ? "checked" : ""
                                }" onclick="toggleComplete(${todo.id})"></div>
                                <span class="task-text ${
                                  todo.completed ? "completed" : ""
                                }">${escapeHtml(todo.text)}</span>
                            </div>
                            <div class="task-date">${formatDate(
                              todo.date
                            )}</div>
                            <div>
                                <span class="status-badge ${status}">${status}</span>
                            </div>
                            <div class="task-actions">
                                <button class="btn-action delete" onclick="deleteTask(${
                                  todo.id
                                })">Delete</button>
                            </div>
                        </div>
                    `;
      })
      .join("");
  }

  updateStats();
}

function updateStats() {
  const total = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const pending = total - completed;
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

  document.getElementById("totalCount").textContent = total;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("pendingCount").textContent = pending;
  document.getElementById("progressCount").textContent = progress + "%";
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.key === "f") {
    e.preventDefault();
    searchInput.focus();
  }
});

renderTasks();
