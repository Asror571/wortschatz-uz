import { createClient } from '@supabase/supabase-js';

// Provider configuration only; no app tables, identities or learning data are changed.
// Defaults to read-only. Supply secrets through a gitignored server-side env file.
const origin = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (origin !== 'https://lwikngnabxriabjrcnlv.supabase.co' || !process.env.SUPABASE_SERVICE_ROLE_KEY)
  throw new Error('Expected the Wortschatz cloud project and server key');
const client = createClient(origin, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const options = {
  provider_type: 'oidc', identifier: 'custom:telegram', name: 'Telegram',
  issuer: 'https://oauth.telegram.org', scopes: ['openid', 'profile'],
  pkce_enabled: true, email_optional: true, skip_nonce_check: false, enabled: true,
};
const { data, error } = await client.auth.admin.customProviders.listProviders();
if (error) throw new Error('Cannot inspect custom provider configuration');
const old = data.providers.find(p => p.identifier === options.identifier);
if (old && (old.provider_type !== 'oidc' || old.issuer !== options.issuer))
  throw new Error('Existing Telegram provider differs; refusing to overwrite');
const id = process.env.TELEGRAM_OIDC_CLIENT_ID;
const secret = process.env.TELEGRAM_OIDC_CLIENT_SECRET;
if (!process.argv.includes('--apply')) {
  console.log(JSON.stringify({ ...options, existing: !!old, credentialsPresent: !!id && !!secret, applied: false }, null, 2));
} else {
  if (!id || !secret) throw new Error('Telegram OIDC credentials are missing; do not paste them into chat');
  if (old) throw new Error('Provider already exists; review in Supabase instead of silently replacing credentials');
  const result = await client.auth.admin.customProviders.createProvider({ ...options, client_id: id, client_secret: secret });
  if (result.error) throw new Error('Telegram provider creation failed; inspect Supabase settings (no secrets logged)');
  console.log(JSON.stringify({ provider: options.identifier, applied: true }));
}
