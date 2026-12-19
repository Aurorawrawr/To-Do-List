const STORAGE_KEY = "taskly.tasks";
const THEME_KEY = "taskly.theme";
const $ = (id) => document.getElementById(id);

let tasks = loadTasks();
let view = "all";
let subject = null;
let editingId = null;

// ---------- Storage ----------
function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.warn("Could not save tasks:", err);
  }
  render();
}

// ---------- Helpers ----------
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function toInputDate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function daysUntil(dateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(dateString + "T00:00:00") - today) / 86400000);
}

function isActiveWithDeadline(task) {
  return !task.done && Boolean(task.deadline);
}

function subjectStyle(name) {
  let hash = 0;
  for (const char of name.toLowerCase()) hash = char.charCodeAt(0) + ((hash << 5) - hash);
  const hue = Math.abs(hash) % 360;
  return `--accent: hsl(${hue} 68% 58%); --soft: hsl(${hue} 68% 58% / 0.15);`;
}

function deadlineTag(task) {
  const diff = daysUntil(task.deadline);
  const label = new Date(task.deadline + "T00:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });

  if (task.done || diff > 1) return `<span class="tag">📅 ${label}</span>`;
  if (diff < 0) return `<span class="tag overdue">⚠️ Overdue · ${label}</span>`;
  if (diff === 0) return `<span class="tag soon">🔥 Due today</span>`;
  return `<span class="tag soon">⏰ Due tomorrow</span>`;
}

// ---------- Views and sorting ----------
const VIEWS = {
  all:      { icon: "📋", title: "All tasks", empty: "No tasks yet. Add your first one!", match: () => true },
  today:    { icon: "🔥", title: "Today", empty: "Nothing due today. Enjoy the free time!", match: (t) => isActiveWithDeadline(t) && daysUntil(t.deadline) === 0 },
  upcoming: { icon: "🗓️", title: "Upcoming", empty: "No upcoming deadlines.", match: (t) => isActiveWithDeadline(t) && daysUntil(t.deadline) > 0 },
  overdue:  { icon: "⚠️", title: "Overdue", empty: "Nothing overdue. Nice work!", match: (t) => isActiveWithDeadline(t) && daysUntil(t.deadline) < 0 },
  done:     { icon: "✅", title: "Completed", empty: "No completed tasks yet.", match: (t) => t.done },
};

const SORTS = {
  deadline: (a, b) => (a.deadline || "9999-12-31").localeCompare(b.deadline || "9999-12-31"),
  newest: (a, b) => b.created - a.created,
  title: (a, b) => a.title.localeCompare(b.title),
};

function countView(name) {
  return tasks.filter((t) => VIEWS[name].match(t)).length;
}

function getVisibleTasks() {
  const query = $("search").value.trim().toLowerCase();
  const sort = SORTS[$("sortBy").value];

  return tasks
    .filter((t) => !subject || t.subject === subject)
    .filter((t) => VIEWS[view].match(t))
    .filter((t) => `${t.title} ${t.description} ${t.subject}`.toLowerCase().includes(query))
    .sort((a, b) => Number(a.done) - Number(b.done) || sort(a, b));
}

// ---------- Rendering ----------
function renderStats() {
  const stats = [
    { icon: "📋", label: "Total", value: tasks.length, hue: 235 },
    { icon: "⏳", label: "Active", value: tasks.length - countView("done"), hue: 40 },
    { icon: "✅", label: "Done", value: countView("done"), hue: 150 },
    { icon: "⚠️", label: "Overdue", value: countView("overdue"), hue: 350 },
  ];

  $("stats").innerHTML = stats
    .map((s) => `
      <div class="stat" style="--hue: ${s.hue}">
        <div class="stat-icon">${s.icon}</div>
        <div><strong>${s.value}</strong><small>${s.label}</small></div>
      </div>`)
    .join("");
}

function renderSidebar() {
  const subjects = [...new Set(tasks.map((t) => t.subject).filter(Boolean))].sort();
  if (subject && !subjects.includes(subject)) subject = null;

  $("mainNav").innerHTML = Object.entries(VIEWS)
    .map(([key, v]) => `
      <button type="button" class="nav-item${!subject && view === key ? " active" : ""}" data-view="${key}">
        <span class="nav-icon">${v.icon}</span>
        <span class="nav-label">${v.title}</span>
        <span class="count">${countView(key)}</span>
      </button>`)
    .join("");

  $("subjectNav").innerHTML = subjects
    .map((s) => `
      <button type="button" class="nav-item${subject === s ? " active" : ""}" data-subject="${escapeHtml(s)}">
        <i class="dot" style="${subjectStyle(s)}"></i>
        <span class="nav-label">${escapeHtml(s)}</span>
        <span class="count">${tasks.filter((t) => t.subject === s && !t.done).length}</span>
      </button>`)
    .join("");

  $("subjectList").innerHTML = subjects.map((s) => `<option value="${escapeHtml(s)}"></option>`).join("");
  $("subjectSection").hidden = subjects.length === 0;
  $("clearDone").hidden = countView("done") === 0;
}

function renderTasks() {
  const list = getVisibleTasks();
  const searching = $("search").value.trim() !== "";

  $("viewTitle").textContent = subject || VIEWS[view].title;
  $("resultCount").textContent = `${list.length} ${list.length === 1 ? "task" : "tasks"}`;

  if (list.length) $("emptyText").textContent = "";
  else if (searching) $("emptyText").textContent = "No tasks match your search.";
  else if (subject) $("emptyText").textContent = `No tasks in ${subject} yet.`;
  else $("emptyText").textContent = VIEWS[view].empty;

  $("taskList").innerHTML = list
    .map((t) => `
      <li class="task${t.done ? " done" : ""}" data-id="${t.id}" style="${t.subject ? subjectStyle(t.subject) : ""}">
        <input type="checkbox" class="check"${t.done ? " checked" : ""} aria-label="Mark done">
        <div class="task-body">
          <div class="task-title">${escapeHtml(t.title)}</div>
          ${t.description ? `<div class="task-desc">${escapeHtml(t.description)}</div>` : ""}
          <div class="meta">
            ${t.subject ? `<span class="tag subject">${escapeHtml(t.subject)}</span>` : ""}
            ${t.deadline ? deadlineTag(t) : ""}
          </div>
        </div>
        <div class="actions">
          <button type="button" data-action="edit" title="Edit">✏️</button>
          <button type="button" data-action="delete" title="Delete">🗑️</button>
        </div>
      </li>`)
    .join("");
}

function render() {
  renderStats();
  renderSidebar();
  renderTasks();
}

// ---------- Task list actions ----------
$("taskList").addEventListener("change", (e) => {
  const item = e.target.closest("li");
  const task = tasks.find((t) => t.id === item.dataset.id);
  if (task) task.done = e.target.checked;
  save();
});

$("taskList").addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;

  const id = button.closest("li").dataset.id;
  if (button.dataset.action === "edit") {
    openForm(tasks.find((t) => t.id === id));
  } else if (button.dataset.action === "delete") {
    tasks = tasks.filter((t) => t.id !== id);
    save();
  }
});

