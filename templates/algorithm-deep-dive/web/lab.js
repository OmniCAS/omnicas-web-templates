// Zero-backend BigInt interactive browser lab for Algorithm Deep-Dive.
import {escapeHTML as e} from './lib.js';
import {isEn, tr} from './i18n.js';

function extendedGCD(a, b) {
  let oldR = a, r = b, oldS = 1n, s = 0n, oldT = 0n, t = 1n;
  const trace = [];
  while (r !== 0n) {
    const q = oldR / r, nextR = oldR - q * r;
    trace.push(`${oldR} = ${q} × ${r} + ${nextR}`);
    [oldR, r] = [r, nextR];
    [oldS, s] = [s, oldS - q * s];
    [oldT, t] = [t, oldT - q * t];
  }
  return {g: oldR, x: oldS, y: oldT, trace};
}

function modExp(base, exp, mod) {
  let res = 1n % mod, b = ((base % mod) + mod) % mod, k = exp;
  const trace = [];
  let i = 0;
  while (k > 0n) {
    const bit = k & 1n;
    if (bit === 1n) res = (res * b) % mod;
    trace.push(`bit 2^${i++} (${bit}): res = ${res}, next base = ${(b * b) % mod}`);
    b = (b * b) % mod;
    k >>= 1n;
  }
  return {res, trace};
}

export function labPageHTML(params) {
  const mode = params.get('preset') === 'modexp' ? 'modexp' : 'gcd';
  return `<header class="chapter-head">
      <div class="crumbs"><a href="#/">${e(tr('首页', 'Home'))}</a> › ${e(tr('在线实验', 'Lab'))}</div>
      <h1>${e(tr('浏览器交互实验台（BigInt）', 'Interactive Browser Lab (BigInt)'))}</h1>
      <p class="chapter-lead">${e(tr('输入任意精度整数，直接在浏览器运行并核对每一步推导过程。', 'Enter arbitrary-precision integers to run locally and inspect every intermediate step.'))}</p>
    </header>
    <div class="lab-grid">
      <section class="lab-panel">
        <form id="demo-lab-form">
          <label>${e(tr('选择算法', 'Algorithm'))}
            <select id="lab-mode" name="mode">
              <option value="gcd"${mode === 'gcd' ? ' selected' : ''}>${e(tr('扩展欧几里得算法 · GCD & Bézout', 'Extended Euclidean GCD & Bézout'))}</option>
              <option value="modexp"${mode === 'modexp' ? ' selected' : ''}>${e(tr('反复平方模幂 · a^e mod m', 'Square-and-Multiply · a^e mod m'))}</option>
            </select>
          </label>
          <div id="lab-fields-gcd"${mode === 'gcd' ? '' : ' hidden'}>
            <label>a<input name="a" type="text" value="252" inputmode="numeric"></label>
            <label>b<input name="b" type="text" value="105" inputmode="numeric"></label>
          </div>
          <div id="lab-fields-modexp"${mode === 'modexp' ? '' : ' hidden'}>
            <label>${e(tr('底数 a', 'Base a'))}<input name="base" type="text" value="3" inputmode="numeric"></label>
            <label>${e(tr('指数 e', 'Exponent e'))}<input name="exp" type="text" value="13" inputmode="numeric"></label>
            <label>${e(tr('模数 m', 'Modulus m'))}<input name="mod" type="text" value="17" inputmode="numeric"></label>
          </div>
          <div class="actions"><button class="button primary" type="submit">${e(tr('运行计算 →', 'Run →'))}</button></div>
        </form>
      </section>
      <section class="lab-panel">
        <h3>${e(tr('精确结果与步骤追踪', 'Exact Result & Trace'))}</h3>
        <div id="demo-lab-output" class="lab-output-box" role="status" aria-live="polite"></div>
      </section>
    </div>`;
}

export function bindLab(root) {
  const form = root.querySelector('#demo-lab-form');
  if (!form) return;
  const modeSel = form.querySelector('#lab-mode');
  const gcdBox = form.querySelector('#lab-fields-gcd');
  const modBox = form.querySelector('#lab-fields-modexp');
  const out = root.querySelector('#demo-lab-output');

  const sync = () => { const g = modeSel.value === 'gcd'; gcdBox.hidden = !g; modBox.hidden = g; };
  const run = () => {
    try {
      const fd = new FormData(form);
      if (modeSel.value === 'gcd') {
        const a = BigInt(String(fd.get('a')).trim()), b = BigInt(String(fd.get('b')).trim());
        if (a < 0n || b < 0n || (a === 0n && b === 0n)) throw new Error(tr('请输入非负整数且不全为 0。', 'Enter non-negative integers not both zero.'));
        const {g, x, y, trace} = extendedGCD(a, b);
        out.innerHTML = `<p><strong>gcd(${e(a)}, ${e(b)}) = ${e(g)}</strong></p><p>(${e(x)})×${e(a)} + (${e(y)})×${e(b)} = ${e(g)} ${a * x + b * y === g ? '✓' : '✗'}</p><p class="quiet">${e(isEn() ? `${trace.length} steps` : `共 ${trace.length} 步`)}</p><pre><code>${e(trace.join('\n'))}</code></pre>`;
      } else {
        const base = BigInt(String(fd.get('base')).trim()), exp = BigInt(String(fd.get('exp')).trim()), mod = BigInt(String(fd.get('mod')).trim());
        if (exp < 0n || mod < 1n) throw new Error(tr('要求 e ≥ 0 且 m ≥ 1。', 'Require e ≥ 0 and m ≥ 1.'));
        const {res, trace} = modExp(base, exp, mod);
        out.innerHTML = `<p><strong>${e(base)}^${e(exp)} mod ${e(mod)} = ${e(res)}</strong></p><p class="quiet">${e(isEn() ? `${trace.length} bit rounds` : `共 ${trace.length} 轮`)}</p><pre><code>${e(trace.join('\n'))}</code></pre>`;
      }
    } catch (err) { out.innerHTML = `<p>${e(err.message)}</p>`; }
  };
  modeSel.addEventListener('change', () => { sync(); run(); });
  form.addEventListener('submit', ev => { ev.preventDefault(); run(); });
  sync(); run();
}
