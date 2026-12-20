#!/usr/bin/env python3
"""Buildings art pass, round 2.   usage: python3 patch_buildings_round2.py IN OUT
Written against /tmp/map/publish/next/m38.html. Every anchor must occur exactly once or the script stops; the replaced school and
church block is also checked by hash. Needs assets/r2_atlas.webp, assets/r2_man.json, src/r2_data.js, src/r2_school_church.js."""
import sys, os, base64, hashlib
HERE=os.path.dirname(os.path.abspath(__file__))
rd=lambda p,m='r':open(os.path.join(HERE,p),m).read()
def once(s,old,new,what):
    n=s.count(old); assert n==1, f'anchor "{what}" found {n} times (need exactly 1)'; return s.replace(old,new)
def main(src,dst):
    s=open(src,encoding='utf-8').read()
    data=rd('src/r2_data.js').replace('@ATLAS@',base64.b64encode(rd('assets/r2_atlas.webp','rb')).decode()).replace('@MAN@',rd('assets/r2_man.json').strip())
    # 1. the round 2 atlas and its code, before the facade system
    s=once(s,"// ---- brownstone parts system (lab) ----",data+"// ---- brownstone parts system (lab) ----",'facade system header')
    # 2. after every lot has its card, the firehouse, the factory and the tall brownstone take their lots
    s=once(s,"  fcAssign(lots);\n","  fcAssign(lots);\n  r2Assign(lots);\n",'fcAssign call')
    # 3. the old school and church (boxes, ink windows, drum and dome) give way to the collaged drawings
    a0="// the P.S. 112 school: a gym wing at the west end"; a1="// ---- lamp posts along both curbs of every block"
    assert s.count(a0)==1 and s.count(a1)==1, 'school/church block anchors'
    i=s.index(a0); j=s.index(a1); got=hashlib.sha256(s[i:j].encode()).hexdigest()[:16]
    assert got==SHA_BLOCK, f'the school and church block is not the one this patch was written for ({got})'
    s=s[:i]+rd('src/r2_school_church.js')+s[j:]
    # 4. the cards are built once the boxes are queued
    s=once(s,"bsStart(lots);   // textured rowhouse fronts, once the sheet parts have loaded","bsStart(lots);   // textured rowhouse fronts, once the sheet parts have loaded\nr2Start(lots);   // round 2 cards: school, church, firehouse, factory",'bsStart call')
    # 5. (street-art agent's fence chooser, one condition) no front-yard fence across the firehouse or factory doors
    s=once(s,"    if(L.kind!=='row')return null;","    if(L.kind!=='row'||(L.r2&&!L.stoop))return null;",'fence typeOf')
    open(dst,'w',encoding='utf-8').write(s); print('patched',src,'->',dst,os.path.getsize(src),'->',os.path.getsize(dst),'bytes')
SHA_BLOCK='9d1ca7de718ea82b'
if __name__=='__main__':
    if len(sys.argv)!=3: sys.exit(__doc__)
    main(sys.argv[1],sys.argv[2])
