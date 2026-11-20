# Accessibility — phase 2 reliability batch, 2026-11-18

Baseline axe scan at 390px found four dictionary count-pill contrast violations (2.95–3.59:1). Removed count opacity and added semantic dark surfaces/text/primary/banner colors. New dark theme is applied through validated own-account/guest preferences and a harmless theme cookie to avoid a light flash on navigation. No auth data is stored in this cookie.

Verified automated WCAG A/AA scans: Home, Study Hub, Library, Profile, Settings, Lessons, Article Hub and Progress in light and dark themes (16 scans, no violations). Uses [axe through Playwright](https://playwright.dev/docs/accessibility-testing), including WCAG 2.2 AA tags. This is not a full WCAG certification and cannot replace manual screen-reader/contrast assessment of every active game state.

Responsive matrix: 360/390/768/1280px × light/dark × system reduced-motion on/off across Home/Hub/Library/Settings/Lessons/Articles (96 screen visits), with no horizontal overflow. Settings additionally tested at 200% root text size at all four widths. Native word dialogs trap focus and support Escape; a single-dismiss guard prevents duplicate history-back events. Existing article labels retain blue square/red triangle/green circle plus article text. Controls keep >=44px minimum targets; settings labels/inputs use 16px body text. Feedback and saving/retry messages use live regions.

Visual regression: 8 committed Linux Chromium screenshots for Library/Settings at 390 and 1280px in light/dark. Representative mobile dark library and desktop light settings were visually reviewed. Snapshot generation alone is not a pass: rerun comparisons after generating references. CI runs axe and screenshot checks with the normal e2e suite; workflow is `.github/workflows/wortschatz-quality.yml` at repository root.

Remaining checks: physical Android/iOS, NVDA/VoiceOver/TalkBack, keyboard walkthrough of every timed game and 200% scaling on all screens; effects on real mid-range phones; dark colors in every feedback/game state. Do not claim flawless dark parity for untested states.
