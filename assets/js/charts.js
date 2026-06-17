/* Dependency-free SVG chart builders. Return HTML strings. */

const NS = 'xmlns="http://www.w3.org/2000/svg"';

// Bar chart for the last-N days of word counts.
export function barChart(logs, goal) {
  const w = 100, h = 46, pad = 2;
  const max = Math.max(goal || 0, ...logs.map((l) => l.words), 1);
  const n = logs.length || 1;
  const bw = (w - pad * 2) / n;
  const bars = logs.map((l, i) => {
    const bh = (l.words / max) * (h - 10);
    const x = pad + i * bw;
    const y = h - bh - 6;
    const hit = l.words >= goal && goal > 0;
    return `<rect x="${(x + 0.6).toFixed(2)}" y="${y.toFixed(2)}" width="${(bw - 1.2).toFixed(2)}" height="${Math.max(bh, 0.5).toFixed(2)}" rx="0.8" fill="${hit ? "var(--ok)" : "var(--brand)"}"><title>${l.date}: ${l.words} words</title></rect>`;
  }).join("");
  const goalY = goal > 0 ? (h - (goal / max) * (h - 10) - 6).toFixed(2) : null;
  const goalLine = goalY ? `<line x1="${pad}" y1="${goalY}" x2="${w - pad}" y2="${goalY}" stroke="var(--muted)" stroke-width="0.4" stroke-dasharray="1.5 1.5"/>` : "";
  return `<svg ${NS} viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" class="chart-bar">${goalLine}${bars}</svg>`;
}

// Donut for paper status breakdown.
export function donut(segments) {
  const total = segments.reduce((a, s) => a + s.value, 0);
  const r = 16, c = 2 * Math.PI * r, cx = 21, cy = 21;
  if (!total) {
    return `<svg ${NS} viewBox="0 0 42 42" class="chart-donut"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="6"/></svg>`;
  }
  let offset = 0;
  const arcs = segments.filter((s) => s.value > 0).map((s) => {
    const frac = s.value / total;
    const dash = `${(frac * c).toFixed(3)} ${(c - frac * c).toFixed(3)}`;
    const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="6" stroke-dasharray="${dash}" stroke-dashoffset="${(-offset * c).toFixed(3)}" transform="rotate(-90 ${cx} ${cy})"><title>${s.label}: ${s.value}</title></circle>`;
    offset += frac;
    return el;
  }).join("");
  return `<svg ${NS} viewBox="0 0 42 42" class="chart-donut">${arcs}<text x="${cx}" y="${cy + 1.4}" text-anchor="middle" font-size="9" font-weight="800" fill="var(--text)">${total}</text></svg>`;
}
