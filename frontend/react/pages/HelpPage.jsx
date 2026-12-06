// Help & Contact page. Markup, classes and text mirror the original static page exactly,
// so the existing help.css styles it unchanged.
const quickLinks = [
  ['/#clubGrid', '01', 'Find a club', 'Browse clubs and application details.'],
  ['/pages/applicant-login.html', '02', 'My Forms', 'Access or update an application.'],
  ['/pages/events.html', '03', 'Events', 'See club events and registration details.'],
  ['/pages/forgot-password.html', '04', 'Reset a password', 'Request a password recovery email.']
];

export default function HelpPage() {
  return (
    <>
      <header className="help-hero">
        <p className="help-eyebrow">MIU STUDENT CLUBS</p>
        <h1>How can we help?</h1>
        <p>Find your way around club applications, events, and your account. If you need help from a club, use its official university contact channel.</p>
        <a className="primary-btn help-hero-button" href="/#clubGrid">Explore clubs <span aria-hidden="true">→</span></a>
      </header>

      <section className="help-section" aria-labelledby="quick-links-title">
        <div className="help-section-heading">
          <span className="help-kicker">QUICK LINKS</span>
          <h2 id="quick-links-title">Go straight to what you need</h2>
        </div>
        <div className="help-link-grid">
          {quickLinks.map(([href, number, title, text]) => (
            <a key={href} className="help-link-card" href={href}>
              <span className="help-link-icon" aria-hidden="true">{number}</span>
              <span><strong>{title}</strong><small>{text}</small></span>
              <span className="help-arrow" aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </section>

      <div className="help-lower-grid">
        <section className="help-faq help-panel" aria-labelledby="faq-title">
          <div className="help-section-heading">
            <span className="help-kicker">COMMON QUESTIONS</span>
            <h2 id="faq-title">Frequently asked</h2>
          </div>
          <details>
            <summary>Where do I find a club's application requirements?</summary>
            <p>Open the club from the <a href="/#clubGrid">clubs page</a>. The club details show its current status, requirements, and application form when applications are available.</p>
          </details>
          <details>
            <summary>How do I check or edit an application I already submitted?</summary>
            <p>Go to <a href="/pages/applicant-login.html">My Forms</a> and use the access details provided when you applied. Available actions depend on that application.</p>
          </details>
          <details>
            <summary>I did not receive a password recovery email. What should I do?</summary>
            <p>Check that you entered the email linked to the account and look in your spam folder. Password recovery depends on the site's email service being available. If it still does not arrive, contact your club through its official university channel.</p>
          </details>
          <details>
            <summary>Where can I ask about an event or my attendance?</summary>
            <p>Check the event information on the <a href="/pages/events.html">events page</a>. For event-specific questions or an attendance correction, contact the organizing club through its official university channel.</p>
          </details>
        </section>

        <aside className="help-contact help-panel" aria-labelledby="contact-title">
          <span className="help-contact-mark" aria-hidden="true">?</span>
          <span className="help-kicker">NEED MORE HELP?</span>
          <h2 id="contact-title">Contact the right team</h2>
          <p>For questions about a club, application, or event, contact that club through its official university channel. For account access, include the email address on your account, but never send your password.</p>
          <div className="help-contact-note"><strong>Website support contact</strong><span>A dedicated support email, phone number, and contact form are not configured on this website.</span></div>
          <a className="help-policy-link" href="/pages/privacy-policy.html">Read the Privacy Policy <span aria-hidden="true">→</span></a>
        </aside>
      </div>
    </>
  );
}
