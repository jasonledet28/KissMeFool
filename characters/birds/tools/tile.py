import sys,glob
from PIL import Image
ids=[int(a) for a in sys.argv[2:]]; ims=[Image.open(glob.glob('/tmp/map/agent_birds/bird_%02d_*/tri.png'%i)[0]) for i in ids]
ims=[i.crop((i.width//4,0,i.width*3//4,i.height)) for i in ims]
W=sum(i.width for i in ims); H=max(i.height for i in ims); o=Image.new('RGB',(W,H),(255,255,255)); x=0
for i in ims: o.paste(i,(x,0)); x+=i.width
o.save(sys.argv[1]); print(o.size)
