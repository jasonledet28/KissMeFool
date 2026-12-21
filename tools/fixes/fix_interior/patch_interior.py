# Owner: "if i click on home or treehouse it brings me inside treehouse. which can be a new scene with a transition"
#  - the home button, or a click/tap on the treehouse, closes an ink iris on the shoes, and opens it again inside the treehouse;
#  - inside: a small plank room (PLACEHOLDER art drawn here in the game's ink style, DERIVED): plank floor and walls, a round window
#    on the leaves, a shoebox bed with a sock blanket, a striped rug, a shelf, a picture of a smiley and a lamp; walk, jump, look around;
#  - the door (with the smiley) leads back out: walk into it, or tap it; the iris closes and opens at the foot of the ladder.
#  The room is built far above the park, out of sight; while inside, the world's walls and fences don't apply, only the room's.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
js=r'''
// ---- INTERIOR (fix_interior): inside the treehouse. PLACEHOLDER room drawn here; swap in his drawings later ----
const INTERIOR={on:false,w:7,d:7,h:3.3,y:0,cx:0,cz:0,busy:false};
globalThis.INTERIOR=INTERIOR;
function playerGround(x,z){return INTERIOR.on?INTERIOR.y:surfaceY(x,z)}
(function interiorSetup(){
  const I=INTERIOR, T=TREEHOUSE;if(!T.pit)return;
  I.cx=T.pit[0];I.cz=T.pit[1];I.y=surfaceY(I.cx,I.cz)+90;            // far above the park: nothing else is up here
  const PX=110, INK='#1a1a1a';
  let seed=11;const rr=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
  const tex=(wu,hu,draw)=>{const W=Math.round(wu*PX),H=Math.round(hu*PX);const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
    const X=u=>u*PX, Y=v=>H-v*PX;
    const ink=(pts,w)=>{g.strokeStyle=INK;g.lineWidth=w||4;g.lineCap='round';g.lineJoin='round';g.beginPath();pts.forEach(([x,y],i)=>{const px=X(x)+(rr()-0.5)*2,py=Y(y)+(rr()-0.5)*2;i?g.lineTo(px,py):g.moveTo(px,py)});g.stroke()};
    const box=(x0,y0,x1,y1,c,w)=>{g.fillStyle=c;g.fillRect(X(x0),Y(y1),X(x1)-X(x0),Y(y0)-Y(y1));ink([[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]],w)};
    const disc=(x,y,r,c,w)=>{g.fillStyle=c;g.beginPath();g.arc(X(x),Y(y),r*PX,0,Math.PI*2);g.fill();g.strokeStyle=INK;g.lineWidth=w||4;g.stroke()};
    draw({g,X,Y,ink,box,disc,W,H,wu,hu});const t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t};
  const planks=(o,c1,c2,vertical)=>{const {g,ink,wu,hu}=o;g.fillStyle=c1;g.fillRect(0,0,o.W,o.H);
    if(vertical){for(let x=0.45;x<wu;x+=0.45)ink([[x,0],[x+0.01,hu]],2.5)}else for(let y=0.32;y<hu;y+=0.32)ink([[0,y],[wu,y+0.01]],2.5);
    g.strokeStyle=c2;g.lineWidth=1.5;for(let i=0;i<wu*hu*14;i++){const x=rr()*wu,y=rr()*hu;g.beginPath();g.moveTo(o.X(x),o.Y(y));g.lineTo(o.X(x+(vertical?0.005:0.12)),o.Y(y+(vertical?0.12:0.005)));g.stroke()}};
  const WALL='#d9b27a',WALL2='#b88a52',FLOOR='#c8995c',FLOOR2='#9b6a37';
  const mats=[], group=new THREE.Group();group.position.set(I.cx,I.y,I.cz);scene.add(group);I.group=group;
  const plane=(w,h,t,pos,rotY,rotX)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,transparent:true,alphaTest:0.05}));
    m.position.set(...pos);m.rotation.set(rotX||0,rotY||0,0);group.add(m);return m};
  const {w,d,h}=I;
  // floor and its striped rug
  plane(w,d,tex(w,d,o=>{planks(o,FLOOR,FLOOR2,true);const {g,X,Y}=o;const cx=w/2,cy=d/2;
    for(const [r,c] of [[1.5,'#c25b4a'],[1.25,'#e9d29a'],[1.0,'#6f8f7d'],[0.75,'#e9d29a'],[0.5,'#c25b4a']]){g.fillStyle=c;g.beginPath();g.ellipse(X(cx),Y(cy),r*1.3*PX,r*PX,0,0,Math.PI*2);g.fill()}
    g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.ellipse(X(cx),Y(cy),1.5*1.3*PX,1.5*PX,0,0,Math.PI*2);g.stroke()}),[0,0,0],0,-Math.PI/2);
  // ceiling
  plane(w,d,tex(w,d,o=>planks(o,'#c09060',FLOOR2,false)),[0,h,0],0,Math.PI/2);
  // back wall (-z): the round window on the leaves, the shelf, the smiley picture
  plane(w,h,tex(w,h,o=>{planks(o,WALL,WALL2,false);const {g,X,Y,ink,box,disc}=o;
    disc(w/2,2.0,0.62,'#b9d6e6',6);                                        // sky
    g.save();g.beginPath();g.arc(X(w/2),Y(2.0),0.6*PX,0,Math.PI*2);g.clip();
    for(let i=0;i<26;i++){g.fillStyle=['#8ea567','#7d9459','#a3b77a'][i%3];g.beginPath();g.arc(X(w/2-0.7+rr()*1.4),Y(1.4+rr()*1.3),(0.14+rr()*0.16)*PX,0,Math.PI*2);g.fill()}
    g.restore();g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.arc(X(w/2),Y(2.0),0.62*PX,0,Math.PI*2);g.stroke();
    ink([[w/2-0.62,2.0],[w/2+0.62,2.0]],4);ink([[w/2,1.38],[w/2,2.62]],4);
    box(0.6,1.9,2.2,1.98,'#9b6a37',4);                                       // the shelf, with books
    [['#c25b4a',0.18],['#6f8f7d',0.22],['#e7b739',0.16],['#4f6fa0',0.2],['#c25b4a',0.14]].reduce((x,[c,wd])=>{box(x,1.98,x+wd,1.98+0.32+rr()*0.12,c,3);return x+wd+0.02},0.7);
    box(w-2.1,1.55,w-0.9,2.45,'#f0e6cc',6);disc(w-1.5,2.0,0.28,'#f5efe0',4);   // a framed smiley
    g.fillStyle=INK;g.beginPath();g.arc(X(w-1.6),Y(2.07),5,0,7);g.arc(X(w-1.4),Y(2.07),5,0,7);g.fill();
    g.lineWidth=4;g.beginPath();g.arc(X(w-1.5),Y(2.02),0.15*PX,0.2*Math.PI,0.8*Math.PI);g.stroke()}),[0,h/2,-d/2],0);
  // side walls
  plane(d,h,tex(d,h,o=>{planks(o,WALL,WALL2,false);const {g,X,Y,ink,box}=o;     // left wall (-x): the lamp on a little table
    box(d/2-0.5,0,d/2+0.5,0.7,'#9b6a37',4);ink([[d/2,0.7],[d/2,1.25]],5);
    g.fillStyle='#e7b739';g.beginPath();g.moveTo(X(d/2-0.35),Y(1.25));g.lineTo(X(d/2+0.35),Y(1.25));g.lineTo(X(d/2+0.2),Y(1.6));g.lineTo(X(d/2-0.2),Y(1.6));g.closePath();g.fill();
    g.strokeStyle=INK;g.lineWidth=4;g.stroke()}),[-w/2,h/2,0],Math.PI/2);
  const doorT=tex(d,h,o=>{planks(o,WALL,WALL2,false);const {g,X,Y,box,disc}=o;    // right wall (+x): the way out
    box(d/2-0.55,0,d/2+0.55,2.1,'#6f8f7d',6);disc(d/2,1.45,0.2,'#f5efe0',4);
    g.fillStyle=INK;g.beginPath();g.arc(X(d/2-0.07),Y(1.5),5,0,7);g.arc(X(d/2+0.07),Y(1.5),5,0,7);g.fill();
    g.lineWidth=4;g.beginPath();g.arc(X(d/2),Y(1.46),0.11*PX,0.2*Math.PI,0.8*Math.PI);g.stroke();
    g.beginPath();g.arc(X(d/2+0.38),Y(1.0),6,0,7);g.fill();
    g.font='bold '+Math.round(0.2*PX)+'px Georgia, serif';g.textAlign='center';g.fillText('OUT',X(d/2),Y(2.3))});
  I.door=plane(d,h,doorT,[w/2,h/2,0],-Math.PI/2);
  plane(w,h,tex(w,h,o=>planks(o,WALL,WALL2,false)),[0,h/2,d/2],Math.PI);      // front wall (+z)
  // the shoebox bed with a sock blanket, standing against the back wall
  const bed=plane(2.0,0.9,tex(2.0,0.9,o=>{const {g,box,ink}=o;box(0.05,0.05,1.95,0.55,'#e6dcc6',5);   // the box
    box(0.05,0.55,1.95,0.68,'#d8cbb0',4);                                                          // its lid edge
    g.fillStyle='#c25b4a';g.fillRect(o.X(0.5),o.Y(0.85),o.X(1.4)-o.X(0.5),o.Y(0.5)-o.Y(0.85));        // the sock
    for(let x=0.6;x<1.4;x+=0.18){g.fillStyle='#f5efe0';g.fillRect(o.X(x),o.Y(0.85),0.07*110,o.Y(0.5)-o.Y(0.85))}
    ink([[0.5,0.5],[0.5,0.85],[1.4,0.85],[1.4,0.5]],4);g.font='bold 18px Georgia, serif';g.fillStyle='#1a1a1a';g.fillText('SHOES',o.X(0.15),o.Y(0.2))}),[-1.9,0.45,-d/2+0.6],0);
  I.half={x:w/2-0.35,z:d/2-0.35};
  I.ok=true;
})();
// the ink iris: closes on the shoes, swaps the place, opens again
const irisEl=document.createElement('div');irisEl.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:20;display:none';document.body.appendChild(irisEl);
function iris(after){
  if(INTERIOR.busy)return;INTERIOR.busy=true;
  const t0=performance.now(), T1=450, T2=350;
  const frame=()=>{const t=performance.now()-t0;
    _tp.set(P.x,P.y+0.15,P.z).project(cam);const cx=(_tp.x+1)/2*100, cy=(1-_tp.y)/2*100;
    let r;if(t<T1)r=150*(1-t/T1);else if(t<T1+120){r=0;if(after){after();after=null}}else r=150*Math.min(1,(t-T1-120)/T2);
    irisEl.style.display='block';irisEl.style.background='radial-gradient(circle at '+cx+'% '+cy+'%, transparent '+r+'vmax, #1a1a1a '+(r+0.4)+'vmax)';
    if(t<T1+120+T2)requestAnimationFrame(frame);else{irisEl.style.display='none';INTERIOR.busy=false}};
  requestAnimationFrame(frame);
}
function enterHome(){
  if(!INTERIOR.ok||INTERIOR.on)return;
  if(talk!==null)closeTalk();
  if(typeof ROPE!=='undefined'&&ROPE.mode!=='idle'){ROPE.mode='idle';ROPE.hit=0}
  iris(()=>{INTERIOR.on=true;inp.F=inp.B=inp.L=inp.R=false;
    P.x=INTERIOR.cx;P.z=INTERIOR.cz+1.2;P.y=INTERIOR.y+BALL_R;P.vy=0;P.grounded=true;P.yaw=0;lookYaw=0;lookPitch=0.1;camD=CAM_BACK});
}
function leaveHome(){
  if(!INTERIOR.on)return;
  iris(()=>{INTERIOR.on=false;inp.F=inp.B=inp.L=inp.R=false;
    const T=TREEHOUSE;P.x=T.pit[0]+1.8;P.z=T.pit[1];P.y=surfaceY(P.x,P.z)+BALL_R;P.vy=0;P.grounded=true;P.yaw=Math.PI/2;lookYaw=0;lookPitch=0.3});
}
globalThis.homeAction=()=>{if(!INTERIOR.on)enterHome()};
// inside: keep to the room; walking into the door leads out
function interiorStep(){
  const I=INTERIOR;if(!I.on)return;
  P.x=clamp(P.x,I.cx-I.half.x,I.cx+I.half.x);P.z=clamp(P.z,I.cz-I.half.z,I.cz+I.half.z);
  if(!I.busy&&P.x>I.cx+I.half.x-0.05&&Math.abs(P.z-I.cz)<0.5)leaveHome();
}
// a click or tap on the treehouse goes in; on the door, inside, goes out
const _irRay=new THREE.Raycaster(),_irN=new THREE.Vector2();
addEventListener('pointerup',e=>{
  if(e.target!==renderer.domElement||dragMoved||(state!=='play'&&state!=='near')||INTERIOR.busy)return;
  const r=renderer.domElement.getBoundingClientRect();_irN.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);_irRay.setFromCamera(_irN,cam);
  if(!INTERIOR.on){if(TREEHOUSE.m&&Math.hypot(P.x-TREEHOUSE.pit[0],P.z-TREEHOUSE.pit[1])<14&&_irRay.intersectObject(TREEHOUSE.m).length)enterHome()}
  else if(INTERIOR.door&&_irRay.intersectObject(INTERIOR.door).length){const h=_irRay.intersectObject(INTERIOR.door)[0];if(Math.abs(h.point.z-INTERIOR.cz)<0.7&&h.point.y<INTERIOR.y+2.2)leaveHome()}
});
'''
rep("const talkers=[",js+"const talkers=[")
# the ground under the player: the room floor while inside
rep("  const gy=surfaceY(P.x,P.z)+BALL_R;","  const gy=playerGround(P.x,P.z)+BALL_R;   // INTERIOR: the room's floor while inside")
rep("const gy=P.grounded?P.y:surfaceY(P.x,P.z)","const gy=P.grounded?P.y:playerGround(P.x,P.z)")
# the world's limits and solids don't apply inside; the room's do
rep("    P.x=clamp(P.x,edgeWestMin(P.z),WX1-2);P.z=clamp(P.z,PARK_Z0,CEM_Z+66);","    if(!INTERIOR.on){P.x=clamp(P.x,edgeWestMin(P.z),WX1-2);P.z=clamp(P.z,PARK_Z0,CEM_Z+66);}else interiorStep();")
rep("for(const o of solids){if(o.h!==undefined)","if(!INTERIOR.on)for(const o of solids){if(o.h!==undefined)")
rep("talkNear=null;let bd=TALK_R;","talkNear=null;let bd=INTERIOR.on?-1:TALK_R;   // INTERIOR: nobody to talk to inside")
open(dst,'w').write(s); print('interior in:',dst)
