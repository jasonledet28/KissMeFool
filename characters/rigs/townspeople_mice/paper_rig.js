// MORE COPY (agent_rig_more) of agent_kit/paper_rig.js. Changes are marked MORE: a `tail` role that sways about its root (a little faster while
// walking), a waddle for a character drawn with no legs that is not one piece (rig.waddle: the king's cloak), a material shared by the views
// of one character, and per-rig tail options (tailAmp, tailF0, tailF1).
// KIT COPY (agent_kit) of agent_rig_all/paper_rig.js. Changes are marked KIT: kit parts (rig.parts[nm].k) sit at a fraction of a z step above
// the base part before them, so base parts keep their depth; a per-vertex colour (alpha) so a kit part can fade; and the walk is a MARCH
// (owner: "the walking can just be the legs moving up and down alternately"): no leg swing, no scissor, in every view.
// ALL-CHARACTERS COPY (agent_rig_all) of agent_rig_game/paper_rig.js. Additions are marked GAME2: knee and elbow roles (shin, fore),
// a float mode for a character with no legs (the ghost), the measured hip-to-ankle length, and two walk options (rock, headStab).
// A rig without those fields (the rabbit) moves exactly as before.
// GAME COPY of /tmp/map/agent_animation/paper_rig.js with three marked changes (search GAME): a per-part z step, and a cross-fade between the front and profile walks.
// paper_rig.js: a data-driven cut-out ("paper doll") rig for The Scribble: Map Pieces. Three.js r128, no modules.
// RULE: no art is drawn here. Every part is a quad that shows one piece of the parts atlas, which is the reference
// sheet's own pixels, cut by the parts agent. Motion comes only from moving, rotating and (for blinks only) squashing those pieces.
// One character = one THREE.Mesh = one draw call. The CPU writes 4 vertices per part each frame (about 13 parts, so 52 vertices).
// Space: the rig's numbers are sheet pixels, x right, y down, origin at the root pivot (the hip). The mesh is in game units:
// x right, y up, the sole line at y=0, scaled by 1/pxPerUnit.
(function(G){
'use strict';
const D2R=Math.PI/180, TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);                       // ease in-out
const easeOut=t=>1-(1-t)*(1-t);
const easeOutBack=(t,s=1.7)=>1+(s+1)*Math.pow(t-1,3)+s*Math.pow(t-1,2);   // overshoot then settle
const CH=['r','x','y','sx','sy'];                  // channels of a part: rotation (deg, + = clockwise on screen), offset x/y (px), scale

// ---------- rig mesh ----------
function PaperRig(rig,texture,pxPerUnit,zStep,material){   // MORE: material = one to share (the views of one character)
  this.rig=rig; this.P=pxPerUnit;
  this.zStep=zStep||0;   // GAME: each part sits this far in front of the one under it, so the card can write depth like the other sprites
  const order=rig.views.front.order, n=order.length;
  this.order=order;
  const depth=nm=>{let d=0,p=rig.parts[nm].parent;while(p){d++;p=rig.parts[p].parent}return d};
  this.evalOrder=order.slice().sort((a,b)=>depth(a)-depth(b));     // parents before children
  const pos=new Float32Array(n*12), uv=new Float32Array(n*8), idx=new Uint16Array(n*6);
  // KIT: z of each part, in steps. A base part counts one step, as before; a kit part (k = a fraction) floats just above the base part before it.
  const zOf=this.zOf=new Float32Array(n); let zb=-1;
  order.forEach((nm,i)=>{const k=rig.parts[nm].k;if(k===undefined)zOf[i]=++zb;else zOf[i]=Math.max(zb,0)+k});
  const col=new Float32Array(n*16).fill(1);   // KIT: rgba per vertex, all 1 (no change) until a part fades
  const W=rig.atlas.w, H=rig.atlas.h;
  order.forEach((nm,i)=>{
    const [x,y,w,h]=rig.parts[nm].uv;
    let u0=x/W,u1=(x+w)/W; const v0=1-y/H,v1=1-(y+h)/H;
    if(rig.parts[nm].flip_x){const t=u0;u0=u1;u1=t}   // the other side of a pair: its master's drawing, mirrored
    uv.set([u0,v0, u1,v0, u1,v1, u0,v1],i*8);
    idx.set([i*4,i*4+3,i*4+1, i*4+1,i*4+3,i*4+2],i*6);
  });
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setAttribute('color',new THREE.BufferAttribute(col,4).setUsage(THREE.DynamicDrawUsage));   // KIT
  g.setIndex(new THREE.BufferAttribute(idx,1));
  // the index order is the draw order: one mesh paints its parts back to front, so depthWrite stays off
  const m=material||new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexColors:true});   // KIT: vertexColors
  this.mesh=new THREE.Mesh(g,m);
  this.mesh.frustumCulled=false;
  this.pose={}; this.world={};
  for(const nm of order){this.pose[nm]={r:0,x:0,y:0,sx:1,sy:1};this.world[nm]=new Float64Array(6)}
  this.apply();
}
// write the vertices from this.pose (keyed by part name)
PaperRig.prototype.apply=function(){
  const rig=this.rig, P=this.P, gy=rig.ground_y, pos=this.mesh.geometry.attributes.position.array;
  for(const nm of this.evalOrder){
    const p=rig.parts[nm], q=this.pose[nm], M=this.world[nm];
    const a=q.r*D2R, c=Math.cos(a), s=Math.sin(a);
    // local = T(attach + offset) R S T(-pivot), in the parent's image pixels
    const ax=(p.attach?p.attach[0]:0)+q.x, ay=(p.attach?p.attach[1]:0)+q.y;
    const la=c*q.sx, lb=s*q.sx, lc=-s*q.sy, ld=c*q.sy;
    const le=ax-(la*p.pivot[0]+lc*p.pivot[1]), lf=ay-(lb*p.pivot[0]+ld*p.pivot[1]);
    if(p.parent){const A=this.world[p.parent];
      M[0]=A[0]*la+A[2]*lb; M[1]=A[1]*la+A[3]*lb; M[2]=A[0]*lc+A[2]*ld; M[3]=A[1]*lc+A[3]*ld;
      M[4]=A[0]*le+A[2]*lf+A[4]; M[5]=A[1]*le+A[3]*lf+A[5];
    } else {M[0]=la;M[1]=lb;M[2]=lc;M[3]=ld;M[4]=le;M[5]=lf}
  }
  const cx=[0,1,1,0], cy=[0,0,1,1];
  this.order.forEach((nm,i)=>{
    const M=this.world[nm], w=rig.parts[nm].uv[2], h=rig.parts[nm].uv[3], o=i*12;
    for(let k=0;k<4;k++){
      const X=M[0]*cx[k]*w+M[2]*cy[k]*h+M[4], Y=M[1]*cx[k]*w+M[3]*cy[k]*h+M[5];
      pos[o+k*3]=X/P; pos[o+k*3+1]=(gy-Y)/P; pos[o+k*3+2]=this.zOf[i]*this.zStep;   // KIT
    }
  });
  this.mesh.geometry.attributes.position.needsUpdate=true;
};
// a point of a part (part-image px) in rig px, after apply()
// KIT: opacity of one part (0 to 1), through the vertex colours
PaperRig.prototype.setAlpha=function(nm,a){
  const i=this.order.indexOf(nm);if(i<0)return;
  const c=this.mesh.geometry.attributes.color, o=i*16;
  if(c.array[o+3]===a)return;
  for(let k=0;k<4;k++)c.array[o+k*4+3]=a;
  c.needsUpdate=true;
};
PaperRig.prototype.point=function(nm,x,y){const M=this.world[nm];return [M[0]*x+M[2]*y+M[4],M[1]*x+M[3]*y+M[5]]};

