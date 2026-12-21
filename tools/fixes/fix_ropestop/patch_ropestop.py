# Owner (20 Dec): "the rope should stop when it hits you" — on a miss the rope freezes where it caught the shoes (just short of the bottom
# of its turn, low against them) and the holders' arms stop, for the whole game-over moment; only then does it settle to rest.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
rep("  else{const d=((1-ROPE.ph)%1);ROPE.ph=d<0.02||ROPE.ph<0.02?0:(ROPE.ph+Math.min(d,dt/ROPE.turn))%1}",
    "  else if(ROPE.mode==='over'&&ROPE.hitPh!==undefined)ROPE.ph=ROPE.hitPh;   // ROPE STOP: held where it caught the shoes\n"
    "  else{const d=((1-ROPE.ph)%1);ROPE.ph=d<0.02||ROPE.ph<0.02?0:(ROPE.ph+Math.min(d,dt/ROPE.turn))%1}")
rep("      else{ROPE.mode='over';ROPE.overT=3;ROPE.hit=ROPE.count}",
    "      else{ROPE.mode='over';ROPE.overT=3;ROPE.hit=ROPE.count;ROPE.hitPh=0.965;ROPE.ph=0.965}")
# Owner (20 Dec): "speed up the jump rope 2 percent every 5 then max out at 50% faster" — every 5 jumps in a row the turn is 2% faster,
# up to 1.5 times the starting speed; a new game starts at the normal speed again.
rep("  if(ROPE.mode==='play')ROPE.ph=(ROPE.ph+dt/ROPE.turn)%1;",
    "  if(ROPE.mode==='play'){const sp=Math.min(1.5,1+0.02*Math.floor((ROPE.count||0)/5));ROPE.speed=sp;ROPE.ph=(ROPE.ph+dt*sp/ROPE.turn)%1}   // ROPE SPEED")
open(dst,'w').write(s);print('rope stop in:',dst)
