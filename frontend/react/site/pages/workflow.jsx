// Source of public/pages/workflow.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const htmlProps = { "lang": "en" };

export function Head() {
  return (
    <>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <title>{"Request workflow · MIU Activities"}</title>
      <script src="/assets/js/shared.js?v=20261203advisor1"></script>
      <script src="/assets/js/search-text.js?v=20261202search1"></script>
      <script src="/assets/js/site-loading.js"></script>
      <link rel="stylesheet" href="/assets/css/base.css?v=20261203touch1" />
      <link rel="stylesheet" href="/assets/css/responsive.css" />
      <link rel="stylesheet" href="/assets/css/dark.css?v=20261202load1" />
      <link rel="stylesheet" href="/assets/css/pages/workflow.css?v=20261202media1" />
      <script src="/assets/js/theme.js?v=20261202logo4" defer></script>
      <script src="/assets/js/layout.js?v=20261203textCase1" defer></script>
      <script src="/assets/js/cloudinary-upload.js?v=20261123formats1" defer></script>
      <script src="/assets/js/workflow-ui.js?v=20261203textCase1" defer></script>
      <link rel="stylesheet" href="/assets/css/site-polish.css?v=20261202undo1" />
      <link rel="stylesheet" href="/assets/css/redesign.css?v=20261203media6" />
    </>
  );
}

export function Body() {
  return (
    <>
      <div id="site-header"></div>
      <main className="app-container workflow-page">
        <a href="/club-dashboard" className="secondary-btn" data-history-back="">Back to dashboard</a>
        <h1>Request workflow</h1>
        <p>Review approvals, instructions and requested corrections.</p>
        <div id="workflowWorkspace" aria-live="polite"><p>Loading your requests…</p></div>
      </main>
      <div id="site-footer"></div>
    </>
  );
}
