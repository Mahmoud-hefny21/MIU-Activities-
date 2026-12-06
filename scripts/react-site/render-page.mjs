// One page's document from its React module: <html><head>Head + its bundle</head><body>Body</body></html>.
// Components (fragment = true: the header and footer) render as their markup alone.
// Used by build/react-pages.mjs, which Express loads (services/react-pages.js).
import { createElement as h } from 'react';
import { renderStatic } from './render-static.mjs';

export function renderPage(module, { script, preloads, spa }) {
  const { Head, Body, fragment, htmlProps = {}, bodyProps = {} } = module;
  if (fragment) return renderStatic(h(Body)) + '\n';
  const head = h('head', null,
    Head && h(Head),
    script && h('script', { type: 'module', src: script }),
    preloads.map(href => h('link', { key: href, rel: 'modulepreload', href })));
  const rootProps = spa ? { ...htmlProps, 'data-spa': true } : htmlProps;
  return '<!DOCTYPE html>\n' + renderStatic(h('html', rootProps, head, h('body', bodyProps, h(Body)))) + '\n';
}
