// Book model, home, contents, standalone algorithm pages (with concrete diagrams & optional Lean card), articles.
import {escapeHTML as e, inlineHTML, mathHTML, routeURL, githubBlobURL} from './lib.js';
import {isEn, tr} from './i18n.js';
import {algorithmDiagramHTML} from './diagrams.js';

const ORDINALS = ['一', '二', '三', '四', '五', '六'];
const ROMANS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

export function bookModel(data) {
  const en = isEn();
  const parts = [], chapters = [];
  let num = 0;
  data.book.parts.forEach((src, idx) => {
    const part = {
      id: src.id, title: src.title, intro: src.intro, href: `#/part/${src.id}`,
      label: en ? `Part ${ROMANS[idx] ?? idx + 1}` : `第${ORDINALS[idx] ?? idx + 1}部分`,
      chapters: [],
    };
    for (const item of src.chapters) {
      const n = String(++num);
      const ch = {
        kind: item.kind, ref: item.ref, title: item.title, part, number: n,
        label: en ? `Chapter ${n}` : `第 ${n} 章`,
        href: item.kind === 'algorithm' ? `#/algorithm/${item.ref}` : `#/read/${item.ref}`,
      };
      part.chapters.push(ch);
      chapters.push(ch);
    }
    parts.push(part);
  });
  return {
    parts, chapters,
    chapter: (k, r) => chapters.find(c => c.kind === k && c.ref === r) ?? null,
    part: id => parts.find(p => p.id === id) ?? null,
  };
}

export function renumberLinks(model, html) {
  return html.replace(/(<a\b[^>]*\bhref="(#\/[^"]*)"[^>]*>)(第 ?\d+ ?章|Chapter \d+)(<\/a>)/g, (w, open, href, _t, close) => {
    const ch = model.chapters.find(c => c.href === href.split('?')[0]);
    return ch ? `${open}${ch.label}${close}` : w;
  });
}

const numbered = ch => `<span class="book-num">${e(ch.number)}</span><span>${e(ch.title)}</span>`;

export function frame(model, current, body, {aside = '', wide = false, noToc = false} = {}) {
  if (noToc) return `<div class="page book-layout wide no-toc"><div class="book-main"><div class="book-body">${body}</div></div></div>`;
  const toc = `<nav class="book-toc" aria-label="${e(tr('知识地图', 'Knowledge Map'))}">
    <a class="book-toc-intro${current === 'contents' ? ' current' : ''}" href="#/contents">${e(tr('知识地图', 'Knowledge Map'))}</a>
    ${model.parts.map(p => `<details class="book-part" open>
      <summary><a href="${e(p.href)}">${e(`${p.label} ${p.title}`)}</a></summary>
      <ol>${p.chapters.map(ch => `<li><a href="${e(ch.href)}"${ch === current ? ' class="current" aria-current="page"' : ''}>${numbered(ch)}</a></li>`).join('')}</ol>
    </details>`).join('')}
  </nav>`;
  return `<div class="page book-layout${wide || !aside ? ' wide' : ''}">
    <aside class="book-left">${toc}</aside>
    <div class="book-main"><button type="button" class="book-toc-button" data-book-toc aria-expanded="false">☰ ${e(tr('知识地图', 'Knowledge Map'))}</button><div class="book-body">${body}</div></div>
    ${aside && !wide ? `<aside class="book-right">${aside}</aside>` : ''}
  </div>`;
}

function pagerHTML(model, ch) {
  const i = model.chapters.indexOf(ch), prev = model.chapters[i - 1], next = model.chapters[i + 1];
  const side = (item, cls, w) => item ? `<a class="${cls}" href="${e(item.href)}"><small>${e(w)} · ${e(item.label)}</small><span>${e(item.title)}</span></a>` : '';
  return `<nav class="book-pager">${side(prev, 'prev', tr('上一章', 'Previous'))}${side(next, 'next', tr('下一章', 'Next'))}</nav>`;
}

function optionalLeanCard(formalization, targetKey) {
  const items = (formalization?.items || []).filter(i => (i.linkedTargets || []).includes(targetKey));
  if (!items.length) return '';
  return `<section class="lean-inline-box" id="lean-card">
    <h2>${e(tr('可选 · Lean 4 形式化对应', 'Optional · In Lean 4'))}</h2>
    ${items.map(it => {
      const title = isEn() ? it.titleEn : it.titleZh;
      const summary = isEn() ? it.summaryEn : it.summaryZh;
      const decls = (it.lean || []).map(d => {
        const gh = githubBlobURL(formalization.repository, formalization.ref, `${formalization.leanDir}/${d.file}`, d.line);
        return `<p class="quiet"><code>${e(d.name)}</code> · <a href="${e(gh)}" target="_blank" rel="noopener noreferrer">${e(d.file)}:${e(d.line)} ↗</a></p><pre><code>${e(d.statement)}</code></pre>`;
      }).join('');
      return `<div><strong>${e(title)}</strong><p class="quiet">${e(summary)}</p>${decls}</div>`;
    }).join('')}
  </section>`;
}

