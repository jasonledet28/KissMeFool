# Owner (20 Dec, 8:34 pm): "we should have a new interior scene when you enter a building. we load you into it. it's a new space so we have
#   freedom and not beholden to the maps worldspace"; (8:36 pm) "i should be able to jump up steps and then enter building. only certain
#   buildings we will be able to enter". Interiors are now their own THREE.Scene, far from the map's coordinates; rooms are built there.
# Earlier: "if i click on home or treehouse it brings me inside treehouse. which can be a new scene with a transition"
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
// ---- INTERIOR (fix_interior): interiors are their own scene, far from the map's coordinates. PLACEHOLDER rooms drawn here ----
const INTERIOR={on:false,busy:false,scene:new THREE.Scene(),O:{x:5000,y:0,z:5000},room:null,rooms:{},exit:null,doors:[],y:0,cx:5000,cz:5000};
INTERIOR.scene.background=new THREE.Color(PAPER);
globalThis.INTERIOR=INTERIOR;
function playerGround(x,z){return INTERIOR.on?INTERIOR.O.y:surfaceY(x,z)}
// the shared drawing kit for rooms: canvas textures in the game's ink style
const ROOMKIT=(function(){
  const PX=110, INK='#1a1a1a';let seed=11;const rr=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
  const tex=(wu,hu,draw)=>{const W=Math.round(wu*PX),H=Math.round(hu*PX);const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
    const X=u=>u*PX, Y=v=>H-v*PX;
    const ink=(pts,w)=>{g.strokeStyle=INK;g.lineWidth=w||4;g.lineCap='round';g.lineJoin='round';g.beginPath();pts.forEach(([x,y],i)=>{const px=X(x)+(rr()-0.5)*2,py=Y(y)+(rr()-0.5)*2;i?g.lineTo(px,py):g.moveTo(px,py)});g.stroke()};
    const box=(x0,y0,x1,y1,c,w)=>{g.fillStyle=c;g.fillRect(X(x0),Y(y1),X(x1)-X(x0),Y(y0)-Y(y1));ink([[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]],w)};
    const disc=(x,y,r,c,w)=>{g.fillStyle=c;g.beginPath();g.arc(X(x),Y(y),r*PX,0,Math.PI*2);g.fill();g.strokeStyle=INK;g.lineWidth=w||4;g.stroke()};
    draw({g,X,Y,ink,box,disc,W,H,wu,hu,rr});const t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t};
  const planks=(o,c1,c2,vertical)=>{const {g,ink,wu,hu}=o;g.fillStyle=c1;g.fillRect(0,0,o.W,o.H);
    if(vertical){for(let x=0.45;x<wu;x+=0.45)ink([[x,0],[x+0.01,hu]],2.5)}else for(let y=0.32;y<hu;y+=0.32)ink([[0,y],[wu,y+0.01]],2.5);
    g.strokeStyle=c2;g.lineWidth=1.5;for(let i=0;i<wu*hu*14;i++){const x=rr()*wu,y=rr()*hu;g.beginPath();g.moveTo(o.X(x),o.Y(y));g.lineTo(o.X(x+(vertical?0.005:0.12)),o.Y(y+(vertical?0.12:0.005)));g.stroke()}};
  return {PX,INK,rr,tex,planks};
})();
// a room: def {w,d,h, door:{side:'+x'|'+z', c, hw}, spawn:[x,z,yaw], build(R,api)} built once into its own group in the interior scene.
// Walls face inward only, so the camera can stand outside a wall and look in through it.
function roomGet(key){
  const I=INTERIOR;if(I.rooms[key])return I.rooms[key];const def=ROOM_DEFS[key];if(!def)return null;
  const R=Object.assign({},def,{group:new THREE.Group(),blocks:[]});R.group.position.set(I.O.x,I.O.y,I.O.z);R.group.visible=false;I.scene.add(R.group);
  const {PX,INK,rr,tex,planks}=ROOMKIT, group=R.group;
  const plane=(w,h,t,pos,rotY,rotX)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,side:THREE.FrontSide,transparent:true,alphaTest:0.05}));
    m.position.set(...pos);m.rotation.set(rotX||0,rotY||0,0);group.add(m);return m};
  const card=(w,h,t,pos,rotY)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,transparent:true,alphaTest:0.3}));
    m.position.set(...pos);m.rotation.set(0,rotY||0,0);group.add(m);return m};
  def.build(R,{PX,INK,rr,tex,planks,plane,card,group});
  R.half={x:R.w/2-0.35,z:R.d/2-0.35};I.rooms[key]=R;return R;
}
const ROOM_DEFS={
  // the shoes' own treehouse room
  treehouse:{w:7,d:7,h:3.3,door:{side:'+x',c:0,hw:0.5},spawn:[0,1.2,0],build(R,api){const {PX,INK,rr,tex,planks,plane,card,group}=api;
  const WALL='#d9b27a',WALL2='#b88a52',FLOOR='#c8995c',FLOOR2='#9b6a37';
  const {w,d,h}=R;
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
  R.doorMesh=plane(d,h,doorT,[w/2,h/2,0],-Math.PI/2);
  plane(w,h,tex(w,h,o=>planks(o,WALL,WALL2,false)),[0,h/2,d/2],Math.PI);      // front wall (+z)
  // the shoebox bed with a sock blanket, standing against the back wall
  const bed=card(2.0,0.9,tex(2.0,0.9,o=>{const {g,box,ink}=o;box(0.05,0.05,1.95,0.55,'#e6dcc6',5);   // the box
    box(0.05,0.55,1.95,0.68,'#d8cbb0',4);                                                          // its lid edge
    g.fillStyle='#c25b4a';g.fillRect(o.X(0.5),o.Y(0.85),o.X(1.4)-o.X(0.5),o.Y(0.5)-o.Y(0.85));        // the sock
    for(let x=0.6;x<1.4;x+=0.18){g.fillStyle='#f5efe0';g.fillRect(o.X(x),o.Y(0.85),0.07*110,o.Y(0.5)-o.Y(0.85))}
    ink([[0.5,0.5],[0.5,0.85],[1.4,0.85],[1.4,0.5]],4);g.font='bold 18px Georgia, serif';g.fillStyle='#1a1a1a';g.fillText('SHOES',o.X(0.15),o.Y(0.2))}),[-1.9,0.45,-d/2+0.6],0);

  }},
  // a brownstone parlour: wallpaper, wood floor, a rug, a fireplace with a mirror, a sofa and an armchair, a bookcase, a window onto the
  // back garden, the stairs going up, a plant, pictures; the front door (OUT) in the front wall
  parlour:{w:9,d:7,h:3.6,door:{side:'+z',c:0,hw:0.6},spawn:[0,2.2,0],build(R,api){const {PX,INK,rr,tex,planks,plane,card}=api;
    const {w,d,h}=R, V=R.variant||0, PAP=[['#e9d9b4','#c9a86a'],['#cfe0cf','#8fae92'],['#f0d3c4','#c98f7a'],['#d9d4ea','#9a90bd']][V%4];
    const paper=(o)=>{const {g,W,H}=o;g.fillStyle=PAP[0];g.fillRect(0,0,W,H);g.fillStyle=PAP[1];for(let x=0;x<W;x+=0.5*PX){g.globalAlpha=0.35;g.fillRect(x,0,0.12*PX,H);g.globalAlpha=1}
      for(let x=0.25*PX;x<W;x+=0.5*PX)for(let y=0.3*PX;y<H;y+=0.6*PX){g.fillStyle=PAP[1];g.beginPath();g.arc(x,y,4,0,7);g.fill()}
      g.fillStyle='#8a5a33';g.fillRect(0,H-0.18*PX,W,0.18*PX);g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.moveTo(0,H-0.18*PX);g.lineTo(W,H-0.18*PX);g.stroke()};
    plane(w,d,tex(w,d,o=>{planks(o,'#b57f4f','#8a5a33',true);const {g,X,Y}=o;   // floor with a red rug
      g.fillStyle='#b5493f';g.fillRect(X(w/2-2.2),Y(d/2+1.5),4.4*PX,3*PX);g.strokeStyle='#e9d29a';g.lineWidth=8;g.strokeRect(X(w/2-2.0),Y(d/2+1.3),4.0*PX,2.6*PX);
      g.strokeStyle=INK;g.lineWidth=4;g.strokeRect(X(w/2-2.2),Y(d/2+1.5),4.4*PX,3*PX)}),[0,0,0],0,-Math.PI/2);
    plane(w,d,tex(w,d,o=>{const {g,W,H,X,Y}=o;g.fillStyle='#f3eee4';g.fillRect(0,0,W,H);g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.arc(X(w/2),Y(d/2),0.6*PX,0,7);g.stroke();
      g.beginPath();g.arc(X(w/2),Y(d/2),0.25*PX,0,7);g.stroke()}),[0,h,0],0,Math.PI/2);
    // back wall (-z): a tall window onto the garden, a bookcase, a picture
    plane(w,h,tex(w,h,o=>{paper(o);const {g,X,Y,ink,box,disc}=o;
      box(w/2-0.8,0.9,w/2+0.8,3.0,'#b9d6e6',6);g.fillStyle='#8ea567';for(let i=0;i<18;i++){g.beginPath();g.arc(X(w/2-0.7+rr()*1.4),Y(0.95+rr()*0.9),(0.12+rr()*0.15)*PX,0,7);g.fill()}
      ink([[w/2,0.9],[w/2,3.0]],5);ink([[w/2-0.8,1.95],[w/2+0.8,1.95]],5);box(w/2-0.95,0.82,w/2+0.95,0.92,'#f0e6cc',4);
      box(0.6,0.18,2.2,2.6,'#8a5a33',5);for(let s=0;s<4;s++){const y=0.4+s*0.55;ink([[0.6,y],[2.2,y]],4);let x=0.7;while(x<2.0){const bw=0.08+rr()*0.1;box(x,y,x+bw,y+0.32+rr()*0.12,['#c25b4a','#6f8f7d','#e7b739','#4f6fa0','#f0e6cc'][Math.floor(rr()*5)],2.5);x+=bw+0.02}}
      box(w-2.2,1.6,w-1.0,2.5,'#f0e6cc',6);g.fillStyle='#6f8f7d';g.beginPath();g.moveTo(X(w-2.05),Y(1.75));g.lineTo(X(w-1.6),Y(2.3));g.lineTo(X(w-1.15),Y(1.75));g.fill()}),[0,h/2,-d/2],0);
    // left wall (-x): the fireplace with a mirror over the mantel
    plane(d,h,tex(d,h,o=>{paper(o);const {g,X,Y,ink,box,disc}=o;const c=d/2;
      box(c-1.1,0.18,c+1.1,1.35,'#efe6d3',6);box(c-0.6,0.18,c+0.6,0.95,'#2a2420',5);
      g.fillStyle='#e7b739';g.beginPath();g.moveTo(X(c-0.35),Y(0.22));g.quadraticCurveTo(X(c-0.2),Y(0.75),X(c),Y(0.5));g.quadraticCurveTo(X(c+0.15),Y(0.8),X(c+0.35),Y(0.22));g.fill();
      g.fillStyle='#c25b4a';g.beginPath();g.moveTo(X(c-0.18),Y(0.22));g.quadraticCurveTo(X(c),Y(0.55),X(c+0.18),Y(0.22));g.fill();
      box(c-1.25,1.35,c+1.25,1.47,'#d8cbb0',5);box(c-0.7,1.6,c+0.7,2.8,'#cfe0e6',6);ink([[c-0.4,2.5],[c-0.1,2.2]],3);
      box(c+0.7,1.47,c+0.85,1.7,'#e7b739',3);box(c-0.85,1.47,c-0.7,1.7,'#e7b739',3)}),[-w/2,h/2,0],Math.PI/2);
    // right wall (+x): the stairs going up
    plane(d,h,tex(d,h,o=>{paper(o);const {g,X,Y,ink,box}=o;
      for(let i=0;i<9;i++){const x0=0.6+i*0.42,y=0.18+i*0.32;box(x0,0.18,x0+0.42,y+0.32,'#b57f4f',3)}
      ink([[0.6,1.1],[4.3,3.9]],6);for(let i=0;i<9;i++){const x=0.75+i*0.42;ink([[x,0.5+i*0.32],[x,1.1+i*0.32*1.0+ (x-0.75)*0.0]],3)}}),[w/2,h/2,0],-Math.PI/2);
    // front wall (+z): the front door, the way out
    R.doorMesh=plane(w,h,tex(w,h,o=>{paper(o);const {g,X,Y,ink,box,disc}=o;const c=w/2;
      box(c-0.6,0.18,c+0.6,2.5,'#7a5236',6);box(c-0.45,1.3,c+0.45,2.3,'#8a633d',4);box(c-0.45,0.35,c+0.45,1.15,'#8a633d',4);
      disc(c+0.42,1.25,0.06,'#e7b739',3);box(c-0.6,2.5,c+0.6,2.85,'#cfe0e6',5);
      g.font='bold '+Math.round(0.22*PX)+'px Georgia, serif';g.fillStyle=INK;g.textAlign='center';g.fillText('OUT',X(c),Y(3.05));
      box(1.0,1.0,2.4,2.9,'#b9d6e6',6);ink([[1.7,1.0],[1.7,2.9]],4);box(w-2.4,1.0,w-1.0,2.9,'#b9d6e6',6);ink([[w-1.7,1.0],[w-1.7,2.9]],4)}),[0,h/2,d/2],Math.PI);
    // standing cards: a sofa against the back wall, an armchair by the fire, a plant, a side table with a lamp
    card(2.6,1.1,tex(2.6,1.1,o=>{const {box,disc}=o;box(0.1,0.05,2.5,0.75,'#6f8f7d',5);box(0.1,0.75,2.5,1.05,'#5f7f6d',5);box(0.0,0.05,0.35,0.85,'#5f7f6d',5);box(2.25,0.05,2.6,0.85,'#5f7f6d',5);
      box(0.6,0.5,1.25,0.95,'#e7b739',3);box(1.4,0.5,2.0,0.95,'#c25b4a',3)}),[-1.2,0.55,-d/2+1.0],0);
    card(1.1,1.1,tex(1.1,1.1,o=>{const {box}=o;box(0.05,0.05,1.05,0.6,'#c25b4a',5);box(0.15,0.6,0.95,1.05,'#b5493f',5)}),[-w/2+1.4,0.55,1.6],Math.PI/2);
    card(0.9,1.5,tex(0.9,1.5,o=>{const {g,X,Y,box,rr}=o;box(0.2,0.0,0.7,0.5,'#c98f5a',5);for(let i=0;i<7;i++){g.fillStyle=['#7d9459','#8ea567'][i%2];g.beginPath();g.ellipse(X(0.45+(rr()-0.5)*0.5),Y(0.75+rr()*0.6),0.18*PX,0.09*PX,rr()*3,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=3;g.stroke()}}),[w/2-0.9,0.75,-d/2+0.9],-Math.PI/4);
    R.blocks.push([-2.5,-d/2,0.1,-d/2+1.35],[-w/2,0.95,-w/2+2.0,2.25],[-w/2,-1.2,-w/2+0.6,1.2]);   // sofa, armchair, the hearth
  }},
};
// the ink iris: closes on the shoes, swaps the place, opens again
const irisEl=document.createElement('div');irisEl.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:20;display:none';document.body.appendChild(irisEl);
function iris(after){
  if(INTERIOR.busy)return;INTERIOR.busy=true;
  const t0=performance.now(), T1=450, T2=350;
  const frame=()=>{const t=performance.now()-t0;
    _tp.set(P.x,P.y+0.15,P.z).project(cam);const cx=(_tp.x+1)/2*100, cy=(1-_tp.y)/2*100;
    let r;if(t<T1)r=150*(1-t/T1);else{if(after){after();after=null}r=t<T1+120?0:150*Math.min(1,(t-T1-120)/T2)}   // the swap runs on the first frame past T1, even after a long frame
    irisEl.style.display='block';irisEl.style.background='radial-gradient(circle at '+cx+'% '+cy+'%, transparent '+r+'vmax, #1a1a1a '+(r+0.4)+'vmax)';
    if(t<T1+120+T2)requestAnimationFrame(frame);else{irisEl.style.display='none';INTERIOR.busy=false}};
  requestAnimationFrame(frame);
}
// the player's own pieces travel between the map's scene and the interior scene
function interiorCarryPlayer(dest){for(const o of [player,shoeRoot])dest.add(o)}
function enterRoom(key,exit,variant){
  const I=INTERIOR;if(I.on||I.busy)return;
  if(talk!==null)closeTalk();
  if(typeof ROPE!=='undefined'&&ROPE.mode!=='idle'){ROPE.mode='idle';ROPE.hit=0}
  iris(()=>{
    if(I.room)I.room.group.visible=false;
    const R=roomGet(key);if(!R)return;if(variant!==undefined&&R.variant!==variant&&key!=='treehouse'){   // a parlour in another colour: rebuild it
      I.scene.remove(R.group);delete I.rooms[key];ROOM_DEFS[key].variant=variant;}
    const RR=roomGet(key);RR.group.visible=true;I.room=RR;I.roomKey=key;I.exit=exit;I.on=true;interiorCarryPlayer(I.scene);
    inp.F=inp.B=inp.L=inp.R=false;
    P.x=I.O.x+RR.spawn[0];P.z=I.O.z+RR.spawn[1];P.y=I.O.y+BALL_R;P.vy=0;P.grounded=true;P.yaw=RR.spawn[2];lookYaw=0;lookPitch=0.1;camD=CAM_BACK;
  });
}
function leaveRoom(){
  const I=INTERIOR;if(!I.on||I.busy)return;
  iris(()=>{I.on=false;interiorCarryPlayer(scene);inp.F=inp.B=inp.L=inp.R=false;const e=I.exit||{x:START.x,z:START.z,yaw:0};
    I.cool=e.door||null;   // you come out facing the door; it won't take you back in until you step off its landing
    P.x=e.x;P.z=e.z;P.y=surfaceY(P.x,P.z)+BALL_R;P.vy=0;P.grounded=true;P.yaw=e.yaw;lookYaw=0;lookPitch=e.pitch!==undefined?e.pitch:0.3});
}
const TH_EXIT=()=>({x:TREEHOUSE.pit[0]+1.8,z:TREEHOUSE.pit[1],yaw:Math.PI/2,pitch:0.3});
function enterHome(){if(TREEHOUSE.pit)enterRoom('treehouse',TH_EXIT())}
globalThis.homeAction=()=>{if(!INTERIOR.on)enterHome()};
INTERIOR.ok=true;
// inside: keep to the room and out of its furniture; walking into the door leads out
function interiorStep(){
  const I=INTERIOR, R=I.room;if(!I.on||!R)return;
  let lx=clamp(P.x-I.O.x,-R.half.x,R.half.x), lz=clamp(P.z-I.O.z,-R.half.z,R.half.z);
  for(const [x0,z0,x1,z1] of R.blocks)if(lx>x0&&lx<x1&&lz>z0&&lz<z1){const d=[lx-x0,x1-lx,lz-z0,z1-lz],m=Math.min(...d);if(m===d[0])lx=x0;else if(m===d[1])lx=x1;else if(m===d[2])lz=z0;else lz=z1}
  P.x=I.O.x+lx;P.z=I.O.z+lz;
  const D=R.door;
  if(!I.busy&&((D.side==='+x'&&lx>R.half.x-0.05&&Math.abs(lz-D.c)<D.hw)||(D.side==='+z'&&lz>R.half.z-0.05&&Math.abs(lx-D.c)<D.hw)))leaveRoom();
}
// doors on the map that can be entered: registered by whoever builds them (the 3D stoops); each has an invisible plane to tap
function interiorAddDoor(o){INTERIOR.doors.push(o)}
globalThis.interiorAddDoor=interiorAddDoor;
const doorHint=document.createElement('div');doorHint.style.cssText='position:fixed;left:50%;bottom:64px;transform:translateX(-50%);padding:6px 12px;font:15px Georgia,serif;background:#fcfaf4;border:2px solid #1a1a1a;border-radius:12px;display:none;z-index:9;pointer-events:none';document.body.appendChild(doorHint);
function doorState(dr){   // where the shoes stand relative to a door: on its landing in front of it, or not
  const dx=P.x-dr.x,dz=P.z-dr.z, n=dx*dr.nx+dz*dr.nz, u=dx*dr.nz-dz*dr.nx;
  return {near:Math.hypot(dx,dz)<3.2, on:n>-0.05&&n<dr.depth&&Math.abs(u)<dr.hw&&P.y-BALL_R>dr.y-0.08};
}
function interiorFrame(){
  const I=INTERIOR;let hint='';
  if(!I.on&&!I.busy&&(state==='play'||state==='near')){
    for(const dr of I.doors){const st=doorState(dr);if(!st.near)continue;
      if(I.cool===dr){if(st.on){hint='';break}I.cool=null}
      if(st.on){hint='Walk into the door to go in';
        const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);if(inp.F&&(fx*-dr.nx+fz*-dr.nz)>0.5){enterRoom(dr.room,{x:dr.x+dr.nx*(dr.depth*0.35),z:dr.z+dr.nz*(dr.depth*0.35),yaw:Math.atan2(dr.nx,dr.nz),pitch:0.3,door:dr},dr.variant);hint=''}
        break}
      else if(!hint)hint='Jump up the steps to the door';
    }
  }
  if(doorHint.textContent!==hint)doorHint.textContent=hint;doorHint.style.display=hint?'block':'none';
}
// a click or tap: on the treehouse goes in; on an open door (from its landing) goes in; inside, on the room's door goes out
const _irRay=new THREE.Raycaster(),_irN=new THREE.Vector2();
addEventListener('pointerup',e=>{
  if(e.target!==renderer.domElement||dragMoved||(state!=='play'&&state!=='near')||INTERIOR.busy)return;
  const r=renderer.domElement.getBoundingClientRect();_irN.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);_irRay.setFromCamera(_irN,cam);
  const I=INTERIOR;
  if(!I.on){
    if(TREEHOUSE.m&&Math.hypot(P.x-TREEHOUSE.pit[0],P.z-TREEHOUSE.pit[1])<14&&_irRay.intersectObject(TREEHOUSE.m).length){enterHome();return}
    for(const dr of I.doors){if(!dr.mesh)continue;const st=doorState(dr);if(!st.near)continue;
      if(_irRay.intersectObject(dr.mesh).length){if(st.on)enterRoom(dr.room,{x:dr.x+dr.nx*(dr.depth*0.35),z:dr.z+dr.nz*(dr.depth*0.35),yaw:Math.atan2(dr.nx,dr.nz),pitch:0.3,door:dr},dr.variant);return}}
  } else if(I.room&&I.room.doorMesh){const h=_irRay.intersectObject(I.room.doorMesh)[0];if(h){const R=I.room,D=R.door,l=h.point.clone().sub(R.group.position);
      if((D.side==='+x'?Math.abs(l.z-D.c):Math.abs(l.x-D.c))<D.hw+0.2&&l.y<2.6)leaveRoom()}}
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
rep("  renderer.setRenderTarget(rt);renderer.render(scene,cam);","  renderer.setRenderTarget(rt);renderer.render(INTERIOR.on?INTERIOR.scene:scene,cam);/* INTERIOR: its own scene */")
rep("  treehouseFrame();   // TREEHOUSE","  treehouseFrame();   // TREEHOUSE\n  interiorFrame();   // INTERIOR: doors you can walk into")
open(dst,'w').write(s); print('interior in:',dst)
