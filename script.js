:root {
  --bg: #f6f7fc;
  --surface: #fff;
  --surface-2: #f3f4fb;
  --text: #2a2d45;
  --muted: #8a8fa8;
  --border: #eceef7;
  --primary: #7c83ff;
  --primary-soft: #eceeff;
  --danger: #f06a7a;
  --warn-bg: #ffe9ec;
  --warn-text: #d6455a;
  --soon-bg: #fff4d9;
  --soon-text: #a06a00;
  --shadow: 0 2px 16px rgba(110, 120, 190, 0.08);
  --gradient: linear-gradient(135deg, #8a91ff, #a48bff);
}

[data-theme="dark"] {
  --bg: #12132a;
  --surface: #1b1d36;
  --surface-2: #232644;
  --text: #eceefa;
  --muted: #8d92b0;
  --border: #2c3052;
  --primary: #8e95ff;
  --primary-soft: #272a4f;
  --warn-bg: #3b1d29;
  --warn-text: #ff9aa8;
  --soon-bg: #3a3017;
  --soon-text: #ffd36b;
  --shadow: 0 2px 16px rgba(0, 0, 0, 0.3);
}

* { box-sizing: border-box; margin: 0; padding: 0; }
input, textarea, select, button { font: inherit; }
button { cursor: pointer; }

body {
  font-family: "Inter", system-ui, sans-serif;
  background: var(--bg);
  color: var(--text);
  transition: background 0.3s, color 0.3s;
}

.layout { display: grid; grid-template-columns: 264px 1fr; min-height: 100vh; }
.main { padding: 2rem 2.25rem 5rem; max-width: 980px; width: 100%; margin: 0 auto; min-width: 0; }

.sidebar {
  position: sticky;
  top: 0;
  left: 0;
  height: 100vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.5rem 1.1rem;
  background: var(--surface);
  border-right: 1px solid var(--border);
  transition: transform 0.3s;
}
.sidebar h3 { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); padding: 0 0.8rem 0.5rem; }
.sidebar .link-btn { margin-top: auto; }
.brand { display: flex; align-items: center; gap: 0.65rem; padding: 0 0.4rem; font-size: 1.25rem; font-weight: 700; }
.logo { width: 36px; height: 36px; border-radius: 11px; background: var(--gradient); color: #fff; display: grid; place-items: center; }

.nav { display: flex; flex-direction: column; gap: 0.2rem; }
.nav-item {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.65rem 0.8rem;
  border: none;
  border-radius: 12px;
  background: none;
  color: var(--muted);
  font-size: 0.92rem;
  font-weight: 500;
  text-align: left;
  transition: background 0.2s, color 0.2s;
}
.nav-item:hover { background: var(--surface-2); color: var(--text); }
.nav-item.active { background: var(--primary-soft); color: var(--primary); font-weight: 600; }
.ni { width: 20px; text-align: center; }
.nl { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dot { width: 10px; height: 10px; margin: 0 5px; border-radius: 50%; background: var(--accent); }
.count { min-width: 24px; padding: 0.12rem 0.5rem; border-radius: 999px; background: var(--surface-2); color: var(--muted); font-size: 0.74rem; font-weight: 600; text-align: center; }
.active .count { background: var(--primary); color: #fff; }

.overlay { position: fixed; inset: 0; z-index: 40; background: rgba(30, 32, 60, 0.35); backdrop-filter: blur(2px); opacity: 0; pointer-events: none; transition: opacity 0.3s; }

.topbar { display: flex; align-items: center; gap: 0.9rem; margin-bottom: 1.5rem; }
.titles { flex: 1; min-width: 0; }
.titles h1 { font-size: 1.7rem; letter-spacing: -0.03em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.titles p { color: var(--muted); font-size: 0.88rem; }
.topbar input { max-width: 260px; }

.icon-btn { flex-shrink: 0; width: 42px; height: 42px; border-radius: 13px; border: 1px solid var(--border); background: var(--surface); color: var(--text); box-shadow: var(--shadow); }
.menu-btn, .fab { display: none; }

input, textarea, select {
  width: 100%;
  padding: 0.7rem 0.9rem;
  font-size: 0.93rem;
  color: var(--text);
  background: var(--surface);
  border: 1.5px solid var(--border);
  border-radius: 12px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}
input:focus, textarea:focus, select:focus { border-color: var(--primary); box-shadow: 0 0 0 4px var(--primary-soft); }
textarea { resize: vertical; }

.btn { padding: 0.75rem 1.3rem; border: none; border-radius: 12px; font-size: 0.93rem; font-weight: 600; transition: transform 0.1s, box-shadow 0.2s; }
.btn:active { transform: scale(0.97); }
.primary { background: var(--gradient); color: #fff; box-shadow: 0 6px 16px rgba(124, 131, 255, 0.3); }
.ghost { background: var(--surface-2); color: var(--text); }
.link-btn { background: none; border: none; color: var(--muted); font-size: 0.83rem; text-decoration: underline; }
.link-btn:hover { color: var(--danger); }

.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 0.9rem; margin-bottom: 1.5rem; }
.stat { display: flex; align-items: center; gap: 0.85rem; padding: 0.95rem 1rem; background: var(--surface); border: 1px solid var(--border); border-radius: 16px; box-shadow: var(--shadow); }
.stat:nth-child(1) { --h: 235; }
.stat:nth-child(2) { --h: 40; }
.stat:nth-child(3) { --h: 150; }
.stat:nth-child(4) { --h: 350; }
.stat-icon { width: 42px; height: 42px; border-radius: 13px; display: grid; place-items: center; background: hsl(var(--h) 90% 94%); }
[data-theme="dark"] .stat-icon { background: hsl(var(--h) 35% 24%); }
.stat span { display: block; font-size: 1.4rem; font-weight: 700; line-height: 1.1; }
.stat small { color: var(--muted); font-size: 0.78rem; }

.list-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.9rem; color: var(--muted); font-size: 0.88rem; font-weight: 500; }
.list-head select { width: auto; padding: 0.5rem 0.8rem; font-size: 0.85rem; }
.task-list { list-style: none; display: flex; flex-direction: column; gap: 0.75rem; }

.task {
  --accent: var(--primary);
  position: relative;
  display: flex;
  gap: 0.95rem;
  align-items: flex-start;
  padding: 1.05rem 1.1rem 1.05rem 1.3rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 18px;
  box-shadow: var(--shadow);
  animation: pop 0.25s ease;
  transition: transform 0.2s, opacity 0.2s;
}
.task:hover { transform: translateY(-2px); }
.task::before { content: ""; position: absolute; left: 0; top: 16px; bottom: 16px; width: 4px; border-radius: 0 4px 4px 0; background: var(--accent); }
.task.done { opacity: 0.55; }
.task.done .task-title { text-decoration: line-through; }
@keyframes pop { from { opacity: 0; transform: translateY(8px); } }

.check { appearance: none; flex-shrink: 0; width: 22px; height: 22px; margin-top: 2px; padding: 0; border: 2px solid var(--border); border-radius: 50%; background: transparent; display: grid; place-items: center; cursor: pointer; }
.check:checked { background: var(--primary); border-color: var(--primary); }
.check:checked::after { content: "✓"; color: #fff; font-size: 0.78rem; font-weight: 700; }

.task-body { flex: 1; min-width: 0; word-break: break-word; }
.task-title { font-weight: 600; }
.task-desc { margin-top: 0.25rem; color: var(--muted); font-size: 0.88rem; white-space: pre-wrap; }
.meta { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-top: 0.65rem; }
.meta:empty { display: none; }
.tag { padding: 0.25rem 0.7rem; border-radius: 999px; background: var(--surface-2); color: var(--muted); font-size: 0.75rem; font-weight: 500; }
.subject { background: var(--soft); color: var(--accent); font-weight: 600; }
.overdue { background: var(--warn-bg); color: var(--warn-text); font-weight: 600; }
.soon { background: var(--soon-bg); color: var(--soon-text); font-weight: 600; }

.actions { display: flex; }
.actions button { padding: 0.4rem; border: none; border-radius: 9px; background: none; opacity: 0.55; }
.actions button:hover { opacity: 1; background: var(--surface-2); }

.empty { text-align: center; padding: 3.5rem 1rem; color: var(--muted); }
.empty:empty { display: none; }
.empty::before { content: "✨"; display: block; margin-bottom: 0.6rem; font-size: 2.4rem; }

dialog { width: min(520px, 92vw); margin: auto; padding: 0; border: none; background: none; color: var(--text); }
dialog::backdrop { background: rgba(30, 32, 60, 0.4); backdrop-filter: blur(3px); }
dialog[open] { animation: pop 0.25s ease; }
.modal-card { display: flex; flex-direction: column; gap: 0.85rem; padding: 1.6rem; background: var(--surface); border-radius: 22px; box-shadow: 0 12px 40px rgba(110, 120, 190, 0.25); }
.modal-card h2 { font-size: 1.2rem; }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem; }
.field { display: flex; flex-direction: column; gap: 0.35rem; color: var(--muted); font-size: 0.78rem; font-weight: 500; }
.form-actions { display: flex; justify-content: flex-end; gap: 0.6rem; }

@media (max-width: 900px) {
  .layout { grid-template-columns: 1fr; }
  .sidebar { position: fixed; z-index: 50; width: 280px; max-width: 85vw; transform: translateX(-100%); }
  .menu-open .sidebar { transform: none; }
  .menu-open .overlay { opacity: 1; pointer-events: auto; }
  .main { padding: 1.25rem 1.1rem 6rem; }
  .menu-btn { display: block; }
  .fab { display: block; position: fixed; right: 1.25rem; bottom: 1.25rem; z-index: 30; width: 58px; height: 58px; border: none; border-radius: 50%; background: var(--gradient); color: #fff; font-size: 1.9rem; box-shadow: 0 10px 26px rgba(124, 131, 255, 0.5); }
}

@media (max-width: 640px) {
  .topbar { flex-wrap: wrap; }
  .topbar input { order: 5; max-width: none; flex-basis: 100%; }
  .row { grid-template-columns: 1fr; }
}
