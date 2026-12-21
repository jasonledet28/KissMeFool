import os, numpy as np
from PIL import Image, ImageDraw, ImageFont
BASE='/tmp/map/rigtool/parts'
chars=[]
for grp in ['parts_townspeople_mice/people','parts_19']:
    for n in sorted(os.listdir(f'{BASE}/{grp}')):
        d=f'{BASE}/{grp}/{n}'
        if not os.path.isdir(d) or n in('_work','tools'):continue
        for c in ['original_front.png','pose.png']:
            if os.path.exists(f'{d}/{c}'):chars.append((n,f'{d}/{c}'));break
shoe=Image.open('/home/claude/cloud3d/shoe_ref.png').convert('RGB')
def font(sz,bold=False):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf','/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf']:
        if os.path.exists(f):return ImageFont.truetype(f,sz)
    return ImageFont.load_default()
PAPER=(250,248,242);INK=(31,20,12);GUIDE=(196,178,150);SOFT=(120,104,88)
W,Hh=3600,2700
for name,path in chars:
    src=Image.open(path).convert('RGBA')
    a=np.array(src);al=a[...,3]>40
    # some sheets have an opaque background: key out near-background colour
    if al.mean()>0.9:
        bgc=a[2,2,:3].astype(int);diff=np.abs(a[...,:3].astype(int)-bgc).sum(-1);al=diff>40
    ys,xs=np.where(al);src=src.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1));al=al[ys.min():ys.max()+1,xs.min():xs.max()+1]
    sh=Image.new('RGB',(W,Hh),PAPER);d=ImageDraw.Draw(sh)
    title=name.replace('_',' ').title()
    d.text((96,64),title,font=font(72,True),fill=INK)
    d.text((96,160),'Turnaround: draw each view at the same height, on the ground line. Bold outline that swells and thins, flat colour, inner lines only where shapes fold.',font=font(30),fill=SOFT)
    # five view panels
    top,bot=280,1880; ground=bot-120; hgt=1300; head=ground-hgt
    pw=(W-96*2-32*4)//5
    labels=['Front','3/4 front','Side','3/4 back','Back']
    for i,l in enumerate(labels):
        x0=96+i*(pw+32); d.rounded_rectangle((x0,top,x0+pw,bot),radius=24,outline=INK,width=4)
        d.text((x0+24,top+20),l,font=font(36,True),fill=INK)
    # guide lines across all panels: ground, top of head, and the character's own landmarks (from the current drawing)
    rows=al.mean(1); h0=al.shape[0]
    def frac_line(f,lab):
        y=int(ground-hgt*(1-f))
        for i in range(5):
            x0=96+i*(pw+32)
            for x in range(x0+8,x0+pw-8,24):d.line((x,y,x+12,y),fill=GUIDE,width=3)
        d.text((W-96-260,y-34),lab,font=font(24),fill=GUIDE)
    frac_line(0.0,'top of head'); frac_line(1.0,'ground')
    for f in (0.25,0.5,0.75):
        y=int(ground-hgt*(1-f))
        for i in range(5):
            x0=96+i*(pw+32)
            for x in range(x0+8,x0+pw-8,36):d.line((x,y,x+6,y),fill=(222,210,190),width=2)
    # the current drawing, faint, in the front panel, as a starting point
    sc=hgt/src.height; im=src.resize((max(1,int(src.width*sc)),hgt),Image.LANCZOS)
    alpha=np.array(im)[...,3].astype(float)
    if np.array(src)[...,3].mean()>230:   # opaque sheet: use the keyed mask
        m=Image.fromarray((al*255).astype('uint8')).resize(im.size,Image.LANCZOS);alpha=np.array(m).astype(float)
    ghost=Image.new('RGBA',im.size,(0,0,0,0));g=np.array(im.convert('RGB')).astype(float);
    gl=(g*0.22+np.array(PAPER)*0.78).astype('uint8');ga=np.dstack([gl,(alpha*0.9).astype('uint8')])
    ghost=Image.fromarray(ga,'RGBA');x0=96+(pw-im.width)//2
    sh.paste(ghost,(x0,head),ghost)
    d.text((96+24,bot-60),'your current drawing, faint',font=font(22),fill=SOFT)
    # parts row (for the rig: one drawing per part; left/right pairs are one drawing flipped)
    py0,py1=1960,2520
    parts=['Head (front)','Head (side)','Torso','Upper arm','Forearm + hand open','Hand relaxed','Leg','Shoe (side)']
    d.text((96,py0-8),'Parts for the rig, each drawn on its own',font=font(36,True),fill=INK)
    bw=(W-96*2-24*7)//8
    for i,pn in enumerate(parts):
        x0=96+i*(bw+24);d.rounded_rectangle((x0,py0+56,x0+bw,py1),radius=20,outline=INK,width=3);d.text((x0+16,py0+72),pn,font=font(24),fill=SOFT)
    # shoe reference + rules
    s2=shoe.copy();s2.thumbnail((200,200));sh.paste(s2,(W-96-s2.width,40))
    d.text((W-96-s2.width-430,70),'Detail and line reference:',font=font(26,True),fill=INK)
    d.text((W-96-s2.width-430,110),'the player shoes',font=font(26),fill=SOFT)
    d.text((96,2580),'Outline about 1/60 of the figure height, inner lines about half that. Flat warm colours. One or two signature details. Keep forms simple enough to read when small.',font=font(28),fill=SOFT)
    sh.save(f'/home/claude/char_sheets/{name}_turnaround.png',optimize=False)
print(len(chars))
