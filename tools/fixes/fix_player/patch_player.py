#!/usr/bin/env python3
"""PLAYER SHOES: the player is a pair of the owner's walking shoes instead of the ink dot.
Frames are his drawings (cut by cut_shoes.py, no redrawing). The whole setup is player_shoes.json.
Usage: patch_player.py in.html out.html
His rule: each foot steps DOWN heel then toe, and steps UP heel then toe. One shoe's cycle (player_shoes.json cycleFrames):
  heel steps down, toe up, rolling flat about the heel   sheet 1 frames 1-4 (peach fill matched to the cream)
  flat on the ground                                     sheet 3 frame 5
  heel rises, rolling onto the toe                       sheet 3 frames 4,3,2,1
  toe leaves last; lifts, swings forward, levels out     sheet 2 frames 1-4
  comes down heel first, toe up                          sheet 1 frame 1
Leapfrog: a shoe on the ground stays put on the ground while the body walks on; the other lifts, passes it and lands `stride`
shoe lengths ahead of it. The body walks one stride per step, so planted shoes never skate. The shoes stand side by side
(a right and a left foot); each is a camera-facing side view (his only view), flipped to face the way they walk."""
import base64, json, os, sys
HERE=os.path.dirname(os.path.abspath(__file__)); FR=os.path.join(HERE,'frames')
USED=['s1_f1','s1_f2','s1_f3','s1_f4','s3_f5','s3_f4','s3_f3','s3_f2','s3_f1','s2_f1','s2_f2','s2_f3','s2_f4','jump','shadow','dashes','dashes_heel']
def main(src,dst):
    s=open(src).read()
    M=json.load(open(os.path.join(FR,'meta.json')))
    img={n:'data:image/png;base64,'+base64.b64encode(open(os.path.join(FR,n+'.png'),'rb').read()).decode() for n in USED}
    meta={n:{k:M[n][k] for k in ('w','h','front','heel','at') if k in M[n]} for n in USED}
    js=r'''
// ---- PLAYER SHOES: the player is a pair of his walking shoes (fix_player/patch_player.py; frames cut from his sneaker sheets) ----
// PLAYER_SHOES is the whole setup (fix_player/player_shoes.json): size, stride, the frames of the cycle, pivots and offsets.
const SHOE_IMG=__IMG__, SHOE_META=__META__;
const PLAYER_SHOES=__CFG__;
const PS=PLAYER_SHOES, PSF=PS.frames;
const SHOE_PU=PS.size/SHOE_META[PS.idleFrame].h;                     // units per pixel of the frames
const SHOE_LPX=PSF[PS.idleFrame].toe[0]-PSF[PS.idleFrame].heel[0];   // heel to toe of the flat shoe, in px
const SHOE_L=SHOE_LPX*SHOE_PU;                                       // ... in units
const SHOE_STEP=PS.stride*SHOE_L, SHOE_CYCLE=2*SHOE_STEP;            // a foot lands one step ahead of the other; a cycle is two steps
const SHOE_LIFT=PS.lift*SHOE_META[PS.idleFrame].h, SHOE_TIP=PS.heelTipDeg*Math.PI/180;
const SHOE_TEX={};
function shoeTex(n){
  let t=SHOE_TEX[n];
  if(!t){const im=new Image();t=SHOE_TEX[n]=new THREE.Texture(im);t.anisotropy=4;im.onload=()=>{t.needsUpdate=true};im.src=SHOE_IMG[n]}
  return t;
}
const _shoePlane=new THREE.PlaneGeometry(1,1).translate(0.5,0.5,0);   // origin at the picture's bottom-left corner
function shoeCard(){
  const mat=new THREE.MeshBasicMaterial({map:shoeTex(PS.idleFrame),transparent:true,alphaTest:0.05,depthWrite:true,side:THREE.DoubleSide});
  const m=new THREE.Mesh(_shoePlane,mat);m.frustumCulled=false;
  const pv=new THREE.Group();pv.add(m);                                  // the pivot: the toe front, or the heel (one shoe length back)
  const g=new THREE.Group();g.add(pv);g.userData.card=m;g.userData.pv=pv;return g;
}
// a card shows picture n with its pixel (ax,ay) at the group's origin (the contact point); the group turns about that point
function shoeShow(g,n,ax,ay){
  const M=SHOE_META[n], m=g.userData.card;
  if(m.userData.n!==n){m.material.map=shoeTex(n);m.userData.n=n}
  m.scale.set(M.w*SHOE_PU,M.h*SHOE_PU,1);
  m.position.set(-ax*SHOE_PU,-(M.h-ay)*SHOE_PU,0);
}
// one shoe at cycle point u (0..1): its drawing and pivot (PS.cycleFrames), how far its toe is ahead of the body along the way it
// walks (units), lift (px), tip (radians) and the swing's progress t (0 on the ground).
// On the ground the shoe goes back exactly as fast as the body goes on, so it stays put; in the air it passes the other shoe.
const SHOE_SLIDE=1+(PS.plantSlide||0);   // owner: the planted shoe slides back a little while the other steps (1 = stays put on the ground)
const SHOE_R=PS.stance*SHOE_CYCLE*SHOE_SLIDE/2;                                 // ahead of the body at heel strike, behind it at toe-off
function shoePose(u){
  u=((u%1)+1)%1;
  let i=0,u0=0;while(i<PS.cycleFrames.length-1&&u>=PS.cycleFrames[i].until){u0=PS.cycleFrames[i].until;i++}
  const c=PS.cycleFrames[i], f=Math.min(1,Math.max(0,(u-u0)/Math.max(1e-6,c.until-u0)));
  const tip=c.tip==='down'?SHOE_TIP*(1-f):c.tip==='up'?SHOE_TIP*f:0;
  let a,lift=0,t=0;
  if(u<PS.stance)a=SHOE_R-u*SHOE_CYCLE*SHOE_SLIDE;
  else{t=(u-PS.stance)/(1-PS.stance);const e=t*t*(3-2*t);a=-SHOE_R+2*SHOE_R*e;lift=SHOE_LIFT*Math.sin(Math.PI*t)}
  return {n:c.frame,heel:c.pivot==='heel',a,lift,tip,t,dashes:c.dashes===true?'toe':(c.dashes||'')};
}
for(const n in SHOE_IMG)shoeTex(n);                                  // load every picture now, so no frame is blank the first time it shows
const shoeRoot=new THREE.Group();scene.add(shoeRoot);
// a soft round shadow picture, made once (the same kind as the cars' soft shadow)
let _shoeBlobT=null;
function shoeBlobTex(){if(_shoeBlobT)return _shoeBlobT;const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');
  const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(26,26,26,0.9)');gr.addColorStop(0.6,'rgba(26,26,26,0.45)');gr.addColorStop(1,'rgba(26,26,26,0)');
  g.fillStyle=gr;g.fillRect(0,0,64,64);return _shoeBlobT=new THREE.CanvasTexture(cv)}
// two shoes side by side (near = the right foot, far = the left), each with his ground scribble and his two kinds of step dashes
const SHOES=[PS.near,PS.far].map((o,i)=>{
  const card=shoeCard(), shadow=shoeCard(), dash=shoeCard(), hdash=shoeCard();
  shoeShow(shadow,'shadow',0,0);shoeShow(dash,'dashes',0,0);shoeShow(hdash,'dashes_heel',0,0);dash.visible=false;hdash.visible=false;
  shoeRoot.add(shadow,dash,hdash,card);
  // a soft round shadow on the ground under a shoe in the air (owner: shadows under the shoes when they jump). DERIVED: the game's soft car shadow
  const blob=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:shoeBlobTex(),transparent:true,depthWrite:false,opacity:0}));
  blob.renderOrder=1;blob.frustumCulled=false;scene.add(blob);
  return {o,card,shadow,dash,hdash,blob,off:i*0.5,dashT:0,hdashT:0,dashP:new THREE.Vector3(),hdashP:new THREE.Vector3(),dist:0};
});
let shoePh=0, shoeWalk=0, shoeFace=1, shoeYaw0=null;
function shoesFrame(moved,dt,pxPerUnit){
  blob.visible=false;
  const sp=dt>0?moved/dt:0, walking=sp>0.2*WALK&&P.grounded;
  shoeWalk+=((walking?1:0)-shoeWalk)*Math.min(1,dt*(walking?10:6));
  if(P.grounded)shoePh+=(inp.B?-1:1)*moved/SHOE_CYCLE;               // one cycle per two steps walked: the feet keep pace with the ground
  // face the way it walks on the screen; when it walks straight on, the way it turns
  const yaw=P.yaw+lookYaw, rx=Math.cos(yaw), rz=-Math.sin(yaw);
  const hx=-Math.sin(P.yaw), hz=-Math.cos(P.yaw);                     // the way it walks
  if(moved>1e-5){const side=(hx*rx+hz*rz)*(inp.B?-1:1);if(Math.abs(side)>0.35)shoeFace=side>0?1:-1}
  if(shoeYaw0!==null){const dy=P.yaw-shoeYaw0;if(Math.abs(dy)>0.4*dt)shoeFace=dy>0?-1:1}
  shoeYaw0=P.yaw;
  const k=Math.max(1,PS.minPx/(PS.size*pxPerUnit));                  // drawn at least PS.minPx tall
  const bump=bumpT>0?0.08*Math.sin(Math.PI*bumpT/BUMP_T):0;          // after walking into a blocker: the same short squash the dot had
  const gy=P.grounded?P.y:surfaceY(P.x,P.z), W=shoeWalk, face=Math.atan2(cam.position.x-P.x,cam.position.z-P.z);
  const lx=-hz, lz=hx;                                                 // to the right of the way it walks
  // where each shoe is: a point on the ground beside the body, ahead or behind along the way it walks
  // standing: laid out by the camera, so it lands on the same view whichever side you look from (owner: "the view it lands on on
  // either side is this view"): the near shoe in front and leading, the other a little further from the camera and set back behind it.
  // Walking: each shoe at its own spot in the world (the leapfrog stride). The two blend as the walk starts and stops.
  let cfx=P.x-cam.position.x, cfz=P.z-cam.position.z; {const l=Math.hypot(cfx,cfz)||1;cfx/=l;cfz/=l}
  const crx=-cfz, crz=cfx;                                            // the screen's right, on the ground
  const stag=Math.max(Math.abs(PS.near.x||0),Math.abs(PS.far.x||0))*SHOE_L, dep=Math.abs(PS.near.side||0)+Math.abs(PS.far.side||0);
  // which foot stands nearer the camera while standing: the one on the camera's side of the way it walks
  const nearFoot=(lx*cfx+lz*cfz)<0?0:1;                               // near = right foot when the camera is on its right
  const air=!P.grounded;                                               // jumping: both shoes show his in-the-air drawing (owner's ShoeJump)
  for(let j=0;j<2;j++){const S=SHOES[j];
    const o=S.o;let q=shoePose(shoePh+S.off);
    if(W<0.5)q={n:PS.idleFrame,a:0,lift:0,tip:0,t:0,heel:false,dashes:''};   // standing: both shoes flat
    if(air)q={n:PS.jumpFrame||'jump',a:0,lift:0,tip:0,t:0,heel:false,dashes:''};
    S.q=q;
    const wx=P.x+hx*q.a+lx*o.side, wz=P.z+hz*q.a+lz*o.side;           // walking spot
    const isNear=j===nearFoot, back=isNear?0:-stag, dd=isNear?-dep/2:dep/2;
    const sx=P.x+cfx*dd+crx*shoeFace*back, sz=P.z+cfz*dd+crz*shoeFace*back;   // standing spot
    const Wp=air?0:W; S.wx=sx+(wx-sx)*Wp; S.wz=sz+(wz-sz)*Wp;   // in the air: side by side, as when standing
    S.dist=Math.hypot(cam.position.x-S.wx,cam.position.z-S.wz);
  }
  const near=SHOES[0].dist<=SHOES[1].dist?SHOES[0]:SHOES[1], dd=Math.abs(SHOES[0].dist-SHOES[1].dist);
  const farK=Math.min(1,dd/0.06);                                      // the farther shoe: a bit smaller and a bit higher, so they read side by side
  for(const S of SHOES){
    const o=S.o, q=S.q, F=PSF[q.n]||{dx:0,dy:0,toe:SHOE_META[q.n].front,heel:SHOE_META[q.n].heel};
    const far=S===near?0:farK;
    const sc=k*(o.scale||1)*(1-(1-PS.farScale)*far)*(1+PS.liftScale*Math.sin(Math.PI*q.t)*W);
    const g=S.card, pv=g.userData.pv;
    g.position.set(S.wx,P.y+(q.lift*W*SHOE_PU+o.y*PS.size+PS.farLift*far*PS.size)*k,S.wz);   // the toe point, on the ground or lifted
    g.rotation.set(0,face,0);
    g.scale.set(shoeFace*sc*(1+bump),sc*(1-2*bump),sc);
    if(q.heel){shoeShow(g,q.n,F.heel[0]-F.dx,F.heel[1]-F.dy);pv.position.set(-SHOE_L,0,0)}   // turns about its heel, a shoe length behind the toe point
    else{shoeShow(g,q.n,F.toe[0]-F.dx,F.toe[1]-F.dy);pv.position.set(0,0,0)}                // stands on its toe front
    pv.rotation.z=q.tip||0;
    // shadow: his ground scribble under the shoe, on the ground, smaller while the shoe is up
    const SH=SHOE_META.shadow, lf=air?Math.min(1,(P.y-gy)/0.6):Math.min(1,q.lift*W/SHOE_LIFT), shr=1-PS.shadow.shrinkWhenLifted*lf;
    S.shadow.visible=PS.shadow.show;
    S.shadow.position.set(S.wx,gy,S.wz);S.shadow.rotation.set(0,face,0);
    S.shadow.scale.set(shoeFace*sc*shr,sc,sc);
    {const up=air?Math.max(0,P.y-BALL_R-gy):q.lift*W*SHOE_PU*k, f=Math.min(1,up/0.9);   // the blob: darker and bigger near the ground, fainter higher up
     S.blob.visible=up>0.02;S.blob.position.set(S.wx,gy+0.012,S.wz);S.blob.rotation.y=face;
     S.blob.scale.set(SHOE_L*k*1.15*(1-0.35*f),1,SHOE_L*k*0.5*(1-0.35*f));S.blob.material.opacity=0.5*(1-0.6*f)}
    S.shadow.userData.card.position.set((SH.at[0]+PS.shadow.dx)*SHOE_PU,-(SH.at[1]+SH.h-PS.shadow.dy)*SHOE_PU,-0.004);
    // his dashes: by the heel as the toe pushes off (sheet 3 frame 1), behind the heel as it steps down (sheet 1 frame 1);
    // each stays a moment on the ground where it appeared
    if(PS.dashes.show&&W>0.5&&q.dashes==='toe'&&S.dashT<=0){S.dashT=PS.dashes.seconds;S.dashP.set(S.wx,gy,S.wz)}
    if(PS.heelDashes.show&&W>0.5&&q.dashes==='heel'&&S.hdashT<=0){S.hdashT=PS.heelDashes.seconds;S.hdashP.set(S.wx,gy,S.wz)}
    S.dashT-=dt;S.dash.visible=S.dashT>0;S.hdashT-=dt;S.hdash.visible=S.hdashT>0;
    for(const [d,P0,M,C,heel] of [[S.dash,S.dashP,SHOE_META.dashes,PS.dashes,false],[S.hdash,S.hdashP,SHOE_META.dashes_heel,PS.heelDashes,true]]){
      if(!d.visible)continue;
      d.position.copy(P0);d.rotation.set(0,face,0);d.scale.set(shoeFace*sc,sc,sc);
      d.userData.card.position.set((M.at[0]+C.dx)*SHOE_PU-(heel?SHOE_LPX*SHOE_PU:0),-(M.at[1]+M.h-C.dy)*SHOE_PU,0.002);
    }
  }
}
'''
    cfg=json.load(open(os.path.join(HERE,'player_shoes.json'))); cfg.pop('_about',None)
    js=js.replace('__IMG__',json.dumps(img)).replace('__META__',json.dumps(meta)).replace('__CFG__',json.dumps(cfg))
    a='player.add(blob);scene.add(player);'
    assert s.count(a)==1; i=s.find(a)
    # after the player block's P/inp definitions (the rig needs player; frame() runs later)
    b=s.find('let state=',i); b=s.find('\n',b)+1
    s=s[:b]+js+s[b:]
    c='  animScribble(moved,dt,kBall);'
    assert s.count(c)==1
    s=s.replace(c,c+'\n  shoesFrame(moved,dt,pxPerUnit);   // PLAYER SHOES')
    d='const skip=new Set([player,couple,...pieces,...signs]);'
    assert s.count(d)==1
    s=s.replace(d,'const skip=new Set([player,shoeRoot,couple,...pieces,...signs]);   // PLAYER SHOES: the shoes never fade')
    # camera: looking down stops where the shoes sit in the middle of the screen (owner: "we should only be able to look down to
    # where shoes are in middle of screen"); the look offset is pulled back too, so dragging further down doesn't wind up
    e='  const pit=REST_PITCH+lookPitch-close*0.25, cp=Math.cos(pit);   // and tilted down, so the scribble stays in view'
    assert s.count(e)==1
    s=s.replace(e,'''  let pit=REST_PITCH+lookPitch-close*0.25;   // and tilted down, so the player stays in view
  const pitMin=Math.atan2(PS.size*0.5-h,d);   // PLAYER SHOES: no lower than looking straight at the shoes' middle
  if(pit<pitMin){lookPitch+=pitMin-pit;pit=pitMin}
  const cp=Math.cos(pit);''')
    open(dst,'w').write(s)
    print('player shoes in:',dst)
if __name__=='__main__': main(sys.argv[1],sys.argv[2])
