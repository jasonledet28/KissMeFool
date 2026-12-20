#!/usr/bin/env python3
"""PLAYER SHOES: the player is a pair of the owner's walking shoes instead of the ink dot.
Frames are his drawings (cut by cut_shoes.py, no redrawing). Usage: patch_player.py in.html out.html
The walk follows his rule: each foot steps DOWN heel then toe, and steps UP heel then toe.
  stance  u 0.00-0.10  heel strike: the flat shoe tipped toe-up about its heel, rolling down flat   (his flat frame, rotated: no toe-up drawing exists)
          u 0.10-0.40  flat on the ground                                                          (sheet 3 frame 5)
          u 0.40-0.62  heel rises, the shoe rolls onto its toe                                       (sheet 3 frames 4,3,2,1)
  swing   u 0.62-1.00  toe leaves last; the shoe lifts, swings forward and levels out                 (sheet 2 frames 1,2,3,4)
                       then tips toe-up again for the next heel strike                               (sheet 3 frame 5, rotated)
The two shoes are half a cycle apart. The shoes are a camera-facing side view (his only view), flipped to face the way they walk."""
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
const SHOE_IMG=__IMG__, SHOE_META=__META__;
const SHOE_H=0.2;                                    // the flat shoe stands 0.2 units tall (a person is 1.2): a little big, as the hero
const SHOE_PU=SHOE_H/SHOE_META.s3_f5.h;              // units per pixel of the frames
const SHOE_LPX=SHOE_META.s3_f5.front[0]-SHOE_META.s3_f5.heel[0];   // heel to toe of the flat shoe, in px
const SHOE_CYCLE=0.55;                               // units walked per full cycle: two steps, one with each shoe
const SHOE_STANCE=0.62;                              // the part of the cycle a shoe is on the ground
const SHOE_A=0.28*SHOE_LPX;                          // how far a shoe travels ahead of and behind its rest spot, px
const SHOE_LIFT=0.28*SHOE_META.s3_f5.h;              // how high a swinging shoe lifts, px
const SHOE_TIP=0.24;                                 // heel strike: the shoe comes down tipped toe-up by this much (radians)
const SHOE_TEX={};
function shoeTex(n){
  let t=SHOE_TEX[n];
  if(!t){const im=new Image();t=SHOE_TEX[n]=new THREE.Texture(im);t.anisotropy=4;im.onload=()=>{t.needsUpdate=true};im.src=SHOE_IMG[n]}
  return t;
}
const _shoePlane=new THREE.PlaneGeometry(1,1).translate(0.5,0.5,0);   // origin at the picture's bottom-left corner
function shoeCard(order){
  const mat=new THREE.MeshBasicMaterial({map:shoeTex('s3_f5'),transparent:true,alphaTest:0.05,depthWrite:true,side:THREE.DoubleSide});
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
// the pose of one shoe at cycle point u (0..1): which drawing, where its toe front is (px, ahead of the rest spot), lift (px), tip (radians)
function shoePose(u){
  u=((u%1)+1)%1;
  if(u<SHOE_STANCE){                                   // on the ground: it stays put while the body goes on, so it slides back
    const x=SHOE_A-2*SHOE_A*(u/SHOE_STANCE);
    if(u<0.10)return {n:'s3_f5',heel:true,x,lift:0,tip:SHOE_TIP*(1-u/0.10),dash:false};   // heel strike, rolling down onto the toe
    if(u<0.40)return {n:'s3_f5',x,lift:0,tip:0};                                          // flat
    const n=u<0.46?'s3_f4':u<0.52?'s3_f3':u<0.57?'s3_f2':'s3_f1';                         // heel up, rolling onto the toe
    return {n,x,lift:0,tip:0};
  }
  const t=(u-SHOE_STANCE)/(1-SHOE_STANCE), e=t*t*(3-2*t);   // in the air: the toe has left last; forward, up and down
  const x=-SHOE_A+2*SHOE_A*e, lift=SHOE_LIFT*Math.sin(Math.PI*t);
  if(t<0.66){const n=t<0.2?'s2_f1':t<0.36?'s2_f2':t<0.52?'s2_f3':'s2_f4';return {n,x,lift,tip:0}}
  return {n:'s3_f5',heel:true,x,lift,tip:SHOE_TIP*(t-0.66)/0.34};                         // tipping toe-up for the heel strike
}
const shoeRig=new THREE.Group();player.add(shoeRig);
// two shoes: the near one in front, the far one a little behind and a little ahead; each with his ground scribble and his step dashes
const SHOES=[{base:0,z:0.025,ord:3},{base:0.35*SHOE_LPX,z:-0.025,ord:2}].map((o,i)=>{
  const card=shoeCard(o.ord), shadow=shoeCard(o.ord-2), dash=shoeCard(o.ord-1);
  shoeShow(shadow,'shadow',0,0);shoeShow(dash,'dashes',0,0);dash.visible=false;
  shoeRig.add(shadow,dash,card);
  return {...o,card,shadow,dash,off:i*0.5,dashX:0,dashT:0};
});
let shoePh=0, shoeWalk=0, shoeFace=1, shoeYaw0=null;
function shoesFrame(moved,dt,pxPerUnit){
  blob.visible=false;
  player.position.y=P.y;                               // the shoes stand on the surface (the dot was raised by its own size)
  // walking or not: eases in fast, out a little slower
  const sp=dt>0?moved/dt:0, walking=sp>0.2*WALK&&P.grounded;
  shoeWalk+=((walking?1:0)-shoeWalk)*Math.min(1,dt*(walking?10:6));
  if(P.grounded)shoePh+=moved/SHOE_CYCLE;
  // face the way it walks on the screen; when it walks straight on, the way it turns
  const yaw=P.yaw+lookYaw, rx=Math.cos(yaw), rz=-Math.sin(yaw);
  if(moved>1e-5){
    const vx=-Math.sin(P.yaw), vz=-Math.cos(P.yaw), side=(vx*rx+vz*rz)*(inp.B?-1:1);
    if(Math.abs(side)>0.35)shoeFace=side>0?1:-1;
  }
  if(shoeYaw0!==null){const dy=P.yaw-shoeYaw0;if(Math.abs(dy)>0.4*dt)shoeFace=dy>0?-1:1}
  shoeYaw0=P.yaw;
  // a card that turns about the vertical to face the camera, never tilting; drawn at least about 24 px tall
  shoeRig.rotation.y=Math.atan2(cam.position.x-P.x,cam.position.z-P.z);
  const k=Math.max(1,24/(SHOE_H*pxPerUnit));
  const bump=bumpT>0?0.08*Math.sin(Math.PI*bumpT/BUMP_T):0;   // after walking into a blocker: the same short squash the dot had
  shoeRig.scale.set(shoeFace*k*(1+bump),k*(1-2*bump),k);
  const ground=(P.grounded?0:surfaceY(P.x,P.z)-P.y)/k;          // the scribble shadow stays on the ground through a jump
  const W=shoeWalk, F0=SHOE_META.s3_f5;
  for(const S of SHOES){
    let q=shoePose(shoePh+S.off);
    if(W<0.5)q={n:'s3_f5',x:0,lift:0,tip:0};                    // standing: both shoes flat
    const x=(S.base+q.x*W)*SHOE_PU, y=q.lift*W*SHOE_PU;
    const M=SHOE_META[q.n];
    if(q.heel){shoeShow(S.card,q.n,M.heel[0],M.heel[1]);S.card.position.set(x-SHOE_LPX*SHOE_PU,y,S.z)}   // turns about the heel
    else{shoeShow(S.card,q.n,M.front[0],M.front[1]);S.card.position.set(x,y,S.z)}                        // stands on its toe front
    S.card.rotation.z=q.tip;
    const lf=Math.min(1,q.lift*W/SHOE_LIFT), sh=SHOE_META.shadow;
    S.shadow.position.set(x+sh.at[0]*SHOE_PU*(1-0.35*lf),ground-(sh.at[1]+sh.h)*SHOE_PU,S.z-0.004);
    S.shadow.scale.set(1-0.35*lf,1,1);
    // his step dashes appear by the heel as the toe pushes off (sheet 3 frame 1) and stay a moment on the ground
    const u=(((shoePh+S.off)%1)+1)%1;
    if(W>0.5&&q.n==='s3_f1'&&S.dashT<=0){S.dashT=0.22;S.dashX=x}
    S.dashT-=dt;S.dash.visible=S.dashT>0;
    if(S.dash.visible){const d=SHOE_META.dashes;S.dash.position.set(S.dashX+d.at[0]*SHOE_PU,ground-(d.at[1]+d.h)*SHOE_PU,S.z+0.002)}
  }
}
'''
    js=js.replace('__IMG__',json.dumps(img)).replace('__META__',json.dumps(meta))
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
