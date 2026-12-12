import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App shell', () => {
  it('renders the English title by default', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Advanced Data Analytics Dashboard');
  });
  it('switches to Arabic with rtl direction', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'العربية' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('لوحة تحليلات البيانات المتقدمة');
    expect(screen.getByRole('heading', { level: 1 }).closest('div[dir]')).toHaveAttribute('dir', 'rtl');
  });
});

it('switches charts and keeps the same accessible data table', () => {
  render(<App />);
  for (const mode of ['Bars', 'Area', 'Donut', 'Step', 'Horizontal bars', 'Lollipop', 'Radar', 'Histogram', 'Waterfall', 'Heatmap', 'Rank', 'Box plot', 'Treemap', 'Scatter', 'Cumulative share', 'Line']) {
    const button = screen.getByRole('button', { name: mode });
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('img', { name: `Daily requests / ${mode}` })).toBeInTheDocument();
  }
  expect(screen.getByText('Sample data · Not live')).toBeInTheDocument();
  expect(screen.getAllByText('Sample data')).toHaveLength(2);
  fireEvent.click(screen.getByText('Daily requests data table'));
  expect(screen.getByRole('table', { name: 'Daily requests data table' })).toHaveTextContent('Sunday810');
});
