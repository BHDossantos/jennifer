import { describe, expect, it } from 'vitest';
import { createJennifer } from '../../src/app.js';
import { buildServer } from '../../src/api/server.js';
import { privacyHtml, supportHtml } from '../../src/api/legal.js';

describe('store privacy and support pages', () => {
  it('are public pages', async () => {
    const j = createJennifer({ config: {} as never, inventoryPath: null as never });
    const app = buildServer(j, { tokens: { 'owner-token-0123456789': 'owner' } });
    for (const url of ['/privacy', '/support']) {
      const r = await app.inject({ method: 'GET', url });
      expect(r.statusCode).toBe(200);
      expect(r.headers['content-type']).toContain('text/html');
    }
    expect((await app.inject({ method: 'GET', url: '/privacy' })).body).toContain('Jennifer privacy policy');
  });
  it('show the contact email only when one is configured, escaped', () => {
    expect(privacyHtml({})).toContain('contact email not set yet');
    expect(supportHtml({ JENNIFER_CONTACT_EMAIL: 'help@example.com' })).toContain('mailto:help@example.com');
    expect(privacyHtml({ JENNIFER_CONTACT_EMAIL: '<script>@x.y' })).not.toContain('<script>');
    expect(privacyHtml({ JENNIFER_PUBLISHER: 'A & B' })).toContain('A &amp; B');
  });
});
