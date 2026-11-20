import importlib.util,json,unittest
from pathlib import Path
spec=importlib.util.spec_from_file_location('topic_import',Path('scripts/import_topics/prepare.py'))
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
class TopicsTest(unittest.TestCase):
 def test_source_inventory_and_unexpanded_plurals(self):
  topics,rows=module.parse(Path('content/user-topics/source.txt').read_text())
  self.assertEqual(len(topics),30);self.assertEqual(len(rows),301)
  self.assertEqual(topics[27]['word_count'],11)
  self.assertTrue(all(r['status']=='needs_review' and r['license_status']=='internal_only' for r in rows))
  self.assertEqual(next(r for r in rows if r['lemma']=='Haus')['plural'],'¨er')
  self.assertEqual(next(r for r in rows if r['lemma']=='Geburtsdatum')['plural'],'-daten')
  self.assertTrue(next(r for r in rows if r['lemma']=='Eltern')['pl_only'])
  self.assertFalse(any(r['lemma']=='Ärztin' for r in rows))
  self.assertTrue(all(r['example_de'] is None and r['ipa'] is None and r['audio_word_url'] is None for r in rows))
 def test_stable_source_ids_and_separate_antonyms(self):
  text=Path('content/user-topics/source.txt').read_text();a=module.parse(text)[1];b=module.parse(text)[1]
  self.assertEqual([r['id'] for r in a],[r['id'] for r in b]);self.assertEqual(len(set(r['id'] for r in a)),301)
  self.assertEqual(next(r for r in a if r['lemma']=='einfach')['translation_uz'],'oson')
if __name__=='__main__':unittest.main()
