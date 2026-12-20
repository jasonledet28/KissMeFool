import json, numpy as np, cv2
from PIL import Image, ImageDraw
GS='/tmp/map/cemetery/ref/mice_more_sheet.png'
LM=json.load(open('/tmp/map/characters/mice/work/layout_more.json'))
S=np.array(Image.open(GS).convert('RGB'))
def fbox(key,view=0,m=4):
    d=[d for d in LM if d['slot']==key-33 and d['view']==view][0]; b=d['box']; sp=d['split']
    return (max(b[0]-m,sp[0],0),max(b[1]-m,0),min(b[2]+m,sp[1]),b[3]+m)
def sil_of(rgb):
    """figure = everything the paper cannot reach from the frame edge (dark lines and colour stop it)"""
    g=rgb.astype(int); mx=g.max(2); mn=g.min(2)
    paper=(mn>205)&((mx-mn)<45)
    dark=mx<150
    img=np.pad(paper.astype(np.uint8),1,constant_values=1)
    cv2.floodFill(img,None,(0,0),2); out=img[1:-1,1:-1]==2
    return ~out,dark
if __name__=='__main__':
    for g0 in range(43,63,5):
        ims=[]
        for k in range(g0,g0+5):
            x0,y0,x1,y1=fbox(k); rgb=S[y0:y1,x0:x1]; sil,dark=sil_of(rgb)
            a=Image.fromarray(rgb).resize(((x1-x0)*4,(y1-y0)*4),Image.LANCZOS); d=ImageDraw.Draw(a)
            for x in range((x0//10+1)*10,x1,10):
                d.line(((x-x0)*4,0,(x-x0)*4,a.height),fill=(255,170,170) if x%50 else (255,0,0))
                if x%20==0: d.text(((x-x0)*4+2,2),str(x),fill=(255,0,0))
            for y in range((y0//10+1)*10,y1,10):
                d.line((0,(y-y0)*4,a.width,(y-y0)*4),fill=(170,190,255) if y%50 else (0,0,255))
                if y%20==0: d.text((2,(y-y0)*4),str(y),fill=(0,0,255))
            b=np.full(rgb.shape,255,np.uint8); b[sil]=(150,200,150); b[dark&sil]=(0,0,0); b=Image.fromarray(b).resize((a.width//2,a.height//2),Image.NEAREST)
            c=Image.new('RGB',(a.width+b.width,a.height),'white'); c.paste(a,(0,0)); c.paste(b,(a.width,0)); ims.append(c)
        o=Image.new('RGB',(sum(i.width for i in ims),max(i.height for i in ims)),'white'); x=0
        for i in ims: o.paste(i,(x,0)); x+=i.width
        o.save('/tmp/map/agent_parts3/_work/sg_%d.png'%g0); print(o.size)
