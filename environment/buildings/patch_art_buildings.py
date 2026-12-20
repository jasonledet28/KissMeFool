#!/usr/bin/env python3
"""Art pass for the buildings of The Scribble.   usage: python3 patch_art_buildings.py IN OUT

Patches the template m32.html. Every replacement is an exact string that must occur exactly once, or the script stops.
All edits are inside the building code (flatRun, bsAssign, the facade block from `let BS_ATLAS=null` to the end of bsStart,
and five lines of the lot pass) and the three facade data lines (BS_ATLAS_B64, BS_MASK_B64, BS_MAN_JSON).
Needs assets/fc_atlas.webp and assets/fc_man.json and src/fc_block.js and src/dedup.js beside this script.
"""
import sys, os, base64, hashlib
HERE=os.path.dirname(os.path.abspath(__file__))
rd=lambda p,m='r':open(os.path.join(HERE,p),m).read()
def once(s,old,new,what):
    n=s.count(old)
    assert n==1, f'anchor "{what}" found {n} times (need exactly 1)'
    return s.replace(old,new)
def line_swap(s,prefix,new_line,sha,what):
    assert s.count('\n'+prefix)==1, f'data line "{what}" not found exactly once'
    a=s.index('\n'+prefix)+1; b=s.index('\n',a)
    got=hashlib.sha256(s[a:b].encode()).hexdigest()[:16]
    assert got==sha, f'data line "{what}" is not the one this patch was written for ({got})'
    return s[:a]+new_line+s[b:]
def span_swap(s,start,end,new,sha,what):
    assert s.count(start)==1 and s.count(end)>=1, f'span "{what}" anchors missing'
    a=s.index(start); b=s.index(end,a)+len(end)
    got=hashlib.sha256(s[a:b].encode()).hexdigest()[:16]
    assert got==sha, f'span "{what}" is not the one this patch was written for ({got})'
    return s[:a]+new+s[b:]
def main(src,dst):
    s=open(src,encoding='utf-8').read()
    atlas=base64.b64encode(rd('assets/fc_atlas.webp','rb')).decode()
    man=rd('assets/fc_man.json').strip()
    # 1-3. the facade data: the old parts atlas, its wall mask and its manifest give way to the atlas of whole buildings
    s=line_swap(s,"const BS_ATLAS_B64='","const BS_ATLAS_B64='"+atlas+"';   // the owner's buildings, cut whole from his two sheets (WebP, 2048 x 2048)",SHA_ATLAS,'BS_ATLAS_B64')
    s=line_swap(s,"const BS_MASK_B64='","const BS_MASK_B64='';   // not used: no wall is recoloured any more",SHA_MASK,'BS_MASK_B64')
    s=line_swap(s,"let BS_MAN_JSON=","let BS_MAN_JSON="+man+";",SHA_MAN,'BS_MAN_JSON')
    # 4. flatRun: remember which avenue buildings stand on a street corner
    s=once(s,"const L=addLot(x, z0+bw*(k+0.5), 0,1, nx,0, 0, true, bw, APT_D);","const L=addLot(x, z0+bw*(k+0.5), 0,1, nx,0, 0, true, bw, APT_D); L.corner=corner;",'flatRun addLot')
    # 5. bsAssign: no two neighbours show the same building; then every lot is given its card
    s=once(s,"  BS_STATS.signatures=sigs.size;\n}","  BS_STATS.signatures=sigs.size;\n"+rd('src/dedup.js')+"}",'bsAssign end')
    # 6. the facade block: the per-pixel composer goes, the card builder comes
    s=span_swap(s,"let BS_ATLAS=null, BS_MASK=null, BS_MAN=BS_MAN_JSON, BS_TEX={};","    window.BS_READY=true;\n  });\n}\n",rd('src/fc_block.js'),SHA_BLOCK,'facade block')
    # 7-12. the lot pass: a lot with a card draws no old front (boxes, ink windows, awning, fire escape, 3D water tower)
    s=once(s,"const isTex=!!L.bs, hideFront=isBrown||isTex;","const isTex=!!(L.bs||L.fc), hideFront=isBrown||isTex;",'isTex')
    s=once(s,"h:(L.bs&&BS_WALL_TOP[L.bs.crown.tid])||L.h,d:L.d,c:L.tint});","h:L.boxH||(L.bs&&BS_WALL_TOP[L.bs.crown.tid])||L.h,d:L.d,c:L.tint});",'box height')
    s=once(s,"  if(L.kind==='elev'&&L.wt){","  if(L.kind==='elev'&&L.wt&&!L.fc){",'water tower')
    s=once(s,"  if(L.kind==='shop'){\n    // a glass shopfront","  if(L.kind==='shop'&&!L.fc){\n    // a glass shopfront",'shop front')
    s=once(s,"  if(L.kind==='elev'){\n    // the A5 lobby door","  if(L.kind==='elev'&&!L.fc){\n    // the A5 lobby door",'lobby door')
    s=once(s,"    for(let f=1;f<L.nst;f++){\n      const yy=y0+0.5+f*L.sh-0.05;","    for(let f=1;f<(L.fc?0:L.nst);f++){   // the random draw above is kept, so the town's layout does not shift\n      const yy=y0+0.5+f*L.sh-0.05;",'fire escape')
    open(dst,'w',encoding='utf-8').write(s)
    print('patched',src,'->',dst,os.path.getsize(src),'->',os.path.getsize(dst),'bytes')
SHA_ATLAS='ff77dcf6e9eae61b'; SHA_MASK='837d6de7705c8d3b'; SHA_MAN='7f094bb0fe7be363'; SHA_BLOCK='31f32c2c5050eea2'
if __name__=='__main__':
    if len(sys.argv)!=3: sys.exit(__doc__)
    main(sys.argv[1],sys.argv[2])
