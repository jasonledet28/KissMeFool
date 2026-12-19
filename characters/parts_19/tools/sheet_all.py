import subprocess
from PIL import Image, ImageDraw
names=['curly_girl','striped_kid','hoodie_kid','man_with_hat','princess','cat','dog','star_head','girl_with_flower','bear','alien','cowboy','mushroom','robot','duck','astronaut','skeleton','ghost']
ims=[]
for n in names:
    subprocess.run(['python3','tools/pose_any.py',n,'3'],check=True,capture_output=True); ims.append(Image.open('%s/pose.png'%n).copy())
    subprocess.run(['python3','tools/pose_any.py',n,'6'],check=True,capture_output=True)
cw=max(i.width for i in ims)+24; ch=max(i.height for i in ims)+40
o=Image.new('RGB',(cw*9,ch*2),(214,226,200)); d=ImageDraw.Draw(o)
for k,(n,im) in enumerate(zip(names,ims)):
    x=(k%9)*cw; y=(k//9)*ch; o.paste(im,(x+(cw-im.width)//2,y+ch-im.height-8)); d.text((x+8,y+6),n.replace('_',' '),fill=(60,60,60))
o.save('all_poses.png'); o.save('/home/claude/All characters assembled.png')
