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
    for (const card of document.querySelectorAll('#communityFeedList [data-feed-key], #feedPostViewBody [data-feed-key]')) {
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

  function postUrl(card) {
    if (card.dataset.universityContentId) {
      return new URL(`/pages/miu-hub.html#post-${card.dataset.universityContentId}`, location.origin);
    }
    const url = new URL('/pages/feed.html', location.origin);
    url.searchParams.set('entry', card.dataset.feedKey);
    return url;
  }

  async function share(card, copyOnly) {
    const url = postUrl(card);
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

  const shareDialog = document.createElement('dialog');
  shareDialog.className = 'feed-share-dialog';
  shareDialog.setAttribute('aria-labelledby', 'feedShareTitle');
  shareDialog.innerHTML = `<header>
      <div><h2 id="feedShareTitle" tabindex="-1" autofocus>Share post</h2><p data-share-title></p></div>
      <form method="dialog"><button type="submit" aria-label="Close share options">&times;</button></form>
    </header>
    <div class="feed-share-options">
      <button type="button" data-share-story hidden><strong>Share to story</strong><small>Edit the layout before publishing</small></button>
      <button type="button" data-share-device hidden><strong>Share via device</strong><small>Choose an app</small></button>
      <button type="button" data-share-copy><strong>Copy link</strong></button>
      <a data-share-email><strong>Email</strong></a>
    </div>`;
  document.body.append(shareDialog);
  const shareStory = shareDialog.querySelector('[data-share-story]');
  const shareDevice = shareDialog.querySelector('[data-share-device]');
  const shareEmail = shareDialog.querySelector('[data-share-email]');
  let selectedShare;

  async function openShare(card) {
    const entry = card.dataset.feedKey;
    const universityId = card.dataset.universityContentId;
    const title = card.querySelector('.feed-timeline-title')?.textContent || 'MIU Activities';
    const selection = { card, entry, universityId, target: null };
    selectedShare = selection;
    shareDialog.querySelector('[data-share-title]').textContent = title;
    shareStory.hidden = true;
    shareDevice.hidden = typeof navigator.share !== 'function';
    shareEmail.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(postUrl(card).href)}`;
    shareDialog.showModal();
    if (!window.MiuStoryLayoutEditor) return;
    try {
      const query = new URLSearchParams(universityId ? { universityId } : { entry });
      const target = await request('/api/story-share-target?' + query);
      if (!shareDialog.open || selectedShare !== selection || !target.item) return;
      selection.target = target;
      shareStory.hidden = false;
    } catch { /* Link sharing remains available when this post cannot be published to a story. */ }
  }

  shareDevice.addEventListener('click', () => { shareDialog.close(); void share(selectedShare.card, false); });
  shareDialog.querySelector('[data-share-copy]').addEventListener('click', () => { shareDialog.close(); void share(selectedShare.card, true); });
  shareEmail.addEventListener('click', () => shareDialog.close());
  shareStory.addEventListener('click', () => {
    const { target, card, entry, universityId } = selectedShare;
    if (!target) return;
    shareDialog.close();
    window.MiuStoryLayoutEditor.open(target.item, target.author, async layout => {
      const payload = universityId ? { shareId: Number(universityId), layout } : { entry, layout };
      await request(universityId ? '/api/miu-events/stories' : '/api/club/stories/share', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      notice(card.querySelector('.feed-interaction-status'), 'Published to your story.');
      void window.MiuFeedStories?.reload();
    });
  });

  const initials = name => String(name || 'MIU').trim().split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase() || 'M';
  function when(value) {
    const time = new Date(value);
    if (Number.isNaN(time.getTime())) return '';
    const seconds = Math.round((Date.now() - time) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
    if (seconds < 7 * 86400) return `${Math.floor(seconds / 86400)} d ago`;
    return time.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: time.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
  }
  const heartIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.4C1.5 7.9 3.6 4.5 7 4.5c2 0 3.6 1.1 5 2.9 1.4-1.8 3-2.9 5-2.9 3.4 0 5.5 3.4 4.3 6.6-1.8 4.8-9.3 9.4-9.3 9.4Z"/></svg>';
  // Instagram-style comment: avatar, name + text, a small row (time · likes · Reply · Edit · Delete)
  // and a heart on the right. Replies sit indented under their top comment.
  function renderComment(comment, parentId) {
    const name = comment.displayName || 'MIU student';
    const avatar = comment.photo && /^https:\/\//.test(comment.photo)
      ? `<img class="feed-comment-avatar" src="${escapeHtml(comment.photo)}" alt="" loading="lazy">`
      : `<span class="feed-comment-avatar" aria-hidden="true">${escapeHtml(initials(name))}</span>`;
    const stamp = comment.createdAt ? `<time datetime="${escapeHtml(new Date(comment.createdAt).toISOString())}" title="${escapeHtml(new Date(comment.createdAt).toLocaleString())}">${escapeHtml(when(comment.createdAt))}</time>` : '';
    const likes = Number(comment.likes) || 0;
    const actions = [stamp,
      comment.editedAt ? '<span class="feed-comment-edited">edited</span>' : '',
      `<span class="feed-comment-likes" data-comment-likes${likes ? '' : ' hidden'}>${likes} ${likes === 1 ? 'like' : 'likes'}</span>`,
      `<button type="button" data-reply-comment="${escapeHtml(parentId || comment.id)}" data-reply-name="${escapeHtml(name.split(/\s+/)[0])}">Reply</button>`,
      comment.canEdit ? `<button type="button" data-edit-comment="${escapeHtml(comment.id)}">Edit</button>` : '',
      comment.canDelete ? `<button type="button" class="is-danger" data-delete-comment="${escapeHtml(comment.id)}">${comment.own ? 'Delete' : 'Remove'}</button>` : ''].join('');
    return `
        <article class="feed-comment${parentId ? ' is-reply' : ''}" data-comment-id="${escapeHtml(comment.id)}">
          ${avatar}
          <div class="feed-comment-main">
            <p class="feed-comment-text"><strong>${escapeHtml(name)}</strong>${comment.own ? '<span class="feed-comment-you">You</span>' : ''} <span class="feed-comment-body">${escapeHtml(comment.body)}</span></p>
            <div class="feed-comment-actions">${actions}</div>
          </div>
          <button type="button" class="feed-comment-heart" data-heart-comment="${escapeHtml(comment.id)}" aria-pressed="${comment.liked ? 'true' : 'false'}" aria-label="Like comment">${heartIcon}</button>
        </article>`;
  }
  function renderThread(comment, open) {
    const replies = comment.replies || [];
    const toggle = replies.length ? `<button type="button" class="feed-replies-toggle" data-toggle-replies aria-expanded="${open}"><span aria-hidden="true"></span>${open ? 'Hide replies' : `View replies (${replies.length})`}</button>` : '';
    return `<div class="feed-comment-thread" data-thread-id="${escapeHtml(comment.id)}" data-likes="${Number(comment.likes) || 0}" data-order="${Date.parse(comment.createdAt) || 0}">${renderComment(comment)}
      ${toggle}<div class="feed-comment-replies"${open ? '' : ' hidden'}>${replies.map(reply => renderComment(reply, comment.id)).join('')}</div></div>`;
  }

  async function loadComments(state, page = 1) {
    more.disabled = true;
    try {
      const data = await request(`${endpoint}/${state.key}/comments?page=${page}`);
      if (thread !== state) return;
      state.open ||= new Set();
      const html = data.comments.map(comment => renderThread(comment, state.open.has(comment.id))).join('');
      if (page === 1) comments.innerHTML = html;
      else comments.insertAdjacentHTML('beforeend', html);
      if (sortSelect.value !== 'newest') sortSelect.dispatchEvent(new Event('change'));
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
    setReplyTarget(null);
    more.hidden = true;
    notice(commentStatus, 'Loading comments…');
    void paintMyAvatar();
    discussion.showModal();
    void loadComments(state);
  }

  // Sort, like Instagram's "For you": newest first or most liked first (the loaded comments).
  const sortSelect = document.createElement('select');
  sortSelect.className = 'feed-comment-sort';
  sortSelect.setAttribute('aria-label', 'Sort comments');
  sortSelect.innerHTML = '<option value="newest">Newest</option><option value="top">Most liked</option>';
  discussion.querySelector('.feed-dialog-heading h2')?.after(sortSelect);
  sortSelect.addEventListener('change', () => {
    const threads = [...comments.querySelectorAll(':scope > .feed-comment-thread')];
    const score = el => sortSelect.value === 'top' ? Number(el.dataset.likes || 0) : Number(el.dataset.order || 0);
    threads.sort((a, b) => score(b) - score(a) || Number(b.dataset.order) - Number(a.dataset.order));
    comments.append(...threads);
  });
  // The signed-in person's photo (or initials) beside the comment box.
  const myAvatar = document.createElement('span');
  myAvatar.className = 'feed-comment-avatar feed-comment-me';
  myAvatar.setAttribute('aria-hidden', 'true');
  form.prepend(myAvatar);
  async function paintMyAvatar() {
    try {
      const session = await (window.__miuAccountSessionRequest?.() || fetch('/api/site/account-session', { cache: 'no-store' }).then(r => r.json()));
      const person = session || {};
      const photo = (await window.loadAccountPhoto?.().catch(() => null))?.url || '';
      if (/^https:\/\//.test(photo)) myAvatar.innerHTML = `<img src="${escapeHtml(photo)}" alt="">`;
      else myAvatar.textContent = initials(person.name || person.displayName || 'You');
    } catch { myAvatar.textContent = 'You'.charAt(0); }
  }

  // Replying: a small "Replying to Name ×" bar above the box; the reply joins that comment's thread.
  let replyTarget = null;
  const replyBar = document.createElement('div');
  replyBar.className = 'feed-reply-bar';
  replyBar.hidden = true;
  replyBar.innerHTML = '<span></span><button type="button" aria-label="Cancel reply">&times;</button>';
  form.before(replyBar);
  function setReplyTarget(target) {
    replyTarget = target;
    replyBar.hidden = !target;
    replyBar.querySelector('span').textContent = target ? `Replying to ${target.name}` : '';
    commentInput.placeholder = target ? `Reply to ${target.name}…` : 'Add a comment…';
  }
  replyBar.querySelector('button').addEventListener('click', () => {
    if (replyTarget && commentInput.value.trim() === `@${replyTarget.name}`) commentInput.value = '';
    setReplyTarget(null);
    commentInput.focus();
  });
  // Quick emoji row, like Instagram, inserted where the cursor is.
  const emojiRow = document.createElement('div');
  emojiRow.className = 'feed-emoji-row';
  emojiRow.setAttribute('aria-label', 'Add an emoji');
  emojiRow.innerHTML = ['❤️', '🙌', '🔥', '👏', '😢', '😍', '😮', '😂'].map(emoji => `<button type="button" aria-label="Add ${emoji}">${emoji}</button>`).join('');
  form.before(emojiRow);
  emojiRow.addEventListener('click', event => {
    const emoji = event.target.closest('button')?.textContent;
    if (!emoji) return;
    const start = commentInput.selectionStart ?? commentInput.value.length, finish = commentInput.selectionEnd ?? start;
    commentInput.setRangeText(emoji, start, finish, 'end');
    commentInput.focus();
  });
  const syncFormParts = () => { emojiRow.hidden = form.hidden; if (form.hidden) replyBar.hidden = true; };
  new MutationObserver(syncFormParts).observe(form, { attributes: true, attributeFilter: ['hidden'] });
  syncFormParts();
  // Enter posts (Shift+Enter for a new line), like Instagram.
  commentInput.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); form.requestSubmit(); }
  });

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

  // Cards in the Feed and in the single-post view share these buttons.
  document.addEventListener('click', async event => {
    const button = event.target.closest('#communityFeedList [data-feed-action], #feedPostViewBody [data-feed-action]');
    if (!button) return;
    const card = button.closest('[data-feed-index]');
    if (!card) return;
    // Comments: the server decides (students and moderators may read); a 401 sends the visitor to sign in.
    if (button.dataset.feedAction === 'like' && !await signedIn()) { goToLogin(); return; }
    switch (button.dataset.feedAction) {
      case 'like': void toggleLike(card, button); break;
      case 'comments': openComments(card); break;
      case 'share': void openShare(card); break;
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
    const parentId = replyTarget?.id;
    if (!commentDraft || commentDraft.body !== body || commentDraft.parentId !== parentId) {
      const requestId = crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(18)), byte => byte.toString(16).padStart(2, '0')).join('');
      commentDraft = { body, requestId, ...(parentId ? { parentId } : {}) };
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
      if (parentId) (state.open ||= new Set()).add(parentId);
      setReplyTarget(null);
      await loadComments(state);
    } catch (error) { if (thread === state) notice(commentStatus, error.message, error.status === 401); }
    finally { submit.disabled = false; }
  });
  // Edit (inline) and delete (with confirmation) on a comment. The server enforces who may do either.
  comments.addEventListener('click', async event => {
    const state = thread;
    if (!state) return;
    const toggle = event.target.closest('[data-toggle-replies]');
    if (toggle) {
      const threadEl = toggle.closest('.feed-comment-thread');
      const box = threadEl.querySelector('.feed-comment-replies');
      const opening = box.hidden;
      box.hidden = !opening;
      toggle.setAttribute('aria-expanded', String(opening));
      toggle.lastChild.textContent = opening ? 'Hide replies' : `View replies (${box.children.length})`;
      (state.open ||= new Set())[opening ? 'add' : 'delete'](threadEl.dataset.threadId);
      return;
    }
    const article = event.target.closest('.feed-comment');
    const id = article?.dataset.commentId;
    const target = event.target.closest('button');
    if (!article || !id || !target) return;
    if (target.dataset.replyComment !== undefined) {
      if (!await signedIn()) { goToLogin(); return; }
      const name = target.dataset.replyName || 'MIU student';
      setReplyTarget({ id: target.dataset.replyComment, name });
      if (!commentInput.value.trim()) commentInput.value = `@${name} `;
      commentInput.focus();
      commentInput.setSelectionRange(commentInput.value.length, commentInput.value.length);
      return;
    }
    if (target.dataset.heartComment !== undefined) {
      if (!await signedIn()) { goToLogin(); return; }
      const liked = target.getAttribute('aria-pressed') !== 'true';
      const count = article.querySelector('[data-comment-likes]');
      target.disabled = true;
      try {
        const result = await request(`${endpoint}/${state.key}/comments/${id}/like`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ liked })
        });
        target.setAttribute('aria-pressed', String(result.liked));
        count.textContent = `${result.likes} ${result.likes === 1 ? 'like' : 'likes'}`;
        count.hidden = !result.likes;
      } catch (error) { if (thread === state) notice(commentStatus, error.message, error.status === 401); }
      finally { target.disabled = false; }
      return;
    }
    const main = article.querySelector('.feed-comment-main');
    const body = article.querySelector('.feed-comment-body');

    if (target.dataset.editComment !== undefined) {
      if (article.querySelector('.feed-comment-editor')) return;
      const editor = document.createElement('form');
      editor.className = 'feed-comment-editor';
      editor.dataset.noUnsaved = '';
      editor.innerHTML = '<label class="visually-hidden" for="feedEdit-' + escapeHtml(id) + '">Edit comment</label>'
        + '<textarea id="feedEdit-' + escapeHtml(id) + '" rows="2" maxlength="1000" required></textarea>'
        + '<div class="feed-comment-actions"><button type="submit" class="is-primary">Save</button><button type="button" data-cancel-edit>Cancel</button></div>';
      editor.querySelector('textarea').value = body.textContent;
      body.parentElement.hidden = true;
      article.querySelector('.feed-comment-actions').hidden = true;
      main.append(editor);
      editor.querySelector('textarea').focus();
      editor.addEventListener('submit', async submitEvent => {
        submitEvent.preventDefault();
        const text = editor.querySelector('textarea').value.trim();
        if (!text) { notice(commentStatus, 'A comment cannot be empty.'); return; }
        const save = editor.querySelector('[type="submit"]');
        save.disabled = true;
        try {
          const result = await request(`${endpoint}/${state.key}/comments/${id}`, {
            method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ body: text })
          });
          if (thread !== state) return;
          body.textContent = result.comment?.body || text;
          if (!article.querySelector('.feed-comment-edited')) article.querySelector('.feed-comment-actions time')?.insertAdjacentHTML('afterend', '<span class="feed-comment-edited">edited</span>');
          editor.remove();
          body.parentElement.hidden = false;
          article.querySelector('.feed-comment-actions').hidden = false;
          notice(commentStatus, '');
        } catch (error) { if (thread === state) notice(commentStatus, error.message, error.status === 401); }
        finally { save.disabled = false; }
      });
      return;
    }
    if (target.dataset.cancelEdit !== undefined) {
      article.querySelector('.feed-comment-editor')?.remove();
      body.parentElement.hidden = false;
      article.querySelector('.feed-comment-actions').hidden = false;
      return;
    }
    if (target.dataset.deleteComment !== undefined) {
      if (article.querySelector('.feed-comment-confirm')) return;
      const confirmBox = document.createElement('div');
      confirmBox.className = 'feed-comment-confirm';
      confirmBox.setAttribute('role', 'alertdialog');
      confirmBox.setAttribute('aria-label', 'Confirm deletion');
      confirmBox.innerHTML = '<span>Delete this comment? This cannot be undone.</span>'
        + '<button type="button" class="is-danger" data-confirm-delete>Delete</button><button type="button" data-cancel-delete>Cancel</button>';
      main.append(confirmBox);
      confirmBox.querySelector('[data-cancel-delete]').focus();
      return;
    }
    if (target.dataset.cancelDelete !== undefined) { article.querySelector('.feed-comment-confirm')?.remove(); return; }
    if (target.dataset.confirmDelete !== undefined) {
      target.disabled = true;
      try {
        const summary = await request(`${endpoint}/${state.key}/comments/${id}`, { method: 'DELETE' });
        updateSummary(state.key, summary);
        if (thread !== state) return;
        const threadEl = article.closest('.feed-comment-thread');
        if (!article.classList.contains('is-reply') && threadEl) threadEl.remove();
        else {
          article.remove();
          const box = threadEl?.querySelector('.feed-comment-replies'), toggle = threadEl?.querySelector('[data-toggle-replies]');
          if (box && !box.children.length) toggle?.remove();
          else if (toggle) toggle.lastChild.textContent = box.hidden ? `View replies (${box.children.length})` : 'Hide replies';
        }
        notice(commentStatus, comments.children.length ? '' : 'Be the first to comment.');
      } catch (error) {
        if (thread === state) notice(commentStatus, error.message, error.status === 401);
        target.disabled = false;
      }
    }
  });
  window.addEventListener('miu:account-session-changed', () => { summaries.clear(); void refresh(); });
  window.FeedEngagement = { refresh, request, notice };
})();
