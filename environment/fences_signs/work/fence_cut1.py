import numpy as np
from PIL import Image
im=np.asarray(Image.open('/mnt/user-data/uploads/db409a47-image.png').convert('RGB')).astype(int)
paper=np.load('/tmp/map/build/fences/paper.npy'); print(paper)
boxes=np.load('/tmp/map/build/fences/boxes.npy')
d=np.abs(im-paper).max(axis=2)
# paper variation: in a ring just outside each box
for i,(x0,y0,x1,y1) in enumerate(boxes,1):
    ring=d[max(0,y0-12):y1+13, max(0,x0-12):x1+13].copy()
    ring[12:12+(y1-y0+1),12:12+(x1-x0+1)]=0
    print(i,'ring max d outside box', ring.max(), 'mean', ring[ring>0].mean().round(2) if (ring>0).any() else 0)
