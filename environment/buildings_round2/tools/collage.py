"""Round 2 collage: the school and the church built from the owner's own P.S. 112 and church drawings (town sheet 53cf6711).
Every pixel is copied from his drawing; pieces are cut on plain wall and butted. Nothing is painted by hand here.
Writes work/pieces/*.png (RGBA) and work/pieces.json."""
import numpy as np, json, sys
from PIL import Image
from scipy import ndimage
S7='/mnt/user-data/uploads/53cf6711-image.png'
OUT='/tmp/map/agent_art_buildings/round2/work/pieces/'
import os; os.makedirs(OUT,exist_ok=True)
sheet=np.asarray(Image.open(S7).convert('RGB')).astype(np.uint8)
def cutout(x0,y0,x1,y1,keep=None):
    rgb=sheet[y0:y1,x0:x1].astype(int); mx=rgb.max(2); mn=rgb.min(2)
    pm=((mx-mn)<24)&(mx>226)
    lab,n=ndimage.label(pm); edge=set(np.unique(np.concatenate([lab[0],lab[:,0],lab[:,-1]])))-{0}
    bg=np.isin(lab,list(edge)); lum=rgb.mean(2)
    for _ in range(2): bg|=ndimage.binary_dilation(bg)&(lum>150)&((mx-mn)<40)
    a=np.where(bg,0,255).astype(np.uint8)
    if keep:
        lab2,n2=ndimage.label(a>0)
        for i in range(1,n2+1):
            ys,xs=np.where(lab2==i)
            if xs.max()<keep[0]-x0 or xs.min()>keep[1]-x0: a[lab2==i]=0
    return np.dstack([rgb.astype(np.uint8),a])
def hcat(parts,f=3):
    # butt the pieces, then soften each join over a few columns of plain wall (a mix of the two neighbours' own pixels)
    out=np.concatenate(parts,1).astype(float); x=0
    for p in parts[:-1]:
        x+=p.shape[1]
        L=out[:,x-f-1:x-f].copy(); R=out[:,x+f:x+f+1].copy(); ok=(L[...,3:]>0)&(R[...,3:]>0)
        for k in range(-f,f):
            t=(k+f+0.5)/(2*f); mix=L*(1-t)+R*t
            c=out[:,x+k:x+k+1]; near=(np.abs(L[...,:3]-R[...,:3]).max(2,keepdims=True)<60)
            out[:,x+k:x+k+1]=np.where(ok&near,mix,c)
    return out.round().astype(np.uint8)
def save(name,arr,scale=1.0,meta=None):
    im=Image.fromarray(arr,'RGBA')
    if scale!=1.0:
        a=arr[...,3:4].astype(float)/255
        pre=Image.fromarray(np.dstack([(arr[...,:3]*a).astype(np.uint8),arr[...,3]]),'RGBA').resize((round(im.width*scale),round(im.height*scale)),Image.LANCZOS)
        pr=np.asarray(pre).astype(float); al=pr[...,3:4]/255
        col=np.where(al>0.02,pr[...,:3]/np.maximum(al,1e-3),0).clip(0,255)
        im=Image.fromarray(np.dstack([col.astype(np.uint8),np.where(pr[...,3]>=128,255,0).astype(np.uint8)]),'RGBA')
    im.save(OUT+name+'.png'); M[name]=dict(w=im.width,h=im.height,**(meta or {}))
M={}
# ---------------- the school ----------------
X0,Y0,X1,Y1=380,596,712,919
sc=cutout(X0,Y0,X1,Y1,keep=(398,676))
def col(a,b,arr=sc): return arr[:,a-X0:b-X0].copy()
TOP=695-Y0                                # the cornice's top row: bays carry nothing above it
def bay(a,b):
    p=col(a,b); p[:TOP-1,:,3]=0; return p
A=bay(416,465); B=bay(610,659)
def nomark(p):      # the same bay with the brick marks at its foot covered by its own plain wall from between the floors
    q=p.copy(); q[876-Y0:908-Y0]=p[778-Y0:810-Y0]; return q
A2=nomark(A); B2=nomark(B)
Lend=col(380,416); Lend[:TOP-1,:,3]=0
centre=col(416,659)                        # all five windows, the sign, the doors, the flag
RendP=col(659,712)                         # the right end with his pot plant (and the chimney's right part)
# the right end without the plant: the wall edge below the plant's top is the same edge copied down from above it
Rc=col(659,690); src=Rc[790-Y0:848-Y0].copy(); n=910-848
Rc[848-Y0:910-Y0]=np.concatenate([src,src])[:n]
Rc[910-Y0:]=col(626,657)[910-Y0:]          # the ground line from beside it
Rc[910-Y0:,676-659+1:,3]=0
Rc[:TOP-1,:,3]=0
def bays(n,start=0): return [ ((A,B,A2,B2,A2,B,A2,B2)[(i+start*3)%8]) for i in range(n)]
after=bays(7,1); a0=after[0].copy(); a0[:TOP-1,:9]=col(659,668)[:TOP-1]; after[0]=a0      # the chimney's right edge, which the centre piece stops short of
front=hcat([Lend]+bays(7)+[centre]+after+[RendP])
rear=hcat([Lend]+bays(20)+[Rc])
side=hcat([Lend]+bays(9)+[Rc])
# crop empty rows above
def croptop(a):
    ys=np.where(a[...,3].any(1))[0]; return a[ys.min():]
