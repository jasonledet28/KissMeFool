/*BIRD_RIGS*/
// ---- the twenty birds as paper rigs (agent_birds_game). Each bird is the owner's drawing cut into movable parts by the bird agent:
// a body, two legs (one drawn post split down its middle; the flamingo has its two drawn legs), and where they are drawn a head, wings and
// a top that rides the head. Nothing is drawn or stretched here: the parts only move and turn, inside the angles of the bird agent's pose test.
// One bird = one mesh = one draw call (PaperRig); all twenty share one atlas and one material. Until the atlas has loaded, the flat sprite
// and its old animation show.
const BIRD_RIG_ATLAS="/*BIRD_RIG_ATLAS*/";
const BIRD_RIGS=/*BIRD_RIG_DATA*/;
const BIRD_TUNE={
  walkFor:[2.5,6],        // seconds of walking between stops
  peckChance:0.6,         // a stop is a peck (else a look around)
  peckN:[1,3],peckT:0.46, // pecks in one stop, seconds each
  lookT:[1.0,1.9],        // seconds of a look around
  flapHz:6.5,             // wing beats a second in the air
  turnT:0.16,             // seconds for the card to flip when the bird turns
  wingCap:{12:0.5,19:0.7},  // share of the pose-test wing raise a bird may use (bird index: share): past it the undrawn edge by the tail shows
  peckCap:{12:0.45},       // share of the pose-test peck angle: past it the back of the flamingo's neck steps out of the body line
  far:60                  // units from the camera beyond which the parts stop moving (the bird is a few pixels tall there)
};
let birdRigMat=null, birdRigTex=null;
// the birds' atlas: its own texture, loaded like the rig atlases (rigTexture) but kept out of RIG_TEX, which lists the character atlases
function birdRigTexture(){
  if(!birdRigTex){
    const img=new Image(), tex=new THREE.Texture(img);
    tex.anisotropy=4;
    birdRigTex={tex,ready:false};
    img.onload=()=>{tex.needsUpdate=true;birdRigTex.ready=true};
    img.src=BIRD_RIG_ATLAS;
  }
  return birdRigTex;
}
function birdSS(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
function birdRig(b){
  if(b.rg!==undefined)return b.rg;
  const R=BIRD_RIGS[b.k];
  if(!R||typeof PaperRig==='undefined')return b.rg=null;
  const T=birdRigTexture();
  if(!T.ready)return null;
  if(!birdRigMat)birdRigMat=new THREE.MeshBasicMaterial({map:T.tex,transparent:true,alphaTest:0.05,side:THREE.DoubleSide,vertexColors:true});   // as skMat, plus the rig's vertex colours
  const J=R.rig, P=J.height/R.H;                     // R.H: the height today's sprite of this bird stands, in units
  const pr=new PaperRig(J,T.tex,P,RIG_Z_STEP,birdRigMat), g=pr.mesh.geometry;
  // fixed bounds that hold every pose; never smaller than the old 0.6 plane, so the occlusion fade treats a bird as before
  const hw=Math.max(0.3,Math.max(-J.bounds[0],J.bounds[2])/P*1.35), top=Math.max(0.6,R.H+0.12);
  g.boundingBox=new THREE.Box3(new THREE.Vector3(-hw,0,-0.01),new THREE.Vector3(hw,top,0.04));
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,top/2,0),Math.hypot(hw,top/2));
  b.m.geometry=g;b.m.material=birdRigMat;b.m.userData.bob=0;b.m.userData.lean=0;
  let s=((b.k+1)*2654435761)>>>0;
  const r=()=>((s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x6d2b79f5>>>0)/4294967296);     // its own dice, so the game's rnd() sequence is untouched
  return b.rg={pr,P,B:J.bird,r,cyc:0.16+0.4*R.H,ph:r(),ww:0,fw:0,fp:r()*TAU,act:'walk',actT:1+r()*5,at:0,n:0,dur:1,pace:1,
    flip:0,flipTo:0,px:null,pz:null,wasFly:false,land:1,twitch:false};
}
// what the bird is doing on the ground: walk, stop to peck, or stop to look around. Returns its pace (1 walking, 0 standing).
// Flying is the game's own (b.flee, b.h) and always wins.
function birdPace(b,dt){
  const g=b.rg;
  if(!g)return 1;
  if(b.flee>0||b.h>0.05){if(g.act!=='walk'){g.act='walk';g.at=0}g.actT=1.5+g.r()*3;g.pace=1;return 1}
  g.actT-=dt;g.at+=dt;
  if(g.actT<=0){
    const U=BIRD_TUNE;
    if(g.act!=='walk'){g.act='walk';g.actT=U.walkFor[0]+g.r()*(U.walkFor[1]-U.walkFor[0])}
    else if(g.r()<U.peckChance){g.act='peck';g.n=U.peckN[0]+Math.floor(g.r()*(U.peckN[1]-U.peckN[0]+1));g.actT=0.2+g.n*U.peckT+0.15}
    else{g.act='look';g.dur=g.actT=U.lookT[0]+g.r()*(U.lookT[1]-U.lookT[0]);g.twitch=g.r()<0.7}
    g.at=0;
  }
  g.pace+=clamp((g.act==='walk'?1:0)-g.pace,-dt*6,dt*6);
  return g.pace;
}
function birdRigAnim(b,g,dt){
  const m=b.m, B=g.B, q=g.pr.pose, U=BIRD_TUNE, f=B.faces||1;
  const flying=b.flee>0||b.h>0.05;
  let dist=g.px===null?0:Math.hypot(b.x-g.px,b.z-g.pz);
  g.px=b.x;g.pz=b.z;if(dist>0.5)dist=0;
  const walking=!flying&&dist>1e-5;
  g.ww+=clamp((walking?1:0)-g.ww,-dt*7,dt*7);
  g.fw+=clamp((flying?1:0)-g.fw,-dt*5,dt*9);
  if(g.wasFly&&!flying)g.land=0;
  g.wasFly=flying;
  // the card: mirrored to face the way the bird travels (a drawing that looks to the left is mirrored the other way), turning through edge-on
  const d=(m.scale.x<0?-1:1)*f;
  if(g.flipTo===0)g.flipTo=g.flip=d;
  else if(d!==g.flipTo&&(flying||g.act==='walk'))g.flipTo=d;        // a bird that has stopped to peck or look keeps its side
  g.flip+=clamp(g.flipTo-g.flip,-dt*2/U.turnT,dt*2/U.turnT);
  m.scale.set(Math.abs(g.flip)<0.04?(g.flipTo<0?-0.04:0.04):g.flip,1,1);
  if(g.fw>0){
    g.fp+=dt*TAU*U.flapHz;
    const sf=Math.sin(g.fp);
    // no wing drawn: the whole card beats instead (a quick bob and rock, no squash). With wings: a trace of rock, and the front lifts a little
    if(B.fly==='body_flap'){m.position.y+=0.035*g.fw*sf;m.rotateZ(0.14*g.fw*sf)}
    else m.rotateZ(0.04*g.fw*sf+(B.faces?0.1*g.fw*g.flip*f:0));
  }
  _wp.set(b.x-cam.position.x,0,b.z-cam.position.z);
  if(_wp.x*_wp.x+_wp.z*_wp.z>U.far*U.far&&g.posed)return;      // too far to see a part move
  g.posed=true;
  // walk: the legs lift in turn, in time with the ground covered; a small bob (a fused bird bobs and rocks whole)
  if(!flying)g.ph+=dist/g.cyc;
  const s=Math.sin(TAU*g.ph), w=g.ww, c2=0.5-0.5*Math.cos(2*TAU*g.ph);
  let liftL=B.lift*Math.pow(Math.max(0,s),0.85)*w, liftR=B.lift*Math.pow(Math.max(0,-s),0.85)*w;
  let bodyY=-(B.head?1.2:2.2)*w*c2, bodyR=B.head?0:1.6*w*s, headR=0, headY=0, wingK=0;
  if(B.head){const n=0.5+0.5*Math.sin(2*TAU*g.ph-0.9);headR=B.peck*0.22*w*n;headY=0.5*B.bob*w*n}
  if(!flying&&g.act==='peck'){
    // peck: down fast, a touch, back up slower
    const tp=g.at-0.2;
    if(tp>0&&tp<g.n*U.peckT){
      const u=(tp%U.peckT)/U.peckT, e=u<0.28?Math.pow(u/0.28,2):u<0.4?1:1-birdSS(0.4,1,u);
      if(B.head)headR+=B.peck*e;else bodyR+=B.peck*e;
    }
  }else if(!flying&&g.act==='look'){
    // look around: the head lifts back a little and holds; often a wing twitch
    const e=birdSS(0,0.22,g.at)*birdSS(0,0.28,g.dur-g.at), back=-Math.sign(B.peck)*Math.min(5,Math.abs(B.peck)*0.4);
    if(B.head)headR+=back*e;else bodyR+=0.5*back*e;
    if(g.twitch){const tw=g.at-0.35;if(tw>0&&tw<0.5)wingK=0.3*Math.pow(Math.sin(TAU*2*tw),2)}
  }
  if(g.fw>0){
    // in the air: the wings beat between folded and the raised pose, the legs tuck up, the head reaches forward a little
    wingK=Math.max(wingK,g.fw*(0.1+0.9*(0.5-0.5*Math.cos(g.fp))));
    liftL=Math.max(liftL,B.lift*g.fw);liftR=Math.max(liftR,B.lift*g.fw);
    if(B.head)headR+=B.peck*0.2*g.fw;
  }
  if(g.land<1){
    // landing: the body dips onto its legs and comes back up; the wings give one last small flutter as they fold
    g.land=Math.min(1,g.land+dt/0.45);
    const u=g.land;
    bodyY+=3*Math.sin(Math.PI*u)*(1-u)*1.6;
    wingK=Math.max(wingK,0.4*(1-u)*(1-u)*(0.5+0.5*Math.cos(TAU*2.5*u)));
  }
  if(B.head){const lim=Math.abs(B.peck)*(U.peckCap[b.k]||1);headR=clamp(headR*(U.peckCap[b.k]||1),-lim,lim);q[B.head].r=headR;q[B.head].y=headY}
  q.body.y=bodyY;q.body.r=bodyR;
  const L=q[B.legL], R=q[B.legR];
  L.y=-liftL-bodyY;R.y=-liftR-bodyY;L.r=R.r=-bodyR;     // a planted foot stays on the ground line whatever the body does
  const cap=U.wingCap[b.k]||1;
  for(const wg of B.wings)q[wg[0]].r=wg[1]*cap*Math.min(1,wingK);
  g.pr.apply();
}
