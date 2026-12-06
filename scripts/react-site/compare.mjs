// One-time migration check: every generated .html must match the hand-written version in
// git (default HEAD) element for element, attribute for attribute, text for text.
// Run: node scripts/react-site/compare.mjs [git-ref]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { canonical } from './dom-normalize.mjs';
import { ROOT, allSources, targetFor } from './site-paths.mjs';

const ref = process.argv[2] || 'HEAD';
let failed = 0;
for (const source of allSources()) {
  const target = targetFor(source);
  const rel = path.relative(ROOT, target).replace(/\\/g, '/');
  let original;
  try { original = execFileSync('git', ['show', `${ref}:${rel}`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); }
  catch { console.log('new  ', rel); continue; }
  const a = canonical(new JSDOM(original).window.document).split('\n');
  const b = canonical(new JSDOM(fs.readFileSync(target, 'utf8')).window.document).split('\n');
  const index = a.findIndex((line, i) => line !== b[i]);
  if (index === -1 && a.length === b.length) { console.log('same ', rel); continue; }
  failed++;
  const at = index === -1 ? Math.min(a.length, b.length) : index;
  console.log('DIFF ', rel, `line ${at}\n   was: ${a[at]}\n   now: ${b[at]}`);
}
console.log(failed ? `${failed} page(s) differ.` : 'All generated pages match the originals.');
process.exit(failed ? 1 : 0);
