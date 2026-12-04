// Zero-dependency Markdown -> HTML renderer shared by OmniCAS templates.
import {escapeHTML, inlineHTML, mathHTML} from '../web/lib.js';

function slugify(text) {
  return 's-' + String(text)
    .toLowerCase()
    .replace(/[`$*]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '') || 'section';
}

export function renderMarkdown(source) {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const toc = [];
  const out = [];
  let i = 0;

  const isBlockStart = line =>
    /^(#{1,6}\s|```|\$\$|> |\s*[-*]\s|\s*\d+\.\s|\|.*\|)/.test(line);

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    const fence = line.match(/^```(\S*)(?:\s+(.*))?$/);
    if (fence) {
      const lang = fence[1], arg = (fence[2] || '').trim();
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) { buf.push(lines[i]); i++; }
      i++;
      if (lang === 'figure') {
        const figId = arg || buf.join('').trim();
        out.push(`<div class="figure" data-figure="${escapeHTML(figId)}"></div>`);
      } else {
        out.push(`<pre><code${lang ? ` class="lang-${escapeHTML(lang)}"` : ''}>${escapeHTML(buf.join('\n'))}</code></pre>`);
      }
      continue;
    }

    if (line.trim().startsWith('$$')) {
      if (line.trim().endsWith('$$') && line.trim().length > 4) {
        out.push(`<div class="math-display">${mathHTML(line.trim().slice(2, -2))}</div>`);
        i++;
      } else {
        const buf = [line.trim().slice(2)];
        i++;
        while (i < lines.length && !lines[i].trim().endsWith('$$')) { buf.push(lines[i]); i++; }
        if (i < lines.length) buf.push(lines[i].trim().slice(0, -2));
        i++;
        out.push(`<div class="math-display">${mathHTML(buf.join('\n'))}</div>`);
      }
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const level = heading[1].length;
      const title = heading[2].trim();
      const id = slugify(title);
      toc.push({level, id, title});
      out.push(`<h${level} id="${escapeHTML(id)}">${inlineHTML(title)}</h${level}>`);
      i++;
      continue;
    }

    if (line.startsWith('> ')) {
      const buf = [];
      while (i < lines.length && lines[i].startsWith('> ')) { buf.push(lines[i].slice(2)); i++; }
      out.push(`<blockquote><p>${inlineHTML(buf.join(' '))}</p></blockquote>`);
      continue;
    }

    if (/^\|.*\|$/.test(line.trim()) && i + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())) {
      const splitRow = r => r.trim().slice(1, -1).split('|').map(c => c.trim());
      const headers = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && /^\|.*\|$/.test(lines[i].trim())) { rows.push(splitRow(lines[i])); i++; }
      out.push(`<table><thead><tr>${headers.map(h => `<th>${inlineHTML(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inlineHTML(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`);
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, '').trim());
        i++;
      }
      out.push(`<ul>${items.map(it => `<li>${inlineHTML(it)}</li>`).join('')}</ul>`);
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, '').trim());
        i++;
      }
      out.push(`<ol>${items.map(it => `<li>${inlineHTML(it)}</li>`).join('')}</ol>`);
      continue;
    }

    const buf = [lines[i].trim()];
    i++;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) { buf.push(lines[i].trim()); i++; }
    out.push(`<p>${inlineHTML(buf.join(' '))}</p>`);
  }

  const title = toc.find(t => t.level === 1)?.title || '';
  const summary = source.replace(/^#.*$/gm, '').replace(/```[\s\S]*?```/g, '').replace(/\s+/g, ' ').trim().slice(0, 140);
  return {title, summary, toc, html: out.join('\n'), text: source};
}
