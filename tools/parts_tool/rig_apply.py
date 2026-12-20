#!/usr/bin/env python3
"""Put the owner's character parts into the game: his latest part pictures (PARTS_DIR, his folder's layout) go into the rig atlases,
and the parts tool's saved changes (pivot, position, rest turn) go into the rigs. A picture the same size as its atlas box is pasted in
place; a new size gets a new box at the bottom of its atlas, re-anchored at its bottom centre unless the tool saved its own numbers.
Usage: rig_apply.py IN.html OUT.html PARTS_DIR [EDITS.json]"""
import sys,os,json,re,io,base64,subprocess
from PIL import Image
IN,OUT,PD=sys.argv[1:4]; ED=json.load(open(sys.argv[4])) if len(sys.argv)>4 and os.path.exists(sys.argv[4]) else {'chars':{}}
s=open(IN).read()
import tempfile
_t=tempfile.mktemp(suffix='.json');subprocess.run(['node','-e',open('/tmp/map/rigtool/grab_stdout.js').read(),IN,_t],check=True);R=json.load(open(_t));os.remove(_t)
ATL={'@ALL':'RIG_ATLAS_ALL','@MORE':'RIG_ATLAS_MORE','@RABBIT':'RIG_ATLAS_RABBIT','@BIRD':'BIRD_RIG_ATLAS'}
def src(group,e,rig,view,part):
    rid=rig['id']
    if group=='BIRD_RIGS': return f"birds/{rid}/parts/{part}.png"
    if e.get('atlas')=='@MORE':
        d=rid.rsplit('_',1)[0] if rid.endswith(('_front','_side','_back')) else rid
        return f"parts_townspeople_mice/game_ready/{d}/parts/{view}_{part}.png"
    if e.get('atlas')=='@RABBIT': return f"rabbit/parts/{part}.png"
    return f"parts_19/{rid}/parts/{part}.png"
# atlases
def atlas_of(name):
    m=re.search(r'const '+name+r'="data:image/png;base64,([^"]+)"',s); return Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGBA')
A={k:atlas_of(v) for k,v in ATL.items()}; grow={k:0 for k in A}; shelf={k:[0,0,0] for k in A}   # x, y, row height of the new space
boxes={}      # (atlas, uv) -> file
newuv={}      # (atlas, olduv) -> new uv
edits={}      # group -> key -> view -> part -> {uv,pivot,attach,rest_r}
pasted=moved=same=0; warn=[]
def put(group,key,view,part,vals):
    edits.setdefault(group,{}).setdefault(str(key),{}).setdefault(view,{}).setdefault(part,{}).update(vals)
sys.path.insert(0,'/tmp/map/rigtool'); from parts_map import part_files
_,BEST=part_files(R,PD)
for kb,f in sorted(BEST.items(),key=lambda kv:kv[1]):
    at,uv=kb; im=Image.open(os.path.join(PD,f)).convert('RGBA'); x,y,w,h=uv; At=A[at]
    if im.size==(w,h):
        if At.crop((x,y,x+w,y+h)).tobytes()==im.tobytes(): same+=1; continue
        At.paste((0,0,0,0),(x,y,x+w,y+h)); At.paste(im,(x,y)); pasted+=1
    else:
        W2,H2=im.size; sx,sy,rh=shelf[at]
        if sx+W2+2>At.width: sx=0; sy+=rh+2; rh=0
        base=At.height-grow[at] if grow[at] else At.height
        need=sy+H2+2
        if need>grow[at]:
            N=Image.new('RGBA',(At.width,base+need),(0,0,0,0)); N.paste(At,(0,0)); A[at]=At=N; grow[at]=need
        At.paste(im,(sx,base+sy)); newuv[kb]=[sx,base+sy,W2,H2]; shelf[at]=[sx+W2+2,sy,max(rh,H2)]; moved+=1
