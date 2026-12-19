import numpy as np
from PIL import Image
from scipy import ndimage as ndi
SRC='/mnt/user-data/uploads/db409a47-image.png'
im=np.asarray(Image.open(SRC).convert('RGB')).astype(int)
paper=np.load('/tmp/map/build/fences/paper.npy')
boxes=np.load('/tmp/map/build/fences/boxes.npy')
d=np.abs(im-paper).max(axis=2)
mask=d>18
lab,n=ndi.label(mask,structure=np.ones((3,3)))
sz=ndi.sum(mask,lab,range(1,n+1))
keep=np.zeros(n+1,bool); keep[1:]=sz>=10
mask=keep[lab]
np.save('mask_fence.npy',mask)
tiles=[]
for i,(x0,y0,x1,y1) in enumerate(boxes,1):
    sub=mask[y0:y1+1,x0:x1+1]
    ys,xs=np.where(sub); 
    bx0,bx1,by0,by1=x0+xs.min(),x0+xs.max(),y0+ys.min(),y0+ys.max()
    print(i,(bx0,by0,bx1,by1),bx1-bx0+1,by1-by0+1)
    rgb=im[by0:by1+1,bx0:bx1+1].astype(np.uint8)
    a=(mask[by0:by1+1,bx0:bx1+1]*255).astype(np.uint8)
    t=np.zeros(rgb.shape,np.uint8); t[:]=(255,0,255)
    t[a>0]=rgb[a>0]
    Image.fromarray(t).save(f'mag{i:02d}.png')
    tiles.append(Image.fromarray(t))
W=max(t.width for t in tiles); 
sheet=Image.new('RGB',(W*3+20,sum(max(tiles[r*3+c].height for c in range(3)) for r in range(5))+50),'white')
y=0
for r in range(5):
    h=0
    for c in range(3):
        t=tiles[r*3+c]; sheet.paste(t,(c*(W+10),y)); h=max(h,t.height)
    y+=h+10
sheet.save('mag_all.png')
