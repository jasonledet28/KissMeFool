# Owner: "40% of time bird should be alone, 20% of time bird should be with 1 or 2 other birds, 5% of time bird should be with
# 5-10 other birds." The other 35% was not given: ASSUMED with 3 or 4 other birds (the sizes in between).
# Every so often the birds regroup. Group sizes are drawn so that, over time, each bird spends those shares of its time in each kind of
# group (a group of 8 holds 8 birds' time, so big groups are started less often than their share). A group meets at the spot where one
# of its birds stands: the others walk there, or fly when it is far. In a group a bird pecks and wanders within a small ring of the spot;
# a bird on its own keeps its distance from the others. Birds with a home of their own (Tuft, Hoot) keep to it and are left out, and a bird
# busy with its behaviour joins its group when it is done. Scatter and dodge flights still happen; afterwards a bird finds its group again.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
js=r'''
// ---- BIRD GROUPS (owner's shares of time: alone 40%, with 1-2 others 20%, with 5-10 others 5%; ASSUMED with 3-4 others the other 35%) ----
const FLOCK={
  share:[[1,1,0.40],[2,3,0.20],[4,5,0.35],[6,11,0.05]],   // [smallest, largest group (the bird included), share of a bird's time]
  every:[30,50],     // seconds between regroups
  ring:[0.6,0.12],   // a group's birds wander within ring[0]+ring[1]*size units of its spot (tight, so they read as a group)
  apart:3,           // a bird on its own keeps at least this far from other birds
  spread:9,          // groups' spots (a lone bird's too) are at least this far apart
  leash:3,           // a bird on its own wanders this far from its spot
  flyFrom:7,         // farther than this from its spot, a bird flies there (5 units a second) instead of walking
  t:0, groups:[]
};
function flockRegroup(){
  const F=FLOCK, free=pigeons.filter(b=>!(b.bh&&b.bh.home&&b.bh.id!=='flora'));   // Tuft and Hoot keep to their homes
  for(const b of pigeons)b.grp=null;
  // start probabilities: a share of time divided by the average size of that kind of group
  const w=F.share.map(([a,c,f])=>f/((a+c)/2)), W=w.reduce((x,y)=>x+y,0);
  const left=free.slice();
  for(let i=left.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[left[i],left[j]]=[left[j],left[i]]}
  F.groups=[];
  while(left.length){
    let r=rnd()*W,k=0;while(k<w.length-1&&r>w[k]){r-=w[k];k++}
    const [a,c]=F.share[k];let n=a+Math.floor(rnd()*(c-a+1));n=Math.min(n,left.length);
    const lead=left.shift();
    left.sort((p,q)=>Math.hypot(p.x-lead.x,p.z-lead.z)-Math.hypot(q.x-lead.x,q.z-lead.z));   // the nearest birds join, so few fly far
    const mem=[lead,...left.splice(0,n-1)];
    // its spot: near where the first bird stands, but well apart from the other groups' spots, so groups don't run together
    const g={x:lead.x,z:lead.z,mem};let ok=false;
    for(let k=0;k<40&&!ok;k++){
      const r=k<30?4+rnd()*18:0, an=rnd()*TAU, q=k<30?{x:lead.x+Math.sin(an)*r,z:lead.z+Math.cos(an)*r}:spawnWalkable();
      if(walkable(q.x,q.z)&&F.groups.every(o=>Math.hypot(o.x-q.x,o.z-q.z)>=F.spread)){g.x=q.x;g.z=q.z;ok=true}
    }
    if(!ok&&!walkable(g.x,g.z)){const q=spawnWalkable();g.x=q.x;g.z=q.z}
    for(const b of mem){b.grp=g;b.grpFly=false}
    F.groups.push(g);
  }
}
function flockUpdate(dt){
  const F=FLOCK;
  F.t-=dt;
  if(F.t<=0){flockRegroup();F.t=F.every[0]+rnd()*(F.every[1]-F.every[0])}
}
// steering for an idle bird on the ground: called from updatePigeon after its own wander turn
function flockSteer(b){
  const g=b.grp;if(!g||b.flee>0)return;
  if(b.bh&&b.bh.on)return;
  const dx=g.x-b.x, dz=g.z-b.z, d=Math.hypot(dx,dz);
  if(g.mem.length===1){                                  // on its own: step away from any bird that comes close
    let ax=0,az=0;
    for(const o of pigeons){if(o===b)continue;const ox=b.x-o.x,oz=b.z-o.z,od=Math.hypot(ox,oz);if(od<FLOCK.apart&&od>1e-3){ax+=ox/od;az+=oz/od}}
    if(ax||az){b.dir=Math.atan2(ax,az);b.t=Math.max(b.t,0.6)}
    else if(d>FLOCK.flyFrom){b.dir=Math.atan2(dx,dz);b.flee=Math.min(d/5,6)}   // far from its own spot: flies there
    else if(d>FLOCK.leash){b.dir=Math.atan2(dx,dz)+(rnd()-0.5)*0.6;b.t=Math.max(b.t,0.5)}
    return;
  }
  const R=FLOCK.ring[0]+FLOCK.ring[1]*g.mem.length;
  if(d>FLOCK.flyFrom){b.dir=Math.atan2(dx,dz);b.flee=Math.min(d/5,6);b.grpFly=true;return}   // far: fly to the group
  if(d>R){b.dir=Math.atan2(dx,dz)+(rnd()-0.5)*0.5;b.t=Math.max(b.t,0.5)}                  // walk back into the group's ring
}
'''
a='function updatePigeon(b,dt){'
assert s.count(a)==1; s=s.replace(a,js+a)
b='  if(b.t<=0){b.dir+=(rnd()-0.5)*2.5;b.t=1+rnd()*2.5}\n  const nx=b.x+Math.sin(b.dir)*speed*dt'
assert s.count(b)==1
s=s.replace(b,'  if(b.t<=0){b.dir+=(rnd()-0.5)*2.5;b.t=1+rnd()*2.5}\n  flockSteer(b);   // BIRD GROUPS\n  const nx=b.x+Math.sin(b.dir)*speed*dt')
c='  for(const b of pigeons)updatePigeon(b,dt);\n  birdEmotesUpdate(dt);'
assert s.count(c)==1
s=s.replace(c,'  flockUpdate(dt);   // BIRD GROUPS\n'+c)
open(dst,'w').write(s); print('bird groups in:',dst)
