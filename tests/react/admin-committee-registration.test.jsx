import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { AdminCommitteeRegistration } from '../../client/components/admin-committee-registration.jsx';
import { Body } from '../../client/templates/admin-dashboard-v2.jsx';

afterEach(cleanup);
const club = { id: 8, name: 'Chess' };

test('shows current committee statuses and submits the same ordered payload', async () => {
  render(<div dangerouslySetInnerHTML={{ __html: renderToStaticMarkup(<Body />) }} />);
  const request = vi.fn().mockResolvedValue({});
  const saveForm = (event, save) => {
    event.preventDefault();
    return save(event.currentTarget).then(message => { document.getElementById('toolFeedback').textContent = message; });
  };
  const { container } = render(<AdminCommitteeRegistration club={club} committees={[
    { committee: 'Events', status: 'full' }, { committee: 'Media', status: 'open' }
  ]} request={request} saveForm={saveForm} />);
  const form = container.querySelector('#committeeSettings');
  expect(form.elements.committee0.value).toBe('full');
  expect([...form.elements.committee0.options].map(option => option.value)).toEqual(['open', 'full', 'closed']);
  fireEvent.change(form.elements.committee1, { target: { value: 'closed' } });
  await act(async () => { fireEvent.submit(form); });
  expect(request).toHaveBeenCalledExactlyOnceWith('/api/admin/clubs/8/committee-availability', {
    method: 'PUT', body: JSON.stringify({ committees: [{ committee: 'Events', status: 'full' }, { committee: 'Media', status: 'closed' }] })
  });
  expect(document.getElementById('toolFeedback').textContent).toBe('Committee availability saved.');
});

test('shows the existing link to Committee Heads when there are no committees', () => {
  const { container } = render(<AdminCommitteeRegistration club={club} committees={[]} />);
  expect(container.querySelector('#committeeSettings')).toBeNull();
  expect(container.querySelector('a').getAttribute('href')).toBe('/admin/heads');
  expect(container.querySelector('p').textContent).toBe('Add a committee head before setting committee availability.');
});
