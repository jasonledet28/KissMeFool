// ---- RIGGED CHARACTERS (paper rigs): the owner's cut parts, moved by paper_rig.js. No art is drawn here. ----
// RIGS is the whole table of rigs that SHOW in the game: cast key (CH_CAST index) -> {rig: the rig JSON, atlas: the parts atlas as a data URI}.
// A walker whose cast key is in RIGS shows its rig; every other character keeps its baked sprite (charSprite, charPose, animWalker).
// Optional per character: back:'rig' (use the front parts when walking away; the default 'sprite' keeps the baked back drawing,
// because no back parts are cut yet), height (units; default: the height of the character's own baked front drawing), opt (PaperAnimator options).
// RIG_ATLAS_ALL is one atlas shared by the 18 characters cut after the rabbit (shared hands, arms, legs and feet are packed once).
// RIGS_RIDERS holds the rigs that are built and checked but NOT shown yet: the bike and board riders, who need a riding pose first.
// To show one as a walker, move its line into RIGS (and its cast key into WALK_CAST).
const RIG_ATLAS_ALL="/*RIG_ATLAS_ALL*/";
const RIG_ATLAS_RABBIT="/*RIG_ATLAS_RABBIT*/";
// MORE (agent_rig_more): RIG_ATLAS_MORE is one atlas for the 14 townspeople and the 30 cemetery mice (and the kit cells they use).
// RIGS_MICE: cast key -> {views:{front, side?, back?}: one rig JSON per drawn view, atlas, opt}. A mouse with side and back rigs (33-42)
// shows the real view for its heading, picked like the baked sprites (walkerView); one with a front rig only (43-62) walks sideways as a
// paper doll of its front and keeps the baked back drawing when walking away, like the people.
const RIG_ATLAS_MORE="/*RIG_ATLAS_MORE*/";
const RIGS={/*RIG_DATA*/};
const RIGS_RIDERS={/*RIG_DATA_RIDERS*/};
const RIGS_MICE={/*RIG_DATA_MICE*/};
// KIT (agent_kit): each rig json may carry kit parts (rig.parts[nm].k) and a `kit` block: swappable eyes and mouths over the head, bent,
// raised and pointing arms with hand options on the shoulder, and emote cards beside the head. They are the owner's animation asset kit,
// adapted by tools/build_kit.py; every kit part is hidden (scale 0) until RigKit shows it. Both atlases carry the kit cells at x = 512.
const RIG_Z_STEP=0.002;   // units between stacked parts of one card (15 parts = 0.03 units)
// the height the baked sprite stands on screen: its traced front silhouette, in units (256 texels across the 1.4-unit person plane)
function rigSpriteHeight(i,view){   // MORE: view 0 front (default), 1 side, 2 back; a missing view falls back to the front
  const C=typeof CH_CAST!=='undefined'&&CH_CAST[i]&&CH_CAST[i].v, T=C&&(C[view||0]||C[0]);
  if(!T||!T.s)return 1.13;
  let y0=1e9,y1=-1e9;
  for(const p of T.s)for(let k=1;k<p.length;k+=2){if(p[k]<y0)y0=p[k];if(p[k]>y1)y1=p[k]}
  return (y1-y0)/10/256*1.4;
}
// one texture per atlas image, shared by every character that uses it
const RIG_TEX={};
function rigTexture(src){
  let T=RIG_TEX[src];
  if(!T){
    const img=new Image(), tex=new THREE.Texture(img);
    tex.anisotropy=4;
    T=RIG_TEX[src]={tex,ready:false};
    img.onload=()=>{tex.needsUpdate=true;T.ready=true};
    img.src=src;
  }
  return T;
}
// give a character's mesh its rig, if RIGS has one. The mesh stays the same object (talk bubble, collision and the occlusion fade keep
// working on it); only its geometry and material switch between the baked sprite and the rig card.
function rigAttach(m,i,baseS){
  const R=RIGS[i]||RIGS_MICE[i];
  if(!R||typeof PaperRig==='undefined')return m;
  const T=rigTexture(R.atlas), VW=R.views||{front:R.rig}, V={};
  let mat=null;
  ['front','side','back'].forEach((vn,vi)=>{            // MORE: one rig per drawn view; they share the material, and each stands as tall as its own baked view
    const J=VW[vn];if(!J)return;
    const H=R.height||rigSpriteHeight(i,vi), P=J.height/H;
    const pr=new PaperRig(J,T.tex,P,RIG_Z_STEP,mat);
    if(!mat){mat=pr.mesh.material;mat.alphaTest=0.05;mat.depthWrite=true}   // the same as the baked sprites (skMat), so the card sorts and hides like them
    const g=pr.mesh.geometry, hw=Math.max(-J.bounds[0],J.bounds[2])/P*1.5+(J.kit?0.25:0), top=(J.ground_y-J.bounds[1])/P+0.08+(J.kit?0.3:0);   // KIT: room for a raised arm and an emote
    // fixed bounds that hold every pose (arms out, a wave): the occlusion fade and the frustum test read these
    g.boundingBox=new THREE.Box3(new THREE.Vector3(-hw,0,-0.01),new THREE.Vector3(hw,top,0.04));
    g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,top/2,0),Math.hypot(hw,top/2));
    V[vn]={name:vn,pr,P,H,anim:new PaperAnimator(J,Object.assign({pxPerUnit:P,seed:i+1},R.opt||{},(R.vopt&&R.vopt[vn])||{}))};
  });
  const F=V.front;
  const L={key:i,pr:F.pr,P:F.P,H:F.H,anim:F.anim,V,cur:F,T,on:false,baseS:baseS||1,px:null,pz:null,back:R.back||'sprite',faces:R.faces||1};   // MORE: faces -1 = the front drawing is a profile looking to screen left (fish head, dinosaur), so its paper doll is mirrored the other way to look where it walks
  Object.defineProperty(L,'ready',{get(){return T.ready}});
  if(F.pr.rig.kit&&typeof RigKit!=='undefined')L.kit=new RigKit(F.pr.rig,F.pr,i+1);   // KIT (on the front rig)
  m.userData.rig=L;
  return m;
}
// once a frame for a character that may have a rig, after its position is set and faceCamera(m) has run.
// (hx,hz): its heading; talking: its bubble or dialogue is open. The distance it moved is measured here, so the feet follow the
// ground it really covered (a walker held at a crossing, or stopped to talk, idles).
// Returns true when the rig drew the character; false means the caller shows the baked sprite as before.
function rigUpdate(p,dt,talking,hx,hz){
  const m=p.m, L=m.userData.rig;
  if(!L||!L.ready)return false;
  const x=m.position.x, z=m.position.z;
  let dist=L.px===null?0:Math.hypot(x-L.px,z-L.pz);
  L.px=x;L.pz=z;
  if(dist>0.5)dist=0;                                 // a turn-back hop or a reset is not a step
  const s=L.baseS, moving=dist>1e-6&&!talking;
  const view=moving?walkerView(hx,hz,x,z):0;           // 0 front, 1 side, 2 back, as for the baked sprites
  // MORE: which rig draws. A real side or back rig where one is cut; otherwise the front rig (as a paper doll in profile)
  const F=L.V.front, A=view===1&&L.V.side?L.V.side:view===2&&L.V.back?L.V.back:F;
  const side=view===1||(view===2&&A===F&&L.back==='rig');
  const v=dt>0?dist/dt:0;
  const sw=A!==L.cur;
  if(sw){A.anim.st.phase=L.cur.anim.st.phase;A.anim.wWalk=L.cur.anim.wWalk;A.anim.wWalkV=L.cur.anim.wWalkV;A.anim.lastS=L.cur.anim.lastS;L.cur=A}   // the step carries on in the new view
  // rig px: the rig stands A.H units tall at scale 1, so a scaled character covers less rig per unit walked
  if(moving)L.view=side&&A===F?'side':'front';         // a stopping walker finishes its step in the view it was walking in
  A.anim.update(dt,v*A.P/s,dist*A.P/s,talking,A===F?(L.view||'front'):A===L.V.side?'side':'front');
  if(view===2&&A===F&&L.back!=='rig'){
    // walking away with no back parts cut: the baked back drawing shows (with its old bob), until the character turns or stops
    if(L.on){L.on=false;m.geometry=skGeo.person;m.scale.set(s,s,s)}
    return false;
  }
  if(!L.on){L.on=true;m.userData.bob=0;m.userData.lean=0}
  m.geometry=A.pr.mesh.geometry;
  m.material=A.pr.mesh.material;                      // set each frame: the occlusion fade swaps in its own copy after this
  paperPoseToRig(A.pr,A.anim.pose);
  if(L.kit&&A===F)L.kit.update(dt,{near:talking,open:typeof talk!=='undefined'&&talk===p.ch,moving,flip:A.anim.flip,isFloat:A.anim.isFloat});   // KIT: faces, arms, emotes
  A.pr.apply();
  // turn: in profile the card faces the way it walks, and flips through edge-on when the walker reverses
  if(side){_ax.set(1,0,0).applyQuaternion(m.quaternion);const d=((hx*_ax.x+hz*_ax.z)>=0?1:-1)*L.faces;
    if(sw&&A!==F){A.anim.flipTo=d;A.anim.flipT=1;A.anim.flip=d}else A.anim.turnTo(d)}   // MORE: a real side rig comes in already facing its heading
  const f=A.anim.flip;
  m.scale.set(s*(Math.abs(f)<0.03?(f<0?-0.03:0.03):f),s,s);   // no whole-card bob or squash: the rig moves its own parts
  return true;
}

