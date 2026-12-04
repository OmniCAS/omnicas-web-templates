// Template 2 App: Algorithm Deep-Dive
import {escapeHTML as e, parseRoute, routeURL, searchMatch} from './lib.js';
import {isEn, tr, applyLang, setLang, localizedData} from './i18n.js';
import {bookModel, frame, homeHTML, contentsHTML, algorithmsIndexHTML, algorithmPageHTML, articlePageHTML} from './book.js';
import {labPageHTML, bindLab} from './lab.js';

const main = typeof document !== 'undefined' ? document.querySelector('#main') : null;
let rawData, data, book;

function applyChrome() {
  applyLang();
  const cfg = rawData?.config || {};
  const brand = (isEn() ? cfg.brand?.en : cfg.brand?.zh) || {};
  const set = (sel, txt) => { const el = document.querySelector(sel); if (el && txt != null) el.textContent = txt; };
  set('#brand-name', brand.name);
  set('#brand-sub', brand.subtitle);
  set('.skip-link', tr('跳至正文', 'Skip to content'));
  set('#menu-toggle', tr('导航', 'Menu'));
  const navLabels = {contents: tr('知识地图', 'Map'), algorithms: tr('算法与选法', 'Methods'), lab: tr('在线实验', 'Lab')};
  document.querySelectorAll('#primary-nav a[data-nav]').forEach(a => { if (navLabels[a.dataset.nav]) a.textContent = navLabels[a.dataset.nav]; });
  const s = document.querySelector('#site-search');
  if (s) s.placeholder = tr('搜索算法、原理、公式…', 'Search algorithms, theory, math…');
  const gh = document.querySelector('#github');
  if (gh && cfg.repository) gh.href = `https://github.com/${cfg.repository}`;
  const lb = document.querySelector('#lang');
  if (lb) { lb.textContent = isEn() ? '中文' : 'EN'; lb.title = isEn() ? '切换到中文' : 'Switch to English'; lb.setAttribute('lang', isEn() ? 'zh-CN' : 'en'); }
  set('#footer-brand', brand.footer);
  const fl = document.querySelector('#footer-links');
  if (fl && cfg.repository) fl.innerHTML = `<a href="https://github.com/${e(cfg.repository)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`;
}

function searchHTML(params) {
  const q = params.get('q') || '';
  const algs = data.algorithms.filter(a => searchMatch(a, q));
  const arts = data.articles.filter(a => searchMatch({title: a.title, text: a.text}, q));
  return `<header class="chapter-head"><h1>${e(tr('搜索', 'Search'))}</h1></header>
    <form class="filters" data-filter="/search"><label>${e(tr('关键词', 'Query'))}<input type="search" name="q" value="${e(q)}" autofocus></label><button class="button primary" type="submit">${e(tr('搜索', 'Search'))}</button></form>
    <h2>${e(tr('算法', 'Algorithms'))} (${algs.length})</h2><div class="card-grid">${algs.map(a => `<a class="card-link" href="#/algorithm/${e(a.id)}"><h3>${e(a.title)}</h3><p>${e(a.intuition)}</p></a>`).join('')}</div>
    <h2>${e(tr('理论章', 'Chapters'))} (${arts.length})</h2><div class="card-grid">${arts.map(a => `<a class="card-link" href="#/read/${e(a.id)}"><h3>${e(a.title)}</h3><p>${e(a.summary)}</p></a>`).join('')}</div>`;
}

