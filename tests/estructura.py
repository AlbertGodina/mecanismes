from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse, unquote
import json,re,struct,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]
class Parser(HTMLParser):
    def __init__(self):
        super().__init__();self.urls=[];self.ids=[];self.lang=None
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='html': self.lang=a.get('lang')
        if 'id' in a:self.ids.append(a['id'])
        for key in ('href','src'):
            if key in a:self.urls.append(a[key])
pages=list(root.rglob('*.html'))
for page in pages:
    p=Parser();p.feed(page.read_text());assert p.lang=='ca',page
    assert len(set(p.ids))==len(p.ids),page
    for url in p.urls:
        u=urlparse(url)
        if u.scheme or u.netloc:continue
        target=(page.parent/unquote(u.path)).resolve() if u.path else page
        assert target.exists(),(page,url)
        if u.fragment and target.suffix=='.html':
            q=Parser();q.feed(target.read_text());assert u.fragment in q.ids,(page,url)
sw=(root/'sw.js').read_text()
files=re.search(r'const FILES=\[(.*?)\];',sw,re.S).group(1)
cached=[x.strip().strip("'") for x in files.split(',')]
assert len(set(cached))==len(cached)
for f in cached:assert (root/f).is_file(),f
for p in pages:assert './'+str(p.relative_to(root)) in cached,p
for folder in ['assets/js','assets/css','assets/img','data']:
    for p in (root/folder).rglob('*'):
        if p.is_file():assert './'+str(p.relative_to(root)) in cached,p
for f in (root/'assets/img').glob('*.svg'):ET.parse(f)
manifest=json.loads((root/'manifest.webmanifest').read_text())
assert manifest['scope']=='./' and manifest['start_url']=='./index.html' and manifest['display']=='standalone' and manifest['lang']=='ca'
for icon in manifest['icons']:
    p=root/icon['src'];assert p.exists()
    data=p.read_bytes()
    assert data[:8]==b'\x89PNG\r\n\x1a\n'
    w,h=struct.unpack('>II',data[16:24]);assert icon['sizes']==f'{w}x{h}'
    assert './'+icon['src'] in cached
for shortcut in manifest.get('shortcuts',[]):
    assert shortcut['url'] in cached,shortcut
assert './offline.html' in cached and './instal-lacio/index.html' in cached
preguntes=json.loads((root/'data/preguntes.json').read_text())
assert len({q['id'] for q in preguntes})==len(preguntes)
for q in preguntes:assert 0<=q['correct']<len(q['options'])
print(f'{len(pages)} pàgines, {len(cached)} recursos offline, SVG, manifest i dades: validació correcta.')
