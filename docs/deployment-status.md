# Web deployment — 2026-11-20

Live production URL: https://wortschatz-uz-asror571s-projects.vercel.app
Private source: https://github.com/Asror571/wortschatz-uz
Deployed commit: 12f4bba0dd1d928c1fe06d2372f4641c0bb7f53d
Deployment: dpl_EnS6JeZsPqA8jem2hW5TqXKmQb51, READY, production, Singapore sin1.
Vercel project: prj_HApMElSichxaA1Zbs7pNPlftNRYj; team asror571s-projects. Node 22.x / Next.js.
Cloud Supabase project: lwikngnabxriabjrcnlv, Singapore, owner-created free project.

## Source and schema

Web-only source is isolated at /home/asrorbek/.codex/deployments/wortschatz-uz. Original development workspace and unrelated parent project were preserved. Native packs, raw owner vocabulary/intake files, detailed review reports, local progress and credentials were excluded from GitHub. The private repository retains publicly sourced supplemental entries and small disposable test fixtures. No secrets were committed.

All 25 original schema migrations executed as a transaction in the hosted SQL editor. Migration versions/names were recorded in supabase_migrations.schema_migrations, protected with RLS. Metadata-only seeds produced 56 categories. Verification: 0 words, 0 users, 0 review_log rows, 0 public tables without RLS, private vocabulary-audio bucket. No original word, progress or account migration took place. Audio remains paused. Production learner vocabulary is empty; study flows require reviewed and appropriately licensed content. Do not report the entire product acceptance criteria as achieved.

## Runtime configuration and verification

Vercel stores publishable API configuration and a sensitive server-only Supabase key. LOCAL_PILOT_ENABLED=false and AUTH_GOOGLE_ENABLED=false. The site origin and Supabase exact auth callback allowlist match the production URL. Google/Telegram integrations are not enabled. Production pages are publicly reachable; Vercel previews retain protection, and app Auth/RLS/role guards protect private operations. No custom domain, monitoring drain or automatic Git-push integration was configured; deployment used Vercel's connected Git source API.

Web-only lint/typecheck passed, 201 unit/DB tests passed and 1 private-artifact test explicitly skipped. Production build with actual cloud configuration passed locally and on Vercel. No server-key matches in local production client bundles. The first remote build exposed an overly broad .vercelignore rule; the deployed commit anchors native exclusions at the root, preserving lib/mobile and app/api/mobile.

Live checks: /, /words, /study and /admin return HTTP 200; /api/learn/catalog returns HTTP 200, 56 category metadata rows and no vocabulary. /api/admin/content and /api/admin/stats return HTTP 403 anonymously. Cloud anonymous admin stats RPC is denied (401). Hosted pages were observed in the in-app browser. Runtime error/fatal log query for this deployment returned no matching logs; no wider monitoring or long-term reliability claim is made.

Production environment material is stored only in ignored .env.production.local in the isolated checkout (0600); canonical development .env.local is unchanged. The deployment was verified before declaring it READY.

## Subsequent owner-authorized native stage

On 2026-11-20 the owner authorized the mobile cloud/APK stage. Existing internal content was appended to the cloud with original word IDs and review/license states: 1056 words, 57 categories and 10 rules. Anonymous visibility is still zero. The initial zero-word deployment observations above remain the historical deployment baseline. See mobile-cloud-apk.md for migration and build evidence.


## Google auth activation — 2026-11-21

Current production deployment dpl_DE8bBm5PA6EFp2zuPw2aSW23E4Wh, source 4f010ca6cc43618734d750c823d2d0ad7eff9b00, is READY at the existing alias. AUTH_GOOGLE_ENABLED=true; AUTH_TELEGRAM_ENABLED=false. Google OAuth client was created and stored only in Supabase after owner approval; actual user email/profile consent was separately approved, and real web login/session reload succeeded. Supabase manual linking and the exact native callback are enabled. No RLS, source licenses, content visibility or user roles were changed. Details and limits: shared-auth.md.
