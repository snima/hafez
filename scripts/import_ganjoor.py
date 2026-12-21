#!/usr/bin/env python3
"""Import the original poem markup from Ganjoor, without commentary."""
import concurrent.futures,hashlib,html,json,re,time,urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
BASE='https://ganjoor.net'
def get(url):
 for attempt in range(3):
  try:
   with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Hafez/1.0 (literary source import)'}),timeout=35) as response:return response.read().decode('utf-8')
  except Exception:
   if attempt==2:raise
   time.sleep(attempt+1)
def clean(value):return html.unescape(re.sub('<[^>]+>','',value)).strip()
def extract(path):
 raw=get(BASE+path)
 article=raw.split('<article id="garticle">',1)[1].split('</article>',1)[0]
 parts=re.findall(r'<div class="m([12])">\s*<p>(.*?)</p>',article,re.S)
 assert len(parts)>=8 and len(parts)%2==0,(path,len(parts))
 assert [p[0] for p in parts]==['1','2']*(len(parts)//2),f'Unexpected verse order: {path}'
 lines=[clean(p[1]) for p in parts]
 assert all(lines),f'Empty verse: {path}'
 return {'id':int(path.rsplit('sh',1)[1]),'lines':lines,'coupletCount':len(lines)//2,'source':BASE+path,'multipleAttribution':'<div class="ribbon"><a href="#qpoems">منتسب به چند شاعر</a>' in raw,'textSha256':hashlib.sha256('\n'.join(lines).encode()).hexdigest()}
def main():
 index=get(BASE+'/hafez/ghazal/')
 paths=sorted(set(re.findall(r'href="(/hafez/ghazal/sh\d+)"',index)),key=lambda p:int(p.rsplit('sh',1)[1]))
 assert len(paths)==495,f'Source collection changed: {len(paths)}; review before importing'
 poems=[]
 with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
  for i,poem in enumerate(pool.map(extract,paths),1):
   poems.append(poem)
   if i%50==0:print(f'Imported {i}/495',flush=True)
 target=ROOT/'assets/poems.json'
 output={'collection':'غزلیات حافظ به روایت گنجور','sourceIndex':BASE+'/hafez/ghazal/','retrieved':'2026-12-21','poems':poems}
 if target.exists():
  prior=json.loads(target.read_text())
  changed=[p['id'] for p,q in zip(prior['poems'],poems) if p['lines']!=q['lines'] or p['id']!=q['id']]
  if changed:raise SystemExit(f'Source changed for {changed}; review before replacing')
 target.write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n')
 print(f'PASS: {len(poems)} full ghazals; {sum(p["coupletCount"] for p in poems)} couplets; {sum(p["multipleAttribution"] for p in poems)} multiple-attribution flags.',flush=True)
 for p in poems:print(p['id'],' / '.join(p['lines'][:2]))
if __name__=='__main__':main()
