// Build once from the saved Stand. The drawing remains in the original
// rig, and each fitted component keeps a joint in three dimensions.
function makeTown3(key,bundle,images,solver=liveActor){
 const rig=solver(key,bundle),frame=rig.sample(0,'Rest',0)
 const parts=new Map(),root=new T.Group(),name=key.split(' ·')[0]
 for(const l of frame.ls){
  if(l.hide||!frame.mats.has(l))continue
  const item=bundle.custom[l.k]||bundle.stock[l.k]
  const {m,f,surface}=rig.volume(frame,l,item)
  const origin=V(m.e-240,397-m.f)
  parts.set(l.id,{l,m,f,origin,item,image:surface(images),order:parts.size})
 }
 // Paint the saved rear costume onto the opposite half of each solid.
 // Keep heads separate from shirts so the neck can rotate independently.
 const back={}
 if(rig.available.includes(4)){
  rig.reset()
  const rear=rig.sample(4,'Rest',0)
  for(const type of ['body','head']){
   const c=document.createElement('canvas'),ctx=c.getContext('2d')
   c.width=c.height=768
   for(const l of rear.ls){
    if(l.hide||!rear.mats.has(l))continue
    // The back of an unadorned skull is already filled by the
    // shell. Its flat drawing would project a second contour across it.
    if(l.id==='head'&&['Alien','Gus','Astronaut','Broccoli','Flower Face','One Eye','Robot','Rain Cloud','Star Head','Fish Head','High Five','Windy Hat','Rat King','Horned Monster','Planet Head','Dinosaur'].includes(name))continue
    const shirt=/^(body|jersey_number|suspender_|shirt_|satchel_strap|vest|safety_vest|belt|bandana|apron)/.test(l.id)
    if(type==='body'?!shirt:!(/^(hair|hat|head|flower_clip|ear_|patch_strap)/.test(l.id)))continue
    const {m,f,surface}=rig.volume(rear,l,bundle.custom[l.k]||bundle.stock[l.k])
    const img=surface(images)
    if(!img)continue
    ctx.setTransform(new DOMMatrix().scale(1.6).multiply(m))
    ctx.drawImage(img,f.x,f.y,f.w,f.h)
   }
   back[type]=new T.Texture(c);back[type].needsUpdate=true
  }
 }
 const torso=parts.get('body'),skull=parts.get('head')||torso
 const hip=torso.origin,body=group(root,hip.x,hip.y,0),neck=skull.origin.clone().sub(hip)
 const head=group(body,neck.x,neck.y,0)
 const legs=makeTownLegs(root,body,parts,key)
 // Round each silhouette from an interior distance field. A narrow lobe
 // (a tuft or the tip of a finger) has a smaller radius than its base.
 function fit(p,depth,anchor,offset=0){
  const {l,f,m,image}=p,id=l.id
  if(!image)throw Error('Missing '+key+' '+id)
  const detail=/^(pony|hair_front|shoulder_left|shoulder_right)$/.test(id)
  const w=clamp(Math.ceil(f.w*(detail?1.22:.73)),9,detail?158:86)
  const h=clamp(Math.ceil(f.h*(detail?1.22:.73)),9,detail?158:90)
  const tile=document.createElement('canvas'),n=w+2
  tile.width=n;tile.height=h+2
  const c=tile.getContext('2d');c.drawImage(image,1,1,w,h)
  const rgba=c.getImageData(0,0,n,h+2).data,d=new Float32Array(n*(h+2))
  const dx=f.w/w,dy=f.h/h,diag=hypot(dx,dy)
  for(let i=0;i<d.length;i++)if(rgba[i*4+3]>78)d[i]=999
  for(let j=1;j<=h;j++)for(let i=j*n+1;i<=j*n+w;i++)
   d[i]=min(d[i],d[i-1]+dx,d[i-n]+dy,d[i-n-1]+diag,d[i-n+1]+diag)
  let radius=0
  for(let j=h;j>0;j--)for(let i=j*n+w;i>j*n;i--){
   d[i]=min(d[i],d[i+1]+dx,d[i+n]+dy,d[i+n+1]+diag,d[i+n-1]+diag)
   radius=max(radius,d[i])
  }
  // Carry interior pigment over the side wall. Preserve the original
  // strokes on the front face, but never stretch a two-pixel edge into
  // a band or put facial marks on the back of a head.
  const solid=!anchor&&radius>2
  const fillTile=document.createElement('canvas')
  fillTile.width=n;fillTile.height=h+2
  const paint=fillTile.getContext('2d'),out=paint.createImageData(n,h+2)
  out.data.set(rgba)

  if(solid){
   const border=min(radius*.51,4.7)
   for(let i=0;i<d.length;i++){
    if(!d[i]||d[i]>border)continue
    let j=i
    for(let r=0;r<8&&d[j]<border;r++){
     let best=j
     for(const dir of [-1,1,n,-n,n+1,n-1,-n+1,-n-1])if(d[j+dir]>d[best])best=j+dir
     if(best===j)break
     j=best
    }
    for(let k=0;k<3;k++)out.data[4*i+k]=rgba[4*j+k]
    out.data[4*i+3]=255
   }
   paint.putImageData(out,0,0)
  }
  const loft=solid&&/^(head|body|hair|hat)$/.test(id)&&
    !(id==='head'&&/High Five|Star Head/.test(name))&&
    !(id==='hair'&&p.order<skull.order)&&!(id==='hat'&&/Princess/.test(name))
  if(solid){
   const count=new Map()
   for(let i=0;i<d.length;i++){
    if(d[i]<Math.min(3,radius*.45)||rgba[4*i+3]<235)continue
    const [r,g,b]=rgba.subarray(i*4,i*4+3)
    const k=(r>>4)*256+(g>>4)*16+(b>>4)
    const q=count.get(k)||[0,0,0,0]
    q[0]++;q[1]+=r;q[2]+=g;q[3]+=b;count.set(k,q)
   }
   const [num,r,g,b]=[...count.values()].sort((a,b)=>b[0]-a[0])[0]||[1,255,248,230]
   paint.fillStyle=id==='head'&&name==='Astronaut'?'#fff8e6':'rgb('+[r,g,b].map(x=>Math.round(x/num)).join(',')+')'
   paint.fillRect(0,0,n,h+2)
  }
  const zMap=new Float32Array(d.length),inv=m.inverse()
  const zMax=max(.55,radius*depth*hypot(m.a,m.b))
  p.radius=zMax
  p.zAt=(x,y)=>{
   const u=clamp(((x+240)*inv.a+(397-y)*inv.c+inv.e-f.x)/dx+.5,0,w+.99)
   const v=clamp(((x+240)*inv.b+(397-y)*inv.d+inv.f-f.y)/dy+.5,0,h+.99)
   const i=Math.floor(u),j=Math.floor(v),k=j*n+i
   return mix(mix(zMap[k],zMap[k+1],u-i),mix(zMap[k+n],zMap[k+n+1],u-i),v-j)
  }
  const pos=[],uv=[],tris=[],wall=[]
  for(let j=0;j<h+2;j++)for(let i=0;i<w+2;i++){
   const index=j*n+i,u=(i-.5)/w,v=(j-.5)/h
   const a=f.x+u*f.w,b=f.y+v*f.h,x=m.a*a+m.c*b+m.e-240,y=397-(m.b*a+m.d*b+m.f)
   const r=d[index]/(radius||1),curve=r*(2-r)
   const thick=zMax*(id==='head'?Math.sqrt(curve):.24*Math.sqrt(curve)+.76*curve)
   const band=solid?1-ease((d[index]-min(3,radius*.32))/min(3.5,radius*.45)):0
   wall.push(band,band)
   const z=offset+(anchor?max(anchor.radius*.23,anchor.zAt(x,y)):0)
   zMap[index]=z+thick
   pos.push(x,y,z+thick,x,y,z-thick);uv.push(u,1-v,u,1-v)
   if(!i||!j||!(d[index]||d[index-1]||d[index-n]||d[index-n-1]))continue
   const A=2*index,B=A-2,C=A-2*n,D=C-2
   tris.push(D,B,A,D,A,C,D+1,A+1,B+1,D+1,C+1,A+1)
  }
  if(loft){
   // Follow the horizontal sections of the original silhouette. Front
   // pigments span a half-turn only. The rear keeps the costume color.
   const rows=[],slices=48
   const boxy=/TV|Spritz|House Head|Robot/.test(name)&&id!=='body'||name==='TV'
   const depthRatio=(id==='body'?.68:id==='head'?.88:.8)
   const maxDepth=(id==='hat'?min(f.w*.49,f.h*.93):id==='body'?min(f.w*.35,f.h*.48):min(f.w*.455,f.h*.56))
   const cap=/^(hat|hair|headwear|hair_back|roof)$/.test(id)
   for(let j=1;j<=h;j++){
    if(name==='Alien'&&id==='head'&&j<h*.206)continue
    let lo=1,hi=w
    while(lo<=w&&d[j*n+lo]===0)lo++
    while(hi>=1&&d[j*n+hi]===0)hi--
    if(hi<lo)continue
    const r=.5*(hi-lo+1),x=.5*(hi+lo)
    rows.push({j,r,x,z:min(maxDepth,dx*r*depthRatio)})
   }
   if(rows.length>1){
    const first=rows[0],last=rows.at(-1)
    rows.unshift({...first,j:first.j-.5,r:0,z:0})
    rows.push({...last,j:last.j+.5,r:0,z:0})
    pos.length=uv.length=tris.length=wall.length=0
    p.radius=max(...rows.map(row=>row.z))
    const weights=(x)=>Math.sign(x)*Math.pow(abs(x),boxy?.39:.9)
    for(let k=0;k<rows.length;k++){
     const row=rows[k],a=rows[max(0,k-1)],b=rows[min(rows.length-1,k+1)]
     const r=(row.r*6+a.r+b.r)/8,z=(row.z*6+a.z+b.z)/8,x=(row.x*6+a.x+b.x)/8
     for(let q=0;q<slices;q++){
      const theta=q*TAU/slices,across=weights(sin(theta)),front=weights(cos(theta))
      const u=(x+across*r-.5)/w,v=(row.j-.5)/h
      const xx=f.x+u*f.w,yy=f.y+v*f.h
      pos.push(m.a*xx+m.c*yy+m.e-240,397-(m.b*xx+m.d*yy+m.f),offset+front*z)
      uv.push(u,1-v)
      wall.push(front<0?1+ease((-front-.44)/.31):1-ease((front-.44)/.31))
      if(k){
       const top=(k-1)*slices+q,next=(k-1)*slices+(q+1)%slices
       tris.push(top,top+slices,next,next,next+slices,top+slices)
      }
     }
    }
    p.zAt=(x,y)=>{
     const u=((x+240)*inv.a+(397-y)*inv.c+inv.e-f.x)/dx+.5
     const v=((x+240)*inv.b+(397-y)*inv.d+inv.f-f.y)/dy+.5
     const k=clamp(v-first.j+1,1,rows.length-2),a=rows[Math.floor(k)],b=rows[Math.ceil(k)]
     const point=row=>{
      const arc=abs((u-row.x)/row.r),power=boxy?5:2.22
      return row.z*Math.pow(max(0,1-arc**power),1/power)
     }
     return offset+mix(point(a),point(b),k%1)
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('rim',new T.Float32BufferAttribute(wall,1))
  g.setIndex(tris)
  const texture=new T.Texture(image);texture.needsUpdate=true
  // Ink in a saved insert already includes its own edge. Preserve those
  // weights instead of charging a second outline to the adjacent solid.
  const color=solid?new T.Texture(fillTile):texture
  color.needsUpdate=true
  const material=new T.ShaderMaterial({side:T.DoubleSide,
   uniforms:{rear:{value:back[id==='body'?'body':'head']||color},closed:{value:loft||(solid&&/^(pony|hair_front|hair_back|hair|head|petals|saucer|shoulder_left|shoulder_right)$/.test(id))},drawing:{value:texture},fill:{value:color},padding:{value:new T.Vector2(1/n,1/(h+2))},tag:{value:((solid?(id==="head"?164:163):184)+24)/255}},
   vertexShader:'attribute float rim; varying float border; varying vec2 st; varying vec2 reverseUV;void main(){border=rim;reverseUV=vec2(240.-position.x,83.+position.y)/480.;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying float border; varying vec2 st; varying vec2 reverseUV; uniform vec2 padding; uniform sampler2D rear;uniform sampler2D fill;uniform sampler2D drawing;uniform float tag;uniform bool closed;void main(){vec4 col=texture2D(drawing,st);if(col.a<.42&&!closed)discard;vec4 tint=texture2D(fill,padding+(1.-2.*padding)*st);vec3 wall=tint.a<.05?vec3(.99,.96,.89):tint.rgb/max(.01,tint.a);if(col.a<.65)col.rgb=wall;vec4 back=texture2D(rear,reverseUV);vec3 base=mix(col.rgb,wall,min(border,1.));gl_FragColor=vec4(mix(base,back.rgb,back.a*max(0.,border-1.)),tag);}'})
  const mesh=new T.Mesh(g,material);mesh.name=id;p.mesh=mesh
  return p
 }
 function pivot(parent,at){
  const node=group(parent)
  node.position.copy(at).sub(parent.userData.bind)
  node.userData.bind=at.clone()
  return node
 }
 body.userData.bind=hip;head.userData.bind=skull.origin
 function mount(p,parent){
  parent.add(p.mesh)
  p.mesh.position.copy(parent.userData.bind).negate()
 }
 fit(torso,.88);mount(torso,body)
 const lead=skull===torso?0:max(8,torso.radius*.47)
 if(skull!==torso){fit(skull,.91,null,lead);mount(skull,head)}
 if(name==='Alien'){
  for(const sign of [-1,1]){
   const tip=V(sign*30,126,lead)
   rod(head,ink,1.75,V(sign*18,89,lead),tip)
   egg(head,ink,tip.x,tip.y,tip.z,5)
  }
  // A continuous hull and portholes, with no cut-out strip edge-on.
  egg(body,0x6eb6b2,0,-6,0,81,13.5,62,48)
  for(let i=0;i<14;i++){
   const a=TAU*i/14
   egg(body,gold,78*sin(a),-6,60*cos(a),4.2)
  }
 }
 const arms=[],eyes=[],accents=[]
 let mouth
 const joints=new Map()
 for(const side of [-1,1]){
  const end=side<0?'left':'right'
  const arm=parts.get('arm_'+end),fore=parts.get('forearm_'+end),hand=parts.get('hand_'+end)
  if(!arm)continue
  const z=torso.radius*(name==='Ace'?.56:arm.order>torso.order?1.02:.28)
  const shoulder=pivot(body,arm.origin.clone().setZ(z))
  if(name==='Ace'){
   // The folded upper arms start out in front of the chest. Bridge
   // that depth with a short rounded sleeve at each saved pivot.
   const sleeve=egg(shoulder,0xa694be,-side*2,0,-z*.55,9,8,z*.86,24)
   paintMesh(sleeve,163)
  }
  const elbow=pivot(shoulder,(fore||hand||arm).origin.clone().setZ(z))
  const wrist=pivot(elbow,(hand||fore||arm).origin.clone().setZ(z))
  arms.push({side,shoulder,elbow,wrist})
  for(const [id,o] of [['arm',shoulder],['forearm',elbow],['hand',wrist],['shoulder',shoulder]]){
   const p=parts.get(id+'_'+end)
   if(!p)continue
   mount(fit(p,id==='hand'?.72:.94,null,z+(id==='shoulder'?2:0)),o)
   joints.set(p.l.id,o)
  }
 }
 let level=0
 for(const [id,p] of parts){
  if(name==='Alien'&&(id==='saucer'||id==='rim'))continue
  if(p.mesh||id==='shorts'||/^(shoe|leg)_/.test(id))continue
  const parent=p.l.parent
  const face=parent==='head'||/^(eye|ear|nose|mouth|hair|hat|muzzle|brow|mustache|tuft|glasses|whisker|lash|freckle|roof|chimney|smoke|horn|spike|top_fin|tail_fin|petals|ring|nest_bird|antenna|cap_patch|helmet_patch|headband_patch|flower_clip|postal_patch|bolt_patch|stars_|scar|nostrils|patch)/.test(id)
  const base=face?skull:torso
  const rear=p.order<base.order
  const floating=/^(ear|tuft|antenna|horn|spike|top_fin|tail_fin|petals|smoke|chimney|stars_|tail|power_cord|hair_back|ring_back)/.test(id)
  const limb=joints.get(parent)
  let target=limb||(face?head:body)
  let z=rear?-base.radius*.63:0,thick=.1,anchor=base
  if(id==='hair'&&rear){
   anchor=null;thick=.52;z=-base.radius*.65
  }else if(limb){
   anchor=null;z=limb.userData.bind.z+5;thick=.45
  }else if(id==='shorts'){
   anchor=null;z=-2;thick=.84
  }else if(floating||rear){
   anchor=null;thick=.54;z=(face?lead:0)-(rear?base.radius*.56:0)
  }else{
   z=.73+(++level)*.34
   if(/^(hat|headwear|hair|hair_back)$/.test(id)){
    anchor=null;z=lead+(id==='hat'?7:1);thick=1
   }else if(/^(cap_patch|postal_patch|helmet_patch|headband_patch|bolt_patch)$/.test(id)&&parts.get('hat')?.mesh){
    anchor=parts.get('hat');z=2
   }else if(/^(hair_front|roof|muzzle|satchel|prop|saucer|pon[y]|ring)$/.test(id))thick=.19
   if(/^(eye|nose|mouth|whisker)/.test(id)&&parts.has('muzzle'))z+=parts.get('muzzle').radius||0
  }
  if(name==='Gus'&&/^eye_/.test(id)){anchor=skull;z=9;thick=.06}
  if(id==='flower_clip'){anchor=skull;z=16;thick=.17}
  if(id==='petals'){anchor=null;thick=.85;z=lead-3}
  if(id==='waist_shirt'){
   // The shirt tails and cockpit sit outside the hips even below the torso.
   anchor=null;thick=.24;z=torso.radius+18
  }
  if(id==='pony'){
   z=torso.radius+39;thick=.92
  }
  if(id==='hair_front'&&name==='Cowboy'){
   anchor=null;thick=1.38;z=lead+skull.radius*.28
  }
  if(id==='headwear'){anchor=skull;z=5;thick=.05}
  if(id==='hat'&&['Jo','Pip','Nico','Ace'].includes(name)){
   anchor=parts.get('hair')||skull;z=4;thick=.06
  }
  fit(p,thick,anchor,z)
  if(id==='hat'&&['Gus','Kit','Cap Boy'].includes(name)){
   const back=name==='Kit',r=skull.radius
   const visor=egg(head,back?0x377977:name==='Gus'?0xf1bb40:paper,
    0,p.origin.y-skull.origin.y+(back?3:0),lead+(back?-1:1)*r*.93,r*.78,2.9,r*.63,32)
   visor.rotation.x=back?-.09:.09
  }
  if(/^(eye_left|eye_right|eye)$/.test(id)){
   target=pivot(target,p.origin);eyes.push(target)
  }else if(id==='mouth'){
   target=pivot(target,p.origin);mouth=target
  }else if(/^(antenna|tail|ear_|power_cord|smoke|flower_clip|tuft|prop$|nest_bird|frog|ring|spike)/.test(id)){
   target=pivot(target,p.origin);accents.push({id,target})
  }
  mount(p,target)
 }
 function pose(u,t){
  // Timed accents keep the saved Stand untouched. The courier checks
  // the satchel, the inspector sizes you up and the cook sniffs the air.
  const still=u.act==='Rest',talk=u.act==='Talk',hop=u.act==='Hop'?max(0,1-((u.phase-.47)/.29)**2)*46:0
  const g=streetGait(u,t,root.scale.x,116,182)
  const breath=still?0:sin(t*2.55)*(1-g.weight),chat=talk?sin(12*t):0
  const listen=still?0:(1-g.weight)*(.5+.5*sin(2.4*t-.55))**5
  body.position.set(hip.x+g.sway*2,hip.y+hop+g.rise*3+breath*1.15,0)
  body.rotation.set(g.lean,-.112*g.drive,g.roll)
  head.rotation.set(.042*chat+.03*g.rise,-.13*listen+.055*g.drive,.042*breath+.065*g.wave)
  if(name==='Alien')body.position.y+=13
  if(!still){
   const beat=listen*(1-g.weight)
   if(name==='Bea'){head.rotation.x+=beat*.24;head.rotation.y+=beat*.26}
   if(name==='Inspector')head.rotation.z-=beat*.17
   if(name==='Sal')head.rotation.x-=beat*(.17+.052*sin(13*t))
   if(name==='Windy Hat')body.rotation.z+=.033*sin(3*t)
   if(name==='Robot')head.rotation.y=Math.round(head.rotation.y*14)/14
   if(name==='Dog')head.rotation.z+=beat*.21
   if(name==='Alien')body.position.y+=3.6*sin(2*t)
   if(name==='Gus')head.rotation.x+=.12*beat
  }
  legs(g,t,hop)
  for(const {side,shoulder,elbow,wrist} of arms){
   const carrying=(side<0&&name==='Cowboy')||(side>0&&['Gus','Dee'].includes(name))
   const wave=(side===(['Gus','Dee'].includes(name)?-1:1)?g.wave:0)
   if(name==='Dee'&&side<0){
    // This arm already bends up to the ear cup in the saved Stand.
    shoulder.rotation.set(-.08*g.drive,0,-.16*wave)
    elbow.rotation.set(0,0,wave*(.75+.12*sin(t*11)))
    wrist.rotation.z=.28*wave*sin(t*11)
    continue
   }
   if(name==='Ace'){
    // Unfold toward the face from the crossed forearms and wave at
    // the wrist. An outward turn would pull the elbow past the sleeve.
    shoulder.rotation.set(-.16*g.drive,0,side*(.06*breath+.36*wave))
    elbow.rotation.set(-.08*g.runBlend,0,-1.69*wave)
    wrist.rotation.z=wave*.29*sin(t*11)
    continue
   }
   if(carrying){
    shoulder.rotation.set(-side*.12*g.drive,0,side*(.03*breath+.002*hop))
    elbow.rotation.set(-.09*g.runBlend,0,side*.05*chat)
    wrist.rotation.z=.05*breath
    continue
   }
   shoulder.rotation.set(-side*g.drive*(.6+.29*g.runBlend),0,side*(.046*breath+.014*hop+.98*wave))
   elbow.rotation.set(-g.runBlend*.86-.16*g.weight,0,side*(wave*(1.35+.21*sin(t*11))+.15*chat))
   wrist.rotation.z=wave*.32*sin(t*11)
  }
  for(const eye of eyes)eye.scale.y=still?1:1-.92*max(0,1-abs(t%3.72-2.4)/.078)
  if(mouth)mouth.scale.y=talk?1.25+.49*chat:1
  for(const {target,id} of accents)target.rotation.z=still?0:(/left/.test(id)?-1:1)*(.05*breath+.06*g.drive+.003*hop)
 }
 world.add(root)
 return {root,pose,baseline:397}
}

// Only borrow a sprite during its ordinary saved-rig pass. Vehicles,
// sequences with held objects, custom replacements and distant actors
// keep the original painter and all of its interaction coordinates.
const syncTown3=(()=>{
 const keys=new Map(Object.entries(castRoles).slice(31,79).map(([k,id])=>[id,k]))
 const pool=new Map(),hidden=new Map(),failed=new Set()
 let rigs,images,solver
 function syncTown3(t,active){
  for(const [src,mask] of hidden)src.layers.mask=mask
  hidden.clear()
  for(const slots of pool.values()){
   for(let i=0;i<slots.used;i++)slots[i].root.visible=false
   slots.used=0
  }
  if(!active||!solver||INTERIOR.on)return false
  function show(src,key,size){
   if(!key||!rigs?.[key]?.views?.front||failed.has(key)||hidden.has(src)||
     !src.parent||!src.visible||!src.layers.mask||src.material?.visible===false)return
   const at=src.getWorldPosition(V())
   if(cam.position.distanceToSquared(at)>26*26||images.ready?.(key)===false)return
   if(!pool.has(key))pool.set(key,Object.assign([],{used:0}))
   const slots=pool.get(key),u=src.userData
   try{
    const h=slots[slots.used]??=makeTown3(key,rigs[key],images,solver)
    h.root.visible=false
    h.root.position.copy(at)
    h.root.scale.setScalar(size)
    h.root.rotation.y=Math.atan2(u.hx??0,u.hz??1)
    h.pose(u,t)
    h.root.visible=true;slots.used++
    hidden.set(src,src.layers.mask);src.layers.mask=0
   }catch(e){failed.add(key);console.warn('Using saved art for',key,e)}
  }
  for(const src of placed3)show(src,keys.get(src.userData.neighborRole),src.userData.actorHeight*1.35/480)
  for(const list of [people,sidewalkPeople])for(const {m} of list){
   const key=m?.userData.townPart
   if(key&&keys.get(castRoles[key])===key)show(m,key,m.scale.x/480)
  }
  return hidden.size>0
 }
 syncTown3.setup=(r,i,s)=>{rigs=r;images=i;solver=s}
 return syncTown3
})()
