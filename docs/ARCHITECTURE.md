# Architecture

ScholarDesk is a **local-first, zero-dependency single-page app**. It follows a small,
predictable data-flow so the UI is always a function of one state object.

```
            ┌──────────────────────────────────────────────┐
            │                  store.js                     │
            │  state = { profile, papers, deadlines,        │
            │            writing:{dailyGoal,logs,chapters} }│
            │  CRUD → persist() → localStorage + emit()     │
            └───────────────┬───────────────▲──────────────┘
                            │ subscribe()    │ mutations
                            ▼                │
            ┌──────────────────────────────────────────────┐
            │                   app.js                      │
            │  render() reads state → builds view HTML      │
            │  event delegation → store mutations           │
            │  modals / toasts / router / theme / I/O       │
            └───────────────┬──────────────────────────────┘
                            │ uses
                            ▼
                       charts.js  (pure SVG string builders)
```

## Data flow (unidirectional)

1. A user action fires a delegated click/﻿input handler in `app.js`.
2. The handler calls a **mutation** in `store.js` (e.g. `addPaper`).
3. The mutation updates `state`, calls `persist()` → writes `localStorage` → `emit()`.
4. `emit()` notifies subscribers; `app.js`'s subscription calls `render()`.
5. `render()` rebuilds the current view's HTML from the fresh state.

This keeps a **single source of truth** (`state` in `store.js`) and means views never hold
their own copy of data — eliminating sync bugs.

## Modules

| Module | Responsibility | Notes |
|--------|----------------|-------|
| `store.js` | State shape, CRUD, persistence, export/import, sample data | The only place that touches `localStorage` |
| `charts.js` | `barChart()`, `donut()` | Pure functions returning SVG strings; no DOM access |
| `app.js` | Router, view renderers, modals, toasts, theme, file I/O | Uses **event delegation** so handlers survive re-renders |
| `style.css` | Design system | CSS variables under `:root` / `[data-theme="light"]` drive both themes |

## Key decisions

- **Local-first**: no backend keeps it private, free to host, and instant. Trade-off:
  no cross-device sync (solved via JSON export/import).
- **Event delegation**: a single listener on `#view` dispatches on `data-action`, so the
  whole view can be re-rendered as a string without rebinding handlers.
- **Vanilla + ES modules**: no framework or bundler — trivial to read, fork, and deploy.
- **SVG charts as strings**: charts are part of the same render pass, no chart library.
