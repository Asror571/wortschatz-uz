"""Regression coverage for structural staging; no persistent database operations."""
import csv
import importlib.util
import json
import os
import sys
import tempfile
import unittest
from unittest.mock import patch
from types import SimpleNamespace
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location('vocab_pipeline', ROOT/'scripts/import_vocab/pipeline.py')
assert SPEC and SPEC.loader
pipeline = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = pipeline
SPEC.loader.exec_module(pipeline)


class ParserTests(unittest.TestCase):
    def row(self, de, uz, n=1):
        return pipeline.SourceRow(f'p01-r{n:03d}',1,n,1,10,25,308,de,uz,[])

    def test_unexpected_pdf_layout_fails_closed(self):
        page=SimpleNamespace(page_number=1,extract_words=lambda **kwargs:[],lines=[])
        from contextlib import nullcontext
        with patch.object(pipeline.pdfplumber,'open',return_value=nullcontext(SimpleNamespace(pages=[page]))):
            with self.assertRaisesRegex(ValueError,'unique DEUTSCH header'):
                pipeline.extract_rows(Path('unused.pdf'))

    def test_split_uses_coordinates_not_whitespace(self):
        token=pipeline.Token
        # Both cells contain spaces; shuffled input must still split by x0.
        left,right=pipeline.split_columns([
            token('nima?',345,360,12,20),token('Wie heißt du?',48,100,12,20),
            token('Isming',308,340,12,20)],308)
        self.assertEqual(left,'Wie heißt du?')
        self.assertEqual(right,'Isming nima?')

    def test_noun_article_and_plural(self):
        value=pipeline.parse_german('der Tisch (die Tische)')
        self.assertEqual((value['lemma'],value['article'],value['plural'],value['pos']),('Tisch','der','die Tische','noun'))

    def test_singular_plural_only(self):
        self.assertTrue(pipeline.parse_german('die Schweiz (Sg.)')['sg_only'])
        self.assertTrue(pipeline.parse_german('die USA (Pl.)')['pl_only'])
        self.assertEqual(pipeline.parse_german('die USA (Pl.)')['plural'],'')

    def test_verb_forms_and_separable_marker_preserved(self):
        value=pipeline.parse_german('heißen (du heißt, er/es/sie heißt)')
        self.assertEqual(value['lemma'],'heißen')
        self.assertEqual(value['verb_forms'],'du heißt, er/es/sie heißt')
        value=pipeline.parse_german('zusammen|leben')
        self.assertTrue(value['separable'])
        self.assertEqual(value['lemma'],'zusammen|leben')
        self.assertIn('pos_needs_review',value['qc_flags'])

    def test_grammar_exclusion_is_exact(self):
        self.assertEqual(pipeline.parse_german('der / das / die')['record_type'],'grammar')
        self.assertEqual(pipeline.parse_german('ein / ein / eine')['record_type'],'grammar')
        self.assertEqual(pipeline.parse_german('der / das Ketchup (Sg.)')['record_type'],'vocabulary')

    def test_ambiguous_articles_are_not_guessed(self):
        for raw in ['der / das Ketchup (Sg.)','(das) Weihnachten (die Weihnachten)']:
            result=pipeline.parse_german(raw)
            self.assertEqual(result['article'],'')
            self.assertIn('ambiguous_article',result['qc_flags'])

    def test_unbalanced_metadata_is_not_removed(self):
        raw='sein (ich bin, du bist, er/es/sie ist, wir sind, ihr seid, sie'
        self.assertEqual(pipeline.parse_german(raw)['lemma'],raw)
        record=pipeline.stage_rows([self.row(raw,'sind)')],'fixture','hash')[0]
        self.assertIn('unbalanced_parentheses',record['qc_flags'])
        self.assertIn('suspect_translation_fragment',record['qc_flags'])
        self.assertIn('split_row_candidate',record['qc_flags'])
        self.assertEqual(record['translation_uz'],'sind)')

    def test_qc_does_not_fix_translations(self):
        raw='u dan Швейцарии.'
        record=pipeline.stage_rows([self.row('Er kommt aus der Schweiz.',raw)],'fixture','hash')[0]
        self.assertEqual(record['translation_uz'],raw)
        self.assertIn('cyrillic_uz',record['qc_flags'])
        record=pipeline.stage_rows([self.row('heißen','atalmoq, atalmoq')],'fixture','hash')[0]
        self.assertIn('repeated_translation',record['qc_flags'])
        self.assertEqual(record['translation_uz'],'atalmoq, atalmoq')

    def test_empty_and_split_rows_are_not_merged(self):
        records=pipeline.stage_rows([self.row('der Tisch',''),self.row('wie','qanday',2)],'fixture','hash')
        self.assertEqual(len(records),2)
        self.assertIn('empty_translation',records[0]['qc_flags'])
        self.assertIn('split_row_candidate',records[0]['qc_flags'])

    def test_duplicates_link_first_source_without_deleting(self):
        rows=[self.row('der Tisch (die Tische)','stol',1),self.row('der Tisch (die Tische)','stol',2),self.row('der Tisch (die Tische)','stol',3)]
        records=pipeline.stage_rows(rows,'fixture','hash')
        self.assertEqual(len(records),3)
        self.assertEqual(records[1]['duplicate_of_source_id'],'p01-r001')
        self.assertEqual(records[2]['duplicate_of_source_id'],'p01-r001')
        self.assertEqual(records[0]['duplicate_of_source_id'],'')

    def test_all_rows_need_review_and_proposals_are_empty(self):
        record=pipeline.stage_rows([self.row('der Tisch (die Tische)','stol')],'fixture','hash')[0]
        self.assertEqual(record['status'],'needs_review')
        self.assertEqual(record['license_status'],'internal_only')
        self.assertTrue(all(value=='' for key,value in record.items() if key.endswith('_proposal')))

    def test_csv_roundtrip_preserves_punctuation_unicode_and_separator(self):
        records=pipeline.stage_rows([self.row('zusammen|leben','yashamoq birga')],'fixture','hash')
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/'words.csv'
            pipeline.write_csv(path,records)
            with path.open(encoding='utf-8',newline='') as handle:
                result=list(csv.DictReader(handle))[0]
            self.assertEqual(result['raw_de'],'zusammen|leben')
            self.assertEqual(json.loads(result['qc_flags']),records[0]['qc_flags'])
            self.assertEqual(result['separable'],'true')

    def test_report_caps_each_flag_at_fifty_examples(self):
        records=pipeline.stage_rows([self.row('wie','в',n) for n in range(1,61)],'fixture','hash')
        report=pipeline.build_report(records,[],'hash','fixture')
        section=report.split('## `cyrillic_uz`')[1].split('## ')[0]
        self.assertIn('Jami: **60**',section)
        self.assertIn('p01-r050',section)
        self.assertNotIn('p01-r051',section)


