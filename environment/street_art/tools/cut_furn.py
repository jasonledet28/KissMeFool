import numpy as np, sys, json, os
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cutlib import *
SRC='/mnt/user-data/uploads/4627199a-image.png'
im=np.asarray(Image.open(SRC).convert('RGB')).astype(int)
TOP=(463,469); BOT=(813,819)
ITEMS=[  # name, x0, x1, y0, row, foot
 ('lampA',29,245,60,TOP,'span'),('lampB',276,421,50,TOP,'span'),('lampC',456,655,55,TOP,'span'),
 ('subway',1135,1461,170,TOP,'cols'),('rack',1514,1613,310,TOP,'cols'),('bike',1658,1935,290,TOP,'cols'),
 ('meter',1954,2032,190,TOP,'span'),('kiosk',2086,2189,160,TOP,'span'),
 ('trash',28,176,600,BOT,'span'),('recycle',207,348,620,BOT,'span'),('wheeled',387,504,625,BOT,'cols'),('wheeledB',507,620,625,BOT,'cols'),
 ('wire',652,772,660,BOT,'span'),('mailUS',811,958,590,BOT,'cols'),('mailArch',1003,1130,585,BOT,'cols'),('hydrant',1182,1314,615,BOT,'span'),
 ('news',1364,1488,575,BOT,'span'),('free',1534,1655,600,BOT,'span'),('crown',1707,1858,625,BOT,'span'),('cone',1904,2021,655,BOT,'span'),
 ('barr',2063,2250,640,BOT,'cols'),('vent',2290,2469,495,BOT,'span'),
]
def cut_all():
    out={}
    for name,x0,x1,y0,row,foot in ITEMS:
        rgba,ink,inside=cut(im,(x0-3,x1+3,y0,row[0]-1),base=row,foot=foot)
        lab,regs=regions(inside)
        out[name]=(rgba,ink,inside,lab,regs)
    return out
if __name__=='__main__':
    C=cut_all()
    debug_sheet([(n,C[n][0],C[n][4]) for n in C], sys.argv[1])
    for n in C: print(n,C[n][0].shape[1],C[n][0].shape[0],len(C[n][4]))
