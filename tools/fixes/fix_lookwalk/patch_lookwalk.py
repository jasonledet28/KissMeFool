# Owner (21 Dec 2026): "after you talk to a character, arrow controls are all messed up, up takes you left, down takes you right".
# The arrows walk along the shoes' heading (P.yaw), but the view can be turned away from it (lookYaw): after a talk the view was left on
# the person, and a drag turns it too. Now: closing a talk turns the shoes to where the view is, and starting to walk does the same.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
if 'fix_lookwalk' in s: open(dst,'w').write(s); sys.exit()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:60]); s=s.replace(a,b)
rep("  lookYaw=TALK_CAM.yaw-P.yaw;              // TALK: the view stays where the talk left it\n",
    "  P.yaw=TALK_CAM.yaw;lookYaw=0;             // TALK: the view stays where the talk left it, and the shoes turn to it (fix_lookwalk)\n")
rep("  if(globalThis.INTRO&&INTRO.holdStep(dt))return;   /* INTRO: hanging from the wire */\n",
    "  if(globalThis.INTRO&&INTRO.holdStep(dt))return;   /* INTRO: hanging from the wire */\n  if((inp.F||inp.B)&&Math.abs(lookYaw)>0.001){P.yaw+=lookYaw;lookYaw=0}   /* fix_lookwalk: walking goes where the view looks */\n")
open(dst,'w').write(s)
