import { act, cleanup, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { Body } from '../../client/templates/admin-dashboard-v2.jsx';
import '../../client/entries/admin-club-analytics.jsx';

afterEach(cleanup);
const words = String;
const valueText = String;

async function mount(data, query = '') {
  const { container } = render(<div dangerouslySetInnerHTML={{ __html: renderToStaticMarkup(<Body />) }} />);
  const host = container.querySelector('#toolContent');
  const read = vi.fn().mockImplementation(url => Promise.resolve(data[url] || []));
  await act(() => window.mountAdminClubAnalytics(host, {
    read, query, words, valueText, matches: name => name.toLowerCase().includes(query)
  }));
  return { host, read };
}

test('loads the same club datasets and preserves ordering, totals and search', async () => {
  const { host, read } = await mount({
    '/api/clubs?media=links': [{ id: 1, name: 'Chess', status: 'open' }],
    '/api/admin/clubs/archived': [{ id: 2, name: 'History', status: 'closed', archivedAt: '2026-12-01' }],
    '/api/admin/applications': [{ clubId: '1', status: 'accepted' }, { clubId: 1, status: 'pending' }, { clubId: 2, status: 'rejected' }],
    '/api/admin/club-views': [{ clubId: 2, views: 19 }, { clubId: 1, views: 8 }]
  }, 'chess');
  expect(read.mock.calls.map(([url]) => url)).toEqual(['/api/clubs?media=links', '/api/admin/clubs/archived', '/api/admin/applications', '/api/admin/club-views']);
  const [overview, mostViewed, demand, top] = host.children;
  expect([...overview.querySelectorAll('dd')].map(node => node.textContent)).toEqual(['3', '33%', '1', '1']);
  expect([...mostViewed.querySelectorAll('.v2-record strong')].map(node => node.textContent)).toEqual(['History', 'Chess']);
  expect(demand.querySelector('input[name="q"]').value).toBe('chess');
  expect(demand.querySelectorAll('meter')).toHaveLength(1);
  expect(demand.querySelector('meter').value).toBe(50);
  expect(top.querySelector('.v2-record strong').textContent).toBe('Chess');
});

test('preserves the empty rows and zero acceptance rate', async () => {
  const { host } = await mount({});
  expect([...host.firstElementChild.querySelectorAll('dd')].map(node => node.textContent)).toEqual(['0', '0%', '0', '0']);
  expect([...host.querySelectorAll('.v2-record-list')].map(node => node.textContent)).toEqual(['No records to display.', 'No records to display.']);
});
