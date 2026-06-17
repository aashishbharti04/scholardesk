/* ScholarDesk — app shell, router, views, and UI wiring. */
import * as store from "./store.js";
import { barChart, donut } from "./charts.js";

const $ = (s, r = document) => r.querySelector(s);
const view = $("#view");

// ---------- helpers ----------
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const STATUS = { "to-read": { label: "To read", color: "var(--warn)" }, reading: { label: "Reading", color: "var(--info)" }, read: { label: "Read", color: "var(--ok)" } };
const DTYPE = { conference: "🎤 Conference", submission: "📄 Submission", chapter: "📚 Chapter", meeting: "👥 Meeting", other: "📌 Other" };

function fmtDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
function daysUntil(iso) {
  const today = new Date(store.todayISO() + "T00:00:00");
  const d = new Date(iso + "T00:00:00");
  return Math.round((d - today) / 86400000);
}
function countdownLabel(iso, done) {
  if (done) return { text: "Done", cls: "ok" };
  const n = daysUntil(iso);
  if (n < 0) return { text: `${-n}d overdue`, cls: "danger" };
  if (n === 0) return { text: "Today", cls: "danger" };
  if (n <= 7) return { text: `${n}d left`, cls: "warn" };
  return { text: `${n}d left`, cls: "muted" };
}
function stars(n, interactive = false) {
  return Array.from({ length: 5 }, (_, i) =>
    `<span class="star ${i < n ? "on" : ""}" ${interactive ? `data-action="rate" data-val="${i + 1}"` : ""}>★</span>`).join("");
}

// ---------- toast ----------
function toast(msg, kind = "ok") {
  const host = $("#toast-host");
  const t = document.createElement("div");
  t.className = `toast ${kind}`;
  t.textContent = msg;
  host.appendChild(t);
  setTimeout(() => { t.classList.add("hide"); setTimeout(() => t.remove(), 300); }, 2600);
}

// ---------- modal ----------
const overlay = $("#modal-overlay");
let onSubmitFn = null;
function openModal(title, bodyHTML, onSubmit) {
  $("#modal-title").textContent = title;
  $("#modal-body").innerHTML = bodyHTML;
  onSubmitFn = onSubmit;
  overlay.hidden = false;
  const first = $("#modal-body input, #modal-body select, #modal-body textarea");
  if (first) setTimeout(() => first.focus(), 30);
}
function closeModal() { overlay.hidden = true; onSubmitFn = null; }
$("#modal-close").addEventListener("click", closeModal);
overlay.addEventListener("click", (e) => { if (e.target === overlay) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !overlay.hidden) closeModal(); });

function field(id, label, value = "", type = "text", attrs = "") {
  return `<label class="field"><span>${label}</span><input id="${id}" type="${type}" value="${esc(value)}" ${attrs}/></label>`;
}
function selectField(id, label, value, opts) {
  const o = opts.map(([v, t]) => `<option value="${v}" ${v === value ? "selected" : ""}>${t}</option>`).join("");
  return `<label class="field"><span>${label}</span><select id="${id}">${o}</select></label>`;
}
function textarea(id, label, value = "") {
  return `<label class="field"><span>${label}</span><textarea id="${id}" rows="3">${esc(value)}</textarea></label>`;
}
function val(id) { const e = $("#" + id); return e ? e.value.trim() : ""; }

// ---------- forms ----------
function paperForm(p = {}) {
  let rating = p.rating || 0;
  openModal(p.id ? "Edit paper" : "Add paper", `
    ${field("f-title", "Title *", p.title)}
    ${field("f-authors", "Authors", p.authors)}
    <div class="row2">${field("f-year", "Year", p.year)}${field("f-venue", "Venue / Journal", p.venue)}</div>
    ${field("f-url", "Link (URL)", p.url, "url")}
    ${selectField("f-status", "Status", p.status || "to-read", [["to-read", "To read"], ["reading", "Reading"], ["read", "Read"]])}
    ${field("f-tags", "Tags (comma separated)", (p.tags || []).join(", "))}
    <label class="field"><span>Rating</span><div class="stars-edit" id="f-rating">${stars(rating, true)}</div></label>
    ${textarea("f-notes", "Notes", p.notes)}
    <div class="modal-actions"><button class="btn btn-primary" id="f-save">Save</button></div>
  `, () => {
    const title = val("f-title");
    if (!title) { toast("Title is required", "danger"); return; }
    const data = {
      title, authors: val("f-authors"), year: val("f-year"), venue: val("f-venue"), url: val("f-url"),
      status: val("f-status"), rating,
      tags: val("f-tags").split(",").map((t) => t.trim()).filter(Boolean),
      notes: val("f-notes"),
    };
    if (p.id) { store.updatePaper(p.id, data); toast("Paper updated"); }
    else { store.addPaper(data); toast("Paper added"); }
    closeModal();
  });
  $("#f-rating").addEventListener("click", (e) => {
    const s = e.target.closest("[data-action='rate']");
    if (!s) return;
    rating = +s.dataset.val;
    $("#f-rating").innerHTML = stars(rating, true);
  });
  $("#f-save").addEventListener("click", () => onSubmitFn && onSubmitFn());
}

