// Template 3 App: Domain Knowledge Catalog (Four-axis independent tracking)
import {escapeHTML as e, inlineHTML, parseRoute, routeURL, searchMatch} from './lib.js';
import {isEn, tr, applyLang, setLang, localizedData} from './i18n.js';

const main = typeof document !== 'undefined' ? document.querySelector('#main') : null;
let rawData, data;

const MATH_META = {
  proved: {zh: '数学已证', en: 'Proved', cls: 'status-proved-math'},
  conditional: {zh: '条件结果', en: 'Conditional', cls: 'status-stated'},
  open: {zh: '开放猜想', en: 'Open', cls: 'status-open'},
};
const LEAN_META = {
  certified: {zh: 'Lean 已认证', en: 'Lean Certified', cls: 'status-certified'},
  proved: {zh: 'Lean 已证明', en: 'Lean Proved', cls: 'status-proved'},
  stated: {zh: '仅 Lean 陈述', en: 'Lean Stated', cls: 'status-stated'},
  none: {zh: '未形式化', en: 'Not Formalized', cls: 'status-planned'},
};

const badge = (map, k) => {
  const m = map[k] || {zh: k, en: k, cls: ''};
  return `<span class="badge ${e(m.cls)}">${e(tr(m.zh, m.en))}</span>`;
};

function applyChrome() {
  applyLang();
  const cfg = rawData?.config || {};
  const brand = (isEn() ? cfg.brand?.en : cfg.brand?.zh) || {};
  const set = (sel, txt) => { const el = document.querySelector(sel); if (el && txt != null) el.textContent = txt; };
  set('#brand-name', brand.name);
  set('#brand-sub', brand.subtitle);
  set('.skip-link', tr('跳至正文', 'Skip to content'));
  set('#menu-toggle', tr('导航', 'Menu'));
  const navLabels = {catalog: tr('目录检索', 'Catalog'), topics: tr('专题分类', 'Topics'), methods: tr('评判口径', 'Methods'), projects: tr('关联项目', 'Projects')};
  document.querySelectorAll('#primary-nav a[data-nav]').forEach(a => { if (navLabels[a.dataset.nav]) a.textContent = navLabels[a.dataset.nav]; });
  const s = document.querySelector('#site-search');
  if (s) s.placeholder = tr('搜索问题、猜想、文献…', 'Search problems, conjectures, papers…');
  const gh = document.querySelector('#github');
  if (gh && cfg.repository) gh.href = `https://github.com/${cfg.repository}`;
  const lb = document.querySelector('#lang');
  if (lb) { lb.textContent = isEn() ? '中文' : 'EN'; lb.title = isEn() ? '切换到中文' : 'Switch to English'; lb.setAttribute('lang', isEn() ? 'zh-CN' : 'en'); }
  set('#footer-brand', brand.footer);
  const fl = document.querySelector('#footer-links');
  if (fl && cfg.repository) fl.innerHTML = `<a href="https://github.com/${e(cfg.repository)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`;
}

function topicName(d, id) { return d.catalog.topics.find(t => t.id === id)?.name || id; }

function entryCard(d, item) {
  return `<article class="card">
    <div class="entry-head">
      <h3><a href="#/entry/${e(item.id)}">${e(item.title)}</a></h3>
      <div class="badges">
        <span class="badge">${e(topicName(d, item.topic))}</span>
        ${badge(MATH_META, item.mathStatus)}
        ${badge(LEAN_META, item.leanStatus)}
      </div>
    </div>
    <p>${inlineHTML(item.statement)}</p>
    <dl class="axis-grid">
      <div><dt>${e(tr('文献与核查', 'Literature & Check Date'))}</dt><dd>${e(item.literature)} (${e(item.checkedAt)})</dd></div>
      <div><dt>${e(tr('Lean 4 与计算证据', 'Lean 4 & Computation'))}</dt><dd>${e(item.leanNote)} · ${e(item.computeStatus)}</dd></div>
    </dl>
    <div class="actions">
      <a class="button secondary" href="#/entry/${e(item.id)}">${e(tr('查看完整档案 →', 'Full record →'))}</a>
      ${item.projectSite ? `<a class="text-button" href="${e(item.projectSite)}" target="_blank" rel="noopener noreferrer">${e(tr('专题独立站 ↗', 'Project site ↗'))}</a>` : ''}
      ${item.leanUrl ? `<a class="text-button" href="${e(item.leanUrl)}" target="_blank" rel="noopener noreferrer">Lean Repo ↗</a>` : ''}
    </div>
  </article>`;
}

