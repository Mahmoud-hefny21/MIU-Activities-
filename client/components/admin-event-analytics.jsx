export function AnalyticsDetails({ title, fields, words, valueText, children }) {
  return <section className="v2-feature-card">
    <h2>{title}</h2>
    <dl className="v2-details">{fields.map(([label, value]) => (
      <div key={label}><dt>{words(label)}</dt><dd>{valueText(value)}</dd></div>
    ))}</dl>
    {children}
  </section>;
}

export function AdminEventAnalytics({ result, query, matches, words, valueText }) {
  const events = (result.events || []).filter(event => matches(event.title, event.clubName, event.date));
  return <>
    <AnalyticsDetails title="Event totals" fields={Object.entries(result.totals || {})} words={words} valueText={valueText} />
    <form method="get" className="v2-filter-form">
      <label>Search<input name="q" type="search" defaultValue={query} /></label>
      <button type="submit" className="v2-action secondary">Apply filters</button>
    </form>
    <div className="v2-feature-grid">
      {events.length ? events.map((event, index) => (
        <AnalyticsDetails key={index} title={event.title} words={words} valueText={valueText} fields={[
          ['Club', event.clubName], ['Date', event.date], ['Views', event.views],
          ['Registrations', event.registrations], ['Student interest', event.studentInterest],
          ['Student registrations', event.studentRegistrations], ['Verified check-ins', event.checkIns]
        ]} />
      )) : <p className="v2-panel-note">No matching events.</p>}
    </div>
  </>;
}
