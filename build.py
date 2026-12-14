#!/usr/bin/env python3
"""Build the offline GitHub Pages release. Python 3, no extra dependencies."""
import argparse, base64, io, json, shutil, urllib.request, zipfile
from pathlib import Path
import xml.etree.ElementTree as ET
from map_tools import extract_maps
ROOT = Path(__file__).resolve().parent
FLAG_URL = 'https://flagcdn.com/svg.zip'
MAP_URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_map_units.geojson'
FILES = ('index.html','styles.css','app.js','pwa.js','countries.js','flags.js','outlines.js','sw.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','README.md','CREDITS.md','Apache-2.0.txt','CountryInfo-LICENSE.txt')
def read_js(name, variable):
    return json.JSONDecoder().raw_decode((ROOT/name).read_text(encoding='utf-8').split('const '+variable+' = ',1)[1])[0]
def write_js(path, variable, data):
    path.write_text('const '+variable+' = '+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
def download(url, max_bytes):
    req=urllib.request.Request(url,headers={'User-Agent':'Flagoteka educational build/1.4.0'})
    with urllib.request.urlopen(req, timeout=90) as res:
        data=res.read(max_bytes+1)
    if len(data)>max_bytes: raise ValueError('File too large: '+url)
    return data

def build(output, archive=None, maps=None, skip_maps=False):
    rows=read_js('countries.js','COUNTRY_DATA'); flags=read_js('flags.js','FLAG_IMAGES'); outlines=read_js('outlines.js','COUNTRY_OUTLINES'); ids={r['id'] for r in rows}
    assert len(rows)==250 and len(ids)==250 and set(flags)==ids and sum(r['main'] for r in rows)==195
    extras=[r for r in rows if not r['main']]
    raw=Path(archive).read_bytes() if archive else download(FLAG_URL,30*1024*1024)
    with zipfile.ZipFile(io.BytesIO(raw)) as pack:
        files={Path(i.filename).name.lower():i for i in pack.infolist() if not i.is_dir()}
        for row in extras:
            code=row['id']; name=code.lower()+'.svg'; info=files.get(name)
            if info is None or info.file_size>5*1024*1024: raise ValueError('Missing or oversized flag '+name)
            image=pack.read(info); root=ET.fromstring(image)
            if root.tag not in ('svg','{http://www.w3.org/2000/svg}svg'): raise ValueError('Invalid SVG '+name)
            flags[code]='data:image/svg+xml;base64,'+base64.b64encode(image).decode('ascii')
    assert all(v.startswith('data:image/') for v in flags.values())
    if not skip_maps:
        try:
            raw=Path(maps).read_bytes() if maps else download(MAP_URL,100*1024*1024)
            new=extract_maps(json.loads(raw),ids)
            outlines.update(new)
            print('Natural Earth: processed',len(new),'outlines')
        except Exception as err:
            if maps: raise
            print('::warning::Could not download/process Natural Earth; retaining bundled outlines:',err)
    missing=sorted(ids-set(outlines))
    if missing: print('::warning::No outline available for '+', '.join(missing))
    output=Path(output).resolve()
    if output==ROOT: raise ValueError('Choose a different output directory')
    output.mkdir(parents=True,exist_ok=True)
    for name in FILES:
        if name not in ('flags.js','outlines.js'): shutil.copy2(ROOT/name,output/name)
    # GitHub uploads may omit hidden files; create the marker in the release.
    (output/'.nojekyll').touch()
    write_js(output/'flags.js','FLAG_IMAGES',flags); write_js(output/'outlines.js','COUNTRY_OUTLINES',outlines)
    print(f'OK: {len(flags)} embedded flags, {len(outlines)} outlines; site: {output}')
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--flags',help='Local Flagpedia svg.zip (optional)')
    parser.add_argument('--maps',help='Local Natural Earth map units GeoJSON (optional)')
    parser.add_argument('--skip-maps',action='store_true',help='Use only bundled outlines')
    parser.add_argument('--output',default=str(ROOT/'dist'))
    a=parser.parse_args(); build(a.output,a.flags,a.maps,a.skip_maps)