// ---- KIT: faces, arm and hand options, emotes (the owner's animation asset kit on the rigs) ----
// What plays by itself: a blink every few seconds; '!' and a look of surprise when the scribble first comes into talk range, then a wave;
// a talking mouth and bent-arm gestures while the dialogue is open; a happy face with a heart or a star, and a thumbs up or a wave,
// when it closes; now and then a '?' when the scribble walks off without talking; closed eyes and 'zzz' after standing a long time.
// KIT_TUNE holds every time and chance. kitPlay(castKey, what) plays one by hand (the capture script and the console use it):
// what = 'wave' | 'wave2' | 'point' | 'thumbs' | 'beat' | 'blink' | 'happy' | 'surprised' | 'sad' | 'laugh' | 'sleep' | 'emote:<name>'.
const KIT_TUNE={blinkEvery:[2.4,6.0],blinkT:0.12,noticeCool:14,waveCool:30,askChance:0.3,sadChance:0.1,sleepAfter:14,zzzEvery:4.5,
  emoteT:1.5,closeThumbs:0.55,talkPoint:0.18,emoteScale:1.0};
const KIT_GEST={   // seconds; angles in degrees for the screen-right arm (the left arm mirrors): 0 = hanging down, -90 = straight out, -180 = up
  wave:{arm:'bent',hand:'wave',a0:-55,a1:-128,dur:2.5,wag:7,hwag:20,lines:true},
  wave2:{arm:'straight',hand:'wave',a0:-40,a1:-150,dur:2.4,wag:8,hwag:22,lines:true},
  point:{arm:'point',hand:null,a0:42,a1:-6,dur:1.7,wag:0,hwag:0},
  thumbs:{arm:'bent',hand:'thumbs_up',a0:-50,a1:-104,dur:1.7,wag:0,hwag:0,bounce:true,tilt:-8},
  beat:{arm:'bent',hand:'open',a0:-40,a1:-84,dur:2.0,wag:0,hwag:0,beat:true,tilt:18}
};
function RigKit(rig,pr,seed){
  this.K=rig.kit; this.rig=rig; this.pr=pr;
  let s=(seed*2654435761)>>>0||1; this.r=()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x6d2b79f5>>>0)/4294967296);
  this.parts=Object.keys(rig.parts).filter(n=>rig.parts[n].k!==undefined);
  this.t=0; this.blinkAt=1+this.r()*4; this.blinkT=-1;
  this.expr=null; this.exprT=0;            // an expression pose held for a moment: happy, surprised, sad, laugh
  this.gest=null;                          // {def, t, side, name}
  this.emote=null; this.emoteQ=[];         // {name, t, dur}
  this.near=false; this.open=false; this.nearT=0; this.opened=false; this.still=0; this.asleep=false; this.zT=0;
  this.noticeAt=-99; this.waveAt=-99; this.pendWave=-1; this.talkT=0; this.syl=0; this.shape=null; this.nextGest=1;
}
RigKit.prototype.play=function(what){
  if(what.indexOf('emote:')===0){this.showEmote(what.slice(6));return}
  if(KIT_GEST[what]){this.startGest(what);return}
  if(what==='blink'){this.blinkT=0;return}
  if(what==='sleep'){this.still=KIT_TUNE.sleepAfter+0.01;return}
  this.expr=what;this.exprT=1.2;
};
RigKit.prototype.showEmote=function(name,dur){if(this.K.emotes.indexOf(name)>=0)this.emote={name,t:0,dur:dur||KIT_TUNE.emoteT}};
RigKit.prototype.startGest=function(name,side){
  if(!this.K.arms)return false;
  this.gest={name,def:KIT_GEST[name],t:0,side:side||(this.r()<0.5?'L':'R')};
  return true;
};
RigKit.prototype.update=function(dt,c){
  const K=this.K, T=KIT_TUNE, pose=this.pr.pose, t=(this.t+=dt), r=this.r;
  for(const n of this.parts){const q=pose[n];q.sx=q.sy=0;q.r=0;q.x=0;q.y=0}      // every kit part hidden unless shown below
  for(const n of K.emotes)pose['k_em_'+n].y=K.em_hide;                           // a hidden emote folds into the head, not above it
  // ---- what is happening ----
  if(c.near&&!this.near){this.nearT=0;this.opened=false;
    if(t-this.noticeAt>T.noticeCool&&!c.open){this.noticeAt=t;this.showEmote(this.asleep?'burst':'exclaim',1.1);this.expr='surprised';this.exprT=0.7;
      if(t-this.waveAt>T.waveCool){this.pendWave=0.55;this.waveAt=t}}}
  if(!c.near&&this.near&&!this.opened&&this.nearT>1.5){const u=r();
    if(u<T.askChance)this.showEmote('question');else if(u<T.askChance+T.sadChance){this.expr='sad';this.exprT=1.4;this.showEmote('drops',1.2)}}
  if(c.open&&!this.open){this.opened=true;this.talkT=0;this.nextGest=0.5+r()*0.8;this.pendWave=-1;if(this.gest&&this.gest.name.indexOf('wave')===0)this.gest=null}
  if(!c.open&&this.open){this.expr='happy';this.exprT=1.5;this.showEmote(r()<0.5?'heart':'star');
    this.startGest(r()<T.closeThumbs?'thumbs':'wave')}
  this.near=c.near;this.open=c.open; if(c.near)this.nearT+=dt;
  if(this.pendWave>=0){this.pendWave-=dt;if(this.pendWave<0&&!c.open)this.startGest(r()<0.6?'wave':'wave2')}
  // standing a long time with nothing to do: eyes closed and zzz
  if(c.moving||c.open||this.gest){if(this.asleep&&!c.moving)this.blinkT=0;this.still=0;this.asleep=false}
  else{this.still+=dt;if(this.still>T.sleepAfter){if(!this.asleep){this.asleep=true;this.zT=0}
    if((this.zT-=dt)<=0){this.showEmote('zzz',2.4);this.zT=T.zzzEvery}}}
  if(this.exprT>0){this.exprT-=dt;if(this.exprT<=0)this.expr=null}
  // ---- face ----
  const F=K.face;
  if(F){
    if(t>this.blinkAt){this.blinkT=0;this.blinkAt=t+T.blinkEvery[0]+r()*(T.blinkEvery[1]-T.blinkEvery[0])}
    let eyes=null, mouth=null;
    if(this.blinkT>=0){eyes='closed';this.blinkT+=dt;if(this.blinkT>T.blinkT)this.blinkT=-1}
    if(this.asleep)eyes='closed';
    const e=this.expr;
    if(e==='happy'){eyes='happy';mouth='open'}
    else if(e==='laugh'){eyes='squint';mouth='laugh'}
    else if(e==='surprised'){mouth='oh'}
    else if(e==='sad'){mouth='sad'}
    else if(c.open){
      // talking: the mouth changes on syllables between the head's own drawn mouth and the kit's open mouths
      this.talkT+=dt;
      if((this.syl-=dt)<=0){const u=r();this.shape=this.shape?(u<0.45?null:u<0.75?'o':'open'):(u<0.55?'open':'o');this.syl=0.09+r()*0.12+(this.shape?0:r()<0.2?0.25:0)}
      mouth=this.shape;
    }
    if(eyes&&F.eyes)for(const sd of ['L','R']){
      const pq=pose['k_pe'+sd];pq.sx=F['pe'+sd][0];pq.sy=F['pe'+sd][1];
      const q=pose['k_e'+sd+'_'+eyes];q.sx=q.sy=F.fs}
    if(mouth&&F.mouth){pose.k_pm.sx=F.pm[0];pose.k_pm.sy=F.pm[1];const q=pose['k_m_'+mouth];q.sx=q.sy=F.fs*0.88}
  }
  // ---- talk gestures: now and then a bent arm with an open hand keeps the beat, or an arm points ----
  if(c.open&&K.arms&&!this.gest&&(this.nextGest-=dt)<=0){this.startGest(r()<T.talkPoint?'point':'beat');this.nextGest=1.2+r()*2.2}
  // ---- arm and hand ----
  const G=this.gest;
  if(G&&K.arms){
    const d=G.def, A=K.arms[G.side], sg=G.side==='R'?1:-1, u=(G.t+=dt), own=pose[A.own];
    const tin=0.14, up=0.34, out=0.3, hold0=tin+up, hold1=d.dur-out;
    const ease=x=>x*x*(3-2*x), back=x=>1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2);
    if(u<tin){own.r+=sg*-16*ease(u/tin)}                     // anticipation on the character's own arm, then the swap
    else if(u<d.dur){
      own.sx=own.sy=0;                                       // the own arm (and its hand) steps out while the kit arm is in
      let a;
      if(u<hold0)a=d.a0+(d.a1-d.a0)*back((u-tin)/up);
      else if(u<hold1){const v=u-hold0;a=d.a1+d.wag*Math.sin(v*17)+(d.bounce?-5*Math.abs(Math.sin(v*7))*Math.exp(-v*2.5):0)+(d.beat?5*Math.sin(v*9.5)+2*Math.sin(v*4.1):1.2*Math.sin(v*3))}
      else a=d.a1+(d.a0-d.a1)*ease((u-hold1)/out);
      const arm=pose['k_arm_'+d.arm+'_'+G.side];
      arm.sx=arm.sy=A.k;arm.r=sg*a;
      if(d.hand){
        const h=pose['k_h_'+d.hand+'_'+d.arm+'_'+G.side], v=Math.max(0,u-hold0), on=u>=hold0&&u<hold1;
        h.sx=h.sy=1;h.r=sg*(-a+(d.tilt||0)+(on?d.hwag*Math.sin(v*17-1.0):0));      // the hand stays upright whatever the forearm does, and waggles at the wrist
        if(d.lines&&on){const k=Math.sin(v*17-1.0);
          const q=pose['k_lines_'+(k>0?'top':'bottom')+'_'+d.arm+'_'+G.side];if(Math.abs(k)>0.35)q.sx=q.sy=1}
      }
      const lean=Math.sin(Math.PI*Math.min(1,u/d.dur));
      if(!c.isFloat){pose[this.rig.roles.body].r+=sg*-1.2*lean;if(this.rig.roles.head)pose[this.rig.roles.head].r+=sg*-2.5*lean}
    }else this.gest=null;
  }
  // ---- emote: pops beside the head, drifts up a little and fades ----
  const E=this.emote;
  if(E){
    E.t+=dt;const u=E.t/E.dur;
    if(u>=1){this.pr.setAlpha('k_em_'+E.name,1);this.emote=null}
    else{
      const q=pose['k_em_'+E.name], pop=E.t<0.18?1.25*Math.sin(Math.PI/2*E.t/0.18):1+0.25*Math.exp(-(E.t-0.18)*14);
      const sc=T.emoteScale*(K.em_s||1)*pop;   // MORE: em_s, larger emotes on a small character (the mice)
      q.sx=(c.flip<0?-1:1)*sc;q.sy=sc;q.y=-6*u;q.r=(E.name==='zzz'?0:4*Math.sin(E.t*9)*Math.exp(-E.t*4));   // never mirrored: '?' and 'zzz' read the right way round
      this.pr.setAlpha('k_em_'+E.name,u>0.7?1-(u-0.7)/0.3:1);
    }
  }
};
function kitPlay(key,what){const p=people.find(q=>q.ch===key)||(typeof CEMETERY_MICE!=='undefined'&&CEMETERY_MICE.find(q=>q.ch===key)), L=p&&p.m.userData.rig;if(L&&L.kit){L.kit.play(what);return true}return false}

