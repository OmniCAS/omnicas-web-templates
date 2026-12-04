#!/usr/bin/env node
/**
 * Create a clean, completely standalone site repository from one of the 3 OmniCAS templates.
 *
 * Usage:
 *   node scripts/create-site.mjs \
 *     --template math-formalization|algorithm-deep-dive|domain-catalog \
 *     --dest ../my-new-site \
 *     [--slug my-new-site] [--repo OmniCAS/my-new-site] \
 *     [--title-zh "中文标题"] [--title-en "English Title"]
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VALID = ['math-formalization', 'algorithm-deep-dive', 'domain-catalog'];

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2), next = argv[i + 1];
      if (!next || next.startsWith('--')) out[k] = true;
      else { out[k] = next; i++; }
    }
  }
  return out;
}

async function copyTree(src, dst) {
  await fs.mkdir(dst, {recursive: true});
  for (const ent of await fs.readdir(src, {withFileTypes: true})) {
    if (ent.name === 'dist' || ent.name === 'node_modules' || ent.name === '.lake') continue;
    const s = path.join(src, ent.name), d = path.join(dst, ent.name);
    if (ent.isDirectory()) await copyTree(s, d);
    else await fs.copyFile(s, d);
  }
}

const args = parseArgs(process.argv.slice(2));
if (args.help || !args.template || !args.dest) {
  console.log('Usage: node scripts/create-site.mjs --template <math-formalization|algorithm-deep-dive|domain-catalog> --dest <path> [--slug <slug>] [--repo <org/repo>] [--title-zh <zh>] [--title-en <en>]');
  process.exit(args.help ? 0 : 1);
}
if (!VALID.includes(args.template)) {
  console.error(`Unknown template: ${args.template}. Valid: ${VALID.join(', ')}`);
  process.exit(1);
}

const srcDir = path.join(root, 'templates', args.template);
const destDir = path.resolve(process.cwd(), args.dest);
await copyTree(srcDir, destDir);

// Copy shared docs into the new standalone repo
await copyTree(path.join(root, 'shared/docs'), path.join(destDir, 'docs'));

// Patch package.json & site.config.json
const slug = args.slug || path.basename(destDir);
const pkgPath = path.join(destDir, 'package.json');
const pkg = JSON.parse(await fs.readFile(pkgPath, 'utf8'));
pkg.name = slug;
await fs.writeFile(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');

const cfgPath = path.join(destDir, 'site.config.json');
const cfg = JSON.parse(await fs.readFile(cfgPath, 'utf8'));
cfg.slug = slug;
if (args.repo) cfg.repository = args.repo;
if (args['title-zh']) { cfg.brand.zh.name = args['title-zh']; cfg.brand.zh.footer = `OmniCAS · ${args['title-zh']}`; }
if (args['title-en']) { cfg.brand.en.name = args['title-en']; cfg.brand.en.footer = `OmniCAS · ${args['title-en']}`; }
await fs.writeFile(cfgPath, JSON.stringify(cfg, null, 2) + '\n', 'utf8');

console.log(`Created standalone "${args.template}" site -> ${destDir}`);
