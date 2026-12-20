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
from parts_map import find_offset
import re
TPL=sys.argv[4] if len(sys.argv)>4 else '/tmp/map/publish/next/m49.html'
_t=open(TPL).read()
ATL={k:Image.open(io.BytesIO(base64.b64decode(re.search(r'const '+v+r'="data:image/png;base64,([^"]+)"',_t).group(1)))).convert('RGBA') for k,v in {'@ALL':'RIG_ATLAS_ALL','@MORE':'RIG_ATLAS_MORE','@RABBIT':'RIG_ATLAS_RABBIT','@BIRD':'BIRD_RIG_ATLAS'}.items()}
del _t
OFF={}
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
                b=PF.get((group,str(k),vn,pn))
                if not b: print('NO PICTURE',group,k,vn,pn); continue
                f0,fl=b; f=f0+('#flip' if fl else '')
                if f not in imgs:
                    b=open(os.path.join(PD,f0),'rb').read(); im=Image.open(io.BytesIO(b))
                    if fl: im=im.transpose(Image.FLIP_LEFT_RIGHT); _b=io.BytesIO(); im.save(_b,'PNG'); b=_b.getvalue()
                    imgs[f]={'w':im.size[0],'h':im.size[1],'uri':'data:image/png;base64,'+base64.b64encode(b).decode()}
                # its own file in the folder, and whether that file faces the other way from the box picture
                own,ownFlip=src(group,e,rig,vn,pn),bool(p.get('flip_x'))
                if not os.path.exists(os.path.join(PD,own)):
                    m=p.get('mirror_of'); own,ownFlip=(src(group,e,rig,vn,m),bool(P.get(m,{}).get('flip_x'))) if m else (None,False)
                    if not own or not os.path.exists(os.path.join(PD,own)): own,ownFlip=f0,fl
                parts[pn]={'uv':p['uv'],'img':f,'own':own,'ownFlip':ownFlip,'flip':bool(p.get('flip_x')),'pivot':list(p['pivot']),'attach':list(p['attach']) if p.get('attach') else None,
                           'parent':p.get('parent'),'z':p.get('z',0),'r':p.get('rest_r',0),'gw':p['uv'][2],'gh':p['uv'][3]}
            # re-anchor parts whose latest picture is a different size (bottom centre kept)
            at='@BIRD' if group=='BIRD_RIGS' else e.get('atlas')
            for pn,q in parts.items():
                I=imgs[q['img']]
                if (I['w'],I['h'])!=(q['gw'],q['gh']):
                    kb=(at,tuple(q['uv']),q['img'])
                    if kb not in OFF:
                        x,y,w,h=q['uv']; _im=Image.open(os.path.join(PD,q['img'].split('#')[0])); _im=_im.transpose(Image.FLIP_LEFT_RIGHT) if q['img'].endswith('#flip') else _im; OFF[kb]=find_offset(ATL[at].crop((x,y,x+w,y+h)),_im)
                    ox,oy,sc=OFF[kb]
                    if q['flip']: ox=q['gw']-ox-I['w']          # a mirrored part counts from the other edge
                    q['pivot']=[q['pivot'][0]-ox,q['pivot'][1]-oy]
                    for cn,c in parts.items():
                        if c['parent']==pn and c['attach']: c['attach']=[c['attach'][0]-ox,c['attach'][1]-oy]
                    resized.append(f"{group}:{k}:{vn}:{pn} {q['gw']}x{q['gh']}->{I['w']}x{I['h']} lined up at {ox},{oy} ({round(float(sc),2)})")
            for q in parts.values(): q.pop('uv',None)
            order=[n for n in rig['views']['front']['order'] if n in parts]
            views[vn]={'ground':rig['ground_y'],'order':order,'parts':parts,'bounds':rig.get('bounds')}
        rid=(VW.get('front') or {}).get('id','?')
        ent={'key':f"{group}:{k}",'group':LABEL[group],'name':nice(rid),'rid':rid,'views':views}
        # the animated mouth: characters with the face kit can have one. Where it sits: its own spot if it has one, else below the eyes
        J=VW.get('front')
        if J and J.get('kit') and 'front' in views:
            F=J['kit'].get('face') or {}; P=J['parts']; head=(J.get('roles') or {}).get('head') or next(n for n,q in P.items() if not q.get('parent'))
            if 'k_pm' in P: par,att=P['k_pm']['parent'],list(P['k_pm']['attach'])
            elif 'k_peL' in P and 'k_peR' in P:
                L,Rr=P['k_peL']['attach'],P['k_peR']['attach']; par=P['k_peL']['parent']; d=abs(Rr[0]-L[0]); att=[round((L[0]+Rr[0])/2,1),round((L[1]+Rr[1])/2+max(8,0.75*d),1)]
            else:
                par=head; w,h=P[head]['uv'][2:]; att=[round(w/2,1),round(h*0.62,1)]
            # each shape's default spot, as an offset from the mouth spot (the patch): its own rig's where it has the shapes, else the kit's
            src_=P if ('k_pm' in P and all('k_m_'+n in P for n in ['smile','open','oh','sad','laugh','o'])) else R['RIGS']['2']['rig']['parts']
            off={n:[round(src_['k_m_'+n]['attach'][0]-src_['k_pm']['attach'][0],2),round(src_['k_m_'+n]['attach'][1]-src_['k_pm']['attach'][1],2)] for n in ['smile','open','oh','sad','laugh','o']}
            off['straight']=list(off['smile'])   # the owner's straight mouth sits where the smile does
            ent['mouth']={'rest':F.get('rest'),'on':bool(F.get('mouth')),'parent':par,'attach':att,'fs':F.get('fs',1.0),'off':off}
        entries.append(ent)