function render() {
  if (!rawData) return;
  data = localizedData(rawData);
  book = bookModel(data);
  applyChrome();
  const {path, params} = parseRoute(location.hash);
  let view = null;
  if (path === '/' || path === '') view = {html: homeHTML(book, data), home: true, nav: ''};
  else if (path === '/contents') view = {html: contentsHTML(book, data), current: 'contents', wide: true, nav: 'contents', title: tr('知识地图', 'Knowledge Map')};
  else if (path.startsWith('/part/')) view = {html: contentsHTML(book, data), current: book.part(path.split('/')[2]), wide: true, nav: 'contents', title: tr('知识地图', 'Knowledge Map')};
  else if (path === '/algorithms') view = {html: algorithmsIndexHTML(book, data), noToc: true, nav: 'algorithms', title: tr('算法与选法', 'Methods')};
  else if (path.startsWith('/algorithm/')) { const v = algorithmPageHTML(book, data, path.split('/')[2]); if (v) view = {...v, current: v.chapter, nav: 'contents'}; }
  else if (path.startsWith('/read/')) { const v = articlePageHTML(book, data, path.split('/')[2]); if (v) view = {...v, current: v.chapter, nav: 'contents'}; }
  else if (path === '/lab') view = {html: labPageHTML(params), noToc: true, nav: 'lab', title: tr('在线实验', 'Lab')};
  else if (path === '/search') view = {html: searchHTML(params), noToc: true, nav: '', title: tr('搜索', 'Search')};
  if (!view) view = {html: `<h1>404</h1><a class="button primary" href="#/">${e(tr('返回首页', 'Home'))}</a>`, noToc: true, nav: '', title: '404'};

  main.innerHTML = view.home ? view.html : frame(book, view.current, view.html, view);
  const brand = (isEn() ? rawData.config?.brand?.en : rawData.config?.brand?.zh) || {};
  document.title = view.title ? `${view.title} · ${brand.name}` : brand.name;
  document.querySelectorAll('#primary-nav a[data-nav]').forEach(a => {
    if (a.dataset.nav === view.nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });

  main.querySelector('[data-book-toc]')?.addEventListener('click', ev => {
    const open = main.querySelector('.book-layout')?.classList.toggle('toc-open');
    ev.currentTarget.setAttribute('aria-expanded', String(open));
  });
  main.querySelectorAll('form[data-filter]').forEach(f => f.addEventListener('submit', ev => {
    ev.preventDefault(); location.hash = routeURL(f.dataset.filter, Object.fromEntries([...new FormData(f)].filter(([, v]) => v !== '')));
  }));
  main.querySelectorAll('[data-copy-pseudo]').forEach(btn => btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(btn.closest('.pseudocode-card')?.querySelector('code')?.textContent || ''); btn.textContent = tr('已复制', 'Copied'); setTimeout(() => { btn.textContent = tr('复制', 'Copy'); }, 1200); } catch {}
  }));
  main.querySelectorAll('[data-stepper]').forEach(box => {
    const items = [...box.querySelectorAll('[data-step-item]')], st = box.querySelector('[data-step-status]');
    let idx = -1;
    const paint = () => {
      items.forEach((li, i) => { li.classList.toggle('stepper-active', idx >= 0 && i === idx); li.classList.toggle('stepper-pending', idx >= 0 && i > idx); });
      if (st) st.textContent = idx < 0 ? (isEn() ? `${items.length} steps` : `共 ${items.length} 步`) : (isEn() ? `Step ${idx + 1} / ${items.length}` : `第 ${idx + 1} / ${items.length} 步`);
    };
    box.querySelector('[data-step-prev]')?.addEventListener('click', () => { idx = idx <= 0 ? 0 : idx - 1; paint(); });
    box.querySelector('[data-step-next]')?.addEventListener('click', () => { idx = idx < 0 ? 0 : Math.min(items.length - 1, idx + 1); paint(); });
    box.querySelector('[data-step-all]')?.addEventListener('click', () => { idx = -1; paint(); });
  });
  bindLab(main);
  const sec = params.get('section');
  if (sec) document.getElementById(sec)?.scrollIntoView?.({behavior: 'smooth'}); else window.scrollTo?.(0, 0);
}

if (typeof document !== 'undefined' && main) {
  document.querySelector('#menu-toggle')?.addEventListener('click', ev => {
    const open = document.querySelector('#primary-nav').classList.toggle('is-open');
    ev.currentTarget.setAttribute('aria-expanded', String(open));
  });
  document.querySelector('#primary-nav')?.addEventListener('click', ev => { if (ev.target.closest('a')) document.querySelector('#primary-nav')?.classList.remove('is-open'); });
  document.querySelector('#site-search')?.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); location.hash = routeURL('/search', {q: ev.currentTarget.value.trim()}); } });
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