export function homeHTML(model, data) {
  const h = data.home;
  const block = txt => String(txt || '').split(/\n\n+/).map(p => (p.startsWith('$$') ? inlineHTML(p) : `<p>${inlineHTML(p)}</p>`)).join('');
  return `<div class="page home">
    <section>
      <p class="home-kicker">${e(h.kicker)}</p>
      <h1>${e(h.title)}</h1>
      <div class="home-statement">${block(h.statement)}</div>
      <p>${inlineHTML(h.about)}</p>
      <div class="actions">${h.actions.map(a => `<a class="button${a.primary ? ' primary' : ''}" href="${e(a.href)}">${e(a.label)}</a>`).join('')}</div>
    </section>
    <section class="home-standing">
      <h2>${e(h.standingTitle)}</h2>
      <dl class="home-facts">${h.standing.map(f => `<div><dt>${inlineHTML(f.figure)}</dt><dd>${inlineHTML(f.text)}</dd></div>`).join('')}</dl>
    </section>
    <section>
      <h2 class="home-title">${e(h.doorsTitle)}</h2>
      <div class="home-doors">${h.doors.map(d => `<a class="home-door" href="${e(d.href)}"><span class="home-door-label">${e(d.label)}</span><strong>${e(d.title)}</strong><span class="home-door-text">${e(d.text)}</span></a>`).join('')}</div>
    </section>
  </div>`;
}

export function contentsHTML(model, data) {
  return `<header class="chapter-head"><h1>${e(tr('知识地图', 'Knowledge Map'))}</h1><p class="chapter-lead">${e(tr('按学习顺序组织的问题定义、复杂度权衡与逐算法独立精讲。', 'Structured progression from problem formulation and complexity bounds to standalone algorithm pages.'))}</p></header>
    ${model.parts.map(p => `<section>
      <h2>${e(`${p.label} ${p.title}`)}</h2>
      <p class="quiet">${e(p.intro)}</p>
      <div class="card-grid">${p.chapters.map(ch => {
        const desc = ch.kind === 'algorithm'
          ? data.algorithms.find(a => a.id === ch.ref)?.intuition || ''
          : data.articles.find(a => a.id === ch.ref)?.summary || '';
        return `<a class="card-link" href="${e(ch.href)}"><span class="quiet">${e(ch.label)}</span><h3>${e(ch.title)}</h3><p>${inlineHTML(desc)}</p></a>`;
      }).join('')}</div>
    </section>`).join('')}`;
}

export function algorithmsIndexHTML(model, data) {
  return `<header class="chapter-head">
      <div class="crumbs"><a href="#/">${e(tr('首页', 'Home'))}</a> › ${e(tr('算法与选法', 'Methods'))}</div>
      <h1>${e(tr('算法独立页与选法索引', 'Algorithms & Selection'))}</h1>
      <p class="chapter-lead">${e(tr('每个算法配有具体数学示意图、推导、伪代码、手算步进与 GitHub 源码直链。', 'Each algorithm has a dedicated page with concrete mathematical diagrams, pseudocode, interactive stepper, and direct GitHub link.'))}</p>
    </header>
    <div class="card-grid">${data.algorithms.map(a => {
      const ch = model.chapter('algorithm', a.id);
      return `<a class="card-link" href="#/algorithm/${e(a.id)}"><div class="badges"><span class="badge">${e(a.kind)}</span><span class="badge status-certified">${e(a.maturity)}</span></div><h3>${e(a.title)}</h3><p>${inlineHTML(a.intuition)}</p><p class="quiet">${e(ch?.label || '')} · ${e(tr('阅读 →', 'Read →'))}</p></a>`;
    }).join('')}</div>`;
}

