# Security Policy

## Reporting a Vulnerability

Please **do not open a public issue** for security problems. Email
**aashish@marketdoctorsonline.com** with a description, reproduction steps, and impact.
You'll get an acknowledgement within a few days.

## Security posture

ScholarDesk is safe by construction:

- **No backend, no database, no accounts** — it's a static site.
- **No data leaves your device** — all data is stored in the browser's `localStorage`;
  there are no network calls except loading Google Fonts.
- **No secrets** — there are no API keys or credentials anywhere in this repo.
- **XSS-safe rendering** — all user-supplied values are HTML-escaped (`esc()`) before being
  inserted into the DOM; imported JSON is parsed, never executed.
- **No third-party runtime dependencies**, no `eval`, no remote code.

> ScholarDesk stores data locally and unencrypted in your browser. On shared computers, use
> **Export** for backups and clear site data when finished.
