# Owner: "make two characters apart holding the end of a jump rope and twirling it. then you can jump it and a floating number keeps
# counting to see how many you get in a row before the rope hits your shoes"
#  - the holders are two of his townspeople, the overalls kid (33) and the hoodie kid (36), moved out of the cemetery (they were
#    cemetery walkers); they stand facing each other's way, each swinging its rope arm round with the rope;
#  - the rope is an ink line (DERIVED: no rope drawing on his sheets) from hand to hand, turning about the line between the hands;
#  - talk to a holder: 'Wanna play?' with Yes / No; Yes puts the shoes in the middle and they count 3, 2, 1, Go!; then each time
#    the rope sweeps under, shoes off the ground count one more; the rope hitting the shoes (or leaving the rope) is game over;
#  - the number floats over the shoes while you are at the rope.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
# the floating number
rep('<p id="bubbleText"></p>','<p id="bubbleText"></p><div id="ropeAsk" style="display:none;gap:16px;margin:8px 0 0;position:relative;z-index:1"><button data-a="yes" style="font:20px Georgia,serif;color:#1a1a1a;background:transparent;border:2px solid #1a1a1a;border-radius:18px;padding:6px 24px;cursor:pointer">Yes</button><button data-a="no" style="font:20px Georgia,serif;color:#1a1a1a;background:transparent;border:2px solid #1a1a1a;border-radius:18px;padding:6px 24px;cursor:pointer">No</button></div>')
rep('<div id="prompt">','<div id="ropeCount" style="position:fixed;left:0;top:0;display:none;transform:translate(-50%,-100%);font:bold 46px Georgia,serif;color:#1a1a1a;text-shadow:-2px -2px 0 #f3eee4,2px -2px 0 #f3eee4,-2px 2px 0 #f3eee4,2px 2px 0 #f3eee4;pointer-events:none;z-index:5;transition:transform .12s"></div><div id="prompt">')
js=r'''
// ---- JUMP ROPE (fix_rope): two townspeople turn a rope; jump it and the count goes up until the rope hits the shoes ----
const ROPE={len:3.4,          // hand to hand, units
  turn:1.2,                   // seconds a turn
  clear:0.1,                  // the shoes must be this high off the ground when the rope sweeps under
  zone:0.55,                  // how near the line between the holders counts as "at the rope"
  top:1.15,                   // owner: the rope goes much higher, round like a real jump rope: the top of its loop, units above the ground
  swing:0.6,                  // and this far out to each side at the middle of the turn
  holders:[33,36], ph:0, count:0, best:0, show:0, flash:0, ok:false,
  mode:'idle', cd:0, overT:0};   // owner: talk to a holder, 'Wanna play?' Yes/No; Yes: they count down, then the rope turns; hit = game over
(function ropeSetup(){
  const hs=ROPE.holders.map(ch=>CEMETERY_MICE.find(m=>m.ch===ch)).filter(Boolean);
  if(hs.length<2)return;
  for(const h of hs)CEMETERY_MICE.splice(CEMETERY_MICE.indexOf(h),1);   // they leave the cemetery for the rope
  // a clear stretch of paving near the hopscotch (or the start): the rope runs along x
  const hop=(globalThis.CHALK_DRAWINGS&&CHALK_DRAWINGS.list.find(q=>q[0]===0))||[0,START.x,START.z];
  const ok=(cx,cz)=>{for(let i=-2;i<=2;i++)for(const o of [-0.7,0,0.7]){const x=cx+i*(ROPE.len/4+0.15),z=cz+o;if(!walkable(x,z))return false}
    return Math.hypot(cx-hop[1],cz-hop[2])>3.2};
  let C=null;
  for(let r=3.5;r<30&&!C;r+=0.5)for(let a=0;a<24&&!C;a++){const cx=hop[1]+Math.cos(a/24*TAU)*r,cz=hop[2]+Math.sin(a/24*TAU)*r;if(ok(cx,cz))C={x:cx,z:cz}}
  if(!C)return;
  ROPE.c=C;ROPE.hs=hs;
  hs.forEach((h,i)=>{h.x=C.x+(i?1:-1)*(ROPE.len/2+0.12);h.z=C.z;h.col.x=h.x;h.col.z=h.z;h.side=i?-1:1});   // side: toward the rope (+x for the left holder)
  const pos=new Float32Array(33*2*3), idx=[];
  for(let i=0;i<32;i++){const a=2*i;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(idx);
  ROPE.mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.DoubleSide}));ROPE.mesh.frustumCulled=false;scene.add(ROPE.mesh);
  // the rope's shadow on the ground: a soft flat line under it, darker when the rope is low (DERIVED)
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(33*2*3),3));sg.setIndex(idx.slice());
  ROPE.shadow=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({color:0x1a1a1a,transparent:true,opacity:0.18,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  ROPE.shadow.frustumCulled=false;scene.add(ROPE.shadow);
  ROPE.el=document.getElementById('ropeCount');
  ROPE.ok=true;
})();
// the ask: a holder says "Wanna play?" with Yes and No; Yes starts the countdown with the shoes in the middle of the rope
const ropeAskEl=document.getElementById('ropeAsk');
function ropeAsk(key){
  if(!ROPE.ok||ROPE.mode!=='idle'||!ROPE.holders.includes(key)){ropeAskEl.style.display='none';return ''}
  ropeAskEl.style.display='flex';return 'Wanna play?';
}
ropeAskEl.querySelectorAll('button').forEach(b=>b.addEventListener('pointerdown',e=>{
  e.preventDefault();e.stopPropagation();
  ropeAskEl.style.display='none';
  if(b.dataset.a==='yes'){
    closeTalk();
    P.x=ROPE.c.x;P.z=ROPE.c.z;P.y=H(P.x,P.z)+BALL_R;P.vy=0;P.grounded=true;P.yaw=0;lookYaw=0;lookPitch=0;   // in the middle, seen from the side
    ROPE.mode='count';ROPE.cd=3.6;ROPE.count=0;ROPE.hit=0;
  }else typeStart('Okay! Come back anytime.');
}));
const _rA=new THREE.Vector3(),_rB=new THREE.Vector3(),_rP=new THREE.Vector3(),_rS=new THREE.Vector3(),_rD=new THREE.Vector3();
function ropeHand(h){
  // the hand at the rope end: beside the holder, toward the rope, at about half its height, going round with the rope
  const ch=0.5*CHAR_SCALE*CEM_MOUSE_SCALE/0.36, a=ROPE.ph*TAU;
  return [h.x+h.side*0.18*ch, surfaceY(h.x,h.z)+0.5*ch-0.09*ch*Math.cos(a), h.z+0.09*ch*Math.sin(a)];   // the hand goes round in a small circle
}
function ropeFrame(dt){
  if(!ROPE.ok)return;
  const prev=ROPE.ph;
  if(ROPE.mode==='play')ROPE.ph=(ROPE.ph+dt/ROPE.turn)%1;
  else{const d=((1-ROPE.ph)%1);ROPE.ph=d<0.02||ROPE.ph<0.02?0:(ROPE.ph+Math.min(d,dt/ROPE.turn))%1}   // not playing: the rope comes round to rest on the ground and stays
  if(ROPE.mode==='count'){ROPE.cd-=dt;if(ROPE.cd<=0){ROPE.mode='play';ROPE.ph=0.5;ROPE.count=0}}   // Go!: it starts over the top, so the first sweep under comes after half a turn
  // the holders: standing, facing the camera, the rope arm going round (rig arm turned after the rig has posed)
  for(const h of ROPE.hs){
    const talking=talkingWith(h.ch);
    h.m.position.set(h.x,surfaceY(h.x,h.z),h.z);faceCamera(h.m);h.m.scale.x=Math.sign(h.m.scale.x)*CEM_MOUSE_SCALE;
    const L=h.m.userData.rig;
    if(rigUpdate(h,dt,talking,0,0)&&L&&L.cur&&L.cur.pr){
      const pr=L.cur.pr, J=pr.rig, ro=J.roles||{};
      _rS.set(1,0,0).applyQuaternion(h.m.quaternion);                              // which screen side the rope is on
      const right=((h.side*_rS.x)>=0)===(Math.sign(h.m.scale.x)>=0);
      const arm=right?ro.armR:ro.armL, q=arm&&pr.pose[arm];
      if(q&&ROPE.mode==='play'){q.r=(right?-1:1)*(55+35*Math.sin(ROPE.ph*TAU));pr.apply()}
    }
  }
  // the rope: hand to hand, bowed out by its turn about that line (down at the bottom of the turn)
  const A=ropeHand(ROPE.hs[0]),B=ropeHand(ROPE.hs[1]);_rA.set(...A);_rB.set(...B);
  const gy=surfaceY(ROPE.c.x,ROPE.c.z), down=Math.min(A[1],B[1])-gy+0.01, upA=Math.max(0.1,ROPE.top-(Math.min(A[1],B[1])-gy)), a=ROPE.ph*TAU, P0=ROPE.mesh.geometry.attributes.position;
  const ca=Math.cos(a), sa=Math.sin(a);
  _rD.copy(cam.position);
  for(let i=0;i<=32;i++){
    const t=i/32, bow=Math.sin(Math.PI*t);
    _rP.lerpVectors(_rA,_rB,t);
    _rP.y-=bow*(ca>=0?down:upA)*ca;                    // down to the ground at the bottom of the turn, high over the top
    _rP.z+=bow*ROPE.swing*sa;                          // and well out to each side on the way round
    // a ribbon facing the camera
    _rS.copy(_rD).sub(_rP);_rS.set(-_rS.z,0,_rS.x).normalize().multiplyScalar(0);_rS.set(0,0.017,0);
    P0.setXYZ(2*i,_rP.x-_rS.x,_rP.y-_rS.y,_rP.z-_rS.z);P0.setXYZ(2*i+1,_rP.x+_rS.x,_rP.y+_rS.y,_rP.z+_rS.z);
  }
  P0.needsUpdate=true;
  {const S0=ROPE.shadow.geometry.attributes.position;let lowest=9;
   for(let i=0;i<=32;i++){const x=P0.getX(2*i),z=(P0.getZ(2*i)+P0.getZ(2*i+1))/2,y=(P0.getY(2*i)+P0.getY(2*i+1))/2,g=surfaceY(x,z)+0.011;
     lowest=Math.min(lowest,y-g);const w=0.025+0.02*Math.min(1,(y-g)/0.8);S0.setXYZ(2*i,x,g,z-w);S0.setXYZ(2*i+1,x,g,z+w)}
   S0.needsUpdate=true;ROPE.shadow.material.opacity=0.1+0.14*(1-Math.min(1,Math.max(0,(ca<0?upA:down)*Math.abs(ca)/1.0)))}
  // the count: each time the rope sweeps under (the turn passes its bottom)
  const dx=P.x-ROPE.c.x, dz=P.z-ROPE.c.z, at=Math.abs(dz)<ROPE.zone&&Math.abs(dx)<ROPE.len/2-0.3;
  if(ROPE.mode==='play'){
    if(prev>ROPE.ph){
      const up=P.y-BALL_R-surfaceY(P.x,P.z);
      if(at&&up>ROPE.clear){ROPE.count++;ROPE.best=Math.max(ROPE.best,ROPE.count);ROPE.flash=0.25}
      else{ROPE.mode='over';ROPE.overT=3;ROPE.hit=ROPE.count}             // the rope hit the shoes (or they left the rope): game over
    }
  }
  if(ROPE.mode==='over'){ROPE.overT-=dt;if(ROPE.overT<=0){ROPE.mode='idle';ROPE.hit=0}}
  ROPE.flash-=dt;
  const el=ROPE.el, showing=ROPE.mode!=='idle';
  if(showing){
    _rP.set(P.x,P.y+0.45,P.z).project(cam);
    el.style.display='block';el.style.left=((_rP.x+1)/2*innerWidth)+'px';el.style.top=((1-_rP.y)/2*innerHeight)+'px';
    const txt=ROPE.mode==='count'?(ROPE.cd>2.7?'3':ROPE.cd>1.8?'2':ROPE.cd>0.9?'1':'Go!'):ROPE.mode==='over'?'Game over! '+ROPE.hit:String(ROPE.count);
    if(el.textContent!==txt)el.textContent=txt;
    el.style.transform='translate(-50%,-100%) scale('+(ROPE.flash>0?1.25:1)+')';
    el.style.color=ROPE.mode==='over'?'#b8402f':'#1a1a1a';
    el.style.fontSize=ROPE.mode==='over'?'34px':'46px';
  }else el.style.display='none';
}
'''
a="const talkers=["
assert s.count(a)==1
s=s.replace(a,js+a)
# the two holders can be talked to (they left CEMETERY_MICE before the talkers list is made)
rep("  ...bikes.map(b=>({key:b.m.userData.ch,obj:b.m.userData.rider,off:HEAD_H}))",
    "  ...bikes.map(b=>({key:b.m.userData.ch,obj:b.m.userData.rider,off:HEAD_H})),\n  ...(ROPE.ok?ROPE.hs.filter(h=>TALK_LINES[h.ch]!==undefined).map(h=>({key:h.ch,obj:h.m,off:HEAD_H*CEM_MOUSE_SCALE*CHAR_SCALE})):[])   // JUMP ROPE holders")
rep("  typeStart(questTalk(t.key)||talkLine(t.key));","  {const rq=ropeAsk(t.key);typeStart(rq||questTalk(t.key)||talkLine(t.key))}   // JUMP ROPE: a holder asks first")
rep("function closeTalk(){\n  if(talk===null)return;","function closeTalk(){\n  if(talk===null)return;\n  if(typeof ropeAskEl!=='undefined')ropeAskEl.style.display='none';")
rep('  if(globalThis.hopFrame)hopFrame(dt);   // HOPSCOTCH','  if(globalThis.hopFrame)hopFrame(dt);   // HOPSCOTCH\n  ropeFrame(dt);   // JUMP ROPE')
open(dst,'w').write(s); print('jump rope in:',dst)