function deadlineForm(d = {}) {
  openModal(d.id ? "Edit deadline" : "Add deadline", `
    ${field("f-title", "Title *", d.title)}
    <div class="row2">
      ${selectField("f-type", "Type", d.type || "submission", Object.keys(DTYPE).map((k) => [k, DTYPE[k]]))}
      ${field("f-date", "Date", d.date || store.todayISO(), "date")}
    </div>
    ${textarea("f-notes", "Notes", d.notes)}
    <div class="modal-actions"><button class="btn btn-primary" id="f-save">Save</button></div>
  `, () => {
    const title = val("f-title");
    if (!title) { toast("Title is required", "danger"); return; }
    const data = { title, type: val("f-type"), date: val("f-date") || store.todayISO(), notes: val("f-notes") };
    if (d.id) { store.updateDeadline(d.id, data); toast("Deadline updated"); }
    else { store.addDeadline(data); toast("Deadline added"); }
    closeModal();
  });
  $("#f-save").addEventListener("click", () => onSubmitFn && onSubmitFn());
}

function chapterForm(c = {}) {
  openModal(c.id ? "Edit chapter" : "Add chapter", `
    ${field("f-name", "Chapter name *", c.name)}
    <div class="row2">${field("f-current", "Current words", c.current || 0, "number", "min=0")}${field("f-target", "Target words", c.target || 0, "number", "min=0")}</div>
    <div class="modal-actions"><button class="btn btn-primary" id="f-save">Save</button></div>
  `, () => {
    const name = val("f-name");
    if (!name) { toast("Name is required", "danger"); return; }
    const data = { name, current: +val("f-current") || 0, target: +val("f-target") || 0 };
    if (c.id) { store.updateChapter(c.id, data); toast("Chapter updated"); }
    else { store.addChapter(data.name, data.target); const list = store.getWriting().chapters; store.updateChapter(list[list.length - 1].id, { current: data.current }); toast("Chapter added"); }
    closeModal();
  });
  $("#f-save").addEventListener("click", () => onSubmitFn && onSubmitFn());
}

function profileForm() {
  const p = store.getProfile();
  openModal("Your profile", `
    ${field("f-name", "Your name", p.name)}
    ${field("f-field", "Field / discipline", p.field)}
    <p class="hint">Used only to personalize your dashboard. Stored locally.</p>
    <div class="modal-actions"><button class="btn btn-primary" id="f-save">Save</button></div>
  `, () => { store.updateProfile({ name: val("f-name"), field: val("f-field") }); toast("Profile saved"); closeModal(); });
  $("#f-save").addEventListener("click", () => onSubmitFn && onSubmitFn());
}

