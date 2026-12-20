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
boxoff={}
# each box: the first character's picture fills it (pasted in place when the size is the same); another character whose own file is
# a different drawing gets a box of its own, so every character shows its own pictures
from parts_map import find_offset
byBox={}
for (at,uv,g,k),(f,fl) in sorted(BEST.items(),key=lambda kv:(kv[0][2],int(kv[0][3]),kv[1][0])): byBox.setdefault((at,uv),[]).append(((g,k),f,fl))
def _place(at,im):
    At=A[at]; W2,H2=im.size; sx,sy,rh=shelf[at]
    if sx+W2+2>At.width: sx=0; sy+=rh+2; rh=0
    base=At.height-grow[at] if grow[at] else At.height
    need=sy+H2+2
    if need>grow[at]:
        N=Image.new('RGBA',(At.width,base+need),(0,0,0,0)); N.paste(At,(0,0)); A[at]=At=N; grow[at]=need
    At.paste(im,(sx,base+sy)); shelf[at]=[sx+W2+2,sy,max(rh,H2)]; return [sx,base+sy,W2,H2]
split=0
for (at,uv),lst in byBox.items():
    x,y,w,h=uv; old=A[at].crop((x,y,x+w,y+h)); placed=[]      # (image bytes, uv, offset)
    for ck,f,fl in lst:
        im=Image.open(os.path.join(PD,f)).convert('RGBA')
        if fl: im=im.transpose(Image.FLIP_LEFT_RIGHT)   # a left twin's file is drawn facing the other way
        bts=(im.size,im.tobytes()); hit=next((pl for pl in placed if pl[0]==bts),None)
        if hit: nu,off=hit[1],hit[2]
        elif not placed and im.size==(w,h):
            if old.tobytes()==im.tobytes(): same+=1
            else: A[at].paste((0,0,0,0),(x,y,x+w,y+h)); A[at].paste(im,(x,y)); pasted+=1
            nu,off=None,(0,0)
        else:
            off=(0,0) if im.size==(w,h) else find_offset(old,im)[:2]
            nu=_place(at,im); moved+=1
            if placed: split+=1
        placed.append((bts,nu,off))
        if nu: newuv[(at,uv)+ck]=nu; boxoff[(at,uv)+ck]=off
def place(at,im):
    global moved
    At=A[at]; W2,H2=im.size; sx,sy,rh=shelf[at]
    if sx+W2+2>At.width: sx=0; sy+=rh+2; rh=0
    base=At.height-grow[at] if grow[at] else At.height
    need=sy+H2+2
    if need>grow[at]:
        N=Image.new('RGBA',(At.width,base+need),(0,0,0,0)); N.paste(At,(0,0)); A[at]=At=N; grow[at]=need
    At.paste(im,(sx,base+sy)); shelf[at]=[sx+W2+2,sy,max(rh,H2)]; return [sx,base+sy,W2,H2]
added=0; anim=[]
for tk,c in ED['chars'].items():
    group,k=tk.split(':',1); G=R[group]; e=G[int(k)] if isinstance(G,list) else G[k]
    at='@BIRD' if group=='BIRD_RIGS' else e.get('atlas')
    for vn,v in c.get('views',{}).items():
        for nm,d in (v.get('__add') or {}).items():
            src_=d.get('file') or d.get('uri')
            if not src_: warn.append(f'new part {nm} of {tk} has no picture here (fetch its asset first)'); continue
            im=Image.open(src_ if d.get('file') else io.BytesIO(base64.b64decode(src_.split(',',1)[1]))).convert('RGBA')
            put(group,k,vn,nm,{'uv':place(at,im),'pivot':d['pivot'],'parent':d['parent'],'attach':d['attach'],'z':0,'nw':1}); added+=1
        for pn,o in v.items():
            if isinstance(o,dict) and o.get('anim'): anim.append(f"{c.get('name',tk)} ({vn}) {pn}: {o['anim']}")
