#!/usr/bin/env python3
"""Put the remaining rigged characters into the game template m23: the townspeople who walk (cast 21, 23-32) and the 30 cemetery mice (33-62).

usage: python3 patch_rig_more.py TEMPLATE_IN TEMPLATE_OUT          (TEMPLATE_IN = /tmp/map/publish/next/m23.html)

Three exact replacements, each asserted:
1. m23's whole rig block (from the /*PAPER_RIGS_KIT*/ mark to the cast lists), asserted by SHA-256 to be the one agent_kit/patch_kit.py wrote,
   is swapped for this folder's paper_rig.js + rig_game.js, the 19 existing rigs unchanged (rig_kit/: copied from agent_kit/rig) and the new
   rigs (rig/, from tools/build_more.py) with their one shared atlas.
2. the mouse spawn: each cemetery mouse gets its rig (rigAttach with the mouse scale).
3. updateMouse: the rig draws the mouse (rigUpdate); the baked drawing and its old bob remain only where rigUpdate says so
   (a front-only mouse walking away, or the atlas not loaded yet).
Cast: WALKERS show (RIGS); RIDERS are built with their kit data but stay unseen (RIGS_RIDERS: bike and board riders); MICE show (RIGS_MICE).
"""
import base64, hashlib, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
MARK = '/*PAPER_RIGS_KIT*/'
END = '\n// who spawns as what, by role, so every character on the three sheets appears once'
OLD_SHA = '58c316034423d2d2530e6b6150828ed3010e0a03d1823d2420df0d26db824fba'
NEW_MARK = '/*PAPER_RIGS_MORE*/'
K = 'rig_kit/%s_rig.json'; M = 'rig/%s_rig.json'
# cast key: (rig json, options)                      -- the seven walkers and twelve riders of m23, unchanged
WALKERS = {
    0: (K % 'rabbit', {}), 2: (K % 'man_with_hat', {}), 3: (K % 'cat', {'opt': {'recoil': 0.8}}), 5: (K % 'ghost', {}),
    7: (K % 'robot', {'opt': {'arm': 9}}), 9: (K % 'princess', {}), 15: (K % 'girl_with_flower', {}),
}
RIDERS = {
    1: (K % 'curly_girl', {}), 4: (K % 'striped_kid', {}), 8: (K % 'hoodie_kid', {}),
    10: (K % 'dog', {}), 11: (K % 'mushroom', {'opt': {'th0': 16}}),
    12: (K % 'duck', {'opt': {'th0': 15, 'duty': 0.62, 'rock': 2.5, 'headStab': 0.8}}),
    13: (K % 'astronaut', {'opt': {'fMax': 3.4, 'recoil': 2.5, 'thMax': 22}}),
    14: (K % 'star_head', {'opt': {'fMax': 4.5}}), 16: (K % 'skeleton', {}), 17: (K % 'cowboy', {}), 18: (K % 'alien', {}), 19: (K % 'bear', {'opt': {'recoil': 2}}),
}
# the new set: read from the parts agent's index (cast key, name, view)
INDEX = json.load(open('/tmp/map/agent_parts3/game_ready/index.json'))
TEMPLATE_WALK = [0, 2, 3, 5, 7, 9, 15, 21, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32]       # m23's WALK_CAST (asserted below)
PEOPLE_OPT = {26: {'faces': -1}, 32: {'faces': -1, 'opt': {'tailAmp': 4.5, 'tailF1': 1.2}}}                               # Rex: a short stiff tail
MOUSE_OPT = {'mLift': 10, 'mBob': 2.2, 'tailAmp': 8}       # the mice's drawn legs are short and of many lengths: one fixed lift (rig px, about 5% of the mouse) so the step reads at mouse size
MICE = {}
for e in INDEX:
    k = e['cast_key']; rid = '%02d_%s_%s' % (k, e['name'], e['view'])
    if k >= 33: MICE.setdefault(k, {})[e['view']] = M % rid
    elif k in TEMPLATE_WALK: WALKERS[k] = (M % rid, PEOPLE_OPT.get(k, {}))
    else: RIDERS[k] = (M % rid, PEOPLE_OPT.get(k, {}))


def read(rel):
    return open(os.path.join(HERE, rel), encoding='utf-8').read()


def uri(rel):
    return 'data:image/png;base64,' + base64.b64encode(open(os.path.join(HERE, rel), 'rb').read()).decode('ascii')


def rnd(v):
    if isinstance(v, float): return round(v, 2)
    if isinstance(v, list): return [rnd(x) for x in v]
    if isinstance(v, dict): return {k: rnd(x) for k, x in v.items()}
    return v


def rig_json(rel):
    rig = json.loads(read(rel)); rig.pop('source', None); rig.pop('space', None)
    return rig


def atlas_name(rel):
    return 'RIG_ATLAS_RABBIT' if rel.endswith('rabbit_rig.json') else 'RIG_ATLAS_ALL' if rel.startswith('rig_kit/') else 'RIG_ATLAS_MORE'