export function homeView(d) {
  const entries = d.catalog.entries;
  const proved = entries.filter(x => x.mathStatus === 'proved').length;
  const open = entries.filter(x => x.mathStatus === 'open').length;
  const leanCovered = entries.filter(x => x.leanStatus !== 'none').length;
  return `<div class="page">
    <p class="hero-kicker">${e(d.home.kicker)}</p>
    <h1>${e(d.home.title)}</h1>
    <p class="chapter-lead">${e(d.home.lead)}</p>
    <div class="actions">${d.home.actions.map(a => `<a class="button${a.primary ? ' primary' : ''}" href="${e(a.href)}">${e(a.label)}</a>`).join('')}</div>
    <div class="stat-strip">
      <div class="stat-box"><strong>${entries.length}</strong><span>${e(tr('已收录条目', 'Indexed Entries'))}</span></div>
      <div class="stat-box"><strong>${proved}</strong><span>${e(tr('数学已证', 'Proved'))}</span></div>
      <div class="stat-box"><strong>${open}</strong><span>${e(tr('开放猜想', 'Open Problems'))}</span></div>
      <div class="stat-box"><strong>${leanCovered}</strong><span>${e(tr('已有 Lean 4 覆盖', 'With Lean 4 Coverage'))}</span></div>
    </div>
    <section>
      <h2>${e(d.home.featuredTitle)}</h2>
      ${entries.map(it => entryCard(d, it)).join('')}
    </section>
    <section>
      <h2>${e(d.home.axesTitle)}</h2>
      <div class="card-grid">${d.home.axes.map(ax => `<div class="card"><h3>${e(ax.title)}</h3><p class="quiet">${e(ax.text)}</p></div>`).join('')}</div>
    </section>
  </div>`;
}

export function catalogView(d, params) {
  const q = params.get('q') || '', topic = params.get('topic') || '', math = params.get('math') || '', lean = params.get('lean') || '';
  const list = d.catalog.entries.filter(x =>
    (!topic || x.topic === topic) && (!math || x.mathStatus === math) && (!lean || x.leanStatus === lean) && searchMatch(x, q)
  );
  return `<div class="page">
    <header class="chapter-head">
      <div class="crumbs"><a href="#/">${e(tr('首页', 'Home'))}</a> › ${e(tr('目录检索', 'Catalog'))}</div>
      <h1>${e(tr('问题与猜想总目录', 'Problem & Conjecture Catalog'))}</h1>
      <p class="chapter-lead">${e(tr('按专题、数学状态与 Lean 4 覆盖筛选；筛选条件自动同步到 URL，可直接分享链接。', 'Filter by topic, mathematical status, and Lean 4 coverage; filter URLs are directly shareable.'))}</p>
    </header>
    <form class="filters" data-filter="/catalog">
      <label>${e(tr('关键词', 'Keyword'))}<input type="search" name="q" value="${e(q)}" placeholder="${e(tr('标题、陈述、作者…', 'Title, statement, author…'))}"></label>
      <label>${e(tr('专题', 'Topic'))}<select name="topic"><option value="">${e(tr('全部专题', 'All topics'))}</option>${d.catalog.topics.map(t => `<option value="${e(t.id)}"${topic === t.id ? ' selected' : ''}>${e(t.name)}</option>`).join('')}</select></label>
      <label>${e(tr('数学状态', 'Math status'))}<select name="math"><option value="">${e(tr('全部', 'All'))}</option>${Object.entries(MATH_META).map(([k, v]) => `<option value="${e(k)}"${math === k ? ' selected' : ''}>${e(tr(v.zh, v.en))}</option>`).join('')}</select></label>
      <label>${e(tr('Lean 覆盖', 'Lean status'))}<select name="lean"><option value="">${e(tr('全部', 'All'))}</option>${Object.entries(LEAN_META).map(([k, v]) => `<option value="${e(k)}"${lean === k ? ' selected' : ''}>${e(tr(v.zh, v.en))}</option>`).join('')}</select></label>
      <button class="button primary" type="submit">${e(tr('筛选', 'Filter'))}</button>
      <a class="text-button" href="#/catalog">${e(tr('清空', 'Reset'))}</a>
    </form>
    <p class="quiet">${e(isEn() ? `${list.length} entries` : `共匹配 ${list.length} 条记录`)}</p>
    ${list.length ? list.map(it => entryCard(d, it)).join('') : `<p class="quiet">${e(tr('无匹配条目。', 'No matching entries.'))}</p>`}
  </div>`;
}