# every part (masters, mirrors and the views that share a box) takes its box's new place; a resized picture is re-anchored at its bottom
# centre unless the tool saved numbers for that part
for group in ['RIGS','RIGS_RIDERS','RIGS_MICE','BIRD_RIGS']:
    G=R[group]; items=G.items() if isinstance(G,dict) else enumerate(G)
    for k,e in items:
        at=e.get('atlas','@BIRD') if group!='BIRD_RIGS' else '@BIRD'
        VW=e['views'] if 'views' in e else {'front':e['rig']}
        tk=f"{group}:{k}"; T=ED['chars'].get(tk,{}).get('views',{})
        for vn,rig in VW.items():
            if not rig: continue
            P=rig['parts']
            for pn,p in P.items():
                nu=newuv.get((at,tuple(p['uv'])))
                if nu:
                    dx=(nu[2]-p['uv'][2])/2; dy=nu[3]-p['uv'][3]; put(group,k,vn,pn,{'uv':nu,'pivot':[p['pivot'][0]+dx,p['pivot'][1]+dy]})
                    for cn,c in P.items():
                        if c.get('parent')==pn and c.get('attach'): put(group,k,vn,cn,{'attach':[c['attach'][0]+dx,c['attach'][1]+dy]})
            for pn,o in T.get(vn,{}).items():
                if pn=='__order': put(group,k,vn,'__order',{'o':o}); continue
                if pn not in P: warn.append(f'no part {pn} in {tk} {vn}'); continue
                v={}
                if 'pivot' in o: v['pivot']=o['pivot']
                if 'attach' in o: v['attach']=o['attach']
                if 'r' in o: v['rest_r']=o['r']
                put(group,k,vn,pn,v)
            if any(grow.values()): put(group,k,vn,'__atlas',{'h':A[at].height})
# new atlases into the page
for at,name in ATL.items():
    b=io.BytesIO(); A[at].save(b,'PNG'); uri='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
    s,n=re.subn(r'const '+name+r'="data:image/png;base64,[^"]+"',lambda m:'const '+name+'="'+uri+'"',s,count=1); assert n==1,name
# the changes, applied when the page loads (before any rig is made)
code=('// ---- character parts tool: the owner\'s saved part positions, pivots and rest turns, and new atlas boxes (rig_apply.py)\n'
 'const RIG_EDITS='+json.dumps(edits,separators=(',',':'))+';\n'
 '(function(){const SRC={RIGS,RIGS_RIDERS,RIGS_MICE,BIRD_RIGS};\n'
 '  for(const g in RIG_EDITS)for(const k in RIG_EDITS[g]){const e=SRC[g][k];if(!e)continue;const VW=e.views||{front:e.rig};\n'
 '    for(const vn in RIG_EDITS[g][k]){const J=VW[vn];if(!J)continue;const V=RIG_EDITS[g][k][vn];\n'
 '      if(V.__atlas)J.atlas.h=V.__atlas.h;\n'
 '      if(V.__order){const o=V.__order.o,full=J.views.front.order;let i=0;if(o.every(n=>full.includes(n)))J.views.front.order=full.map(n=>o.includes(n)?o[i++]:n)}\n'
 '      for(const pn in V){if(pn===\'__atlas\'||pn===\'__order\'||!J.parts[pn])continue;Object.assign(J.parts[pn],V[pn])}}}})();\n')
anchor='function rigSpriteHeight('
assert s.count(anchor)==1; s=s.replace(anchor,code+anchor)
# the rest turn in the rig's own maths
a='    const a=q.r*D2R, c=Math.cos(a), s=Math.sin(a);'
assert s.count(a)==1; s=s.replace(a,'    const a=(q.r+(p.rest_r||0))*D2R, c=Math.cos(a), s=Math.sin(a);   // parts tool: a part\'s rest turn')
open(OUT,'w').write(s)
print(f'parts: {pasted} new pictures pasted in place, {moved} resized into new boxes, {same} unchanged; tool changes for {len(ED["chars"])} characters; atlases grown: {grow}')
for w in warn[:10]: print('NOTE',w)
