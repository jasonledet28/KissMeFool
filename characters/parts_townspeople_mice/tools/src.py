import pickle
C='/mnt/user-data/uploads/a944e945-image.png'; A='/mnt/user-data/uploads/8326f704-image.png'; GUIDE='/mnt/user-data/uploads/2f27a6c3-image.png'
V=pickle.load(open('/tmp/map/agent_chars/chars/data/views_C.pkl','rb'))
PEOPLE={20:('flower_cloud_girl',2),21:('robot_tv',3),22:('cap_boy',8),23:('flower_face',9),24:('one_eye',11),25:('cloud_cry',12),26:('fish_head',13),27:('broccoli_head',14),28:('monster_horns',15),29:('planet_head',16),30:('house_head',17),31:('hand_head',18),32:('dinosaur',19)}
def cbox(n,m=6):
    x0,x1,y0,y1=V[(n-1)*3]['box']; return (x0-m,y0-m,x1+m,y1+m)
