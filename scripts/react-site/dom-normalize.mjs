// Shared by the HTML-to-JSX converter and the equivalence check: which whitespace text
// nodes can be dropped without changing how a page renders.
export const BLOCK = new Set(['address', 'article', 'aside', 'blockquote', 'body', 'details', 'dialog', 'dd', 'div', 'dl', 'dt', 'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'head', 'header', 'hgroup', 'html', 'li', 'main', 'nav', 'noscript', 'ol', 'p', 'section', 'summary', 'table', 'tbody', 'thead', 'tfoot', 'tr', 'td', 'th', 'ul', 'select', 'optgroup', 'datalist', 'template', 'picture', 'svg', 'g', 'defs']);
// Elements that render nothing, so whitespace next to them never shows.
export const INVISIBLE = new Set(['script', 'link', 'meta', 'title', 'base', 'style', 'template', 'noscript']);
const BOOLEAN_ATTRS = new Set(['hidden', 'disabled', 'required', 'defer', 'async', 'multiple', 'readonly', 'autofocus', 'novalidate', 'open', 'checked',
  'controls', 'loop', 'muted', 'playsinline', 'autoplay', 'allowfullscreen', 'nomodule', 'reversed', 'default', 'formnovalidate', 'inert', 'itemscope', 'selected']);
export const PRESERVE =new Set(['pre', 'textarea', 'script', 'style']);

const tag = node => node && node.nodeType === 1 ? node.localName : null;

// A whitespace-only text node is dropped when it sits at the start or end of a block
// container, or next to an element that renders nothing. Everything else is kept as one space.
export function droppableWhitespace(node) {
  const parent = node.parentNode;
  const parentTag = tag(parent);
  if (!parent || parentTag === 'head' || parentTag === 'html' || parent.nodeType === 11 && !node.ownerDocument) return true;
  if (parentTag && PRESERVE.has(parentTag)) return false;
  const prev = node.previousSibling, next = node.nextSibling;
  const blockParent = !parentTag || BLOCK.has(parentTag);
  if (blockParent && (!prev || !next)) return true;
  if (INVISIBLE.has(tag(prev)) || INVISIBLE.has(tag(next))) return true;
  return false;
}

export const collapse = text => text.replace(/[\t\n\f\r ]+/g, ' ');

// Canonical text form of a document, for comparing an original page with its generated
// version: elements, attributes (sorted; boolean attributes as ""), and text with the
// whitespace rules above. Comments are ignored.
export function canonical(document) {
  const lines = [];
  const comments = document.createTreeWalker(document, 128);
  const found = [];
  while (comments.nextNode()) found.push(comments.currentNode);
  found.forEach(node => node.remove());
  document.normalize();
  const visit = (node, depth, raw) => {
    for (const child of node.childNodes) {
      if (child.nodeType === 3) {
        if (raw) { if (child.data) lines.push(depth + ' #' + JSON.stringify(child.data)); continue; }
        let text = collapse(child.data);
        if (!text.trim()) { if (text && !droppableWhitespace(child)) lines.push(depth + ' # '); continue; }
        const edgeDrop = side => {
          const sibling = side === 'start' ? child.previousSibling : child.nextSibling;
          const parentTag = child.parentNode?.localName;
          return (!sibling && (!parentTag || BLOCK.has(parentTag))) || INVISIBLE.has(sibling?.nodeType === 1 ? sibling.localName : null);
        };
        if (edgeDrop('start')) text = text.replace(/^ /, '');
        if (edgeDrop('end')) text = text.replace(/ $/, '');
        lines.push(depth + ' #' + JSON.stringify(text));
      } else if (child.nodeType === 1) {
        const attrs = [...child.attributes].map(attr => `${attr.name}=${JSON.stringify(BOOLEAN_ATTRS.has(attr.name) ? '' : attr.value)}`).sort();
        lines.push(`${depth} <${child.localName} ${attrs.join(' ')}>`);
        if (child.localName === 'template') lines.push(depth + 1 + ' ' + JSON.stringify(child.innerHTML));
        else visit(child, depth + 1, PRESERVE.has(child.localName));
      }
    }
  };
  visit(document.documentElement.parentNode, 0, false);
  return lines.join('\n');
}
