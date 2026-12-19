// ---- RIGGED CHARACTERS (paper rigs): the owner's cut parts, moved by paper_rig.js. No art is drawn here. ----
// RIGS is the whole table of rigs that SHOW in the game: cast key (CH_CAST index) -> {rig: the rig JSON, atlas: the parts atlas as a data URI}.
// A walker whose cast key is in RIGS shows its rig; every other character keeps its baked sprite (charSprite, charPose, animWalker).
// Optional per character: back:'rig' (use the front parts when walking away; the default 'sprite' keeps the baked back drawing,
// because no back parts are cut yet), height (units; default: the height of the character's own baked front drawing), opt (PaperAnimator options).
// RIG_ATLAS_ALL is one atlas shared by the 18 characters cut after the rabbit (shared hands, arms, legs and feet are packed once).
// RIGS_RIDERS holds the rigs that are built and checked but NOT shown yet: the bike and board riders, who need a riding pose first.
// To show one as a walker, move its line into RIGS (and its cast key into WALK_CAST).
const RIG_ATLAS_ALL="/*RIG_ATLAS_ALL*/";
const RIGS={/*RIG_DATA*/};
const RIGS_RIDERS={/*RIG_DATA_RIDERS*/};
const RIG_Z_STEP=0.002;   // units between stacked parts of one card (15 parts = 0.03 units)
// the height the baked sprite stands on screen: its traced front silhouette, in units (256 texels across the 1.4-unit person plane)
function rigSpriteHeight(i){
  const T=typeof CH_CAST!=='undefined'&&CH_CAST[i]&&CH_CAST[i].v&&CH_CAST[i].v[0];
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
  const R=RIGS[i];
  if(!R||typeof PaperRig==='undefined')return m;
  const J=R.rig, H=R.height||rigSpriteHeight(i), P=J.height/H;
  const T=rigTexture(R.atlas);
  const pr=new PaperRig(J,T.tex,P,RIG_Z_STEP);
  const mat=pr.mesh.material;
  mat.alphaTest=0.05;mat.depthWrite=true;   // the same as the baked sprites (skMat), so the card sorts and hides like them
  const g=pr.mesh.geometry, hw=Math.max(-J.bounds[0],J.bounds[2])/P*1.5, top=(J.ground_y-J.bounds[1])/P+0.08;
  // fixed bounds that hold every pose (arms out, a wave): the occlusion fade and the frustum test read these
  g.boundingBox=new THREE.Box3(new THREE.Vector3(-hw,0,-0.01),new THREE.Vector3(hw,top,0.04));
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,top/2,0),Math.hypot(hw,top/2));
  const L={key:i,pr,P,H,T,on:false,baseS:baseS||1,px:null,pz:null,back:R.back||'sprite',
    anim:new PaperAnimator(J,Object.assign({pxPerUnit:P,seed:i+1},R.opt||{}))};
  Object.defineProperty(L,'ready',{get(){return T.ready}});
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
  const side=view===1||(view===2&&L.back==='rig');
  const v=dt>0?dist/dt:0;
  // rig px: the rig stands L.H units tall at scale 1, so a scaled character covers less rig per unit walked
  if(moving)L.view=side?'side':'front';                // a stopping walker finishes its step in the view it was walking in
  L.anim.update(dt,v*L.P/s,dist*L.P/s,talking,L.view||'front');
  if(view===2&&L.back!=='rig'){
    // walking away: no back parts are cut yet, so the baked back drawing shows (with its old bob), until the character turns or stops
    if(L.on){L.on=false;m.geometry=skGeo.person;m.scale.set(s,s,s)}
    return false;
  }
  if(!L.on){L.on=true;m.geometry=L.pr.mesh.geometry;m.userData.bob=0;m.userData.lean=0}
  m.material=L.pr.mesh.material;                      // set each frame: the occlusion fade swaps in its own copy after this
  paperPoseToRig(L.pr,L.anim.pose);L.pr.apply();
  // turn: in profile the card faces the way it walks, and flips through edge-on when the walker reverses
  if(side){_ax.set(1,0,0).applyQuaternion(m.quaternion);L.anim.turnTo((hx*_ax.x+hz*_ax.z)>=0?1:-1)}
  const f=L.anim.flip;
  m.scale.set(s*(Math.abs(f)<0.03?(f<0?-0.03:0.03):f),s,s);   // no whole-card bob or squash: the rig moves its own parts
  return true;
}