// ---------- poses: a pose is {role:{r,x,y,sx,sy}}; roles map to part names in rig.roles ----------
const ROLES=['body','head','armL','armR','handL','handR','legL','legR','footL','footR','eyeL','eyeR','mouth','shinL','shinR','foreL','foreR','tail'];   // MORE: tail   // GAME2: shin = below the knee, fore = below the elbow
function zeroPose(){const o={};for(const k of ROLES)o[k]={r:0,x:0,y:0,sx:1,sy:1};return o}
function mixInto(dst,src,w,mask){                 // dst = lerp(dst, src, w) on the masked roles
  for(const k of (mask||ROLES)){const a=dst[k],b=src[k];for(const c of CH)a[c]=a[c]+(b[c]-a[c])*w}
}
function poseToRig(rigObj,pose){
  const roles=rigObj.rig.roles;
  for(const k of ROLES){const nm=roles[k];if(!nm||!rigObj.pose[nm])continue;Object.assign(rigObj.pose[nm],pose[k])}
}
// a small deterministic random per character (so 30 characters never breathe or blink in step)
function rng(seed){let s=seed>>>0||1;return()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x6d2b79f5>>>0)/4294967296)}

// ---------- GAIT: foot-planted walk/trot for rigid one-piece legs ----------
// The leg is a pendulum from the hip; the foot counter-rotates so it stays flat; a planted foot stays fixed on the ground
// (no sliding) because its x relative to the hip falls exactly at the walking speed (the phase is advanced by distance).
// The body height follows the planted leg (inverted pendulum): lowest at contact, highest at passing. When the speed asks
// for more stride than the legs can reach, the cadence rises up to fMax; past that the duty factor drops below 0.5
// (a flight phase: a bouncy trot). If even that is not enough, the planted foot slides by the reported fraction.
function gaitParams(rig,v_px,opt){
  const Lk=opt.Lk, thMax=opt.thMax*D2R, th0=opt.th0*D2R, D0=opt.duty;
  if(v_px<1e-3)return {f:opt.fMin,D:D0,S:0,th:0,slide:0};
  let f=Math.max(opt.fMin, v_px*D0/(Lk*Math.sin(th0)));
  let D=D0;
  if(f>opt.fMax){f=opt.fMax;D=clamp(f*Lk*Math.sin(thMax)/v_px,opt.dMin,D0)}
  const S=v_px/f;                                    // px per step
  const half=D*S, reach=Lk*Math.sin(thMax);
  const slide=half>reach?1-reach/half:0;
  return {f,D,S,th:Math.asin(Math.min(1,half/Lk))/D2R,slide,reach};
}
// one leg at local gait phase q in [0,1): {x: ankle ahead of hip (px), lift (px), stance, u: progress in this part}
function legAt(q,g,opt){
  const half=Math.min(g.D*g.S,g.reach||1e9);
  if(q<g.D){return {x:half*(1-2*q/g.D),lift:0,stance:true,u:q/g.D}}
  const u=(q-g.D)/(1-g.D);
  return {x:-half+2*half*smooth(u),lift:opt.lift*Math.sin(Math.PI*u),stance:false,u};
}
// view: 'side' (paper-doll profile, travelling toward screen +x before the mesh flip) or 'front' (toward the camera)
function walkPose(st,g,opt,view){
  const o=zeroPose(), p=st.phase, Lk=opt.Lk;
  const A=legAt(((p%1)+1)%1,g,opt), B=legAt((((p+0.5)%1)+1)%1,g,opt);
  const th=l=>Math.asin(clamp(l.x/Lk,-1,1))/D2R;     // leg angle that puts the ankle at x
  const drop=l=>Lk*(1-Math.cos(th(l)*D2R));
  let hip;
  if(A.stance&&B.stance)hip=Math.min(drop(A),drop(B));
  else if(A.stance)hip=drop(A); else if(B.stance)hip=drop(B);
  else{ // flight: a small ballistic arc between take-off and landing
    const tf=(1-2*g.D)/(2*g.f), q2=(((p*2)%1)+1)%1, k=clamp((q2-g.D)/Math.max(1e-6,1-g.D)*1,0,1);
    const h0=Lk*(1-Math.cos(Math.asin(clamp(Math.min(g.D*g.S,g.reach)/Lk,-1,1))));
    hip=h0-opt.gpx*tf*tf*0.5*4*k*(1-k)}
  // recoil: a short extra dip just after each contact (the weight lands): the "down" pose
  for(const l of [A,B])if(l.stance&&l.u<0.35)hip+=opt.recoil*Math.sin(Math.PI*l.u/0.35);
  const side=view==='side';
  // KIT: MARCH. Each leg, with its foot, lifts straight up under the body and comes back down, left and right in turn, in time with the
  // distance walked. No leg rotation, no crossing, the same in the front, the profile and between. (The swing gait above still sets the
  // cadence: gaitParams gives the step length, so a faster walker steps faster.)
  const ms=Math.sin(TAU*p), mh=opt.mLift;
  const liftA=mh*Math.pow(Math.max(0,ms),0.85), liftB=mh*Math.pow(Math.max(0,-ms),0.85);
  hip=opt.mBob*(0.5+0.5*Math.cos(2*TAU*p));        // the body is lowest as a foot lands (p = 0, 0.5) and highest mid-lift
  o.legL.y=-liftA-hip; o.legR.y=-liftB-hip;         // the planted foot stays on the ground line while the body bobs
  const spd=clamp(g.S*g.f/opt.vRef,0,1.6);
  o.body.y=hip;
  const step=TAU*2*p;
  if(side){o.body.r=opt.lean*spd*0.6}               // KIT: a small steady lean into the travel; the body pivots at the hip, so no sway that would slide the feet
  else{o.body.r=0.5*opt.rock*Math.sin(TAU*p)}       // KIT: a trace of rock in the front view
  o.legL.r=o.legR.r=-o.body.r;                      // KIT: the legs hang straight down whatever the body does
  if(opt.waddle){                                   // MORE: no legs drawn (a cloak to the ground): the body rocks from side to side about its base, one rock a step, and never sinks
    o.body.y=-opt.mBob*(0.5-0.5*Math.cos(2*TAU*p)); o.body.r=opt.waddle*Math.sin(TAU*p)+(side?opt.lean*spd*0.4:0)}
  // head: overlapping action; it lags the body's rock and gives back part of the lean
  o.head.r=(side?-opt.lean*spd*0.45:0)-1.4*Math.sin(step-0.5)-(side?0:1.0*Math.sin(TAU*p-0.6));
  o.head.y=0.8*Math.sin(step-0.9);
  if(opt.headStab)o.head.r-=opt.headStab*o.body.r;   // GAME2: a stabilised head gives back part of the body's rock
  // arms: opposite to the same-side leg, a beat behind it (overlap); hands follow the arm (successive breaking of joints)
  const amp=opt.arm*(0.55+0.45*Math.min(spd,1.2));
  const sw=Math.sin(TAU*p-0.35);                     // leg A (legL) is forward at p=0, so armL is back then
  if(side){
    // front-drawn arms seen in profile: both swing the same way (scissoring them in opposite directions reads as flapping);
    // the swing opposes the near leg (legL, drawn in front), a beat late
    o.armL.r=amp*sw; o.armR.r=0.8*amp*Math.sin(TAU*p-0.5);
    o.handL.r=0.4*amp*Math.sin(TAU*p-1.2); o.handR.r=0.4*amp*Math.sin(TAU*p-1.35);
    o.foreL.r=0.45*amp*Math.sin(TAU*p-0.85); o.foreR.r=0.36*amp*Math.sin(TAU*p-1.0);   // GAME2: the elbow follows the shoulder a beat late (only a rig with forearms shows it)
  } else {
    o.armL.r= 0.22*amp*sw-1.5; o.armR.r=0.22*amp*sw+1.5; o.armL.y=-1.2*Math.max(0,-sw); o.armR.y=-1.2*Math.max(0,sw);
    o.handL.r= 0.1*amp*Math.sin(TAU*p-1.1); o.handR.r=0.1*amp*Math.sin(TAU*p-1.1);
  }
  return o;
}

