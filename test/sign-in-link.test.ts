import { SELF } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';

const origin = 'https://admin.karasu256.com/';
const expectedLink = 'https://auth.karasu256.com/sign-in?next=https%3A%2F%2Fadmin.karasu256.com%2F';

const headerSets: Record<string, Record<string, string>> = {
  'no forwarded headers': {},
  'x-forwarded-proto only': { 'x-forwarded-proto': 'https' },
  'x-forwarded-host only': { 'x-forwarded-host': 'admin.karasu256.com' },
  'both forwarded headers': { 'x-forwarded-proto': 'https', 'x-forwarded-host': 'admin.karasu256.com' },
  'host header': { host: 'admin.karasu256.com' },
};

describe('sign-in link on the home page', () => {
  it.each(Object.entries(headerSets))('carries the app origin in next with %s', async (_name, headers) => {
    const response = await SELF.fetch(origin, { headers });
    expect(await response.text()).toContain(expectedLink);
  });
});
