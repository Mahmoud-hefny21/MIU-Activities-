// Swaps the <head> between pages of the React app: each page keeps exactly its own
// stylesheets (in its own order, so the cascade matches a full page load), its title and
// viewport. New stylesheets finish loading before the page appears; the old page's
// stylesheets are removed only after it is gone, so nothing renders unstyled.
import { Children, Fragment, isValidElement } from 'react';

const flatten = (node, out = []) => {
  Children.forEach(node, child => {
    if (!isValidElement(child)) return;
    if (child.type === Fragment) flatten(child.props.children, out);
    else out.push(child);
  });
  return out;
};

// What a page module's Head() asks for.
export function headSpec(Head) {
  const spec = { title: '', viewport: '', styles: [], scripts: [] };
  for (const el of flatten(Head ? Head() : null)) {
    const p = el.props;
    if (el.type === 'title') spec.title = [].concat(p.children).join('');
    else if (el.type === 'meta' && p.name === 'viewport') spec.viewport = p.content;
    else if (el.type === 'link' && p.rel === 'stylesheet') spec.styles.push(p.href);
    else if (el.type === 'script' && p.src) spec.scripts.push(p.src);
  }
  return spec;
}

// Main element and body classes come from the page's Body(): <main ... data-react-root>.
export function frameSpec(module) {
  const main = flatten(module.Body()).find(el => el.type === 'main');
  if (!main) throw new Error('A React app page needs <main data-react-root> in its Body.');
  const { children, ...mainProps } = main.props;
  return { mainProps, bodyClass: module.bodyProps?.className || '' };
}

let marker;
// The page's stylesheets sit before this marker; stylesheets added later by scripts
// (mobile drawers, dialogs) stay after it, as on a normal page load.
function styleMarker() {
  if (marker) return marker;
  const initial = [...document.head.querySelectorAll('link[rel="stylesheet"]')];
  initial.forEach(link => { link.dataset.pageStyle = ''; });
  marker = document.createElement('meta');
  marker.name = 'miu-page-styles';
  const last = initial.at(-1);
  if (last) last.after(marker); else document.head.append(marker);
  return marker;
}

const scriptPath = src => new URL(src, location.origin).pathname;
const loadedScript = src => [...document.scripts].some(script => script.src && scriptPath(script.src) === scriptPath(src));
const loadScript = src => new Promise(resolve => {
  const script = document.createElement('script');
  script.src = src;
  script.onload = script.onerror = resolve;
  document.head.append(script);
});

// Before the page shows: its stylesheets are in place and loaded, its scripts have run.
export async function prepareHead(spec) {
  const end = styleMarker();
  const kept = new Map([...document.head.querySelectorAll('link[data-page-style]')].map(link => [link.getAttribute('href'), link]));
  const loads = [];
  const wanted = spec.styles.map(href => {
    const existing = kept.get(href);
    if (existing) return existing;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.dataset.pageStyle = '';
    loads.push(new Promise(resolve => { link.onload = link.onerror = resolve; }));
    return link;
  });
  // Place each wanted stylesheet before the next one, from the end, moving only what is out of order.
  let next = end;
  for (let i = wanted.length - 1; i >= 0; i--) {
    const link = wanted[i];
    if (link.parentNode !== document.head || !(link.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING)) document.head.insertBefore(link, next);
    next = link;
  }
  await Promise.all(loads);
  // Classic scripts run once per visit, in the page's order; a script already loaded is not loaded again.
  for (const src of spec.scripts) if (!loadedScript(src)) await loadScript(src);
}

// After the new page is on screen.
export function finishHead(spec) {
  const wanted = new Set(spec.styles);
  document.head.querySelectorAll('link[data-page-style]').forEach(link => {
    if (!wanted.has(link.getAttribute('href'))) link.remove();
  });
  if (spec.title) document.title = spec.title;
  const viewport = document.querySelector('meta[name="viewport"]');
  if (viewport && spec.viewport) viewport.content = spec.viewport;
}

const htmlName = { className: 'class', htmlFor: 'for' };
let bodyClasses = [];
export function applyFrame(frame, main) {
  for (const { name } of [...main.attributes]) if (name !== 'data-react-root') main.removeAttribute(name);
  for (const [key, value] of Object.entries(frame.mainProps)) {
    if (value === false || value == null) continue;
    main.setAttribute(htmlName[key] || key, value === true ? '' : String(value));
  }
  document.body.classList.remove(...bodyClasses);
  bodyClasses = frame.bodyClass.split(/\s+/).filter(Boolean);
  document.body.classList.add(...bodyClasses);
}