# animated mouths: the kit's mouth shapes and the paper patch hang where the tool put the mouth; the face kit animates them
SHAPES=['smile','open','oh','sad','laugh','o','straight']
sys.path.insert(0,'/tmp/map/rigtool'); from kit_mouths import make_mouth,MOUTH_FILES
from parts_map import walk
CELL={n:make_mouth(n,PD) for n,(f_,a_) in MOUTH_FILES.items() if os.path.exists(os.path.join(PD,f_))}
KITNEW={}
STRAIGHT={'pivot':CELL['straight'][1]} if 'straight' in CELL else {'pivot':[12.5,5]}
# the owner's newest mouth drawings into every atlas box that holds a kit mouth (a new size gets a new box, and its pivot follows)
kitn=0
for at_ in A:
    for n,(cimg,cpv) in CELL.items():
        boxes={}
        for g_,k_,e_,a_,vn_,rig_ in walk(R):
            q=rig_['parts'].get('k_m_'+n)
            if a_==at_ and q: boxes.setdefault(tuple(q['uv']),[]).append((g_,k_,vn_))
        for uv_,users in boxes.items():
            x,y,w,h=uv_
            if cimg.size==(w,h):
                if A[at_].crop((x,y,x+w,y+h)).tobytes()!=cimg.tobytes(): A[at_].paste((0,0,0,0),(x,y,x+w,y+h)); A[at_].paste(cimg,(x,y)); kitn+=1
            else:
                nu=place(at_,cimg); kitn+=1; KITNEW[(at_,uv_)]=nu
                for g_,k_,vn_ in users: put(g_,k_,vn_,'k_m_'+n,{'uv':nu,'pivot':cpv})
DONOR=R['RIGS']['2']['rig']                       # man with hat: the kit drawings and their offsets from the patch
mouths=0
def kit_uvs(at):
    # each shape: a rig on this atlas that already has it lends its box; otherwise it is copied into this atlas (the straight mouth from its file)
    out={}
    for n in SHAPES+['pm']:
        nm='k_m_'+n if n!='pm' else 'k_pm'
        for group_,k_,e_,at_,vn_,rig_ in walk(R):
            if at_==at and nm in rig_['parts']: out[n]=KITNEW.get((at,tuple(rig_['parts'][nm]['uv'])),rig_['parts'][nm]['uv']); break
        else:
            if n in CELL: out[n]=place(at,CELL[n][0])
            else: q=DONOR['parts'][nm]; x,y,w,h=q['uv']; out[n]=place(at,ATL0['@ALL'].crop((x,y,x+w,y+h)))
    return out
