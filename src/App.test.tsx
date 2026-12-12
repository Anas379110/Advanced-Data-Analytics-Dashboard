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
