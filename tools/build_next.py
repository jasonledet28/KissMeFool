#!/usr/bin/env python3
"""Same splice as /tmp/map/build.py, but from a template path given on the command line.
Usage: build_next.py TEMPLATE OUT_DIR
"""
import os, re, sys, glob, subprocess

tpl_path, out_dir = sys.argv[1], sys.argv[2]
os.makedirs(out_dir, exist_ok=True)
tpl = open(tpl_path, encoding='utf-8').read()
art = open('/tmp/trace/art.js', encoding='utf-8').read().strip()
if art.startswith('const ART='):
    art = art[len('const ART='):]
if art.endswith(';'):
    art = art[:-1]
assert tpl.count('/*ART*/') == 1, 'template must contain exactly one /*ART*/ placeholder'
html = tpl.replace('/*ART*/', art)
if '/*TRACED_DATA*/' in html:
    assert html.count('/*TRACED_DATA*/') == 1, 'template must contain exactly one /*TRACED_DATA*/ marker'
    data_files = sorted(glob.glob('/tmp/map/build_data/traced_*.js'))
    assert data_files, 'no traced_*.js files in /tmp/map/build_data'
    blob = '\n'.join(open(f, encoding='utf-8').read().strip() for f in data_files)
    html = html.replace('/*TRACED_DATA*/', blob)
out = os.path.join(out_dir, 'park_index.html')
open(out, 'w', encoding='utf-8').write(html)
scripts = re.findall(r'<script>(.*?)</script>', html, re.S)
check = os.path.join(out_dir, 'check.js')
open(check, 'w', encoding='utf-8').write(scripts[-1])
r = subprocess.run(['node', '--check', check], capture_output=True, text=True)
if r.returncode != 0:
    print('PARSE FAIL\n' + r.stderr[:1500]); sys.exit(1)
print('built', out, len(html), 'bytes; parse ok')