$("clearDone").addEventListener("click", () => {
  if (!confirm("Remove all completed tasks?")) return;
  tasks = tasks.filter((t) => !t.done);
  save();
});

// ---------- Form ----------
const modal = $("modal");
const form = $("taskForm");

function openForm(task = null) {
  editingId = task ? task.id : null;

  $("title").value = task?.title ?? "";
  $("description").value = task?.description ?? "";
  $("deadline").value = task?.deadline ?? (view === "today" ? toInputDate(new Date()) : "");
  $("subject").value = task?.subject ?? subject ?? "";

  $("formTitle").textContent = task ? "Edit task" : "New task";
  $("submitBtn").textContent = task ? "Save changes" : "Add task";

  closeMenu();
  modal.showModal();
  $("title").focus();
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const data = {
    title: $("title").value.trim(),
    description: $("description").value.trim(),
    deadline: $("deadline").value,
    subject: $("subject").value.trim(),
  };
  if (!data.title) return;

  if (editingId) {
    const task = tasks.find((t) => t.id === editingId);
    if (task) Object.assign(task, data);
  } else {
    tasks.push({ id: String(Date.now()), done: false, created: Date.now(), ...data });
  }

  modal.close();
  save();
});

$("openForm").addEventListener("click", () => openForm());
$("fab").addEventListener("click", () => openForm());
$("cancel").addEventListener("click", () => modal.close());
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.close(); // click on the backdrop
});

// Open the calendar when clicking anywhere on the date field
$("deadline").addEventListener("click", (e) => {
  try { e.target.showPicker(); } catch { /* not supported, typing still works */ }
});

// ---------- Navigation ----------
function closeMenu() {
  $("layout").classList.remove("menu-open");
}

$("menuBtn").addEventListener("click", () => $("layout").classList.add("menu-open"));
$("overlay").addEventListener("click", closeMenu);

document.querySelector(".sidebar").addEventListener("click", (e) => {
  const item = e.target.closest(".nav-item");
  if (!item) return;

  view = item.dataset.view || "all";
  subject = item.dataset.subject || null;
  closeMenu();
  render();
});

$("search").addEventListener("input", renderTasks);
$("sortBy").addEventListener("change", renderTasks);

// ---------- Theme ----------
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("themeToggle").textContent = theme === "dark" ? "☀️" : "🌙";
}

$("themeToggle").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem(THEME_KEY, next); } catch { /* ignore */ }
  setTheme(next);
});

let savedTheme = null;
try { savedTheme = localStorage.getItem(THEME_KEY); } catch { /* ignore */ }
setTheme(savedTheme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

// ---------- Init ----------
$("todayLabel").textContent = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
render();