def table(src):
    rows = []
    for key, (rel, extra) in sorted(src.items()):
        entry = json.dumps(dict(rig=rig_json(rel), atlas='@ATLAS@', **extra), separators=(',', ':'))
        rows.append('%d:%s' % (key, entry.replace('"@ATLAS@"', atlas_name(rel))))
    return '\n' + ',\n'.join(rows) + '\n'


def mice_table():
    rows = []
    for key, views in sorted(MICE.items()):
        entry = json.dumps(dict(views={v: rig_json(views[v]) for v in ('front', 'side', 'back') if v in views}, atlas='@ATLAS@', opt=MOUSE_OPT), separators=(',', ':'))
        rows.append('%d:%s' % (key, entry.replace('"@ATLAS@"', 'RIG_ATLAS_MORE')))
    return '\n' + ',\n'.join(rows) + '\n'


SPAWN_OLD = '  m.m.scale.setScalar(CEM_MOUSE_SCALE);m.baseS=CEM_MOUSE_SCALE;\n  scene.add(m.m);movers.push(m.col);CEMETERY_MICE.push(m);\n'
SPAWN_NEW = '  m.m.scale.setScalar(CEM_MOUSE_SCALE);m.baseS=CEM_MOUSE_SCALE;\n  rigAttach(m.m,ch,CEM_MOUSE_SCALE);   // the mouse\'s paper rig (RIGS_MICE)\n  scene.add(m.m);movers.push(m.col);CEMETERY_MICE.push(m);\n'
UPD_OLD = '  m.m.material=charPose(m.ch,view,m.ph,moving,talking);\n  if(moving)animWalker(m);\n  m.col.x=m.x;m.col.z=m.z;\n'
UPD_NEW = ('  // the paper rig draws the mouse (march walk, tail sway, head bob when it talks); the baked drawing and its bob stay only where the rig has no view\n'
           '  if(!rigUpdate(m,dt,talking,m.hx,m.hz)){\n  m.m.material=charPose(m.ch,view,m.ph,moving,talking);\n  if(moving)animWalker(m);\n  }\n  m.col.x=m.x;m.col.z=m.z;\n')


def patch(html):
    assert NEW_MARK not in html, 'this template already has the new rigs'
    assert html.count(MARK) == 1 and html.count(END) == 1
    a, b = html.index(MARK), html.index(END)
    sha = hashlib.sha256(html[a:b].encode('utf-8')).hexdigest()
    assert sha == OLD_SHA, 'the rig block of this template is not the one from agent_kit/patch_kit.py (m23): ' + sha
    assert html.count('  const m=rigAttach(charSprite(i,0),i);\n  scene.add(m);\n') == 1
    assert html.count('  if(!rigUpdate(p,dt,talking,hx,hz)){\n') == 1
    assert html.count('let talk=null;') == 1 and html.count('const people=[];') == 1 and html.count('const CEMETERY_MICE=[];') == 1
    assert html.count('WALK_CAST=%s;' % json.dumps(TEMPLATE_WALK, separators=(',', ':'))) == 1, 'WALK_CAST changed: the walker / rider split above no longer matches'
    assert html.count('const CHAR_N=33;') == 1 and html.count('const CEM_MICE_N=30,') == 1 and sorted(MICE) == list(range(33, 63))
    assert 'three.js/r128/' in html
    block = NEW_MARK + '\n' + read('paper_rig.js').rstrip() + '\n' + read('rig_game.js').rstrip() + '\n'
    for mark, val in (('"/*RIG_ATLAS_ALL*/"', json.dumps(uri('rig_kit/all_atlas_kit.png'))), ('"/*RIG_ATLAS_RABBIT*/"', json.dumps(uri('rig_kit/rabbit_atlas_kit.png'))),
                      ('"/*RIG_ATLAS_MORE*/"', json.dumps(uri('rig/more_atlas.png'))),
                      ('/*RIG_DATA*/', table(WALKERS)), ('/*RIG_DATA_RIDERS*/', table(RIDERS)), ('/*RIG_DATA_MICE*/', mice_table())):
        assert block.count(mark) == 1, mark
        block = block.replace(mark, val)
    html = html[:a] + block + html[b:]
    for old, new in ((SPAWN_OLD, SPAWN_NEW), (UPD_OLD, UPD_NEW)):
        assert html.count(old) == 1, old
        html = html.replace(old, new)
    return html


if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    out = patch(open(src, encoding='utf-8').read())
    open(dst, 'w', encoding='utf-8').write(out)
    print('patched', dst, len(out), 'bytes; walkers shown:', sorted(WALKERS), 'mice shown:', '%d-%d' % (min(MICE), max(MICE)),
          '(side and back rigs: %s)' % [k for k in sorted(MICE) if len(MICE[k]) == 3], 'built, not shown:', sorted(RIDERS))
