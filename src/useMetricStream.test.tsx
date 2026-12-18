import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { parseMetric, useMetricStream } from './useMetricStream';

const data = { ts: 1234, requestsPerSec: 25, activeUsers: 14, errorRate: 0.21, latencyMs: 42 };
class TestSocket {
  static opened: TestSocket[] = [];
  onmessage?: (event: {data: string}) => void;
  onclose?: () => void;
  close = vi.fn(() => this.onclose?.());
  constructor(readonly url: URL) { TestSocket.opened.push(this); }
}
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); TestSocket.opened = []; });

it('accepts finite, nonnegative sample fields and rejects malformed frames', () => {
  expect(parseMetric(JSON.stringify(data))).toEqual(data);
  for (const input of ['not-json', '[]', '{}', JSON.stringify({...data, latencyMs: -1}), JSON.stringify({...data, errorRate: '0'})]) expect(parseMetric(input)).toBeNull();
});
it('connects to the site endpoint, clears stale numbers, reconnects, and shuts down on unmount', () => {
  vi.useFakeTimers();
  vi.stubGlobal('WebSocket', TestSocket);
  const {result, unmount} = renderHook(useMetricStream);
  const first = TestSocket.opened[0];
  expect(first.url.pathname).toBe('/ws');
  expect(result.current.status).toBe('connecting');
  act(() => first.onmessage?.({data: JSON.stringify(data)}));
  expect(result.current).toEqual({status: 'active', sample: data});
  act(() => vi.advanceTimersByTime(8000));
  expect(result.current).toEqual({status: 'retrying', sample: null});
  act(() => vi.advanceTimersByTime(1000));
  expect(TestSocket.opened).toHaveLength(2);
  unmount();
  expect(TestSocket.opened[1].close).toHaveBeenCalledOnce();
  act(() => vi.advanceTimersByTime(25000));
  expect(TestSocket.opened).toHaveLength(2);
});

it('does not present repeated or older samples as fresh or extend the no-data deadline', () => {
  vi.useFakeTimers();
  vi.stubGlobal('WebSocket', TestSocket);
  const {result, unmount} = renderHook(useMetricStream);
  const first = TestSocket.opened[0];
  act(() => first.onmessage?.({data: JSON.stringify(data)}));
  act(() => vi.advanceTimersByTime(7000));
  act(() => first.onmessage?.({data: JSON.stringify({...data, requestsPerSec: 99})}));
  act(() => first.onmessage?.({data: JSON.stringify({...data, ts: data.ts - 1, requestsPerSec: 88})}));
  expect(result.current).toEqual({status: 'active', sample: data});
  act(() => vi.advanceTimersByTime(1000));
  expect(result.current).toEqual({status: 'retrying', sample: null});
  act(() => vi.advanceTimersByTime(1000));
  const second = TestSocket.opened[1];
  const afterRestart = {...data, ts: 1000};
  act(() => second.onmessage?.({data: JSON.stringify(afterRestart)}));
  expect(result.current).toEqual({status: 'active', sample: afterRestart});
  unmount();
});
