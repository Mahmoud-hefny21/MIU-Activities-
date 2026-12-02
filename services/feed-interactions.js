const { createHash } = require('node:crypto');
const documents = require('../database/document');
const { feedEntryKey, parseFeedEntryKey } = require('./feed-entry');

const schema = new documents.Schema({
  entryKey: { type: String, required: true, maxlength: 64 },
  accountKey: { type: String, required: true, maxlength: 24 },
  kind: { type: String, required: true, enum: ['like', 'comment'] },
  displayName: { type: String, maxlength: 80 },
  body: { type: String, maxlength: 1000 }
}, { timestamps: true });
schema.index({ entryKey: 1, kind: 1, createdAt: -1, _id: -1 });
schema.index({ accountKey: 1, kind: 1, entryKey: 1 });

const FeedInteraction = require('../database').bindModel(documents.models.FeedInteraction || documents.model('FeedInteraction', schema));
const commentPageSize = 20;
const actorKey = account => /^[0-9a-f]{24}$/.test(String(account?._id)) ? String(account._id) : '';
const interactionId = (...parts) => createHash('sha256').update(JSON.stringify(parts)).digest('hex').slice(0, 24);

function registerFeedInteractions(app, { Club, ensureReady, requireLiveDatabase, getStudentAccount, sameOrigin, model = FeedInteraction,
  isAdminSessionValid = async () => false, getStaffAccount = async () => null, StudentAccount = null, AccountPhoto = null }) {
  // Moderators (admin and software development) may remove any comment. Checked on the server for every request.
  async function isModerator(req, res) {
    try {
      if (await isAdminSessionValid(req, res)) return true;
      return ['admin', 'software_development'].includes((await getStaffAccount(req, res))?.role);
    } catch { return false; }
  }
  // Commenter profile: full name and account photo when available; never the address itself.
  async function profiles(accountKeys) {
    const result = new Map();
    if (!StudentAccount || !accountKeys.length) return result;
    try {
      const accounts = await StudentAccount.find({ _id: { $in: accountKeys } }).select('_id name email').lean();
      const addresses = accounts.map(account => String(account.email || '').toLowerCase());
      const photos = AccountPhoto && accounts.length ? await AccountPhoto.find({ email: { $in: addresses } }).select('email url').lean() : [];
      const photoBy = new Map(photos.map(photo => [String(photo.email).toLowerCase(), photo.url || '']));
      accounts.forEach((account, index) => result.set(String(account._id), {
        name: String(account.name || '').trim().slice(0, 80), photo: photoBy.get(addresses[index]) || ''
      }));
    } catch { /* Comments stay readable with their stored display name. */ }
    return result;
  }
  const validBody = value => {
    const body = typeof value === 'string' ? value.trim() : '';
    return body && body.length <= 1000 ? body : '';
  };
  const safe = handler => async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      await ensureReady();
      if (requireLiveDatabase(res)) await handler(req, res);
    } catch (error) {
      // Message and code location only (never request data), so a failure can be traced to its line.
      const where = String(error?.stack || '').split('\n').find(line => /services|database/.test(line))?.trim() || '';
      console.error('Feed interaction failed:', error?.code || error?.name, `${req.method} ${req.route?.path || ''}`, String(error?.message || '').slice(0, 200), where.replace(/\(.*[\\/]/, '(').slice(0, 160));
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
    const club = await Club.findOne({ id: clubId, archivedAt: null }).select(`id name image updatedAt ${collection}`).lean();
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
    // Ignore any row for a post that was not asked for instead of failing the whole request.
    for (const row of groups) { const summary = byKey[row?._id?.entryKey]; if (summary) summary[row._id.kind === 'like' ? 'likes' : 'comments'] = row.count; }
    for (const like of likes) { const summary = byKey[like?.entryKey]; if (summary) summary.liked = true; }
    return byKey;
  }
  async function saveOnce(record) {
    try {
      await model.updateOne({ _id: record._id }, { $setOnInsert: record }, { upsert: true, runValidators: true });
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
    else await model.deleteOne(record);
    res.json((await readSummary([entryKey], accountKey))[entryKey]);
  }));

  app.get('/api/feed-interactions/:key/comments', safe(async (req, res) => {
    const accountKey = actorKey(await getStudentAccount(req, res));
    const moderator = await isModerator(req, res);
    if (!accountKey && !moderator) return res.status(401).json({ message: 'Sign in with your MIU account to read comments.' });
    const entryKey = req.params.key;
    if (!await requireEntry(entryKey, res)) return;
    const page = Math.max(1, Math.min(10000, Number.parseInt(req.query.page, 10) || 1));
    const rows = await model.find({ entryKey, kind: 'comment' }).sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * commentPageSize).limit(commentPageSize + 1).lean();
    const visible = rows.slice(0, commentPageSize);
    const people = await profiles([...new Set(visible.map(comment => comment.accountKey))]);
    res.json({ comments: visible.map(comment => {
      const own = Boolean(accountKey) && comment.accountKey === accountKey, person = people.get(comment.accountKey);
      const edited = comment.updatedAt && comment.createdAt && new Date(comment.updatedAt) - new Date(comment.createdAt) > 1000;
      return { id: String(comment._id), displayName: person?.name || comment.displayName, photo: person?.photo || '', body: comment.body,
        createdAt: comment.createdAt, ...(edited ? { editedAt: comment.updatedAt } : {}), own, canEdit: own, canDelete: own || moderator };
    }), hasMore: rows.length > commentPageSize, moderator });
  }));

  app.post('/api/feed-interactions/:key/comments', write(async (req, res, account, accountKey) => {
    const body = validBody(req.body?.body);
    const requestId = req.body?.requestId;
    if (!body || body.length > 1000 || typeof requestId !== 'string' || !/^[0-9a-f-]{36}$/.test(requestId)) {
      return res.status(400).json({ message: 'Enter a comment of 1–1,000 characters.' });
    }
    const entryKey = req.params.key;
    if (!await requireEntry(entryKey, res)) return;
    const displayName = String(account.name || '').trim().split(/\s+/)[0].replace(/@.*/, '').slice(0, 80) || 'MIU student';
    await saveOnce({ _id: interactionId(entryKey, accountKey, 'comment', requestId), entryKey, accountKey, kind: 'comment', body, displayName });
    res.json({ ...(await readSummary([entryKey], accountKey))[entryKey], message: 'Comment posted.' });
  }));

  app.patch('/api/feed-interactions/:key/comments/:id', write(async (req, res, _, accountKey) => {
    const { key: entryKey, id } = req.params;
    const body = validBody(req.body?.body);
    if (!body) return res.status(400).json({ message: 'Enter a comment of 1–1,000 characters.' });
    if (!/^[a-f0-9]{24}$/.test(id) || !await requireEntry(entryKey, res)) {
      if (!res.headersSent) res.status(404).json({ message: 'Comment not found.' });
      return;
    }
    const comment = await model.findOne({ _id: id, entryKey, kind: 'comment' }).select('accountKey').lean();
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });
    if (comment.accountKey !== accountKey) return res.status(403).json({ message: 'You can only edit your own comments.' });
    await model.updateOne({ _id: id, entryKey, accountKey, kind: 'comment' }, { $set: { body } }, { runValidators: true });
    res.json({ message: 'Comment updated.', comment: { id, body } });
  }));

  // Authors delete their own comments; moderators may delete any. Ownership is checked here, not in the browser.
  app.delete('/api/feed-interactions/:key/comments/:id', safe(async (req, res) => {
    if (!sameOrigin(req)) return res.status(403).json({ message: 'Reload the Feed and try again.' });
    const moderator = await isModerator(req, res);
    const accountKey = actorKey(await getStudentAccount(req, res));
    if (!accountKey && !moderator) return res.status(401).json({ message: 'Sign in with your MIU account to interact with posts.' });
    const { key: entryKey, id } = req.params;
    if (!/^[a-f0-9]{24}$/.test(id) || !await requireEntry(entryKey, res)) {
      if (!res.headersSent) res.status(404).json({ message: 'Comment not found.' });
      return;
    }
    const comment = await model.findOne({ _id: id, entryKey, kind: 'comment' }).select('accountKey').lean();
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });
    if (comment.accountKey !== accountKey && !moderator) return res.status(403).json({ message: 'You can only delete your own comments.' });
    await model.deleteOne({ _id: id, entryKey, kind: 'comment', ...(moderator ? {} : { accountKey }) });
    res.json({ ...(await readSummary([entryKey], accountKey))[entryKey], message: 'Comment deleted.' });
  }));
}

module.exports = { FeedInteraction, registerFeedInteractions };
