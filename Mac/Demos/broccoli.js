// Brock's solid fittings follow the saved front Stand. The rear and
// profile are turns of these same joints, including both eyes.
function makeBroccoli3(root,parts,key){
 const hip=parts.get('body').origin,body=group(root,hip.x,hip.y,0)
 const legs=makeTownLegs(root,body,parts,key),upper=makeBroccoliBody(body,parts,key)
 const origin=parts.get('head').origin,neck=group(body,origin.x-hip.x,origin.y-hip.y-10)
 const head=group(neck,0,-origin.y+10)
 const leaf=0x8fb768,stalk=0xc3d995,pen=0x291f1a
 neck.name='Brock · collar'
 function mark(m,id){paintMesh(m,id);return m}
 function stroke(parent,id,r,points){
  mark(path(parent,pen,r,points,18),id)
  for(const p of [points[0],points[points.length-1]])mark(egg(parent,pen,p.x,p.y,p.z,r,r,r,10),id)
 }
 // A scooped base, a slight waist and a gradual fork. The curved
 // neckline runs around both sides and tucks into the shirt.
 const rows=[[156.5,0,0,0],[156.7,19.8,19.9,14],[158.2,20.6,20.4,14],
  [171,20,19.6,7],[181,19.3,18.9],[190,19.3,19],[196,20,18.9],
  [202,21.7,16.3],[208,24.7,15.8],[213,27.6,16.2],[219,31.2,18.8],
  [224,35.3,21],[229,42,21],[236,45,18],[244,36,13],[248,0,0]]
 // The central rib continues up the front between his eyes. Keep the
 // eyes recessed on the two broad cheeks, clear of the outside pen.
 const rib=(x,y)=>6*clamp(1-abs(y-209)/16)*Math.exp(-((x/4.1)**2))
 const shape=y=>1-.52*clamp(1-abs(y-210)/18)
 const pos=[],idx=[],n=80
 rows.forEach(([y,w,d,dip=0],j)=>{
  for(let i=0;i<n;i++){
   const x=sin(i*TAU/n),z=cos(i*TAU/n)
   // A broad, almost flat front gives the far eye room in a turn.
    const round=shape(y),u=w*x
    const depth=d*max(0,1-abs(x)**(2/round))**(round/2)
    pos.push(u,y+dip*x*x,Math.sign(z)*depth+(z>0?rib(u,y):0))
   if(j){
    const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
    idx.push(a,b,b+n,a,b+n,a+n)
   }
  }
 })
 const shell=new T.BufferGeometry()
 shell.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 shell.setIndex(idx)
 mark(add(head,new T.Mesh(shell,mat(stalk))),217).name='Forked stalk'
 function skin(x,y){
  const j=rows.findIndex(r=>r[0]>=y)
  const a=rows[j-1],b=rows[j],f=(y-a[0])/(b[0]-a[0])
  const n=2/shape(y)
  return rib(x,y)+mix(a[2],b[2],f)*max(0,1-abs(x/mix(a[1],b[1],f))**n)**(1/n)
 }
 for(const side of [-1,1]){
  for(const face of [-1,1]){
   const points=[]
   for(let i=0;i<=12;i++){
    const f=i/12,x=side*(15+14*f),y=(side<0?217:219)+17*f-6*f*f
    points.push(V(x,y,face*(skin(x,y)+.23)))
   }
   stroke(head,217,1.04,points)
  }
 }
 const eyes=['eye_left','eye_right'].map(k=>{
  const p=parts.get(k).origin,x=(p.x-origin.x)*1.03,y=p.y
  const eye=mark(egg(head,pen,x,y,skin(x,y)+.76,3.27,5.65,1.82,24),217)
  eye.name=k;eye.rotation.y=x/52
  return eye
 })
 const smile=group(head,0,191.3,19.12)
 stroke(smile,217,1.13,[-6,-4,-2,0,2,4,6].map(x=>V(x,x*x*.069-1.2,-x*x/39+.22)))
 const mouth=mark(egg(head,pen,0,191.3,19.15,5,3,1.18,20),217)
 // Each tuft is made of round buds with a shared contour. The pen
 // flicks lie on their actual surface, so they disappear at the rim.
 function floret(label,id,x,y,z,buds,flicks){
  const bunch=group(head,x,y,z)
  bunch.name=label
  for(const [u,v,w,h,d,z=0] of buds)mark(egg(bunch,leaf,u,v,z,w,h,d,32),id)
  for(const [face,r,...line] of flicks){
   const points=line.map(([u,v])=>{
    let depth=0
    for(const [a,b,w,h,d,z=0] of buds){
     const h2=1-((a-u)/w)**2-((b-v)/h)**2
     if(h2>0)depth=max(depth,face*z+d*Math.sqrt(h2))
    }
    return V(u,v,face*(depth-.07))
   })
   stroke(bunch,id,r,points)
  }
  return bunch
 }
 const sides=[-1,1].map(s=>{
  const f=floret(s<0?'Left floret':'Right floret',s<0?218:219,40*s,s<0?239:240,-4,[
   [0,0,19,17,23],[-7,6,13,13,17],[5,11,12,12,17],[10,-2,13,14,17],
   [2,-8,14,14,18],[-9,-8,12,12,14],[-11,0,12,13,16,8],
   [-3,5,14,14,14,-17],[3,-4,14,13,14,-14],[1,-5,13,13,13,16],[3,4,12,12,12,15]],[
    [1,1.18,[3,7],[6,7.3],[9,6.4],[11,3.9],[11.6,2]],
    [1,1.14,[12,-2],[11,-4]],[-1,1.15,[3,-4],[6,-3],[8,-1],[9,1]]])
  stroke(f,218+(s>0),1.04,[[-4,-4],[-2,-2],[1,-1],[3,-1]].map(([z,y])=>
   V(10+13*Math.sqrt(1-((y+2)/14)**2-(z/17)**2),y,z)))
  f.scale.x=s
  return f
 })
 const crest=floret('Crown',220,0,258,3,[
  [0,0,31,23,32],[4,16,13.6,13.4,18],[-10,11,11,11,17],
  [-19,4,13.4,13.4,17],[-21,-7,14,12,17],[-11,-16,11,12,22],
  [2,-16,10,11,22],[13,-12,12.5,13,22],[23,-5,13,13,17],
  [20,7,14,13,18],
   [-2,7,22,17,18,21],[-3,-5,22,15,17,24],[-16,-9,17,15,18,15],
   [13,-4,20,19,18,17],[-6,-7,24,18,19,-21],[11,5,20,18,20,-19],
   [-6,11,18,15,18,-15],[0,-12,18,15,18,-13],[-12,-16,10,13,12,17],[8,-15,10,13,12,17]],[
   [1,1.25,[-18,3],[-17,6],[-15,8.2],[-12,9.2],[-10,9.2]],
   [1,1.24,[8,-10],[11,-10.5],[14,-10],[16,-8.6],[18,-6.6]],
   [-1,1.25,[-10,-3],[-7,-5],[-4,-5.3],[-2,-5]],
   [-1,1.18,[6,11],[9,10.5],[12,8],[13,5]]])
 const gesture=townActionClock()
 function pose(u,t,placed){
  const idle=u.act==='Idle',talk=u.act==='Talk',rest=u.act==='Rest'
  const g=streetGait(u,t,root.scale.x,112,175)
  const phase=gesture(g,u,t,placed)
  const hop=u.act==='Hop'?max(0,1-((phase-.47)/.29)**2)*46:0
  const beat=TAU*t*(u.castMotion?.speed??100)/100
  const breath=rest?0:sin(beat/3)*(1-g.weight)
  const proud=idle?(.5-.5*cos(beat/5))**4:0
  const chat=talk?sin(beat*2):0
  body.position.set(hip.x+g.sway*2,hip.y+hop+g.rise*2.9+breath+1.6*proud+2*g.wave,0)
  body.rotation.set(g.lean-.038*proud,-.112*g.drive-.105*proud,g.roll)
  // He raises his chin to show off his best side. The side florets
  // follow the nod a fraction later, then settle against the crown.
  const glance=talk?.48*sin(beat/3-.25)+.07*sin(beat/1.5):0
  neck.rotation.set(-.094*proud+.044*chat+.017*g.rise,.11*g.drive-.29*proud+glance,.03*breath+.067*g.wave-.08*proud)
  streetLook('r27',root,body,neck,g)
  const recoil=g.weight*sin(g.phase*TAU*2-.7)+hop*.025+.46*chat
  crest.position.y=258+.83*recoil+1.55*proud
  sides.forEach((f,i)=>{f.rotation.z=(i?1:-1)*(.074*recoil-.045*breath)+.055*g.drive})
  const blink=rest?0:max(0,cos(beat/3-2.4))**260
  for(const eye of eyes)eye.scale.y=5.65-4.74*blink
  smile.visible=talk||g.wave>.42||proud>.42
  mouth.visible=talk
  mouth.scale.y=2.1+1.72*chat
  legs(g,t,hop);upper(g,t,u,hop)
 }
 world.add(root)
 return {root,pose,baseline:397,performance:{body,head:neck,legs,eyes,arms:upper.joints}}
}
