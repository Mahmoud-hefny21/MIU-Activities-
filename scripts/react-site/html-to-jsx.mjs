// One-time migration tool: turns public/**/*.html and private/*.html into
// frontend/react/site/**/*.jsx (Head + Body in JSX). Run: node scripts/react-site/html-to-jsx.mjs [file.html ...]
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { collapse, droppableWhitespace, PRESERVE } from './dom-normalize.mjs';
import { ROOT, SITE_DIR, sourceFor, allHtmlTargets } from './site-paths.mjs';
import { BOOLEAN, RENAME, VOID } from './attributes.mjs';

const js = value => JSON.stringify(value);
const safeText = text => /^[^{}<>&"'`\\]*$/.test(text);

function propsFor(el) {
  const props = [];
  const local = el.localName;
  for (const attr of el.attributes) {
    const name = attr.name;
    if (/^on/i.test(name)) throw new Error(`Inline handler ${name} on <${local}> cannot become JSX.`);
    if (name === 'style') throw new Error(`Inline style on <${local}>: convert by hand.`);
    if (local === 'option' && name === 'selected') continue; // moved to <select defaultValue>
    let key = RENAME[name] || name;
    if ((local === 'input' || local === 'textarea') && name === 'value') key = 'defaultValue';
    if (local === 'input' && name === 'checked') { props.push('defaultChecked'); continue; }
    if (BOOLEAN.has(name) && (attr.value === '' || attr.value.toLowerCase() === name)) { props.push(key); continue; }
    props.push(`${key}=${js(attr.value)}`);
  }
  if (local === 'select') {
    const chosen = [...el.querySelectorAll('option')].find(option => option.hasAttribute('selected'));
    if (chosen) props.push(`defaultValue=${js(chosen.hasAttribute('value') ? chosen.getAttribute('value') : chosen.textContent)}`);
  }
  if (local === 'textarea' && el.textContent) props.push(`defaultValue=${js(el.textContent)}`);
  return props.length ? ' ' + props.join(' ') : '';
}

function children(node, depth, raw) {
  const pad = '  '.repeat(depth);
  const out = [];
  for (const child of node.childNodes) {
    if (child.nodeType === 3) {
      if (raw) { if (child.data) out.push(pad + `{${js(child.data)}}`); continue; }
      const text = collapse(child.data);
      if (text === ' ' || text === '') {
        if (text === '' || droppableWhitespace(child)) continue;
        if (out.at(-1)?.trim() !== "{' '}") out.push(pad + "{' '}");
        continue;
      }
      const lead = text.startsWith(' '), trail = text.endsWith(' ');
      const core = text.trim();
      const body = safeText(core) ? core : `{${js(core)}}`;
      if (lead && !(droppableWhitespace(child) && !child.previousSibling)) out.push(pad + "{' '}");
      out.push(pad + body);
      if (trail && !(droppableWhitespace(child) && !child.nextSibling)) out.push(pad + "{' '}");
    } else if (child.nodeType === 1) {
      out.push(element(child, depth));
    } else if (child.nodeType === 8 && child.data.trim() && !raw) {
      out.push(pad + '{/* ' + collapse(child.data).trim().replaceAll('*/', '* /') + ' */}');
    }
  }
  return out;
}

function element(el, depth) {
  const pad = '  '.repeat(depth);
  const local = el.localName;
  const open = `<${local}${propsFor(el)}`;
  if (VOID.has(local)) return `${pad}${open} />`;
  if (local === 'textarea') return `${pad}${open} />`;
  if (local === 'script' || local === 'style') {
    return el.textContent.trim() ? `${pad}${open} dangerouslySetInnerHTML={{ __html: ${js(el.textContent)} }} />` : `${pad}${open}></${local}>`;
  }
  if (local === 'title') return `${pad}${open}>{${js(collapse(el.textContent).trim())}}</${local}>`;
  if (local === 'template') return `${pad}${open} dangerouslySetInnerHTML={{ __html: ${js(el.innerHTML)} }} />`;
  const inner = children(el, depth + 1, PRESERVE.has(local));
  if (!inner.length) return `${pad}${open}></${local}>`;
  if (inner.length === 1 && inner[0].trim().length + open.length + depth * 2 < 110) return `${pad}${open}>${inner[0].trim()}</${local}>`;
  return `${pad}${open}>\n${inner.join('\n')}\n${pad}</${local}>`;
}

function objectProps(el, skip = []) {
  const entries = [...el.attributes].filter(attr => !skip.includes(attr.name)).map(attr => `${js(RENAME[attr.name] || attr.name)}: ${js(attr.value)}`);
  return `{ ${entries.join(', ')} }`;
}

export function convert(htmlFile) {
  const source = fs.readFileSync(htmlFile, 'utf8');
  const fragment = !/^\s*(<!doctype|<html)/i.test(source);
  const dom = new JSDOM(source);
  const { document } = dom.window;
  const rel = path.relative(ROOT, htmlFile).replace(/\\/g, '/');
  const lines = [`// Source of ${rel}. \`npm run build:react\` renders this file into it; edit here, not the .html.`];
  if (fragment) {
    lines.push('export const fragment = true;', '', 'export function Body() {', '  return (', '    <>', ...children(document.body, 3), '    </>', '  );', '}');
  } else {
    lines.push(`export const htmlProps = ${objectProps(document.documentElement)};`);
    if (document.body.attributes.length) lines.push(`export const bodyProps = ${objectProps(document.body)};`);
    lines.push('', 'export function Head() {', '  return (', '    <>', ...children(document.head, 3), '    </>', '  );', '}',
      '', 'export function Body() {', '  return (', '    <>', ...children(document.body, 3), '    </>', '  );', '}');
  }
  return lines.join('\n') + '\n';
}

const targets = process.argv.slice(2).length ? process.argv.slice(2).map(file => path.resolve(file)) : allHtmlTargets();
for (const htmlFile of targets) {
  const out = sourceFor(htmlFile);
  if (fs.existsSync(out)) { console.log('skip (exists)', path.relative(ROOT, out)); continue; }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, convert(htmlFile));
  console.log('wrote', path.relative(ROOT, out));
}
void SITE_DIR;