# the kit's mouth shapes (the same drawings on every character), from man with hat's rig, for the tool's preview
_d=R['RIGS']['2']['rig']['parts']; MK={}
for nm in ['smile','open','oh','sad','laugh','o']:
    q=_d['k_m_'+nm]; x,y,w,h=q['uv']; c=ATL['@ALL'].crop((x,y,x+w,y+h)); _b=io.BytesIO(); c.save(_b,'PNG')
    MK[nm]={'uri':'data:image/png;base64,'+base64.b64encode(_b.getvalue()).decode(),'w':w,'h':h,'pivot':q['pivot']}
# the kit's mouths made from the owner's own files (kit/lib), exactly as the kit builder makes them; the raw files too, so Update parts can tell a change
from kit_mouths import make_mouth,MOUTH_FILES
MRAW={}
for nm,(fk,_a) in MOUTH_FILES.items():
    if not os.path.exists(os.path.join(PD,fk)): continue
    c,pv=make_mouth(nm,PD); _b=io.BytesIO(); c.save(_b,'PNG')
    MK[nm]={'uri':'data:image/png;base64,'+base64.b64encode(_b.getvalue()).decode(),'w':c.width,'h':c.height,'pivot':pv}
    MRAW[nm]={'file':fk,'uri':'data:image/png;base64,'+base64.b64encode(open(os.path.join(PD,fk),'rb').read()).decode()}
data={'mouthKit':MK,'mouthRaw':MRAW,'entries':entries,'imgs':{f:v['uri'] for f,v in imgs.items()},'sizes':{f:[v['w'],v['h']] for f,v in imgs.items()},'resized':resized}
txt=json.dumps(data,separators=(',',':')).replace('<','\\u003c')
open(OUT,'w').write('const RT_DATA='+txt+';\n')
json.dump({'resized':resized,'entries':len(entries),'imgs':len(imgs)},open(OUT+'.info.json','w'),indent=1)
print(len(entries),'characters,',len(imgs),'pictures,',len(resized),'parts re-anchored for a new picture size;',round(len(txt)/1e6,2),'MB')
