"""Stage owner-authorized internal pilot data without changing source word text."""
import csv,hashlib,json,uuid
from pathlib import Path
root=Path(__file__).resolve().parents[1]
source=root/'artifacts/import/words_import.csv'
with source.open(encoding='utf-8',newline='') as handle:rows=list(csv.DictReader(handle))
sha='53b94d5e9b2a55034d4ab1f3a0ca9507bbc60bc77a85eb8f5f77c05a089166a5'
known=('der Satz (','es gibt','der Bruder (','die Schwester (','der Großvater (','Und dir?','Nicht so gut.','Hunger haben','Wie alt seid ihr?','Auf Wiedersehen.')
ids={r['source_id']:str(uuid.uuid5(uuid.NAMESPACE_URL,f'pdf:{sha}:{r["source_id"]}'))for r in rows}
words=[];publish=[]
for row in rows:
 if row['source_sha256']!=sha or row['license_status']!='internal_only':raise ValueError('Unexpected source or license')
 flags=json.loads(row['qc_flags'])
 if row['raw_de'].startswith(known):flags.append('tz_known_translation_issue')
 record={k:row[k]or None for k in ['lemma','article','pos','plural','verb_forms','translation_uz','translation_ru','note_uz','example_de','example_uz','pron_tip_uz','ipa','audio_word_url','audio_example_url','source','raw_de','raw_uz']}
 record.update(id=ids[row['source_id']],lektion=int(row['lektion']),level='A1.1',license_status='internal_only',status='needs_review',source_page=int(row['source_page']),source_row=int(row['source_row']),qc_flags=sorted(set(flags)),duplicate_of=ids.get(row['duplicate_of_source_id']))
 for key in ['sg_only','pl_only','separable']:record[key]=row[key]=='true'
 if not flags and not row['duplicate_of_source_id']:publish.append(record['id'])
 words.append(record)
# Text quoted from TZ 5.6, not generated vocabulary or new example sentences.
rules=[]
for article,patterns,explanation in [
 ('die',['-ung','-heit','-keit','-schaft','-tion','-ität','-ik'],'die: -ung, -heit, -keit, -schaft, -tion, -ität, -ik.'),
 ('das',['-chen','-lein'],'das: -chen, -lein (kichraytirish).')]:
 for pattern in patterns:rules.append(dict(id=str(uuid.uuid5(uuid.NAMESPACE_URL,f'tz-v1:article-rule:{article}:{pattern}')),kind='suffix',pattern=pattern,article=article,explanation_uz=explanation,examples=[],exceptions=[],status='published',internal_pilot_only=True,publication_basis='owner_requested_internal_pilot'))
rules.append(dict(id=str(uuid.uuid5(uuid.NAMESPACE_URL,'tz-v1:article-rule:plural')),kind='semantic',pattern='plural',article='die',explanation_uz='Ko‘plikda artikl har doim "die".',examples=[],exceptions=[],status='published',internal_pilot_only=True,publication_basis='owner_requested_internal_pilot'))
path=root/'artifacts/import/internal_pilot.json';path.write_text(json.dumps(dict(source_sha256=sha,words=words,publish_ids=publish,rules=rules),ensure_ascii=False,indent=2)+'\n')
print(json.dumps(dict(source_rows=len(words),internal_pilot_candidates=len(publish),held_for_review=len(words)-len(publish),rule_cards=len(rules))))
