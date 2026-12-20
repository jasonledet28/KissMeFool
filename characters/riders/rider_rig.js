/*RIDER_RIGS*/
// ---- RIDERS (agent_riders): the bike, skateboard and scooter riders show their paper rigs (RIGS_RIDERS) in riding poses. ----
// No art is drawn or stretched here: every part is the owner's cut part, moved and turned only. A one-piece leg or arm that has to get
// shorter slides its top end up behind the torso (as the march walk does), never past the hem; a leg with a knee bends at the knee.
// Each rider is still one mesh and one draw call. Until the parts atlas has loaded, and for a rider with no usable rig, the old flat
// drawing shows as before. Vehicle points (saddle, pedal axle, grips, deck) are measured on the owner's vehicle drawings: RIDE_GEOM,
// in pixels of each drawing. RIDE_TUNE holds every time, angle and size.
const RIDE_TUNE={
  crank:0.06,         // radius of the circle the feet pedal, metres (the drawn crank is 0.17 m: these riders' legs are too short for it)
  gear:2.6,           // wheel turns for one turn of the pedals
  seatFwd:0.3,seatFwdMax:1.2,maxSink:0.3,fwdCost:0.7,   // sinking below the saddle's underside, metres, at most
        // where on the saddle the hips sit: 0 = middle, 1 = nose
  leanMin:-8,leanMax:42,   // bike: forward lean of the body, degrees (solved so the hands reach the grips)
  headUp:0.75,        // how much of the lean the head gives back (head up)
  pedalBob:1.0,       // body bob, rig px, twice a pedal turn
  footTilt:9,         // degrees the foot rocks on the pedal
  stopV:0.35,         // a bike slower than this (units/s) puts a foot down
  stopRate:3.2,       // 1/seconds for foot down and back up
  stopLean:[-8,24],   // foot down: the lean range while standing over the bike; the hips come forward only as far as the arms need
  armSlide:0.3,armSlideFront:0.6,      // a one-piece arm may hide at most this share of its length behind the torso
  skCrouch:0.05,      // skateboard: crouch as a share of the leg
  skSway:[2.2,2.4],   // balance sway: degrees, rig px
  skArm:[26,8],       // arms out: degrees, and how much they wave
  skPush:[2.6,4.6],   // seconds between pushes (random in this range)
  skPushT:1.0,        // seconds one push takes
  skSweep:0.11,       // units the pushing foot sweeps back along the ground
  skLean:5,           // degrees of lean into a push
  scCrouch:0.04,      // scooter: crouch as a share of the leg
  scLean:[-8,20],     // scooter: body lean range, degrees
  scKick:[1.4,2.6],   // seconds between kicks
  scKickT:0.8,        // seconds one kick takes
  scSweep:0.2,        // units the kicking foot sweeps back
  maxShift:0.6,       // foot on the ground: the hips may move this share of a leg toward that foot
  backBob:0.012       // riding away (the flat back drawing): bob, units
};
// pixels on each drawing. side: the front of the vehicle is at the left edge. seat [x0,x1,yTop,yBottom]; bb = pedal axle; pedal = top of the
// drawn pedal (where a resting foot goes); grips [front, rear]; wheelR in px. front/back: grips [left,right], pedals [left,right] (x,y).
const RIDE_GEOM={
  "kids bike":{seat:[143,193,36,55],bb:[135,123],pedal:null,grips:[[68,17],[98,18]],wheelR:46,front:{grips:[[14,12],[100,12]],pedals:[[38,127],[80,127]]}},
  "step-through bike":{seat:[156,207,37,53],bb:[147,125],pedal:[145,149],grips:[[100,12],[125,12]],wheelR:50,front:{grips:[[12,12],[95,12]],pedals:[[32,128],[74,128]]}},
  "road bike":{seat:[160,215,17,32],bb:[147,120],pedal:[146,144],grips:[[60,10],[88,11]],wheelR:50,front:{grips:[[12,12],[92,12]],pedals:[[29,114],[70,114]]}},
  "scooter":{deck:150,feet:[104,136],grips:[[36,11],[70,11]],front:{grips:[[12,8],[86,8]]}},
  "scooter with flag":{deck:150,feet:[98,130],grips:[[50,11],[88,11]],front:{grips:[[10,8],[84,8]]}},
  "scooter with basket":{deck:150,feet:[108,140],grips:[[46,11],[88,11]],front:{grips:[[12,8],[86,8]]}},
  "skateboard":{deck:15,feet:[72,154],front:{deck:14}},
  "skateboard with lightning":{deck:38,feet:[76,158],front:{deck:14}},
  "skateboard with checks":{deck:40,feet:[78,160],front:{deck:14}}
};
// a character whose front drawing is a profile looking to screen left: its paper doll is mirrored so it looks where it rides
const RIDER_FACES={12:-1};
const RIDER_D2R=Math.PI/180;
const rideClamp=(v,a,b)=>v<a?a:v>b?b:v, rideSmooth=t=>{t=rideClamp(t,0,1);return t*t*(3-2*t)};
// a point of a vehicle drawing in units on its plane: x from the plane's middle (the drawing's own x), y up from the ground
function rideVPt(d,view,x,y){const v=d[view==='rear'?'back':view], w=view==='side'?d.len:d.wid, h=view==='side'?d.hs:view==='front'?d.hf:d.hb;
  return [(x/v.w-0.5)*w/1.4,(1-y/v.h)*h/1.4]}
