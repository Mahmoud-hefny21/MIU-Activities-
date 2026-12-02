const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { registerStorySharing } = require('../services/story-sharing');
const { activeStories } = require('../services/club-stories');

test('clubs share published items to their story without approval; MIU Events posts MIU stories', async t => {
  const club = { id: 3, name: 'Media Club', image: 'https://x.test/logo.png', posts: [{ requestId: 9, title: 'Photo walk', image: 'https://x.test/p.jpg' }], events: [], booths: [], sponsors: [], stories: [] };
  club.save = async () => {};
  let miu = null;
  const users = { president: { clubId: 3, role: 'president', email: 'p@x.test' }, member: { clubId: 3, role: 'member' }, miu: { role: 'miu_events', email: 'm@x.test' } };
  const app = express();
  app.use(express.json());
  app.use((req, res, next) => { req.clubAccount = users[req.headers['x-user']]; next(); });
  registerStorySharing(app, {
    Club: { findOne: () => { const q = Promise.resolve(club); q.select = () => ({ lean: async () => club }); return q; } },
    SiteSetting: { findOne: () => Promise.resolve(miu && Object.assign(miu, { save: async () => {} })), create: async data => { miu = { ...data }; return miu; } },
    UniversityContent: { find: () => ({ sort: () => ({ limit: () => ({ lean: async () => [] }) }) }), findOne: () => ({ lean: async () => ({ id: 5, type: 'event', title: 'Open day', image: 'https://x.test/u.jpg' }) }) },
    requireClubAuth: (req, res, next) => req.clubAccount ? next() : res.status(401).json({}),
    sameOrigin: () => true,
    validateMedia: async list => list.map(item => item.url || item)
  });
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const call = (path, method, body, user) => fetch(`http://127.0.0.1:${server.address().port}${path}`, {
    method, headers: { 'Content-Type': 'application/json', 'X-User': user }, ...(body ? { body: JSON.stringify(body) } : {}) }).then(async r => ({ status: r.status, data: await r.json() }));

  assert.equal((await call('/api/club/stories/share', 'POST', { collection: 'posts', index: 0 }, 'member')).status, 403);
  assert.equal((await call('/api/club/stories/share', 'POST', { collection: 'posts', index: 4 }, 'president')).status, 404);
  const shared = await call('/api/club/stories/share', 'POST', { collection: 'posts', index: 0, caption: 'Come along!' }, 'president');
  assert.equal(shared.status, 201);
  assert.equal(club.stories[0].share.title, 'Photo walk');
  assert.match(club.stories[0].share.link, /^\/pages\/feed\.html\?entry=3\.posts\./);
  const [group] = activeStories([club]);
  assert.equal(group.stories[0].share.kind, 'Post');
  assert.equal((await call(`/api/club/stories/${shared.data.story.id}`, 'DELETE', null, 'president')).status, 200);
  assert.equal(club.stories.length, 0);

  assert.equal((await call('/api/miu-events/stories', 'POST', { media: [{ url: 'https://x.test/s.jpg' }] }, 'president')).status, 403);
  assert.equal((await call('/api/miu-events/stories', 'POST', { media: [{ url: 'https://x.test/s.jpg' }] }, 'miu')).status, 201);
  assert.equal((await call('/api/miu-events/stories', 'POST', { shareId: 5 }, 'miu')).status, 201);
  assert.deepEqual(miu.stories.map(story => story.media?.[0] || story.share.link), ['https://x.test/s.jpg', '/pages/miu-hub.html#post-5']);
});
