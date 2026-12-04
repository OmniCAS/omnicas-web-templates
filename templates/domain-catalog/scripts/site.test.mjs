import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {setLang, localizedData} from '../web/i18n.js';
import {homeView, catalogView, entryDetailView, topicsView, methodsView, projectsView} from '../web/app.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const raw = JSON.parse(await fs.readFile(path.join(root, 'dist/data.json'), 'utf8'));

test('Domain Catalog renders home, filtered catalog, entry detail, topics, methods, and projects in ZH & EN', () => {
  for (const lang of ['zh', 'en']) {
    setLang(lang, {persist: false, emit: false});
    const d = localizedData(raw, lang);
    assert.ok(homeView(d).includes('lusztig-sharp-bound'));
    const filtered = catalogView(d, new URLSearchParams({math: 'open'}));
    assert.ok(filtered.includes('short-interval-smoothness'));
    assert.ok(!filtered.includes('lusztig-sharp-bound'));
    assert.ok(entryDetailView(d, 'lusztig-sharp-bound').includes('2026-12-04'));
    assert.ok(topicsView(d).includes('hecke-coxeter'));
    assert.ok(methodsView(d).length > 100);
    assert.ok(projectsView(d).includes('https://int-fac.lookeng.cn/'));
  }
  setLang('zh', {persist: false, emit: false});
});