// ---------- IDLE: a moving hold (breath, weight shifts, glances, blinks) ----------
function IdleState(seed){
  this.r=rng(seed); this.t=0;
  this.breathT=3.2+this.r()*0.8; this.breathPh=this.r()*TAU;
  this.shift={from:0,to:0,t0:0,dur:0.7,next:2+this.r()*4};
  this.look={from:0,to:0,t0:0,dur:0.35,next:1.5+this.r()*3};
  this.blink={t0:-9,next:1+this.r()*3,double:false};
}
IdleState.prototype.blinkNow=function(){this.blink.t0=this.t;this.blink.double=false};
IdleState.prototype.pose=function(dt){
  const t=(this.t+=dt), r=this.r, o=zeroPose();
  const b=Math.sin(TAU*t/this.breathT+this.breathPh);
  const bLag=Math.sin(TAU*(t-0.25)/this.breathT+this.breathPh);
  o.body.y=-1.8*(b+1)*0.5; o.head.y=-1.0*(bLag+1)*0.5;   // ~2 sheet px: the smallest move that survives at game size
  o.armL.r=2.2*(b+1)*0.5; o.armR.r=-2.2*(b+1)*0.5;          // arms ease outward on the in-breath
  o.handL.r=0.8*bLag; o.handR.r=-0.8*bLag;
  const S=this.shift;                                          // weight shift every few seconds
  if(t>S.next){S.from=lerp(S.from,S.to,smooth(clamp((t-S.t0)/S.dur,0,1)));S.to=(r()<0.5?-1:1)*(0.5+0.5*r());S.t0=t;S.next=t+4+r()*5}
  const w=lerp(S.from,S.to,smooth(clamp((t-S.t0)/S.dur,0,1)));
  o.body.x=2.2*w; o.body.r=1.4*w; o.head.r=-0.9*w;
  if(w>0){o.legL.y=-1.4*w;o.footL.r=-3*w}else{o.legR.y=1.4*w;o.footR.r=-3*w}
  const L=this.look;                                           // glance: the head tilts and holds
  if(t>L.next){L.from=lerp(L.from,L.to,smooth(clamp((t-L.t0)/L.dur,0,1)));L.to=(r()<0.35?0:(r()<0.5?-1:1)*(2.5+2.5*r()));L.t0=t;L.next=t+1.5+r()*3.5}
  o.head.r+=lerp(L.from,L.to,easeOut(clamp((t-L.t0)/L.dur,0,1)));
  const B=this.blink;                                          // blink: the cut eye dots squash to a dash for ~0.14 s
  if(t>B.next){B.t0=t;B.double=r()<0.2;B.next=t+2.2+r()*3.8}
  const bk=u=>u<0||u>0.14?1:1-0.8*Math.sin(Math.PI*u/0.14);
  o.eyeL.sy=o.eyeR.sy=Math.min(bk(t-B.t0),B.double?bk(t-B.t0-0.22):1);
  return o;
};

