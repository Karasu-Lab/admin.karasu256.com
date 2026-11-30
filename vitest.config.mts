import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    cloudflareTest({
      wrangler: { configPath: './wrangler.jsonc' },
      miniflare: {
        compatibilityDate: '2026-08-22',
        bindings: {
          APP_ENV: 'production',
          APP_URL: 'https://admin.karasu256.com',
          AUTH_API_URL: 'https://api-auth.karasu256.com',
          AUTH_URL: 'https://auth.karasu256.com',
          GIT_API_URL: 'https://git.karasu256.com',
          ROOT_APP_URL: 'https://karasu256.com',
        },
      },
    }),
  ],
  test: {
    include: ['test/**/*.test.ts'],
  },
});
