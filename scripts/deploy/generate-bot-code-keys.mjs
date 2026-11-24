import { generateKeyPairSync, randomBytes } from 'node:crypto';
import { writeFileSync, existsSync } from 'node:fs';
const target = '.env.telegram-code.local';
if (existsSync(target)) throw new Error('Configuration already exists; refusing credential replacement');
const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } });
const random = () => randomBytes(32).toString('base64url');
const config = { TELEGRAM_CODE_ENABLED: 'true', TELEGRAM_BOT_USERNAME: 'authasrorbot', TELEGRAM_BOT_TOKEN: '',
  TELEGRAM_WEBHOOK_SECRET: random(), TELEGRAM_CODE_PEPPER: random(), TELEGRAM_BRIDGE_CLIENT_ID: '9219136813',
  // Keep the currently configured OIDC client secret; changing the issuer is reversible.
  TELEGRAM_BRIDGE_CLIENT_SECRET: '', TELEGRAM_BRIDGE_PRIVATE_KEY: privateKey };
writeFileSync(target, Object.entries(config).map(([k,v]) => `${k}=${JSON.stringify(v)}`).join('\n')+'\n', { mode: 0o600, flag: 'wx' });
console.log('Generated server-only signing keys in ignored mode-0600 configuration. Bot and existing OIDC credentials remain unset.');
