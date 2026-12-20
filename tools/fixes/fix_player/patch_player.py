#!/usr/bin/env python3
"""PLAYER SHOES: the player is a pair of the owner's walking shoes instead of the ink dot.
Frames are his drawings (cut by cut_shoes.py, no redrawing). Usage: patch_player.py in.html out.html
The walk follows his rule: each foot steps DOWN heel then toe, and steps UP heel then toe.
  stance  u 0.00-0.10  heel strike: the flat shoe tipped toe-up about its heel, rolling down flat   (his flat frame, rotated: no toe-up drawing exists)
          u 0.10-0.40  flat on the ground                                                          (sheet 3 frame 5)
          u 0.40-0.62  heel rises, the shoe rolls onto its toe                                       (sheet 3 frames 4,3,2,1)
  swing   u 0.62-1.00  toe leaves last; the shoe lifts, swings forward and levels out                 (sheet 2 frames 1,2,3,4)
                       then tips toe-up again for the next heel strike                               (sheet 3 frame 5, rotated)
The setup (sizes, frames, pivots, offsets) is in player_shoes.json. The two shoes are half a cycle apart. The shoes are a camera-facing side view (his only view), flipped to face the way they walk."""
import base64, json, os, sys
HERE=os.path.dirname(os.path.abspath(__file__)); FR=os.path.join(HERE,'frames')
USED=['s3_f5','s3_f4','s3_f3','s3_f2','s3_f1','s2_f1','s2_f2','s2_f3','s2_f4','shadow','dashes']
def main(src,dst):
    s=open(src).read()
    M=json.load(open(os.path.join(FR,'meta.json')))
    img={n:'data:image/png;base64,'+base64.b64encode(open(os.path.join(FR,n+'.png'),'rb').read()).decode() for n in USED}
    meta={n:{k:M[n][k] for k in ('w','h','front','heel','at') if k in M[n]} for n in USED}
    js=r'''
// ---- PLAYER SHOES: the player is a pair of his walking shoes (fix_player/patch_player.py; frames cut from his sneaker sheets) ----
// PLAYER_SHOES is the whole setup (fix_player/player_shoes.json): size, step, the frames of the cycle, pivots and offsets.
const SHOE_IMG=__IMG__, SHOE_META=__META__;
const PLAYER_SHOES=__CFG__;
const PS=PLAYER_SHOES, PSF=PS.frames;
const SHOE_PU=PS.size/SHOE_META[PS.idleFrame].h;                     // units per pixel of the frames
const SHOE_LPX=PSF[PS.idleFrame].toe[0]-PSF[PS.idleFrame].heel[0];   // heel to toe of the flat shoe, in px
const SHOE_A=PS.stepAhead*SHOE_LPX, SHOE_LIFT=PS.lift*SHOE_META[PS.idleFrame].h, SHOE_TIP=PS.heelTipDeg*Math.PI/180;
const SHOE_TEX={};
function shoeTex(n){
  let t=SHOE_TEX[n];
  if(!t){const im=new Image();t=SHOE_TEX[n]=new THREE.Texture(im);t.anisotropy=4;im.onload=()=>{t.needsUpdate=true};im.src=SHOE_IMG[n]}
  return t;
}
const _shoePlane=new THREE.PlaneGeometry(1,1).translate(0.5,0.5,0);   // origin at the picture's bottom-left corner
function shoeCard(order){
  const mat=new THREE.MeshBasicMaterial({map:shoeTex(PS.idleFrame),transparent:true,alphaTest:0.05,depthWrite:true,side:THREE.DoubleSide});
  const m=new THREE.Mesh(_shoePlane,mat);m.renderOrder=order;m.frustumCulled=false;
  const g=new THREE.Group();g.add(m);g.userData.card=m;return g;
}
// a card shows picture n with its pixel (ax,ay) at the group's origin (the contact point); the group turns about that point
function shoeShow(g,n,ax,ay){
  const M=SHOE_META[n], m=g.userData.card;
  if(m.userData.n!==n){m.material.map=shoeTex(n);m.userData.n=n}
  m.scale.set(M.w*SHOE_PU,M.h*SHOE_PU,1);
  m.position.set(-ax*SHOE_PU,-(M.h-ay)*SHOE_PU,0);
}
// the pose of one shoe at cycle point u (0..1): its drawing and pivot from PS.cycleFrames; where its toe front is (px, ahead of
// its rest spot), lift (px) and tip (radians). On the ground it stays put while the body goes on, so it slides back; in the air it
// goes forward, up and down. Heel strike: tipped toe-up about the heel ('down' rolls it flat, 'up' tips it ready to land).
function shoePose(u){
  u=((u%1)+1)%1;
  let i=0,u0=0;while(i<PS.cycleFrames.length-1&&u>=PS.cycleFrames[i].until){u0=PS.cycleFrames[i].until;i++}
  const c=PS.cycleFrames[i], f=Math.min(1,Math.max(0,(u-u0)/Math.max(1e-6,c.until-u0)));
  const tip=c.tip==='down'?SHOE_TIP*(1-f):c.tip==='up'?SHOE_TIP*f:0;
  let x,lift=0;
  if(u<PS.stance)x=SHOE_A-2*SHOE_A*(u/PS.stance);
  else{const t=(u-PS.stance)/(1-PS.stance), e=t*t*(3-2*t);x=-SHOE_A+2*SHOE_A*e;lift=SHOE_LIFT*Math.sin(Math.PI*t)}
  return {n:c.frame,heel:c.pivot==='heel',x,lift,tip,dashes:!!c.dashes};
}
const shoeRig=new THREE.Group();player.add(shoeRig);
// two shoes: the near one in front, the far one behind; each with his ground scribble and his step dashes
const SHOES=[PS.near,PS.far].map((o,i)=>{
  const ord=i===0?3:(o.behind?2:4);
  const card=shoeCard(ord), shadow=shoeCard(ord-2), dash=shoeCard(ord-1);
  shoeShow(shadow,'shadow',0,0);shoeShow(dash,'dashes',0,0);dash.visible=false;
  shoeRig.add(shadow,dash,card);
  return {o,card,shadow,dash,off:i*0.5,dashX:0,dashT:0};
});
let shoePh=0, shoeWalk=0, shoeFace=1, shoeYaw0=null;
function shoesFrame(moved,dt,pxPerUnit){
  blob.visible=false;
  player.position.y=P.y;                               // the shoes stand on the surface (the dot was raised by its own size)
  const sp=dt>0?moved/dt:0, walking=sp>0.2*WALK&&P.grounded;
  shoeWalk+=((walking?1:0)-shoeWalk)*Math.min(1,dt*(walking?10:6));
  if(P.grounded)shoePh+=moved/PS.cycle;
  // face the way it walks on the screen; when it walks straight on, the way it turns
  const yaw=P.yaw+lookYaw, rx=Math.cos(yaw), rz=-Math.sin(yaw);
  if(moved>1e-5){
    const vx=-Math.sin(P.yaw), vz=-Math.cos(P.yaw), side=(vx*rx+vz*rz)*(inp.B?-1:1);
    if(Math.abs(side)>0.35)shoeFace=side>0?1:-1;
  }
  if(shoeYaw0!==null){const dy=P.yaw-shoeYaw0;if(Math.abs(dy)>0.4*dt)shoeFace=dy>0?-1:1}
  shoeYaw0=P.yaw;
  // a card that turns about the vertical to face the camera, never tilting; drawn at least PS.minPx tall
  shoeRig.rotation.y=Math.atan2(cam.position.x-P.x,cam.position.z-P.z);
  const k=Math.max(1,PS.minPx/(PS.size*pxPerUnit));
  const bump=bumpT>0?0.08*Math.sin(Math.PI*bumpT/BUMP_T):0;   // after walking into a blocker: the same short squash the dot had
  shoeRig.scale.set(shoeFace*k*(1+bump),k*(1-2*bump),k);
  const ground=(P.grounded?0:surfaceY(P.x,P.z)-P.y)/k;          // the scribble shadow stays on the ground through a jump
  const W=shoeWalk, SH=SHOE_META.shadow, DA=SHOE_META.dashes;
  for(const S of SHOES){
    const o=S.o;
    let q=shoePose(shoePh+S.off);
    if(W<0.5)q={n:PS.idleFrame,x:0,lift:0,tip:0};             // standing: both shoes flat
    const F=PSF[q.n]||{dx:0,dy:0,toe:SHOE_META[q.n].front,heel:SHOE_META[q.n].heel};
    const x=(o.x*SHOE_LPX+q.x*W)*SHOE_PU, y=(q.lift*W)*SHOE_PU+o.y*PS.size;
    const s=o.scale||1;
    if(q.heel){shoeShow(S.card,q.n,F.heel[0]-F.dx,F.heel[1]-F.dy);S.card.position.set(x-SHOE_LPX*SHOE_PU*s,y,o.z)}   // turns about the heel
    else{shoeShow(S.card,q.n,F.toe[0]-F.dx,F.toe[1]-F.dy);S.card.position.set(x,y,o.z)}                            // stands on its toe front
    S.card.scale.set(s,s,1);S.card.rotation.z=q.tip;
    const lf=Math.min(1,q.lift*W/SHOE_LIFT), shr=1-PS.shadow.shrinkWhenLifted*lf;
    S.shadow.visible=PS.shadow.show;
    S.shadow.position.set(x+(SH.at[0]+PS.shadow.dx)*SHOE_PU*shr*s,ground+o.y*PS.size-(SH.at[1]+SH.h-PS.shadow.dy)*SHOE_PU*s,o.z-0.004);
    S.shadow.scale.set(shr*s,s,1);
    // his step dashes appear by the heel as the toe pushes off and stay a moment on the ground
    if(PS.dashes.show&&W>0.5&&q.dashes&&S.dashT<=0){S.dashT=PS.dashes.seconds;S.dashX=x}
    S.dashT-=dt;S.dash.visible=S.dashT>0;
    if(S.dash.visible){S.dash.scale.set(s,s,1);S.dash.position.set(S.dashX+(DA.at[0]+PS.dashes.dx)*SHOE_PU*s,ground+o.y*PS.size-(DA.at[1]+DA.h-PS.dashes.dy)*SHOE_PU*s,o.z+0.002)}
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
    open(dst,'w').write(s)
    print('player shoes in:',dst)
if __name__=='__main__': main(sys.argv[1],sys.argv[2])
