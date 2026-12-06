// The site's pages: frontend/react/site/<path>.jsx is served at /<path>.html;
// frontend/react/site/_private/<name>.jsx is a server-only template (private:<name>).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const SITE_DIR = path.join(ROOT, 'frontend/react/site');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(file) : file.endsWith('.jsx') ? [file] : [];
  });
}
export const allSources = () => walk(SITE_DIR);

// "pages/saved" for frontend/react/site/pages/saved.jsx: its URL path without .html, and its bundle name.
export const entryName = sourceFile => path.relative(SITE_DIR, sourceFile).replace(/\.jsx$/, '').split(path.sep).join('/');
