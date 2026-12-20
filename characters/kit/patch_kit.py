#!/usr/bin/env python3
"""Put the owner's animation asset kit on the paper rigs of the game template m22, and switch the walk to a march.

usage: python3 patch_kit.py TEMPLATE_IN TEMPLATE_OUT          (TEMPLATE_IN = /tmp/map/publish/next/m22.html)

One exact replacement: m22's whole rig block (from the /*PAPER_RIGS_ALL*/ mark to the cast lists: runtime, glue, atlas and the two rig
tables) is swapped for this folder's paper_rig.js + rig_game.js + the kit rigs (rig/, from tools/build_kit.py). The old block is asserted
by SHA-256 to be the one agent_rig_all/patch_rig_all.py wrote, so nothing unknown is overwritten. The two call sites (rigAttach at spawn,
rigUpdate in updatePerson) and the names the kit reads from the page (talk, people) are asserted, not changed.
The cast table is the same as agent_rig_all's: WALKERS show (RIGS), RIDERS are built with their kit data but stay unseen (RIGS_RIDERS).
"""
import base64, hashlib, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
MARK = '/*PAPER_RIGS_ALL*/'
END = '\n// who spawns as what, by role, so every character on the three sheets appears once'
OLD_SHA = '9cc035d41a5ab5bf8b55507aefded4974786a03f2d7714ad08e6b4f5bf5f4edd'
NEW_MARK = '/*PAPER_RIGS_KIT*/'
WALKERS = {
    0: ('rabbit', {}),
    2: ('man_with_hat', {}),
    3: ('cat', {'opt': {'recoil': 0.8}}),
    5: ('ghost', {}),
    7: ('robot', {'opt': {'arm': 9}}),
    9: ('princess', {}),
    15: ('girl_with_flower', {}),
}
RIDERS = {
    1: ('curly_girl', {}), 4: ('striped_kid', {}), 8: ('hoodie_kid', {}),
    10: ('dog', {}), 11: ('mushroom', {'opt': {'th0': 16}}),
    12: ('duck', {'opt': {'th0': 15, 'duty': 0.62, 'rock': 2.5, 'headStab': 0.8}}),
    13: ('astronaut', {'opt': {'fMax': 3.4, 'recoil': 2.5, 'thMax': 22}}),
    14: ('star_head', {'opt': {'fMax': 4.5}}), 16: ('skeleton', {}), 17: ('cowboy', {}), 18: ('alien', {}), 19: ('bear', {'opt': {'recoil': 2}}),
}


def read(rel):
    return open(os.path.join(HERE, rel), encoding='utf-8').read()


def uri(rel):
    return 'data:image/png;base64,' + base64.b64encode(open(os.path.join(HERE, rel), 'rb').read()).decode('ascii')


def rnd(v):
    if isinstance(v, float): return round(v, 2)
    if isinstance(v, list): return [rnd(x) for x in v]
    if isinstance(v, dict): return {k: rnd(x) for k, x in v.items()}
    return v


def table(src):
    rows = []
    for key, (name, extra) in sorted(src.items()):
        rig = json.loads(read('rig/%s_rig.json' % name))
        rig.pop('source', None); rig.pop('space', None)
        entry = json.dumps(dict(rig=rig, atlas='@ATLAS@', **extra), separators=(',', ':'))
        entry = entry.replace('"@ATLAS@"', 'RIG_ATLAS_RABBIT' if name == 'rabbit' else 'RIG_ATLAS_ALL')
        rows.append('%d:%s' % (key, entry))
    return '\n' + ',\n'.join(rows) + '\n'


def patch(html):
    assert NEW_MARK not in html, 'this template already has the kit'
    assert html.count(MARK) == 1 and html.count(END) == 1
    a, b = html.index(MARK), html.index(END)
    sha = hashlib.sha256(html[a:b].encode('utf-8')).hexdigest()
    assert sha == OLD_SHA, 'the rig block of this template is not the one from agent_rig_all/patch_rig_all.py (m22): ' + sha
    assert html.count('  const m=rigAttach(charSprite(i,0),i);\n  scene.add(m);\n') == 1
    assert html.count('  if(!rigUpdate(p,dt,talking,hx,hz)){\n') == 1
    assert html.count('let talk=null;') == 1 and html.count('const people=[];') == 1      # the kit reads these two page names
    assert 'three.js/r128/' in html                                                         # vertex alpha (USE_COLOR_ALPHA) needs r127 or later
    block = NEW_MARK + '\n' + read('paper_rig.js').rstrip() + '\n' + read('rig_game.js').rstrip() + '\n'
    for mark, val in (('"/*RIG_ATLAS_ALL*/"', json.dumps(uri('rig/all_atlas_kit.png'))), ('"/*RIG_ATLAS_RABBIT*/"', json.dumps(uri('rig/rabbit_atlas_kit.png'))),
                      ('/*RIG_DATA*/', table(WALKERS)), ('/*RIG_DATA_RIDERS*/', table(RIDERS))):
        assert block.count(mark) == 1, mark
        block = block.replace(mark, val)
    return html[:a] + block + html[b:]


if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    out = patch(open(src, encoding='utf-8').read())
    open(dst, 'w', encoding='utf-8').write(out)
    print('patched', dst, len(out), 'bytes; shown:', sorted(WALKERS), 'built, not shown:', sorted(RIDERS))