// ---------- writing helpers ----------
function streak() {
  const logs = store.getWriting().logs;
  const map = new Map(logs.map((l) => [l.date, l.words]));
  let n = 0;
  const d = new Date(store.todayISO() + "T00:00:00");
  // allow today to be unwritten without breaking the streak
  if (!map.get(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  while ((map.get(d.toISOString().slice(0, 10)) || 0) > 0) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function last14() {
  const logs = new Map(store.getWriting().logs.map((l) => [l.date, l.words]));
  return Array.from({ length: 14 }, (_, i) => {
    const d = new Date(store.todayISO() + "T00:00:00"); d.setDate(d.getDate() - (13 - i));
    const date = d.toISOString().slice(0, 10);
    return { date, words: logs.get(date) || 0 };
  });
}
const totalWords = () => store.getWriting().logs.reduce((a, l) => a + l.words, 0);

// ---------- empty state ----------
function emptyState(icon, title, msg, actionHTML = "") {
  return `<div class="empty"><div class="empty-ic">${icon}</div><h3>${title}</h3><p>${msg}</p>${actionHTML}</div>`;
}

// ---------- views ----------
function vDashboard() {
  const papers = store.getPapers();
  const deadlines = store.getDeadlines();
  const p = store.getProfile();
  const allEmpty = !papers.length && !deadlines.length && !store.getWriting().logs.length;
  if (allEmpty) {
    return emptyState("🎓", "Welcome to ScholarDesk",
      "Your private, local-first PhD command center. Track papers, deadlines, and writing — all in your browser.",
      `<div class="empty-actions">
         <button class="btn btn-primary" data-action="load-sample">✨ Load sample data</button>
         <button class="btn btn-ghost" data-action="add-paper">+ Add your first paper</button>
       </div>`);
  }
  const byStatus = { "to-read": 0, reading: 0, read: 0 };
  papers.forEach((x) => { byStatus[x.status] = (byStatus[x.status] || 0) + 1; });
  const upcoming = deadlines.filter((d) => !d.done).sort((a, b) => a.date.localeCompare(b.date));
  const next = upcoming[0];
  const logs = last14();
  const today = store.getWriting().logs.find((l) => l.date === store.todayISO())?.words || 0;
  const goal = store.getWriting().dailyGoal;

  return `
    <div class="greet">
      <h1>Hello${p.name ? ", " + esc(p.name.split(" ")[0]) : ""} 👋</h1>
      <p>${p.field ? esc(p.field) : "<button class='link-btn' data-action='profile'>Set your field</button>"} · ${papers.length} papers · ${upcoming.length} active deadlines</p>
    </div>
    <div class="grid stats">
      <div class="card stat">
        <div class="stat-head"><span>📖 Papers</span><b>${papers.length}</b></div>
        <div class="donut-row">
          ${donut([{ label: "Read", value: byStatus.read, color: "var(--ok)" }, { label: "Reading", value: byStatus.reading, color: "var(--info)" }, { label: "To read", value: byStatus["to-read"], color: "var(--warn)" }])}
          <ul class="legend">
            <li><i style="background:var(--ok)"></i>Read · ${byStatus.read}</li>
            <li><i style="background:var(--info)"></i>Reading · ${byStatus.reading}</li>
            <li><i style="background:var(--warn)"></i>To read · ${byStatus["to-read"]}</li>
          </ul>
        </div>
      </div>
      <div class="card stat">
        <div class="stat-head"><span>⏰ Next deadline</span></div>
        ${next ? `<div class="next-dl">
          <b>${esc(next.title)}</b>
          <span class="pill ${countdownLabel(next.date, false).cls}">${countdownLabel(next.date, false).text}</span>
          <small>${DTYPE[next.type]} · ${fmtDate(next.date)}</small>
        </div>` : `<p class="muted-text">No active deadlines 🎉</p>`}
      </div>
      <div class="card stat">
        <div class="stat-head"><span>✍️ Today</span><b>${today}<small>/${goal}</small></b></div>
        <div class="progress"><span style="width:${goal ? Math.min(100, (today / goal) * 100) : 0}%"></span></div>
        <p class="muted-text">🔥 ${streak()}-day streak · ${totalWords().toLocaleString()} words total</p>
      </div>
    </div>

    <div class="grid two">
      <div class="card">
        <div class="card-head"><h2>Words · last 14 days</h2></div>
        ${barChart(logs, goal)}
      </div>
      <div class="card">
        <div class="card-head"><h2>Upcoming deadlines</h2><button class="link-btn" data-route="deadlines">View all</button></div>
        ${upcoming.length ? `<ul class="mini-list">${upcoming.slice(0, 4).map((d) => {
          const c = countdownLabel(d.date, false);
          return `<li><span class="dtype">${DTYPE[d.type].split(" ")[0]}</span><span class="mini-title">${esc(d.title)}</span><span class="pill ${c.cls}">${c.text}</span></li>`;
        }).join("")}</ul>` : `<p class="muted-text">Nothing upcoming.</p>`}
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h2>Chapter progress</h2><button class="link-btn" data-route="writing">Manage</button></div>
      ${store.getWriting().chapters.length ? store.getWriting().chapters.map(chapterBar).join("") : `<p class="muted-text">No chapters yet.</p>`}
    </div>
  `;
}

function chapterBar(c) {
  const pct = c.target ? Math.min(100, Math.round((c.current / c.target) * 100)) : 0;
  return `<div class="chapter">
    <div class="chapter-top"><span>${esc(c.name)}</span><span class="muted-text">${c.current.toLocaleString()} / ${c.target.toLocaleString()} · ${pct}%</span></div>
    <div class="progress"><span style="width:${pct}%"></span></div>
  </div>`;
}

let libSearch = "", libFilter = "all";
function vLibrary() {
  let papers = store.getPapers();
  if (!papers.length) {
    return emptyState("📖", "No papers yet", "Build your reading library — add papers, tag them, rate them, and keep notes.",
      `<button class="btn btn-primary" data-action="add-paper">+ Add paper</button>`);
  }
  const filtered = papers.filter((p) => {
    if (libFilter !== "all" && p.status !== libFilter) return false;
    if (libSearch) {
      const q = libSearch.toLowerCase();
      return [p.title, p.authors, p.venue, (p.tags || []).join(" "), p.notes].some((f) => (f || "").toLowerCase().includes(q));
    }
    return true;
  });
  return `
    <div class="toolbar">
      <input class="search" id="lib-search" type="search" placeholder="🔎 Search title, author, tag, notes…" value="${esc(libSearch)}" />
      <div class="chips">
        ${["all", "to-read", "reading", "read"].map((s) =>
          `<button class="chip ${libFilter === s ? "active" : ""}" data-action="filter" data-val="${s}">${s === "all" ? "All" : STATUS[s].label}</button>`).join("")}
      </div>
    </div>
    ${filtered.length ? `<div class="paper-grid">${filtered.map(paperCard).join("")}</div>`
      : emptyState("🔍", "No matches", "Try a different search or filter.")}
  `;
}
function paperCard(p) {
  const st = STATUS[p.status];
  return `<article class="card paper" data-id="${p.id}">
    <div class="paper-top">
      <span class="badge" style="--c:${st.color}">${st.label}</span>
      <div class="paper-acts">
        ${p.url ? `<button class="icon-btn sm" data-action="open-url" title="Open link">🔗</button>` : ""}
        <button class="icon-btn sm" data-action="edit-paper" title="Edit">✏️</button>
        <button class="icon-btn sm" data-action="del-paper" title="Delete">🗑️</button>
      </div>
    </div>
    <h3 class="paper-title">${esc(p.title)}</h3>
    <p class="paper-meta">${[p.authors, p.year, p.venue].filter(Boolean).map(esc).join(" · ") || "—"}</p>
    ${p.rating ? `<div class="stars">${stars(p.rating)}</div>` : ""}
    ${(p.tags || []).length ? `<div class="tags">${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
    ${p.notes ? `<p class="paper-notes">${esc(p.notes)}</p>` : ""}
    <button class="cycle" data-action="cycle-status">↻ Mark as ${p.status === "to-read" ? "reading" : p.status === "reading" ? "read" : "to read"}</button>
  </article>`;
}

function vDeadlines() {
  const all = store.getDeadlines();
  if (!all.length) {
    return emptyState("⏰", "No deadlines yet", "Never miss a conference, submission, or committee meeting again.",
      `<button class="btn btn-primary" data-action="add-deadline">+ Add deadline</button>`);
  }
  const active = all.filter((d) => !d.done).sort((a, b) => a.date.localeCompare(b.date));
  const done = all.filter((d) => d.done).sort((a, b) => b.date.localeCompare(a.date));
  const row = (d) => {
    const c = countdownLabel(d.date, d.done);
    return `<li class="dl ${d.done ? "is-done" : ""}" data-id="${d.id}">
      <button class="check ${d.done ? "on" : ""}" data-action="toggle-deadline" aria-label="Toggle done">${d.done ? "✓" : ""}</button>
      <div class="dl-main">
        <div class="dl-title">${esc(d.title)} <span class="pill ${c.cls}">${c.text}</span></div>
        <small>${DTYPE[d.type]} · ${fmtDate(d.date)}${d.notes ? " · " + esc(d.notes) : ""}</small>
      </div>
      <div class="dl-acts">
        <button class="icon-btn sm" data-action="edit-deadline" title="Edit">✏️</button>
        <button class="icon-btn sm" data-action="del-deadline" title="Delete">🗑️</button>
      </div>
    </li>`;
  };
  return `
    <h2 class="section-h">Active <span class="count">${active.length}</span></h2>
    ${active.length ? `<ul class="dl-list">${active.map(row).join("")}</ul>` : `<p class="muted-text">All clear 🎉</p>`}
    ${done.length ? `<h2 class="section-h">Completed <span class="count">${done.length}</span></h2><ul class="dl-list">${done.map(row).join("")}</ul>` : ""}
  `;
}

function vWriting() {
  const w = store.getWriting();
  const today = w.logs.find((l) => l.date === store.todayISO())?.words || 0;
  const goal = w.dailyGoal;
  const pct = goal ? Math.min(100, Math.round((today / goal) * 100)) : 0;
  return `
    <div class="grid two">
      <div class="card">
        <div class="card-head"><h2>Log today's words</h2></div>
        <div class="log-row">
          <input id="words-today" type="number" min="0" value="${today}" />
          <button class="btn btn-primary" data-action="log-today">Save</button>
        </div>
        <div class="progress big"><span style="width:${pct}%"></span></div>
        <p class="muted-text">${today.toLocaleString()} / ${goal.toLocaleString()} today · 🔥 ${streak()}-day streak · ${totalWords().toLocaleString()} total</p>
        <label class="field inline"><span>Daily goal</span><input id="daily-goal" type="number" min="0" value="${goal}" /></label>
      </div>
      <div class="card">
        <div class="card-head"><h2>Words · last 14 days</h2></div>
        ${barChart(last14(), goal)}
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h2>Chapters</h2><button class="btn btn-ghost sm" data-action="add-chapter">+ Add chapter</button></div>
      ${w.chapters.length ? w.chapters.map((c) => `
        <div class="chapter" data-id="${c.id}">
          <div class="chapter-top">
            <span>${esc(c.name)}</span>
            <span class="chapter-acts">
              <span class="muted-text">${c.current.toLocaleString()} / ${c.target.toLocaleString()} · ${c.target ? Math.round((c.current / c.target) * 100) : 0}%</span>
              <button class="icon-btn sm" data-action="edit-chapter" title="Edit">✏️</button>
              <button class="icon-btn sm" data-action="del-chapter" title="Delete">🗑️</button>
            </span>
          </div>
          <div class="progress"><span style="width:${c.target ? Math.min(100, (c.current / c.target) * 100) : 0}%"></span></div>
        </div>`).join("")
        : emptyState("✍️", "No chapters", "Add thesis chapters to track word-count progress.", `<button class="btn btn-primary" data-action="add-chapter">+ Add chapter</button>`)}
    </div>
  `;
}

// ---------- router ----------
const ROUTES = {
  dashboard: { title: "Dashboard", render: vDashboard, primary: { label: "+ Add paper", fn: () => paperForm() } },
  library: { title: "Library", render: vLibrary, primary: { label: "+ Add paper", fn: () => paperForm() } },
  deadlines: { title: "Deadlines", render: vDeadlines, primary: { label: "+ Add deadline", fn: () => deadlineForm() } },
  writing: { title: "Writing", render: vWriting, primary: { label: "+ Add chapter", fn: () => chapterForm() } },
};
let current = "dashboard";

function render() {
  const r = ROUTES[current];
  $("#topbar-title").textContent = r.title;
  $("#btn-primary-action").textContent = r.primary.label;
  view.innerHTML = r.render();
  document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.route === current));
  // post-render wiring
  if (current === "library") {
    const s = $("#lib-search");
    if (s) s.addEventListener("input", (e) => { libSearch = e.target.value; const c = s.selectionStart; render(); const n = $("#lib-search"); n.focus(); n.setSelectionRange(c, c); });
  }
  if (current === "writing") {
    const g = $("#daily-goal");
    if (g) g.addEventListener("change", () => { store.setDailyGoal(+g.value || 0); toast("Goal updated"); });
  }
}
function go(route) { if (ROUTES[route]) { current = route; closeSidebar(); render(); } }

// ---------- event delegation ----------
view.addEventListener("click", (e) => {
  const t = e.target.closest("[data-action], [data-route]");
  if (!t) return;
  if (t.dataset.route) return go(t.dataset.route);
  const action = t.dataset.action;
  const card = t.closest("[data-id]");
  const id = card?.dataset.id;
  const A = {
    "load-sample": () => { store.loadSample(); toast("Sample data loaded"); },
    "profile": () => profileForm(),
    "add-paper": () => paperForm(),
    "edit-paper": () => paperForm(store.getPapers().find((p) => p.id === id)),
    "del-paper": () => confirmDel("paper", () => { store.deletePaper(id); toast("Paper deleted"); }),
    "open-url": () => { const p = store.getPapers().find((p) => p.id === id); if (p?.url) window.open(p.url, "_blank", "noopener"); },
    "cycle-status": () => { const p = store.getPapers().find((p) => p.id === id); const nx = { "to-read": "reading", reading: "read", read: "to-read" }[p.status]; store.updatePaper(id, { status: nx }); },
    "filter": () => { libFilter = t.dataset.val; render(); },
    "add-deadline": () => deadlineForm(),
    "edit-deadline": () => deadlineForm(store.getDeadlines().find((d) => d.id === id)),
    "del-deadline": () => confirmDel("deadline", () => { store.deleteDeadline(id); toast("Deadline deleted"); }),
    "toggle-deadline": () => { const d = store.getDeadlines().find((d) => d.id === id); store.updateDeadline(id, { done: !d.done }); },
    "add-chapter": () => chapterForm(),
    "edit-chapter": () => chapterForm(store.getWriting().chapters.find((c) => c.id === id)),
    "del-chapter": () => confirmDel("chapter", () => { store.deleteChapter(id); toast("Chapter deleted"); }),
    "log-today": () => { store.logWords(store.todayISO(), +$("#words-today").value || 0); toast("Words logged 🎉"); },
  };
  if (A[action]) A[action]();
});

function confirmDel(thing, fn) {
  openModal("Delete " + thing + "?", `<p>This permanently removes the ${thing}. This can't be undone.</p>
    <div class="modal-actions"><button class="btn btn-ghost" id="f-cancel">Cancel</button><button class="btn btn-danger" id="f-ok">Delete</button></div>`);
  $("#f-cancel").addEventListener("click", closeModal);
  $("#f-ok").addEventListener("click", () => { fn(); closeModal(); });
}

// ---------- sidebar / nav ----------
document.querySelectorAll(".nav-item").forEach((b) => b.addEventListener("click", () => go(b.dataset.route)));
$("#btn-primary-action").addEventListener("click", () => ROUTES[current].primary.fn());
function openSidebar() { $("#sidebar").classList.add("open"); }
function closeSidebar() { $("#sidebar").classList.remove("open"); }
$("#btn-menu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));

// ---------- theme ----------
function initTheme() {
  const saved = store.getProfile().theme || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  setTheme(saved);
  $("#btn-theme").addEventListener("click", () =>
    setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark"));
}
function setTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  $("#btn-theme").textContent = (t === "dark" ? "🌙" : "☀️") + " Theme";
  store.updateProfile({ theme: t });
}

// ---------- export / import ----------
$("#btn-export").addEventListener("click", () => {
  const blob = new Blob([store.exportJSON()], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `scholardesk-backup-${store.todayISO()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  toast("Data exported");
});
$("#btn-import").addEventListener("click", () => $("#import-file").click());
$("#import-file").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try { store.importJSON(reader.result); toast("Data imported"); }
    catch { toast("Couldn't read that file", "danger"); }
    e.target.value = "";
  };
  reader.readAsText(file);
});

// ---------- footer ----------
function renderFooter() {
  const socials = {
    LinkedIn: "https://in.linkedin.com/in/aashana1012",
    GitHub: "https://github.com/aashishbharti04",
    YouTube: "https://www.youtube.com/@CodeWithAsur",
    Instagram: "https://www.instagram.com/asurwave1012",
  };
  const links = Object.entries(socials).map(([k, u]) => `<a href="${u}" target="_blank" rel="noopener">${k}</a>`).join("");
  $("#footer").innerHTML = `
    <div class="footer-inner">
      <span>📚 <b>ScholarDesk</b> · open source, local-first, free for the research community</span>
      <span class="footer-links">${links} · <a href="mailto:aashish@marketdoctorsonline.com">Contact</a></span>
    </div>
    <div class="footer-bottom">© ${new Date().getFullYear()} ScholarDesk. All rights reserved. · Open source — free for educational, learning &amp; community contributions.</div>`;
}

// ---------- boot ----------
store.subscribe(() => render());
initTheme();
renderFooter();
render();
