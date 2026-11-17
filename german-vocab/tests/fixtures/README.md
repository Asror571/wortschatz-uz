# Private-source test excerpt

`lesson1.json` contains the first twelve lesson-1 vocabulary candidates from the supplied `Blitz_A1.1_Wortschatz_DE-UZ.pdf`, SHA-256 `53b94d5e9b2a55034d4ab1f3a0ca9507bbc60bc77a85eb8f5f77c05a089166a5`. German/Uzbek source strings are unchanged. Fixed RFC UUIDs are test identities only. Missing example/audio fields are null.

This file is imported only by tests. It is never seeded, published, loaded into Supabase, or imported into production UI. Browser tests replace catalog responses with this excerpt; they do not claim the mocked catalog has passed the production publication constraints. The full licensed staging corpus remains gitignored and QC remains unapproved.

`article-nouns.json` is a second short excerpt: the first twelve parsed singular noun candidates with known articles from the same supplied PDF and unchanged German/Uzbek text, lesson numbers and structural fields. Fixed UUIDs are test-only identities. Its published-rule fixtures quote the TZ suffix list solely to test rule routing; they are not seeded or imported by the production app.
