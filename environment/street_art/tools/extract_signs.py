import re, json, base64, io, sys, os
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cutlib import regions, debug_sheet
from scipy import ndimage as ndi
def load(src='/tmp/map/publish/next/m32.html'):
    s=open(src,encoding='utf-8').read()
    out={}
    i=s.index('const ENV_SIGN={'); j=s.index('\n',i); line=s[i+len('const ENV_SIGN='):j].rstrip(';')
    out['sign']=json.loads(line)
    i=s.index('const BB_CARDS={'); j=s.index('\n};',i); blk=s[i:j]
    out['bb']={m.group(1):m.group(2) for m in re.finditer(r"(\w+):\{uri:'([^']+)'",blk)}
    out['bb_meta']={m.group(1):m.group(2) for m in re.finditer(r"(\w+):\{uri:'[^']+'([^}]*)\}",blk)}
    return out
def img(uri): return np.asarray(Image.open(io.BytesIO(base64.b64decode(uri.split(',',1)[1]))).convert('RGBA'))
def inside_of(rgba,thr=150):
    """enclosed light regions of an already-cut card: opaque pixels that are not ink"""
    a=rgba[...,3]>128; lum=rgba[...,:3].astype(int).mean(axis=2)
    ink=a&(lum<thr); return a&~ink
if __name__=='__main__':
    D=load(); items=[]
    for k,S in D['sign'].items():
        r=img(S['uri']); ins=inside_of(r); lab,regs=regions(ins,20); items.append((k,r,regs)); print(k,r.shape,{kk:v for kk,v in S.items() if kk!='uri'},len(regs))
    debug_sheet(items,sys.argv[1],2)
    items=[]
    for k,u in D['bb'].items():
        r=img(u); ins=inside_of(r); lab,regs=regions(ins,40); items.append((k,r,regs)); print(k,r.shape,D['bb_meta'][k],len(regs))
    debug_sheet(items,sys.argv[2],1)
