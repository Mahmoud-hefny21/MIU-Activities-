import { act, cleanup, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { Body } from '../../client/templates/admin-dashboard-v2.jsx';
import '../../client/entries/admin-event-analytics.jsx';

afterEach(cleanup);
const words = value => value.replace(/([a-z])([A-Z])/g, '$1 $2');
const valueText = value => value == null ? '\u2014' : String(value);

function setup() {
  const { container } = render(<div dangerouslySetInnerHTML={{ __html: renderToStaticMarkup(<Body />) }} />);
  return container.querySelector('#toolContent');
}

test('loads the analytics, renders totals and keeps the original search filter', async () => {
  const host = setup();
  const first = { title: 'Chess Day', clubName: 'Board Games', date: '2026-12-06', views: 13, registrations: 4, studentInterest: 5, studentRegistrations: 2, checkIns: 3 };
  const read = vi.fn().mockResolvedValue({ totals: { checkIns: 8 }, events: [first, { title: 'Code Day', clubName: 'Coding' }] });
  await act(() => window.mountAdminEventAnalytics(host, {
    read, query: 'chess', matches: (...fields) => fields.some(text => text?.toLowerCase().includes('chess')), words, valueText
  }));
  expect(read).toHaveBeenCalledExactlyOnceWith('/api/admin/event-analytics');
  expect([...host.children].map(node => node.tagName)).toEqual(['SECTION', 'FORM', 'DIV']);
  expect([...host.querySelectorAll('h2')].map(node => node.textContent)).toEqual(['Event totals', 'Chess Day']);
  expect(host.querySelector('input[name="q"]').value).toBe('chess');
  expect(host.querySelector('form').method).toBe('get');
  expect([...host.querySelectorAll('.v2-feature-grid dd')].map(node => node.textContent)).toEqual(['Board Games', '2026-12-06', '13', '4', '5', '2', '3']);
});

test('preserves the empty result and propagates read errors to the dashboard', async () => {
  const host = setup();
  const read = vi.fn().mockResolvedValueOnce({}).mockRejectedValueOnce(new Error('Offline'));
  const props = { read, query: '', matches: () => true, words, valueText };
  await act(() => window.mountAdminEventAnalytics(host, props));
  expect(host.querySelector('.v2-feature-grid').textContent).toBe('No matching events.');
  await expect(window.mountAdminEventAnalytics(host, props)).rejects.toThrow('Offline');
});
