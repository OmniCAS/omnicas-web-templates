#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildSite} from './build.mjs';
import {mathHTML} from '../web/lib.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = await buildSite();
const errors = [];

const ids = arr => arr.map(x => x.id).sort();
if (JSON.stringify(ids(data.zh.articles)) !== JSON.stringify(ids(data.en.articles))) errors.push('ZH/EN article id mismatch');
if (JSON.stringify(ids(data.zh.algorithms)) !== JSON.stringify(ids(data.en.algorithms))) errors.push('ZH/EN algorithm id mismatch');

const rawTex = /\\(?:frac|sqrt|mathbb|operatorname|pmod|implies|Rightarrow|log|ln|gcd|le(?![A-Za-z])|ge(?![A-Za-z])|ne(?![A-Za-z])|cdot|times|equiv|approx)/;
for (const lang of ['zh', 'en']) {
  for (const a of data[lang].articles) {
    const clean = a.html.replace(/<pre>[\s\S]*?<\/pre>/g, '').replace(/<code>[\s\S]*?<\/code>/g, '');
    const hit = clean.match(rawTex);
    if (hit) errors.push(`${lang}/article/${a.id}: unexpanded TeX ${hit[0]}`);
  }
  for (const alg of data[lang].algorithms) {
    for (const m of alg.math) {
      const hit = mathHTML(m.formula).match(rawTex);
      if (hit) errors.push(`${lang}/algorithm/${alg.id}: unexpanded TeX ${hit[0]}`);
    }
  }
}
const rawDist = await fs.readFile(path.join(root, 'dist/data.json'), 'utf8');
if (/\/Users\/|\/home\/zhihong\//.test(rawDist)) errors.push('Private host path leaked into dist/data.json');

if (errors.length) { for (const e of errors) console.error(`[check error] ${e}`); process.exit(1); }
console.log(`algorithm-deep-dive checks passed: ${data.zh.articles.length} articles, ${data.zh.algorithms.length} algorithms.`);
