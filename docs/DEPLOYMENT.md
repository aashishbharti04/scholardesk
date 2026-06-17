# Deployment Guide

ScholarDesk is a static site — there is **no build step**. Deploy the repository root as-is.

## GitHub Pages (recommended)

The repo ships [`.github/workflows/pages.yml`](../.github/workflows/pages.yml), which publishes
the site on every push to `main`.

**One-time setup:** repo **Settings → Pages → Source: GitHub Actions**. After that, every push
deploys to `https://<user>.github.io/scholardesk/`.

## Other static hosts

Because it's plain static files, you can also deploy to:

- **Netlify / Vercel / Cloudflare Pages** — point them at the repo, no build command, publish
  directory = project root.
- **Any web server / S3 bucket** — upload the files; serve `index.html`.

> The app uses ES modules, so it must be served over `http(s)` (not opened as a `file://`
> URL). Any of the methods above — or `python -m http.server` locally — works.

## Local preview

```bash
python -m http.server 8000     # or: npx serve .
# open http://localhost:8000
```

## CI checks

[`ci.yml`](../.github/workflows/ci.yml) runs on every push/PR and verifies required files
exist, that JS files parse, and that no secrets/`.env` are committed — a lightweight
"deployment-ready" gate.