// give a rider its rig. Returns nothing; the rider mesh keeps its flat drawing until the atlas has loaded (riderReady)
function riderAttach(g,ch,d){
  const R=RIGS_RIDERS[ch], G=RIDE_GEOM[d.name];
  if(!R||!G||typeof PaperRig==='undefined')return;
  const J=R.rig, ro=J.roles||{}, need=['body','legL','legR','footL','footR','armL','armR','handL','handR'];
  if(need.some(k=>!ro[k]||!J.parts[ro[k]])||J.parts[ro.body].parent)return;   // no usable rig: the flat drawing stays
  const T=rigTexture(R.atlas), H=R.height||rigSpriteHeight(ch,0), P=J.height/H;
  const pr=new PaperRig(J,T.tex,P,RIG_Z_STEP), mat=pr.mesh.material; mat.alphaTest=0.05; mat.depthWrite=true;
  const geo=pr.mesh.geometry, hw=Math.max(-J.bounds[0],J.bounds[2])/P*1.8+0.3, top=(J.ground_y-J.bounds[1])/P+0.4;
  geo.boundingBox=new THREE.Box3(new THREE.Vector3(-hw,-0.3,-0.01),new THREE.Vector3(hw,top,0.05));
  geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,top/2,0),Math.hypot(hw,top/2+0.3));
  const piv=n=>pr.point(n,J.parts[n].pivot[0],J.parts[n].pivot[1]), ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]), len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
  const limb=(a,b,e,tip)=>{
    const p0=piv(a), pe=piv(e), pk=b&&J.parts[b]?piv(b):null;
    const m={a,b:pk?b:null,e,p0,pe,tip,te:[tip[0]-pe[0],tip[1]-pe[1]],L:len(p0,pe),a0:ang(p0,pe),LF:len(p0,tip),a0F:ang(p0,tip)};
    if(pk){m.l1=len(p0,pk);m.a1=ang(p0,pk);m.l2=len(pk,pe);m.a2=ang(pk,pe);m.l2F=len(pk,tip);m.a2F=ang(pk,tip)}
    return m};
  const foot=n=>{const u=J.parts[n].uv;return pr.point(n,u[2]/2,u[3])}, mid=n=>{const u=J.parts[n].uv;return pr.point(n,u[2]/2,u[3]/2)};
  const legs=[limb(ro.legL,ro.shinL,ro.footL,foot(ro.footL)),limb(ro.legR,ro.shinR,ro.footR,foot(ro.footR))];
  const arms=[limb(ro.armL,ro.foreL,ro.handL,mid(ro.handL)),limb(ro.armR,ro.foreR,ro.handR,mid(ro.handR))];
  legs.sort((p,q)=>p.p0[0]-q.p0[0]); arms.sort((p,q)=>p.p0[0]-q.p0[0]);          // [0] is the one on the left of the drawing
  // the hem: the lowest edge of the torso and of what rides it (skirt, pelvis, belt). A leg never slides its foot up behind it.
  const limbParts=new Set(); for(const k in ro)if(k!=='body')limbParts.add(ro[k]);
  const under=n=>{for(let p=n;p;p=J.parts[p].parent)if(limbParts.has(p))return true;return false};
  let hem=-1e9;
  for(const n of pr.order){const q=J.parts[n];if(q.k!==undefined||under(n))continue;hem=Math.max(hem,pr.point(n,0,q.uv[3])[1],pr.point(n,q.uv[2],q.uv[3])[1])}
  for(const l of legs){const top=Math.min(pr.point(l.e,0,0)[1],pr.point(l.e,J.parts[l.e].uv[2],0)[1]);l.slideMax=Math.max(0,top-hem-2)}
  for(const a of arms)a.slideMax=RIDE_TUNE.armSlide*a.LF;
  const hipMid=[(legs[0].p0[0]+legs[1].p0[0])/2,(legs[0].p0[1]+legs[1].p0[1])/2];
  const S={ch,d,G,J,pr,P,H,T,legs,arms,hipMid,hipHalf:(legs[1].p0[0]-legs[0].p0[0])/2,gy:J.ground_y,
    stand:J.ground_y-hipMid[1],                                   // hip joint above the sole line, standing, rig px
    soleDrop:legs[0].tip[1]-legs[0].pe[1],                        // sole below the ankle
    reach:legs[0].b?(legs[0].l1+legs[0].l2)*0.985:legs[0].L,       // hip to ankle, leg straight
    fam:d.fam,fw:RIDER_FACES[ch]||1,t:ch*1.37,ph:ch*0.9,w:0,down:0,next:1+((ch*7)%10)/5,act:-1,side:0,lean:0,kick:0,dbg:null,on:false,
    base:pr.order.filter(n=>J.parts[n].k===undefined)};
  let s=(ch*2654435761)>>>0||1; S.rnd=()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x6d2b79f5>>>0)/4294967296);
  if(J.kit&&typeof RigKit!=='undefined')S.kit=new RigKit(J,pr,ch+1);
  // ---- where this rider sits or stands on this vehicle (rig px above the ground) ----
  const up=(view,x,y)=>rideVPt(d,view,x,y)[1]*P, ax=(view,x)=>rideVPt(d,view,x,0)[0]*P;
  if(d.fam==='bike'){
    const r=Math.min(RIDE_TUNE.crank/1.4*P,legs[0].b?1e9:Math.max(3,legs[0].slideMax/2-2)), fw=S.fw;   // a one-piece leg can hide only so much of itself behind the hem, so its pedal circle is no wider than that
    const X=x=>-fw*ax('side',x);                                              // forward is fw*x in the pose
    const bx=X(G.bb[0]), bbH=up('side',0,G.bb[1]), top=up('side',0,G.seat[2]), bot=up('side',0,G.seat[3]);
    S.grips=G.grips.map(q=>[X(q[0]),up('side',0,q[1])]).sort((p,q)=>p[0]-q[0]);
    // the hips sit on the saddle when the legs are long enough to follow the pedals from there. Shorter legs sit further forward and lower:
    // the rearmost, then highest, seat from which both legs still reach the bottom of the pedal circle (with the lean the arms ask for there)
    const gr0=S.grips.map(q=>[q[0],-q[1]]), sm=(G.seat[0]+G.seat[1])/2, sh=(G.seat[1]-G.seat[0])/2;
    const missAt=(sx,h)=>{const B=rideBody(S,sx,-h,rideLean(S,sx,-h,gr0,RIDE_TUNE.leanMin,RIDE_TUNE.leanMax,fw)), c=Math.cos(B.r), s=Math.sin(B.r);
      let w=-1e9;
      for(const m of legs){const cd=Math.hypot(bx-(B.x+c*m.p0[0]-s*m.p0[1]),-(bbH+S.soleDrop)-(B.y+s*m.p0[0]+c*m.p0[1]));
        w=Math.max(w,cd+r+1.5-S.reach,(m.b?Math.abs(m.l1-m.l2)+1:m.L-m.slideMax)+1.5-(cd-r))}
      arms.forEach((m,i)=>{const d=Math.hypot(gr0[i][0]-(B.x+c*m.p0[0]-s*m.p0[1]),gr0[i][1]-(B.y+s*m.p0[0]+c*m.p0[1])), LA=m.b?m.l1+m.l2F:m.LF;
        w=Math.max(w,d-LA,m.b?-1e9:LA-m.slideMax-d)});
      return w};
    let best=null; const pxm=P/1.4;                                                 // rig px in a metre
    for(let f=RIDE_TUNE.seatFwd;f<=RIDE_TUNE.seatFwdMax+1e-6;f+=0.1)
      for(let sink=0;sink<=RIDE_TUNE.maxSink*pxm+top-bot;sink+=2){const sx=X(sm-f*sh), m=Math.max(0,missAt(sx,top-sink));
        const cost=m*20+sink+RIDE_TUNE.fwdCost*(f-RIDE_TUNE.seatFwd)*sh/d.side.w*d.len/1.4*P;      // any miss costs most; then sitting low; then sitting forward
        if(!best||cost<best.cost)best={m,sx,h:top-sink,cost}}
    const sx=best.sx, hipH=best.h;
    S.seat={x:sx,h:hipH,top,bot,x0:Math.min(X(G.seat[0]),X(G.seat[1])),x1:Math.max(X(G.seat[0]),X(G.seat[1])),sink:top-hipH,short:Math.max(0,best.m)};
    // foot down: the rider stands over the bike. The hips come forward from the seat only as far as the arms need to keep the grips
    {const hy=-Math.min(hipH,S.stand), gx=(S.grips[0][0]+S.grips[1][0])/2; let bs=null;
      for(let k=0;k<=40;k++){const x=sx+(gx-sx)*k/40, B=rideBody(S,x,hy,rideLean(S,x,hy,gr0,RIDE_TUNE.stopLean[0],RIDE_TUNE.stopLean[1],fw)), c=Math.cos(B.r), s=Math.sin(B.r);
        let w=0; arms.forEach((m,i)=>{const d=Math.hypot(gr0[i][0]-(B.x+c*m.p0[0]-s*m.p0[1]),gr0[i][1]-(B.y+s*m.p0[0]+c*m.p0[1])), LA=m.b?m.l1+m.l2F:m.LF;w=Math.max(w,d-LA,m.b?0:LA-m.slideMax-d)});
        if(!bs||w<bs.w-0.5)bs={w,x}; if(w<=0)break}
      S.stopX=bs.x}
    S.bb={x:bx,h:bbH,r,rF:Math.min(r,Math.max(3,legs[0].slideMax/2-3))};
    // foot down: the other foot stays on the pedal only if its leg can fold that far; otherwise both feet stand on the ground
    {const ph=G.pedal?up('side',0,G.pedal[1]):bbH-r;S.pedalOK=[!!legs[0].b||ph<=legs[0].slideMax-3,ph<=legs[0].slideMax-3]} S.pedal=G.pedal?{x:X(G.pedal[0]),h:up('side',0,G.pedal[1])}:{x:bx,h:bbH-r};
    S.fgrips=G.front.grips.map(q=>[ax('front',q[0]),up('front',0,q[1])]); S.fped=G.front.pedals.map(q=>ax('front',q[0]));
    S.y0=(hipH-S.stand)/P; S.turn=1/(G.wheelR/d.side.w*d.len/1.4*RIDE_TUNE.gear);   // pedal radians for one unit ridden
  }else{
    const skate=d.fam==='skate', deckH=up('side',0,G.deck);
    S.deckH=deckH; S.fdeckH=skate?up('front',0,G.front.deck):deckH;
    S.feet=G.feet.map(x=>-S.fw*ax('side',x)).sort((p,q)=>p-q);
    if(skate){const m=(S.feet[0]+S.feet[1])/2, fw2=J.parts[legs[0].e].uv[2]/2, bw=d.wid/1.4*P/2;S.feet=[S.feet[0]-m,S.feet[1]-m];
      S.endFeet=Math.max(2,Math.min(S.hipHalf,bw-fw2*0.6));S.endOut=bw+fw2+3}   // end-on: feet inside the deck's width; the pushing foot lands just outside it      // the skater stands over the middle of the board
    else{S.grips=G.grips.map(q=>[-S.fw*ax('side',q[0]),up('side',0,q[1])]).sort((p,q)=>p[0]-q[0]);S.fgrips=G.front.grips.map(q=>[ax('front',q[0]),up('front',0,q[1])])}
    S.y0=deckH/P;
  }
  g.userData.rider.userData.ride=S;
}
// one limb to a target (rig px, y down). B: the body {x,y,r}. o: {rigid, pick:'x'|'y', tilt, follow, slideMax}. Writes the pose; returns how far the
// tip ends from the target (0 when it reaches).
function rideLimb(S,m,B,tx,ty,o){
  const q=S.pr.pose, c=Math.cos(B.r), s=Math.sin(B.r);
  const hx=B.x+c*m.p0[0]-s*m.p0[1], hy=B.y+s*m.p0[0]+c*m.p0[1];
  let ox=0, oy=0; const tilt=(o.tilt||0)*RIDER_D2R;
  if(!o.follow){const ct=Math.cos(tilt), st=Math.sin(tilt);ox=ct*m.te[0]-st*m.te[1];oy=st*m.te[0]+ct*m.te[1]}
  const ax=tx-ox-hx, ay=ty-oy-hy, dist=Math.hypot(ax,ay)||1e-6, dir=Math.atan2(ay,ax);
  let endRot, miss=0;
  q[m.a].x=q[m.a].y=0;
  if(m.b&&!o.rigid){
    const l1=m.l1, l2=o.follow?m.l2F:m.l2, a2=o.follow?m.a2F:m.a2, dd=rideClamp(dist,Math.abs(l1-l2)+0.5,(l1+l2)*0.999);
    miss=Math.abs(dist-dd);
    const al=Math.acos(rideClamp((l1*l1+dd*dd-l2*l2)/(2*l1*dd),-1,1)), k1=dir+al, k2=dir-al;
    const k=o.pick==='y'?(Math.sin(k1)>Math.sin(k2)?k1:k2):(S.fw*Math.cos(k1)>S.fw*Math.cos(k2)?k1:k2);   // knee forward, elbow down
    const kx=l1*Math.cos(k), ky=l1*Math.sin(k), ex=dd*Math.cos(dir), ey=dd*Math.sin(dir);
    const th=k-m.a1, sh=Math.atan2(ey-ky,ex-kx)-a2;
    q[m.a].r=(th-B.r)/RIDER_D2R; q[m.b].r=(sh-th)/RIDER_D2R; endRot=sh;
  }else{
    const L=o.follow?m.LF:m.L, th=dir-(o.follow?m.a0F:m.a0);
    let slide=L-dist;
    if(slide<0){miss=-slide;slide=0}else if(slide>o.slideMax){miss=slide-o.slideMax;slide=o.slideMax}
    const wx=-Math.cos(dir)*slide, wy=-Math.sin(dir)*slide;
    q[m.a].r=(th-B.r)/RIDER_D2R; q[m.a].x=c*wx+s*wy; q[m.a].y=-s*wx+c*wy;
    if(m.b)q[m.b].r=0;
    endRot=th;
  }
  q[m.e].r=o.follow?0:(tilt-endRot)/RIDER_D2R;
  return miss;
}
// the body so that the middle of the hips is at (hx,hy) with lean r (radians)
function rideBody(S,hx,hy,r){const c=Math.cos(r), s=Math.sin(r);return {x:hx-(c*S.hipMid[0]-s*S.hipMid[1]),y:hy-(s*S.hipMid[0]+c*S.hipMid[1]),r}}
// the lean (radians, within lo..hi degrees) at which the arm that has furthest to go just reaches its grip
function rideLean(S,hx,hy,grips,lo,hi,fw){
  fw=fw||S.fw;
  const f=deg=>{const B=rideBody(S,hx,hy,fw*deg*RIDER_D2R), c=Math.cos(B.r), s=Math.sin(B.r);let w=-1e9;
    S.arms.forEach((m,i)=>{const x=B.x+c*m.p0[0]-s*m.p0[1], y=B.y+s*m.p0[0]+c*m.p0[1];
      w=Math.max(w,Math.hypot(grips[i][0]-x,grips[i][1]-y)-(m.b?(m.l1+m.l2F)*0.97:m.LF))});return w};
  if(f(lo)<=0)return fw*lo*RIDER_D2R; if(f(hi)>0)return fw*hi*RIDER_D2R;
  for(let i=0;i<14;i++){const md=(lo+hi)/2;if(f(md)>0)lo=md;else hi=md}
  return fw*hi*RIDER_D2R;
}
// how far (rig px) the hips must come down for every leg to reach its foot target (ts: [x,y] per leg, tip targets with the foot flat)
function rideFit(S,hx,hy,r,ts,signed){
  const B=rideBody(S,hx,hy,r), c=Math.cos(r), s=Math.sin(r);let need=signed?-1e9:0;
  S.legs.forEach((m,i)=>{const jx=B.x+c*m.p0[0]-s*m.p0[1], jy=B.y+s*m.p0[0]+c*m.p0[1], dx=ts[i][0]-m.te[0]-jx, ay=ts[i][1]-m.te[1], L=m.L-0.5;
    if(Math.abs(dx)<L)need=Math.max(need,(ay-Math.sqrt(L*L-dx*dx))-jy)});
  return signed?need:Math.max(0,need);
}
// the rig is ready to draw this rider
function riderReady(rider){const S=rider.userData.ride;return S&&S.T.ready?S:null}
// start a frame: every base part back to rest; put the rider mesh on the rig card. view 'side' | 'front'. sideSign: scale x of the card.
function rideBegin(S,rider,g,sx,behind){
  const q=S.pr.pose;
  for(const n of S.base){const p=q[n];p.r=p.x=p.y=0;p.sx=p.sy=1}
  rider.geometry=S.pr.mesh.geometry; rider.material=S.pr.mesh.material; rider.scale.set(sx,1,1);
  // the card sits a little toward the camera from the vehicle's drawing, or behind it (a bike seen from the front: bars and wheel in front of the rider)
  const tx=cam.position.x-g.position.x, tz=cam.position.z-g.position.z, tl=Math.hypot(tx,tz)||1, off=behind?-0.07:0.012;
  rider.position.set(tx/tl*off,S.y0,tz/tl*off);
  S.on=true; S.Yg=S.gy+S.y0*S.P;                                     // the ground line in rig px
}
function rideEnd(S,dt,B,head,c){
  const q=S.pr.pose, ro=S.J.roles;
  q[ro.body].x=B.x; q[ro.body].y=B.y; q[ro.body].r=B.r/RIDER_D2R;
  if(ro.head)q[ro.head].r=head;
  if(S.kit)S.kit.update(dt,c);
  S.pr.apply();
}
// the flat back drawing, for a rider going away from the camera (no back parts are cut)
function rideBack(S,rider,g,y,dist){
  rider.geometry=skGeo.person; rider.material=charMat(S.ch,2,charFrames[S.ch].rest[0]); rider.scale.set(1,1,1);
  const tx=cam.position.x-g.position.x, tz=cam.position.z-g.position.z, tl=Math.hypot(tx,tz)||1;
  rider.position.set(tx/tl*0.012,y+RIDE_TUNE.backBob*Math.abs(Math.sin(dist*2.2)),tz/tl*0.012);
  S.on=false; S.dbg={view:'back'};
}
// how the vehicle's drawing shows: 1 front, -1 rear, 0 side (the thresholds of rideView)
function rideFacing(g,hx,hz){const tx=cam.position.x-g.position.x, tz=cam.position.z-g.position.z, tl=Math.hypot(tx,tz)||1, t=(hx*tx+hz*tz)/tl;return t>0.55?1:t<-0.55?-1:0}
// ---- a bike rider: seated, pedalling; a foot goes down when the bike stops. Returns false when the flat drawing must show. ----
function riderBike(b,dt){
  const g=b.m, rider=g.userData.rider, S=riderReady(rider);
  if(!S)return false;
  const U=RIDE_TUNE, v=talkingWith(S.ch)?0:(b.vNow===undefined?b.v:b.vNow), face=rideFacing(g,0,b.dir), talking=talkingWith(S.ch);
  S.t+=dt;
  const stop=v<U.stopV?1:0; S.w=rideClamp(S.w+(stop?1:-1)*U.stopRate*dt,0,1);
  const phi=S.ph+b.dist*S.turn, w=rideSmooth(S.w), P=S.P;
  if(S.w===0)S.down=Math.sin(phi)<0?1:0;                              // the leg whose pedal is higher is the one that will come down
  if(face<0){rideBack(S,rider,g,S.y0*(1-w)-0.0,b.dist);return true}
  const side=face===0;
  rideBegin(S,rider,g,side?-g.userData.body.scale.x*S.fw:1,!side);
  const Yg=S.Yg, H=h=>Yg-h, bob=U.pedalBob*Math.sin(2*phi)*(1-w), standY=Yg-S.stand;
  const dbg={view:side?'side':'front',stop:S.w,feet:[],hands:[],sink:S.seat.sink};
  let B, head;
  if(side){
    const hx=S.seat.x+(S.stopX-S.seat.x)*w, hy=H(S.seat.h)+(Math.max(H(S.seat.h),standY)-H(S.seat.h))*w+bob;
    const gr=S.grips.map(q=>[q[0],H(q[1])]), lean=rideLean(S,hx,hy,gr,U.leanMin+(U.stopLean[0]-U.leanMin)*w,U.leanMax+(U.stopLean[1]-U.leanMax)*w);
    B=rideBody(S,hx,hy,lean); head=-U.headUp*lean/RIDER_D2R+1.2*Math.sin(2*phi-0.6)*(1-w);
    if(w>0){const c0=Math.cos(lean), s0=Math.sin(lean);let dn=0;
      S.legs.forEach((m,i)=>{if(i===S.down||!S.pedalOK[0])dn=Math.max(dn,B.y+s0*m.p0[0]+c0*m.p0[1]+Math.sqrt(m.L*m.L-(i===S.down?0:36))+S.soleDrop-0.5-Yg)});
      B.y+=dn*w}                      // leaning lifts one hip: the body comes down until the foot on the ground reaches
    const c=Math.cos(lean), s=Math.sin(lean);
    S.legs.forEach((m,i)=>{
      const a=phi+(i?Math.PI:0), px=S.bb.x+S.fw*S.bb.r*Math.cos(a), py=H(S.bb.h)+S.bb.r*Math.sin(a);
      let tx=px, ty=py, claim='pedal';
      if(w>0){
        if(i===S.down||!S.pedalOK[0]){const jx=B.x+c*m.p0[0]-s*m.p0[1]+(i===S.down?0:S.fw*6);tx=px+(jx-px)*w;ty=py+(Yg-py)*w-6*Math.sin(Math.PI*w);claim=S.w===1?'ground':'moving'}
        else{tx=px+(S.pedal.x-px)*w;ty=py+(H(S.pedal.h)-py)*w;claim=S.w===1?'pedal':'moving'}
      }
      const miss=rideLimb(S,m,B,tx,ty,{pick:'x',tilt:S.fw*U.footTilt*Math.sin(a)*(1-w),slideMax:m.slideMax});
      dbg.feet.push({part:m.e,claim,tx,ty,miss});
    });
    S.arms.forEach((m,i)=>{const miss=rideLimb(S,m,B,gr[i][0],gr[i][1],{pick:'y',follow:true,slideMax:m.slideMax});dbg.hands.push({part:m.e,tx:gr[i][0],ty:gr[i][1],miss})});
    dbg.hip=[hx,hy-bob]; dbg.saddle=[S.seat.x0,S.seat.x1,H(S.seat.top),H(S.seat.bot)];
  }else{
    // coming at the camera: the front parts, seated; the knees pump up and down in turn; hands out on the grips
    let hy=H(S.seat.h)+(Math.max(H(S.seat.h),standY)-H(S.seat.h))*w+bob; const rock=1.4*Math.sin(phi)*(1-w), ts=[], cl=[];
    S.legs.forEach((m,i)=>{
      const a=phi+(i?Math.PI:0), px=S.fped[i], py=H(S.bb.h)+S.bb.rF*Math.sin(a);
      let tx=px, ty=py, claim='pedal';
      if(w>0){
        if(i===S.down||!S.pedalOK[1]){tx=px+(i?5:-5)*w;ty=py+(Yg-py)*w;claim=S.w===1?'ground':'moving'}
        else{ty=py+(H(S.pedal.h)-py)*w;claim=S.w===1?'pedal':'moving'}
      }
      ts.push([tx,ty]);cl.push(claim)});
    const hx=1.2*Math.sin(phi)*(1-w);
    // the hips sit where the lower foot just reaches its pedal (from the front there is no reach forward to use up the leg), never above the saddle
    hy=Math.max(H(S.seat.top),hy+rideFit(S,hx,hy,rock*RIDER_D2R,ts,true));
    B=rideBody(S,hx,hy,rock*RIDER_D2R); head=-rock*0.6;
    S.legs.forEach((m,i)=>{const miss=rideLimb(S,m,B,ts[i][0],ts[i][1],{rigid:true,slideMax:m.slideMax});dbg.feet.push({part:m.e,claim:cl[i],tx:ts[i][0],ty:ts[i][1],miss})});
    S.arms.forEach((m,i)=>{const miss=rideLimb(S,m,B,S.fgrips[i][0],H(S.fgrips[i][1]),{pick:'y',follow:true,slideMax:U.armSlideFront*m.LF});dbg.hands.push({part:m.e,tx:S.fgrips[i][0],ty:H(S.fgrips[i][1]),miss})});
    dbg.hip=[0,hy];
  }
  rideEnd(S,dt,B,head,{near:talking,open:typeof talk!=='undefined'&&talk===S.ch,moving:v>0.05,flip:rider.scale.x,isFloat:false});
  S.dbg=dbg; g.userData.bob=0;
  return true;
}
// ---- a foot to the ground from a deck: how far the body must come down and move over, so the deck leg stays joined and no foot hides behind the hem ----
function rideDip(S,deckH,dxDeck,wg,hip0,reachX){
  reachX=Math.min(reachX||0,0.7*S.legs[0].L);
  const L=S.legs[0].L, ank=deckH+S.soleDrop, hipG=Math.max(S.soleDrop+Math.sqrt(L*L-reachX*reachX)-1,ank+2);   // hipG: hip height with a straight leg standing on the ground
  const hipH=hip0+(Math.min(hip0,hipG)-hip0)*wg, v=hipH-ank, minD=L-S.legs[0].slideMax;   // v: the hip above the deck foot's ankle
  let need=v<minD?Math.sqrt(minD*minD-v*v)-Math.abs(dxDeck):0, short=S.soleDrop+L-1<ank+2?ank+3-S.soleDrop-L:0;
  const cap=RIDE_TUNE.maxShift*L;
  if(need>cap){short=Math.max(short,need-cap);need=cap}
  return {hipH,shift:Math.max(0,need),short:short*wg};
}
// ---- a skateboard or scooter rider. Returns false when the flat drawing must show. ----
function riderBoard(r,dt,hx,hz,x,z){
  const g=r.g, rider=g.userData.rider, S=riderReady(rider);
  if(!S)return false;
  const U=RIDE_TUNE, P=S.P, skate=S.fam==='skate', face=rideFacing(g,hx,hz), moving=r.v>0;
  S.t+=dt;
  // pushes and kicks: now and then while rolling; standing still, the foot stays down
  const T=skate?U.skPushT:U.scKickT;
  if(moving){
    if(S.act<0&&(S.next-=dt)<=0){S.act=0;const R=skate?U.skPush:U.scKick;S.next=R[0]+S.rnd()*(R[1]-R[0])}
    if(S.act>=0){S.act+=dt/T;if(S.act>=1)S.act=-1}
  }else S.act=-1;
  const u=S.act;
  const wAct=u<0?0:u<0.28?rideSmooth(u/0.28):u<0.62?1:1-rideSmooth((u-0.62)/0.38);
  S.w=rideClamp(S.w+(moving?-1:1)*3*dt,0,1);
  const wg=Math.max(wAct,rideSmooth(S.w));                                       // 1 = the foot is on the ground
  const sweepU=u<0?0:rideClamp((u-0.28)/0.34,0,1);
  if(!skate&&face<0){rideBack(S,rider,g,S.y0,r.dist||0);return true}
  const side=face===0, prof=!skate&&side;                                        // a scooter seen from the side: the paper doll in profile, facing its travel
  _ax.set(1,0,0).applyQuaternion(rider.quaternion);
  const sdir=side?((hx*_ax.x+hz*_ax.z)>=0?1:-1):0;                               // the travel on the screen: +1 right, -1 left
  rideBegin(S,rider,g,prof?-g.userData.body.scale.x*S.fw:1,!skate&&!side);   // a scooter seen from the front: its bar and column are in front of the rider
  const Yg=S.Yg, H=h=>Yg-h, L=S.legs[0].L, dbg={view:prof?'side':'front',act:u,ground:wg,feet:[],hands:[]};
  const deckH=side?S.deckH:S.fdeckH;
  let B, head;
  if(skate){
    // the skater stands across the board, seen from the front; the foot at the back of the travel pushes
    const fx=side?S.feet:[-S.endFeet,S.endFeet], k=sdir>0?0:1;   // k: the pushing leg (the left one when rolling to the right). End-on, the board is only as wide as its deck: the feet stand close, inside its width
    const dx=Math.abs(Math.abs(fx[1])-S.hipHalf), hip0=deckH+S.soleDrop+Math.sqrt(Math.max(1,L*L-dx*dx))-U.skCrouch*L;
    const D=rideDip(S,deckH,fx[1-k]-(1-k?S.hipHalf:-S.hipHalf),wg,hip0,side?U.skSweep*P/2+2:S.endOut-S.hipHalf), out=k?1:-1;
    const sway=Math.sin(S.t*1.9+S.ph), sway2=Math.sin(S.t*1.1+S.ph*2);
    const hipH=D.hipH, shift=out*D.shift;
    const lean=(U.skSway[0]*sway*(1-wg)+(sdir||1)*U.skLean*(u<0?0:Math.sin(Math.PI*rideClamp(u/0.7,0,1))))*RIDER_D2R;
    B=rideBody(S,shift+U.skSway[1]*sway2*(1-wg),H(hipH),lean); head=-0.6*lean/RIDER_D2R+1.5*sway2;
    S.legs.forEach((m,i)=>{
      let tx=fx[i], ty=H(deckH), claim='deck';
      if(i===k&&wg>0){const gx=side?B.x+S.hipMid[0]+out*(S.hipHalf+2)+sdir*U.skSweep*P*(0.5-sweepU)*(u<0?0:1):out*S.endOut;
        tx=fx[i]+(gx-fx[i])*wg;ty=H(deckH)+(Yg-H(deckH))*wg-5*Math.sin(Math.PI*wg);claim=wg===1?'ground':'moving'}
      const miss=rideLimb(S,m,B,tx,ty,{rigid:true,slideMax:m.slideMax});
      dbg.feet.push({part:m.e,claim,tx,ty,miss});
    });
    // arms out for balance: free, not held to anything
    const q=S.pr.pose, a=U.skArm[0]+U.skArm[1]*Math.sin(S.t*1.3+S.ph)+16*wg;
    q[S.arms[0].a].r=a-lean/RIDER_D2R+5*sway; q[S.arms[1].a].r=-a-lean/RIDER_D2R+5*sway;
    q[S.arms[0].e].r=-6+4*sway2; q[S.arms[1].e].r=6+4*sway2;
    dbg.short=D.short;
  }else if(prof){
    // scooter from the side: forward is +x. The front foot stays on the deck; the other kicks the ground and comes back to rest behind it
    const fw=S.fw, kf=fw>0?1:0, ff=S.feet[kf], fr=S.feet[1-kf], hipX0=(ff+fr)/2, dxs=Math.abs(ff-fr)/2-S.hipHalf;
    const hip0=deckH+S.soleDrop+Math.sqrt(Math.max(1,L*L-dxs*dxs))-U.scCrouch*L;
    const D=rideDip(S,deckH,ff-(hipX0+fw*S.hipHalf),wg,hip0,U.scSweep*P/2);
    const hipH=D.hipH, hipX=hipX0+fw*D.shift+1.2*Math.sin(S.t*1.7+S.ph)*(1-wg);
    const gr=S.grips.map(q=>[q[0],H(q[1])]), lean=rideLean(S,hipX,H(hipH),gr,U.scLean[0],U.scLean[1]);
    B=rideBody(S,hipX,H(hipH),lean); head=-U.headUp*lean/RIDER_D2R+1.2*Math.sin(S.t*1.7+S.ph);
    if(wg>0){const c0=Math.cos(lean), s0=Math.sin(lean), m=S.legs[1-kf], jy=B.y+s0*m.p0[0]+c0*m.p0[1];B.y+=Math.max(0,jy+Math.sqrt(Math.max(1,m.L*m.L-Math.pow(Math.min(U.scSweep*P/2,0.7*m.L),2)))+S.soleDrop-1-Yg)*wg}
    S.legs.forEach((m,i)=>{
      let tx=i===kf?ff:fr, ty=H(deckH), claim='deck';
      if(i!==kf&&wg>0){const gx=hipX-fw*S.hipHalf+fw*(0.5-sweepU)*U.scSweep*P*(u<0?0:1);
        tx=fr+(gx-fr)*wg;ty=H(deckH)+(Yg-H(deckH))*wg-5*Math.sin(Math.PI*wg);claim=wg===1?'ground':'moving'}
      const miss=rideLimb(S,m,B,tx,ty,{pick:'x',slideMax:m.slideMax});
      dbg.feet.push({part:m.e,claim,tx,ty,miss});
    });
    S.arms.forEach((m,i)=>{const miss=rideLimb(S,m,B,gr[i][0],gr[i][1],{pick:'y',follow:true,slideMax:m.slideMax});dbg.hands.push({part:m.e,tx:gr[i][0],ty:gr[i][1],miss})});
    dbg.short=D.short;
  }else{
    // scooter coming at the camera: the front parts; both feet on the deck, one goes down to kick
    const fx=[-S.hipHalf,S.hipHalf], hip0=deckH+S.soleDrop+L-U.scCrouch*L, D=rideDip(S,deckH,0,wg,hip0);
    const hipH=D.hipH, sway=Math.sin(S.t*1.7+S.ph);
    const ts=[], cl=[], bx0=-D.shift+1.2*sway*(1-wg), br=1.2*sway*(1-wg)*RIDER_D2R;
    S.legs.forEach((m,i)=>{
      let tx=fx[i], ty=H(deckH), claim='deck';
      if(i===0&&wg>0){tx=fx[i]-(S.hipHalf+12)*wg;ty=H(deckH)+(Yg-H(deckH))*wg;claim=wg===1?'ground':'moving'}
      ts.push([tx,ty]);cl.push(claim)});
    B=rideBody(S,bx0,H(hipH)+rideFit(S,bx0,H(hipH),br,ts),br); head=-0.8*sway;
    S.legs.forEach((m,i)=>{const miss=rideLimb(S,m,B,ts[i][0],ts[i][1],{rigid:true,slideMax:m.slideMax});dbg.feet.push({part:m.e,claim:cl[i],tx:ts[i][0],ty:ts[i][1],miss})});
    S.arms.forEach((m,i)=>{const miss=rideLimb(S,m,B,S.fgrips[i][0],H(S.fgrips[i][1]),{pick:'y',follow:true,slideMax:U.armSlideFront*m.LF});dbg.hands.push({part:m.e,tx:S.fgrips[i][0],ty:H(S.fgrips[i][1]),miss})});
    dbg.short=D.short;
  }
  rideEnd(S,dt,B,head,{near:false,open:false,moving,flip:rider.scale.x,isFloat:false});
  S.dbg=dbg;
  return true;
}
