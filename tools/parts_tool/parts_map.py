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
    """-> {(group,key,view,part): file}, {(atlas,uv): file}"""
    box={}
    for group,k,e,at,vn,rig in walk(R):
        for pn,p in rig['parts'].items():
            if pn.startswith('k_'): continue
            f=src(group,e,rig,vn,p.get('mirror_of') or pn)
            if os.path.exists(os.path.join(PD,f)): box.setdefault((at,tuple(p['uv'])),set()).add(f)
    best={kb:max(fs,key=lambda f:(os.path.getmtime(os.path.join(PD,f)),f)) for kb,fs in box.items()}
    out={}
    for group,k,e,at,vn,rig in walk(R):
        for pn,p in rig['parts'].items():
            if pn.startswith('k_'): continue
            f=best.get((at,tuple(p['uv'])))
            if f: out[(group,str(k),vn,pn)]=f
    return out,best
