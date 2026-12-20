"""Cut whole buildings from the owner's two sheets. No pixel is drawn or recoloured: each tile is the sheet's own pixels,
resampled once (Lanczos) so the building's wall is 237 px wide (4.3 units at 55 px per unit), with the paper around it made
transparent. Output: work/tiles/<name>.png and work/tiles.json."""
import numpy as np, json, sys
from PIL import Image
from scipy import ndimage
S=55; WPX=237
OUT='/tmp/map/agent_art_buildings/work/tiles/'
S14='/mnt/user-data/uploads/5e398a64-image.png'; S7='/mnt/user-data/uploads/53cf6711-image.png'
def paper_mask(rgb):
    mx=rgb.max(2); mn=rgb.min(2)
    return ((mx-mn)<24)&(mx>226)
def cut(sheet, box, ground_bot, wall_x, name, keep_x=None):
    """box=(x0,y0,x1,y1) on the sheet; ground_bot = last row of the ground line (card bottom); wall_x=(xl,xr) outer wall ink edges."""
    x0,y0,x1,y1=box; y1=ground_bot+1
    rgb=sheet[y0:y1,x0:x1].astype(int)
    pm=paper_mask(rgb)
    lab,n=ndimage.label(pm)
    edge=set(np.unique(np.concatenate([lab[0],lab[:,0],lab[:,-1]])))-{0}     # paper reached from the top and the sides
    bg=np.isin(lab,list(edge))
    # the soft halo around the ink: grow the background by one pixel into anything still light
    lum=rgb.mean(2)
    for _ in range(2):
        grow=ndimage.binary_dilation(bg)&(lum>150)&((rgb.max(2)-rgb.min(2))<40)
        bg|=grow
    alpha=np.where(bg,0,255).astype(np.uint8)
    # drop pieces of neighbouring drawings: opaque components that do not touch the kept span
    if keep_x:
        lab2,n2=ndimage.label(alpha>0)
        k0,k1=keep_x[0]-x0,keep_x[1]-x0
        for i in range(1,n2+1):
            ys,xs=np.where(lab2==i)
            if xs.max()<k0 or xs.min()>k1: alpha[lab2==i]=0
    # trim the ground line where it runs on past the drawing: columns whose only ink is the line itself
    gl_rows=slice(alpha.shape[0]-12,alpha.shape[0])
    above=(alpha[:alpha.shape[0]-12]>0).sum(0)
    cols=np.where(above>0)[0]
    alpha[:, :max(0,cols.min()-1)]=0; alpha[:, cols.max()+2:]=0
    ys,xs=np.where(alpha>0)
    cx0,cx1,cy0=xs.min(),xs.max()+1,ys.min()
    rgba=np.dstack([rgb.astype(np.uint8),alpha])[cy0:,cx0:cx1]
    scale=WPX/(wall_x[1]-wall_x[0])
    im=Image.fromarray(rgba,'RGBA')
    # resample colour with alpha-weighting so no paper colour leaks into the edge
    a=np.asarray(im)[...,3:4].astype(float)/255
    pre=Image.fromarray(np.dstack([(rgba[...,:3]*a).astype(np.uint8),rgba[...,3]]),'RGBA')
    nw,nh=round(im.width*scale),round(im.height*scale)
    pr=np.asarray(pre.resize((nw,nh),Image.LANCZOS)).astype(float)
    al=pr[...,3:4]/255
    col=np.where(al>0.02,pr[...,:3]/np.maximum(al,1e-3),0).clip(0,255)
    A=np.where(pr[...,3]>=128,255,0).astype(np.uint8)      # hard cut-out, as the game's alphaTest 0.5
    out=np.dstack([col.astype(np.uint8),A])
    Image.fromarray(out,'RGBA').save(OUT+name+'.png')
    wall_cx=((wall_x[0]+wall_x[1])/2-(x0+cx0))*scale
    return dict(name=name,w=nw,h=nh,cx=round(float(wall_cx),2),scale=round(float(scale),4))
def wall_edges(sheet,x0,x1,ya,yb):
    """outer ink edges of the wall: first and last dark column in the rows ya..yb (a clean stretch of wall)"""
    d=(sheet[ya:yb,x0:x1].max(2)<90).mean(0)>0.6
    xs=np.where(d)[0]; return x0+xs.min(), x0+xs.max()+1
if __name__=='__main__':
    man={}
    s14=np.asarray(Image.open(S14).convert('RGB')); T=json.load(open('/tmp/map/brownstone/tiles_bbox.json'))
    for i,t in enumerate(T):
        tid=i+1
        o=t['outline']['150']; wl,wr=o[0],o[1]
        # the ground line: dark rows at the foot
        x0=max(0,t['x0']-14); x1=min(s14.shape[1],t['x1']+14)
        dark=(s14[t['ground']-6:t['ground']+8,wl:wr].max(2)<90).mean(1)
        gb=t['ground']-6+int(np.where(dark>0.5)[0].max())
        m=cut(s14,(x0,t['y0']-6,x1,0),gb,(wl,wr),'b%02d'%tid,keep_x=(wl,wr))
        m['src']='sheet14 tile %d'%tid; man[m['name']]=m
    s7=np.asarray(Image.open(S7).convert('RGB'))
    R0=(120,572); R1=(596,915)
    # name: (x0,x1,row, wall rows for the edge finder (ya,yb), optional explicit wall)
    T7={'h1':(96,386,0,(300,440)),'h2':(384,614,0,(300,440)),'fire':(612,884,0,(260,520)),
        'bodega':(880,1254,0,None,(912,1232)),'pizza':(1250,1526,0,None,(1272,1497)),'laundro':(1524,1804,0,None,(1542,1777)),
        'barber':(1808,2066,0,None,(1824,2040)),'deli':(2062,2334,0,None,(2088,2312)),'apt':(2332,2596,0,(380,540)),
        'church':(94,392,1,(770,880)),'ps112':(386,708,1,(730,880)),'fdny':(704,948,1,None,(725,933)),'subway':(950,1222,1,None,(960,1212)),
        'gallery':(1222,1548,1,None,(1240,1503)),'records':(1540,1796,1,None,(1557,1775)),'plants':(1806,2040,1,(770,900)),
        'factory':(2036,2334,1,(760,900)),'books':(2326,2590,1,None,(2340,2568))}
    for name,v in T7.items():
        x0,x1,row,wr=v[0],v[1],v[2],v[3]
        ya,gl=(R0 if row==0 else R1)
        dark=(s7[gl-8:gl+10,x0+40:x1-40].max(2)<90).mean(1); gb=gl-8+int(np.where(dark>0.5)[0].max())
        wall=v[4] if len(v)>4 else wall_edges(s7,x0,x1,*wr)
        m=cut(s7,(x0,ya,x1,0),gb,wall,name,keep_x=wall); m['src']='sheet7 '+name; m['wall_src']=[int(wall[0]),int(wall[1])]; man[name]=m
    json.dump(man,open('/tmp/map/agent_art_buildings/work/tiles.json','w'),indent=1)
    for k,v in man.items(): print(k,v)
