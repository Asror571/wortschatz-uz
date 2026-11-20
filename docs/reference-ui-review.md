# Reference UI and learning journey

Reference: https://testmakon.uz/ (reviewed 2026-11-17, desktop and 360px).

Its clear hierarchy comes from a short headline, one dominant action, restrained accent colors, generous whitespace and consistent direction cards. The visible start sequence reduces uncertainty. Mobile navigation keeps primary destinations close. We adopt these organizational principles in our existing design, with locally served Manrope typography (OFL license in `app/fonts/OFL.txt`). We do not reproduce the reference's branding or copy.

For vocabulary learners, the primary job is deciding what to do next. The home page therefore prioritizes due words, resumes an unfinished collection, and offers a five-word session within the daily limit. Lesson overviews expose source words, optional hidden meanings and the three learning steps. Previewing has no SRS effect.

Games are filtered by purpose: recognition, productive recall and mistake repair. Deep links from home point to the corresponding game card. Article practice remains available from the game hub and desktop navigation. Mobile has five destinations: today, lessons, dictionary, games and progress.

Progress distinguishes encountered words from mastered words. It displays actual Leitner box counts, today's answer accuracy, Tashkent-based review scheduling and computed small milestones. It does not fabricate skill percentages or promise measured retention improvements. After a session, learners can inspect progress or practice articles/mistakes. Optional practice remains separate from assessed SRS attempts.

Long entrance animations, artificial urgency, AI chat, leaderboards and payments are not part of this implementation. Audio remains paused. Content source and review restrictions remain in effect.
