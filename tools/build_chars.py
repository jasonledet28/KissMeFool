#!/usr/bin/env python3
"""build_next.py with the traced data read from a given folder (default: this folder's build_data).
Usage: build_chars.py TEMPLATE OUT_DIR [DATA_DIR]"""
import os, re, sys, glob, subprocess
tpl_path, out_dir = sys.argv[1], sys.argv[2]
data_dir = sys.argv[3] if len(sys.argv) > 3 else '/tmp/map/agent_chars/chars/build_data'
os.makedirs(out_dir, exist_ok=True)
tpl = open(tpl_path, encoding='utf-8').read()
art = open('/tmp/trace/art.js', encoding='utf-8').read().strip()
if art.startswith('const ART='): art = art[len('const ART='):]
if art.endswith(';'): art = art[:-1]
assert tpl.count('/*ART*/') == 1
html = tpl.replace('/*ART*/', art)
assert html.count('/*TRACED_DATA*/') == 1
files = sorted(glob.glob(os.path.join(data_dir, 'traced_*.js')))
assert [os.path.basename(f) for f in files] == [os.path.basename(f) for f in sorted(glob.glob('/tmp/map/build_data/traced_*.js'))]
html = html.replace('/*TRACED_DATA*/', '\n'.join(open(f, encoding='utf-8').read().strip() for f in files))
out = os.path.join(out_dir, 'park_index.html')
open(out, 'w', encoding='utf-8').write(html)
check = os.path.join(out_dir, 'check.js')
open(check, 'w', encoding='utf-8').write(re.findall(r'<script>(.*?)</script>', html, re.S)[-1])
r = subprocess.run(['node', '--check', check], capture_output=True, text=True)
if r.returncode != 0: print('PARSE FAIL\n' + r.stderr[:1500]); sys.exit(1)
print('built', out, len(html), 'bytes; parse ok; data', data_dir)