PXU_SCH=None
for n,a in (('sch_front',front),('sch_rear',rear),('sch_side',side)):
    a=croptop(a); wall=a.shape[1]-(18+ (36 if n=='sch_front' else 14))     # wall span: inside the cornice overhang, left 18 px (380..398), right to 676
    save(n,a,1.25,dict(src_w=a.shape[1],src_h=a.shape[0],wall_l=18,wall_r=a.shape[1]-(712-676 if n=='sch_front' else 690-676),wall_top=919-698))
# ---------------- the church ----------------
CX0,CY0,CX1,CY1=94,596,395,919
ch=cutout(CX0,CY0,CX1,CY1,keep=(136,372))
def c(a,b,y0=CY0,y1=CY1): return ch[y0-CY0:y1-CY0,a-CX0:b-CX0]
# take the pot plant away: left of the window and below the eave, the wall and its edge are the same wall copied down
clean=ch.copy()
def put(dst_x0,dst_y0,patch): clean[dst_y0-CY0:dst_y0-CY0+patch.shape[0],dst_x0-CX0:dst_x0-CX0+patch.shape[1]]=patch
src=c(132,165,762,806).copy(); n=910-806
put(132,806,np.concatenate([src,src,src])[:n])
clean[806-CY0:,:132-CX0,3]=0
gl=c(170,200,909,919).copy(); put(132,909,gl); clean[909-CY0:,:134-CX0,3]=0
# take the bin away the same way on the right
src=c(346,376,770,808).copy(); n=910-866
put(346,866,np.concatenate([src,src])[:n])
clean[866-CY0:,376-CX0:,3]=0
gl=c(300,330,909,919).copy(); put(346,909,gl); clean[909-CY0:,374-CX0:,3]=0
chap=croptop(clean)
save('ch_front',chap,2.0,dict(src_w=chap.shape[1],src_h=chap.shape[0],wall_l=136-CX0,wall_r=372-CX0,eave=919-748,peak=919-653))
plain0=c(204,302,757,795).copy()
# the side wall: the wall with its pointed window, repeated; a flat top under the roof, closed with his own ground line turned over
YT=746
cl=lambda a,b: clean[YT-CY0:,a-CX0:b-CX0].copy()
bayc=cl(146,214); le=cl(124,146); le[:,:134-124,3]=0; re=cl(345,382); re[:,374-345:,3]=0
for p in (le,re): p[:16]=p[16:32]      # the eave return that crossed the top rows of the end pieces: the wall just below, copied up
bay2=bayc.copy(); bay2[864-YT:902-YT]=plain0[:, :68]
sidew=hcat([le]+[(bayc if i%4==1 else bay2) for i in range(14)]+[re])
bar=sidew[-8:-2][::-1].copy()
sidew[0:6]=np.where(sidew[0:6,:,3:4]>0,bar,sidew[0:6])
save('ch_side',sidew,1.25,dict(src_w=sidew.shape[1],src_h=sidew.shape[0]))
# the band of wall above the aisle roofs: plain wall from over the door, with his oval window set into it
plain=c(204,302,757,795).copy(); ph,pw=plain.shape[:2]
row=np.concatenate([plain,plain[:,::-1]],1); tile=np.concatenate([row,row[::-1]],0)
BW,BH=1011,172
band=np.tile(tile,(BH//tile.shape[0]+1,BW//tile.shape[1]+1,1))[:BH,:BW].copy(); band[...,3]=255
oval=c(230,276,690,756).copy(); oh,ow=oval.shape[:2]
yy,xx=np.mgrid[0:oh,0:ow]; f=np.clip(np.minimum.reduce([xx,ow-1-xx,yy,oh-1-yy])/6.0,0,1)[...,None]
for k in range(7):
    x=int((k+0.5)*BW/7-ow/2); y=22
    band[y:y+oh,x:x+ow,:3]=(band[y:y+oh,x:x+ow,:3]*(1-f)+oval[...,:3]*f).astype(np.uint8)
band[0:6]=np.tile(bar[:, :1],(1,BW,1)) if False else np.concatenate([bar]*(BW//bar.shape[1]+1),1)[:, :BW]
band[0:6,:,3]=255
save('ch_clere',band,1.25,dict(src_w=BW,src_h=BH))
json.dump(M,open('/tmp/map/agent_art_buildings/round2/work/pieces.json','w'),indent=1)
for k,v in M.items(): print(k,v)
