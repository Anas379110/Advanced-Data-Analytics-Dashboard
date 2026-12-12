import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { MetricHistory } from './MetricHistory';

it('windows the 1,000 sample records, including the end', () => {
  const {container} = render(<MetricHistory lang="en"/>);
  const scroller = screen.getByRole('region',{name:'Scrollable sample records'});
  expect(container.querySelectorAll('[data-history-row]').length).toBeLessThan(20);
  fireEvent.scroll(scroller,{target:{scrollTop:1000*36-252}});
  expect(container.querySelector('[data-history-row="1000"]')).toBeTruthy();
  expect(container.querySelector('[data-history-row="1"]')).toBeNull();
});
it('exposes a paged semantic table with the same record values', () => {
  render(<MetricHistory lang="en"/>);
  fireEvent.click(screen.getByText('Read records by page'));
  const table = screen.getByRole('table',{name:'Sample request history'});
  expect(within(table).getByRole('rowheader',{name:'1'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Next page'}));
  expect(within(table).getByRole('rowheader',{name:'21'})).toBeInTheDocument();
  expect(within(table).getByRole('rowheader',{name:'40'})).toBeInTheDocument();
  expect(within(table).queryByRole('rowheader',{name:'1'})).not.toBeInTheDocument();
});
