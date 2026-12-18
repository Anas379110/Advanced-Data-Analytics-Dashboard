import { useEffect, useState } from 'react';

export type Metric = { ts: number; requestsPerSec: number; activeUsers: number; errorRate: number; latencyMs: number };
type StreamState = { status: 'connecting' | 'active' | 'retrying'; sample: Metric | null };
const fields = ['ts', 'requestsPerSec', 'activeUsers', 'errorRate', 'latencyMs'] as const;

export function parseMetric(data: unknown): Metric | null {
  if (typeof data !== 'string') return null;
  try {
    const result: unknown = JSON.parse(data);
    if (!result || typeof result !== 'object' || Array.isArray(result)) return null;
    const sample = result as Record<string, unknown>;
    if (!fields.every(k => typeof sample[k] === 'number' && Number.isFinite(sample[k]) && (sample[k] as number) >= 0)) return null;
    return { ts: sample.ts as number, requestsPerSec: sample.requestsPerSec as number, activeUsers: sample.activeUsers as number, errorRate: sample.errorRate as number, latencyMs: sample.latencyMs as number };
  } catch { return null; }
}

export function useMetricStream() {
  const [state, setState] = useState<StreamState>({ status: 'connecting', sample: null });
  useEffect(() => {
    const url = new URL('/ws', window.location.href);
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    let stopped = false;
    let socket: WebSocket | undefined;
    let retry: number | undefined;
    let deadline: number | undefined;
    let delay = 1000;
    const clearDeadline = () => window.clearTimeout(deadline);
    const connect = () => {
      if (stopped) return;
      const ws = new WebSocket(url);
      socket = ws;
      let latestTimestamp: number | undefined;
      const armDeadline = () => {
        clearDeadline();
        deadline = window.setTimeout(() => ws.close(), 8000);
      };
      armDeadline();
      ws.onmessage = ({data}) => {
        const sample = parseMetric(data);
        if (stopped || socket !== ws || !sample) return;
        // An older or duplicate frame is not evidence that the stream is fresh.
        if (latestTimestamp !== undefined && sample.ts <= latestTimestamp) return;
        latestTimestamp = sample.ts;
        delay = 1000;
        armDeadline();
        setState({ status: 'active', sample });
      };
      ws.onerror = () => { if (!stopped && socket === ws) ws.close(); };
      ws.onclose = () => {
        if (stopped || socket !== ws) return;
        clearDeadline();
        socket = undefined;
        setState({ status: 'retrying', sample: null });
        retry = window.setTimeout(connect, delay);
        delay = Math.min(delay * 2, 15000);
      };
    };
    connect();
    return () => {
      stopped = true;
      window.clearTimeout(retry);
      clearDeadline();
      socket?.close();
    };
  }, []);
  return state;
}
