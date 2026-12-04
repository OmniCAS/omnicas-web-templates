#!/usr/bin/env node
// Run full checks across all 3 templates + end-to-end create-site smoke test.
import {execSync} from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const templates = ['math-formalization', 'algorithm-deep-dive', 'domain-catalog'];

for (const name of templates) {
  const dir = path.join(root, 'templates', name);
  console.log(`\n=== Checking template: ${name} ===`);
  execSync('npm run check', {cwd: dir, stdio: 'inherit'});
}

// Smoke test create-site.mjs in a temp directory
const tmpBase = await fs.mkdtemp(path.join(os.tmpdir(), 'omnicas-tpl-'));
try {
  for (const name of templates) {
    const dest = path.join(tmpBase, `smoke-${name}`);
    execSync(`node scripts/create-site.mjs --template ${name} --dest "${dest}" --slug smoke-${name} --repo OmniCAS/smoke-${name}`, {cwd: root, stdio: 'inherit'});
    if (name !== 'domain-catalog') execSync('npm run formalization', {cwd: dest, stdio: 'inherit'});
    execSync('npm run check', {cwd: dest, stdio: 'inherit'});
  }
  console.log('\nAll 3 templates and end-to-end create-site smoke tests PASSED.');
} finally {
  await fs.rm(tmpBase, {recursive: true, force: true});
}
