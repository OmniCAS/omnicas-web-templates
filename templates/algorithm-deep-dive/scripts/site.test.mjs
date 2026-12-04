import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {setLang, localizedData} from '../web/i18n.js';
import {bookModel, homeHTML, algorithmPageHTML, articlePageHTML} from '../web/book.js';
import {labPageHTML} from '../web/lab.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const raw = JSON.parse(await fs.readFile(path.join(root, 'dist/data.json'), 'utf8'));

test('Algorithm Deep-Dive renders concrete mathematical diagrams, optional Lean card, and lab in ZH & EN', () => {
  for (const lang of ['zh', 'en']) {
    setLang(lang, {persist: false, emit: false});
    const d = localizedData(raw, lang);
    const model = bookModel(d);
    assert.ok(homeHTML(model, d).includes('O(log b)'));
    const gcdPage = algorithmPageHTML(model, d, 'euclid-gcd');
    assert.ok(gcdPage.html.includes('105 × 105'), 'should render concrete geometric Euclidean tiling');
    assert.ok(gcdPage.html.includes('id="lean-card"'), 'euclid-gcd should auto-mount optional Lean card');
    const modPage = algorithmPageHTML(model, d, 'modexp');
    assert.ok(modPage.html.includes('bit = 1'), 'should render concrete binary bit-scan diagram');
    assert.ok(!modPage.html.includes('id="lean-card"'), 'modexp has no Lean item and omits Lean card');
    assert.ok(articlePageHTML(model, d, 'problem'));
    assert.ok(labPageHTML(new URLSearchParams()).includes('demo-lab-form'));
  }
  setLang('zh', {persist: false, emit: false});
});

test('Topbar omits #/code directory browser and keeps direct GitHub link', async () => {
  const html = await fs.readFile(path.join(root, 'dist/index.html'), 'utf8');
  assert.ok(html.includes('id="github"') && html.includes('id="lang"') && !html.includes('#/code'));
});
