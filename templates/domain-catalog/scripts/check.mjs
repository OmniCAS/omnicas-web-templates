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
if (JSON.stringify(ids(data.zh.catalog.entries)) !== JSON.stringify(ids(data.en.catalog.entries))) errors.push('ZH/EN entry id mismatch');
if (JSON.stringify(ids(data.zh.catalog.topics)) !== JSON.stringify(ids(data.en.catalog.topics))) errors.push('ZH/EN topic id mismatch');

const topicIds = new Set(data.zh.catalog.topics.map(t => t.id));
const rawTex = /\\(?:frac|sqrt|mathbb|operatorname|pmod|implies|Rightarrow|log|ln|gcd|le(?![A-Za-z])|ge(?![A-Za-z])|ne(?![A-Za-z])|cdot|times|equiv|approx)/;
for (const lang of ['zh', 'en']) {
  for (const e of data[lang].catalog.entries) {
    if (!topicIds.has(e.topic)) errors.push(`${lang}/entry/${e.id}: unknown topic ${e.topic}`);
    if (!e.checkedAt) errors.push(`${lang}/entry/${e.id}: missing checkedAt`);
    const hit = inlineHTML(e.statement).match(rawTex);
    if (hit) errors.push(`${lang}/entry/${e.id}: unexpanded TeX ${hit[0]}`);
  }
}
const rawDist = await fs.readFile(path.join(root, 'dist/data.json'), 'utf8');
if (/\/Users\/|\/home\/zhihong\//.test(rawDist)) errors.push('Private host path leaked into dist/data.json');

if (errors.length) { for (const e of errors) console.error(`[check error] ${e}`); process.exit(1); }
console.log(`domain-catalog checks passed: ${data.zh.catalog.entries.length} entries, ${data.zh.catalog.topics.length} topics.`);
