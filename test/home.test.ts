import { SELF } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';

const origin = 'https://admin.karasu256.com/';

describe('admin worker', () => {
  it('renders the home page', async () => {
    const response = await SELF.fetch(origin);
    expect(response.status).toBe(200);
  });

  it('renders the home page with a locale cookie', async () => {
    const response = await SELF.fetch(origin, { headers: { cookie: 'NEXT_LOCALE=ja' } });
    expect(response.status).toBe(200);
  });

  it('renders the home page with Accept-Language', async () => {
    const response = await SELF.fetch(origin, { headers: { 'accept-language': 'ja,en-US;q=0.9,en;q=0.8' } });
    expect(response.status).toBe(200);
  });

  it('renders the home page with a session cookie', async () => {
    const response = await SELF.fetch(origin, { headers: { cookie: 'better-auth.session_token=abc.def; NEXT_LOCALE=ja' } });
    expect(response.status).toBe(200);
  });

  it('renders the home page with forwarded headers', async () => {
    const response = await SELF.fetch(origin, { headers: { 'x-forwarded-proto': 'https', 'x-forwarded-host': 'admin.karasu256.com' } });
    expect(response.status).toBe(200);
  });
});
