#!/usr/bin/env python3
import argparse,hashlib,json,re
from html.parser import HTMLParser
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
class Links(HTMLParser):
 def __init__(self):super().__init__();self.urls=[];self.ids=[]
 def handle_starttag(self,tag,attrs):
  attrs=dict(attrs)
  if 'id' in attrs:self.ids.append(attrs['id'])
  for key in ['src','href']:
   if key in attrs:self.urls.append(attrs[key])
def main():
 args=argparse.ArgumentParser();args.add_argument('--online',action='store_true');args=args.parse_args()
 data=json.loads((ROOT/'assets/poems.json').read_text());poems=data['poems']
 assert [p['id'] for p in poems]==list(range(1,496))
 for p in poems:
  assert len(p['lines'])>=8 and len(p['lines'])%2==0 and p['coupletCount']==len(p['lines'])//2
  assert all(isinstance(s,str) and s.strip()==s and s for s in p['lines'])
  assert p['source']==f'https://ganjoor.net/hafez/ghazal/sh{p["id"]}'
  assert hashlib.sha256('\n'.join(p['lines']).encode()).hexdigest()==p['textSha256']
 html=(ROOT/'index.html').read_text();dom=Links();dom.feed(html);assert len(set(dom.ids))==len(dom.ids)
 for link in dom.urls:
  if link.startswith('#'):assert link[1:] in dom.ids,link
  elif not link.startswith(('https:','http:')):assert (ROOT/link.split('?',1)[0]).exists(),link
 for css in (ROOT/'assets').glob('*.css'):
  for target in re.findall(r'url\(([^)]+)\)',css.read_text()):assert (css.parent/target.strip("'\"")).exists(),target
 for filename in ['vazirmatn-OFL.txt','notonaskharabic-OFL.txt']:assert (ROOT/'assets'/filename).exists()
 assert '<title>حافظ | فال حافظ</title>' in html
 assert all(p['id']!=0 for p in poems)
 assert 'برای گربه‌ها غذا بخر' in html and 'اگر دوست داشتی' in html and 'مینا برایمان فال می‌گرفت' in html
 assert 'خیام' not in (ROOT/'assets/app.js').read_text()
 # The decorative quotation must also be copied from an imported verse, not memory.
 quote=re.search(r'<text[^>]+>({})</text>'.format('هرگز[^<]+'),html).group(1)
 assert any(quote in p['lines'] for p in poems),'Decorative quote must match the source exactly'
 print(f'PASS: 495 complete ghazals; {sum(p["coupletCount"] for p in poems)} couplets; all sources, verse digests, local assets, page title, invitation and decorative quote.')
 if args.online:
  from import_ganjoor import extract
  for n in [11,255,495]:
   assert extract(f'/hafez/ghazal/sh{n}')==next(p for p in poems if p['id']==n),f'Source changed: {n}'
  print('PASS: 3 live Ganjoor pages independently re-fetched and matched exactly.')
if __name__=='__main__':main()
