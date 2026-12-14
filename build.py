#!/usr/bin/env python3
"""Embed original-ratio Flagpedia SVGs, then write a self-contained Pages release.
Usage: python build.py [--flags path/to/svg.zip] [--output dist]
No third-party Python packages are required.
"""
import argparse
import base64
import io
import json
from pathlib import Path
import shutil
import urllib.request
import zipfile
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
FILES = ('index.html', 'sw.js', 'manifest.webmanifest', 'icon-192.png',
         'icon-512.png', 'icon-maskable-512.png', 'README.md', 'CREDITS.md',
         'Apache-2.0.txt', '.nojekyll')
URL = 'https://flagcdn.com/svg.zip'

def download(url):
    request = urllib.request.Request(url, headers={'User-Agent': 'Flagoteka educational build/1.3.0'})
    with urllib.request.urlopen(request, timeout=60) as response:
        data = response.read(25 * 1024 * 1024 + 1)
    if len(data) > 25 * 1024 * 1024:
        raise ValueError('Download too large')
    return data

def build(output, archive=None):
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    start = html.index('const DATA=') + len('const DATA=')
    rows, consumed = json.JSONDecoder().raw_decode(html[start:])
    extras = [row for row in rows if not row['main']]
    assert len(rows) == 250 and len(extras) == 55
    raw = Path(archive).read_bytes() if archive else download(URL)
    with zipfile.ZipFile(io.BytesIO(raw)) as pack:
        files = {Path(info.filename).name.lower(): info for info in pack.infolist() if not info.is_dir()}
        for row in extras:
            name = row['id'].lower() + '.svg'
            if name not in files:
                raise ValueError(f'Missing flag {name} in archive; deployment stopped')
            info = files[name]
            if info.file_size > 5 * 1024 * 1024:
                raise ValueError(f'Unexpected size for {name}')
            image = pack.read(info)
            root = ET.fromstring(image)
            if root.tag not in ('svg', '{http://www.w3.org/2000/svg}svg'):
                raise ValueError(f'Not an SVG: {name}')
            row['image'] = 'data:image/svg+xml;base64,' + base64.b64encode(image).decode('ascii')
    html = html[:start] + json.dumps(rows, ensure_ascii=False, separators=(',', ':')) + html[start+consumed:]
    html = html.replace('const FLAG_ASSETS_EMBEDDED=false;', 'const FLAG_ASSETS_EMBEDDED=true;', 1)
    if 'const FLAG_ASSETS_EMBEDDED=true;' not in html or not all(r['image'].startswith('data:image/') for r in rows):
        raise ValueError('Build validation failed')
    output = Path(output).resolve()
    if output == ROOT:
        raise ValueError('Choose a separate output directory')
    output.mkdir(parents=True, exist_ok=True)
    for name in FILES:
        if name == '.nojekyll':
            (output / name).touch()
        elif name != 'index.html':
            shutil.copy2(ROOT / name, output / name)
    (output / 'index.html').write_text(html, encoding='utf-8')
    print(f'OK: 250 embedded flags (55 SVGs imported), site: {output}')

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--flags', help='Local Flagpedia svg.zip (optional)')
    parser.add_argument('--output', default=str(ROOT / 'dist'))
    args = parser.parse_args()
    build(args.output, args.flags)
