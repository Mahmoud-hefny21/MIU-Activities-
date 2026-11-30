const { createHash } = require('node:crypto');
const mongoose = require('mongoose');
const { feedEntryKey, parseFeedEntryKey } = require('./feed-entry');

const schema = new mongoose.Schema({
  entryKey: { type: String, required: true, maxlength: 64 },
  accountKey: { type: String, required: true, maxlength: 24 },
  kind: { type: String, required: true, enum: ['like', 'comment'] },
  displayName: { type: String, maxlength: 80 },
  body: { type: String, maxlength: 1000 }
}, { timestamps: true });
schema.index({ entryKey: 1, kind: 1, createdAt: -1, _id: -1 });
schema.index({ accountKey: 1, kind: 1, entryKey: 1 });

const FeedInteraction = require('../database').bindModel(mongoose.models.FeedInteraction || mongoose.model('FeedInteraction', schema));
const commentPageSize = 20;
const actorKey = account => /^[0-9a-f]{24}$/.test(String(account?._id)) ? String(account._id) : '';
const interactionId = (...parts) => createHash('sha256').update(JSON.stringify(parts)).digest('hex').slice(0, 24);

function registerFeedInteractions(app, { Club, ensureReady, requireLiveDatabase, getStudentAccount, sameOrigin, model = FeedInteraction }) {
  const safe = handler => async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      await ensureReady();
      if (requireLiveDatabase(res)) await handler(req, res);
    } catch (error) {
      console.error('Feed interaction failed:', error.code || error.name);
      res.status(503).json({ message: 'Feed interactions are temporarily unavailable. Please try again.' });
    }
  };
  const write = handler => safe(async (req, res) => {
    if (!sameOrigin(req)) return res.status(403).json({ message: 'Reload the Feed and try again.' });
    const account = await getStudentAccount(req, res);
    const accountKey = actorKey(account);
    if (!accountKey) return res.status(401).json({ message: 'Sign in with your MIU account to interact with posts.' });
    await handler(req, res, account, accountKey);
  });
  async function findEntry(key) {
    const target = parseFeedEntryKey(key);
    if (!target) return null;
    const { clubId, collection } = target;
    const club = await Club.findOne({ id: clubId, archivedAt: null }).select(`id name image updatedAt ${collection}`).read('primary').lean();
    const items = Array.isArray(club?.[collection]) ? club[collection] : [];
    const index = items.findIndex(item => feedEntryKey(clubId, collection, item) === key);
    if (index < 0) return null;
    const item = items[index];
    if (collection === 'events' ? !String(item.title || '').trim() || !item.date : ![item.title, item.text, item.description].some(value => String(value || '').trim())) return null;
    return { clubId, clubName: club.name, clubImage: club.image, updatedAt: club.updatedAt, collection, index, item };
  }
  async function requireEntry(key, res) {
    const entry = await findEntry(key);
    if (!entry) res.status(404).json({ message: 'This post is no longer available.' });
    return entry;
  }
  async function readSummary(entryKeys, accountKey) {
    const group = model.aggregate([{ $match: { entryKey: { $in: entryKeys } } },
      { $group: { _id: { entryKey: '$entryKey', kind: '$kind' }, count: { $sum: 1 } } }]);
    const own = accountKey ? model.find({ entryKey: { $in: entryKeys }, accountKey, kind: 'like' }).select('entryKey').lean() : [];
    const [groups, likes] = await Promise.all([group, own]);
    const byKey = Object.fromEntries(entryKeys.map(key => [key, { likes: 0, comments: 0, liked: false }]));
    for (const row of groups) byKey[row._id.entryKey][row._id.kind === 'like' ? 'likes' : 'comments'] = row.count;
    for (const like of likes) byKey[like.entryKey].liked = true;
    return byKey;
  }
  async function saveOnce(record) {
    try {
      await model.updateOne({ _id: record._id }, { $setOnInsert: record }, { upsert: true, runValidators: true, writeConcern: { w: 'majority' } });
    } catch (error) {
      // Concurrent retries can both attempt the same insert.
      if (error.code !== 11000 || !await model.exists({ _id: record._id })) throw error;
    }
  }

  app.get('/api/feed-interactions', safe(async (req, res) => {
    const keys = [...new Set(String(req.query.entries || '').split(',').filter(Boolean))];
    if (!keys.length || keys.length > 11 || keys.some(key => !parseFeedEntryKey(key))) return res.status(400).json({ message: 'Choose valid posts.' });
    const account = await getStudentAccount(req, res);
    res.json({ entries: await readSummary(keys, actorKey(account)) });
  }));

  app.get('/api/feed-interactions/:key/post', safe(async (req, res) => {
    const entry = await requireEntry(req.params.key, res);
    if (entry) res.json(require('./public-content-pagination').serialize(entry, 'feed'));
  }));

  app.put('/api/feed-interactions/:key/like', write(async (req, res, _, accountKey) => {
    if (typeof req.body?.liked !== 'boolean') return res.status(400).json({ message: 'Choose whether to like this post.' });
    const entryKey = req.params.key;
    if (!await requireEntry(entryKey, res)) return;
    const record = { _id: interactionId(entryKey, accountKey, 'like'), entryKey, accountKey, kind: 'like' };
    if (req.body.liked) await saveOnce(record);
    else await model.deleteOne(record, { writeConcern: { w: 'majority' } });
    res.json((await readSummary([entryKey], accountKey))[entryKey]);
  }));

  app.get('/api/feed-interactions/:key/comments', safe(async (req, res) => {
    const accountKey = actorKey(await getStudentAccount(req, res));
    if (!accountKey) return res.status(401).json({ message: 'Sign in with your MIU account to read comments.' });
    const entryKey = req.params.key;
    if (!await requireEntry(entryKey, res)) return;
    const page = Math.max(1, Math.min(10000, Number.parseInt(req.query.page, 10) || 1));
    const rows = await model.find({ entryKey, kind: 'comment' }).sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * commentPageSize).limit(commentPageSize + 1).lean();
    res.json({ comments: rows.slice(0, commentPageSize).map(comment => ({
      id: String(comment._id), displayName: comment.displayName, body: comment.body, createdAt: comment.createdAt,
      canDelete: comment.accountKey === accountKey
    })), hasMore: rows.length > commentPageSize });
  }));

  app.post('/api/feed-interactions/:key/comments', write(async (req, res, account, accountKey) => {
    const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
    const requestId = req.body?.requestId;
    if (!body || body.length > 1000 || typeof requestId !== 'string' || !/^[0-9a-f-]{36}$/.test(requestId)) {
      return res.status(400).json({ message: 'Enter a comment of 1–1,000 characters.' });
    }
    const entryKey = req.params.key;
    if (!await requireEntry(entryKey, res)) return;
    const displayName = String(account.name || '').trim().split(/\s+/)[0].replace(/@.*/, '').slice(0, 80) || 'MIU student';
    await saveOnce({ _id: interactionId(entryKey, accountKey, 'comment', requestId), entryKey, accountKey, kind: 'comment', body, displayName });
    res.json((await readSummary([entryKey], accountKey))[entryKey]);
  }));

  app.delete('/api/feed-interactions/:key/comments/:id', write(async (req, res, _, accountKey) => {
    const { key: entryKey, id } = req.params;
    if (!/^[a-f0-9]{24}$/.test(id) || !await requireEntry(entryKey, res)) {
      if (!res.headersSent) res.status(404).json({ message: 'Comment not found.' });
      return;
    }
    await model.deleteOne({ _id: id, entryKey, accountKey, kind: 'comment' }, { writeConcern: { w: 'majority' } });
    res.json((await readSummary([entryKey], accountKey))[entryKey]);
  }));
}

module.exports = { FeedInteraction, registerFeedInteractions };