export function entryDetailView(d, id) {
  const item = d.catalog.entries.find(x => x.id === id);
  if (!item) return null;
  return `<div class="page narrow">
    <header class="chapter-head">
      <div class="crumbs"><a href="#/catalog">${e(tr('目录检索', 'Catalog'))}</a> › ${e(topicName(d, item.topic))}</div>
      <h1>${e(item.title)}</h1>
      <div class="badges"><span class="badge">${e(topicName(d, item.topic))}</span>${badge(MATH_META, item.mathStatus)}${badge(LEAN_META, item.leanStatus)}</div>
    </header>
    <section class="prose">
      <h2>${e(tr('精确陈述', 'Exact Statement'))}</h2>
      <p>${inlineHTML(item.statement)}</p>
      <h2>${e(tr('背景与脉络', 'Background'))}</h2>
      <p>${inlineHTML(item.background)}</p>
      <h2>${e(tr('四维独立状态记录', 'Four-Axis Status Record'))}</h2>
      <dl class="axis-grid">
        <div><dt>${e(tr('1. 数学结果', '1. Mathematical Status'))}</dt><dd>${badge(MATH_META, item.mathStatus)}</dd></div>
        <div><dt>${e(tr('2. 文献出处与核查日期', '2. Literature & Check Date'))}</dt><dd>${e(item.literature)} · ${e(item.checkedAt)}</dd></div>
        <div><dt>${e(tr('3. Lean 4 覆盖', '3. Lean 4 Coverage'))}</dt><dd>${e(item.leanNote)}</dd></div>
        <div><dt>${e(tr('4. 计算实验证据', '4. Computational Evidence'))}</dt><dd>${e(item.computeStatus)}</dd></div>
      </dl>
      <div class="actions">
        ${item.projectSite ? `<a class="button primary" href="${e(item.projectSite)}" target="_blank" rel="noopener noreferrer">${e(tr('访问独立研究专题站 ↗', 'Open Project Folio ↗'))}</a>` : ''}
        ${item.leanUrl ? `<a class="button secondary" href="${e(item.leanUrl)}" target="_blank" rel="noopener noreferrer">${e(tr('查看 Lean 仓库 ↗', 'Lean Repository ↗'))}</a>` : ''}
        <a class="text-button" href="#/catalog">← ${e(tr('返回目录', 'Back to catalog'))}</a>
      </div>
    </section>
  </div>`;
}

export function topicsView(d) {
  return `<div class="page">
    <header class="chapter-head"><h1>${e(tr('专题分类', 'Topics'))}</h1><p class="chapter-lead">${e(tr('按研究方向浏览目录条目。', 'Browse catalog entries grouped by research topic.'))}</p></header>
    <div class="card-grid">${d.catalog.topics.map(t => {
      const count = d.catalog.entries.filter(x => x.topic === t.id).length;
      return `<a class="card-link" href="${e(routeURL('/catalog', {topic: t.id}))}"><span class="badge">${e(isEn() ? `${count} entries` : `${count} 条`)}</span><h3>${e(t.name)}</h3><p>${e(t.desc)}</p></a>`;
    }).join('')}</div>
  </div>`;
}

