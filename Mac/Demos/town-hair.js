// Independent fittings for the stock town heads. All coordinates are
// relative to the character, never to the current view or camera.
const townSculptedHair=['curator','r6','kid','r9','r1','r15','curly','r4']
function townHeadAccents(role,parts,skull,head,lead,eyes,original){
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
 const high=curator?.84:bob?.847:princess?.93:1
 const h=w*high
 // Nape, side locks and crown overlap in depth rather than mounting
 // the rear hair on a flat plane a second head-width behind the face.
 if(kit||princess||role==='r1')used.add('hair')
 if(curator||role==='curly')used.add('hair_back')
 if(!kit){
  tuft(0,.41*h,-.34*w,1.007*w,.98*h,.73*w)
  tuft(0,.72*h,0,1.012*w,.40*h,.81*w)
  for(const s of [-1,1])tuft(s*.94*w,.43*h,.12*w,.129*w,.31*h,.42*w,-s*.16)
 }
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
 }else if(!kit){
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
   tuft(s*.85*w,0,(curator?-.42:-.34)*w,(curator?.44:.52)*w,.98*h,(curator?.43:.52)*w)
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
  // Keep a whole head of hair under the removable backwards cap. The
  // hairline sweeps upward at the ear and drops to a round nape.
  const {ring}=townFabric
  const rows=Array.from({length:25},(_,i)=>i/24)
  ring(g,226,black,rows,(t,a)=>{
   const start=-.79+.72*cos(a)+.34*max(0,cos(a))-.085*max(0,cos(a+.29))**12
   const b=mix(start,PI/2,t),r=cos(b)
   return V(w*1.04*r*sin(a),w*(.31+1.025*sin(b)),w*(1.016*r*cos(a)-.063))
  },72).name='hair'
  tuft(-.13*w,.428*w,.792*w,.52*w,.166*w,.19*w,.32)
  tuft(.475*w,.445*w,.68*w,.329*w,.132*w,.23*w,.43)
  for(const s of [-1,1])tuft(s*.935*w,.29*w,.18*w,.09*w,.327*w,.25*w,s*.22)
  if(!parts.has('hat')){used.add('cap_patch');return used}
  used.add('hat')
  // Apply only the saved adjustment about each Parts pivot. A moved
  // strap still rides the turned cap, and the cap never moves the hair.
  function adjustment(id){
   const l=parts.get(id).l,ref=original.find(p=>p.id===id)
   return ['x','y','r','scale','scaleX','scaleY','w','h','px','py','flip'].some(k=>l[k]!==ref[k])?{l,ref}:null
  }
  function adjust(node,parent,{l,ref}){
   const ratio=l.scale/ref.scale
   const pivot=group(parent,l.x-240,397-l.y-y,0)
   pivot.rotation.z=(ref.r-l.r)*PI/180
   pivot.scale.set((ref.flip===l.flip?1:-1)*ratio*(l.scaleX||1)/(ref.scaleX||1)*l.w/ref.w,
                   ratio*(l.scaleY||1)/(ref.scaleY||1)*l.h/ref.h,ratio)
   node.position.x+=240-ref.x+(ref.px-l.px)*ref.w*ref.scale
   node.position.y+=ref.y+y-397+(l.py-ref.py)*ref.h*ref.scale
   pivot.add(node)
  }
  const cap=group(g,-.045*w,.574*w,0)
  cap.name='hat'
  cap.rotation.set(0,.72,.247,'ZXY')
  const sea=0x397a78,rx=w*1.149,rz=w*1.10,h=w*.872
  const panel=(v,a,over=0)=>{
   const r=cos(v)*1.002+over/w
   return V(rx*r*sin(a),h*sin(v),rz*r*cos(a))
  }
  // An actual cut-out in the crown exposes the hair above the curved
  // adjustment strap. Its ends are tucked just inside the lower band.
  const seamAngle=-.743
  const opening=a=>{
   const u=Math.atan2(sin(a-seamAngle),cos(a-seamAngle))/.39
   return Math.sqrt(max(0,1-u*u))*.54
  }
  ring(cap,227,sea,rows,(t,a)=>panel(mix(opening(a),PI/2,t),a),112).name='Crown'
  ring(cap,227,sea,[0,1],(t,a)=>panel(opening(a),a,-t*11),112)
  // A sweatband inside the edge keeps the silhouette closed over
  // the temples while leaving the opening visible from the front.
  ring(cap,226,black,[[-3,.883],[1,.98],[6,.954],[13,.91],[30,.788],[38,.65],[40,0]],
   ([y,r],a)=>V(rx*r*sin(a),y,rz*r*cos(a)),80)
  for(let i=0;i<6;i++){
   const a=seamAngle+PI*(i+.5)/3
   inked(path(cap,black,1.04,rows.map(t=>panel(t*PI*.49,a,.34)),28),227)
  }
  inked(egg(cap,sea,0,h+1.2,0,7.8,5.7,7.8,32),228).name='Button'
  townFabric.seam(cap,228,black,1.08,a=>V(7.1*sin(a),h+.14,7.1*cos(a)))
  // Bias the bill low at the sides. A rolled outer edge holds its
  // thickness when seen straight on or through either profile.
  const bill=ring(cap,228,sea,[[0,-6.3],[.94,-6.3],[1,-4.6],[1,.7],[.96,2.5],[0,2.5]],
   ([r,lift],a)=>{
    const x=w*.845*r*sin(a),z=w*(.502*r*cos(a)-1.39)
    return V(x,lift+4-.00135*x*x+.025*(-z-70),z)
   },72)
  bill.name='Bill'
  if(parts.has('cap_patch')){
   used.add('cap_patch')
   const band=group(cap)
   band.name='cap_patch'
   // The child pivot uses the flat drawing axes before the cap turn.
   const patch=adjustment('cap_patch')
   if(patch){
    const axes=group(cap)
    axes.quaternion.copy(cap.quaternion).invert()
    axes.position.copy(cap.position).negate().applyQuaternion(axes.quaternion)
    band.position.copy(cap.position)
    band.quaternion.copy(cap.quaternion)
    adjust(band,axes,patch)
   }
   const curve=(a,y,dr=0)=>V((rx+dr)*sin(a+seamAngle),y,(rz+dr)*cos(a+seamAngle))
   // Sweep a rectangular cross-section on the same arc as the band.
   const section=[[0,0],[2,0],[2,9.5],[0,9.5],[-4,9.5],[-4,0]]
   const lengths=Array.from({length:29},(_,i)=>(i-14)*.027)
   ring(band,228,cream,lengths,(a,t)=>{
    const [d,y]=section[Math.round(t*section.length/TAU)]
    return curve(a,y,d-2.48)
   },section.length)
   for(let i=-2;i<=2;i++){
    const a=i*.111
    const p=curve(a,4.8,-.19)
    inked(egg(band,black,p.x,p.y,p.z,2.46,1.58,.78,16),228).rotation.y=a+seamAngle
   }
  }
  const fit=adjustment('hat')
  if(fit)adjust(cap,g,fit)
 }
 return used
}
