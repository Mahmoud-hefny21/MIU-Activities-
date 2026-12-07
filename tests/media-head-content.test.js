// A club's Head of Media manages the club's content like the president and vice president.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const server = fs.readFileSync(require.resolve('../server'), 'utf8').replace(/\r\n/g, '\n');
const rules = (() => {
  const start = server.indexOf('const isClubOwner = account =>');
  const end = server.indexOf('\n', server.indexOf('const canManageClubContent = account =>'));
  const context = vm.createContext({});
  vm.runInContext(server.slice(start, end).replace(/^const /gm, 'var '), context);
  return context;
})();

test('the Head of Media of any club manages content; other heads do not', () => {
  for (const committee of ['Media', 'Media & Press', 'Marketing & Media', 'Content Creation & Media', 'media committee']) {
    assert.equal(rules.canManageClubContent({ role: 'head', committee }), true, committee);
  }
  for (const committee of ['IT', 'PR', 'Multimedia', 'HR', '']) assert.equal(rules.canManageClubContent({ role: 'head', committee }), false, committee);
  assert.equal(rules.canManageClubContent({ role: 'president' }), true);
  assert.equal(rules.canManageClubContent({ role: 'vice_president' }), true);
  assert.equal(rules.canManageClubContent({ role: 'pr', committee: 'Media' }), false);
});

test('content routes use the content-manager rule, and entry permits stay with the president and vice president', () => {
  const route = (method, path) => { const a = server.indexOf(`app.${method}('${path}'`); assert.ok(a >= 0, path); return server.slice(a, server.indexOf('\n});', a)); };
  assert.match(route('post', '/api/club/content'), /canManageClubContent\(req\.clubAccount\)/);
  assert.match(route('post', '/api/club/content'), /!isClubOwner\(req\.clubAccount\) && req\.body\.type === 'entry_permit'/);
  assert.match(route('get', '/api/club/content'), /if \(!canManageClubContent\(req\.clubAccount\)\) \{\n\s+filter\.assignedHeadEmail/);
  assert.match(route('put', '/api/club/content/:id'), /!isClubOwner\(req\.clubAccount\) && record\.type === 'entry_permit'/);
  assert.match(route('delete', '/api/club/content/:id'), /canManageClubContent\(req\.clubAccount\)/);
  assert.match(server, /canManageContent: canManageClubContent\(account\)/);
});
