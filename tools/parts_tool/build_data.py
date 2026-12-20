#!/usr/bin/env python3
"""Character parts tool data: every rigged character's views, its parts (not the kit's swap parts), each part's latest picture from the
owner's folder, and its pivot, attach point and rest turn. Where a latest picture's size differs from the game's atlas box, the part is
re-anchored at its bottom centre (pivot and its children's attach points shift with it), the same rule as the bird legs.
Usage: build_data.py RIGS_JSON PARTS_DIR OUT_JS"""
import json,os,sys,base64,io,hashlib
from PIL import Image
R=json.load(open(sys.argv[1])); PD=sys.argv[2]; OUT=sys.argv[3]
sys.path.insert(0,'/tmp/map/rigtool'); from parts_map import part_files
PF,_=part_files(R,PD)
def src(group,e,rig,view,part):
    rid=rig['id']
    if group=='BIRD_RIGS': return f"birds/{rid}/parts/{part}.png"
    if e.get('atlas')=='@MORE':
        d=rid.rsplit('_',1)[0] if rid.endswith(('_front','_side','_back')) else rid
        return f"parts_townspeople_mice/game_ready/{d}/parts/{view}_{part}.png"
    if e.get('atlas')=='@RABBIT': return f"rabbit/parts/{part}.png"
    return f"parts_19/{rid}/parts/{part}.png"
LABEL={'RIGS':'People','RIGS_RIDERS':'People on bikes and boards','RIGS_MICE':'Townspeople and mice','BIRD_RIGS':'Birds'}
imgs={}; entries=[]; resized=[]
def nice(rid):
    import re
    s=re.sub(r'^(bird_)?\d+_','',rid); s=re.sub(r'_(front|side|back)$','',s); return s.replace('_',' ')
for group in ['RIGS','RIGS_RIDERS','RIGS_MICE','BIRD_RIGS']:
    G=R[group]; items=sorted(G.items(),key=lambda kv:int(kv[0])) if isinstance(G,dict) else list(enumerate(G))
    for k,e in items:
        views={}
        VW=e['views'] if 'views' in e else {'front':e['rig']}
        for vn in ['front','side','back']:
            rig=VW.get(vn)
            if not rig: continue
            P=rig['parts']; parts={}
            byuv={}
            for pn,p in P.items():
                if pn.startswith('k_'): continue
                byuv.setdefault(tuple(p['uv']),[]).append(pn)
            for pn,p in P.items():
                if pn.startswith('k_'): continue
                f=PF.get((group,str(k),vn,pn))
                if not f: print('NO PICTURE',group,k,vn,pn); continue
                if f not in imgs:
                    b=open(os.path.join(PD,f),'rb').read(); im=Image.open(io.BytesIO(b))
                    imgs[f]={'w':im.size[0],'h':im.size[1],'uri':'data:image/png;base64,'+base64.b64encode(b).decode()}
                own=src(group,e,rig,vn,p.get('mirror_of') or pn)
                if not os.path.exists(os.path.join(PD,own)): own=f
                parts[pn]={'img':f,'own':own,'flip':bool(p.get('flip_x')),'pivot':list(p['pivot']),'attach':list(p['attach']) if p.get('attach') else None,
                           'parent':p.get('parent'),'z':p.get('z',0),'r':p.get('rest_r',0),'gw':p['uv'][2],'gh':p['uv'][3]}
            # re-anchor parts whose latest picture is a different size (bottom centre kept)
            for pn,q in parts.items():
                I=imgs[q['img']]; dx=(I['w']-q['gw'])/2; dy=I['h']-q['gh']
                if dx or dy:
                    q['pivot']=[q['pivot'][0]+dx,q['pivot'][1]+dy]
                    for cn,c in parts.items():
                        if c['parent']==pn and c['attach']: c['attach']=[c['attach'][0]+dx,c['attach'][1]+dy]
                    resized.append(f"{group}:{k}:{vn}:{pn} {q['gw']}x{q['gh']}->{I['w']}x{I['h']}")
            order=[n for n in rig['views']['front']['order'] if n in parts]
            views[vn]={'ground':rig['ground_y'],'order':order,'parts':parts,'bounds':rig.get('bounds')}
        rid=(VW.get('front') or {}).get('id','?')
        entries.append({'key':f"{group}:{k}",'group':LABEL[group],'name':nice(rid),'rid':rid,'views':views})
data={'entries':entries,'imgs':{f:v['uri'] for f,v in imgs.items()},'sizes':{f:[v['w'],v['h']] for f,v in imgs.items()},'resized':resized}
txt=json.dumps(data,separators=(',',':')).replace('<','\\u003c')
open(OUT,'w').write('const RT_DATA='+txt+';\n')
json.dump({'resized':resized,'entries':len(entries),'imgs':len(imgs)},open(OUT+'.info.json','w'),indent=1)
print(len(entries),'characters,',len(imgs),'pictures,',len(resized),'parts re-anchored for a new picture size;',round(len(txt)/1e6,2),'MB')
