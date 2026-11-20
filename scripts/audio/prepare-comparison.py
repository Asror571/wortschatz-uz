"""Select only supplied-PDF words. No dictionary or translation generation."""
import csv,json
from pathlib import Path
root=Path(__file__).resolve().parents[2]
with (root/'artifacts/import/words_import.csv').open(encoding='utf8',newline='') as f:rows=list(csv.DictReader(f))
lemmas=['Käse','Brötchen','Entschuldigung.','Streichholz','Schlüssel','Flughafen','Verspätung','Hamburger','ab|holen','Buch','ich','Spaß','Student','Vater','Sofa','heißen','Frühstück','Gespräch','sprechen','Österreich','Deutschland','Tisch','richtig','zusammen|leben','zurück|fahren']
samples=[]
for lemma in lemmas:
 row=next((w for w in rows if w['lemma']==lemma),None)
 if not row:raise ValueError(f'Source word not found: {lemma}')
 spoken=lemma.replace('|','') if row['separable']=='true' else lemma
 article=row['article'] or None
 samples.append(dict(source_id=row['source_id'],lemma=lemma,article=article,separable=row['separable']=='true',raw_de=row['raw_de'],speech_text=f'{article} {spoken}' if article else spoken,source_sha256=row['source_sha256']))
out=root/'artifacts/audio/comparison';out.mkdir(parents=True,exist_ok=True)
(out/'samples.json').write_text(json.dumps(samples,ensure_ascii=False,indent=2)+'\n')
(out/'README.md').write_text('''# Google Cloud TTS comparison

25 test words are selected only from the supplied PDF. The first eight are the examples in TZ section 6; the remaining seventeen cover vowels, ch/sp/st, r, and separable verbs. Missing proposed words such as Mädchen/Tür were not added from another source.

German source lemmas and raw rows are retained unchanged. The PDF separability marker `|` is removed **only in speech_text** so it is not read aloud; this is an explicit structural transform, not a dictionary correction. Nouns are spoken with their source article. No sample sentence or Uzbek translation is generated.

The script discovers the current de-DE voice catalog rather than guessing voice names. It compares a Standard female voice, a Standard male voice, and an available Chirp3-HD female voice (or Neural2 fallback). Audio is for internal comparison, not learner publication. No production voice is selected automatically.
''')
print(f'Prepared {len(samples)} source-traceable comparison words.')
