// Concrete mathematical diagrams for Algorithm Deep-Dive (NO generic box-and-wire flowcharts!).
import {escapeHTML as e} from './lib.js';
import {tr} from './i18n.js';

/**
 * Geometric Euclidean tiling of a 252 × 105 rectangle into exact squares:
 *  - Two 105×105 squares (252 = 2×105 + 42)
 *  - Two  42×42  squares (105 = 2×42  + 21)
 *  - Two  21×21  squares ( 42 = 2×21  +  0) -> gcd(252, 105) = 21
 */
function euclidTilingSVG() {
  // Scale: 1 unit = 2px -> 252*2 = 504, 105*2 = 210
  const ox = 64, oy = 38;
  const cap = tr(
    '几何铺砖直观：252 × 105 矩形依次切出两个 105×105、两个 42×42，最后恰好被两个 21×21 正方形无余铺满，故 gcd(252, 105) = 21。',
    'Geometric tiling of 252 × 105: cut two 105×105 squares, then two 42×42 squares, leaving two exact 21×21 squares ⇒ gcd(252, 105) = 21.'
  );
  return `<figure class="math-fig">
    <svg viewBox="0 0 640 286" role="img" aria-label="${e(cap)}">
      <!-- Outer dimension label 252 -->
      <line x1="${ox}" y1="22" x2="${ox + 504}" y2="22" class="dim-line"/>
      <text x="${ox + 252}" y="16" text-anchor="middle" class="dim-txt">a = 252 (= 2×105 + 42)</text>
      <!-- Left dimension label 105 -->
      <text x="26" y="${oy + 105}" text-anchor="middle" transform="rotate(-90 26 ${oy + 105})" class="dim-txt">b = 105</text>

      <!-- Two 105x105 squares (210x210 each) -->
      <rect x="${ox}" y="${oy}" width="210" height="210" class="tile-1"/>
      <text x="${ox + 105}" y="${oy + 108}" text-anchor="middle" class="tile-lbl">105 × 105</text>

      <rect x="${ox + 210}" y="${oy}" width="210" height="210" class="tile-1"/>
      <text x="${ox + 315}" y="${oy + 108}" text-anchor="middle" class="tile-lbl">105 × 105</text>

      <!-- Two 42x42 squares (84x84 each) -->
      <rect x="${ox + 420}" y="${oy}" width="84" height="84" class="tile-2"/>
      <text x="${ox + 462}" y="${oy + 46}" text-anchor="middle" class="tile-sub">42×42</text>

      <rect x="${ox + 420}" y="${oy + 84}" width="84" height="84" class="tile-2"/>
      <text x="${ox + 462}" y="${oy + 130}" text-anchor="middle" class="tile-sub">42×42</text>

      <!-- Two 21x21 squares (42x42 each) -->
      <rect x="${ox + 420}" y="${oy + 168}" width="42" height="42" class="tile-3"/>
      <text x="${ox + 441}" y="${oy + 193}" text-anchor="middle" class="tile-gcd">21</text>

      <rect x="${ox + 462}" y="${oy + 168}" width="42" height="42" class="tile-3"/>
      <text x="${ox + 483}" y="${oy + 193}" text-anchor="middle" class="tile-gcd">21</text>

      <!-- Bottom callout -->
      <text x="${ox + 462}" y="${oy + 232}" text-anchor="middle" class="tile-gcd">gcd = 21</text>
      <text x="${ox + 210}" y="${oy + 232}" text-anchor="middle" class="dim-txt">${e(tr('剩余边长逐级缩小：105 → 42 → 21 → 0', 'Remaining side shrinks: 105 → 42 → 21 → 0'))}</text>
    </svg>
    <figcaption>${e(cap)}</figcaption>
  </figure>`;
}

/**
 * Concrete binary bit-scan register diagram for 3^13 mod 17 (13 = 1101_2).
 */
function modexpBitScanSVG() {
  const cols = [
    {pow: '2⁰ = 1', bit: '1', sq: '3¹ ≡ 3', act: true, acc: '1 × 3 = 3'},
    {pow: '2¹ = 2', bit: '0', sq: '3² ≡ 9', act: false, acc: '3 (skip)'},
    {pow: '2² = 4', bit: '1', sq: '3⁴ ≡ 13', act: true, acc: '3×13 ≡ 5'},
    {pow: '2³ = 8', bit: '1', sq: '3⁸ ≡ 16', act: true, acc: '5×16 ≡ 12'},
  ];
  const x0 = 132, w = 118, gap = 8;
  const rows = [
    [tr('二进制权重', 'Bit weight'), 36],
    [tr('e=13 比特位', 'Bit of 13'), 80],
    [tr('连续平方 mod 17', 'Base^(2ⁱ) mod 17'), 128],
    [tr('累乘器 res', 'Accumulator res'), 176],
  ];
  const rowLabels = rows.map(([lbl, y]) => `<text x="120" y="${y + 22}" text-anchor="end" class="dim-txt">${e(lbl)}</text>`).join('');
  const cells = cols.map((c, i) => {
    const x = x0 + i * (w + gap);
    const cls = c.act ? 'bit-on' : 'bit-off';
    return `<g>
      <rect x="${x}" y="36" width="${w}" height="34" rx="5" class="cell-head"/>
      <text x="${x + w / 2}" y="57" text-anchor="middle" class="tile-sub">${e(c.pow)}</text>

      <rect x="${x}" y="80" width="${w}" height="36" rx="5" class="${cls}"/>
      <text x="${x + w / 2}" y="103" text-anchor="middle" class="${c.act ? 'tile-lbl' : 'tile-sub'}">bit = ${c.bit}</text>

      <rect x="${x}" y="128" width="${w}" height="36" rx="5" class="cell-mid"/>
      <text x="${x + w / 2}" y="150" text-anchor="middle" class="tile-sub">${e(c.sq)}</text>

      <rect x="${x}" y="176" width="${w}" height="36" rx="5" class="${i === 3 ? 'tile-3' : cls}"/>
      <text x="${x + w / 2}" y="198" text-anchor="middle" class="${i === 3 ? 'tile-gcd' : 'tile-sub'}">${e(c.acc)}</text>
    </g>`;
  }).join('');
  const cap = tr(
    '按位扫描 3¹³ mod 17（13 = 1101₂）：仅将 bit = 1 对应的平方项（3¹, 3⁴, 3⁸）乘入累乘器，4 轮即得结果 12。',
    'Bit-by-bit trace of 3¹³ mod 17 (13 = 1101₂): only bit=1 powers (3¹, 3⁴, 3⁸) multiply into res, reaching 12 in 4 rounds.'
  );
  return `<figure class="math-fig">
    <svg viewBox="0 0 644 234" role="img" aria-label="${e(cap)}">
      <text x="322" y="20" text-anchor="middle" class="tile-lbl">3¹³ mod 17  ·  13 = (1 1 0 1)₂ = 8 + 4 + 1</text>
      ${rowLabels}${cells}
    </svg>
    <figcaption>${e(cap)}</figcaption>
  </figure>`;
}

export function algorithmDiagramHTML(id) {
  if (id === 'euclid-gcd') return euclidTilingSVG();
  if (id === 'modexp') return modexpBitScanSVG();
  return '';
}
