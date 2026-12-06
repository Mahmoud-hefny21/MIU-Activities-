import { act, fireEvent, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { Body } from '../../client/views/index.jsx';
import { initializeCommitteeHeads, loadCommitteeHeads } from '../../client/components/committee-head-controls.jsx';

afterEach(() => vi.unstubAllGlobals());

test('committee head editing and availability preserve requests, feedback and empty states', async () => {
  const { container } = render(<div dangerouslySetInnerHTML={{ __html: renderToStaticMarkup(<Body />) }} />);
  const get = id => container.querySelector('#' + id);
  const list = get('committeeHeadList');
  const heads = [{ committee: 'Design', email: 'head@example.test' }];
  const available = [{ committee: 'Design', status: 'full' }];
  const ok = data => ({ ok: true, json: async () => data });
  const empty = () => ({ ok: true, status: 204 });
  const update = vi.fn();
  const fetch = vi.fn()
    .mockResolvedValueOnce(ok(heads)).mockResolvedValueOnce(ok(available))
    .mockResolvedValueOnce(ok({}))
    .mockResolvedValueOnce(empty())
    .mockResolvedValueOnce(ok([])).mockResolvedValueOnce(ok([]));
  vi.stubGlobal('committeeHeadList', list);
  vi.stubGlobal('committeeHeadFeedback', get('committeeHeadFeedback'));
  vi.stubGlobal('dashboardUnread', { update });
  vi.stubGlobal('fetch', fetch);
  initializeCommitteeHeads();

  await act(() => loadCommitteeHeads());
  expect(list.querySelector('strong').textContent).toBe('Design Head');
  expect(get('committeeHeadCount').textContent).toBe('1 head');
  expect(update).toHaveBeenCalledWith('committeeHeads', ['Design:head@example.test']);
  const select = get('presidentCommitteeAvailability').querySelector('select');
  expect(select.value).toBe('full');
  fireEvent.change(select, { target: { value: 'closed' } });
  await act(async () => { fireEvent.click(get('saveCommitteeAvailabilityBtn')); });
  expect(get('committeeAvailabilityFeedback').textContent).toBe('Committee availability saved.');
  expect(JSON.parse(fetch.mock.calls[2][1].body)).toEqual({ committees: [{ committee: 'Design', status: 'closed' }] });

  fireEvent.click(list.querySelector('.secondary-btn'));
  const edit = list.querySelector('form');
  expect(edit.elements.email.value).toBe('head@example.test');
  fireEvent.input(edit.elements.committee, { target: { value: 'Studio' } });
  await act(async () => { fireEvent.submit(edit); });
  expect(fetch.mock.calls[3][0]).toBe('/api/club/heads/head%40example.test');
  expect(fetch.mock.calls[3][1].method).toBe('PATCH');
  expect(JSON.parse(fetch.mock.calls[3][1].body)).toEqual({ committee: 'Studio', email: 'head@example.test' });
  expect(get('committeeHeadFeedback').textContent).toContain('existing applications moved');
  expect(list.textContent).toBe('No committee heads have been added yet.');
  expect(get('presidentCommitteeAvailability').textContent).toBe('Create a committee head to add a committee to the application form.');
});
