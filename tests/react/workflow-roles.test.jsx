import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { AdminWorkflows, Board } from '../../client/components/workflow.jsx';

const json = (data, ok = true) => ({ ok, json: async () => data });
const stage = {
  id: 'supervisor', name: 'Faculty Advisor', roles: ['custom_gone', 'pr'], enabled: true, next: '', resubmit: 'supervisor', approvalRule: 'any',
  permissions: { custom_gone: ['approve'], pr: ['approve'] }, editableFields: ['title'], reviewFields: ['title'], escalationTargets: []
};
const admin = {
  definitions: [{ type: 'event', version: 4, config: { name: 'event approval', start: 'supervisor', enabled: true, stages: [stage] } }],
  roles: ['pr', 'dean'], roleLabels: { supervisor: 'Faculty Advisor', custom_gone: 'Review team (disabled)' },
  rolePermissions: { custom_gone: ['approve', 'comment'] }, roleTypes: { custom_gone: ['event'] },
  actions: ['approve', 'reject', 'comment'], fields: { event: [{ id: 'title', label: 'Title', kind: 'text', maxLength: 140, required: true }] }
};
const board = { total: 1, page: 1, filters: { clubs: [], stages: [] }, items: [{ kind: 'content', id: '1', title: 'Club event', type: 'event', clubName: 'Club One', state: 'review', stage: 'Faculty Advisor', roles: ['custom_gone', 'custom_unnamed'], assignedEmails: [], updatedAt: '2035-01-01', resubmitted: false, revision: 1 }] };

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

test('the workflow editor shows a disabled role by name and lets the stage drop it', async () => {
  const fetch = vi.fn(async (url, options = {}) => {
    if (url === '/api/admin/workflows') return json(admin);
    if (url === '/api/admin/workflows/event') return json({ ...admin.definitions[0], version: 5, config: JSON.parse(options.body).config });
    if (String(url).startsWith('/api/workflow/requests')) return json({ ...board, items: [] });
    return json({ recipients: [] });
  });
  vi.stubGlobal('fetch', fetch);
  const { container } = render(<AdminWorkflows />);
  await act(async () => {});
  const get = selector => container.querySelector(selector);
  expect(get('[data-reviewer-summary]').textContent).toBe('Review team (disabled), PR');
  const box = get('input[name="roles"][value="custom_gone"]');
  expect(box.checked).toBe(true);
  expect(box.parentElement.textContent).toBe('Review team (disabled)');
  expect(get('[data-permission-role="custom_gone"]').hidden).toBe(false);
  expect(get('[data-permission-role="custom_gone"] summary').textContent).toBe('Review team (disabled)');
  expect(container.querySelectorAll('[data-permission-role="custom_gone"] input[type="checkbox"]')).toHaveLength(2);
  fireEvent.click(box);
  expect(get('[data-reviewer-summary]').textContent).toBe('PR');
  expect(get('input[name="roles"][value="custom_gone"]')).toBeNull();
  expect(get('[data-permission-role="custom_gone"]')).toBeNull();
  await act(async () => { fireEvent.submit(get('[data-workflow-editor] form')); });
  const saved = fetch.mock.calls.find(([url]) => url === '/api/admin/workflows/event');
  expect(JSON.parse(saved[1].body).config.stages[0].roles).toEqual(['pr']);
  expect(get('[data-reviewer-summary]').textContent).toBe('PR');
});

test('the approval board names custom roles and never prints an internal role key', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => json({ ...board, roleLabels: { custom_gone: 'Review team (disabled)' } })));
  const { container } = render(<Board context={{ modules: ['requests'], embedNotifications: false }} />);
  await act(async () => {});
  const note = container.querySelector('[data-workflow-results] .workflow-note');
  expect(note.textContent).toBe('Waiting for: Review team (disabled), Custom role');
  expect(container.textContent).not.toContain('custom_');
});
