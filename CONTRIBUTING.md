# Contributing to ScholarDesk

Thanks for helping make the PhD journey a little easier! 📚 All contributions are welcome.

## Development setup

No build step, no dependencies. Just serve the folder:

```bash
git clone https://github.com/aashishbharti04/scholardesk
cd scholardesk
python -m http.server 8000     # or: npx serve .
# open http://localhost:8000
```

Edit the files and refresh the browser.

## Project layout

| File | Responsibility |
|------|----------------|
| `assets/js/store.js` | **Data layer** — state shape, CRUD, persistence, export/import. All mutations go here. |
| `assets/js/charts.js` | Pure SVG chart builders (no DOM, return strings). |
| `assets/js/app.js` | UI — router, view renderers, modals, event delegation. |
| `assets/css/style.css` | Design system (CSS variables drive both themes). |

## Ground rules

- **Keep it dependency-free and build-free** — vanilla HTML/CSS/JS only.
- **All state changes go through `store.js`** and call `persist()`; views re-render via the
  store subscription. Don't write to `localStorage` directly from `app.js`.
- **Escape user input** with `esc()` before inserting into HTML (XSS safety).
- Keep it **local-first** — no servers, accounts, analytics, or external data calls.
- Match the existing style; keep functions small and readable.

## Pull requests

1. Fork → feature branch.
2. Make the change; test all four views + dark/light + mobile width in the browser.
3. Open a PR using the template and describe what changed (screenshots welcome).

## Ideas we'd love

- BibTeX / RIS / DOI import for papers
- Calendar (.ics) export for deadlines
- Tag-based filtering and saved searches
- PWA / offline install
- Optional encrypted cloud sync

By contributing you agree your work is licensed under the [MIT License](LICENSE).
