import { createPrivateKey, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';

const appId = process.env.GH_APP_ID;
if (!appId) {
  console.error('GH_APP_ID is not set');
  process.exit(1);
}
const privateKeyPem = process.env.GH_APP_PRIVATE_KEY;
if (!privateKeyPem) {
  console.error('GH_APP_PRIVATE_KEY is not set');
  process.exit(1);
}
const webhookSecret = process.env.GH_APP_WEBHOOK_SECRET;
if (!webhookSecret) {
  console.error('GH_APP_WEBHOOK_SECRET is not set');
  process.exit(1);
}

const config = JSON.parse(readFileSync('wrangler.jsonc', 'utf8'));
const appUrl = config.vars?.APP_URL;
if (!appUrl) {
  console.error('wrangler.jsonc does not declare APP_URL in its production vars');
  process.exit(1);
}

function issueAppJwt(id, pem) {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({ iat: now - 60, exp: now + 9 * 60, iss: id })}`;
  const key = createPrivateKey(pem.replace(/\\n/g, '\n'));
  return `${unsigned}.${sign('RSA-SHA256', Buffer.from(unsigned), key).toString('base64url')}`;
}

const token = issueAppJwt(appId, privateKeyPem);

const webhookUrl = `${appUrl.replace(/\/+$/, '')}/api/github/webhook`;
const response = await fetch('https://api.github.com/app/hook/config', {
  method: 'PATCH',
  headers: {
    accept: 'application/vnd.github+json',
    authorization: ['Bearer', token].join(' '),
    'content-type': 'application/json',
    'user-agent': 'karasu-lab-admin',
    'x-github-api-version': '2022-11-28',
  },
  body: JSON.stringify({ url: webhookUrl, content_type: 'json', insecure_ssl: '0', secret: webhookSecret }),
});
if (!response.ok) {
  console.error(`Registering the GitHub App webhook failed (${response.status}): ${(await response.text()).slice(0, 300)}`);
  process.exit(1);
}
console.log(`Registered the GitHub App webhook for ${webhookUrl}`);
