import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, test, vi } from 'vitest';
import { AdminCardLayout } from '../../client/components/admin-card-layout.jsx';
import { Body } from '../../client/templates/admin-dashboard-v2.jsx';

const storageKey = 'miu:admin-card-order:v1:fixture';
const tools = [{ id: 'reports' }, { id: 'attendance' }, { id: 'clubs' }];
afterEach(() => {
  cleanup();
  localStorage.removeItem(storageKey);
  vi.unstubAllGlobals();
  delete window.adminDashboardLayout;
});

test('arranging restores saved order, updates visible cards and resets default priorities', async () => {
  vi.stubGlobal('adminDashboardTools', tools);
  vi.stubGlobal('adminDashboardData', { ready: Promise.resolve({ cacheKey: 'fixture' }) });
  localStorage.setItem(storageKey, '["clubs","attendance","reports"]');
  const { container } = render(<div dangerouslySetInnerHTML={{ __html: renderToStaticMarkup(<Body />) }} />);
  const toggle = container.querySelector('#arrangeCards');
  const reset = container.querySelector('#resetCardOrder');
  const status = container.querySelector('#cardOrderStatus');
  const grid = container.querySelector('#widgetGrid');
  const ready = vi.fn();
  document.addEventListener('miu:admin-layout-ready', ready);
  const child = render(<AdminCardLayout />);
  await act(async () => {});
  expect(toggle.disabled).toBe(false);
  expect(window.adminDashboardLayout.sortTools(tools).map(tool => tool.id)).toEqual(['clubs', 'attendance', 'reports']);
  grid.innerHTML = '<a class="v2-widget" href="#clubs" data-tool="clubs">Clubs</a><a class="v2-widget" href="#reports" data-tool="reports">Reports</a>';
  fireEvent.click(toggle);
  expect(grid.classList.contains('is-arranging')).toBe(true);
  expect(toggle.getAttribute('aria-pressed')).toBe('true');
  expect(reset.hidden).toBe(false);
  fireEvent.keyDown(grid.firstElementChild, { key: 'ArrowRight' });
  expect(grid.firstElementChild.dataset.tool).toBe('reports');
  expect(document.activeElement.dataset.tool).toBe('clubs');
  expect(localStorage.getItem(storageKey)).toBe('["reports","attendance","clubs"]');
  expect(status.textContent).toBe('Your card order is saved on this browser.');
  fireEvent.click(reset);
  expect(ready).toHaveBeenCalledTimes(2);
  expect(window.adminDashboardLayout.sortTools(tools)).toEqual(tools);
  expect(status.textContent).toBe('Default priorities restored.');
  document.removeEventListener('miu:admin-layout-ready', ready);
  child.unmount();
});

test('the arrange controls stay disabled when the dashboard is offline', async () => {
  vi.stubGlobal('adminDashboardTools', tools);
  vi.stubGlobal('adminDashboardData', { ready: Promise.reject(new Error('Offline')) });
  const { container } = render(<div dangerouslySetInnerHTML={{ __html: renderToStaticMarkup(<Body />) }} />);
  await act(async () => { render(<AdminCardLayout />); });
  expect(container.querySelector('#arrangeCards').disabled).toBe(true);
  expect(container.querySelector('#cardOrderStatus').textContent).toBe('Reconnect and refresh to arrange your cards.');
});
