# Owner: "let's make the tree a home in the park, he lives in a treehouse. do what you can to have a quality placeholder"
# PLACEHOLDER (DERIVED, not his art): the shoes' home, a treehouse in a big park tree near the park's west edge. It is drawn here in the
# game's ink-and-paper manner (wobbly ink lines, flat warm fills): a plank platform on braces, a little plank house with a pitched shingle
# roof, a round window, a door with the shoes' smiley on it, a HOME sign, a pennant and a rope ladder to the ground. One upright card that
# turns to face the camera like the trees, a hair in front of the tree. Replace the picture with his drawing when there is one.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
js=r'''
// ---- TREEHOUSE (fix_treehouse): the shoes' home in the park. PLACEHOLDER picture drawn here; swap in his drawing later ----
const TREEHOUSE={w:2.9,h:4.6,px:200,want:{x:95.5,z:32.6},depth:0.16};
(function treehouseSetup(){
  const T=TREEHOUSE, W=Math.round(T.w*T.px), H=Math.round(T.h*T.px);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  let seed=7;const rr=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
  const Y=u=>H-u*T.px, X=u=>W/2+u*T.px;                       // units: x from the trunk, y up from the ground
  const INK='#1a1a1a';
  // a wobbly ink line through points (units)
  const ink=(pts,w,close)=>{g.strokeStyle=INK;g.lineWidth=w||5;g.lineCap='round';g.lineJoin='round';g.beginPath();
    pts.forEach(([x,y],i)=>{const px=X(x)+(rr()-0.5)*2.2,py=Y(y)+(rr()-0.5)*2.2;if(!i)g.moveTo(px,py);else{const [qx,qy]=pts[i-1];const mx=(X(qx)+px)/2+(rr()-0.5)*3,my=(Y(qy)+py)/2+(rr()-0.5)*3;g.quadraticCurveTo(mx,my,px,py)}});
    if(close)g.closePath();g.stroke()};
  const fill=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.closePath();g.fill()};
  const shape=(pts,c,w)=>{fill(pts,c);ink(pts.concat([pts[0]]),w)};
  const grain=(x0,y0,x1,y1,c,n)=>{g.strokeStyle=c;g.lineWidth=1.5;for(let i=0;i<n;i++){const x=x0+rr()*(x1-x0),y=y0+rr()*(y1-y0),l=0.05+rr()*0.12;g.beginPath();g.moveTo(X(x),Y(y));g.lineTo(X(x+l),Y(y+(rr()-0.5)*0.01));g.stroke()}};
  const WOOD='#c8995c', WOOD2='#b27f45', WOOD3='#9b6a37', ROOF='#a9503a', ROOF2='#8f3f2d', ROPE='#d8c08a', WALL='#d9b27a';
  // rope ladder, from the platform's left end to the ground
  const lx0=-1.05, lx1=-0.72, top=2.52;
  for(const x of [lx0,lx1]){const pts=[];for(let k=0;k<=10;k++){const y=top-k*top/10;pts.push([x+Math.sin(k*0.9)*0.025,Math.max(0.02,y)])}g.strokeStyle=ROPE;g.lineWidth=7;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke();ink(pts,3.5)}
  for(let y=0.25;y<top-0.1;y+=0.26)shape([[lx0-0.02,y],[lx1+0.02,y],[lx1+0.02,y+0.05],[lx0-0.02,y+0.05]],WOOD,3);
  // braces from the trunk up under the platform
  shape([[-0.12,1.55],[-0.05,1.62],[-0.82,2.47],[-0.92,2.4]],WOOD3,4);
  shape([[0.12,1.55],[0.05,1.62],[0.82,2.47],[0.92,2.4]],WOOD3,4);
  // the HOME sign on the trunk
  shape([[-0.34,1.05],[0.34,1.08],[0.33,1.38],[-0.33,1.36]],'#e9dcc0',4);
  g.fillStyle=INK;g.font='bold '+Math.round(0.21*T.px)+'px Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillText('HOME',X(0),Y(1.22));
  ink([[0,1.38],[0,1.5]],3);
  // platform: planks
  shape([[-1.25,2.45],[1.25,2.45],[1.27,2.66],[-1.27,2.66]],WOOD,5);
  for(let x=-1.0;x<1.25;x+=0.25)ink([[x,2.47],[x+0.01,2.64]],2.5);
  grain(-1.2,2.48,1.2,2.62,WOOD2,40);
  // railing on the right, beside the house
  for(const x of [0.88,1.06,1.22])shape([[x-0.03,2.66],[x+0.03,2.66],[x+0.03,3.05],[x-0.03,3.05]],WOOD2,3);
  shape([[0.82,3.0],[1.27,3.0],[1.27,3.08],[0.82,3.08]],WOOD,3);
  // the house: plank walls
  const hx0=-0.72,hx1=0.72,hy0=2.66,hy1=3.72;
  shape([[hx0,hy0],[hx1,hy0],[hx1,hy1],[hx0,hy1]],WALL,5);
  for(let y=hy0+0.15;y<hy1;y+=0.15)ink([[hx0+0.02,y],[hx1-0.02,y+0.005]],2);
  grain(hx0+0.05,hy0+0.05,hx1-0.05,hy1-0.05,WOOD2,60);
  // the roof: overhanging, shingled
  shape([[hx0-0.22,hy1-0.04],[0,hy1+0.72],[hx1+0.22,hy1-0.04]],ROOF,5);
  for(let k=1;k<4;k++){const t=k/4, y=hy1-0.04+t*0.72*0.9;const w=(1-t)*(hx1+0.22);ink([[-w+0.06,y],[w-0.06,y]],2.5);
    for(let x=-w+0.15;x<w-0.1;x+=0.17)ink([[x,y],[x-0.02,y-0.16]],1.8)}
  ink([[hx0-0.22,hy1-0.04],[0,hy1+0.72],[hx1+0.22,hy1-0.04]],6);
  // the pennant on the ridge
  ink([[0,hy1+0.7],[0,hy1+1.12]],3.5);
  shape([[0.01,hy1+1.11],[0.34,hy1+1.02],[0.01,hy1+0.92]],'#e7b739',3);
  // the round window with a cross
  g.fillStyle='#8fb3b0';g.beginPath();g.arc(X(-0.33),Y(3.3),0.17*T.px,0,Math.PI*2);g.fill();
  g.strokeStyle=INK;g.lineWidth=5;g.beginPath();g.arc(X(-0.33),Y(3.3),0.17*T.px,0,Math.PI*2);g.stroke();
  ink([[-0.5,3.3],[-0.16,3.3]],3);ink([[-0.33,3.13],[-0.33,3.47]],3);
  // the door, with the shoes' smiley on it
  shape([[0.12,hy0],[0.5,hy0],[0.5,3.28],[0.12,3.28]],'#6f8f7d',5);
  g.fillStyle='#f5efe0';g.beginPath();g.arc(X(0.31),Y(3.04),0.1*T.px,0,Math.PI*2);g.fill();
  g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(X(0.31),Y(3.04),0.1*T.px,0,Math.PI*2);g.stroke();
  g.fillStyle=INK;g.beginPath();g.arc(X(0.275),Y(3.07),3,0,Math.PI*2);g.arc(X(0.345),Y(3.07),3,0,Math.PI*2);g.fill();
  g.beginPath();g.arc(X(0.31),Y(3.05),0.055*T.px,0.25*Math.PI,0.75*Math.PI);g.stroke();
  g.fillStyle=INK;g.beginPath();g.arc(X(0.44),Y(2.95),4,0,Math.PI*2);g.fill();          // knob
  // a little leaf or two caught on the roof, for the park
  for(const [x,y] of [[-0.5,4.05],[0.42,3.98]]){g.fillStyle='#8ea567';g.beginPath();g.ellipse(X(x),Y(y),12,6,0.5,0,Math.PI*2);g.fill();g.strokeStyle=INK;g.lineWidth=2.5;g.stroke()}
  const tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;
  const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:0.05,side:THREE.DoubleSide});
  const geo=new THREE.PlaneGeometry(T.w,T.h).translate(0,T.h/2,0);
  const m=new THREE.Mesh(geo,mat);m.name='treehouse';
  // the tree: the park tree nearest the spot (west side of the park)
  let best=null,bd=1e9;for(const c of TREE_CARDS){if(c.kind!=='card')continue;const d=Math.hypot(c.pit[0]-T.want.x,c.pit[1]-T.want.z);if(d<bd){bd=d;best=c}}
  if(!best)return;
  T.pit=best.pit;T.y0=best.y0!==undefined?best.y0:padY(best.pit);T.m=m;
  scene.add(m);
})();
function treehouseFrame(){
  const T=TREEHOUSE;if(!T.m)return;
  const [px,pz]=T.pit, ux=cam.position.x-px, uz=cam.position.z-pz, ul=Math.hypot(ux,uz)||1;
  T.m.position.set(px+T.depth*ux/ul,T.y0,pz+T.depth*uz/ul);
  T.m.rotation.set(0,Math.atan2(ux,uz),0);
}
'''
a="function treehouseFrame" 
anchor="const talkers=["
assert s.count(anchor)==1
s=s.replace(anchor,js+anchor)
b='  ropeFrame(dt);   // JUMP ROPE'
assert s.count(b)==1
s=s.replace(b,b+'\n  treehouseFrame();   // TREEHOUSE')
# owner: "let's add a home icon where we transport you to your treehouse": a round home button in the top-left corner, in the style of the
# on-screen buttons (a dark disc with the house cut out); a tap or click puts the shoes at the foot of the treehouse ladder
btn='<button id="homeBtn" aria-label="Go home to the treehouse"><svg viewBox="0 0 68 68"><defs><mask id="uiMH"><rect width="68" height="68" fill="#fff"/><g fill="#000" stroke="#000" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M18 33 L34 19 L50 33"/><path d="M23 31 L23 48 L45 48 L45 31"/></g><rect x="30" y="37" width="8" height="11" fill="#fff"/></mask></defs><circle cx="34" cy="34" r="33" fill="#1a1a1a" fill-opacity=".58" mask="url(#uiMH)"/></svg></button>'
a='<div id="ui">'
assert s.count(a)==1; s=s.replace(a,btn+a)
c='#mapBox{position:fixed;top:16px;right:16px;width:132px;height:132px;pointer-events:auto}'
assert s.count(c)==1
s=s.replace(c,c+'#homeBtn{position:fixed;top:16px;left:16px;width:56px;height:56px;border-radius:50%;border:0;padding:0;background:none;cursor:pointer;touch-action:none;user-select:none;z-index:4}#homeBtn svg{display:block;width:100%;height:100%;pointer-events:none}')
go=r'''
function goHome(){
  if(globalThis.homeAction)return homeAction();   // INTERIOR: home goes inside the treehouse when the interior is in the build
  const T=TREEHOUSE;if(!T.pit)return;
  if(talk!==null)closeTalk();
  if(typeof ROPE!=='undefined'&&ROPE.mode!=='idle'){ROPE.mode='idle';ROPE.hit=0}
  inp.F=inp.B=inp.L=inp.R=false;inp.J=false;
  P.x=T.pit[0]+1.8;P.z=T.pit[1];P.y=surfaceY(P.x,P.z)+BALL_R;P.vy=0;P.grounded=true;   // at the foot of the ladder, park side, looking at the tree
  P.yaw=Math.PI/2;lookYaw=0;lookPitch=0.3;
}
document.getElementById('homeBtn').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(state==='title'||state==='end')return;goHome()});
'''
b="function treehouseFrame(){"
assert s.count(b)==1; s=s.replace(b,go+b)
ib='#inv{position:fixed;top:54px;left:16px;'
assert s.count(ib)==1; s=s.replace(ib,'#inv{position:fixed;top:28px;left:84px;')   # owner: home button top left; the inventory line sits beside it
open(dst,'w').write(s); print('treehouse in:',dst)
