"""Which picture file each rig part shows. Parts that share one atlas box (a left and right pair, a hand shared by several characters)
all show one file: the most recently changed of the files that box can come from."""
import os
def src(group,e,rig,view,part):
    rid=rig['id']
    if group=='BIRD_RIGS': return f"birds/{rid}/parts/{part}.png"
    if e.get('atlas')=='@MORE':
        d=rid.rsplit('_',1)[0] if rid.endswith(('_front','_side','_back')) else rid
        return f"parts_townspeople_mice/game_ready/{d}/parts/{view}_{part}.png"
    if e.get('atlas')=='@RABBIT': return f"rabbit/parts/{part}.png"
    return f"parts_19/{rid}/parts/{part}.png"
GROUPS=['RIGS','RIGS_RIDERS','RIGS_MICE','BIRD_RIGS']
def walk(R):
    for group in GROUPS:
        G=R[group]; items=sorted(G.items(),key=lambda kv:int(kv[0])) if isinstance(G,dict) else list(enumerate(G))
        for k,e in items:
            at='@BIRD' if group=='BIRD_RIGS' else e.get('atlas')
            VW=e['views'] if 'views' in e else {'front':e['rig']}
            for vn in ['front','side','back']:
                rig=VW.get(vn)
                if rig: yield group,k,e,at,vn,rig
def part_files(R,PD):
    """-> {(group,key,view,part): (file, flipped)}, {(atlas,uv,group,key): (file, flipped)}: each character shows its own files, even
    where the game once shared one drawing between characters. flipped: the file is drawn facing the other way from
    the picture in the box (it is the own file of a mirrored part), so it is mirrored before use."""
    box={}
    for group,k,e,at,vn,rig in walk(R):
        P=rig['parts']
        for pn,p in P.items():
            if pn.startswith('k_'): continue
            m=p.get('mirror_of')
            cands={src(group,e,rig,vn,pn):bool(p.get('flip_x'))}
            if m: cands.setdefault(src(group,e,rig,vn,m),bool(P.get(m,{}).get('flip_x')))
            for f,fl in cands.items():   # a twin's own file counts too (one of a pair may be gone)
                if os.path.exists(os.path.join(PD,f)): box.setdefault((at,tuple(p['uv']),group,str(k)),{}).setdefault(f,fl)
    best={kb:max(fs.items(),key=lambda kv:(os.path.getmtime(os.path.join(PD,kv[0])),kv[0])) for kb,fs in box.items()}
    out={}
    for group,k,e,at,vn,rig in walk(R):
        for pn,p in rig['parts'].items():
            if pn.startswith('k_'): continue
            b=best.get((at,tuple(p['uv']),group,str(k)))
            if b: out[(group,str(k),vn,pn)]=b
    return out,best

def find_offset(old, new):
    """Where the new picture's top-left sits in the old picture's pixels (ox, oy), found by lining up their ink. Pictures are PIL RGBA.
    Falls back to the bottom centre when nothing lines up."""
    import numpy as np
    a=(np.asarray(old.convert('RGBA'))[:,:,3]>40).astype(np.float32); b=(np.asarray(new.convert('RGBA'))[:,:,3]>40).astype(np.float32)
    H1,W1=a.shape; H2,W2=b.shape
    best=None
    for oy in range(min(0,H1-H2)-4, max(0,H1-H2)+5):
        for ox in range(min(0,W1-W2)-4, max(0,W1-W2)+5):
            y0,y1=max(0,oy),min(H1,oy+H2); x0,x1=max(0,ox),min(W1,ox+W2)
            if y1<=y0 or x1<=x0: continue
            A=a[y0:y1,x0:x1]; B=b[y0-oy:y1-oy,x0-ox:x1-ox]
            inter=(A*B).sum(); uni=a.sum()+b.sum()-inter
            sc=inter/uni if uni else 0
            if best is None or sc>best[0]: best=(sc,ox,oy)
    if best and best[0]>0.5: return best[1],best[2],best[0]
    return (W1-W2)/2, H1-H2, 0.0
