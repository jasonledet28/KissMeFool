#!/usr/bin/env python3
"""Put the 20 rigged birds into the game template m25.

usage: python3 patch_birds.py TEMPLATE_IN TEMPLATE_OUT          (TEMPLATE_IN = /tmp/map/publish/next/m25.html)

Needs rig/birds_atlas.png and rig/birds_rigs.json (python3 -I tools/build_birds.py) and bird_rig.js. Three exact replacements, each asserted:
1. the bird rig block (bird_rig.js with the atlas and the 20 rigs) goes in just before the animation comment of the pigeons;
2. animPigeon: the rig animates the bird (birdRigAnim); the old whole-card animation stays, word for word, for the moments before the atlas loads;
3. updatePigeon: the ground speed is multiplied by the bird's pace (birdPace: 1 walking, 0 while it stops to peck or look around).
Spawn, scatter trigger, flight, speeds, bounds and the old BIRD_ATLAS sprites are untouched.
"""
import base64, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
MARK = '/*BIRD_RIGS*/'
ANCHOR = '// pigeons: a head-bob walk on the ground, a short peck now and then, and a wing-beat when they take off\nfunction animPigeon(b,dt){\n  const m=b.m;\n'
ANIM_NEW = ('// pigeons: the paper rig moves its parts (walk, peck, look around, flap, land); the old whole-card animation below shows only until the rig atlas has loaded\n'
            'function animPigeon(b,dt){\n  const g=birdRig(b);\n  if(g){birdRigAnim(b,g,dt);return}\n  const m=b.m;\n')
SPEED_OLD = 'function updatePigeon(b,dt){\n  let speed=0.7;\n  if(b.flee>0){b.flee-=dt;speed=5;b.h=Math.min(4,b.h+dt*4)}\n'
SPEED_NEW = 'function updatePigeon(b,dt){\n  let speed=0.7*birdPace(b,dt);   // a rigged bird stops to peck or to look around\n  if(b.flee>0){b.flee-=dt;speed=5;b.h=Math.min(4,b.h+dt*4)}\n'
OLD_TAIL = ("  const wing=flying?0.2*Math.sin(b.tanim*22):0.03*Math.sin(b.tanim*3.1);\n  m.rotateZ(wing);\n"
            "  m.userData.bob=headBob-0.04*peck;m.userData.lean=wing;\n}\n")


def rnd(v):
    if isinstance(v, float): return round(v, 2)
    if isinstance(v, list): return [rnd(x) for x in v]
    if isinstance(v, dict): return {k: rnd(x) for k, x in v.items()}
    return v


def patch(html):
    assert MARK not in html, 'this template already has the bird rigs'
    for old in (ANCHOR, SPEED_OLD, OLD_TAIL): assert html.count(old) == 1, old
    # what the block leans on, all in m25
    for need in ('const BIRD_N=20;', 'const RIG_Z_STEP=0.002;', 'G.PaperRig=PaperRig;', 'const _wp=new THREE.Vector3()',
                 'function faceCamera(m,hx,hz){', 'function pigeonSprite(k){return new THREE.Mesh(skGeo.bird,birdMats[k])}',
                 '  faceCamera(b.m,Math.sin(b.dir),Math.cos(b.dir));\n  animPigeon(b,dt);\n', 'three.js/r128/'):
        assert html.count(need) == 1, need
    rigs = json.load(open(os.path.join(HERE, 'rig', 'birds_rigs.json')))
    assert len(rigs) == 20
    data = '[\n' + ',\n'.join(json.dumps(rnd(dict(rig=r['rig'], H=r['H'])), separators=(',', ':')) for r in rigs) + '\n]'
    uri = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(HERE, 'rig', 'birds_atlas.png'), 'rb').read()).decode('ascii')
    block = open(os.path.join(HERE, 'bird_rig.js'), encoding='utf-8').read().rstrip() + '\n'
    for mark, val in (('"/*BIRD_RIG_ATLAS*/"', json.dumps(uri)), ('/*BIRD_RIG_DATA*/', data)):
        assert block.count(mark) == 1, mark
        block = block.replace(mark, val)
    html = html.replace(ANCHOR, block + ANIM_NEW)
    html = html.replace(SPEED_OLD, SPEED_NEW)
    return html


if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    out = patch(open(src, encoding='utf-8').read())
    open(dst, 'w', encoding='utf-8').write(out)
    print('patched', dst, len(out), 'bytes')
