// Source of public/components/event-popup.html. `npm run build:react` renders this file into it; edit here, not the .html.
export const fragment = true;

export function Body() {
  return (
    <>
      <div className="event-modal hidden" id="eventModal" role="dialog" aria-modal="true" aria-labelledby="eventModalTitle">
        <article className="event-modal-panel">
          <button id="eventModalClose" className="calendar-close-btn event-modal-close" type="button" aria-label="Close event">
            ×
          </button>
          {' '}
          <img id="eventModalImage" className="event-modal-image" alt="" />
          {' '}
          <div className="event-modal-copy">
            <span id="eventModalClub" className="event-modal-club"></span>
            {' '}
            <h2 id="eventModalTitle"></h2>
            {' '}
            <p id="eventModalMeta" className="event-modal-meta"></p>
            {' '}
            <p id="eventModalAttendance" className="event-attendance-status" hidden></p>
            {' '}
            <p id="eventModalDescription" className="event-modal-description"></p>
            {' '}
            <form id="eventModalForm">
              <div className="field-group">
                <label htmlFor="eventModalName">Your Name</label>
                {' '}
                <input id="eventModalName" placeholder="Full name" required />
              </div>
              {' '}
              <div className="field-group">
                <label htmlFor="eventModalEmail">University Email</label>
                {' '}
                <input id="eventModalEmail" type="email" placeholder="example@miuegypt.edu.eg" required />
              </div>
              {' '}
              <button className="primary-btn" type="submit">Register for event</button>
            </form>
            {' '}
            <p id="eventModalFeedback" className="admin-feedback" aria-live="polite"></p>
          </div>
        </article>
      </div>
    </>
  );
}
