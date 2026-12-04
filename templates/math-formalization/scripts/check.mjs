#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildSite} from './build.mjs';
import {inlineHTML} from '../web/lib.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = await buildSite();
const errors = [];

const ids = arr => arr.map(x => x.id).sort();
if (JSON.stringify(ids(data.zh.concepts)) !== JSON.stringify(ids(data.en.concepts))) errors.push('ZH/EN concept id mismatch');

const conceptIds = new Set(data.zh.concepts.map(c => c.id));
for (const c of data.zh.concepts) {
  for (const dep of c.dependsOn || []) {
    if (!conceptIds.has(dep)) errors.push(`concept/${c.id}: unknown dependency ${dep}`);
  }
}
for (const item of data.formalization.items) {
  for (const t of item.linkedTargets || []) {
    const [kind, id] = t.split(':');
    if (kind !== 'concept' || !conceptIds.has(id)) errors.push(`formalization/${item.id}: invalid target ${t}`);
  }
}

const rawTex = /\\(?:frac|sqrt|mathbb|operatorname|pmod|implies|Rightarrow|forall|exists|log|ln|gcd|le(?![A-Za-z])|ge(?![A-Za-z])|ne(?![A-Za-z])|cdot|times|equiv|approx)/;
for (const lang of ['zh', 'en']) {
  for (const c of data[lang].concepts) {
    for (const field of ['statement', 'intuition', 'example', 'role']) {
      const hit = inlineHTML(c[field]).match(rawTex);
      if (hit) errors.push(`${lang}/concept/${c.id}.${field}: unexpanded TeX ${hit[0]}`);
    }
  }
}
const rawDist = await fs.readFile(path.join(root, 'dist/data.json'), 'utf8');
if (/\/Users\/|\/home\/zhihong\//.test(rawDist)) errors.push('Private host path leaked into dist/data.json');

if (errors.length) {
  for (const e of errors) console.error(`[check error] ${e}`);
  process.exit(1);
}
console.log(`math-formalization checks passed: ${data.zh.concepts.length} concepts, ${data.formalization.items.length} Lean items.`);
