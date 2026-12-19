const KEY = "taskly.tasks";
const $ = (id) => document.getElementById(id);
let tasks = [];
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (Array.isArray(saved)) tasks = saved;
} catch {}
let view = "all", subject = null, editingId = null;

const days = (d) => Math.round((new Date(d + "T00:00") - new Date().setHours(0, 0, 0, 0)) / 864e5);
const hasDue = (t) => !t.done && t.deadline;
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const VIEWS = {
  all: ["📋", "All tasks", "No tasks yet. Add your first one!", () => true],
  today: ["🔥", "Today", "Nothing due today. Enjoy the free time!", (t) => hasDue(t) && days(t.deadline) === 0],
  upcoming: ["🗓️", "Upcoming", "No upcoming deadlines.", (t) => hasDue(t) && days(t.deadline) > 0],
  overdue: ["⚠️", "Overdue", "Nothing overdue. Nice work!", (t) => hasDue(t) && days(t.deadline) < 0],
  done: ["✅", "Completed", "No completed tasks yet.", (t) => t.done],
};

const SORTS = {
  deadline: (a, b) => (a.deadline || "9999").localeCompare(b.deadline || "9999"),
  newest: (a, b) => b.created - a.created,
  title: (a, b) => a.title.localeCompare(b.title),
};

const tint = (s) => {
  const h = Math.abs([...s.toLowerCase()].reduce((a, c) => c.charCodeAt(0) + ((a << 5) - a), 0)) % 360;
  return `--accent:hsl(${h} 68% 58%);--soft:hsl(${h} 68% 58%/.15)`;
};

