#!/usr/bin/env python3
"""Put the paper rigs of all cut characters into the game template m21 (which already has the rabbit's rig).

usage: python3 patch_rig_all.py TEMPLATE_IN TEMPLATE_OUT

One exact replacement: the whole rig block of m21 (from the /*PAPER_RIGS*/ mark to the cast lists: the rig runtime, the game glue
and the RIGS data table) is swapped for this folder's paper_rig.js + rig_game.js + the data tables. The old block is asserted to be
byte-identical to the one agent_rig_game/patch_rig.py wrote (by its SHA-256), so nothing unknown is overwritten.
The two call sites (rigAttach at spawn, rigUpdate in updatePerson) are already in m21 and are asserted, not changed.

Data: WALKERS show in the game (RIGS). RIDERS are built and checked but not shown (RIGS_RIDERS): they ride bikes and boards,
and a riding pose is new animation. Rigs come from tools/build_rigs.py (rig/<name>_rig.json + rig/all_atlas.png).
"""
import base64, hashlib, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
MARK = '/*PAPER_RIGS*/'
END = '\n// who spawns as what, by role, so every character on the three sheets appears once'
OLD_SHA = 'a764e04e9dee122844d7861f7f7340d2f27589d0505d36506b844e1ba9bb242b'
NEW_MARK = '/*PAPER_RIGS_ALL*/'

# cast key (CH_CAST index) -> (character, extra fields of the RIGS entry). opt = PaperAnimator options (ANIMATION_GUIDE.md section 7).
WALKERS = {
    0: ('rabbit', {}),                               # unchanged: its own rig json and atlas from agent_rig_game
    2: ('man_with_hat', {}),
    3: ('cat', {'opt': {'recoil': 0.8}}),            # light step
    5: ('ghost', {}),                                # one piece: floats (bob and sway), no walk
    7: ('robot', {'opt': {'arm': 9}}),               # stiff arms
    9: ('princess', {}),
    15: ('girl_with_flower', {}),
}
RIDERS = {
    1: ('curly_girl', {}), 4: ('striped_kid', {}), 8: ('hoodie_kid', {}),                      # board riders
    10: ('dog', {}), 11: ('mushroom', {'opt': {'th0': 16}}),                                    # bike riders from here
    12: ('duck', {'opt': {'th0': 15, 'duty': 0.62, 'rock': 2.5, 'headStab': 0.8}}),            # waddle, level head
    13: ('astronaut', {'opt': {'fMax': 3.4, 'recoil': 2.5, 'thMax': 22}}),                    # heavy; short thighs over tall boots: small swing
    14: ('star_head', {'opt': {'fMax': 4.5}}), 16: ('skeleton', {}), 17: ('cowboy', {}), 18: ('alien', {}), 19: ('bear', {'opt': {'recoil': 2}}),
}


def read(rel):
    return open(os.path.join(HERE, rel), encoding='utf-8').read()


def uri(rel):
    return 'data:image/png;base64,' + base64.b64encode(open(os.path.join(HERE, rel), 'rb').read()).decode('ascii')


def table(src):
    rows = []
    for key, (name, extra) in sorted(src.items()):
        rig = json.loads(read('rig/%s_rig.json' % name))
        rig.pop('source', None); rig.pop('space', None)      # build paths are not needed in the game
        entry = json.dumps(dict(rig=rig, atlas='@ATLAS@', **extra), separators=(',', ':'))
        entry = entry.replace('"@ATLAS@"', json.dumps(uri('rig/rabbit_atlas.png')) if name == 'rabbit' else 'RIG_ATLAS_ALL')
        rows.append('%d:%s' % (key, entry))
    return '\n' + ',\n'.join(rows) + '\n'


def patch(html):
    assert NEW_MARK not in html, 'this template already has all the rigs'
    assert html.count(MARK) == 1 and html.count(END) == 1
    a, b = html.index(MARK), html.index(END)
    old = html[a:b]
    sha = hashlib.sha256(old.encode('utf-8')).hexdigest()
    assert sha == OLD_SHA, 'the rig block of this template is not the one from agent_rig_game/patch_rig.py (m21): ' + sha
    # the two call sites stay as they are
    assert html.count('  const m=rigAttach(charSprite(i,0),i);\n  scene.add(m);\n') == 1
    assert html.count('  if(!rigUpdate(p,dt,talking,hx,hz)){\n') == 1
    block = NEW_MARK + '\n' + read('paper_rig.js').rstrip() + '\n' + read('rig_game.js').rstrip() + '\n'
    for mark, val in (('"/*RIG_ATLAS_ALL*/"', json.dumps(uri('rig/all_atlas.png'))), ('/*RIG_DATA*/', table(WALKERS)), ('/*RIG_DATA_RIDERS*/', table(RIDERS))):
        assert block.count(mark) == 1, mark
        block = block.replace(mark, val)
    return html[:a] + block + html[b:]


if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    out = patch(open(src, encoding='utf-8').read())
    open(dst, 'w', encoding='utf-8').write(out)
    print('patched', dst, len(out), 'bytes; shown:', sorted(WALKERS), 'built, not shown:', sorted(RIDERS))
