#!/usr/bin/env python3
"""ENV broad pass patch for The Scribble: Map Pieces (template m18 or later).
Usage: patch_env.py IN_TEMPLATE OUT_TEMPLATE
Exact string replacements; every anchor must occur exactly once. Reads env_ground_sw.js, env_main.js and assets/ beside this file.
Then build with: python3 /tmp/map/build/build_next.py OUT_TEMPLATE OUTDIR
"""
import json, os, sys, glob
D = os.path.dirname(os.path.abspath(__file__))
src, dst = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
rd = lambda n: open(os.path.join(D, n), encoding='utf-8').read()

def uri(pat):
    f = glob.glob(os.path.join(D, 'assets', pat)); assert len(f) == 1, (pat, f)
    u = open(f[0]).read().strip(); assert u.startswith('data:image/png;base64,'); return u
fm = {m['n']: m for m in json.loads(rd('assets/fences_manifest.json'))}
sm = {m['n']: m for m in json.loads(rd('assets/signs_manifest.json'))}
FENCES = [1, 2, 3, 5, 6, 7, 8, 12, 13, 15]            # 4, 9 (gates) and 14 are held; 10 and 11 have no place yet
fence_data = {'f%02d' % n: {'uri': uri('fence%02d_*_uri.txt' % n), 'w': fm[n]['w'], 'h': fm[n]['h']} for n in FENCES}
SIGNS = [1, 2, 3, 4, 5, 7, 8, 10, 11]                 # 6 (ONE WAY) is skipped: garbled on the sheet
sign_data = {}
for n in SIGNS:
    m = sm[n]; sign_data['s%02d' % n] = {'uri': uri('sign%02d_*_uri.txt' % n), 'w': m['w'], 'h': m['h'], 'fx': sum(m['foot_x_in_png']) / 2}
m = sm[9]; sign_data['s09'] = {'uri': uri('sign09b_*_uri.txt'), 'w': m['w'], 'h': m['h'], 'fx': sum(m['foot_x_in_png']) / 2}

main = rd('env_main.js')
for mk, data in (('/*ENV_FENCE_DATA*/null', fence_data), ('/*ENV_SIGN_DATA*/null', sign_data)):
    assert main.count(mk) == 1, mk
    main = main.replace(mk, json.dumps(data, separators=(',', ':')))

EDITS = [
 # 1. the missing sidewalks, before the sidewalk mesh is built
 ("const swGeo=new THREE.BufferGeometry();\n",
  rd('env_ground_sw.js') + "const swGeo=new THREE.BufferGeometry();\n"),
 # 2. furniture: nothing in the approach to the cemetery gate
 ("  if(h>1.6&&canopyClash(x,z,hx,hz,h))return false;\n",
  "  if(h>1.6&&canopyClash(x,z,hx,hz,h))return false;\n"
  "  if(z>GZ1+RD_HALF_S&&Math.abs(x-(AVE[1]+AVE[2])/2)<3)return false;   // ENV pass: the approach to the cemetery gate stays clear\n"),
 # 3. the placeholder 3D traffic lights (mid-block) and the typed '7TH AV / GARFIELD PL' post go: the sheet signs replace them
 ("fill('tlight',4,[false,true],0.3,0.2,3.0,9);\nfill('sign',1,[false,true],0.45,0.12,2.1,13);\n",
  "// ENV pass: the placeholder traffic lights and the typed sign post are no longer placed; the sheet signs stand at the junctions (see ENV broad pass)\n"),
 # 4. the ENV block: ground, fences, signs (after all furniture is placed, so nothing that was placed moves for them)
 ("// ---- street and avenue signs ----\n",
  main + "\n// ---- street and avenue signs ----\n"),
 # 5. the typed street-name and avenue-name boards go: the sheet blades at each junction carry the names
 ("  const x=AVE[1]+RD_HALF_A+4;\n  sign(name,x,H(x,z)+SWALK_LIFT+3.2,z,2.2,0.55);\n",
  "  const x=AVE[1]+RD_HALF_A+4;\n  // ENV pass: no typed board here any more (the sheet blades at the junctions carry the street names)\n"),
 ("AVE.forEach((x,i)=>{const sx=x+RD_HALF_A+SWALK_W/2; sign(AVE_NAMES[i],sx,H(sx,MID_BLOCK_Z)+SWALK_LIFT+3.2,MID_BLOCK_Z,2.2,0.55)});\n",
  "// ENV pass: the typed avenue boards at mid-block are gone (the sheet blades at the junctions carry the avenue names)\n"),
]
for a, b in EDITS:
    assert s.count(a) == 1, ('anchor count', s.count(a), a[:70])
    s = s.replace(a, b)
open(dst, 'w', encoding='utf-8').write(s)
print('patched', dst, len(s), 'bytes;', len(EDITS), 'edits')
