# UI refinement — 2026-11-27

## Phase 1: audit before implementation

Context inferred from the project: German vocabulary learning for Uzbek speakers, primarily mobile, with Uzbek/Russian/English UI. Preserve Next.js, the existing icon set, Noto Sans Latin/Cyrillic font, current routes and all content/auth/SRS rules.

Reviewed source: shared JSON tokens and generator, global/component CSS, shell/navigation, auth frame, dashboard, study hub, catalog, games, existing components and browser tests. Inspected the running local application with real internal trial content: home, study, words, games and login; settings, Speak, collections and study entry states were also opened. Production content access is a separate existing constraint.

Impact-ranked findings:

1. High: repeated daily-goal/statistics blocks compete with the next learning action.
2. High: game cards use identical filled blue actions, with weak prioritization.
3. Medium: thick navigation, repeated pills, broad radii and saturated action shadows make the interface heavy.
4. Medium: token system already exists but shadows, typography and legacy fields still use disconnected constants; duplicate CSS overrides obscure the actual design.
5. Medium: desktop study paths remain a long single column; mobile whitespace can be better balanced.
6. Accessibility: 44px targets and focus handling exist; preserve them and verify contrast, dark mode, long copy and keyboard forms after changes.

## Design direction

Keep a restrained blue primary, use warm amber only as a supporting accent, neutral surfaces and strong text. One local Noto Sans family. A 4/8px grid; 12px controls,20px cards; one quiet elevation system. Light header, clear selected navigation, quieter secondary actions, compact responsive card grids. Preserve article colors and symbols. Refine existing components rather than introducing duplicate UI infrastructure. No new dependencies/features.

## Verification plan

Build/lint/typecheck/unit tests; exercise/navigation regression; responsive checks at360/768/1280 for changed screens; keyboard focus,loading/empty/error/success and disabled controls; light/dark contrast report. Separate intentional visual baseline changes from functional regressions.

## Implemented design system (2026-11-28)

- Primary blue #1D4ED8; warm supporting accent #8B5B13; canvas #F6F7F9; text #202A3B. Both themes retain semantic success/warning/danger/info and article colors/symbols.
- Ten-step neutral palette in the existing JSON token source; generated CSS includes shadows as well as palette,spacing,type and radius.
- Existing local Noto Sans supports Latin/Cyrillic. Type scale12/14/16/20/24/32/40px; balanced headings with1.2 line-height.
- 4/8px spacing;12px controls,20px cards,24px sheets;48px controls,44px small buttons. Existing Button now includes danger and small/medium/large styles with loading/disabled states.
- Existing cards,fields,badges,modal/sheet,tabs,list,toast,skeleton and empty states retain their behavior and share the refined foundation. No additional UI framework or font dependency.

## Before / after by screen

| Screen                       | Before                                                                       | After                                                                                                          |
| ---------------------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Shared navigation            | Heavy dark header and competing blue account action                          | Quiet surface header, visible selected state, secondary account action; mobile bottom navigation retained      |
| Home                         | Gradient hero, saturated action shadow and duplicated goal/streak totals     | Flat bordered hero, one clear primary CTA; duplicated sidebar totals removed                                   |
| Study                        | Long desktop single column; proposed tablet three columns cramped long words | One/two/three columns at mobile/tablet/wide desktop, with space for Uzbek labels                               |
| Dictionary / collections     | Rounded one-off fields and low-contrast secondary copy                       | Shared field radius,48px controls and AA secondary text                                                        |
| Games                        | Repeated filled blue start actions                                           | Quiet outlined secondary start links; unavailable audio retains disabled explanation                           |
| Login                        | Purple mark, literal colors and faint separator                              | Warm accent mark,semantic text colors and AA separator; same auth flows                                        |
| Settings / Speak / exercises | Mixed legacy control styling                                                 | Shared type,control colors/radii and consistent focus; existing success/error/loading/empty behavior preserved |

## Changed files and purpose

