"""Parse the owner-provided topic list without inventing lexical fields."""
import csv,hashlib,json,re,uuid
from pathlib import Path
SOURCE=Path('content/user-topics/source.txt')
OUT=SOURCE.parent

def parse(text):
    level='A1'; topics=[]; rows=[]
    for line in text.splitlines():
        if line.startswith('A2 ('): level='A2'
        match=re.match(r'^(\d+)\. ([^:]+): (.*)$',line)
        if not match: continue
        number,title,body=match.groups();number=int(number)
        body,_,note=body.partition('. Ayol shakli:')
        topic={'id':str(uuid.uuid5(uuid.NAMESPACE_URL,f'wortschatz:owner-topics:{number}')),'slug':f'owner-topic-{number:02}', 'title':title,'level':level,'order':number,'source_note':note or None}
        topics.append(topic)
        index=0
        for bullet in body.split(' · '):
            for entry in re.finditer(r'([^()]+)\(([^()]*)\)',bullet):
                index+=1
                raw_de,translation=entry.groups(); raw_de=raw_de.strip().removeprefix('/').strip();translation=translation.strip()
                form,comma,plural=raw_de.partition(', ')
                article_match=re.match(r'^(der|die|das) (.+)$',form)
                article,lemma=article_match.groups() if article_match else (None,form)
                flags=['teacher_review_pending','missing_ipa','missing_audio','missing_examples']
                if not article: flags.append('pos_not_supplied')
                if plural and plural!='pl.': flags.append('plural_notation_requires_review')
                if article and not plural: flags.append('plural_unspecified')
                rows.append({'id':str(uuid.uuid5(uuid.NAMESPACE_URL,f'wortschatz:owner-topics:{number}:{index}:{raw_de}')),'lemma':lemma,'article':article,'pos':'noun' if article else 'other','plural':plural if comma and plural!='pl.' else None,'plural_source_notation':plural if comma else None,'pl_only':plural=='pl.','translation_uz':translation,'level':level,'topic_slug':topic['slug'],'raw_de':raw_de,'raw_uz':translation,'status':'needs_review','license_status':'internal_only','source':'owner_provided_topics_v1','source_row':number,'qc_flags':flags,'example_de':None,'example_uz':None,'ipa':None,'audio_word_url':None,'image_url':None})
        topic['word_count']=index
    return topics,rows

if __name__=='__main__':
    text=SOURCE.read_text();topics,rows=parse(text)
    payload={'source_sha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest(),'topics':topics,'words':rows}
    (OUT/'words.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n')
    with (OUT/'words_import.csv').open('w',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=['id','lemma','article','plural','pos','level','topic_slug','translation_uz','status','license_status','raw_de','qc_flags']);writer.writeheader()
        for row in rows:writer.writerow({k:json.dumps(row[k],ensure_ascii=False) if k=='qc_flags' else row[k] for k in writer.fieldnames})
    counts={t['order']:t['word_count'] for t in topics if t['word_count']!=10}
    report=f'''# Owner topic list — QC report\n\n- Topics: {len(topics)}\n- Source bullets: 300\n- Parsed lexical entries: {len(rows)}\n- A1 entries: {sum(r['level']=='A1' for r in rows)}\n- A2 entries: {sum(r['level']=='A2' for r in rows)}\n- Preparation command publishes 0 rows; intake candidates: needs_review / internal_only\n- Topics with counts other than 10: {counts}\n\nTopic 28 contains both `schwierig` and `einfach` in its last bullet. Both source translations are preserved as separate entries; neither is discarded to force a count of 300. The professions suffix note is retained as a topic note, not expanded into invented entries.\n\nPlural abbreviations are preserved exactly and flagged. Compound umlaut and replacement plurals must be reviewed before expanding or using a plural trainer. Missing plurals are not treated as singular-only. Non-noun POS is unspecified and flagged rather than guessed. No IPA, example, audio or image is fabricated. `image_url: null` means no image, not a completed asset.\n\n1500 seed words are a future content target. This source contains {len(rows)} entries; the existing published corpus remains separate. This preparation script does not load database rows. The separately authorized internal import is recorded in `load_report.json`; it preserves unresolved QA flags and does not clear content for public release.\n\nSource SHA-256: `{payload['source_sha256']}`\n'''
    (OUT/'qc_report.md').write_text(report)
    print(json.dumps({'topics':len(topics),'entries':len(rows),'non_ten_topics':counts,'published':0}))
