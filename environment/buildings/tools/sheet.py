import sys,glob,os
from PIL import Image, ImageDraw
def pairs(prefix,out,cols=2,tw=640):
    names=sorted(os.path.basename(f) for f in glob.glob(f'shots/after/{prefix}*.png'))
    th=int(tw*700/1100)
    rows=[names[i:i+cols] for i in range(0,len(names),cols)]
    S=Image.new('RGB',(cols*(2*tw+12)+4,len(rows)*(th+22)+4),'white'); d=ImageDraw.Draw(S)
    for r,row in enumerate(rows):
        for c,n in enumerate(row):
            x=4+c*(2*tw+12); y=4+r*(th+22)
            for k,w in enumerate(['before','after']):
                p=f'shots/{w}/{n}'
                if os.path.exists(p): S.paste(Image.open(p).convert('RGB').resize((tw,th),Image.LANCZOS),(x+k*(tw+2),y+18))
            d.text((x,y+3),n[:-4]+'   (left: before m32, right: after)',fill='black')
    S.save(out,quality=88); print(out,S.size)
if __name__=='__main__':
    pairs('v','shots/before_after_streets.jpg'); pairs('smear','shots/before_after_smear.jpg')
    # viewing pieces
    for prefix,nm in (('v','st'),('smear','sm')):
        names=sorted(os.path.basename(f) for f in glob.glob(f'shots/after/{prefix}*.png'))
        for i in range(0,len(names),3):
            S=Image.new('RGB',(1648,3*524),'white')
            for j,n in enumerate(names[i:i+3]):
                for k,w in enumerate(['before','after']):
                    S.paste(Image.open(f'shots/{w}/{n}').convert('RGB').resize((820,522),Image.LANCZOS),(k*826,j*524))
            S.save(f'work/view_{nm}_{i//3}.jpg',quality=85)