// ---------- TALK: beats, nods, the cut mouth line drops on syllables, one arm gestures and holds ----------
function TalkState(seed){this.r=rng(seed*7+3);this.t=0;this.gest={arm:'armR',from:0,to:0,t0:0,hand:0};this.newPhrase(0)}
TalkState.prototype.newPhrase=function(t){
  const r=this.r, len=0.9+r()*1.6, n=Math.max(2,Math.round(len*(3.5+r()*1.5))), syl=[];
  let s=t+0.05;for(let i=0;i<n;i++){syl.push([s,0.08+r()*0.1,0.6+0.4*r()]);s+=len/n*(0.7+0.6*r())}
  const Gs=this.gest; Gs.from=this.gestNow(t); Gs.t0=t; Gs.arm=r()<0.5?'armL':'armR'; Gs.to=r()<0.4?0:(12+r()*18); Gs.hand=(r()-0.5)*30;
  this.phrase={t0:t,t1:s,syl,accent:syl[Math.floor(r()*Math.min(3,n))][0],pause:0.25+r()*0.5};
};
TalkState.prototype.gestNow=function(t){const Gs=this.gest;return lerp(Gs.from,Gs.to,easeOutBack(clamp((t-Gs.t0)/0.45,0,1),1.2))};
TalkState.prototype.pose=function(dt){
  const t=(this.t+=dt), o=zeroPose(), P=this.phrase;
  if(t>P.t1+P.pause)this.newPhrase(t);
  let open=0;for(const [s,d,a] of P.syl){const u=(t-s)/d;if(u>0&&u<1)open=Math.max(open,a*Math.sin(Math.PI*u))}
  o.mouth.y=0.8*open; o.mouth.sy=1+0.9*open;            // the cut smile line deepens and drops a little: a mouth opening (squash: owner to approve)
  const acc=t-P.accent, nod=acc>0&&acc<0.4?Math.sin(Math.PI*acc/0.4):0;
  o.head.r=2.2*nod+0.6*Math.sin(t*2.1); o.head.y=0.8*nod+0.4*open;
  o.body.r=0.5*Math.sin(t*1.3); o.body.y=-0.5*(Math.sin(t*1.9)+1)*0.5;
  const Gs=this.gest, g=this.gestNow(t), drift=1.6*Math.sin(t*2.6);     // a gesture is a moving hold, never frozen
  const out=Gs.arm==='armL'?1:-1;                          // the left arm opens with + (counter-clockwise reads outward), the right with -
  // beat gesture: the raised arm dips a little on each stressed syllable, so the hand keeps time with the speech
  const beat=g>3?4*open:0;
  if(t>P.t1-0.1&&t<P.t1+0.05&&this.r()<0.5){Gs.from=g;Gs.to=0;Gs.t0=t}   // often drop the hand at the end of a phrase
  o[Gs.arm].r=out*(g+(g>3?drift:0)-beat);
  o[Gs.arm==='armL'?'handL':'handR'].r=out*(g>3?Gs.hand*0.6+3*Math.sin(t*3.1-0.6):0);
  o[Gs.arm==='armL'?'armR':'armL'].r=-out*1.2*Math.sin(t*1.3);
  o[Gs.arm==='armL'?'foreL':'foreR'].r=out*(g>3?0.35*g-0.5*beat:0);   // GAME2: the elbow opens a little further than the shoulder
  return o;
};

