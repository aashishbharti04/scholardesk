/* ScholarDesk data layer — local-first persistence (localStorage).
 * Single source of truth for all app data. No backend, no network. */

const KEY = "scholardesk:v1";
const SCHEMA_VERSION = 1;

function blankState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    profile: { name: "", field: "", theme: "dark" },
    papers: [],
    deadlines: [],
    writing: { dailyGoal: 500, logs: [], chapters: [] },
  };
}

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blankState();
    const parsed = JSON.parse(raw);
    return migrate({ ...blankState(), ...parsed });
  } catch {
    return blankState();
  }
}

function migrate(s) {
  // Reserved for future schema upgrades; keeps shape stable.
  s.schemaVersion = SCHEMA_VERSION;
  s.writing = { dailyGoal: 500, logs: [], chapters: [], ...(s.writing || {}) };
  return s;
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.error("Persist failed", e);
  }
  emit();
}

// --- subscriptions ---
const subs = new Set();
export function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }
function emit() { subs.forEach((fn) => fn(state)); }

// --- ids / time ---
let counter = 0;
export function uid() { counter += 1; return `${Date.now().toString(36)}-${counter.toString(36)}`; }
export function todayISO() { return new Date().toISOString().slice(0, 10); }

// --- accessors ---
export function getState() { return state; }
export const getProfile = () => state.profile;
export const getPapers = () => state.papers;
export const getDeadlines = () => state.deadlines;
export const getWriting = () => state.writing;

// --- profile ---
export function updateProfile(patch) { state.profile = { ...state.profile, ...patch }; persist(); }

// --- papers ---
export function addPaper(p) {
  const now = todayISO();
  state.papers.unshift({
    id: uid(), title: "", authors: "", year: "", venue: "", url: "",
    status: "to-read", rating: 0, tags: [], notes: "", addedAt: now, updatedAt: now, ...p,
  });
  persist();
}
export function updatePaper(id, patch) {
  const p = state.papers.find((x) => x.id === id);
  if (p) { Object.assign(p, patch, { updatedAt: todayISO() }); persist(); }
}
export function deletePaper(id) { state.papers = state.papers.filter((p) => p.id !== id); persist(); }

// --- deadlines ---
export function addDeadline(d) {
  state.deadlines.push({ id: uid(), title: "", type: "submission", date: todayISO(), notes: "", done: false, ...d });
  persist();
}
export function updateDeadline(id, patch) {
  const d = state.deadlines.find((x) => x.id === id);
  if (d) { Object.assign(d, patch); persist(); }
}
export function deleteDeadline(id) { state.deadlines = state.deadlines.filter((d) => d.id !== id); persist(); }

// --- writing ---
export function setDailyGoal(words) { state.writing.dailyGoal = Math.max(0, words | 0); persist(); }
export function logWords(dateISO, words) {
  const w = state.writing;
  const existing = w.logs.find((l) => l.date === dateISO);
  if (existing) existing.words = Math.max(0, words | 0);
  else w.logs.push({ date: dateISO, words: Math.max(0, words | 0) });
  w.logs.sort((a, b) => a.date.localeCompare(b.date));
  persist();
}
export function addChapter(name, target) {
  state.writing.chapters.push({ id: uid(), name, target: Math.max(0, target | 0), current: 0 });
  persist();
}
export function updateChapter(id, patch) {
  const c = state.writing.chapters.find((x) => x.id === id);
  if (c) { Object.assign(c, patch); persist(); }
}
export function deleteChapter(id) {
  state.writing.chapters = state.writing.chapters.filter((c) => c.id !== id);
  persist();
}

// --- import / export / reset ---
export function exportJSON() { return JSON.stringify(state, null, 2); }
export function importJSON(text) {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== "object") throw new Error("Invalid file");
  state = migrate({ ...blankState(), ...parsed });
  persist();
}
export function resetAll() { state = blankState(); persist(); }

export function loadSample() {
  const t = todayISO();
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  state = blankState();
  state.profile = { name: "Alex Researcher", field: "Computational Neuroscience", theme: state.profile.theme || "dark" };
  state.papers = [
    { id: uid(), title: "Attention Is All You Need", authors: "Vaswani et al.", year: "2017", venue: "NeurIPS", url: "https://arxiv.org/abs/1706.03762", status: "read", rating: 5, tags: ["transformers", "core"], notes: "Foundational. Self-attention replaces recurrence.", addedAt: t, updatedAt: t },
    { id: uid(), title: "A Survey on Graph Neural Networks", authors: "Wu et al.", year: "2021", venue: "IEEE TNNLS", url: "", status: "reading", rating: 4, tags: ["gnn", "survey"], notes: "Good taxonomy for the methods chapter.", addedAt: t, updatedAt: t },
    { id: uid(), title: "Spiking Neural Networks for Energy-Efficient Inference", authors: "Roy et al.", year: "2023", venue: "Nature", url: "", status: "to-read", rating: 0, tags: ["snn"], notes: "", addedAt: t, updatedAt: t },
    { id: uid(), title: "Reproducibility in Machine Learning Research", authors: "Pineau et al.", year: "2020", venue: "JMLR", url: "", status: "to-read", rating: 0, tags: ["methodology"], notes: "Cite in limitations section.", addedAt: t, updatedAt: t },
  ];
  state.deadlines = [
    { id: uid(), title: "NeurIPS abstract submission", type: "conference", date: addDays(12), notes: "Title + abstract first.", done: false },
    { id: uid(), title: "Chapter 3 draft to advisor", type: "chapter", date: addDays(5), notes: "Methods + early results.", done: false },
    { id: uid(), title: "Committee meeting", type: "meeting", date: addDays(26), notes: "Prepare 10-slide update.", done: false },
    { id: uid(), title: "Annual progress report", type: "submission", date: addDays(-3), notes: "Submitted to grad school.", done: true },
  ];
  state.writing = {
    dailyGoal: 500,
    chapters: [
      { id: uid(), name: "Ch 1 · Introduction", target: 6000, current: 5200 },
      { id: uid(), name: "Ch 2 · Literature Review", target: 9000, current: 4100 },
      { id: uid(), name: "Ch 3 · Methods", target: 8000, current: 1500 },
    ],
    logs: Array.from({ length: 14 }, (_, i) => ({
      date: addDays(-(13 - i)),
      words: [0, 320, 540, 610, 0, 200, 480, 720, 510, 0, 390, 640, 580, 430][i],
    })),
  };
  persist();
}
