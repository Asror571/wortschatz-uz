# Wortschatz — Wisdom design specification

## Verified reference (2026-11-17)

Owner-provided source: https://wisdomlugati.uz/. Inspected the rendered desktop and 390px mobile homepage, search suggestions, public word detail page and registration page. Computed styles were read from visible DOM elements. The personal vocabulary page redirects to registration; authenticated learning/game/result screens were not available. These limitations are not a blocker for the shared design milestone.

## Extracted tokens and implementation mapping

| Token              | Observed value                                       | Application                                                                                                    |
| ------------------ | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Main blue          | `#0064eb`                                            | Primary actions and active controls                                                                            |
| Header             | Sky/teal blue, approximately `#2985b1`               | Full-width top navigation; implementation uses darker `#17658c` with dark-on-white active pill for AA contrast |
| Text               | `#1a1b1c`                                            | Main text                                                                                                      |
| Light surface      | `#eff6fc`                                            | Secondary panels and page canvas                                                                               |
| White              | `#ffffff`                                            | Word cards and search                                                                                          |
| Word panel blue    | `#d6f0fc`                                            | Secondary accents; dark text for AA                                                                            |
| Typeface           | Mona Sans Variable                                   | Locally hosted official OFL font                                                                               |
| Desktop hero       | 52px, 700                                            | 52px on desktop, 30px on mobile                                                                                |
| Mobile hero        | 30px / 34.5px, 700                                   | Main mobile title                                                                                              |
| Word title         | 36px, 700                                            | Source word card heading                                                                                       |
| Section title      | 30–40px, 700                                         | Responsive section headings                                                                                    |
| Card title         | 20px, 600                                            | Activity/lesson cards                                                                                          |
| Body               | 16px, 400                                            | Main prose; labels at 12–14px                                                                                  |
| Controls           | 14–15px, 500–600                                     | Nav and pills                                                                                                  |
| Pills              | Fully rounded                                        | Search, navigation, primary buttons                                                                            |
| Cards              | Rounded white containers, about 24–32px outer radius | Shared surface and word card                                                                                   |
| Meaning panel      | 12px radius, 16px padding                            | Definition/translation panel                                                                                   |
| Button padding     | 10px 28px                                            | Adapted with >=44px minimum target                                                                             |
| Blue action shadow | `0 4px 12px rgb(0 100 235 / .25)`                    | Shared CTA/button shadow                                                                                       |
| Spacing            | 8/12/16/24/32px recurring                            | Named shared CSS spacing variables                                                                             |

Original desktop header uses translucent white nav capsules and white text. Home uses a sky/cloud background fading into white and a large central rounded search box. Search suggestions are white divided rows with lemma, part of speech, translation and level. Word detail puts the large lemma first, then audio/metadata, image and light-blue meaning panels. Registration is one centered white card with rounded provider actions.

## Assumptions for screens unavailable publicly

- Learn, review, progress, games and admin inherit the verified blue/white palette, font, pill actions and rounded panel system. Their layout is an adaptation, not a verified copy of private Wisdom screens.
- Wisdom's public mobile site shows a menu button, not the requested learning app's bottom navigation. Preserve five accessible bottom destinations for this mobile learning application; treat that as an explicit adaptation.
- Build a lightweight original CSS sky treatment; do not copy proprietary background artwork, logos, vocabulary, illustrations or site text. Existing original vocabulary images remain in use.
- Keep the source corpus and learner progress. Internal content/license notices remain visible. Missing examples/IPA/conjugations are never invented.
- Reference contrast is improved where needed: use dark blue text on pale surfaces rather than low-contrast light-blue labels.
- Completed milestones cover shared tokens, layout/navigation, home search, daily ring and ten-word mixed learning with flashcard swipes. Backend/SRS replacement, additional locales, admin and offline support are subsequent functional milestones, as itemized below. Audio provider generation remains dependent on configured credentials.

## Latest onboarding adaptation

`/onboarding` uses a centered rounded white panel, blue pill actions, 16px body copy and short opacity transitions respecting reduced motion. Welcome has a primary setup action and a secondary quick-start link. Three questions collect purpose, self-assessed level, then goal plus up to three interests. Mobile action buttons are fixed near the bottom with reserved content padding. Loading uses skeleton panels. The five-word lesson opens automatically; registration is suggested only after completion. Private Wisdom onboarding screens were not accessible, so this is an adaptation of its inspected public word/login surfaces.

## Screen inventory and components

| Screen                            | Components and current status                                                                                                                                                                         |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home `/`                          | Daily mission, continue CTA, daily goal ring, streak/week calendar, actual learning totals, lesson shortcuts. Wisdom-derived search/header/theme implemented in the current milestone.                |
| Lessons `/categories`             | Lesson/topic tabs, counts, mastery bars, collection entry links.                                                                                                                                      |
| Lesson `/lessons/[id]`            | Source-word preview, meaning visibility toggle, study CTA and learning-step explanation.                                                                                                              |
| Dictionary `/words`               | German/Uzbek search, article/lesson/collection filters, illustrated cards, expandable source details.                                                                                                 |
| Learn `/study`                    | Batch controls, source word/article/plural/type, available examples/audio/image, group preview and retrieval exercises. IPA and structured conjugations require sourced data and additive migrations. |
| Practice `/games`                 | Purpose filters; picture recognition, picture recall, memory pairs, letter ordering and mistake recall.                                                                                               |
| Article practice `/articles`      | Memory, suffix rules, baskets and sprint; separate stored article progress and published rule cards.                                                                                                  |
| Review                            | Existing due-first Leitner queue; dedicated review screen and requested SM-2/FSRS migration remain to implement.                                                                                      |
| Session result                    | Actual score/XP feedback, mistakes/repair and next-action links. Default batch is now ten; five/twenty remain selectable within daily limits.                                                         |
| Progress `/progress`              | Seen/mastered totals, answer accuracy, box distribution, next review and computed milestones. Weekly chart and persisted XP/level need further work.                                                  |
| Onboarding `/onboarding`          | Welcome, three questions, future interests, quick start, local/account persistence and five-word mini lesson.                                                                                         |
| Login `/login`                    | Google/Telegram and local guest/pilot paths. Email flow remains to implement.                                                                                                                         |
| Account merge `/auth/complete`    | Explicit guest-history merge and retry state.                                                                                                                                                         |
| Settings/language                 | Standalone screen and Russian/English UI catalogs remain to implement.                                                                                                                                |
| Admin                             | Protected list/editor, bulk import review, audio upload, category/level assignment and card preview remain to implement.                                                                              |
| Offline/PWA                       | Manifest, service worker, current-batch persistence/cache and offline/error states remain to implement.                                                                                               |
| Audio comparison `/audio-compare` | Existing internal comparison tooling; no provider-generated audio has been created.                                                                                                                   |

