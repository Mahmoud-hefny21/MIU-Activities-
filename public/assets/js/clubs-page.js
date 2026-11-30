// /clubs serves the Home shell; this switches it to the club directory before first paint.
if (location.pathname.replace(/\/+$/, '') === '/clubs') document.documentElement.classList.add('clubs-page');
