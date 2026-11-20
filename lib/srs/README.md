# Pure Leitner functions

`index.ts` contains state transitions, due-date calculation, leech detection, learner status and queue construction. All time is supplied explicitly. The module imports no UI, browser, database or network code.

- Box 1 retries in the current session; boxes 2–5 use 1/3/7/21 calendar days.
- Calendar due dates are midnight in Asia/Tashkent (UTC+5), including month/year boundaries.
- Correct advances one box (maximum 5); wrong resets to 1 and increments lapses.
- Mastery follows the literal TZ condition: box 5 **and** at least two consecutive correct answers overall. It does not require two additional correct reviews inside box 5.
- Due words precede new words; queue caps are 100 reviews and the remaining daily new-word goal (5/10/20).
- The study UI offers up to two additional retries after an error; leeches get a supportive notice. State remains due if those retries still fail.

Server routes and guest replay call the same functions. SQL only provides transactional storage, optimistic revisions, idempotency and daily caps; it does not implement a second SRS algorithm.

Word review events marked `sm2-v1` use `sm2.ts`; unversioned historical events retain this Leitner implementation. The migration is lazy: existing due dates are not rewritten; an early successful practice cannot advance retention. SM-2 maps recognition to quality 3, independent recall to 4, flashcard Easy to 5, assistance to 2 and failure to 1. New word state carries nullable `sm2` metadata; old article scheduling stays separate. See `docs/learning-phase-c-verification.md` for evidence/compatibility policy.