Every screen requires a reference assignment and comparison at 360, 390, 768 and 1280px before visual completion. Also check keyboard order, focus, reduced motion, 44px touch targets, AA contrast and overflow. Performance targets must be measured, not assumed.

## Assumptions and content constraints

- Continue in the existing Next.js/Supabase project, preserving learner history and using additive, reviewed migrations.
- Private/missing screens inherit the inspected public Wisdom visual language; their exact private layouts remain unverified.
- Preserve the existing sourced vocabulary. The local pilot already has more than 100 A1.1/source entries; a sample seed should select source-backed entries rather than fabricate a Momente word list or translations.
- A1–B2/exam/IPA/conjugation fields and Russian/English translations must remain absent or pending until verified content is available. Empty levels must not imply available lessons.
- Learners must continue to see only appropriately published content; internal pilot/license restrictions remain in force.
- The new specification requests audio again, but paid generation still depends on configured provider credentials. Never fabricate MP3s or expose credentials. Browser German speech is a fallback, not a claim of stored/offline audio.
- SRS replacement requires a migration strategy for existing Leitner states and regression tests; do not silently reset history.

## Implementation and verification

Shared tokens are in `app/globals.css`; the font and OFL license are in `app/fonts`. Compare adaptations at 360, 390, 768 and 1280px; verify overflow, keyboard focus, 44px targets and reduced motion. Lint, strict types and tests run after this milestone. Performance and private-screen equivalence must not be claimed without measurement/access.

## Navigation milestone — revised owner brief

The supplied dictionary screenshot highlights a tall filter block and unclear separation between browsing and learning. The current milestone uses the verified Wisdom blue/white tokens and adds a consistent hierarchy. Private Wisdom learning screens remain documented adaptations.

Navigation map:

- `/` → Home; `/study` → Yodlash hub; `/games` → Mashq; `/words` → Lug‘at; `/profile` → Profil.
- `/study/categories` → `/study/categories/[slug]` → `/study/session?category=[id]`.
- `/study/lessons` → `/study/lessons/[id]` → the same session route.
- `/study/articles` → `/study/articles/der|die|das` → article-filtered session; mixed/rules link to the existing article workshop.
- `/study/review` → due-only session; `/study/my-words` → saved/difficult source words.
- `/words/[id]` → full source card with a safe in-app return path.
- Legacy query-based `/study?...` links redirect to `/study/session?...`; existing source content and SRS rules remain intact.

Shared inventory: HubCard, CollectionHeader, CollectionCard, ArticleBadge, WordRow, WordCard, WordDrawer, FilterChips, StickyCTA and ProgressRing. Cards in the new collection browser open details when tapped; selection mode chooses several collections and exposes one combined-session CTA. Detail pages have an explicit parent, a source-word list and bottom start action. Search/filter state belongs in shareable URLs; scroll restoration supplements those URLs. Active sessions hide the tabs; setup and results keep navigation available.

Lesson organization uses actual existing source lessons and their levels. No fictitious A1.2/B1 lesson content, dialogs, stars or CEFR coverage is fabricated. Unavailable exercise/media/retention features remain in the implementation plan. Personal saved words require own-user RLS; guest preferences remain local until an explicit account save.


## Phase 2 polish — 2026-11-18

Preserve the established blue/white geometry and article symbols. Add semantic `--surface`, `--banner-blue`, `--warm-text` dark variants under `data-theme`; no alternate visual brand. Public theme/effects cookies prevent navigation flashes while account/guest preferences remain the source of truth. The modified Latin font family is WortSans under OFL (upstream RFN respected); appearance/weight axis match the source face.

Motion: `lib/preferences/motion.ts` and CSS tokens use 180ms micro / 240ms page timings. Existing onboarding fades use the shared token; press feedback uses transform, skeleton breathing uses opacity. OS reduced motion and the Effects off setting disable/simplify motion. No unmeasured 60fps or animation-completeness claim. Settings groups are Learning, Appearance and Audio with >=44px targets, 16px controls and live saving confirmation. Added 8 visual snapshots for mobile/desktop light/dark Library and Settings.

## Learner comfort pass — 2026-11-19

Home now leads with a short welcome and the actual next learning action; dictionary search remains available through a 44px header shortcut and a secondary search section. This preserves search functionality while keeping the learning CTA visible on a mobile first screen. Session stage markers explain Meet → Recall → Result without creating skip controls. Failed retrievals are reinserted after two intervening cards where possible. Summary offers a focused typed repair of the exact missed set, explicitly ungraded and persisted in the same-browser draft. No extra XP, SRS promotion, vocabulary or generated mnemonics are added.
