import sys,numpy as np,cv2
from PIL import Image,ImageDraw
from birdcut import *
boxes=[(30,18,160,275),(145,130,250,275),(262,70,364,275),(372,90,452,275),(464,46,562,275),(545,110,638,275),(645,110,728,275),(738,76,856,275),(866,92,954,275),(964,22,1034,275),(1040,106,1164,275),(1160,115,1280,275),(1262,56,1390,275),(1364,40,1500,275),(1474,110,1586,275),(1572,100,1680,275),(1670,105,1802,275),(1784,38,1914,275),(1912,96,2040,275),(2024,72,2156,275)]
rng=np.random.RandomState(3)
for i in [int(a) for a in sys.argv[2:]]:
    c=Cut(boxes[i]); sc=int(sys.argv[1])
    bar,lab=c.cells([]); n=lab.max()+1
    col=(rng.rand(n,3)*150+90).astype(np.uint8); img=col[lab]; img[lab==0]=(255,255,255); img[c.ink]=(0,0,0)
    im=Image.fromarray(img).resize((c.W*sc,c.H*sc),Image.NEAREST); d=ImageDraw.Draw(im)
    for x in range((c.X0//10+1)*10,c.X1,10):
        d.line(((x-c.X0)*sc,0,(x-c.X0)*sc,c.H*sc),fill=(255,60,60) if x%50==0 else (255,190,190)); d.text(((x-c.X0)*sc+1,1),str(x%1000),fill=(200,0,0))
    for y in range((c.Y0//10+1)*10,c.Y1,10):
        d.line((0,(y-c.Y0)*sc,c.W*sc,(y-c.Y0)*sc),fill=(255,60,60) if y%50==0 else (255,190,190)); d.text((1,(y-c.Y0)*sc+1),str(y),fill=(200,0,0))
    im.save('/tmp/map/agent_birds/_work/cm%02d.png'%i)
