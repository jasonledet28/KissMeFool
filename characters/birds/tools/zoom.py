import sys, numpy as np, cv2
from PIL import Image, ImageDraw
S=Image.open('/mnt/user-data/uploads/4fcce747-image.png')
def zoom(x0,y0,x1,y1,out,s=4,step=10,bg=(150,200,160)):
    im=Image.new('RGBA',S.size,bg+(255,)); im.alpha_composite(S); im=im.convert('RGB').crop((x0,y0,x1,y1)).resize(((x1-x0)*s,(y1-y0)*s),Image.NEAREST)
    d=ImageDraw.Draw(im)
    for x in range((x0//step+1)*step,x1,step):
        d.line(((x-x0)*s,0,(x-x0)*s,im.size[1]),fill=(255,120,120) if x%50 else (255,0,0),width=1)
        if x%50==0 or step<10: d.text(((x-x0)*s+2,2),str(x),fill=(160,0,0))
    for y in range((y0//step+1)*step,y1,step):
        d.line((0,(y-y0)*s,im.size[0],(y-y0)*s),fill=(255,120,120) if y%50 else (255,0,0),width=1)
        if y%50==0 or step<10: d.text((2,(y-y0)*s+2),str(y),fill=(160,0,0))
    im.save(out)
if __name__=='__main__':
    a=list(map(int,sys.argv[1:5])); zoom(*a,sys.argv[5],int(sys.argv[6]) if len(sys.argv)>6 else 4)
