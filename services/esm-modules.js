// The server uses two ES modules that the browser bundles share (client/lib/*.mjs).
// Vercel's Node loader refuses require() of an ES module (ERR_REQUIRE_ESM), so there they are
// loaded with import() before the server starts (api/index.js waits for `ready`).
// Everywhere else get() loads them synchronously with require(), exactly as before.
const path = require('path');
const { pathToFileURL } = require('url');

const files = {
  quizEngine: '../client/lib/quiz-engine.mjs',
  adminTools: '../client/lib/admin-dashboard-tools.mjs'
};
const resolve = name => path.resolve(__dirname, files[name]);
const loaded = {};

const ready = process.env.VERCEL
  ? Promise.all(Object.keys(files).map(async name => { loaded[name] = await import(pathToFileURL(resolve(name)).href); }))
  : Promise.resolve();
ready.catch(() => {}); // the failure is reported to each request that awaits `ready`

function get(name) {
  if (!files[name]) throw new Error(`Unknown ES module ${name}`);
  return loaded[name] || (loaded[name] = require(resolve(name)));
}

module.exports = { ready, get };
