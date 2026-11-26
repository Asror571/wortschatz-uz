"""Offline build aid for interface catalogs only. Never reads vocabulary or user data.
Google's public translation endpoint is a best-effort tool; generated catalogs are
checked into source, so the application never depends on this service at runtime.
"""
import json,re,time,hashlib,urllib.request,urllib.parse
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
ROOT=Path(__file__).resolve().parents[2]
web=json.loads((ROOT/'messages/uz.json').read_text());native=json.loads((ROOT/'mobile/src/data/uz.json').read_text())
def flatten(value,path=()):
 if isinstance(value,dict):
  for k,v in value.items():yield from flatten(v,path+(k,))
 else:yield path,value
strings=list(dict.fromkeys([v for _,v in flatten(web)]+list(native.values())))
cache=ROOT/'.cache/ui-translations.json';cache.parent.mkdir(exist_ok=True)
translations=json.loads(cache.read_text()) if cache.exists() else {'en':{},'ru':{}}
protected=re.compile(r'\{[^{}]+\}|\b(?:Wortschatz|der|die|das|DE|UZ|A[12](?:\.1)?|B[12]|C[12]|XP|SRS|AI|Telegram|Google|Supabase|LiveKit|TestFlight|Android|iPhone)\b')
def translate_batch(language,batch):
 masks={};lines=[]
 for i,source in enumerate(batch):
  def mask(match):
   token=f'ZXQP{len(masks):04d}QXZ';masks[token]=match.group();return token
  masked=protected.sub(mask,source)
  lines.append(masked if len(batch)==1 else f'ZXQM{i:04d}QXZ '+masked+f' ZXQE{i:04d}QXZ')
 query=urllib.parse.urlencode({'client':'gtx','sl':'uz','tl':language,'dt':'t','q':'\n'.join(lines)})
 for attempt in range(4):
  try:
   with urllib.request.urlopen('https://translate.googleapis.com/translate_a/single?'+query,timeout=30) as response:data=json.load(response)
   output=''.join(x[0] for x in data[0] if x[0]);result={}
   for i,source in enumerate(batch):
    match=re.search(f'ZXQM{i:04d}QXZ(.*?)ZXQE{i:04d}QXZ',output,re.S|re.I)
    if len(batch)==1:value=output.strip()
    elif match:value=match.group(1).strip()
    else:raise ValueError('Translation delimiter lost')
    for token,original in masks.items():value=re.sub(token,lambda _:original,value,flags=re.I)
    if 'ZXQP' in value:raise ValueError('Placeholder token lost')
    if not value.strip():raise ValueError('Empty translation')
    if sorted(re.findall(r'\{[^{}]+\}',source))!=sorted(re.findall(r'\{[^{}]+\}',value)):raise ValueError('Placeholder mismatch')
    if source and source[-1] not in '.!?…:':value=value.rstrip(' .—–-:')
    result[source]=value
   return result
  except ValueError:
   if len(batch)>1:
    merged={}
    for source in batch:merged.update(translate_batch(language,[source]))
    return merged
   raise
  except Exception:
   if attempt==3:raise
   time.sleep(2**attempt)
for language in ['en','ru']:
 pending=[s for s in strings if s not in translations[language]];batches=[];batch=[];length=0
 for value in pending:
  if length+len(value)>1700 and batch:batches.append(batch);batch=[];length=0
  batch.append(value);length+=len(value)+40
 if batch:batches.append(batch)
 with ThreadPoolExecutor(max_workers=2) as pool:
  for i,result in enumerate(pool.map(lambda batch:translate_batch(language,batch),batches)):
   translations[language].update(result);cache.write_text(json.dumps(translations,ensure_ascii=False))
   if i%10==0:print(language,i+1,'/',len(batches),flush=True)
 def convert(value):return {k:convert(v) for k,v in value.items()} if isinstance(value,dict) else translations[language][value]
 (ROOT/f'messages/{language}.json').write_text(json.dumps(convert(web),ensure_ascii=False,indent=2)+'\n')
 (ROOT/f'mobile/src/data/{language}.json').write_text(json.dumps({k:translations[language][v] for k,v in native.items()},ensure_ascii=False,indent=2)+'\n')
print('Translated UI only:',len(strings),'unique strings',flush=True)

overrides=json.loads((ROOT/'scripts/i18n/overrides.json').read_text())
for language,folders in overrides.items():
 for folder,entries in folders.items():
  p=ROOT/folder/(language+'.json');data=json.loads(p.read_text())
  for path,value in entries.items():
   current=data;parts=path.split('.')
   for key in parts[:-1]:current=current[key]
   current[parts[-1]]=value
  p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
