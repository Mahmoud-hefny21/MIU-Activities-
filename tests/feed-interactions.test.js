const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { aggregate, matches, sort } = require('../database/values');
const { feedEntryKey } = require('../services/feed-entry');
const { registerFeedInteractions } = require('../services/feed-interactions');
const { options, serialize, mongoPipeline, registerPublicContentPagination } = require('../services/public-content-pagination');
const { pageQuery } = require('../database/public-content-pagination');

const post = { requestId: 9, title: 'Campus photo walk', description: 'See campus through a new lens.' };
const key = feedEntryKey(3, 'posts', post);

test('Feed keys survive reordered posts and ignore media link rewrites', () => {
  const legacy = { title: 'Old post', createdAt: new Date('2026-11-09T12:00:00Z'), image: 'data:image/png;base64,YQ==' };
  assert.equal(feedEntryKey(3, 'posts', legacy), feedEntryKey(3, 'posts', { ...legacy, image: '/api/public-club-media/3/posts/4/image' }));
  assert.notEqual(feedEntryKey(3, 'events', legacy), feedEntryKey(3, 'posts', legacy));
  const row = { clubId: 3, collection: 'posts', index: 3, item: post };
  assert.equal(serialize(row, 'feed').feedKey, serialize({ ...row, index: 17 }, 'feed').feedKey);
  assert.equal(serialize(row, 'updates').feedKey, undefined);
});

function modelFixture() {
  const rows = [];
  return {
    async updateOne(filter, { $setOnInsert: record }) {
      if (!rows.some(row => matches(row, filter))) rows.push({ ...record, createdAt: new Date() });
    },
    async deleteOne(filter) {
      const index = rows.findIndex(row => matches(row, filter));
      if (index >= 0) rows.splice(index, 1);
    },
    async aggregate(pipeline) { return aggregate(rows, pipeline); },
    find(filter) {
      let results = rows.filter(row => matches(row, filter));
      return {
        select() { return this; },
        sort(fields) { results = sort(results, fields); return this; },
        skip(count) { results = results.slice(count); return this; },
        limit(count) { results = results.slice(0, count); return this; },
        async lean() { return results; }
      };
    }
  };
}

test('Likes and comments persist per account and post, including retried writes and share links', async t => {
  const account = { _id: 'a'.repeat(24), name: 'Mona Example', email: 'mona@example.test' };
  const secondAccount = { _id: 'b'.repeat(24), name: 'Nour Example' };
  const app = express();
  app.use(express.json());
  const club = { id: 3, name: 'Media Club', posts: [{ title: 'A newer post' }, post] };
  registerFeedInteractions(app, {
    Club: { findOne(filter) { return { select() { return this; }, read() { return this; }, async lean() { return filter.id === club.id ? club : null; } }; } },
    ensureReady: async () => {},
    requireLiveDatabase: () => true,
    getStudentAccount: req => ({ first: account, second: secondAccount })[req.headers['x-fixture-user']],
    sameOrigin: () => true,
    model: modelFixture()
  });
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/api/feed-interactions`;
  const request = (suffix, method = 'GET', body, user = 'first') => fetch(base + suffix, {
    method, headers: { 'Content-Type': 'application/json', 'X-Fixture-User': user }, ...(body ? { body: JSON.stringify(body) } : {})
  });
  assert.equal((await request(`/${key}/like`, 'PUT', { liked: true }, 'guest')).status, 401);
  const like = () => request(`/${key}/like`, 'PUT', { liked: true }).then(response => response.json());
  await Promise.all([like(), like()]);
  assert.deepEqual(await like(), { likes: 1, comments: 0, liked: true });
  const summary = await request(`?entries=${key}`, 'GET', null, 'second');
  assert.equal(summary.headers.get('cache-control'), 'no-store');
  assert.deepEqual((await summary.json()).entries[key], { likes: 1, comments: 0, liked: false });

  const body = { body: 'Great photos!', requestId: '12345678-1234-1234-1234-123456789abc' };
  for (let attempt = 0; attempt < 2; attempt++) assert.equal((await request(`/${key}/comments`, 'POST', body).then(response => response.json())).comments, 1);
  assert.equal((await request(`/${key}/comments`, 'GET', null, 'guest')).status, 401);
  const { comments } = await request(`/${key}/comments`, 'GET', null, 'second').then(response => response.json());
  assert.equal(comments.length, 1);
  assert.equal(comments[0].displayName, 'Mona');
  assert.equal(comments[0].body, 'Great photos!');
  assert.equal(comments[0].canDelete, false);
  assert.doesNotMatch(JSON.stringify(comments), /example\.test|accountKey/);
  assert.equal((await request(`/${key}/comments/${comments[0].id}`, 'DELETE', null, 'second').then(response => response.json())).comments, 1);
  assert.equal((await request(`/${key}/comments/${comments[0].id}`, 'DELETE').then(response => response.json())).comments, 0);
  assert.equal((await request(`/${key}/like`, 'PUT', { liked: false }).then(response => response.json())).likes, 0);

  const shared = await request(`/${key}/post`, 'GET', null, 'guest').then(response => response.json());
  assert.equal(shared.index, 1);
  assert.equal(shared.feedKey, key);
  club.posts = [post];
  assert.equal((await request(`/${key}/post`, 'GET', null, 'guest').then(response => response.json())).index, 0);
  club.posts = [];
  assert.equal((await request(`/${key}/like`, 'PUT', { liked: true })).status, 404);
});

test('My Clubs limits both database providers to the signed-in roster and disables public caching', async t => {
  const app = express();
  const calls = [];
  registerPublicContentPagination(app, {
    ensureReady: async () => {}, requireLiveDatabase: () => true,
    getMemberClubIds: req => req.headers['x-fixture-user'] ? [3, 7] : null,
    readPage: async options => { calls.push(options); return { items: [], pagination: { page: 1, totalPages: 0 } }; }
  });
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/api/public-content/feed?filter=my-clubs&clubId=4`;
  assert.equal((await fetch(url)).status, 401);
  assert.equal(calls.length, 0);
  const response = await fetch(url, { headers: { 'X-Fixture-User': 'student' } });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.deepEqual(calls[0].memberClubIds, []);
  const config = { ...options('feed', { filter: 'my-clubs' }), memberClubIds: [3, 7] };
  assert.deepEqual(mongoPipeline({}, {}, config)[0].$match.id, { $in: [3, 7] });
  assert.match(pageQuery(config), /OPENJSON\(@memberClubIds\)/);
});
