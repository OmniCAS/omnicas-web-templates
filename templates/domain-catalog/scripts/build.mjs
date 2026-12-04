#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const readJSON = async rel => JSON.parse(await fs.readFile(path.join(root, rel), 'utf8'));

function gitCommit() {
  try { return execSync('git rev-parse HEAD', {cwd: root, stdio: ['ignore', 'pipe', 'ignore']}).toString().trim(); }
  catch { return 'uncommitted'; }
}

export async function buildSite() {
  const config = await readJSON('site.config.json');
  const loadLang = async lang => ({
    home: await readJSON(`content/${lang}/home.json`),
    catalog: await readJSON(`content/${lang}/catalog.json`),
  });
  const [zh, en] = await Promise.all([loadLang('zh'), loadLang('en')]);
  await fs.rm(distDir, {recursive: true, force: true});
  await fs.mkdir(distDir, {recursive: true});
  for (const file of await fs.readdir(path.join(root, 'web'))) {
    await fs.copyFile(path.join(root, 'web', file), path.join(distDir, file));
  }
  const data = {config, zh, en};
  await fs.writeFile(path.join(distDir, 'data.json'), JSON.stringify(data, null, 2) + '\n', 'utf8');
  await fs.writeFile(path.join(distDir, 'version.json'), JSON.stringify({
    repository: config.repository, template: config.template, commit: gitCommit(), builtAt: new Date().toISOString(),
  }, null, 2) + '\n', 'utf8');
  return data;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const d = await buildSite();
  console.log(`Built domain-catalog: ${d.zh.catalog.entries.length} entries, ${d.zh.catalog.topics.length} topics -> dist/`);
}