const due = (t) => {
  const d = days(t.deadline);
  const date = new Date(t.deadline + "T00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
  if (t.done || d > 1) return `<span class="tag">📅 ${date}</span>`;
  if (d < 0) return `<span class="tag overdue">⚠️ Overdue · ${date}</span>`;
  return `<span class="tag soon">${d ? "⏰ Due tomorrow" : "🔥 Due today"}</span>`;
};

const save = () => {
  localStorage.setItem(KEY, JSON.stringify(tasks));
  render();
};

function render() {
  const subjects = [...new Set(tasks.map((t) => t.subject).filter(Boolean))].sort();
  if (!subjects.includes(subject)) subject = null;

  const q = $("search").value.trim().toLowerCase();
  const list = tasks
    .filter((t) => (!subject || t.subject === subject) && VIEWS[view][3](t) && `${t.title} ${t.description} ${t.subject}`.toLowerCase().includes(q))
    .sort((a, b) => a.done - b.done || SORTS[$("sortBy").value](a, b));
  const count = (v) => tasks.filter(VIEWS[v][3]).length;

  const stats = [["📋", "Total", tasks.length], ["⏳", "Active", tasks.length - count("done")], ["✅", "Done", count("done")], ["⚠️", "Overdue", count("overdue")]];
  $("stats").innerHTML = stats
    .map(([icon, label, n]) => `<div class="stat"><div class="stat-icon">${icon}</div><div><span>${n}</span><small>${label}</small></div></div>`)
    .join("");

  $("mainNav").innerHTML = Object.entries(VIEWS)
    .map(([k, [icon, title]]) => `<button class="nav-item${!subject && view === k ? " active" : ""}" data-view="${k}"><span class="ni">${icon}</span><span class="nl">${title}</span><b class="count">${count(k)}</b></button>`)
    .join("");
  $("subjectNav").innerHTML = subjects
    .map((s) => `<button class="nav-item${s === subject ? " active" : ""}" data-subject="${esc(s)}"><i class="dot" style="${tint(s)}"></i><span class="nl">${esc(s)}</span><b class="count">${tasks.filter((t) => t.subject === s && !t.done).length}</b></button>`)
    .join("");
  $("subjectList").innerHTML = subjects.map((s) => `<option value="${esc(s)}">`).join("");
  $("subjectSection").hidden = !subjects.length;
  $("clearDone").hidden = !count("done");

  $("viewTitle").textContent = subject || VIEWS[view][1];
  $("resultCount").textContent = `${list.length} ${list.length === 1 ? "task" : "tasks"}`;
  $("emptyText").textContent = list.length ? "" : q ? "No tasks match your search." : subject ? `No tasks in ${subject} yet.` : VIEWS[view][2];
  $("taskList").innerHTML = list
    .map((t) => `
      <li class="task${t.done ? " done" : ""}" data-id="${t.id}" style="${t.subject ? tint(t.subject) : ""}">
        <input type="checkbox" class="check"${t.done ? " checked" : ""}>
        <div class="task-body">
          <div class="task-title">${esc(t.title)}</div>
          ${t.description ? `<div class="task-desc">${esc(t.description)}</div>` : ""}
          <div class="meta">${t.subject ? `<span class="tag subject">${esc(t.subject)}</span>` : ""}${t.deadline ? due(t) : ""}</div>
        </div>
        <div class="actions"><button data-act="edit" title="Edit">✏️</button><button data-act="del" title="Delete">🗑️</button></div>
      </li>`)
    .join("");
}

$("taskList").onchange = (e) => {
  tasks.find((t) => t.id === e.target.closest("li").dataset.id).done = e.target.checked;
  save();
};

$("taskList").onclick = (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const id = btn.closest("li").dataset.id;
  if (btn.dataset.act === "edit") openForm(tasks.find((t) => t.id === id));
  else {
    tasks = tasks.filter((t) => t.id !== id);
    save();
  }
};

$("clearDone").onclick = () => {
  if (!confirm("Remove all completed tasks?")) return;
  tasks = tasks.filter((t) => !t.done);
  save();
};

const modal = $("modal");
const form = $("taskForm");
form.elements.deadline.onclick = (e) => { try { e.target.showPicker(); } catch {} };

function openForm(task = {}) {
  editingId = task.id || null;
  ["title", "description", "deadline", "subject"].forEach((k) => (form.elements[k].value = task[k] ?? ""));
  form.elements.title.setCustomValidity("");
  $("formTitle").textContent = editingId ? "Edit task" : "New task";
  $("submitBtn").textContent = editingId ? "Save changes" : "Add task";
  menu(false);
  modal.showModal();
}

const newTask = () => openForm({ subject, deadline: view === "today" ? new Date().toLocaleDateString("en-CA") : "" });
$("openForm").onclick = $("fab").onclick = newTask;
$("cancel").onclick = () => modal.close();

modal.onpointerdown = (e) => {
  if (e.target === modal) modal.close();
};

form.elements.title.oninput = (e) => e.target.setCustomValidity("");

form.onsubmit = (e) => {
  e.preventDefault();
  const data = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
  if (!data.title) {
    form.elements.title.setCustomValidity("Please enter a task title.");
    form.elements.title.reportValidity();
    return;
  }
  const existing = editingId ? tasks.find((t) => t.id === editingId) : null;
  if (existing) Object.assign(existing, data);
  else tasks.push({ id: Date.now().toString(), done: false, created: Date.now(), ...data });
  editingId = null;
  modal.close();
  save();
};

const menu = (open) => $("layout").classList.toggle("menu-open", open);
$("menuBtn").onclick = () => menu(true);
$("overlay").onclick = () => menu(false);

document.querySelector(".sidebar").onclick = (e) => {
  const item = e.target.closest(".nav-item");
  if (!item) return;
  view = item.dataset.view || "all";
  subject = item.dataset.subject || null;
  menu(false);
  render();
};

$("search").oninput = $("sortBy").oninput = render;

const root = document.documentElement;
const setTheme = (t) => {
  root.dataset.theme = t;
  $("themeToggle").textContent = t === "dark" ? "☀️" : "🌙";
};

$("themeToggle").onclick = () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("taskly.theme", next);
  setTheme(next);
};

setTheme(localStorage.getItem("taskly.theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

$("todayLabel").textContent = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
render();
```[cite: 1, 2, 3]
