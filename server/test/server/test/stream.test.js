import { test } from 'node:test';
import assert from 'node:assert/strict';
import { metricTick } from '../index.js';

test('metricTick shape and ranges', () => {
  const m = metricTick(1734000000000);
  assert.equal(typeof m.ts, 'number');
  assert.ok(m.requestsPerSec > 0 && m.requestsPerSec < 1000);
  assert.ok(m.activeUsers > 0);
  assert.ok(m.errorRate >= 0 && m.errorRate < 5);
  assert.ok(m.latencyMs > 0 && m.latencyMs < 500);
});

test('metricTick is time-dependent', () => {
  const a = metricTick(1000);
  const b = metricTick(9000);
  assert.notDeepEqual(
    { r: a.requestsPerSec, u: a.activeUsers },
    { r: b.requestsPerSec, u: b.activeUsers },
  );
});
