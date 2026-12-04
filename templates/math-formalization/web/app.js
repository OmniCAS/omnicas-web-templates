// Template 1 App: Math Problem & Lean 4 Formalization
import {escapeHTML as e, inlineHTML, parseRoute, routeURL, searchMatch} from './lib.js';
import {isEn, tr, applyLang, setLang, localizedData} from './i18n.js';
import {proofDagHTML} from './dag.js';
import {formalizationBoardHTML, linkedLeanBox, statusBadge} from './formalization.js';

const main = typeof document !== 'undefined' ? document.querySelector('#main') : null;
let rawData, data;

function applyChrome() {
  applyLang();
  const cfg = rawData?.config || {};
  const brand = (isEn() ? cfg.brand?.en : cfg.brand?.zh) || {};
  const set = (sel, txt) => { const el = document.querySelector(sel); if (el && txt != null) el.textContent = txt; };
  set('#brand-name', brand.name);
  set('#brand-sub', brand.subtitle);
  set('.skip-link', tr('跳至正文', 'Skip to content'));
  set('#menu-toggle', tr('导航', 'Menu'));
  const navLabels = {
    home: tr('总览', 'Overview'),
    concepts: tr('概念与证明', 'Proof Chain'),
    formalization: 'Lean 4',
    papers: tr('论文与出处', 'Papers'),
  };
  document.querySelectorAll('#primary-nav a[data-nav]').forEach(a => {
    if (navLabels[a.dataset.nav]) a.textContent = navLabels[a.dataset.nav];
  });
  const s = document.querySelector('#site-search');
  if (s) s.placeholder = tr('搜索定理、概念、Lean…', 'Search theorems, concepts, Lean…');
  const gh = document.querySelector('#github');
  if (gh && cfg.repository) gh.href = `https://github.com/${cfg.repository}`;
  const lb = document.querySelector('#lang');
  if (lb) { lb.textContent = isEn() ? '中文' : 'EN'; lb.title = isEn() ? '切换到中文' : 'Switch to English'; lb.setAttribute('lang', isEn() ? 'zh-CN' : 'en'); }
  set('#footer-brand', brand.footer);
  const fl = document.querySelector('#footer-links');
  if (fl && cfg.repository) fl.innerHTML = `<a href="https://github.com/${e(cfg.repository)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`;
}

export function homeView(d) {
  const h = d.home;
  const block = txt => String(txt || '').split(/\n\n+/).map(p => (p.startsWith('$$') ? inlineHTML(p) : `<p>${inlineHTML(p)}</p>`)).join('');
  return `<div class="page narrow">
    <p class="hero-kicker">${e(h.kicker)}</p>
    <h1>${e(h.title)}</h1>
    <div class="hero-statement">${block(h.statement)}</div>
    <p>${inlineHTML(h.about)}</p>
    <div class="actions">${(h.actions || []).map(a => `<a class="button${a.primary ? ' primary' : ''}" href="${e(a.href)}">${e(a.label)}</a>`).join('')}</div>
    ${proofDagHTML(d.concepts, d.formalization, {title: h.dagTitle, note: h.dagNote})}
    <section>
      <h2>${e(h.readingOrderTitle)}</h2>
      <ol class="step-list">${(h.readingOrder || []).map(s => `<li><span class="step-num">${e(s.step)}</span><div><strong>${e(s.title)}</strong><p class="quiet">${e(s.text)}</p></div></li>`).join('')}</ol>
    </section>
  </div>`;
}

export function conceptsListView(d) {
  const statusOf = id => d.formalization?.items?.find(x => x.id === id)?.status || 'planned';
  return `<div class="page">
    <header class="chapter-head">
      <div class="crumbs"><a href="#/">${e(tr('总览', 'Overview'))}</a> › ${e(tr('概念与证明', 'Proof Chain'))}</div>
      <h1>${e(tr('概念、引理与定理依赖链', 'Concepts, Lemmas & Proof Chain'))}</h1>
      <p class="chapter-lead">${e(tr('点击依赖图节点或下方卡片，进入逐条数学定义、直观理解、手算例子与 Lean 4 形式化对应。', 'Click any node in the DAG or card below to read the exact statement, intuition, example, and Lean 4 correspondence.'))}</p>
    </header>
    ${proofDagHTML(d.concepts, d.formalization)}
    <div class="card-grid">${d.concepts.map(c => `<a class="card-link" href="#/concept/${e(c.id)}">
      <div class="badges"><span class="badge">${e(c.ref)}</span>${statusBadge(statusOf(c.id))}</div>
      <h3>${e(c.title)}</h3>
      <p>${e(c.summary)}</p>
    </a>`).join('')}</div>
  </div>`;
}

