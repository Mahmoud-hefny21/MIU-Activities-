// Source of public/pages/ask-ai.html. `npm run build:react` renders this file into it; edit here, not the .html.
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
      <meta name="description" content="Ask questions about MIU student clubs, events, announcements, and applications." />
      <title>{"Ask AI · MIU Activities"}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" data-async-style="" />
      <script src="/assets/js/inline-actions.js?v=20261122csp1" defer></script>
      <noscript>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" />
      </noscript>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css?v=20261202setup" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/pages/ask-ai.css?v=20261202undo1" />
      <link rel="icon" type="image/png" sizes="192x192" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <link rel="apple-touch-icon" href="https://res.cloudinary.com/dksecydgj/image/upload/v1796119910/miu-activities/static/pics/pwa-icon-192.png" />
      <meta name="apple-mobile-web-app-title" content="MIU Activities" />
      <meta name="application-name" content="MIU Activities" />
      <script defer src="/assets/js/pwa-register.js?v=20261130update1"></script>
      <link rel="stylesheet" href="/assets/css/modal-controls.css?v=20261202undo1" />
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
        <main className="app-container ask-ai-page">
          <header className="ask-ai-heading">
            <span className="ask-ai-mark" aria-hidden="true">✦</span>
            {' '}
            <div>
              <p className="ask-ai-eyebrow">YOUR CLUBS, MADE EASIER</p>
              {' '}
              <h1>Ask AI</h1>
              {' '}
              <p>Ask about clubs, events, announcements, and how to use the website.</p>
            </div>
          </header>
          {' '}
          <section className="ask-ai-card" aria-label="Ask AI chat">
            <div className="ask-ai-card-head">
              <div className="ask-ai-assistant-id">
                <span className="ask-ai-avatar" aria-hidden="true">✦</span>
                <span>
                  <strong>Club assistant</strong>
                  <small id="askAiMode">Checking answer mode…</small>
                </span>
              </div>
              {' '}
              <button id="clearChatButton" className="ask-ai-clear" type="button" disabled>New chat</button>
            </div>
            {' '}
            <div id="askAiMessages" className="ask-ai-messages" role="log" aria-live="polite" aria-relevant="additions text">
              <article className="ask-message assistant-message">
                <span className="message-avatar" aria-hidden="true">✦</span>
                {' '}
                <div className="message-body">
                  <p>
                    Hi! I can help you explore the clubs website. Ask me about joining a club, upcoming events, recent announcements, or finding an application.
                  </p>
                </div>
              </article>
            </div>
            {' '}
            <div id="askAiSuggestions" className="ask-ai-suggestions" aria-label="Suggested questions">
              <button type="button" data-question="Which clubs are open to join?">Which clubs can I join?</button>
              {' '}
              <button type="button" data-question="What events are happening this week?">Events this week</button>
              {' '}
              <button type="button" data-question="How do I find my submitted application?">
                Find my application
              </button>
              {' '}
              <button type="button" data-question="What announcements were published recently?">
                Recent announcements
              </button>
            </div>
            {' '}
            <form id="askAiForm" className="ask-ai-form">
              <label className="visually-hidden" htmlFor="askAiInput">Your question</label>
              {' '}
              <textarea id="askAiInput" name="message" rows="1" maxLength="1000" placeholder="Ask a question about clubs, events, or applications…" required />
              {' '}
              <button id="askAiSend" className="primary-btn ask-ai-send" type="submit" aria-label="Send question">
                <span>Send</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m22 2-7 20-4-9-9-4Z"></path>
                  <path d="M22 2 11 13"></path>
                </svg>
              </button>
            </form>
            {' '}
            <p className="ask-ai-disclaimer">
              Answers use published club information. When AI mode is enabled, your question and selected public snippets are sent to OpenAI. Chat history is not saved by this site. Don’t share passwords or private application details.
              {' '}
              <a href="/pages/privacy-policy.html">Privacy Policy</a>
            </p>
          </section>
        </main>
      </div>
      {' '}
      <div id="site-footer"></div>
      <script src="/assets/js/pages/ask-ai.js?v=1" defer></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
    </>
  );
}
