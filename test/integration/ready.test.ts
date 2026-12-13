import { describe, expect, it } from 'vitest';
import { createJennifer } from '../../src/app.js';
import { FakeClock } from '../../src/core/util.js';
import { FakeEmailProvider } from '../../src/connectors/fakeEmail.js';
import { buildServer, READY_DB_TIMEOUT_MS } from '../../src/api/server.js';

function serverWith(db?: { query: (sql: string) => Promise<{ rows: unknown[] }> }) {
  const j = createJennifer({ clock: new FakeClock('2026-12-13T10:00:00Z'), emailConnectors: [new FakeEmailProvider()], inventoryPath: null as never });
  return buildServer(j, { tokens: { 'owner-token-0123456789': 'owner' }, db: db as never });
}

describe('GET /ready checks the database; GET /health stays a liveness check', () => {
  it('answers 200 when SELECT 1 succeeds', async () => {
    const seen: string[] = [];
    const app = serverWith({ query: async (sql) => (seen.push(sql), { rows: [{ '?column?': 1 }] }) });
    const res = await app.inject({ method: 'GET', url: '/ready' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true, db: 'up' });
    expect(res.headers['cache-control']).toBe('no-store');
    expect(seen).toEqual(['SELECT 1']);
    await app.close();
  });

  it('answers 503 without error details when the database refuses connections, while /health stays 200', async () => {
    const app = serverWith({ query: async () => { throw new Error('connect ECONNREFUSED 10.0.0.5:5432'); } });
    const res = await app.inject({ method: 'GET', url: '/ready' });
    expect(res.statusCode).toBe(503);
    expect(res.json()).toEqual({ ok: false, db: 'down' });
    expect(res.body).not.toContain('10.0.0.5');
    expect((await app.inject({ method: 'GET', url: '/health' })).statusCode).toBe(200);
    await app.close();
  });

  it('answers 503 when the database does not answer within the timeout', async () => {
    const app = serverWith({ query: () => new Promise(() => {}) });
    const started = Date.now();
    const res = await app.inject({ method: 'GET', url: '/ready' });
    expect(res.statusCode).toBe(503);
    expect(Date.now() - started).toBeGreaterThanOrEqual(READY_DB_TIMEOUT_MS - 50);
    await app.close();
  });

  it('reports a server built without a database as ready', async () => {
    const app = serverWith();
    const res = await app.inject({ method: 'GET', url: '/ready' });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true, db: 'not_configured' });
    await app.close();
  });
});
