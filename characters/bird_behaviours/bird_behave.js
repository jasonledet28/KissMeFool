/*BIRD_BEHAVE*/
// ---- bird personalities (agent_bird_behave). A bird listed in BIRD_ACTS has a behaviour of its own instead of the scribble scatter:
// one small state machine per bird, one act at a time, a cooldown after each act, and at most BH_TUNE.maxActs birds acting at once.
// While a bird acts, its behaviour moves it (birdBehave returns true and updatePigeon does nothing else); while it idles it walks, pecks
// and looks around as every bird does. The rig is posed by birdRigAnim as before; a behaviour only adds to it through the overlay b.bh.o
// (head, wings, legs, a hop, a turn of the whole card) and never past the pose-test angles. Nothing is drawn: the emotes above a bird are
// the people's own emote drawings (the kit cells of the character atlas), shown on up to three shared cards.
// Every number is in BH_TUNE. Distances are units (1 unit = 1.4 m), times are seconds, angles are degrees unless a name ends in Rad.
const BIRD_ACTS={4:'spike',19:'ace',13:'tuft',12:'flora',6:'specs',14:'confetti',11:'hoot',3:'stripes'};
const BH_TUNE={
  maxActs:3,            // birds that may act at the same time
  leash:6,              // a bird with a home wanders this far from it
  hopT:0.35,            // seconds of one hop
  dodgeT:0.5,           // a bird takes off from a car, bike or board only if it would be hit within this many seconds
  dodgePad:0.25,        // and only if it stands within this much of the vehicle's swept box
  dodgeCool:4,          // cooldown of a behaviour after its bird had to dodge
  dodgeFly:[0.6,0.8,1.0,1.2],   // seconds of the dodge flight that are tried (5 units a second); 1.6, today's scatter, if none lands on walkable ground
  emotePx:230,          // emote drawing pixels per unit (a star is 55 px = 0.24 units)
  emoteT:1.0,           // seconds an emote shows
  spike:{warn:5,rage:3,charge:1.5,stop:0.9,chargeLen:0.8,backV:2.4,hops:4,hopH:0.4,pause:0.5,flapHz:7,jut:0.5,puff:6,rest:2.5,cool:8},
  ace:{near:4,goggles:0.35,awayV:5,awayT:1.6,awayH:4,bankT:2,bankR:3,backH:3,back:0.4,side:0.9,up:0.7,followV:5,followT:12,
    circleR:0.75,circleT:2.6,stillLand:3,landAt:1,landT:4,saluteT:0.9,homeV:4,homeH:1.5,cool:30},
  tuft:{near:5,leave:6,stand:2,runV:1.8,showT:0.5,watchT:1.5,watchTilt:0.83,gags:3,shakeDeg:14,shakeHz:7,crook:7,sillyV:0.8,rockRad:0.2,
    peekPx:20,fallLift:0.12,bowRad:0.3,droopPx:8,droopT:2,homeV:0.7,coolBow:40,coolDroop:15},
  flora:{near:7,dist:5,distStill:4,stillT:5,slack:0.15,maxV:1.5,far:9,maxT:25,homeV:0.7,cool:15},
  specs:{near:6,noticeT:0.8,walkV:0.9,stand:1,min:0.7,stillT:3,followT:4,followV:1.5,watchT:1.5,cool:25},
  confetti:{near:7,runV:2,stand:0.6,hops:3,hopH:0.3,circleR:0.5,circleT:2,besideT:3,besideV:1.6,cool:40},
  hoot:{zNear:14,zEvery:4,ear:4,both:2,earDeg:12,upDeg:10,twitchEvery:1.3,turnRad:1.2,stillT:3,waveK:0.36,waveT:1.6,homeV:0.6},
  stripes:{near:5,creepV:0.9,gap:2.5,gapMin:2,nod:1,maxT:20,maxD:10,lose:9,cool:30}
};
const SCR={x:0,z:0,sp:0,hx:0,hz:-1,still:0,init:false};   // the scribble: speed, the way it last walked, seconds it has stood still
const BH_SLIDE=[0.7,-0.7,1.4,-1.4,2.1,-2.1];
let bhActive=0;
function bhHop(u){return u<=0||u>=1?0:4*u*(1-u)}
function bhEase(u){u=clamp(u,0,1);return u*u*(3-2*u)}
function bhFace(b){b.dir=Math.atan2(P.x-b.x,P.z-b.z)}
function bhSet(s,st){s.st=st;s.t=0}
// one step of len along (ux,uz) if the ground there can be walked on; with slide, the nearest free direction either side is tried
function bhStep(b,ux,uz,len,slide){
  let nx=b.x+ux*len, nz=b.z+uz*len;
  if(walkable(nx,nz)){b.x=nx;b.z=nz;return true}
  if(slide)for(const a of BH_SLIDE){
    const c=Math.cos(a), s=Math.sin(a);
    nx=b.x+(ux*c-uz*s)*len;nz=b.z+(ux*s+uz*c)*len;
    if(walkable(nx,nz)){b.x=nx;b.z=nz;return true}
  }
  return false;
}
// walk to a point; true when within r of it (or when the way has been blocked for too long)
function bhWalkTo(b,s,tx,tz,v,dt,r){
  const dx=tx-b.x, dz=tz-b.z, d=Math.hypot(dx,dz);
  if(d<=r||s.t>25)return true;
  b.dir=Math.atan2(dx,dz);
  bhStep(b,dx/d,dz/d,Math.min(d,v*dt),true);
  return false;
}
function bhStart(b,s,st,free){
  if(!free){if(bhActive>=BH_TUNE.maxActs)return false;bhActive++;s.counted=true}
  s.st=st;s.t=0;s.on=true;b.rg.act='bh';
  return true;
}
function bhEnd(b,s,cool){
  if(s.counted){bhActive--;s.counted=false}
  const g=b.rg;
  s.st='idle';s.t=0;s.on=false;s.cool=cool||0;
  g.act='walk';g.at=0;g.actT=1+g.r()*3;b.t=1.5+g.r()*2;
  b.dir+=Math.PI*(0.6+0.8*g.r());                        // it was facing the scribble: it walks on some other way, not into it
  for(const n of s.extra){const q=g.pr.pose[n];if(q){q.r=0;q.x=0;q.y=0}}
}
// homes: a fixed spot for the birds whose behaviour needs a place, the spawn spot for Flora; the others have none. No random numbers are drawn.
function birdBehaveInit(){
  const find=(x,z,dx,dz)=>{for(let k=0;k<80;k++){const px=x+dx*k*0.5,pz=z+dz*k*0.5;if(walkable(px,pz))return{x:px,z:pz}}return null};
  for(const b of pigeons){
    const id=BIRD_ACTS[b.k];
    if(!id)continue;
    const s=b.bh={id,st:'idle',t:0,cool:0,on:false,counted:false,home:null,extra:[],
      o:{head:0,w0:0,w1:0,legL:0,legR:0,bodyY:0,hop:0,rot:0,spin:1}};
    if(id==='tuft'){s.home=find(START.x+9,START.z,1,0);s.extra=['broccoli']}                 // on the first sidewalk, a short walk east of the start
    else if(id==='hoot'){s.home=find(CEM_CX+6,GZ1+1.9,0,-1);s.extra=['ear_left','ear_right']}  // the sidewalk of the last street, across the road from the cemetery (birds stay inside the street grid)
    else if(id==='flora')s.home={x:b.x,z:b.z};
    if(s.home&&id!=='flora'){b.x=s.home.x;b.z=s.home.z}
  }
}
// ---- emotes above a bird: the people's emote drawings, on three shared cards ----
const BIRD_EMO={pool:[],geo:{},J:null,T:null};
function birdEmote(b,name,dur){
  const E=BIRD_EMO;
  if(!E.J){
    const k=Object.keys(RIGS).find(i=>RIGS[i].rig&&RIGS[i].rig.kit&&RIGS[i].rig.kit.emotes&&RIGS[i].rig.parts['k_em_'+name]);
    if(k===undefined)return;
    E.J=RIGS[k].rig;E.T=rigTexture(RIGS[k].atlas);
  }
  const p=E.J.parts['k_em_'+name];
  if(!p||!E.T.ready)return;
  let e=E.pool.find(q=>q.b===b)||E.pool.find(q=>!q.b);
  if(!e){
    if(E.pool.length>=3)return;
    const mat=new THREE.MeshBasicMaterial({map:E.T.tex,transparent:true,alphaTest:0.05,depthWrite:false,side:THREE.DoubleSide});
    e={m:new THREE.Mesh(undefined,mat),b:null,name:'',t:0,dur:1};
    e.m.renderOrder=3;e.m.visible=false;scene.add(e.m);E.pool.push(e);
  }
  let g=E.geo[name];
  if(!g){
    const [x,y,w,h]=p.uv, W=E.J.atlas.w, H=E.J.atlas.h, S=BH_TUNE.emotePx;
    g=E.geo[name]=new THREE.PlaneGeometry(w/S,h/S);
    const u0=x/W, u1=(x+w)/W, v0=1-y/H, v1=1-(y+h)/H;
    g.attributes.uv.array.set([u0,v0, u1,v0, u0,v1, u1,v1]);
  }
  e.m.geometry=g;e.b=b;e.name=name;e.t=0;e.dur=dur||BH_TUNE.emoteT;
}
function birdEmotesUpdate(dt){
  for(const e of BIRD_EMO.pool){
    if(!e.b)continue;
    e.t+=dt;
    const u=e.t/e.dur, b=e.b;
    if(u>=1){e.b=null;e.m.visible=false;continue}
    // as the people's: pops in, drifts up a little and fades
    const pop=e.t<0.18?1.25*Math.sin(Math.PI/2*e.t/0.18):1+0.25*Math.exp(-(e.t-0.18)*14);
    e.m.visible=true;
    e.m.position.set(b.m.position.x,b.m.position.y+BIRD_RIGS[b.k].H+0.16+0.05*u,b.m.position.z);
    e.m.lookAt(cam.position.x,e.m.position.y,cam.position.z);
    e.m.scale.set(pop,pop,1);
    if(e.name!=='zzz')e.m.rotateZ(0.07*Math.sin(e.t*9)*Math.exp(-e.t*4));
    e.m.material.opacity=u>0.7?1-(u-0.7)/0.3:1;
  }
}
// ---- cars, bikes and boards: a bird takes off only when one is about to hit it (owner's rule), not whenever one is near ----
function birdsDodge(){
  const T=BH_TUNE.dodgeT, pad=BH_TUNE.dodgePad;
  const one=(alongX,fixed,s,dir,v,hA,hC)=>{
    if(v<0.3)return;
    for(const b of pigeons){
      if(b.flee>0||b.h>0.6)continue;
      const across=(alongX?b.z:b.x)-fixed;
      if(Math.abs(across)>hC+pad)continue;
      const ahead=((alongX?b.x:b.z)-s)*dir;
      if(ahead<-hA||ahead>hA+v*T+pad)continue;
      // out of the way, to the side it is already on
      const sd=across>=0?1:-1;
      b.dir=alongX?(sd>0?0:Math.PI):(sd>0?Math.PI/2:-Math.PI/2);
      b.flee=1.6;                                   // today's flight, cut short if a shorter one ends on ground it can walk on (the sidewalk)
      for(const t of BH_TUNE.dodgeFly){if(walkable(b.x+Math.sin(b.dir)*5*t,b.z+Math.cos(b.dir)*5*t)){b.flee=t;break}}
    }
  };
  for(const c of cars)if(!c.away)one(c.alongX,c.fixed,c.s,c.dir,c.v,c.hA,c.hC);
  for(const c of bikes)if(!c.away)one(false,c.fixed,c.s,c.dir,c.vNow===undefined?c.v:c.vNow,c.hA,c.hC);
  for(const r of boarders)one(r.alongX,r.fixed,r.s,r.dir,r.v,0.3,0.2);
}
// once a frame, in place of the old two lines: the scribble's motion, the scatter of the birds without a behaviour, the dodge, the birds, the emotes
function birdsFrame(dt){
  if(!SCR.init){SCR.init=true;SCR.x=P.x;SCR.z=P.z;birdBehaveInit()}
  const dx=P.x-SCR.x, dz=P.z-SCR.z, d=Math.hypot(dx,dz);
  const sp=dt>0&&d<1?d/dt:0;                       // a jump of a unit in one frame is a restart, not a walk
  SCR.sp+=(sp-SCR.sp)*Math.min(1,dt*10);
  if(sp>0.2){SCR.still=0;SCR.hx=dx/d;SCR.hz=dz/d}else SCR.still+=dt;
  SCR.x=P.x;SCR.z=P.z;
  scatterBirdsNear(P);
  birdsDodge();
  for(const b of pigeons)updatePigeon(b,dt);
  birdEmotesUpdate(dt);
}
// true while the bird's own behaviour has moved and drawn it this frame
function birdBehave(b,dt){
  const s=b.bh, o=s.o;
  if(b.flee>0||(!s.on&&b.h>0.05)){if(s.on)bhEnd(b,s,BH_TUNE.dodgeCool);return false}     // dodging a car: the game's own flight wins
  s.cool-=dt;s.t+=dt;
  o.head=0;o.w0=0;o.w1=0;o.legL=0;o.legR=0;o.bodyY=0;o.hop=0;o.rot=0;o.spin=1;
  const d=Math.hypot(P.x-b.x,P.z-b.z)||1e-6;
  BH_RUN[s.id](b,s,o,d,dt);
  if(!s.on){
    // idle: the walk of every bird, kept on the leash of its home
    if(s.home){const hx=s.home.x-b.x, hz=s.home.z-b.z;if(Math.hypot(hx,hz)>BH_TUNE.leash-1.5){b.dir=Math.atan2(hx,hz);b.t=1.2}}
    return false;
  }
  b.x=clamp(b.x,WX0+2,XE-2);b.z=clamp(b.z,GZ0-2,GZ1+2);
  b.m.position.set(b.x,surfaceY(b.x,b.z)+b.h,b.z);
  faceCamera(b.m,Math.sin(b.dir),Math.cos(b.dir));
  animPigeon(b,dt);
  return true;
}
const BH_RUN={
  // Spike: faces you, flaps both wings and jumps up and down; gives ground rather than touch you; never flies away
  spike(b,s,o,d,dt){
    const T=BH_TUNE.spike;
    if(s.st==='idle'){if(s.cool<=0&&d<T.warn&&bhStart(b,s,'warn')){s.ax=b.x;s.az=b.z;s.first=true;s.charged=false;s.rt=0}return}
    if(s.st!=='win'||s.t<BH_TUNE.hopT)bhFace(b);
    if(s.st==='warn'){
      o.head=T.jut*bhEase(s.t/0.25);
      if(d<T.rage)bhSet(s,'rage');else if(d>T.warn+0.5)bhSet(s,'win');
    }else if(s.st==='rage'){
      s.rt+=dt;o.head=T.jut;
      const per=T.hops*BH_TUNE.hopT+T.pause, u=s.t%per;
      if(u<T.hops*BH_TUNE.hopT){o.hop=T.hopH*bhHop((u%BH_TUNE.hopT)/BH_TUNE.hopT);o.w0=o.w1=0.5-0.5*Math.cos(TAU*T.flapHz*s.t)}
      else o.w0=o.w1=0.25;
      if(s.first){s.first=false;birdEmote(b,'burst',1)}
      if(d>T.warn)bhSet(s,'win');
      else if(s.rt>T.puff){bhSet(s,'tired');birdEmote(b,'drops',1.2)}
      else if(d<T.charge&&!s.charged&&d>T.stop+0.3){s.charged=true;bhSet(s,'charge');s.cl=Math.min(T.chargeLen,d-T.stop-0.15)}
    }else if(s.st==='charge'){
      // one short rush at you, stopping short, then hops back to its spot
      s.rt+=dt;o.head=T.jut;o.w0=o.w1=0.5-0.5*Math.cos(TAU*T.flapHz*s.t);
      if(s.t<0.25){if(d>T.stop+0.1)bhStep(b,(P.x-b.x)/d,(P.z-b.z)/d,Math.min(s.cl/0.25*dt,d-T.stop-0.1),false)}
      else{
        const bx=s.ax-b.x, bz=s.az-b.z, bd=Math.hypot(bx,bz);
        o.hop=0.2*bhHop(((s.t-0.25)%BH_TUNE.hopT)/BH_TUNE.hopT);
        if(bd<0.05||s.t>1.6)bhSet(s,'rage');else bhStep(b,bx/bd,bz/bd,Math.min(bd,2*dt),false);
      }
    }else if(s.st==='tired'){
      // out of puff: wings down, glaring
      o.head=T.jut*0.4;o.bodyY=1.5*Math.sin(s.t*9);
      if(d>T.warn)bhSet(s,'win');else if(s.t>T.rest){bhSet(s,'rage');s.rt=0}
    }else if(s.st==='win'){
      // one last hop, then two hard pecks at the ground, as if it had won
      const t=s.t-BH_TUNE.hopT;
      if(t<0){o.hop=T.hopH*bhHop(s.t/BH_TUNE.hopT);o.w0=o.w1=0.6}
      else if(t<1.0){const u=(t%0.5)/0.5;o.head=0.75*(u<0.3?u/0.3:u<0.45?1:1-bhEase((u-0.45)/0.55))}
      else{bhEnd(b,s,T.cool);return}
    }
    // never closer than the stop distance: it backs off, still facing you
    const d2=Math.hypot(P.x-b.x,P.z-b.z)||1e-6;
    if(d2<T.stop){bhStep(b,(b.x-P.x)/d2,(b.z-P.z)/d2,Math.min(T.stop-d2,T.backV*dt),true);s.ax=b.x;s.az=b.z}
  },
  // Ace: flies away, loops back, flies at your shoulder, lands beside you, salutes, flies back to where it took off
  ace(b,s,o,d,dt){
    const T=BH_TUNE.ace;
    if(s.st==='idle'){if(s.cool<=0&&d<T.near&&bhStart(b,s,'goggles')){s.hx=b.x;s.hz=b.z;birdEmote(b,'exclaim',1)}return}
    const fly=(tx,tz,v)=>{const dx=tx-b.x,dz=tz-b.z,r=Math.hypot(dx,dz);if(r<1e-4)return 0;const st=Math.min(r,v*dt);b.x+=dx/r*st;b.z+=dz/r*st;if(st>0.4*dt)b.dir=Math.atan2(dx,dz);return r-st};
    const rise=(h,v)=>{b.h+=clamp(h-b.h,-v*dt,v*dt)};
    const rx=-SCR.hz, rz=SCR.hx;                       // the scribble's right-hand side
    const fx=P.x-SCR.hx*T.back+rx*T.side, fz=P.z-SCR.hz*T.back+rz*T.side;   // the place at its shoulder
    if(s.st==='goggles'){
      bhFace(b);o.head=Math.sin(Math.PI*Math.min(1,s.t/T.goggles));
      if(s.t>=T.goggles){bhSet(s,'away');b.dir=Math.atan2(b.x-P.x,b.z-P.z);s.turn=b.rg.r()<0.5?1:-1}
    }else if(s.st==='away'){
      b.x+=Math.sin(b.dir)*T.awayV*dt;b.z+=Math.cos(b.dir)*T.awayV*dt;rise(T.awayH,4);
      if(s.t>=T.awayT)bhSet(s,'bank');
    }else if(s.st==='bank'){
      // a wide half circle, coming down a little
      const w=Math.PI/T.bankT;
      b.dir+=s.turn*w*dt;b.x+=Math.sin(b.dir)*T.bankR*w*dt;b.z+=Math.cos(b.dir)*T.bankR*w*dt;rise(T.backH,1);
      if(s.t>=T.bankT)bhSet(s,'back');
    }else if(s.st==='back'){
      const r=fly(fx,fz,T.followV), far=Math.abs(clamp(fx,WX0+2,XE-2)-fx)+Math.abs(clamp(fz,GZ0-2,GZ1+2)-fz);
      rise(r>4?T.backH:T.up,2);
      if(far>1.5||s.t>10)bhSet(s,'home');
      else if(r<0.4){bhSet(s,'follow');s.ca=Math.atan2(b.x-P.x,b.z-P.z)}
    }else if(s.st==='follow'){
      rise(T.up,2);
      let tx=fx, tz=fz;
      if(SCR.still>0.6){s.ca+=TAU/T.circleT*dt;tx=P.x+T.circleR*Math.sin(s.ca);tz=P.z+T.circleR*Math.cos(s.ca)}   // you stopped: it circles over you
      else s.ca=Math.atan2(b.x-P.x,b.z-P.z);
      const r=fly(tx,tz,Math.min(T.followV,0.4+Math.hypot(tx-b.x,tz-b.z)*4));
      if(SCR.still<=0.6&&r<0.3)b.dir=Math.atan2(SCR.hx,SCR.hz);
      const far=Math.abs(clamp(fx,WX0+2,XE-2)-fx)+Math.abs(clamp(fz,GZ0-2,GZ1+2)-fz);
      if(far>1.5)bhSet(s,'home');
      else if(SCR.still>T.stillLand||s.t>T.followT){
        // a place to land, a unit from you
        s.long=SCR.still>T.stillLand;s.lx=null;
        const a0=Math.atan2(b.x-P.x,b.z-P.z);
        for(const rr of [T.landAt,1.5,2.2]){for(let k=0;k<8&&s.lx===null;k++){const a=a0+(k%2?-1:1)*Math.ceil(k/2)*0.8,x=P.x+rr*Math.sin(a),z=P.z+rr*Math.cos(a);if(walkable(x,z)){s.lx=x;s.lz=z}}}
        bhSet(s,s.lx===null?'home':'land');
      }
    }else if(s.st==='land'){
      const r=fly(s.lx,s.lz,3);
      rise(r>0.6?0.5:0,1.5);
      if(r<0.05&&b.h<=0){b.h=0;bhSet(s,'landed')}
    }else if(s.st==='landed'){
      bhFace(b);o.head=-0.4*bhEase(s.t/0.3);            // looks up at you
      if(s.t>(s.long?T.landT:1.2)||d>3)bhSet(s,'salute');
    }else if(s.st==='salute'){
      bhFace(b);o.head=-0.4;
      o.w0=bhEase(s.t/0.2)*bhEase((T.saluteT-s.t)/0.25);
      if(s.t>=T.saluteT)bhSet(s,'home');
    }else if(s.st==='home'){
      const r=fly(s.hx,s.hz,T.homeV);
      rise(r>1.2?T.homeH:0,2);
      if(r<0.05&&b.h<=0){b.h=0;bhEnd(b,s,T.cool)}
    }
  },
  // Tuft, the one with the big hair: runs up, does three different gags, bows; droops if you walk off in the middle
  tuft(b,s,o,d,dt){
    const T=BH_TUNE.tuft, g=b.rg, hair=g.pr.pose.broccoli;
    hair.r=0;hair.y=0;
    if(s.st==='idle'){if(s.cool<=0&&d<T.near&&bhStart(b,s,'run')){s.n=0;s.done=[]}return}
    const acting=s.st==='run'||s.st==='show'||s.st==='gag'||s.st==='watch';
    if(acting&&d>T.leave){bhSet(s,'droop');birdEmote(b,'drops',1.2)}
    const nextGag=()=>{
      const all=['hairshake','tada','sillywalk','pratfall','peekaboo'].filter(n=>s.done.indexOf(n)<0);
      s.gag=s.queue&&s.queue.length?s.queue.shift():all[Math.floor(g.r()*all.length)];
      s.done.push(s.gag);bhSet(s,'gag');s.star=false;
      s.px=-(P.z-b.z)/d;s.pz=(P.x-b.x)/d;               // across your line of sight, for the silly walk
    };
    if(s.st==='run'){
      // to a spot two units from you
      if(d<=T.stand+0.1||s.t>5||!bhStep(b,(P.x-b.x)/d,(P.z-b.z)/d,Math.min(d-T.stand,T.runV*dt),true))bhSet(s,'show');
      bhFace(b);
    }else if(s.st==='show'){
      bhFace(b);o.w0=o.w1=Math.sin(Math.PI*Math.min(1,s.t/T.showT));
      if(s.t>=T.showT)nextGag();
    }else if(s.st==='gag'){
      bhFace(b);
      if(BH_GAG[s.gag](b,s,o,hair,T,dt)){s.n++;bhSet(s,'watch')}
    }else if(s.st==='watch'){
      // did you laugh? leans, head tipped, hair still
      bhFace(b);o.head=T.watchTilt*bhEase(s.t/0.25)*bhEase((T.watchT-s.t)/0.25);
      if(s.t>=T.watchT){
        if(s.n>=T.gags){bhSet(s,'bow');birdEmote(b,'star',1.2)}
        else if(d>T.stand+1.5)bhSet(s,'run');
        else nextGag();
      }
    }else if(s.st==='bow'){
      // the proud bow: head and body tip, the hair flops, wings out
      const e=bhEase(s.t/0.3)*bhEase((1.5-s.t)/0.4);
      bhFace(b);o.rot=-T.bowRad*e;o.head=e;hair.r=10*e;o.w0=o.w1=e;
      if(s.t>=1.5)bhSet(s,'hop');
    }else if(s.st==='hop'){
      o.hop=0.3*bhHop(s.t/BH_TUNE.hopT);o.w0=o.w1=0.5;
      if(s.t>=BH_TUNE.hopT){b.rg.land=0;s.endCool=T.coolBow;bhSet(s,'home')}
    }else if(s.st==='droop'){
      const e=bhEase(s.t/0.4);
      hair.y=T.droopPx*e;o.head=T.watchTilt*e;
      if(s.t>=T.droopT){s.endCool=T.coolDroop;bhSet(s,'home')}
    }else if(s.st==='home'){
      if(s.endCool===T.coolDroop){hair.y=T.droopPx*(1-bhEase(s.t/1.5));o.head=T.watchTilt*0.5*(1-bhEase(s.t/1.5))}
      if(bhWalkTo(b,s,s.home.x,s.home.z,T.homeV,dt,1.5))bhEnd(b,s,s.endCool);
    }
  },
  // Flora: keeps five units from you, whatever you do
  flora(b,s,o,d,dt){
    const T=BH_TUNE.flora;
    if(s.st==='idle'){if(s.cool<=0&&d<T.near&&bhStart(b,s,'keep'))s.kt=0;return}
    if(s.st==='keep'){
      s.kt+=dt;bhFace(b);
      const D=SCR.still>T.stillT?T.distStill:T.dist, e=d-D;
      if(Math.abs(e)>T.slack){const sg=e>0?1:-1;bhStep(b,sg*(P.x-b.x)/d,sg*(P.z-b.z)/d,Math.min(Math.abs(e)-T.slack*0.5,T.maxV*dt),sg<0)}
      else if(SCR.still>0.4)o.legL=bhEase((SCR.still-0.4)*2.5);       // you stopped: she stands on one leg
      if(d>T.far||s.kt>T.maxT)bhSet(s,'home');
    }else if(bhWalkTo(b,s,s.home.x,s.home.z,T.homeV,dt,1.2))bhEnd(b,s,T.cool);
  },
  // Specs: walks up to study you, head to one side and then the other
  specs(b,s,o,d,dt){
    const T=BH_TUNE.specs;
    if(s.st==='idle'){if(s.cool<=0&&d<T.near&&bhStart(b,s,'notice')){birdEmote(b,'question',1);s.tt=0}return}
    bhFace(b);
    const tilt=t=>{const c=t%2.4;return c<1.2?bhEase(c/0.2)*bhEase((1.2-c)/0.2):-bhEase((c-1.2)/0.2)*bhEase((2.4-c)/0.2)};
    if(s.st==='notice'){if(s.t>=T.noticeT)bhSet(s,'approach')}
    else if(s.st==='approach'){
      if(d<=T.stand)bhSet(s,'tilt');
      else if(s.t>12||d>T.near+4){bhEnd(b,s,T.cool);return}
      else bhStep(b,(P.x-b.x)/d,(P.z-b.z)/d,Math.min(d-T.stand+0.02,T.walkV*dt),true);
    }else if(s.st==='tilt'){
      s.tt+=dt;o.head=tilt(s.t);
      const c=s.t%2.4;
      if(c>2.0&&s.t>2.4)bhStep(b,-(P.z-b.z)/d,(P.x-b.x)/d,0.3/0.4*dt,false);      // one step to the side between looks
      if(SCR.still>T.stillT&&s.tt>2.4){bhSet(s,'gotit');birdEmote(b,'exclaim',1)}
      else if(SCR.sp>0.5&&d>T.stand+0.5)bhSet(s,'follow');
      else if(s.tt>14)bhSet(s,'watch');
    }else if(s.st==='follow'){
      o.head=tilt(s.t+s.tt);
      if(d>T.stand+0.2)bhStep(b,(P.x-b.x)/d,(P.z-b.z)/d,Math.min(d-T.stand,T.followV*dt),true);
      if(s.t>=T.followT)bhSet(s,'watch');
    }else if(s.st==='gotit'){
      // it has worked you out: a small hop, then two pecks as if writing it down
      const t=s.t-BH_TUNE.hopT;
      if(t<0)o.hop=0.2*bhHop(s.t/BH_TUNE.hopT);
      else if(t<1.0){const u=(t%0.5)/0.5;o.head=u<0.3?u/0.3:u<0.45?1:1-bhEase((u-0.45)/0.55)}
      else{bhEnd(b,s,T.cool);return}
    }else if(s.st==='watch'){if(s.t>=T.watchT){bhEnd(b,s,T.cool);return}}
    if(d<T.min)bhStep(b,(b.x-P.x)/d,(b.z-P.z)/d,Math.min(T.min-d,2*dt),true);
  },
  // Confetti: the big hello. Runs at you, three hops with a heart, once round you, a few steps beside you
  confetti(b,s,o,d,dt){
    const T=BH_TUNE.confetti, H=BH_TUNE.hopT;
    if(s.st==='idle'){if(s.cool<=0&&d<T.near&&bhStart(b,s,'hello'))birdEmote(b,'exclaim',0.9);return}
    if(s.st==='hello'){bhFace(b);o.hop=T.hopH*bhHop(s.t/H);if(s.t>=0.5)bhSet(s,'run')}
    else if(s.st==='run'){
      bhFace(b);
      if(d<=T.stand+0.05||s.t>8)bhSet(s,'hops');
      else bhStep(b,(P.x-b.x)/d,(P.z-b.z)/d,Math.min(d-T.stand,T.runV*dt),true);
    }else if(s.st==='hops'){
      const per=H+0.12, k=Math.floor(s.t/per), u=(s.t-k*per)/H;
      bhFace(b);o.hop=T.hopH*bhHop(u);
      if(k%2)o.spin=-1;                                      // turns the other way between hops
      if(k===1&&!s.heart){s.heart=true;birdEmote(b,'heart',1.2)}
      if(k>=T.hops){s.heart=false;bhSet(s,'circle');s.a=Math.atan2(b.x-P.x,b.z-P.z);s.r=Math.max(T.circleR,Math.min(d,1))}
    }else if(s.st==='circle'){
      s.a+=TAU/T.circleT*dt;
      const tx=P.x+s.r*Math.sin(s.a), tz=P.z+s.r*Math.cos(s.a), dx=tx-b.x, dz=tz-b.z, r=Math.hypot(dx,dz);
      if(r>1e-4){b.dir=Math.atan2(dx,dz);bhStep(b,dx/r,dz/r,Math.min(r,4*dt),false)}
      if(s.t>=T.circleT)bhSet(s,'beside');
    }else if(s.st==='beside'){
      const tx=P.x-SCR.hz*T.stand, tz=P.z+SCR.hx*T.stand, dx=tx-b.x, dz=tz-b.z, r=Math.hypot(dx,dz);
      if(r>0.08){b.dir=Math.atan2(dx,dz);bhStep(b,dx/r,dz/r,Math.min(r,T.besideV*dt),true)}else b.dir=Math.atan2(SCR.hx,SCR.hz);
      if(s.t>=T.besideT)bhSet(s,'watch');
    }else if(s.st==='watch'){
      bhFace(b);o.hop=T.hopH*bhHop((s.t-0.8)/H);
      if(s.t>=1.5)bhEnd(b,s,T.cool);
    }
  },
  // Hoot: asleep at home. One ear twitches when you come near; both go up and it turns to keep you in view when you are very near
  hoot(b,s,o,d,dt){
    const T=BH_TUNE.hoot, q=b.rg.pr.pose, eL=q.ear_left, eR=q.ear_right;
    if(s.st==='idle'){bhStart(b,s,Math.hypot(s.home.x-b.x,s.home.z-b.z)>0.6?'home':'sleep',true);s.z=1;s.up=0;s.clock=0;s.tw=0;s.wave=-1;s.look=b.dir}
    if(s.st==='home'){if(bhWalkTo(b,s,s.home.x,s.home.z,T.homeV,dt,0.3)){bhSet(s,'sleep');s.look=b.dir}return}
    s.clock+=dt;
    o.bodyY=1.2*Math.sin(s.clock*1.4);                        // breathing
    if(d<T.zNear&&(s.z-=dt)<=0){birdEmote(b,'zzz',2.2);s.z=T.zEvery}
    let tw=0;
    if(d<T.both){
      s.up=Math.min(1,s.up+dt*4);
      let da=Math.atan2(P.x-b.x,P.z-b.z)-s.look;da=Math.atan2(Math.sin(da),Math.cos(da));
      s.look+=clamp(da,-T.turnRad*dt,T.turnRad*dt);
      if(SCR.still>T.stillT&&s.wave<0&&!s.waved){s.wave=0;s.waved=true}
    }else{
      s.up=Math.max(0,s.up-dt*3);s.waved=false;
      if(d<T.ear){s.tw+=dt;const u=s.tw%T.twitchEvery;if(u<0.4)tw=T.earDeg*Math.sin(TAU*5*u)*(1-u/0.4)}else s.tw=0;
    }
    if(s.wave>=0){s.wave+=dt;o.w0=T.waveK*Math.sin(Math.PI*Math.min(1,s.wave/T.waveT));if(s.wave>=T.waveT)s.wave=-1}   // a wave, of sorts
    if(SCR.still<=0.2)s.waved=false;
    b.dir=s.look;
    eL.r=-T.upDeg*s.up+tw;eR.r=T.upDeg*s.up;
  },
  // Stripes: red light, green light. Creeps after you while you walk away; freezes, one leg up, the moment you stop
  stripes(b,s,o,d,dt){
    const T=BH_TUNE.stripes;
    if(s.st==='idle'){if(s.cool<=0&&d<T.near&&bhStart(b,s,'still')){s.ft=0;s.sx=b.x;s.sz=b.z;s.leg=0}return}
    if(s.st==='nod'){o.head=Math.sin(Math.PI*Math.min(1,s.t/0.8));if(s.t>=0.8)bhEnd(b,s,T.cool);return}
    const away=SCR.sp>0.4&&((b.x-P.x)*SCR.hx+(b.z-P.z)*SCR.hz)<0;     // you are walking, and it is behind you
    if(d<T.nod&&s.ft>0){bhSet(s,'nod');return}
    if(away&&d>T.gapMin){
      s.st='creep';s.ft+=dt;s.leg=1;b.dir=Math.atan2(P.x-b.x,P.z-b.z);
      if(d>T.gap)bhStep(b,(P.x-b.x)/d,(P.z-b.z)/d,Math.min(d-T.gap,T.creepV*dt),true);
    }else{s.st='still';if(SCR.sp<0.4)o.legL=s.leg}
    if(s.ft>T.maxT||Math.hypot(b.x-s.sx,b.z-s.sz)>T.maxD||d>T.lose)bhEnd(b,s,T.cool);
  }
};
// Tuft's gags. Each returns true when it is over. s.t = seconds into the gag.
const BH_GAG={
  // the hair alone shakes, settles a little crooked, and a head bob nudges it straight
  hairshake(b,s,o,hair,T){
    const t=s.t;
    if(t<1)hair.r=T.shakeDeg*Math.sin(TAU*T.shakeHz*t)*bhEase(t/0.15)*(1-0.5*t)+T.crook*bhEase((t-0.7)/0.3);
    else if(t<1.45)hair.r=T.crook;
    else{const u=(t-1.45)/0.55;o.head=0.8*Math.sin(Math.PI*Math.min(1,u));hair.r=T.crook*(1-bhEase(u*1.6))}
    return t>=2.0;
  },
  // ducks down, waits, spins round and pops up with both wings out and a star
  tada(b,s,o,hair,T){
    const t=s.t;
    if(t<1.0){const e=bhEase(t/0.2);o.bodyY=4*e;o.head=0.9*e;if(t>0.16)o.spin=-1}
    else if(t<1.35){o.spin=-Math.cos(TAU*(t-1.0)/0.35);o.bodyY=4*(1-(t-1.0)/0.35);o.head=0.9*(1-(t-1.0)/0.35)}
    else{
      if(!s.star){s.star=true;birdEmote(b,'star',1.2)}
      o.hop=0.25*bhHop((t-1.35)/BH_TUNE.hopT);
      o.w0=o.w1=bhEase((t-1.35)/0.12)*bhEase((2.5-t)/0.25);o.head=-0.4*o.w0;
    }
    return t>=2.5;
  },
  // four big rocking steps across in front of you, and four back
  sillywalk(b,s,o,hair,T,dt){
    const t=s.t, k=Math.sin(TAU*t/0.6);
    if(t<2.4){
      const sg=t<1.2?1:-1;
      bhStep(b,sg*s.px,sg*s.pz,T.sillyV*dt,false);
      o.rot=T.rockRad*k;o.w0=Math.max(0,k);o.w1=Math.max(0,-k);
      o.legL=Math.pow(Math.max(0,k),0.6);o.legR=Math.pow(Math.max(0,-k),0.6);
      hair.r=-6*k;
    }
    return t>=2.7;
  },
  // trips, tips right over, kicks its legs twice, pops upright with wings out
  pratfall(b,s,o,hair,T){
    const t=s.t;
    let a=0;
    if(t<0.15){a=0.2*(t/0.15);o.head=t/0.15}
    else if(t<0.4){const u=(t-0.15)/0.25;a=0.2+(Math.PI/2-0.2)*u*u}
    else if(t<1.5){const u=t-0.4;a=Math.PI/2-0.14*Math.exp(-u*7)*Math.abs(Math.sin(u*16));
      const k=Math.sin(TAU*2*(t-0.5));if(t>0.5){o.legL=Math.max(0,k);o.legR=Math.max(0,-k)}o.w0=o.w1=0.6}
    else if(t<1.72){const u=(t-1.5)/0.22;a=Math.PI/2*(1-bhEase(u))}
    else{o.hop=0.2*bhHop((t-1.72)/BH_TUNE.hopT);o.w0=o.w1=bhEase((t-1.72)/0.1)*bhEase((2.4-t)/0.25)}
    o.rot=-a;o.hop+=T.fallLift*Math.sin(a);
    return t>=2.4;
  },
  // the hair slides down over the eyes, holds, lifts. Twice.
  peekaboo(b,s,o,hair,T){
    const c=s.t%1.3, e=bhEase(c/0.18)*bhEase((1.15-c)/0.15);
    if(s.t<2.6){hair.y=T.peekPx*e;o.w0=o.w1=0.5*e}
    return s.t>=2.7;
  }
};
