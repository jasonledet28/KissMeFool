import sys,glob,math
from PIL import Image,ImageDraw
pre=sys.argv[1]; fs=sorted(glob.glob('shots/%s_*.png'%pre))
def sheet(fs,out,cols=3,w=640):
    ims=[Image.open(f).convert('RGB') for f in fs]; h=int(w*ims[0].height/ims[0].width)
    S=Image.new('RGB',(cols*w,math.ceil(len(ims)/cols)*h),'white')
    for i,im in enumerate(ims):
        im=im.resize((w,h)); d=ImageDraw.Draw(im); d.rectangle([0,0,260,14],fill='white'); d.text((3,1),fs[i][6:],fill='red')
        S.paste(im,((i%cols)*w,(i//cols)*h))
    S.save(out)
for k in range(0,len(fs),9): sheet(fs[k:k+9],'shots/sheet_%s_%d.png'%(pre,k//9))
print(len(fs))
