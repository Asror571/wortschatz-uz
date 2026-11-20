# Study navigation verification — 2026-11-17

Scope: five-tab shell, Study Hub, source collection drilldowns, combined selections, personal saved/difficult words, compact dictionary filters, word dialogs/deep links and same-day browser session resume. This report does not certify the complete expanded product brief.

- `npm run check`: ESLint, strict TypeScript and 144 unit tests passed, including collection union/source order, personal sets, article restrictions, safe URLs, progress, account/day-scoped draft validation and private saved-word RLS.
- Playwright: all 52 browser tests passed with three Chromium workers on port 3001. Includes Hub → category → five-word session → refresh/Continue → finish → parent, no duplicated saved attempts, URL filters/back, combined selections, guest favorites, article pool/exit confirmation and full word return links.
- Responsive checks: 360, 390, 768 and 1280px across hub, category browser/detail, article hub, profile and dictionary; no horizontal overflow. Mobile Study and dictionary screenshots visually inspected.
- `npm run test:live`: all 3 real local Supabase flows passed without API mocks. Includes saved-word POST/read/delete, actual Auth, source vocabulary, assessed review writes, article games, onboarding and all 301 owner source entries. Test accounts are cleaned up.
- `npm run db:test`: 14 pgTAP assertions passed. Migration 009 applied locally; its private saved-word policies additionally executed unchanged in PGlite unit tests.
- `npm run test:topics`: 2 source/parser tests passed.
- `npm run build`: optimized production compilation and TypeScript completed successfully.
- Development service restarted on port 3001; `/study` returned HTTP 200.

Known limits: unfinished drafts are local to one browser/account/Tashkent day. Existing Leitner scheduling is retained. Authored lesson goals/dialogs/stars, article sub-rule decks, custom decks, language/theme expansion, additional reviewed content/media, analytics and PWA remain staged in implementation-plan.md. Audio generation remains paused.
