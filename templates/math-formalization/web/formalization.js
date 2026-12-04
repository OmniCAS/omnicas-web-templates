// Lean 4 Formalization dashboard & concept-page correspondence box.
import {escapeHTML as e, githubBlobURL, searchMatch} from './lib.js';
import {isEn, tr} from './i18n.js';

export const STATUS_META = {
  certified: {zh: '已认证（Comparator）', en: 'Certified (Comparator)', cls: 'status-certified'},
  proved: {zh: '已证明（Lean 4）', en: 'Proved (Lean 4)', cls: 'status-proved'},
  stated: {zh: '仅陈述（未证）', en: 'Stated, not proved', cls: 'status-stated'},
  planned: {zh: '规划中', en: 'Planned', cls: 'status-planned'},
};

export const KIND_META = {
  theorem: {zh: '定理', en: 'Theorem'},
  lemma: {zh: '引理', en: 'Lemma'},
  definition: {zh: '定义', en: 'Definition'},
  construction: {zh: '构造', en: 'Construction'},
  conjecture: {zh: '猜想', en: 'Conjecture'},
};

export const statusBadge = st => {
  const m = STATUS_META[st] || {zh: st, en: st, cls: ''};
  return `<span class="badge ${e(m.cls)}">${e(tr(m.zh, m.en))}</span>`;
};

function declBlock(formalization, entry) {
  const relPath = `${formalization.leanDir}/${entry.file}`;
  const gh = githubBlobURL(formalization.repository, formalization.ref, relPath, entry.line);
  return `<div class="lean-decl-block">
    <div class="lean-decl-meta">
      <code>${e(entry.name)}</code>
      <span>${e(entry.role)}</span>
      <a href="${e(gh)}" target="_blank" rel="noopener noreferrer">${e(entry.file)}:${e(entry.line)} ↗</a>
      ${entry.hasSorry ? `<span class="badge status-stated">${e(tr('含 sorry', 'contains sorry'))}</span>` : ''}
    </div>
    ${entry.docstring ? `<p class="quiet">${e(entry.docstring)}</p>` : ''}
    <pre><code>${e(entry.statement)}</code></pre>
  </div>`;
}

export function leanItemCard(formalization, item) {
  const title = isEn() ? item.titleEn : item.titleZh;
  const summary = isEn() ? item.summaryEn : item.summaryZh;
  const km = KIND_META[item.kind] || {zh: item.kind, en: item.kind};
  const compLink = item.comparator
    ? `<a href="${e(githubBlobURL(formalization.repository, formalization.ref, `${formalization.leanDir}/${item.comparator}`))}" target="_blank" rel="noopener noreferrer">Comparator: ${e(item.comparator)} ↗</a>`
    : '';
  const targetLinks = (item.linkedTargets || [])
    .map(ref => {
      const [, id] = ref.split(':');
      return `<a href="#/concept/${e(id)}">${e(tr('查看证明说明 →', 'Read proof note →'))}</a>`;
    })
    .join(' ');
  return `<article class="card" id="lean-${e(item.id)}">
    <div class="lean-card-head">
      <h3>${e(item.paperRef ? `${item.paperRef} · ${title}` : title)}</h3>
      <div class="badges"><span class="badge">${e(tr(km.zh, km.en))}</span>${statusBadge(item.status)}</div>
    </div>
    <p>${e(summary)}</p>
    <div class="lean-decl-meta">${compLink}${targetLinks}</div>
    ${(item.lean || []).map(d => declBlock(formalization, d)).join('')}
  </article>`;
}

export function linkedLeanBox(formalization, targetKey) {
  if (!formalization?.items?.length) return '';
  const matched = formalization.items.filter(item => (item.linkedTargets || []).includes(targetKey));
  if (!matched.length) return '';
  return `<section class="lean-inline-box" id="lean-correspondence">
    <h2>${e(tr('Lean 4 形式化对应', 'In Lean 4 (Formalization Correspondence)'))}</h2>
    <p class="quiet">${e(tr(`工具链 ${formalization.toolchain} · 由 export_formalization.py 从源码实时抽取并校验。`, `Toolchain ${formalization.toolchain} · Extracted and verified from Lean sources.`))} <a href="#/formalization">${e(tr('查看全部看板 →', 'Full board →'))}</a></p>
    ${matched.map(it => leanItemCard(formalization, it)).join('')}
  </section>`;
}

export function formalizationBoardHTML(formalization, params) {
  const q = params.get('q') || '';
  const st = params.get('status') || '';
  const grp = params.get('group') || '';
  const items = (formalization?.items || []).filter(item =>
    (!st || item.status === st) && (!grp || item.group === grp) && searchMatch(item, q)
  );
  const s = formalization?.summary || {};
  return `<header class="chapter-head">
      <div class="crumbs"><a href="#/">${e(tr('总览', 'Overview'))}</a> › Lean 4</div>
      <h1>${e(tr('Lean 4 形式化认证看板', 'Lean 4 Formalization Board'))}</h1>
      <p class="chapter-lead">${e(tr(`工具链 ${formalization.toolchain} · Challenge 陈述与 Solution 证明分离，含 sorry 的声明禁止标为已认证或已证明。`, `Toolchain ${formalization.toolchain} · Separates Challenge statements from Solution proofs; sorry declarations are strictly excluded from certified/proved.`))}</p>
    </header>
    <div class="lean-summary-grid">
      ${['certified', 'proved', 'stated', 'planned'].map(k => `<div class="lean-stat"><strong>${e(s[k] ?? 0)}</strong><span>${e(tr(STATUS_META[k].zh, STATUS_META[k].en))}</span></div>`).join('')}
    </div>
    <form class="filters" data-filter="/formalization">
      <label>${e(tr('搜索声明', 'Search'))}<input type="search" name="q" value="${e(q)}" placeholder="Theorem 1.4, gcd…"></label>
      <label>${e(tr('认证状态', 'Status'))}<select name="status">
        <option value="">${e(tr('全部状态', 'All'))}</option>
        ${Object.entries(STATUS_META).map(([k, v]) => `<option value="${e(k)}"${st === k ? ' selected' : ''}>${e(tr(v.zh, v.en))}</option>`).join('')}
      </select></label>
      <label>${e(tr('分组', 'Group'))}<select name="group">
        <option value="">${e(tr('全部分组', 'All groups'))}</option>
        ${(formalization.groups || []).map(g => `<option value="${e(g.id)}"${grp === g.id ? ' selected' : ''}>${e(tr(g.zh, g.en))}</option>`).join('')}
      </select></label>
      <button class="button primary" type="submit">${e(tr('筛选', 'Filter'))}</button>
      <a class="text-button" href="#/formalization">${e(tr('清空', 'Reset'))}</a>
    </form>
    ${items.length ? items.map(it => leanItemCard(formalization, it)).join('') : `<p class="quiet">${e(tr('没有匹配的声明。', 'No matching declarations.'))}</p>`}`;
}