@unittest.skipUnless(os.environ.get('VOCAB_SOURCE_PDF'),'Set VOCAB_SOURCE_PDF for full private-source regression')
class SourceIntegrationTests(unittest.TestCase):
    def test_source_conservation_and_deterministic_outputs(self):
        pdf=Path(os.environ['VOCAB_SOURCE_PDF'])
        with tempfile.TemporaryDirectory() as tmp:
            first=Path(tmp)/'first'
            second=Path(tmp)/'second'
            summary=pipeline.run(pdf,first)
            pipeline.run(pdf,second)
            for name in ['words_import.csv','excluded_rows.csv','qc_report.md','source_rows.json','summary.json']:
                self.assertEqual((first/name).read_bytes(),(second/name).read_bytes(),name)
            source=json.loads((first/'source_rows.json').read_text())
            with (first/'words_import.csv').open(encoding='utf-8',newline='') as handle:
                words=list(csv.DictReader(handle))
            with (first/'excluded_rows.csv').open(encoding='utf-8',newline='') as handle:
                excluded=list(csv.DictReader(handle))
            self.assertEqual(summary['source_rows'],741)
            self.assertEqual(len(words),739)
            self.assertEqual(len(excluded),2)
            self.assertEqual(len(source['rows']),len(words)+len(excluded))
            self.assertEqual(sum(p['table_bands']-p['lesson_headings'] for p in source['pages']),741)
            self.assertTrue(all(p['token_count']==p['assigned_tokens'] for p in source['pages']))
            by_id={r['source_id']:r for r in source['rows']}
            self.assertEqual(set(by_id),{r['source_id'] for r in words+excluded})
            seen=set()
            for row in words+excluded:
                self.assertEqual(row['raw_de'],by_id[row['source_id']]['raw_de'])
                self.assertEqual(row['translation_uz'],by_id[row['source_id']]['raw_uz'])
                self.assertEqual(row['status'],'needs_review')
                self.assertEqual(row['license_status'],'internal_only')
            for row in words:
                if row['duplicate_of_source_id']:
                    self.assertIn(row['duplicate_of_source_id'],seen)
                seen.add(row['source_id'])
            self.assertFalse(summary['database_loaded'])


if __name__=='__main__':
    unittest.main()
