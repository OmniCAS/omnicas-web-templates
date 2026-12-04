#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {renderMarkdown} from './markdown.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(root, 'dist');
const readJSON = async rel => JSON.parse(await fs.readFile(path.join(root, rel), 'utf8'));
const exists = async p => { try { await fs.access(p); return true; } catch { return false; } };

function gitCommit() {
  try { return execSync('git rev-parse HEAD', {cwd: root, stdio: ['ignore', 'pipe', 'ignore']}).toString().trim(); }
  catch { return 'uncommitted'; }
}

async function loadArticles(lang) {
  const dir = path.join(root, 'docs/book', lang);
  const files = (await fs.readdir(dir)).filter(f => f.endsWith('.md')).sort();
  const list = [];
  for (const file of files) {
    const id = file.replace(/\.md$/, '');
    list.push({id, ...renderMarkdown(await fs.readFile(path.join(dir, file), 'utf8'))});
  }
  return list;
}

export async function buildSite() {
  const config = await readJSON('site.config.json');
  const loadLang = async lang => ({
    home: await readJSON(`content/${lang}/home.json`),
    book: await readJSON(`content/${lang}/book.json`),
    algorithms: await readJSON(`content/${lang}/algorithms.json`),
    articles: await loadArticles(lang),
  });
  const [zh, en] = await Promise.all([loadLang('zh'), loadLang('en')]);
  const formalPath = path.join(root, 'lean/docs/formalization.json');
  const formalization = await exists(formalPath) ? JSON.parse(await fs.readFile(formalPath, 'utf8')) : null;

  await fs.rm(distDir, {recursive: true, force: true});
  await fs.mkdir(distDir, {recursive: true});
  for (const file of await fs.readdir(path.join(root, 'web'))) {
    await fs.copyFile(path.join(root, 'web', file), path.join(distDir, file));
  }
  const data = {config, formalization, zh, en};
  await fs.writeFile(path.join(distDir, 'data.json'), JSON.stringify(data, null, 2) + '\n', 'utf8');
  await fs.writeFile(path.join(distDir, 'version.json'), JSON.stringify({
    repository: config.repository, template: config.template, commit: gitCommit(), builtAt: new Date().toISOString(),
  }, null, 2) + '\n', 'utf8');
  return data;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const d = await buildSite();
  console.log(`Built algorithm-deep-dive: ${d.zh.articles.length} articles, ${d.zh.algorithms.length} algorithms -> dist/`);
}
