# Owner (20 Dec, 23:37): "after you talk to someone, if you walk away while the bubble is up, the walk controls get all messed up"
# While a talk is open the camera turns to the person and holds there, so walking away left "forward" pointing one way and the view
# another. Now walking (forward or back) or moving out of talking range closes the talk, and the shoes turn to where the camera looks,
# so forward is straight ahead again.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
a="function updateTalkUI(){\n"
assert s.count(a)==1
s=s.replace(a,a+"""  if(talk!==null){const tt=talkers.find(q=>q.key===talk);let far=false;   /* TALK WALK: walking away ends the talk */
    if(tt){tt.obj.getWorldPosition(_tp);far=Math.hypot(_tp.x-P.x,_tp.z-P.z)>TALK_R+1}
    if(far||inp.F||inp.B){const y=TALK_CAM.yaw;closeTalk();P.yaw=y;lookYaw=0}}
""")
open(dst,'w').write(s);print('talk closes on walking away:',dst)
