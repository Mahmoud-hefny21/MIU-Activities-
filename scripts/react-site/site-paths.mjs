// frontend/react/site/<path>.jsx  <->  public/<path>.html
// frontend/react/site/_private/<path>.jsx  <->  private/<path>.html
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const SITE_DIR = path.join(ROOT, 'frontend/react/site');
const PUBLIC = path.join(ROOT, 'public');
const PRIVATE = path.join(ROOT, 'private');

function walk(dir, test) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === 'assets' && dir === PUBLIC ? [] : walk(file, test);
    return test(file) ? [file] : [];
  });
}

export const allHtmlTargets = () => [...walk(PUBLIC, file => file.endsWith('.html')), ...walk(PRIVATE, file => file.endsWith('.html'))];
export const allSources = () => walk(SITE_DIR, file => file.endsWith('.jsx'));

export function sourceFor(htmlFile) {
  const fromPrivate = path.relative(PRIVATE, htmlFile);
  const rel = fromPrivate.startsWith('..') ? path.relative(PUBLIC, htmlFile) : path.join('_private', fromPrivate);
  return path.join(SITE_DIR, rel.replace(/\.html$/, '.jsx'));
}

export function targetFor(sourceFile) {
  const rel = path.relative(SITE_DIR, sourceFile).replace(/\.jsx$/, '.html');
  return rel.startsWith('_private' + path.sep) ? path.join(PRIVATE, rel.slice('_private'.length + 1)) : path.join(PUBLIC, rel);
}

// "pages/saved" for frontend/react/site/pages/saved.jsx: the name of its client bundle.
export const entryName = sourceFile => path.relative(SITE_DIR, sourceFile).replace(/\.jsx$/, '').replace(/\\/g, '/');
