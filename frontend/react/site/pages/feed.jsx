// Source of public/pages/feed.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <link rel="manifest" href="/manifest.webmanifest" />
      <meta charSet="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js?v=20261202setup"></script>
      <script src="/assets/js/public-live-data.js?v=20261201dedupe1"></script>
      <title>{"Community Feed - MIU Activities"}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" data-async-style="" />
      <script src="/assets/js/inline-actions.js?v=20261122csp1" defer></script>
      <noscript>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" />
      </noscript>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202storyreply" />
      <link rel="stylesheet" href="/assets/css/features.css?v=20261202hero5" />
      <link rel="stylesheet" href="/assets/css/event-modal.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/pages/events.css?v=20261202pill1" />
      <link rel="stylesheet" href="/assets/css/pages/feed.css?v=20261202sharemenu" />
      <link rel="stylesheet" href="/assets/css/story-share-card.css?v=20261202sharemenu" />
      <link rel="stylesheet" href="/assets/css/pages/public-listings.css?v=20261202undo1" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <script src="/assets/js/student-feedback.js?v=20261119checkin1" defer></script>
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
      <script src="/assets/js/feed-media.js?v=20261120done1" defer></script>
      <link rel="stylesheet" href="/assets/css/content-pagination.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
    </>
  );
}

export function Body() {
  return (
    <>
      <div className="page-shell">
        <div id="site-header"></div>
        {' '}
        <main className="app-container catalog-page community-feed-page social-feed-page">
          <section className="miu-ref-hero">
            <div className="miu-ref-hero-copy">
              <span className="admin-eyebrow">MIU Hub · Community feed</span>
              {' '}
              <h1 className="miu-ref-hero-title">Feed</h1>
              {' '}
              <p className="miu-ref-hero-sub">Updates from MIU clubs and activities.</p>
            </div>
          </section>
          {' '}
          <section className="community-feed-panel" aria-label="Club community posts">
            <div id="feedStories" className="feed-stories" aria-label="Club stories" hidden></div>
            {' '}
            <div className="community-feed-toolbar" role="group" aria-label="Filter community feed">
              <button className="feed-filter is-active" type="button" data-filter="all" aria-pressed="true">
                All
              </button>
              {' '}
              <button className="feed-filter" type="button" data-filter="announcements" aria-pressed="false">
                Announcements
              </button>
              {' '}
              <details className="feed-filter-menu">
                <summary aria-label="More feed filters">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                    <path d="M4 6h16M7 12h10m-7 6h4"></path>
                  </svg>
                </summary>
                {' '}
                <div>
                  <button className="feed-filter" type="button" data-filter="events" aria-pressed="false">
                    Events
                  </button>
                  {' '}
                  <button className="feed-filter" type="button" data-filter="activities" aria-pressed="false">
                    Activities
                  </button>
                </div>
              </details>
            </div>
            {' '}
            <p id="communityFeedStatus" className="community-feed-status" role="status">
              Loading community updates…
            </p>
            {' '}
            <div id="communityFeedList" className="community-feed-list" aria-live="polite"></div>
          </section>
        </main>
      </div>
      {' '}
      <div id="site-footer"></div>
      {' '}
      <dialog className="feed-discussion" id="feedComments" aria-labelledby="feedCommentsTitle">
        <header className="feed-dialog-heading">
          <h2 id="feedCommentsTitle" tabIndex="-1" autoFocus>Comments</h2>
          {' '}
          <form method="dialog">
            <button className="feed-dialog-close" type="submit" aria-label="Close comments">×</button>
          </form>
        </header>
        {' '}
        <div id="feedCommentList" className="feed-comment-list" aria-live="polite"></div>
        {' '}
        <button id="feedMoreComments" className="secondary-btn" type="button" hidden>Older comments</button>
        {' '}
        <p id="feedCommentStatus" className="feed-interaction-status" role="status"></p>
        {' '}
        <form id="feedCommentForm" className="feed-comment-form" data-no-unsaved="" hidden>
          <label htmlFor="feedCommentText" className="visually-hidden">Write a comment</label>
          {' '}
          <textarea id="feedCommentText" name="body" rows="1" maxLength="1000" placeholder="Add a comment…" required />
          {' '}
          <button className="primary-btn" type="submit">Post</button>
        </form>
      </dialog>
      {' '}
      <dialog className="feed-gallery-dialog" id="feedGallery" aria-labelledby="feedGalleryTitle">
        <header className="feed-dialog-heading">
          <h2 id="feedGalleryTitle">Post photos</h2>
          {' '}
          <form method="dialog">
            <button className="feed-dialog-close" type="submit" aria-label="Close photos">×</button>
          </form>
        </header>
        {' '}
        <img id="feedGalleryImage" alt="" />
        {' '}
        <div className="feed-gallery-controls">
          <button id="feedGalleryPrevious" className="secondary-btn" type="button" aria-label="Previous photo">
            ←
          </button>
          {' '}
          <span id="feedGalleryPosition" aria-live="polite"></span>
          {' '}
          <button id="feedGalleryNext" className="secondary-btn" type="button" aria-label="Next photo">→</button>
        </div>
      </dialog>
      <script src="/assets/js/public-data-cache.js?v=20261014persistent1" defer></script>
      <script src="/assets/js/event-popup-loader.js?v=20261202registration" defer></script>
      <script src="/assets/js/content-pagination.js?v=20261130nomyclubs1" defer></script>
      <script src="/assets/js/story-share-card.js?v=20261202sharemenu" defer></script>
      <script src="/assets/js/story-layout-editor.js?v=20261202sharemenu" defer></script>
      <script src="/assets/js/pages/feed-engagement.js?v=20261202sharemenu" defer></script>
      <script src="/assets/js/saved-content.js?v=20261202toast2" defer></script>
      <script src="/assets/js/pages/feed-stories.js?v=20261202sharemenu" defer></script>
      <script src="/assets/js/pages/feed.js?v=20261203logotile5" defer></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
