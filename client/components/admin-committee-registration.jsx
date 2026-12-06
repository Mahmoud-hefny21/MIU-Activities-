export const committeeAvailabilityUrl = club => '/api/admin/clubs/' + encodeURIComponent(club.id) + '/committee-availability';

export function AdminCommitteeRegistration({ club, committees, request, saveForm }) {
  function submit(event) {
    return saveForm(event, async form => {
      const availability = committees.map(({ committee }, index) => ({
        committee,
        status: form.elements['committee' + index].value
      }));
      await request(committeeAvailabilityUrl(club), {
        method: 'PUT',
        body: JSON.stringify({ committees: availability })
      });
      return 'Committee availability saved.';
    });
  }

  return <section className="v2-feature-card">
    <h2>{club.name}</h2>
    {committees.length ? <form className="v2-form" id="committeeSettings" onSubmit={submit}>
      {committees.map(({ committee, status }, index) => (
        <label key={index}>{committee}<select name={'committee' + index} defaultValue={status}>
          <option>open</option><option>full</option><option>closed</option>
        </select></label>
      ))}
      <button className="v2-action" type="submit">Save committee availability</button>
    </form> : <>
      <p className="v2-panel-note">Add a committee head before setting committee availability.</p>
      <a className="v2-action secondary" href="/admin/heads">Manage committee heads</a>
    </>}
  </section>;
}
