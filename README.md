<div align="center">

# 📚 ScholarDesk

### The PhD research command center — for *any* discipline

Track your **papers**, **deadlines**, and **writing progress** in one calm, beautiful place.
100% local-first: no signup, no backend, no tracking — your data never leaves your browser.

<p>
  <img alt="Static" src="https://img.shields.io/badge/Stack-Vanilla%20JS-7C6CFF?style=for-the-badge&labelColor=0F1117">
  <img alt="Local-first" src="https://img.shields.io/badge/Local--first-No%20backend-14B8A6?style=for-the-badge&labelColor=0F1117">
  <img alt="No deps" src="https://img.shields.io/badge/Dependencies-ZERO-22C55E?style=for-the-badge&labelColor=0F1117">
  <img alt="License" src="https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge&labelColor=0F1117">
</p>

<a href="https://aashishbharti04.github.io/scholardesk/"><b>🚀 Live demo</b></a> ·
<a href="docs/ARCHITECTURE.md">🏛️ Architecture</a> ·
<a href="CONTRIBUTING.md">🤝 Contributing</a>

</div>

---

## 📖 Project overview

A PhD is a multi-year project with no manager — you *are* the project manager. Across every
field, students juggle the same three things: a mountain of **papers** to read and remember,
a calendar of **deadlines** (conferences, submissions, committee meetings), and the slow grind
of **writing** a thesis. ScholarDesk puts all three on one dashboard, works offline, and keeps
everything private by storing it in your own browser.

It's intentionally **discipline-agnostic** — useful whether you're in physics, history,
biology, or computer science.

## 📸 Screenshot

<div align="center">
  <img src="docs/screenshot.svg" alt="ScholarDesk dashboard: paper status donut, next-deadline countdown, writing streak, 14-day word chart, and chapter progress" width="820">
  <p><sub>The dashboard — paper breakdown, deadline countdowns, writing streak & word chart, chapter progress (dark mode).</sub></p>
</div>

## ✨ Features

- 📊 **Dashboard** — papers by status, next deadline, today's words + streak, 14-day chart, chapter progress
- 📖 **Paper library** — add/edit papers, status (to-read / reading / read), tags, 5-star ratings, notes, search & filter
- ⏰ **Deadlines** — conferences, submissions, chapters, meetings; live countdowns, overdue flags, done-tracking
- ✍️ **Writing tracker** — daily word log, daily goal, writing streak, per-chapter progress bars
- 🌗 **Dark / light mode** (remembers your choice)
- 💾 **Export / import** your data as JSON — true data ownership, easy backups
- 📱 **Responsive** (mobile / tablet / desktop) and **accessible** (keyboard, ARIA, skip-link)
- 🔒 **100% local-first** — no accounts, no servers, no analytics; works offline
- 🧩 **Zero dependencies, zero build step**

## 🚀 Installation

It's a static site — no build, no install required.

```bash
git clone https://github.com/aashishbharti04/scholardesk
cd scholardesk
python -m http.server 8000        # or: npx serve .
# open http://localhost:8000
```

Or just open the [live demo](https://aashishbharti04.github.io/scholardesk/).

## 🕹️ Usage

1. Open the app and click **✨ Load sample data** to explore, or start adding your own.
2. **Library** → `+ Add paper` to log what you're reading; click `↻` to cycle its status.
3. **Deadlines** → `+ Add deadline`; tick the circle when done. Countdowns update automatically.
4. **Writing** → log today's words, set a daily goal, and add thesis chapters to track progress.
5. **Export** (sidebar) regularly to back up your data; **Import** to restore or move devices.

> 💡 Your data lives in your browser's `localStorage`. Clearing site data will erase it —
> use **Export** for backups.

## ⚙️ Configuration

ScholarDesk needs **no configuration and no secrets**. Two preferences are stored locally:

| Setting | Where | Default |
|---------|-------|---------|
| Theme (dark/light) | sidebar toggle | follows your OS |
| Daily writing goal | Writing tab | 500 words |

## ☁️ Deployment

Auto-deploys to **GitHub Pages** via [`.github/workflows/pages.yml`](.github/workflows/pages.yml)
(Settings → Pages → Source: **GitHub Actions**). Being fully static, it also runs on Netlify,
Vercel, Cloudflare Pages, or any web server with no build step. See
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## 🗂️ Folder structure

```
scholardesk/
├── index.html              # app shell (sidebar, topbar, modal & toast hosts)
├── assets/
│   ├── css/style.css       # design system: themes, layout, components, responsive
│   └── js/
│       ├── store.js        # local-first data layer (state, CRUD, export/import)
│       ├── charts.js       # dependency-free SVG charts (bar, donut)
│       └── app.js          # router, views, modals, wiring
├── docs/                   # architecture, deployment, screenshot
└── .github/                # workflows + issue/PR templates
```

Architecture details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## ❓ FAQ

**Is my data sent anywhere?** No. Everything is stored in your browser (`localStorage`).
There's no server, account, or analytics.

**Will I lose my data?** It persists between visits on the same browser. Clearing browser
data removes it — use **Export** to keep JSON backups (and **Import** to restore).

**Can I sync across devices?** Not built-in (by design — it's backend-free). Export on one
device and import on another.

**Which fields/disciplines is it for?** All of them. Nothing is specific to one field.

**Does it work offline?** Yes, once loaded (fonts are the only external request).

## 🤝 Contributing

PRs welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) and the
[Code of Conduct](CODE_OF_CONDUCT.md). Security reports: [SECURITY.md](SECURITY.md).

## 📄 License

[MIT](LICENSE) © Aashish Bharti — free for educational, learning, and community use.

---

<div align="center">

### 📬 Contact & Connect

**Email:** [aashish@marketdoctorsonline.com](mailto:aashish@marketdoctorsonline.com)

[LinkedIn](https://in.linkedin.com/in/aashana1012) ·
[GitHub](https://github.com/aashishbharti04) ·
[YouTube](https://www.youtube.com/@CodeWithAsur) ·
[Instagram](https://www.instagram.com/asurwave1012)

<sub>© ScholarDesk. All rights reserved. · This project is open source and available for
educational, learning, and community contributions.</sub>

</div>