export function conceptDetailView(d, id) {
  const c = d.concepts.find(x => x.id === id);
  if (!c) return null;
  const status = d.formalization?.items?.find(x => x.id === id)?.status || 'planned';
  const upstream = (c.dependsOn || []).map(uid => d.concepts.find(x => x.id === uid)).filter(Boolean);
  const downstream = d.concepts.filter(x => (x.dependsOn || []).includes(id));
  return `<div class="page narrow">
    <header class="chapter-head">
      <div class="crumbs"><a href="#/">${e(tr('总览', 'Overview'))}</a> › <a href="#/concepts">${e(tr('概念与证明', 'Proof Chain'))}</a> › ${e(c.ref)}</div>
      <h1>${e(`${c.ref} · ${c.title}`)}</h1>
      <div class="badges"><span class="badge">${e(c.kind)}</span>${statusBadge(status)}</div>
    </header>
    <article class="prose">
      <h2>${e(tr('定义 / 陈述', 'Definition / Statement'))}</h2>
      <p>${inlineHTML(c.statement)}</p>
      <h2>${e(tr('直观理解', 'Intuition'))}</h2>
      <p>${inlineHTML(c.intuition)}</p>
      <h2>${e(tr('具体例子', 'Concrete Example'))}</h2>
      <p>${inlineHTML(c.example)}</p>
      <h2>${e(tr('在证明链中的作用', 'Role in the Proof Chain'))}</h2>
      <p>${inlineHTML(c.role)}</p>
      <div class="dep-strip">
        <div class="dep-box"><h3>${e(tr('直接依赖（上游）', 'Direct Prerequisites'))}</h3>${upstream.length ? `<ul>${upstream.map(u => `<li><a href="#/concept/${e(u.id)}">${e(`${u.ref} · ${u.title}`)}</a></li>`).join('')}</ul>` : `<p class="quiet">${e(tr('基础起点，无前置依赖', 'Base node (no prerequisites)'))}</p>`}</div>
        <div class="dep-box"><h3>${e(tr('被用于证明（下游）', 'Used to Prove'))}</h3>${downstream.length ? `<ul>${downstream.map(u => `<li><a href="#/concept/${e(u.id)}">${e(`${u.ref} · ${u.title}`)}</a></li>`).join('')}</ul>` : `<p class="quiet">${e(tr('终点定理 / 推论', 'Terminal theorem / corollary'))}</p>`}</div>
      </div>
      <h2>${e(tr('文献出处', 'Source'))}</h2>
      <p>${inlineHTML(c.source)}</p>
    </article>
    ${linkedLeanBox(d.formalization, `concept:${c.id}`)}
  </div>`;
}

export function papersView(d) {
  const statusOf = fid => d.formalization?.items?.find(x => x.id === fid)?.status || 'planned';
  return `<div class="page">
    <header class="chapter-head">
      <div class="crumbs"><a href="#/">${e(tr('总览', 'Overview'))}</a> › ${e(tr('论文与出处', 'Papers & Inventory'))}</div>
      <h1>${e(tr('论文编号与形式化对照', 'Paper Numbering & Formalization Inventory'))}</h1>
      <p class="chapter-lead">${e(d.papers.intro)}</p>
    </header>
    <table class="data-table">
      <thead><tr><th>${e(tr('论文编号', 'Paper Ref'))}</th><th>${e(tr('对应概念页', 'Concept Page'))}</th><th>${e(tr('Lean 4 状态', 'Lean 4 Status'))}</th><th>${e(tr('说明', 'Note'))}</th></tr></thead>
      <tbody>${d.papers.inventory.map(row => {
        const c = d.concepts.find(x => x.id === row.conceptId);
        return `<tr><td><strong>${e(row.paperRef)}</strong></td><td><a href="#/concept/${e(row.conceptId)}">${e(c?.title || row.conceptId)}</a></td><td>${statusBadge(statusOf(row.formalizationId))}</td><td>${e(row.note)}</td></tr>`;
      }).join('')}</tbody>
    </table>
    <h2>${e(tr('参考文献', 'References'))}</h2>
    ${d.papers.references.map(r => `<article class="card"><p><strong>${e(r.citation)}</strong></p><p class="quiet">${e(r.note)} · ${e(tr('核查于', 'Checked'))} ${e(r.checkedAt)}</p><a href="${e(r.url)}" target="_blank" rel="noopener noreferrer">${e(r.url)} ↗</a></article>`).join('')}
  </div>`;
}

