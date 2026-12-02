// Club stories: photos/videos a club publishes through the normal approval steps (a feed request
// marked format 'story'). They live in club.stories and are shown on the Feed for 24 hours.
const STORY_HOURS = 24;
const CACHE_MS = 30 * 1000;
const safeMedia = value => typeof value === 'string' && /^(?:https:\/\/|\/assets\/)[^\s<>"']{1,2035}$/i.test(value);

function activeStories(clubs, now = Date.now()) {
  const since = now - STORY_HOURS * 3600 * 1000;
  return clubs.map(club => {
    const stories = (Array.isArray(club.stories) ? club.stories : []).map(item => {
      const publishedAt = new Date(item?.publishedAt || item?.createdAt || 0).getTime();
      const media = [item?.image, ...(Array.isArray(item?.images) ? item.images : [])].filter(safeMedia).slice(0, 10);
      return { id: Number(item?.requestId) || 0, title: String(item?.title || '').slice(0, 140), publishedAt, media };
    }).filter(story => story.media.length && story.publishedAt >= since && story.publishedAt <= now + 60000)
      .sort((a, b) => a.publishedAt - b.publishedAt)
      .map(story => ({ ...story, publishedAt: new Date(story.publishedAt).toISOString() }));
    return { id: Number(club.id), name: String(club.name || ''), image: safeMedia(club.image) ? club.image : '', stories };
  }).filter(club => club.stories.length)
    .sort((a, b) => Date.parse(b.stories.at(-1).publishedAt) - Date.parse(a.stories.at(-1).publishedAt));
}

function registerClubStories(app, { Club, ensureReady, requireLiveDatabase }) {
  let cached = null;
  app.get('/api/club-stories', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      await ensureReady();
      if (!requireLiveDatabase(res)) return;
      if (!cached || Date.now() - cached.at > CACHE_MS) {
        const clubs = await Club.find({ archivedAt: null }).select('id name image stories').lean();
        cached = { at: Date.now(), clubs: clubs.filter(club => Array.isArray(club.stories) && club.stories.length) };
      }
      res.json({ clubs: activeStories(cached.clubs) });
    } catch (error) {
      console.error('Club stories failed:', error?.name || 'Error');
      res.status(503).json({ message: 'Stories are temporarily unavailable.' });
    }
  });
}

module.exports = { registerClubStories, activeStories, STORY_HOURS };