// ---------- WAVE: anticipation, raise with overshoot, wrist waves with the arm leading, lower with follow-through ----------
// side 'R' or 'L' (the arm nearer the one being waved at). About 2.7 s. Returns {pose, w}: w is the layer weight.
function wavePose(t,side){
  const o=zeroPose(), arm=side==='L'?'armL':'armR', hand=side==='L'?'handL':'handR', s=side==='L'?1:-1;
  const UP=140;
  let a=0,h=0,body=0,head=0;
  if(t<0.16){const u=smooth(t/0.16);a=-8*u;body=-1.2*u}
  else if(t<0.62){const u=(t-0.16)/0.46;a=lerp(-8,UP,easeOutBack(u,1.4));h=lerp(0,-18,u);body=lerp(-1.2,1.2,smooth(u));head=3*smooth(u)}
  else if(t<2.0){const u=t-0.62, f=2.7;
    a=UP+7*Math.sin(TAU*f*u);                    // the arm leads...
    h=-22*Math.sin(TAU*f*u-1.0);                 // ...the hand follows a beat late
    body=1.2+0.6*Math.sin(TAU*f*u-0.4);head=3+1.2*Math.sin(TAU*f*u*0.5)}
  else if(t<2.6){const u=(t-2.0)/0.6;a=lerp(UP,0,smooth(u));h=14*Math.sin(Math.PI*u)*(1-u);body=lerp(1.2,0,smooth(u));head=lerp(3,0,smooth(u))}
  o[arm].r=s*a; o[hand].r=s*h; o.body.r=s*body*0.6; o.head.r=s*head;
  o[side==='L'?'armR':'armL'].r=-s*2*Math.sin(Math.PI*clamp(t/2.6,0,1));
  const w=t<0?0:t<0.12?smooth(t/0.12):t<2.5?1:t<2.7?1-smooth((t-2.5)/0.2):0;
  return {pose:o,w};
}

