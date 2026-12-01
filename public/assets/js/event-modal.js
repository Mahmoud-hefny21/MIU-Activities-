(function () {
  const modal = document.getElementById('eventModal');
  if (!modal) return;

  const image = document.getElementById('eventModalImage');
  const club = document.getElementById('eventModalClub');
  const title = document.getElementById('eventModalTitle');
  const meta = document.getElementById('eventModalMeta');
  let attendance = document.getElementById('eventModalAttendance');
  const description = document.getElementById('eventModalDescription');
  if (!attendance) {
    attendance = document.createElement('p'); attendance.id = 'eventModalAttendance';
    attendance.className = 'event-attendance-status'; attendance.hidden = true;
    description.before(attendance);
  }
  const form = document.getElementById('eventModalForm');
  const feedback = document.getElementById('eventModalFeedback');
  const closeButton = document.getElementById('eventModalClose');
  const eventPageLink = document.createElement('a');
  eventPageLink.className = 'portal-event-page-link';
  eventPageLink.textContent = 'Full event page →';
  feedback.after(eventPageLink);

  // Same layout as the Sponsors / Booths popup (.booth-sheet), so every popup on the site matches.
  const panel = modal.querySelector('.event-modal-panel');
  const head = document.createElement('header');
  head.className = 'booth-sheet-head';
  const logo = document.createElement('span');
  logo.className = 'booth-sheet-logo';
  image.className = '';
  logo.append(image);
  const heading = document.createElement('div');
  heading.className = 'booth-sheet-heading';
  club.className = 'booth-sheet-club';
  attendance.className = 'booth-sheet-status is-open';
  heading.append(club, title, attendance);
  closeButton.className = 'booth-sheet-close';
  head.append(logo, heading, closeButton);
  const facts = document.createElement('dl');
  facts.className = 'booth-sheet-facts';
  const about = document.createElement('section');
  about.className = 'booth-sheet-about';
  const aboutTitle = document.createElement('h3');
  aboutTitle.textContent = 'About this event';
  about.append(aboutTitle, description);
  meta.hidden = true;
  eventPageLink.className = 'booth-sheet-cta';
  const body = document.createElement('div');
  body.className = 'booth-sheet-body';
  body.append(meta, facts, about, form, feedback, eventPageLink);
  panel.classList.add('booth-sheet');
  panel.replaceChildren(head, body);
  const factIcons = {
    Date: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    Time: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    Location: '<path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/>'
  };
  function renderFacts(event) {
    const shortDate = (value) => { const d = new Date(value); return Number.isNaN(d.getTime()) ? String(value || '') : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }); };
    const rows = [['Date', event.date ? shortDate(event.date) : 'To be announced'],
      ['Time', window.formatSiteTime ? window.formatSiteTime(event.time) : event.time], ['Location', event.location]]
      .filter(([, value]) => String(value || '').trim());
    facts.replaceChildren(...rows.map(([label, value]) => {
      const row = document.createElement('div');
      row.innerHTML = `<span class="booth-sheet-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${factIcons[label]}</svg></span><span><dt></dt><dd></dd></span>`;
      row.querySelector('dt').textContent = label;
      row.querySelector('dd').textContent = value;
      return row;
    }));
  }

  function formatDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? String(value || '')
      : date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  }

  function close() {
    window.MiuUI.modals.close(modal);
    document.body.classList.remove('modal-open');
  }

  let activeEvent = null;

  function renderEventCopy(event) {
    const universityId = Number(event.universityContentId || event.id);
    const clubId = Number(event.clubId);
    const index = Number(event.eventIndex);
    const fullPageParams = event.university
      ? (universityId > 0 ? { university: universityId } : null)
      : (clubId > 0 && Number.isInteger(index) && index >= 0 ? { club: clubId, event: index } : null);
    eventPageLink.hidden = !fullPageParams;
    if (fullPageParams) eventPageLink.href = '/pages/event.html?' + new URLSearchParams(fullPageParams);
    // Picture order: the event's own upload, then the club logo, then the MIU logo.
    // A missing or broken picture moves on to the next one, so the box is never empty.
    const miuLogo = 'https://res.cloudinary.com/dksecydgj/image/upload/v1796119905/miu-activities/static/pics/logo-svg.png';
    // Old /assets/img/... paths now live on Cloudinary; miuImage maps them to their current address.
    const current = value => { const raw = String(value || '').trim(); return raw && window.miuImage ? window.miuImage(raw, 480) : raw; };
    const pictures = [...new Set([event.image, event.clubImage].map(current).concat(miuLogo).filter(Boolean))];
    const showPicture = index => {
      image.src = pictures[index];
      image.classList.toggle('university-brand-image', pictures[index] === miuLogo);
    };
    image.onerror = () => { const next = pictures.indexOf(image.getAttribute('src')) + 1; if (next > 0 && next < pictures.length) showPicture(next); };
    showPicture(0);
    image.alt = event.title || 'Event';
    club.textContent = event.university ? (event.organization?.name || 'Misr International University') : event.clubName || '';
    title.textContent = event.title || 'Event';
    meta.textContent = [event.date ? formatDate(event.date) : 'Date to be announced', window.formatSiteTime ? window.formatSiteTime(event.time) : event.time, event.location].filter(Boolean).join(' · ');
    renderFacts(event);
    attendance.hidden = event.attendanceEnabled !== true;
    attendance.textContent = 'Attendance taken';
    description.textContent = event.description || '';
    if (event.registrationEnabled === true && event.attendanceAudience) {
      description.textContent += `\n\n${event.attendanceAudience === 'members'
        ? event.university ? 'MIU club members only.' : 'Club members only.'
        : 'Open to all university students, including non-members.'}`;
    }
    about.hidden = !description.textContent.trim();
  }

  window.openEventModal = function (event) {
    if (!event) return;
    window.unmountStudentEventRegistration?.(form);
    activeEvent = event;
    if (!event.university && Number.isInteger(Number(event.clubId)) && Number.isInteger(Number(event.eventIndex))) {
      fetch(`/api/events/${encodeURIComponent(event.clubId)}/${encodeURIComponent(event.eventIndex)}/view`, { method: 'POST', cache: 'no-store' }).catch(() => {});
    }
    renderEventCopy(event);
    feedback.textContent = '';
    form.reset();
    form.hidden = event.registrationEnabled === false;
    if (!event.university) import('/assets/js/student-event-registration.js?v=20261122reconcile1').then(() => {
      if (activeEvent === event) window.mountStudentEventRegistration(form, feedback, `/api/events/${event.clubId}/${event.eventIndex}/registrations${event.requestId > 0 ? '?eventRequestId=' + event.requestId : ''}`);
    }).catch(() => { feedback.textContent = 'Registration controls could not load. Please reload.'; });
    if (event.university && event.attendanceAudience !== 'members' && event.registrationEnabled === true) import('/assets/js/student-event-registration.js?v=20261122reconcile1').then(() => {
      if (activeEvent === event) window.mountPublicEventCapacity(form, `/api/university-content/${event.universityContentId || event.id}/registrations`);
    }).catch(() => { feedback.textContent = 'Registration availability could not load. Please reload.'; });
    else if (event.university && event.attendanceAudience === 'members' && event.registrationEnabled === true) import('/assets/js/student-event-registration.js?v=20261122reconcile1').then(() => {
      if (activeEvent === event) window.mountStudentEventRegistration(form, feedback, `/api/university-content/${encodeURIComponent(event.universityContentId || event.id)}/registrations`);
    }).catch(() => { feedback.textContent = 'Registration controls could not load. Please reload.'; });
    window.MiuUI.modals.open(modal);
    document.body.classList.add('modal-open');
    closeButton.focus({ preventScroll: true });
    modal.querySelector('.event-modal-panel').scrollTop = 0;
  };

  let universityRefresh;
  window.siteStartup?.watch(() => {
    if (!activeEvent?.university || modal.classList.contains('hidden')) return;
    if (universityRefresh) return universityRefresh;
    const previous = activeEvent;
    universityRefresh = (async () => {
      try {
        const response = await fetch('/api/university-content/' + (previous.universityContentId || previous.id), { cache: 'no-store' });
        if (activeEvent !== previous || modal.classList.contains('hidden')) return;
        if (response.status === 404) { close(); activeEvent = null; return; }
        if (!response.ok) return;
        const event = await response.json();
        if (activeEvent !== previous || modal.classList.contains('hidden')) return;
        const next = { ...event, university: true, universityContentId: event.id, clubId: 0,
          clubName: event.organization?.name || 'Misr International University', clubImage: event.organization?.image || 'https://res.cloudinary.com/dksecydgj/image/upload/v1796119905/miu-activities/static/pics/logo-svg.png' };
        const registrationChanged = event.registrationEnabled !== previous.registrationEnabled || event.attendanceAudience !== previous.attendanceAudience;
        if (registrationChanged) {
          const nameInput = document.getElementById('eventModalName'), emailInput = document.getElementById('eventModalEmail');
          const nameValue = nameInput.value, emailValue = emailInput.value;
          window.openEventModal(next); nameInput.value = nameValue; emailInput.value = emailValue;
        } else { activeEvent = next; renderEventCopy(next); }
      } catch { /* Keep the visible saved event while the connection recovers. */ }
      finally { universityRefresh = null; }
    })();
    return universityRefresh;
  });

  closeButton.addEventListener('click', close);
  modal.addEventListener('click', (event) => { if (event.target === modal) close(); });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !modal.classList.contains('hidden')) close(); });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!activeEvent?.university || activeEvent.attendanceAudience === 'members') return;
    const name = document.getElementById('eventModalName').value.trim();
    const email = document.getElementById('eventModalEmail').value.trim();
    feedback.textContent = '';
    feedback.classList.remove('is-error');
    if (!activeEvent || activeEvent.registrationEnabled === false) {
      feedback.textContent = 'This form was not saved. Please try again.';
      feedback.classList.add('is-error');
      return;
    }
    try {
      const endpoint = activeEvent.university === true
        ? `/api/university-content/${encodeURIComponent(activeEvent.universityContentId || activeEvent.id)}/registrations`
        : Number.isInteger(Number(activeEvent.clubId)) && Number.isInteger(Number(activeEvent.eventIndex))
          ? `/api/events/${encodeURIComponent(activeEvent.clubId)}/${encodeURIComponent(activeEvent.eventIndex)}/registrations`
          : '';
      if (!endpoint) throw new Error('This form was not saved. Please try again.');
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || 'This form was not saved. Please try again.');
      feedback.textContent = result.message || 'You are registered for this event.';
      const qrLink = document.createElement('a'); qrLink.href = '/pages/attendance-qr.html?source=miu&clubId=0&eventIndex=' + encodeURIComponent(activeEvent.universityContentId || activeEvent.id); qrLink.textContent = ' Show my attendance QR'; feedback.append(qrLink);
      form.reset();
    } catch (error) {
      feedback.textContent = error.message || 'This form was not saved. Please try again.';
      feedback.classList.add('is-error');
    }
  });
})();
