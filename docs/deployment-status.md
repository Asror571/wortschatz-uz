# Web deployment — 2026-11-20

Requested destination: GitHub account Asror571, new private repository wortschatz-uz; Vercel team asror571s-projects, project wortschatz-uz.

Vercel project created: prj_HApMElSichxaA1Zbs7pNPlftNRYj. No deployment exists yet. No secrets or vocabulary have been uploaded. Local project linkage lives in ignored .vercel/project.json. .vercelignore excludes local environments, import artifacts, mobile packs, detailed review files and test outputs; category metadata required by the web build remains included.

Blocking external setup: browser sign-in to GitHub and Supabase. The GitHub connector is authenticated for repository reads but exposes no create-repository or push operation; CLI has no remote or gh login. Supabase is currently local-only, and its dashboard requires sign-in. The owner requested a new cloud Supabase project; no cloud project, password, migrations or data migration has been created yet.

After sign-in: create private repository; prepare an isolated app-only source checkout, scan staged files for credentials and source artifacts, commit and push; create the cloud database, apply ordered migrations without resets, configure RLS/Auth/Storage and production environment values; build a protected Vercel release and verify browser → API → cloud database before reporting success. Do not copy local-only pilot credentials, users, roles or progress to production. Internal-only vocabulary must retain its scope and review status; no automatic public publishing or CSV promotion. Audio remains paused.

Most recent app verification before deployment preparation: 223 unit/DB tests, 6 live Auth/DB flows, production build passed. Deployment configuration is not a live release or evidence that cloud flows work.