// ---------- the controller: blends idle, walk, talk and wave for one character ----------
const DEFAULT_OPT={th0:20,thMax:32,duty:0.58,dMin:0.3,fMin:1.6,fMax:4.2,lift:6,recoil:1.4,footSwing:9,lean:3,arm:14,vRef:250,hipMerge:0.7,
  rock:1,headStab:0,kneeShare:0.7,   // GAME2
  march:0.14,mBob:1.6,mPace:105,mMin:1.7,mMax:3.6,
  tailAmp:8,tailF0:0.45,tailF1:1.5,waddle:0};   // MORE: tail sway in degrees and swings a second (standing, walking); waddle = degrees of rock for a legless body (set from rig.waddle)   // KIT: lift = march x hip-to-ground length (rig px); body bob in rig px; steps a second = speed (rig px/s) / mPace, within mMin..mMax
function Animator(rig,opts){
  opts=opts||{};
  this.rig=rig; this.o=Object.assign({},DEFAULT_OPT,opts);
  this.o.Lk=opts.Lk||rig.ankle_len||rig.leg_len*0.72||1;   // hip to ankle: measured (GAME2: ankle_len) or, for the rabbit, estimated from leg_len
  if(rig.knee&&this.o.knee===undefined)this.o.knee=rig.knee;   // GAME2: [thigh, shin] lengths of a two-bone leg
  if(rig.waddle&&!opts.waddle)this.o.waddle=2.6;   // MORE
  this.hasTail=!!(rig.roles&&rig.roles.tail); this.tailPh=(opts.seed||1)*1.7;   // MORE
  this.isFloat=!!rig.float; this.fl={t:(opts.seed||1)*0.37,r:0,v:0};   // GAME2: no legs: it floats
  const lp=rig.parts[rig.roles.legL], rp=rig.parts[rig.roles.legR];
  this.o.legHalf=opts.legHalf||(lp&&rp&&lp.attach&&rp.attach?Math.abs(rp.attach[0]-lp.attach[0])/2:0);
  this.o.mLift=opts.mLift||this.o.march*(rig.leg_len||60);   // KIT
  this.o.gpx=9.81*(opts.pxPerUnit||200)/1.4;          // gravity in rig px/s^2 (1 unit = 1.4 m)
  const seed=opts.seed||1;
  this.idle=new IdleState(seed); this.talk=new TalkState(seed);
  this.st={phase:0}; this.wWalk=0; this.wWalkV=0; this.wTalk=0; this.waveT=-1; this.waveSide='R';
  this.wSide=-1;   // GAME: blend between the front walk and the profile walk (-1 = not set yet)
  this.g=gaitParams(rig,0,this.o); this.flip=1; this.flipT=1; this.flipTo=1; this.lastS=null;
}
// v_px: speed in rig px/s (game units/s x pxPerUnit); dist_px: distance moved this frame (the feet lock to it)
// GAME2: a character with no legs (the ghost, one piece). It bobs up and down and hangs from its head like cloth: the hem trails the
// travel and swings on past when it stops (a damped spring). Only the one piece moves; nothing is stretched.
Animator.prototype.floatPose=function(dt,v_px,talking,view){
  const o=this.o, F=this.fl, pose=zeroPose(), t=(F.t+=dt), side=(view||'side')==='side';
  const spd=clamp(v_px/o.vRef,0,1.6);
  const target=side?o.lean*1.6*spd:0;                      // + = clockwise: the hem swings back, away from the travel (+x before the flip)
  F.v+=(40*(target-F.r)-5*F.v)*dt; F.r+=F.v*dt;
  this.wTalk=clamp(this.wTalk+(talking?dt:-dt)*4,0,1);
  pose.body.y=-1.5*(1+Math.sin(TAU*t/1.6))-0.8*this.wTalk*(1+Math.sin(t*6.5));      // bob: up to 3 px above the ground line; talking adds a small quick nod
  pose.body.r=F.r+(side?1.2:2.4)*Math.sin(TAU*t/2.9+0.7);                           // sway
  pose.body.x=(side?0:1.6)*Math.sin(TAU*t/2.9);
  return pose;
};
Animator.prototype.update=function(dt,v_px,dist_px,talking,view){
  const o=this.o;
  if(this.isFloat){
    const pose=this.floatPose(dt,Math.max(v_px,0),talking,view);
    if(this.flipT<1){this.flipT=Math.min(1,this.flipT+dt/0.22);this.flip=-this.flipTo*Math.cos(Math.PI*smooth(this.flipT))}
    else this.flip=this.flipTo;
    this.tailSway(pose,dt,clamp(v_px/o.vRef,0,1));   // MORE
    this.pose=pose;
    return pose;
  }
  this.g=gaitParams(this.rig,Math.max(v_px,0),o);
  const moving=v_px>1;
  if(moving){const fm=clamp(v_px/o.mPace,o.mMin,o.mMax);   // KIT: march cadence, steps a second: tied to the speed, so a faster walker steps faster
    this.st.phase+=dist_px*fm/(2*Math.max(v_px,1));this.lastS=this.g}
  else if(this.lastS){
    // stopping: the legs finish to the nearest passing pose (feet under the hip) instead of freezing mid-stride
    const D=this.lastS.D, p=((this.st.phase%1)+1)%1;
    let best=1;for(const tq of [0,0.5])   /* KIT: both feet down */ {const d=((tq-p)%1+1)%1;if(d<best)best=d}
    if(best>0.004&&best<0.5)this.st.phase+=Math.min(best,dt*2.4);
  }
  // walk weight: a spring (no snap between idle and walk; on a stop it overshoots a little: the body's follow-through)
  const target=moving?1:0, k=moving?120:45, c=(moving?2:1.3)*Math.sqrt(k);
  this.wWalkV+=(k*(target-this.wWalk)-c*this.wWalkV)*dt; this.wWalk=clamp(this.wWalk+this.wWalkV*dt,-0.12,1);
  if(talking&&this.wTalk===0)this.idle.blinkNow();      // blink before you speak
  this.wTalk=clamp(this.wTalk+(talking?dt:-dt)*4,0,1);
  const pose=this.idle.pose(dt);
  const gv=this.lastS||gaitParams(this.rig,o.vRef*0.6,o);
  // GAME: the camera can swing a walker from profile to front mid-stride, so the two walks cross-fade over about 0.3 s instead of popping
  const sideT=(view||'side')==='side'?1:0;
  this.wSide=this.wSide<0?sideT:clamp(this.wSide+(sideT>this.wSide?dt:-dt)*3.5,0,1);
  const gw=moving?this.g:gv;
  let walk;
  if(this.wSide>=1)walk=walkPose(this.st,gw,o,'side');
  else if(this.wSide<=0)walk=walkPose(this.st,gw,o,'front');
  else{walk=walkPose(this.st,gw,o,'front');mixInto(walk,walkPose(this.st,gw,o,'side'),smooth(this.wSide))}
  mixInto(pose,walk,clamp(this.wWalk,0,1),ROLES.filter(k=>k!=='eyeL'&&k!=='eyeR'));   // breath and blinks stay under the walk
  if(this.wWalk<0){const over=-this.wWalk;pose.body.r+=22*this.wSide*over;pose.head.r-=10*over;pose.armL.r-=40*over;pose.armR.r-=40*over}
  if(this.wTalk>0){const tp=this.talk.pose(dt);mixInto(pose,tp,this.wTalk,['head','armL','armR','handL','handR','mouth','foreL','foreR'])}
  if(this.waveT>=0){const W=wavePose(this.waveT,this.waveSide);mixInto(pose,W.pose,W.w,['body','head','armL','armR','handL','handR']);
    this.waveT+=dt;if(this.waveT>2.8)this.waveT=-1}
  // turn: the card flips through edge-on (scale x through 0), like a paper figure turned in the hand
  if(this.flipT<1){this.flipT=Math.min(1,this.flipT+dt/0.22);this.flip=-this.flipTo*Math.cos(Math.PI*smooth(this.flipT));
    pose.body.y-=1.5*Math.sin(Math.PI*this.flipT)}
  else this.flip=this.flipTo;
  this.tailSway(pose,dt,clamp(this.wWalk,0,1));   // MORE
  this.pose=pose;
  return pose;
};
// MORE: the tail sways about its root, slowly while standing and a little faster and wider while walking; a second, slower wave keeps it from ticking like a clock
Animator.prototype.tailSway=function(pose,dt,w){
  if(!this.hasTail)return;
  const o=this.o;
  this.tailPh+=dt*TAU*(o.tailF0+(o.tailF1-o.tailF0)*w);
  pose.tail.r=o.tailAmp*((1+0.25*w)*Math.sin(this.tailPh)+0.3*Math.sin(this.tailPh*0.37+1.3));
};
Animator.prototype.wave=function(side){this.waveT=0;this.waveSide=side||'R'};
Animator.prototype.turnTo=function(dir){if(dir!==this.flipTo){this.flipTo=dir;this.flipT=0}};

G.PaperRig=PaperRig; G.PaperAnimator=Animator; G.paperPoseToRig=poseToRig; G.paperGaitParams=gaitParams;
G.paperWalkPose=walkPose; G.paperWavePose=wavePose; G.PaperIdle=IdleState; G.PaperTalk=TalkState; G.paperZeroPose=zeroPose;
G.PAPER_DEFAULT_OPT=DEFAULT_OPT;
})(typeof window!=='undefined'?window:globalThis);
