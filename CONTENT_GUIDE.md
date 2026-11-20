# Wortschatz content guide

## Source inventory and publication rules

- Keep source files immutable and record their hash, origin, row and license. The original PDF, supplemental revision-backed words and owner-supplied topic list are separate sources.
- `content/user-topics/source.txt` contains 30 topics and 300 bullets. Its final antonym bullet contains two words, so the parser produces **301 lexical candidates**. Preserve both rather than silently dropping one.
- `npm run content:prepare-topics` produces source-exact JSON, CSV and `qc_report.md`. It performs no database writes. All candidates have `status=needs_review` and `license_status=internal_only`.
- Topic metadata can be seeded immediately through `supabase/seed-owner-topics.sql`. This does not publish vocabulary. Empty topics remain hidden from the learning library, while onboarding can save future interests with an availability explanation.
- Learners see published vocabulary under the existing license/RLS rules. Missing audio, IPA, examples or images must be represented honestly; a placeholder is not a generated asset.
- The 1,500-word launch target needs additional reviewed source content. Do not inflate the actual corpus count or invent entries to meet the number.

## Entry template

```json
{
  "lemma": "Apfel",
  "article": "der",
  "plural_source_notation": "¨",
  "plural": "¨",
  "pos": "noun",
  "level": "A1",
  "topic_slug": "owner-topic-05",
  "translation_uz": "olma",
  "ipa": null,
  "example_de": null,
  "example_uz": null,
  "audio_word_url": null,
  "image_url": null,
  "status": "needs_review",
  "license_status": "internal_only"
}
```

This is an intake record, not a completed learner card. The shorthand plural remains source notation until reviewed. A future plural trainer must use a verified full answer, never append suffixes blindly: compound umlauts and replacements such as `Geburtsdatum / -daten` need explicit review. `pl.` means plural-only; an absent plural does not prove singular-only. Nouns can be identified from the explicit supplied article. Unspecified POS for other words remains `other` and is flagged.

## Examples, mnemonics and enrichment

The latest brief authorizes original examples; generated content still goes into proposals with `needs_review`. A qualified reviewer checks two examples per entry before publication. The existing single-example word schema must be extended through a migration before storing multiple published examples.

- A1: short, concrete sentences, familiar vocabulary and one clear meaning. Avoid introducing several grammar points at once.
- A2: everyday contexts and clear referents. Higher levels may add appropriate collocations and connected speech after review.
- Keep the intended sense consistent across Uzbek meaning, image, example, verb forms and exercises.
- Supply natural Uzbek Latin translations. Russian/English remain optional fields, not machine-filled placeholders.
- Verify noun article, full plural, capitalization, verb conjugations, auxiliary and separability individually.
- Add IPA and pronunciation tips only from a verified reference or reviewed specialist work.
- Mnemonics must be brief and helpful; label them as memory aids. Never present invented etymology as fact.
- Preserve actual source content. Corrections must be explicit review decisions with an audit trail.

## Topic sequence

`content/user-topics/topics.json` lists the 30 supplied topics, their A1/A2 source grouping and Uzbek UI titles. The topic metadata seed uses stable IDs. The source has 19 A1 topics and 11 A2 topics; topic 28 has 11 lexical entries. B1/B2 and exam packs are future content work until reviewed datasets exist. Onboarding self-assessed level is a preference, not proof that a matching corpus or CEFR placement score is available.

## Images and audio

Reuse the existing original, consistent noun illustrations and asset manifest. Concrete nouns need an unambiguous object; abstract words may use a meaningful scene or source context. No random hotlinks. Record provenance/license and optimization dimensions. Current imagery is locally optimized by Next/Image; Storage/CDN bulk pipeline remains a separate milestone.

Audio must come from a configured build-time provider after comparison/selection. Record voice, input, output hash and storage location. Never claim an MP3 exists when its URL is null. Browser speech is a future fallback with a genuine German voice check, not offline MP3 caching.

## QA checklist before publication

1. Source, license and stable ID recorded; duplicates checked against the existing corpus.
2. Lemma, sense, article/POS and plural verified; plural-only entries excluded from singular-gender games.
3. Uzbek translation and all examples reviewed; enrichment proposals approved explicitly.
4. Level and topic assignments reflect reviewed content rather than an exam-endorsement claim.
5. Image meaning is unambiguous; alt text does not leak quiz answers.
6. Normal/slow audio works, source text matches, files load and size checks pass.
7. Recognition, typing, listening and context exercises accept the intended answers; umlaut leniency/capitalization remain consistent.
8. Publish through the review workflow and retain provenance. Do not replace existing rows or learner progress silently.

## Approved internal topic publication

The owner subsequently approved loading this exact 30-topic source. `scripts/load-owner-topics.mjs` checks the approved SHA-256, preserves all 301 source entries and their positions, and publishes them only in the local internal pilot. It retains QA flags, source notation and `internal_only`; it does not turn an owner approval into a teacher review or public license clearance. Existing source IDs are not overwritten. Intake files remain review candidates; the import decision is in `load_report.json`.

`words.plural_notation` marks source shorthand. The learner card labels it as a plural symbol and explains the supplied notation; it does not silently expand compound umlauts or replacement plurals. Explicit source forms such as `Visa` and `Konten` are displayed as supplied. Unknown non-noun POS remains unspecified. Public release and a plural-answer trainer still require verified full forms and the QA checklist above.
