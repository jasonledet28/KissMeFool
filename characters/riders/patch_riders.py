#!/usr/bin/env python3
"""Put the riding poses of the bike, skateboard and scooter riders into the game template m36.

usage: python3 patch_riders.py TEMPLATE_IN TEMPLATE_OUT [--pair-by-leg]      (TEMPLATE_IN = /tmp/map/publish/next/m36.html)

Exact replacements, each asserted to match once:
1. the rider block (rider_rig.js) goes in just before the bikes are made;
2. makeRider: the rider gets its rig (riderAttach);
3. animBike: the rig draws the seated rider (riderBike); the old flat drawing and bob stay, word for word, until the atlas has loaded;
4. updateBike: animBike also gets the real frame time (a rider talking with the scribble still blinks and puts a foot down);
5. updateBoard: the rig draws the boarder (riderBoard); the old flat drawing stays for the moments before the atlas loads.
Routes, speeds, junction rules, vehicle drawings, walkers, mice, birds and the talk system are not touched.
--pair-by-leg (off by default): the same nine riders on the same nine bikes and routes, but the longest legs get the tallest bikes
(RIDE_CAST order only).
"""
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
MARK = '/*RIDER_RIGS*/'
ANCHOR = '// bikers: a person on a bike, in the bike lanes along the avenues. The bikes take the three bicycle designs from the sheet in turn.\nconst bikes=[];\n'
MAKE_OLD = '  g.userData.frontWheel=body.userData.frontWheel;g.userData.rearWheel=body.userData.rearWheel;\n  return g;\n}\n'
MAKE_NEW = '  g.userData.frontWheel=body.userData.frontWheel;g.userData.rearWheel=body.userData.rearWheel;\n  riderAttach(g,ch,d);   // RIDERS: the paper rig, when this character has one\n  return g;\n}\n'
ANIM_OLD = ('function animBike(b,dt){\n  b.dist=(b.dist||0)+Math.abs(b.dir*b.v*dt);\n  const rider=b.m.userData.rider;\n')
ANIM_NEW = ('function animBike(b,dt,rdt){\n  b.dist=(b.dist||0)+Math.abs(b.dir*(b.vNow===undefined?b.v:b.vNow)*dt);   // RIDERS: the distance really ridden, so the pedals slow with the bike\n'
            '  if(riderBike(b,rdt===undefined?dt:rdt)){spinWheels(b.m.userData.body,b.dist,0,b.dir);return}   // RIDERS: the rig draws the rider; below is the old flat drawing, for the moments before the atlas loads\n'
            '  const rider=b.m.userData.rider;\n')
CALL_OLD = '  animBike(b,talking?0:dt);\n'
CALL_NEW = '  animBike(b,talking?0:dt,dt);\n'
BOARD_OLD = ("  r.dist=(r.dist||0)+Math.abs(r.dir*r.v*dt);\n"
             "  // the rider cycles the walk frames by the distance travelled, and the board's wheels turn by it; the views and the idle rule are the walkers' (charPose)\n"
             "  const moving=r.v>0;   // boarders are not talk targets (their ch numbers share the walkers' keys), so they never show the idle frame\n"
             "  r.g.userData.rider.material=charPose(r.ch,!moving?0:walkerView(hx,hz,x,z),r.ph,moving,false);\n")
BOARD_NEW = ("  r.dist=(r.dist||0)+Math.abs(r.dir*r.v*dt);\n"
             "  // the rider cycles the walk frames by the distance travelled, and the board's wheels turn by it; the views and the idle rule are the walkers' (charPose)\n"
             "  const moving=r.v>0;   // boarders are not talk targets (their ch numbers share the walkers' keys), so they never show the idle frame\n"
             "  if(!riderBoard(r,dt,hx,hz,x,z))   // RIDERS: the rig draws the boarder; the old flat drawing shows only until the atlas has loaded\n"
             "  r.g.userData.rider.material=charPose(r.ch,!moving?0:walkerView(hx,hz,x,z),r.ph,moving,false);\n")
CAST_OLD = 'RIDE_CAST=[10,11,12,13,14,16,17,18,19],'
CAST_NEW = 'RIDE_CAST=[18,13,16,10,19,14,12,17,11],'   # kids bike: alien, dog, duck; step-through: astronaut, bear, cowboy; road: skeleton, star_head, mushroom


def patch(html, pair=False):
    assert MARK not in html, 'this template already has the rider rigs'
    for old in (ANCHOR, MAKE_OLD, ANIM_OLD, CALL_OLD, BOARD_OLD, CAST_OLD): assert html.count(old) == 1, old
    # what the block leans on, all in m36
    for need in ('const RIGS_RIDERS={', 'const RIG_Z_STEP=0.002;', 'G.PaperRig=PaperRig;', 'function rigTexture(src){', 'function rigSpriteHeight(i,view){',
                 'function RigKit(rig,pr,seed){', 'function talkingWith(key){', 'function spinWheels(body,dist,hx,hz){', 'const _wp=new THREE.Vector3(), _ax=new THREE.Vector3();',
                 'function rideView(m,d,toward,hx,hz){', '  faceCamera(b.m.userData.rider);\n', '  faceCamera(r.g.userData.rider);\n', 'three.js/r128/'):
        assert html.count(need) == 1, need
    block = open(os.path.join(HERE, 'rider_rig.js')).read()
    assert block.startswith(MARK)
    html = html.replace(ANCHOR, block + ANCHOR)
    html = html.replace(MAKE_OLD, MAKE_NEW).replace(ANIM_OLD, ANIM_NEW).replace(CALL_OLD, CALL_NEW).replace(BOARD_OLD, BOARD_NEW)
    if pair: html = html.replace(CAST_OLD, CAST_NEW)
    return html


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(args) != 2: sys.exit(__doc__)
    out = patch(open(args[0]).read(), '--pair-by-leg' in sys.argv)
    open(args[1], 'w').write(out)
    print('patched', args[1], len(out), 'bytes', '(paired by leg)' if '--pair-by-leg' in sys.argv else '')