function searchView(d, params) {
  const q = params.get('q') || '';
  const concepts = d.concepts.filter(c => searchMatch(c, q));
  const lean = (d.formalization?.items || []).filter(i => searchMatch(i, q));
  return `<div class="page">
    <header class="chapter-head"><h1>${e(tr('站内搜索', 'Search'))}</h1></header>
    <form class="filters" data-filter="/search"><label>${e(tr('关键词', 'Query'))}<input type="search" name="q" value="${e(q)}" autofocus></label><button class="button primary" type="submit">${e(tr('搜索', 'Search'))}</button></form>
    <h2>${e(tr('概念与定理', 'Concepts & Theorems'))} (${concepts.length})</h2>
    <div class="card-grid">${concepts.map(c => `<a class="card-link" href="#/concept/${e(c.id)}"><h3>${e(`${c.ref} · ${c.title}`)}</h3><p>${e(c.summary)}</p></a>`).join('')}</div>
    <h2>Lean 4 (${lean.length})</h2>
    <div class="card-grid">${lean.map(i => `<a class="card-link" href="#/formalization"><h3>${e(`${i.paperRef} · ${isEn() ? i.titleEn : i.titleZh}`)}</h3><p>${e(isEn() ? i.summaryEn : i.summaryZh)}</p></a>`).join('')}</div>
  </div>`;
}

function render() {
  if (!rawData) return;
  data = localizedData(rawData);
  applyChrome();
  const {path, params} = parseRoute(location.hash);
  let html = '', nav = '', title = '';
  if (path === '/' || path === '') { html = homeView(data); nav = 'home'; }
  else if (path === '/concepts') { html = conceptsListView(data); nav = 'concepts'; title = tr('概念与证明', 'Proof Chain'); }
  else if (path.startsWith('/concept/')) {
    const id = path.split('/')[2];
    html = conceptDetailView(data, id) || `<div class="page"><h1>404</h1></div>`;
    nav = 'concepts'; title = data.concepts.find(x => x.id === id)?.title || '404';
  }
  else if (path === '/formalization') { html = `<div class="page">${formalizationBoardHTML(data.formalization, params)}</div>`; nav = 'formalization'; title = 'Lean 4'; }
  else if (path === '/papers') { html = papersView(data); nav = 'papers'; title = tr('论文与出处', 'Papers'); }
  else if (path === '/search') { html = searchView(data, params); title = tr('搜索', 'Search'); }
  else { html = `<div class="page"><h1>${e(tr('未找到页面', 'Page Not Found'))}</h1><a class="button primary" href="#/">${e(tr('返回总览', 'Overview'))}</a></div>`; }

  main.innerHTML = html;
  const brand = (isEn() ? rawData.config?.brand?.en : rawData.config?.brand?.zh) || {};
  document.title = title ? `${title} · ${brand.name}` : brand.name;
  document.querySelectorAll('#primary-nav a[data-nav]').forEach(a => {
    if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  main.querySelectorAll('form[data-filter]').forEach(form => {
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      location.hash = routeURL(form.dataset.filter, Object.fromEntries([...new FormData(form)].filter(([, v]) => v !== '')));
    });
  });
  window.scrollTo?.(0, 0);
}

if (typeof document !== 'undefined' && main) {
  document.querySelector('#menu-toggle')?.addEventListener('click', ev => {
    const open = document.querySelector('#primary-nav').classList.toggle('is-open');
    ev.currentTarget.setAttribute('aria-expanded', String(open));
  });
  document.querySelector('#primary-nav')?.addEventListener('click', ev => {
    if (ev.target.closest('a')) document.querySelector('#primary-nav')?.classList.remove('is-open');
  });
  document.querySelector('#site-search')?.addEventListener('keydown', ev => {
    if (ev.key === 'Enter') { ev.preventDefault(); location.hash = routeURL('/search', {q: ev.currentTarget.value.trim()}); }
  });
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
