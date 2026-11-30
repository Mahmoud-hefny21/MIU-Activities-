(function () {
  const list = document.getElementById('communityFeedList');
  const discussion = document.getElementById('feedComments');
  if (!list || !discussion) return;
  const comments = document.getElementById('feedCommentList');
  const form = document.getElementById('feedCommentForm');
  const commentInput = document.getElementById('feedCommentText');
  const commentStatus = document.getElementById('feedCommentStatus');
  const more = document.getElementById('feedMoreComments');
  const endpoint = '/api/feed-interactions';
  const summaries = new Map();
  const escapeHtml = window.MiuUI.escapeHtml;
  let refreshId = 0;
  let thread;
  let commentDraft;

  async function request(url, options) {
    const response = await fetch(url, { cache: 'no-store', credentials: 'same-origin', ...options });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.message || 'Feed interactions are temporarily unavailable.');
      error.status = response.status;
      throw error;
    }
    return data;
  }

  function notice(element, message, signIn = false) {
    element.textContent = message;
    if (signIn) {
      const link = document.createElement('a');
      const redirect = location.pathname + location.search + location.hash;
      link.href = '/pages/applicant-login.html?redirect=' + encodeURIComponent(redirect);
      link.textContent = 'Sign in';
      element.append(' ', link);
    }
  }

  function paintSummary(key, summary) {
    summaries.set(key, summary);
    for (const card of list.querySelectorAll('[data-feed-key]')) {
      if (card.dataset.feedKey !== key) continue;
      const like = card.querySelector('[data-feed-action="like"]');
      like.setAttribute('aria-pressed', String(summary.liked));
      like.setAttribute('aria-label', `Like post, ${summary.likes} ${summary.likes === 1 ? 'like' : 'likes'}`);
      like.querySelector('span').textContent = String(summary.likes);
      card.querySelector('[data-comment-count]').textContent = String(summary.comments);
      card.querySelector('[data-feed-action="comments"]')?.setAttribute('aria-label', `${summary.comments} ${summary.comments === 1 ? 'comment' : 'comments'}`);
    }
  }

  async function refresh() {
    const keys = [...new Set([...list.querySelectorAll('[data-feed-key]')].map(card => card.dataset.feedKey))];
    const generation = ++refreshId;
    for (const key of keys) if (summaries.has(key)) paintSummary(key, summaries.get(key));
    if (!keys.length) return;
    try {
      const data = await request(`${endpoint}?entries=${encodeURIComponent(keys.join(','))}`);
      if (generation === refreshId) Object.entries(data.entries).forEach(([key, summary]) => paintSummary(key, summary));
    } catch { /* Leave the post readable when interaction data is unavailable. */ }
  }

  function updateSummary(key, summary) {
    refreshId += 1;
    paintSummary(key, summary);
  }

  async function toggleLike(card, button) {
    const key = card.dataset.feedKey;
    const feedback = card.querySelector('.feed-interaction-status');
    button.disabled = true;
    notice(feedback, '');
    try {
      const liked = button.getAttribute('aria-pressed') !== 'true';
      const summary = await request(`${endpoint}/${key}/like`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ liked })
      });
      updateSummary(key, summary);
    } catch (error) {
      if (error.status === 401) { goToLogin(); return; }
      notice(feedback, error.message);
    }
    finally { button.disabled = false; }
  }

  async function share(card, copyOnly) {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set('entry', card.dataset.feedKey);
    const feedback = card.querySelector('.feed-interaction-status');
    if (!copyOnly && navigator.share) {
      try {
        await navigator.share({ title: card.querySelector('.feed-timeline-title')?.textContent || 'MIU Activities', url: url.href });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url.href);
      notice(feedback, 'Post link copied.');
    } catch {
      const input = document.createElement('input');
      input.value = url.href;
      input.readOnly = true;
      input.setAttribute('aria-label', 'Post link');
      feedback.replaceChildren(input);
      input.select();
    }
  }

  async function loadComments(state, page = 1) {
    more.disabled = true;
    try {
      const data = await request(`${endpoint}/${state.key}/comments?page=${page}`);
      if (thread !== state) return;
      const html = data.comments.map(comment => `
        <article class="feed-comment">
          <div><strong>${escapeHtml(comment.displayName || 'MIU student')}</strong><p>${escapeHtml(comment.body)}</p></div>
          ${comment.canDelete ? `<button type="button" data-delete-comment="${escapeHtml(comment.id)}">Delete</button>` : ''}
        </article>`).join('');
      if (page === 1) comments.innerHTML = html;
      else comments.insertAdjacentHTML('beforeend', html);
      state.page = page;
      more.hidden = !data.hasMore;
      form.hidden = false;
      notice(commentStatus, comments.children.length ? '' : 'Be the first to comment.');
    } catch (error) {
      if (thread !== state) return;
      if (error.status === 401) { discussion.close(); goToLogin(); return; }
      notice(commentStatus, error.message);
    } finally { more.disabled = false; }
  }

  function openComments(card) {
    const state = { key: card.dataset.feedKey, page: 1 };
    thread = state;
    comments.replaceChildren();
    form.reset();
    form.hidden = true;
    commentDraft = null;
    more.hidden = true;
    notice(commentStatus, 'Loading comments…');
    discussion.showModal();
    void loadComments(state);
  }

  // Signed-out visitors go straight to the login page (and come back here after).
  const goToLogin = () => {
    const redirect = location.pathname + location.search + location.hash;
    location.href = '/pages/applicant-login.html?redirect=' + encodeURIComponent(redirect);
  };
  const signedIn = async () => {
    try {
      const session = await (window.__miuAccountSessionRequest?.() || fetch('/api/site/account-session', { cache: 'no-store' }).then(r => r.json()));
      return session?.authenticated === true;
    } catch { return true; } // If the check fails, let the action try and handle a 401 itself.
  };

  list.addEventListener('click', async event => {
    const button = event.target.closest('[data-feed-action]');
    if (!button) return;
    const card = button.closest('[data-feed-key]');
    if (['like', 'comments', 'share'].includes(button.dataset.feedAction) && !await signedIn()) { goToLogin(); return; }
    switch (button.dataset.feedAction) {
      case 'like': void toggleLike(card, button); break;
      case 'comments': openComments(card); break;
      case 'share': void share(card, false); break;
      case 'copy': void share(card, true); button.closest('details').open = false; break;
    }
  });
  more.addEventListener('click', () => { if (thread) void loadComments(thread, thread.page + 1); });
  discussion.addEventListener('close', () => { thread = null; });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const state = thread;
    const body = commentInput.value.trim();
    if (!state || !body) return;
    const submit = form.querySelector('button[type="submit"]');
    if (!commentDraft || commentDraft.body !== body) {
      const requestId = crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(18)), byte => byte.toString(16).padStart(2, '0')).join('');
      commentDraft = { body, requestId };
    }
    submit.disabled = true;
    notice(commentStatus, '');
    try {
      const summary = await request(`${endpoint}/${state.key}/comments`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(commentDraft)
      });
      updateSummary(state.key, summary);
      if (thread !== state) return;
      commentInput.value = '';
      commentDraft = null;
      await loadComments(state);
    } catch (error) { if (thread === state) notice(commentStatus, error.message, error.status === 401); }
    finally { submit.disabled = false; }
  });
  comments.addEventListener('click', async event => {
    const button = event.target.closest('[data-delete-comment]');
    const state = thread;
    if (!button || !state) return;
    button.disabled = true;
    try {
      const summary = await request(`${endpoint}/${state.key}/comments/${button.dataset.deleteComment}`, { method: 'DELETE' });
      updateSummary(state.key, summary);
      if (thread === state) await loadComments(state);
    } catch (error) { if (thread === state) notice(commentStatus, error.message, error.status === 401); }
    finally { button.disabled = false; }
  });
  window.addEventListener('miu:account-session-changed', () => { summaries.clear(); void refresh(); });
  window.FeedEngagement = { refresh, request, notice };
})();
