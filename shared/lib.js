// Shared pure utilities: HTML escaping, hash routing, search matching, math typesetting, GitHub links.
export const escapeHTML = value =>
  String(value ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

export function routeURL(route = '/', params = {}) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== '' && v !== null && v !== undefined) q.set(k, String(v));
  }
  return `#${route.startsWith('/') ? route : `/${route}`}${q.size ? `?${q}` : ''}`;
}

export function parseRoute(hash) {
  const raw = (hash || '#/').replace(/^#/, '');
  const i = raw.indexOf('?');
  return {path: i < 0 ? raw : raw.slice(0, i), params: new URLSearchParams(i < 0 ? '' : raw.slice(i + 1))};
}

export function searchMatch(item, q) {
  if (!q || !q.trim()) return true;
  const hay = JSON.stringify(item).toLowerCase();
  return q.trim().toLowerCase().split(/\s+/).every(word => hay.includes(word));
}

const wrap = part =>
  /^[\p{L}\p{N}.|]+$/u.test(part) || /^√(?:\([^()]*\)|[\p{L}\p{N}]+)$/u.test(part) ? part : `(${part})`;

const MACROS = [
  [/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (_, body) => '{ ' + body.replace(/\\\\/g, '; ').replace(/&/g, ' ').trim() + ' }'],
  [/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (_, top, bottom) => `${wrap(top)}/${wrap(bottom)}`],
  [/\\(?:quad|qquad)\b/g, '  '],
  [/\\(?:left|right|big|Big|bigg|Bigg)(?![A-Za-z])/g, ''],
  [/\\bmod(?![A-Za-z])/g, ' mod '],
  [/\\lfloor/g, '⌊'], [/\\rfloor/g, '⌋'],
  [/\\lceil/g, '⌈'], [/\\rceil/g, '⌉'],
  [/\\oplus/g, '⊕'], [/\\otimes/g, '⊗'],
  [/\\implies/g, '⇒'], [/\\Rightarrow/g, '⇒'], [/\\leftarrow/g, '←'], [/\\to(?![A-Za-z])/g, '→'],
  [/\\forall(?![A-Za-z])/g, '∀'], [/\\exists(?![A-Za-z])/g, '∃'],
  [/\\land(?![A-Za-z])/g, '∧'], [/\\lor(?![A-Za-z])/g, '∨'],
  [/\\alpha(?![A-Za-z])/g, 'α'], [/\\beta(?![A-Za-z])/g, 'β'], [/\\gamma(?![A-Za-z])/g, 'γ'],
  [/\\delta(?![A-Za-z])/g, 'δ'], [/\\epsilon(?![A-Za-z])/g, 'ε'], [/\\lambda(?![A-Za-z])/g, 'λ'],
  [/\\mu(?![A-Za-z])/g, 'μ'], [/\\pi(?![A-Za-z])/g, 'π'], [/\\rho(?![A-Za-z])/g, 'ρ'],
  [/\\sigma(?![A-Za-z])/g, 'σ'], [/\\phi(?![A-Za-z])/g, 'φ'], [/\\omega(?![A-Za-z])/g, 'ω'],
  [/\\operatorname\s*\{([^{}]*)\}/g, '$1'],
  [/\\(?:mathrm|text)\s*\{([^{}]*)\}/g, '$1'],
  [/\\mathbb\s*\{?Z\}?/g, 'ℤ'], [/\\mathbb\s*\{?Q\}?/g, 'ℚ'], [/\\mathbb\s*\{?R\}?/g, 'ℝ'],
  [/\\mathbb\s*\{?C\}?/g, 'ℂ'], [/\\mathbb\s*\{?F\}?/g, '𝔽'], [/\\mathbb\s*\{?N\}?/g, 'ℕ'],
  [/\s*\\pmod\s*\{([^{}]*)\}/g, ' (mod $1)'],
  [/\s*\\pmod\s+(\S+)/g, ' (mod $1)'],
  [/\\sqrt\s*\{([^{}]{2,})\}/g, '√($1)'],
  [/\\sqrt\s*\{([^{}])\}/g, '√$1'],
  [/\\sqrt\s*(\S)/g, '√$1'],
  [/\\sum/g, '∑'], [/\\prod/g, '∏'],
  [/\\(gcd|lcm|ln|log|exp|deg|ord|mod|min|max)(?![A-Za-z])/g, '$1'],
  [/\\sim(?![A-Za-z])/g, '∼'], [/\\mid(?![A-Za-z])/g, '∣'], [/\\nmid(?![A-Za-z])/g, '∤'],
  [/\\le(?:q)?(?![A-Za-z])/g, '≤'], [/\\ge(?:q)?(?![A-Za-z])/g, '≥'], [/\\ne(?:q)?(?![A-Za-z])/g, '≠'],
  [/\\cdot(?![A-Za-z])/g, '·'], [/\\times(?![A-Za-z])/g, '×'], [/\\in(?![A-Za-z])/g, '∈'], [/\\infty/g, '∞'],
  [/\\equiv(?![A-Za-z])/g, '≡'], [/\\approx(?![A-Za-z])/g, '≈'], [/\\ll(?![A-Za-z])/g, '≪'], [/\\gg(?![A-Za-z])/g, '≫'],
  [/\\[,;! ]/g, ' '], [/\\\{/g, '{'], [/\\\}/g, '}'],
];

const MATH_NAMES = new Set([
  'ln', 'log', 'exp', 'mod', 'gcd', 'lcm', 'deg', 'ord', 'sin', 'cos', 'tan',
  'det', 'max', 'min', 'lim', 'sup', 'inf', 'poly', 'rank', 'pmod', 'and', 'or',
  'if', 'for', 'even', 'odd', 'steps', 'res', 'base', 'fastPow', 'bit', 'bits',
]);

export function mathHTML(source) {
  let s = String(source ?? '').trim();
  for (let round = 0, prev; round < 4 && prev !== s; round++) {
    prev = s;
    for (const [pat, rep] of MACROS) s = s.replace(pat, rep);
  }
  s = escapeHTML(s);
  for (let prev; prev !== s; ) {
    prev = s;
    s = s.replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>').replace(/_\{([^{}]*)\}/g, '<sub>$1</sub>');
  }
  s = s.replace(/\^([A-Za-z0-9α-ωΑ-Ω∞×*+−′])/g, '<sup>$1</sup>').replace(/_([A-Za-z0-9α-ωΑ-Ω])/g, '<sub>$1</sub>');
  return s
    .split(/(<[^>]+>)/)
    .map(part =>
      part.startsWith('<')
        ? part
        : part.replace(/(?<![A-Za-z&#])[A-Za-z]+(?![A-Za-z;])/g, run =>
            run.length === 1 || (/^[a-z]{2,4}$/.test(run) && !MATH_NAMES.has(run))
              ? [...run].map(c => `<i>${c}</i>`).join('')
              : run
          )
    )
    .join('');
}

export function inlineHTML(source) {
  return String(source ?? '')
    .split(/(\$\$[^$]+\$\$|\$[^$]+\$|`[^`]+`|\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/)
    .map(part => {
      if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4)
        return `<span class="math-display">${mathHTML(part.slice(2, -2))}</span>`;
      if (part.startsWith('$') && part.endsWith('$') && part.length > 2)
        return `<span class="math">${mathHTML(part.slice(1, -1))}</span>`;
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2)
        return `<code>${escapeHTML(part.slice(1, -1))}</code>`;
      const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (link && /^(?:#\/|https?:\/\/)/.test(link[2])) {
        const ext = link[2].startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '';
        return `<a href="${escapeHTML(link[2])}"${ext}>${inlineHTML(link[1])}</a>`;
      }
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4)
        return `<strong>${inlineHTML(part.slice(2, -2))}</strong>`;
      return escapeHTML(part);
    })
    .join('');
}

export function githubBlobURL(repo, ref, relPath, line) {
  const cleanRepo = String(repo || '').replace(/^https?:\/\/github\.com\//, '').replace(/\/$/, '');
  const cleanPath = String(relPath || '').replace(/^\/+/, '');
  return `https://github.com/${cleanRepo}/blob/${ref || 'main'}/${cleanPath}${line ? `#L${line}` : ''}`;
}
