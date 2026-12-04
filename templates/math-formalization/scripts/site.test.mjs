import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {setLang, localizedData} from '../web/i18n.js';
import {proofDagHTML} from '../web/dag.js';
import {formalizationBoardHTML, linkedLeanBox} from '../web/formalization.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const raw = JSON.parse(await fs.readFile(path.join(root, 'dist/data.json'), 'utf8'));

test('Proof DAG and Lean 4 board render cleanly in ZH and EN', () => {
  for (const lang of ['zh', 'en']) {
    setLang(lang, {persist: false, emit: false});
    const d = localizedData(raw, lang);
    const dag = proofDagHTML(d.concepts, d.formalization, {title: d.home.dagTitle});
    assert.ok(dag.includes('marker-end="url(#dag-arr)"'));
    assert.ok(dag.includes('href="#/concept/thm-gcd-universal"'));
    const board = formalizationBoardHTML(d.formalization, new URLSearchParams());
    assert.ok(board.includes('MathDemo.gcd_universal_property'));
    assert.ok(board.includes('comparator/main.json'));
    const box = linkedLeanBox(d.formalization, 'concept:thm-gcd-universal');
    assert.ok(box.includes('MathDemo.gcd_universal_property'));
  }
  setLang('zh', {persist: false, emit: false});
});

test('Lean sorry-guard keeps pending extension strictly in stated status', () => {
  const pending = raw.formalization.items.find(i => i.id === 'conj-euclid-lemma');
  assert.equal(pending.status, 'stated');
  assert.ok(pending.lean.some(d => d.hasSorry));
});
