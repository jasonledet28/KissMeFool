// Independent fittings for the stock town heads. All coordinates are
// relative to the character, never to the current view or camera.
const townSculptedHair=['curator','r6','kid','r9','r1','r15','curly','r4']
function townHeadAccents(role,parts,skull,head,lead,eyes){
 const used=new Set()
 if(!townSculptedHair.includes(role))return used
 const left=parts.get('eye_left'),right=parts.get('eye_right')
 if(!left||!right)return used
 const y=(left.origin.y+right.origin.y)*.5,w=skull.l.w*skull.l.scale*.5
 const g=group(head,-skull.origin.x,y-skull.origin.y,lead)
 const black=0x241d17,cream=0xfff9ea
 const inked=(a,id)=>{paintMesh(a,id);return a}
 const tuft=(x,y,z,rx,ry,rz,a=0)=>{
  const m=inked(egg(g,black,x,y,z,rx,ry,rz,32),226)
  m.rotation.z=a
  return m
 }
 const {print}=townFabric
 const curls=['r1','r6','curly'].includes(role),princess=role==='r9'
 const kit=role==='kid',curator=role==='curator'

 const bob=role==='r15'
 const high=kit?.72:curator?.84:bob?.847:princess?.93:1
 const h=w*high
 // Nape, side locks and crown overlap in depth rather than mounting
 // the rear hair on a flat plane a second head-width behind the face.
 if(kit||princess||role==='r1')used.add('hair')
 if(curator||role==='curly')used.add('hair_back')
 tuft(0,.41*h,-.34*w,1.007*w,.98*h,.73*w)
 tuft(0,.72*h,0,1.012*w,.40*h,.81*w)
 for(const s of [-1,1])tuft(s*.94*w,.43*h,.12*w,.129*w,.31*h,.42*w,-s*.16)
 if(bob){
  used.add('hair_front')
  tuft(0,.656*w,.18*w,.93*w,.522*w,.69*w)
  // Rounded bob ends in a softly flared edge behind the cheek.
  townFabric.ring(g,226,black,[[-.76,.16,.18],[-.72,.96,.66],[-.67,1.06,.74],[-.53,1.01,.73],[.08,1.01,.74],[.54,.88,.64],[.78,.42,.36],[.81,0,0]],
   ([y,r,d],a)=>V(w*r*sin(a),w*(y+.07*sin(a)**2),w*(d*cos(a)-.32)),64)
 }
 if(curls){
  for(let i=2;i<=10;i++){
   const a=i*TAU/12
   tuft(w*.82*sin(a),h*(.71+.047*sin(5*a)),w*.74*cos(a),.367*w,.356*h,.35*w)
  }
  for(let i=-2;i<=2;i++)tuft(i*.379*w,(.84-.059*i*i)*h,w*.59*(1-.12*i*i),.32*w,.3*h,.294*w)
  for(let i=-1;i<=1;i++)tuft(i*.45*w,(1.074-.06*i*i)*h,0,w*.435,h*.31,w*.54)
  if(role==='r1'){
   for(const s of [-1,1])for(let i=0;i<4;i++)tuft(s*.93*w,(.56-.49*i)*h,-.47*w,.32*w,.37*w,.46*w)
   tuft(0,-.25*h,-.67*w,w,1.12*h,.37*w)
  }
 }else{
  // Separately parted locks preserve the clearance above both eyes.
  for(const s of [-1,1]){
   const sweep=kit||curator
   tuft(s*.416*w,(sweep?.685:.682)*h,.53*w,.596*w,(sweep?.283:.278)*h,.32*w,sweep?.16:-s*.54)
  }
 }
 if(curator){
  // Beret ribbon arcs just above the frames.
  inked(path(g,0x6cbcb9,2.45,[V(-.38*w,.91*w,.74*w),V(-.26*w,.79*w,.84*w),V(.025*w,.74*w,.9*w)],14),226)
 }
 if(princess){
  used.add('hair_front')
  tuft(0,.64*w,.27*w,.92*w,.50*w,.52*w)
  for(const side of [-1,1])tuft(side*.95*w,.01*w,.04*w,.27*w,.48*w,.39*w)
  const crown=parts.get('hat')
  if(crown){
   used.add('hat')
   const base=group(g,-.11*w,.938*w,.37*w)
   base.rotation.z=.15
   const n=50,pos=[],idx=[]
   for(let i=0;i<n;i++){
    const a=TAU*i/n
    const height=16+15*abs(i%10-5)/5
    for(const [r,h] of [[25,0],[31,height]]){
     pos.push(r*sin(a),h,r*cos(a))
    }
    const k=2*i,j=(k+2)%(2*n)
    idx.push(k,j,k+1,k+1,j,j+1)
   }
   // A gold lining closes the lower ring against the hair.
   inked(egg(base,0xffc83d,0,10,0,26,7,26,36),227)
   for(const side of [-1,1]){
    const angle=side*.61
    inked(path(base,black,1.18,[V(25*sin(angle),0,25*cos(angle)),V(29*sin(angle),16,29*cos(angle))]),227)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx)
   inked(add(base,new T.Mesh(geo,mat(0xffc83d))),227)
  }
 }
 if(princess||curator){
  for(const s of [-1,1]){
   tuft(s*.85*w,0,-.34*w,.52*w,.98*h,.52*w)
   for(let i=0;i<(princess?3:1);i++){
    const tip=tuft(s*1.16*w,(-.59+.65*i)*h,-.45*w,.56*w,.26*h,.49*w,s*(i===2?.52:-.24))
    const p=tip.geometry.attributes.position
    for(let j=0;j<p.count;j++)p.setY(j,p.getY(j)+.77*max(0,s*p.getX(j))**3)
   }
  }
 }
 if(role==='r1'||role==='r15'){
  const flower=parts.get('flower_clip')
  if(flower){
   used.add('flower_clip')
   const x=flower.origin.x,dy=flower.origin.y-y
   const clip=group(g,x,dy,(role==='r1'?.855:.73)*w)
   clip.rotation.set(-.36,-.42,0)
   const radius=flower.l.w*flower.l.scale*.5
   for(let i=0;i<5;i++){
    const a=i*TAU/5
    inked(egg(clip,cream,radius*(bob?.665:.54)*sin(a),radius*(bob?.665:.54)*cos(a),0,radius*(bob?.38:.445),radius*(bob?.38:.445),5,20),227)
   }
   inked(egg(clip,0xffc83d,0,0,4,radius*(bob?.274:.34),radius*(bob?.274:.34),4,20),228)
  }
 }
 if(role==='r6'&&parts.has('glasses')){
  const specs=parts.get('glasses')
  const lens=x=>w*(.93-.26*(x/w)**2)
  print(g,227,'Gold stars',specs.image,(u,v)=>{
   const x=specs.origin.x+u*specs.l.w*specs.l.scale
   return V(x,specs.origin.y-y+v*specs.l.h*specs.l.scale,lens(x))
  })
  used.add('glasses')
  for(const eye of [left,right]){
   const x=eye.origin.x,s=Math.sign(x),pivot=group(g,x,eye.origin.y-y,lens(x)+.65)
   pivot.rotation.y=.51*x/w
   inked(egg(pivot,black,0,0,0,eye.l.w*eye.l.scale*.47,eye.l.h*eye.l.scale*.46,1.45,22),227)
   eyes.push(pivot);used.add(eye.l.id)
   inked(path(g,black,1.3,[V(s*w*.76,1,lens(w*.76)),V(s*w*1.01,1,w*.44),V(s*w*1.02,2,0)]),227)
  }
 }
 if(kit){
  tuft(0,-.068*w,-.535*w,.94*w,.91*w,.51*w)
  for(const side of [-1,1])tuft(.91*w*side,.095*w,-.08*w,.117*w,.48*w,.42*w)
  tuft(-.18*w,.38*w,.804*w,.71*w,.179*w,.241*w,.14)
  tuft(.62*w,.46*w,.622*w,.43*w,.215*w,.23*w,.25)
  tuft(.77*w,.61*w,.31*w,.31*w,.27*w,.46*w,.2)
  tuft(0,.535*w,.24*w,1.04*w,.29*w,.82*w,.15)
  used.add('hat');used.add('cap_patch')
  const cap=group(g,0,.683*w,0)
  cap.rotation.set(0,.61,.246,'ZXY')
  const sea=0x367876
  const hat=inked(egg(cap,sea,0,0,0,1.13*w,.81*w,1.12*w,44),227)
  const p=hat.geometry.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,max(0,p.getY(i)))
  const bill=inked(egg(cap,sea,-.22*w,0,-1.24*w,.96*w,6.5,.86*w,36),228)
  bill.rotation.x=.08
  inked(egg(cap,sea,0,.82*w,0,6,5,6,18),228)
  for(const side of [-1,1]){
   const points=Array.from({length:17},(_,i)=>V(side*.69*w*cos(i*.098),w*.818*sin(i*.098),.891*w*cos(i*.098)))
   inked(path(cap,black,1.5,points),227)
  }
  const snap=group(cap);snap.rotation.y=-.78
  inked(egg(snap,black,0,1,1.058*w,.39*w,.245*w,.132*w),227)
  inked(box(snap,cream,0,3,1.209*w,.695*w,11,4),228)
  for(let i=-2;i<=2;i++)inked(egg(snap,black,i*8,3,1.249*w,2.1),228)
 }
 return used
}