export function algorithmPageHTML(model, data, id) {
  const alg = data.algorithms.find(a => a.id === id), ch = model.chapter('algorithm', id);
  if (!alg || !ch) return null;
  const sections = [];
  const sec = (k, t, b) => { sections.push([k, t]); return `<section class="ch-section" id="${e(k)}"><h2>${e(t)}</h2>${b}</section>`; };
  const ghUrl = githubBlobURL(data.config.repository, data.formalization?.ref || 'main', alg.githubPath || '');
  const diagram = algorithmDiagramHTML(id);
  const leanCard = optionalLeanCard(data.formalization, `algorithm:${id}`);
  if (leanCard) sections.push(['lean-card', tr('Lean 4 对应', 'In Lean 4')]);
  const stepLen = alg.example?.walkthrough?.length || 0;

  const html = `<header class="chapter-head">
      <div class="crumbs"><a href="#/contents">${e(tr('知识地图', 'Knowledge Map'))}</a> › ${e(ch.part.title)}</div>
      <h1><span class="book-num">${e(ch.number)}</span>${e(alg.title)}</h1>
      <div class="badges"><span class="badge">${e(alg.kind)}</span><span class="badge status-certified">${e(alg.maturity)}</span></div>
      <p class="chapter-lead">${inlineHTML(alg.intuition)}</p>
      <div class="actions">
        <a class="button primary" href="${e(routeURL('/lab', {preset: alg.labPreset}))}">${e(tr('在实验台试算 →', 'Try in Lab →'))}</a>
        <a class="button secondary" href="${e(ghUrl)}" target="_blank" rel="noopener noreferrer">${e(tr('GitHub 源码 ↗', 'Source on GitHub ↗'))}</a>
      </div>
    </header>`
    + (diagram ? sec('diagram', tr('数学几何 / 数值直观图', 'Visual Intuition'), diagram) : '')
    + sec('math', tr('核心数学推导', 'Core Mathematics'), alg.math.map(m => `<div class="card"><h3>${e(m.label)}</h3><div class="math-display">${mathHTML(m.formula)}</div><p>${inlineHTML(m.explanation)}</p></div>`).join(''))
    + sec('pseudocode', tr('伪代码', 'Pseudocode'), `<div class="pseudocode-card"><div class="pseudocode-head"><span>${e(tr('伪代码', 'Pseudocode'))}</span><button type="button" class="text-button" data-copy-pseudo>${e(tr('复制', 'Copy'))}</button></div><pre><code>${e(alg.pseudocode)}</code></pre></div>`)
    + sec('steps', tr('执行步骤', 'Steps'), `<ol>${alg.steps.map(s => `<li><strong>${e(s.title)}</strong>${e(tr('：', ': '))}${inlineHTML(s.body)}</li>`).join('')}</ol>`)
    + sec('example', tr('步进手算演示', 'Worked Example'), `<div class="ch-example" data-stepper><p><strong>${inlineHTML(alg.example.input)}</strong></p><div class="stepper-bar"><button type="button" class="button secondary" data-step-prev>← ${e(tr('上一步', 'Prev'))}</button><button type="button" class="button secondary" data-step-next>${e(tr('下一步', 'Next'))} →</button><button type="button" class="text-button" data-step-all>${e(tr('全部显示', 'Show all'))}</button><span class="stepper-status" data-step-status>${e(isEn() ? `${stepLen} steps` : `共 ${stepLen} 步`)}</span></div><ol class="stepper-list">${alg.example.walkthrough.map((l, i) => `<li data-step-item="${i}">${inlineHTML(l)}</li>`).join('')}</ol><p><strong>${e(tr('结果：', 'Result: '))}</strong>${inlineHTML(alg.example.result)}</p><p class="quiet"><strong>${e(tr('核对：', 'Check: '))}</strong>${inlineHTML(alg.example.verification)}</p></div>`)
    + sec('io', tr('输入、输出与适用条件', 'Input, Output & Conditions'), `<dl class="ch-facts"><dt>${e(tr('输入', 'Input'))}</dt><dd>${inlineHTML(alg.input)}</dd><dt>${e(tr('输出', 'Output'))}</dt><dd>${inlineHTML(alg.output)}</dd><dt>${e(tr('适用条件', 'Conditions'))}</dt><dd>${inlineHTML(alg.conditions)}</dd></dl>`)
    + sec('pitfalls', tr('工程与数学坑点', 'Pitfalls'), `<ul>${alg.pitfalls.map(p => `<li>${inlineHTML(p)}</li>`).join('')}</ul>`)
    + leanCard
    + pagerHTML(model, ch);

  const aside = `<section><h4>${e(tr('本页导航', 'On this page'))}</h4><ul class="book-links">${sections.map(([k, t]) => `<li><a href="${e(routeURL(`/algorithm/${id}`, {section: k}))}">${e(t)}</a></li>`).join('')}</ul></section>`;
  return {html, aside, chapter: ch, title: `${ch.label} ${alg.title}`};
}

export function articlePageHTML(model, data, id) {
  const art = data.articles.find(a => a.id === id), ch = model.chapter('article', id);
  if (!art) return null;
  const body = renumberLinks(model, art.html.replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>/, ''));
  const aside = `<section><h4>${e(tr('本章目录', 'Contents'))}</h4><ul class="book-links">${(art.toc || []).filter(t => t.level === 2).map(t => `<li><a href="${e(routeURL(`/read/${id}`, {section: t.id}))}">${inlineHTML(t.title)}</a></li>`).join('')}</ul></section>`;
  return {
    html: `<header class="chapter-head"><div class="crumbs"><a href="#/contents">${e(tr('知识地图', 'Knowledge Map'))}</a> › ${e(ch?.part.title || '')}</div><h1><span class="book-num">${e(ch?.number || '')}</span>${e(ch?.title || art.title)}</h1></header><article class="prose">${body}</article>${ch ? pagerHTML(model, ch) : ''}`,
    aside, chapter: ch, title: ch ? `${ch.label} ${ch.title}` : art.title,
  };
}
