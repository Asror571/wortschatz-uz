import { createClient } from '@supabase/supabase-js';
import { execFileSync } from 'node:child_process';
const origin = 'https://wortschatz-uz-asror571s-projects.vercel.app';
if (process.env.APP_URL !== origin || process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://lwikngnabxriabjrcnlv.supabase.co') throw new Error('Unexpected cloud target');
const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession:false, autoRefreshToken:false } });
const identifier = 'custom:telegram', issuer = `${origin}/auth/telegram/oidc`;
const current = await admin.auth.admin.customProviders.getProvider(identifier);
if (current.error || !current.data || !['https://oauth.telegram.org',issuer].includes(current.data.issuer)) throw new Error('Unexpected Telegram provider; review required');
const ready = await admin.rpc('telegram_bridge_ready');
if (ready.error) throw new Error('Apply the checked-in bot-code migration first');
if (process.argv.includes('--webhook')) {
  const token = process.env.TELEGRAM_BOT_TOKEN, secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!token || !secret) throw new Error('Server-only bot credentials missing');
  async function api(method, payload = {}) {
    // Pass the official API URL through stdin rather than exposing a bot token in process arguments.
    const config = `url = ${JSON.stringify(`https://api.telegram.org/bot${token}/${method}`)}\nheader = "Content-Type: application/json"\ndata-binary = ${JSON.stringify(JSON.stringify(payload))}\n`;
    let data;
    try { data=JSON.parse(execFileSync('curl',['--silent','--show-error','--fail','--max-time','20','--config','-'],{input:config,encoding:'utf8',stdio:['pipe','pipe','pipe']})); }
    catch { throw new Error(`Telegram ${method} connection failed (credentials not logged)`); }
    if (!data.ok) throw new Error(`Telegram ${method} failed (credentials not logged)`); return data.result;
  }
  const me = await api('getMe'); if (me.username !== 'authasrorbot' || String(me.id) !== '9219136813') throw new Error('Wrong bot');
  const old = await api('getWebhookInfo'); const url = `${origin}/auth/telegram/webhook`;
  if (old.url && old.url !== url) throw new Error('Another webhook exists; refusing replacement');
  const probe = await fetch(url, {method:'POST'}); if (probe.status !== 401) throw new Error('Deploy the protected webhook first');
  await api('setWebhook', {url, secret_token:secret, allowed_updates:['message']});
  console.log(JSON.stringify({webhookConfigured:true,dropPendingUpdates:false}));
} else if (process.argv.includes('--enable')) {
  if (ready.data !== true) throw new Error('Existing Telegram accounts must enroll with a verified app session before switching issuer');
  const discovery = await fetch(`${issuer}/.well-known/openid-configuration`); const d = await discovery.json();
  if (!discovery.ok || d.issuer !== issuer || !d.code_challenge_methods_supported.includes('S256')) throw new Error('OIDC endpoints are not ready');
  const r = await admin.auth.admin.customProviders.updateProvider(identifier, {issuer,discovery_url:`${issuer}/.well-known/openid-configuration`,authorization_url:`${origin}/auth/telegram/authorize`,token_url:`${issuer}/token`,jwks_uri:`${issuer}/jwks`,scopes:['openid','profile'],pkce_enabled:true,skip_nonce_check:false,email_optional:true});
  if (r.error) throw new Error('Provider update failed; no credentials logged');
  console.log(JSON.stringify({enabled:true,provider:identifier,originalCredentialsUnchanged:true}));
} else if (process.argv.includes('--rollback')) {
  const r = await admin.auth.admin.customProviders.updateProvider(identifier, {issuer:'https://oauth.telegram.org', discovery_url:'https://oauth.telegram.org/.well-known/openid-configuration',authorization_url:'https://oauth.telegram.org/auth',token_url:'https://oauth.telegram.org/token',jwks_uri:'https://oauth.telegram.org/.well-known/jwks.json'});
  if (r.error) throw new Error('Provider rollback failed');
  console.log(JSON.stringify({officialTelegramRestored:true,credentialsUnchanged:true}));
} else console.log(JSON.stringify({provider:identifier,issuer:current.data.issuer,existingAccountsEnrolled:ready.data===true,applied:false}));