- lib/design/tokens.json; scripts/design/generate-tokens.mjs; app/design-tokens.css — one token source, ten-step neutrals,type/radius/shadow generation.
- app/design-system.css; app/globals.css — refined surfaces,fields,button sizes,secondary links,contrast and navigation; removed obsolete gradient declarations.
- components/ui/button.tsx — reusable size/danger variants.
- components/learning/shell.tsx — header and navigation hierarchy.
- components/learning/dashboard.tsx — goal duplication removed; card radius uses token.
- components/study/hub.tsx — responsive path grid.
- components/games/practice.tsx — quieter start actions and consistent disabled controls.
- components/learning/auth-frame.tsx; components/learning/auth.tsx — semantic auth colors and separator contrast.
- tests/e2e/ui-refinement.spec.ts; .github/workflows/ci.yml — three widths,two themes,seven routes and automated WCAG coverage in CI.
- tests/e2e/learner.spec.ts — progress persistence assertion now checks the accessible goal value, rather than removed duplicate text.
- tests/e2e/polish-visual.spec.ts-snapshots/* —8 intentional visual baselines updated.
- docs/design-contrast-report.json —56 verified semantic color pairings.

## Remaining issues

Content access is unchanged: the production internal_only corpus is unavailable to ordinary learners. Audio assets,cloud media reconnection and physical iPhone signing remain separate existing work. This UI task does not claim those dependencies are complete. Administrative screens inherit tokens; a dedicated content-admin workflow redesign was not part of this pass.

## Final verification

- Build,lint,strict TypeScript and2496 locale checks passed;318 unit tests passed,one existing skip.
  -47 distinct browser scenarios verified across runs:41 existing exercise/access/navigation/localization scenarios and6 new width/theme cases. The combined run was interrupted after the first41 cases; the6 new cases were completed separately. The removed duplicate goal-label assertion failed once,was replaced by the accessible progress-value assertion and passed on isolated rerun.
- New Axe cases cover7 key routes ×3 widths ×2 themes,with an explicit assertion that each requested theme is active. No horizontal overflow or WCAG A/AA violations remained in those checks.
  -56 light/dark token contrast checks passed;4 visual baseline cases regenerated8 screenshots for intentional styling changes.
- Running local real-content screens were inspected; temporary viewport overrides were reset. Artifacts: /home/asrorbek/.codex/artifacts/ui-polish/.
- Reviewed diff: no route,API,authentication,SRS or vocabulary modifications; no new package dependency.

## Mobile learning focus — 2026-11-28

- Replaced repeated mobile introduction copy with a short translated welcome, keeping the detailed introduction at larger widths.
- Compact mission typography/spacing and56px mobile progress ring use the existing type/space foundation; no smaller tap targets were introduced.
- On360×640,the main learning action stays above bottom navigation,including the internal pilot notice. The previous real-browser check showed the bottom of the action covered by navigation; revised spacing was visually verified.
- A resumable session now uses its remaining queue count in the home heading and session summary,instead of advertising a new ten-word batch. The continuation link and stored session are preserved.
- Regression coverage checks short-phone action geometry and an actual five-word practice session resumed with four words remaining. Screenshot: /home/asrorbek/.codex/artifacts/ui-focus/home-360x640.jpg.

## Collection clarity and exit dialog — 2026-11-28

- Mobile collection headers retain the back action while removing duplicate breadcrumbs; descriptions use the full line instead of a narrow column. Desktop breadcrumbs remain.
- Level choices reflect available published collections. A previously bookmarked unavailable level remains visible when selected,so its empty state can be cleared normally; URL/filter behavior is preserved.
- Search has one accessible clear action,returns focus to the field,and announces the filtered collection count. Native WebKit cancellation is hidden to prevent duplicate clear icons.
- Collection cards use quieter40px ordinals and consistent focus transitions.
- Session exit now reuses the shared Modal and Button components. It has a programmatic title/description,explicit safe initial focus,keyboard containment and focus restoration. The shared close glyph uses the existing icon set.
- Effect cleanup respects React Strict Mode rather than closing a mounted dialog during an effect replay. Initial refocus and return focus are covered by the actual browser test.
- Targeted regressions: collection clear/count/legacy level URL and exit dialog keyboard/WCAG checks at360/768/1280 passed. Manual mobile search verified with real local trial content. Screenshot: /home/asrorbek/.codex/artifacts/ui-clarity/category-search-360.jpg.

- Exit copy distinguishes free practice from graded review,so it does not imply XP/SRS writes in an ungraded session.
- Verification:318 unit tests passed (one existing skip);35 browser scenarios passed,including the dialog at three widths. The final copy/focus cases were rerun separately and both passed. Lint,strict TypeScript,locale checks and production build passed.
