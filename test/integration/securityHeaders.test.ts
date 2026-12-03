import { describe, expect, it } from 'vitest';
import { createJennifer } from '../../src/app.js';
import { FakeClock } from '../../src/core/util.js';
import { FakeEmailProvider } from '../../src/connectors/fakeEmail.js';
import { buildServer } from '../../src/api/server.js';

describe('baseline security headers', () => {
  it('are sent on public pages, API answers and errors alike', async () => {
    const j = createJennifer({ clock: new FakeClock('2026-12-03T10:00:00Z'), emailConnectors: [new FakeEmailProvider()], inventoryPath: null as never });
    const app = buildServer(j, { tokens: { 'owner-token-0123456789': 'owner' } });
    for (const url of ['/health', '/', '/v1/today']) {
      const res = await app.inject({ method: 'GET', url });
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
      expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
    }
    await app.close();
  });
});