from parts_map import walk
ATL0={k:v.copy() for k,v in A.items()}
KIT_UV={}
for tk,c in ED['chars'].items():
    m=c.get('views',{}).get('front',{}).get('__mouth')
    if not m: continue
    group,k=tk.split(':',1); G=R[group]; e=G[int(k)] if isinstance(G,list) else G[k]
    J=(e.get('views') or {}).get('front') or e.get('rig')
    if not J or 'kit' not in J: warn.append(f'{tk} has no face kit: mouth not applied'); continue
    F=J['kit'].get('face') or {}; P=J['parts']; DF=DONOR['kit']['face']
    if not m.get('on'):
        put(group,k,'front','__face',{'o':{'mouth':False}}); continue
    at='@BIRD' if group=='BIRD_RIGS' else e.get('atlas')
    if at not in KIT_UV: KIT_UV[at]=kit_uvs(at)
    U=KIT_UV[at]; att=m['attach']; par=m.get('parent') or 'head'; sz=(m.get('size') or 100)/100.0
    own=all(('k_m_'+n) in P for n in SHAPES if n!='straight') and 'k_pm' in P
    OS=P if own else DONOR['parts']; pm0=OS['k_pm']['attach']; SH=m.get('shapes') or {}
    for n in SHAPES+['pm']:
        nm='k_m_'+n if n!='pm' else 'k_pm'
        dq=DONOR['parts'][nm] if n!='straight' else dict(DONOR['parts']['k_m_smile'],pivot=STRAIGHT['pivot'])
        if n in CELL and n!='pm': dq=dict(dq,pivot=CELL[n][1])
        if n=='pm': a2=list(att)
        elif n in SH: a2=list(SH[n])                      # this shape's own spot for this character
        else: o=OS['k_m_smile' if n=='straight' else nm]['attach']; a2=[att[0]+(o[0]-pm0[0])*sz,att[1]+(o[1]-pm0[1])*sz]
        v={'parent':par,'attach':a2}
        if nm not in P: v.update({'uv':U[n],'pivot':dq['pivot'],'z':0,'k':dq['k'],'nw':1})
        put(group,k,'front',nm,v)
    fs=F.get('fs',1.0)
    face={'mouth':True,'rest':m.get('rest'),'mouths':DF['mouths']+['straight'],'pm':[DF['pm'][0]*sz,DF['pm'][1]*sz],'ms':fs*0.88*sz}
    if not J['kit'].get('face'): face.update({'fs':1.0,'eyes':False,'kinds':[]})
    put(group,k,'front','__face',{'o':face}); mouths+=1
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
                nu=newuv.get((at,tuple(p['uv']),group,str(k)))
                if nu:
                    ox,oy=boxoff[(at,tuple(p['uv']),group,str(k))]
                    if p.get('flip_x'): ox=p['uv'][2]-ox-nu[2]          # a mirrored part counts from the other edge
                    put(group,k,vn,pn,{'uv':nu,'pivot':[p['pivot'][0]-ox,p['pivot'][1]-oy]})
                    for cn,c in P.items():
                        if c.get('parent')==pn and c.get('attach'): put(group,k,vn,cn,{'attach':[c['attach'][0]-ox,c['attach'][1]-oy]})
            for pn,o in T.get(vn,{}).items():
                if pn=='__order': put(group,k,vn,'__order',{'o':o}); continue
                if pn in ('__add','__mouth'): continue
                if pn not in P and pn not in (T.get(vn,{}).get('__add') or {}): warn.append(f'no part {pn} in {tk} {vn}'); continue
                v={}
                if 'pivot' in o: v['pivot']=o['pivot']
                if 'attach' in o: v['attach']=o['attach']
                if 'r' in o: v['rest_r']=o['r']
                if 'parent' in o: v['parent']=o['parent']
                if 'flip' in o: v['flip_x']=bool(o['flip'])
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
 '      if(V.__face){if(J.kit)J.kit.face=Object.assign(J.kit.face||{},V.__face.o)}\n'
 '      for(const pn in V){if(pn!==\'__atlas\'&&pn!==\'__order\'&&pn!==\'__face\'&&!J.parts[pn])J.parts[pn]={z:0}}\n'
 '      if(V.__order){const o=V.__order.o,full=J.views.front.order,lead=[],after={};let last=null;for(const n of full){if(n.startsWith(\'k_\')){if(last)(after[last]=after[last]||[]).push(n);else lead.push(n)}else last=n}\n'
 '        const kept=full.filter(n=>!n.startsWith(\'k_\')&&!o.includes(n)), out=lead.slice();for(const n of o.concat(kept)){out.push(n);if(after[n])out.push(...after[n])}J.views.front.order=out}\n'
 '      for(const pn in V){const q=V[pn];if(q&&q.nw&&!J.views.front.order.includes(pn)){const o=J.views.front.order,i=o.indexOf(q.parent);o.splice(i<0?o.length:i+1,0,pn)}}\n'
 '      for(const pn in V){if(pn===\'__atlas\'||pn===\'__order\'||pn===\'__face\'||!J.parts[pn])continue;Object.assign(J.parts[pn],V[pn])}}}})();\n')
anchor='function rigSpriteHeight('
assert s.count(anchor)==1; s=s.replace(anchor,code+anchor)
# the rest turn in the rig's own maths
km='if(mouth&&F.mouth){pose.k_pm.sx=F.pm[0];pose.k_pm.sy=F.pm[1];const q=pose[\'k_m_\'+mouth];q.sx=q.sy=F.fs*0.88}'
assert s.count(km)==1; s=s.replace(km,'if(!mouth&&F.mouth&&F.rest)mouth=F.rest;   // parts tool: the default mouth when nothing else shows\n    '+km.replace('q.sx=q.sy=F.fs*0.88','q.sx=q.sy=F.ms||F.fs*0.88'))
a='    const a=q.r*D2R, c=Math.cos(a), s=Math.sin(a);'
assert s.count(a)==1; s=s.replace(a,'    const a=(q.r+(p.rest_r||0))*D2R, c=Math.cos(a), s=Math.sin(a);   // parts tool: a part\'s rest turn')
open(OUT,'w').write(s)
print(f'parts: {pasted} new pictures pasted in place, {moved} put in new boxes ({split} where characters shared a drawing), {same} unchanged, {added} new parts; tool changes for {len(ED["chars"])} characters; atlases grown: {grow}')
for a in anim: print('ANIMATION NOTE',a)
print(f'animated mouths turned on or moved: {mouths}; kit mouth boxes refreshed: {kitn}')
for w in warn[:10]: print('NOTE',w)
