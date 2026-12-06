import { act, fireEvent, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { Body } from '../../client/views/index.jsx';
import { loadClubEventRegistrations, openClubPortal } from '../../client/components/club-portal.jsx';

afterEach(() => vi.unstubAllGlobals());

test('club dashboard offers retry and renders registration results and errors', async () => {
  const { container } = render(<div dangerouslySetInnerHTML={{ __html: renderToStaticMarkup(<Body />) }} />);
  const get = id => container.querySelector('#' + id);
  const authLoading = get('authLoadingView');
  const notice = get('clubRegistrationsMessage');
  const list = get('clubRegistrationsList');
  const ok = value => ({ ok: true, json: async () => value });
  const fetch = vi.fn()
    .mockResolvedValueOnce({ ok: false })
    .mockResolvedValueOnce({ ok: false })
    .mockResolvedValueOnce(ok([{ title: 'Open day', registrations: [{ name: 'Test Student', email: 'student@example.test' }] }]))
    .mockResolvedValueOnce(ok([]))
    .mockResolvedValueOnce({ ok: false, json: async () => ({ message: 'Unavailable' }) });
  const showView = vi.fn();
  vi.stubGlobal('fetch', fetch);
  vi.stubGlobal('views', { authLoading });
  vi.stubGlobal('showView', showView);
  await act(() => openClubPortal());
  expect(showView).toHaveBeenCalledWith('authLoading');
  expect(authLoading.textContent).toContain('Club access is temporarily unavailable.');
  await act(async () => { fireEvent.click(authLoading.querySelector('button')); });
  expect(fetch.mock.calls.slice(0, 2)).toEqual([['/api/club-auth/session'], ['/api/club-auth/session']]);

  await act(() => loadClubEventRegistrations());
  expect(notice.textContent).toBe('1 event \u00b7 1 registration.');
  expect(list.querySelector('h4').textContent).toBe('Open day');
  expect(list.querySelector('a').getAttribute('href')).toBe('mailto:student@example.test');
  await act(() => loadClubEventRegistrations());
  expect(list.textContent).toBe('No club events are available yet.');
  await act(() => loadClubEventRegistrations());
  expect(notice.textContent).toBe('Unavailable');
  expect(notice.classList.contains('is-error')).toBe(true);
  expect(list.childElementCount).toBe(0);
  expect(fetch.mock.calls[2]).toEqual(['/api/club/event-registrations', { credentials: 'same-origin', cache: 'no-store' }]);
});
