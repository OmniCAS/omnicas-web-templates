// Clean left-to-right textbook proof dependency DAG (zero spaghetti crossings, explicit arrows, Lean status colors).
import {escapeHTML as e} from './lib.js';
import {tr} from './i18n.js';
import {STATUS_META} from './formalization.js';

export function proofDagHTML(concepts, formalization, {title, note} = {}) {
  const statusOf = id => formalization?.items?.find(x => x.id === id)?.status || 'planned';
  const layers = new Map();
  for (const c of concepts) {
    const l = c.layer ?? 0;
    if (!layers.has(l)) layers.set(l, []);
    layers.get(l).push(c);
  }
  const cols = [...layers.keys()].sort((a, b) => a - b);
  const colW = 248, gapX = 66, boxH = 68, gapY = 26, padX = 14, padY = 18;
  const maxRows = Math.max(...cols.map(k => layers.get(k).length), 1);
  const W = padX * 2 + cols.length * colW + Math.max(0, cols.length - 1) * gapX;
  const H = padY * 2 + maxRows * boxH + Math.max(0, maxRows - 1) * gapY;

  const pos = new Map();
  cols.forEach((k, ci) => {
    const items = layers.get(k);
    const colHeight = items.length * boxH + Math.max(0, items.length - 1) * gapY;
    const startY = (H - colHeight) / 2;
    const x = padX + ci * (colW + gapX);
    items.forEach((c, ri) => {
      pos.set(c.id, {x, y: startY + ri * (boxH + gapY), w: colW, h: boxH, concept: c});
    });
  });

  const edges = [];
  for (const c of concepts) {
    const to = pos.get(c.id);
    if (!to) continue;
    for (const depId of c.dependsOn || []) {
      const from = pos.get(depId);
      if (!from) continue;
      const x1 = from.x + from.w, y1 = from.y + from.h / 2;
      const x2 = to.x - 4, y2 = to.y + to.h / 2;
      const mid = (x1 + x2) / 2;
      edges.push(`<path class="dag-edge" d="M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}" marker-end="url(#dag-arr)"/>`);
    }
  }

  const nodes = concepts.map(c => {
    const p = pos.get(c.id);
    const st = statusOf(c.id);
    const stLabel = STATUS_META[st] ? tr(STATUS_META[st].zh, STATUS_META[st].en) : st;
    const shortTitle = c.title.length > 28 ? `${c.title.slice(0, 27)}…` : c.title;
    return `<a href="#/concept/${e(c.id)}" class="dag-node st-${e(st)}">
      <rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="8"/>
      <text x="${p.x + 12}" y="${p.y + 20}" class="dag-ref">${e(c.ref)}</text>
      <text x="${p.x + 12}" y="${p.y + 40}" class="dag-title">${e(shortTitle)}</text>
      <text x="${p.x + 12}" y="${p.y + 57}" class="dag-st">${e(stLabel)}</text>
    </a>`;
  }).join('');

  return `<section class="dag-card">
    ${title ? `<h2>${e(title)}</h2>` : ''}
    ${note ? `<p class="quiet">${e(note)}</p>` : ''}
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${e(tr('定理推导依赖图', 'Theorem proof dependency DAG'))}">
      <defs>
        <marker id="dag-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 1 L10 5 L0 9 z" fill="var(--edge)"/>
        </marker>
      </defs>
      ${edges.join('')}
      ${nodes}
    </svg>
    <ul class="dag-legend">
      <li><i class="lg-certified"></i>${e(tr('已认证（Comparator）', 'Certified (Comparator)'))}</li>
      <li><i class="lg-proved"></i>${e(tr('已证明（Lean 4）', 'Proved (Lean 4)'))}</li>
      <li><i class="lg-stated"></i>${e(tr('仅陈述（待证 / 含 sorry）', 'Stated, proof pending'))}</li>
      <li><i class="lg-planned"></i>${e(tr('规划中', 'Planned'))}</li>
    </ul>
  </section>`;
}
