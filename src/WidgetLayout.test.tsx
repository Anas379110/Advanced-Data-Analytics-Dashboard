import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { WidgetLayout } from './WidgetLayout';

const widgets = { summary: <p>Totals</p>, charts: <p>Charts</p>, stream: <p>Stream</p> };
const order = (container: HTMLElement) => [...container.querySelectorAll('[data-widget]')].map(e => e.getAttribute('data-widget'));
afterEach(() => localStorage.clear());
it('moves widgets with labelled controls, persists layout, and resets', () => {
  const first = render(<WidgetLayout lang="en" widgets={widgets} />);
  fireEvent.click(screen.getByRole('button', { name: 'Move up: Charts' }));
  expect(order(first.container)).toEqual(['charts', 'summary', 'stream']);
  first.unmount();
  const second = render(<WidgetLayout lang="en" widgets={widgets} />);
  expect(order(second.container)).toEqual(['charts', 'summary', 'stream']);
  fireEvent.click(screen.getByRole('button', { name: 'Reset layout' }));
  expect(order(second.container)).toEqual(['summary', 'charts', 'stream']);
});
it('uses the default order when stored values are malformed', () => {
  localStorage.setItem('analytics-dashboard-widget-order-v1', JSON.stringify(['charts', 'charts', 'unknown']));
  const { container } = render(<WidgetLayout lang="ar" widgets={widgets} />);
  expect(order(container)).toEqual(['summary', 'charts', 'stream']);
  expect(screen.getByRole('button', { name: 'نقل لأعلى: الملخّص' })).toBeDisabled();
});
