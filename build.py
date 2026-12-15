#!/usr/bin/env python3
"""Build the offline GitHub Pages release. Python 3, no extra dependencies."""
import argparse, base64, hashlib, io, json, shutil, urllib.request, zipfile
from pathlib import Path
import xml.etree.ElementTree as ET
ROOT = Path(__file__).resolve().parent
FLAG_URL = 'https://flagcdn.com/svg.zip'
FILES = ('index.html', 'styles.css', 'app.js', 'pwa.js', 'countries.js', 'flags.js', 'sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'CountryInfo-LICENSE.txt', 'Unicode-LICENSE.txt', 'Babel-LICENSE.txt', 'Pycountry-LICENSE.txt', 'Pycountry-COPYRIGHT.txt', 'ISO-CODES-NOTICE.txt', 'Apache-2.0.txt', 'THIRD-PARTY-NOTICES.md', 'CREDITS.md', 'README.md')
def read_js(name, variable):
    return json.JSONDecoder().raw_decode((ROOT/name).read_text(encoding='utf-8').split('const '+variable+' = ',1)[1])[0]
def write_js(path, variable, data):
    path.write_text('const '+variable+' = '+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
def download(url, max_bytes):
    req=urllib.request.Request(url,headers={'User-Agent':'Styagolab educational build/1.4.17'})
    with urllib.request.urlopen(req, timeout=90) as res:
        data=res.read(max_bytes+1)
    if len(data)>max_bytes: raise ValueError('File too large: '+url)
    return data

def build(output, archive=None):
    rows=read_js('countries.js','COUNTRY_DATA'); flags=read_js('flags.js','FLAG_IMAGES'); ids={r['id'] for r in rows}
    assert len(rows)==250 and len(ids)==250 and set(flags)==ids and sum(r['main'] for r in rows)==195
    assert all(isinstance(r.get('currency'),str) and r['currency'].strip() for r in rows), 'Missing currency data'
    import re
    symbols=read_js('countries.js','CURRENCY_SYMBOLS')
    currency_codes={code for r in rows for code in re.findall(r'\(([A-Z]{3})\)',r['currency'])}
    assert set(symbols)==currency_codes and all(isinstance(v,str) and v.strip() for v in symbols.values()), 'Missing currency symbols'
    raw=Path(archive).read_bytes() if archive else download(FLAG_URL,30*1024*1024)
    print("Flagpedia archive SHA-256:", hashlib.sha256(raw).hexdigest())
    with zipfile.ZipFile(io.BytesIO(raw)) as pack:
        files={Path(i.filename).name.lower():i for i in pack.infolist() if not i.is_dir()}
        for row in rows:
            code=row['id']; name=code.lower()+'.svg'; info=files.get(name)
            if info is None or info.file_size>5*1024*1024: raise ValueError('Missing or oversized flag '+name)
            image=pack.read(info); root=ET.fromstring(image)
            if root.tag not in ('svg','{http://www.w3.org/2000/svg}svg'): raise ValueError('Invalid SVG '+name)
            flags[code]='data:image/svg+xml;base64,'+base64.b64encode(image).decode('ascii')
    assert all(v.startswith('data:image/') for v in flags.values())
    output=Path(output).resolve()
    if output==ROOT: raise ValueError('Choose a different output directory')
    output.mkdir(parents=True,exist_ok=True)
    for name in FILES:
        if name != 'flags.js': shutil.copy2(ROOT/name,output/name)
    # GitHub uploads may omit hidden files; create the marker in the release.
    (output/'.nojekyll').touch()
    (output/'outlines.js').unlink(missing_ok=True)  # Remove stale file if reusing an old dist.
    write_js(output/'flags.js','FLAG_IMAGES',flags)
    print(f'OK: {len(flags)} embedded flags, site: {output}')
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--flags',help='Local Flagpedia svg.zip (optional)')
    parser.add_argument('--output',default=str(ROOT/'dist'))
    a=parser.parse_args(); build(a.output,a.flags)
