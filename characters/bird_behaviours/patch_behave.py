#!/usr/bin/env python3
"""Bird personalities on top of m26 (the 20 rigged birds).

usage: python3 patch_behave.py TEMPLATE_IN TEMPLATE_OUT          (TEMPLATE_IN = /tmp/map/publish/next/m26.html)

Needs bird_behave.js beside this file. Exact replacements, each asserted to match once:
1. the behaviour block (bird_behave.js) goes in just before updatePigeon;
2. scatterBirdsNear: a bird with a behaviour of its own no longer takes off when the scribble comes near (the others do, as before);
3. updatePigeon: a bird that is acting is moved and drawn by its behaviour (birdBehave), otherwise everything is as before;
4. birdRigAnim, four places: the card may turn while a bird acts; the behaviour's hop, card turn and spin; its head, body and leg
   values (added before the existing limits, so the pose-test angles still hold); its wing values per wing;
5. the frame: `scatterBirdsNear(P); for(...)updatePigeon` becomes birdsFrame(dt), which also tracks the scribble's motion,
   makes birds dodge a car, bike or board that is about to hit them, and moves the emote cards.
Spawn positions (apart from the two birds that get a fixed home: 13 and 11), people, mice, cars, the map and all art are untouched.
"""
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
MARK = '/*BIRD_BEHAVE*/'

REPL = [
    # 2. the scribble scatter is kept only for the birds that have no behaviour yet
    ("    if(Math.hypot(dx,dz)<r&&b.flee<=0){b.flee=1.6;b.dir=Math.atan2(dx,dz)}\n",
     "    if(b.bh&&b.rg)continue;   // BEHAVE: this bird has its own way of meeting the scribble\n"
     "    if(Math.hypot(dx,dz)<r&&b.flee<=0){b.flee=1.6;b.dir=Math.atan2(dx,dz)}\n"),
    # 3. a bird that is acting is moved by its behaviour
    ("function updatePigeon(b,dt){\n  let speed=0.7*birdPace(b,dt);",
     "function updatePigeon(b,dt){\n  if(b.bh&&b.rg&&birdBehave(b,dt))return;   // BEHAVE: acting, so its behaviour has moved and drawn it\n"
     "  let speed=0.7*birdPace(b,dt);"),
    # 4a. the card turns to face the scribble while a bird acts
    ("  else if(d!==g.flipTo&&(flying||g.act==='walk'))g.flipTo=d;",
     "  else if(d!==g.flipTo&&(flying||g.act==='walk'||g.act==='bh'))g.flipTo=d;"),
    # 4b. hop, turn of the whole card, spin
    ("  m.scale.set(Math.abs(g.flip)<0.04?(g.flipTo<0?-0.04:0.04):g.flip,1,1);\n",
     "  m.scale.set(Math.abs(g.flip)<0.04?(g.flipTo<0?-0.04:0.04):g.flip,1,1);\n"
     "  const o=b.bh&&b.bh.on?b.bh.o:null;   // BEHAVE: what the bird's behaviour adds to the pose\n"
     "  if(o){if(o.spin!==1){const sx=m.scale.x*o.spin;m.scale.x=Math.abs(sx)<0.04?0.04:sx}m.position.y+=o.hop;if(o.rot)m.rotateZ(o.rot)}\n"),
    # 4c. head (or the whole body of a fused bird), body height, legs: added before the limits below
    ("  if(B.head){const lim=Math.abs(B.peck)*(U.peckCap[b.k]||1);",
     "  if(o){if(B.head)headR+=B.peck*o.head;else bodyR+=B.peck*o.head;bodyY+=o.bodyY;"
     "liftL=Math.max(liftL,B.lift*Math.min(1,o.legL));liftR=Math.max(liftR,B.lift*Math.min(1,o.legR))}   // BEHAVE\n"
     "  if(B.head){const lim=Math.abs(B.peck)*(U.peckCap[b.k]||1);"),
    # 4d. wings, one value per wing
    ("  for(const wg of B.wings)q[wg[0]].r=wg[1]*cap*Math.min(1,wingK);",
     "  B.wings.forEach((wg,i)=>{q[wg[0]].r=wg[1]*cap*Math.min(1,Math.max(wingK,o?(i?o.w1:o.w0):0))});   // BEHAVE: o.w0, o.w1"),
    # 5. the frame
    ("  scatterBirdsNear(P);\n  for(const b of pigeons)updatePigeon(b,dt);\n",
     "  birdsFrame(dt);   // BEHAVE: scatter (birds without a behaviour), dodge, updatePigeon for each, emotes\n"),
]
ANCHOR = "function updatePigeon(b,dt){\n"


def patch(html):
    assert MARK not in html, 'this template already has the bird behaviours'
    for need in ('/*BIRD_RIGS*/', 'function birdRigAnim(b,g,dt){', 'function birdPace(b,dt){', 'function walkable(x,z){', 'const RIGS={',
                 'function rigTexture(src){', 'const cars=[];', 'const bikes=[];', 'const boarders=[];', ' CEM_CX=(CEM_X0+CEM_X1)/2;', 'const START={'):
        assert html.count(need) == 1, need
    for old, new in REPL:
        assert html.count(old) == 1, old
        html = html.replace(old, new)
    block = open(os.path.join(HERE, 'bird_behave.js'), encoding='utf-8').read().rstrip() + '\n'
    assert block.startswith(MARK)
    assert html.count(ANCHOR) == 1
    return html.replace(ANCHOR, block + ANCHOR)


if __name__ == '__main__':
    src, dst = sys.argv[1], sys.argv[2]
    out = patch(open(src, encoding='utf-8').read())
    open(dst, 'w', encoding='utf-8').write(out)
    print('patched', dst, len(out), 'bytes')
