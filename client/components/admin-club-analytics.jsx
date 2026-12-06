import { AnalyticsDetails } from './admin-event-analytics.jsx';

function ClubRecords({ clubs, description }) {
  return <div className="v2-record-list">
    {clubs.length ? clubs.map((club, index) => (
      <article key={index} className="v2-record"><div><strong>{club.name}</strong><p>{description(club)}</p></div></article>
    )) : <p className="v2-panel-note">No records to display.</p>}
  </div>;
}

export function AdminClubAnalytics({ clubs, archived, applications, views, query, matches, words, valueText }) {
  const stats = [...clubs, ...archived].map(club => {
    const submitted = applications.filter(item => Number(item.clubId) === Number(club.id));
    const accepted = submitted.filter(item => item.status === 'accepted').length;
    return { ...club, applied: submitted.length, accepted,
      rate: submitted.length ? Math.round(accepted / submitted.length * 100) : 0,
      views: views.find(item => Number(item.clubId) === Number(club.id))?.views || 0 };
  });
  const accepted = applications.filter(item => item.status === 'accepted').length;
  const props = { words, valueText };
  return <>
    <AnalyticsDetails {...props} title="All-club overview" fields={[
      ['Applications', applications.length],
      ['Acceptance', applications.length ? Math.round(accepted / applications.length * 100) + '%' : '0%'],
      ['Closed or full clubs', stats.filter(club => ['full', 'closed'].includes(club.status)).length],
      ['Archived clubs', archived.length]
    ]} />
    <section className="v2-feature-card">
      <h2>Most viewed clubs</h2>
      <ClubRecords clubs={[...stats].sort((a, b) => b.views - a.views)} description={club => club.views + ' views'} />
    </section>
    <section className="v2-feature-card">
      <h2>Demand &amp; acceptance</h2>
      <form method="get" className="v2-filter-form">
        <label>Search<input name="q" type="search" defaultValue={query} /></label>
        <button type="submit" className="v2-action secondary">Apply filters</button>
      </form>
      <div className="v2-feature-grid">
        {stats.filter(club => matches(club.name)).map((club, index) => (
          <AnalyticsDetails {...props} key={index} title={club.name} fields={[
            ['Status', club.archivedAt ? 'Archived' : club.status], ['Applications', club.applied],
            ['Members', club.members || 0], ['Application limit', 'Unlimited'],
            ['Accepted', `${club.accepted} / ${club.applied}`], ['Acceptance', club.rate + '%']
          ]}>
            <meter min="0" max="100" value={club.rate} aria-label={'Acceptance rate for ' + club.name} />
          </AnalyticsDetails>
        ))}
      </div>
    </section>
    <section className="v2-feature-card">
      <h2>Top clubs by applicants</h2>
      <ClubRecords clubs={[...stats].sort((a, b) => b.applied - a.applied).filter(club => club.applied > 0).slice(0, 5)}
        description={club => club.applied + ' applications'} />
    </section>
  </>;
}