export function methodsView(d) {
  return `<div class="page narrow">
    <header class="chapter-head"><h1>${e(tr('收录规则与评判口径', 'Recording Policy & Methods'))}</h1></header>
    ${d.catalog.methods.map(m => `<article class="card"><h2>${e(m.title)}</h2><p>${e(m.body)}</p></article>`).join('')}
  </div>`;
}

export function projectsView(d) {
  return `<div class="page">
    <header class="chapter-head"><h1>${e(tr('关联独立站点与公开仓库', 'Linked Project Sites & Repositories'))}</h1></header>
    <div class="card-grid">${d.catalog.projects.map(p => `<article class="card">
      <h3>${e(p.name)}</h3>
      <p class="quiet">${e(p.desc)}</p>
      <div class="actions">
        <a class="button primary" href="${e(p.url)}" target="_blank" rel="noopener noreferrer">${e(tr('访问网站 ↗', 'Open site ↗'))}</a>
        <a class="button secondary" href="${e(p.repo)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
      </div>
    </article>`).join('')}</div>
  </div>`;
}

function render() {
  if (!rawData) return;
  data = localizedData(rawData);
  applyChrome();
  const {path, params} = parseRoute(location.hash);
  let html = '', nav = '', title = '';
  if (path === '/' || path === '') { html = homeView(data); }
  else if (path === '/catalog') { html = catalogView(data, params); nav = 'catalog'; title = tr('目录检索', 'Catalog'); }
  else if (path.startsWith('/entry/')) {
    const id = path.split('/')[2];
    html = entryDetailView(data, id) || `<div class="page"><h1>404</h1></div>`;
    nav = 'catalog'; title = data.catalog.entries.find(x => x.id === id)?.title || '404';
  }
  else if (path === '/topics') { html = topicsView(data); nav = 'topics'; title = tr('专题分类', 'Topics'); }
  else if (path === '/methods') { html = methodsView(data); nav = 'methods'; title = tr('评判口径', 'Methods'); }
  else if (path === '/projects') { html = projectsView(data); nav = 'projects'; title = tr('关联项目', 'Projects'); }
  else { html = `<div class="page"><h1>404</h1><a class="button primary" href="#/">${e(tr('返回首页', 'Home'))}</a></div>`; }

  main.innerHTML = html;
  const brand = (isEn() ? rawData.config?.brand?.en : rawData.config?.brand?.zh) || {};
  document.title = title ? `${title} · ${brand.name}` : brand.name;
  document.querySelectorAll('#primary-nav a[data-nav]').forEach(a => {
    if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  main.querySelectorAll('form[data-filter]').forEach(f => f.addEventListener('submit', ev => {
    ev.preventDefault(); location.hash = routeURL(f.dataset.filter, Object.fromEntries([...new FormData(f)].filter(([, v]) => v !== '')));
  }));
  window.scrollTo?.(0, 0);
}

if (typeof document !== 'undefined' && main) {
  document.querySelector('#menu-toggle')?.addEventListener('click', ev => {
    const open = document.querySelector('#primary-nav').classList.toggle('is-open');
    ev.currentTarget.setAttribute('aria-expanded', String(open));
  });
  document.querySelector('#primary-nav')?.addEventListener('click', ev => { if (ev.target.closest('a')) document.querySelector('#primary-nav')?.classList.remove('is-open'); });
  document.querySelector('#site-search')?.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); location.hash = routeURL('/catalog', {q: ev.currentTarget.value.trim()}); } });
  document.querySelector('#lang')?.addEventListener('click', () => setLang(isEn() ? 'zh' : 'en'));
  document.querySelector('#theme')?.addEventListener('click', () => {
    const cur = document.documentElement.dataset.theme;
    const next = cur ? (cur === 'dark' ? 'light' : 'dark') : (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'light' : 'dark');
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('site-theme', next); } catch {}
  });
  document.addEventListener('site-lang-change', render);
  window.addEventListener('hashchange', render);
  fetch(new URL('data.json', document.baseURI)).then(r => r.json()).then(d => { rawData = d; render(); });
}
