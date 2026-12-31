// Read-only first fittings. Build rounded surfaces from individual saved
// cutouts, in Parts units. Neither the game nor the library is modified.
function volumeStudy(T,canvas){
 const scene=new T.Scene(),model=new T.Group()
 scene.add(model)
 const camera=new T.OrthographicCamera(-240,240,397,-83,1,1800)
 camera.position.z=900
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(960,960,false)
 let cache=new Map(),rig,images,bundle,identity,frame,mouse,bird
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=960
 const ctx=sheet.getContext('2d')
 const pi=Math.PI
 function clear(){
  model.clear()
  for(const {mesh} of cache.values()){
   mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose()
  }
  cache.clear()
 }
 async function load(key,b){
  const pool=new Map()
  const used=new Set()
  function collect(node){
   if(typeof node==='string'&&(b.stock[node]||b.custom[node]))used.add(node)
   if(node&&typeof node==='object')Object.values(node).forEach(collect)
  }
  collect(b.views.front)
  for(const item of [...used].map(k=>b.custom[k]||b.stock[k]))for(const url of [item.url,item.talk?.url]){
   if(!url||pool.has(url))continue
   const im=new Image();im.src=url;pool.set(url,im)
  }
  await Promise.all([...pool.values()].map(im=>im.decode()))
  return ()=>{
   clear();identity=key;bundle=b;images=pool;rig=liveActor(key,b)
   mouse=key.includes('Mouse ·');bird=b.views.front.some(l=>l.kind==='wing')
   frame=null
  }
 }
 // The distance to the nearest ink edge gives a rounded cross section.
 // Meshes retain their own pivots, artwork and depth through every turn.
 function shell(im,f,l){
  const id=l.id,wide=/^(head|body|shorts|hat|saucer|shoe_.*)$/.test(id)
  const w=Math.max(8,Math.min(110,Math.ceil(2*f.w))),h=Math.max(8,Math.min(110,Math.ceil(2*f.h)))
  const tile=document.createElement('canvas');tile.width=w+2;tile.height=h+2
  const c=tile.getContext('2d');c.drawImage(im,1,1,w,h)
  const rgba=c.getImageData(0,0,w+2,h+2).data,d=new Float32Array(rgba.length/4),n=w+2
  const dx=f.w/w,dy=f.h/h,diag=Math.hypot(dx,dy)
  for(let i=0;i<d.length;i++)if(rgba[4*i+3]>65)d[i]=999
  for(let j=1;j<=h;j++)for(let i=j*n+1;i<=j*n+w;i++)
   d[i]=Math.min(d[i],d[i-1]+dx,d[i-n]+dy,d[i-n-1]+diag,d[i-n+1]+diag)
  let radius=0
  for(let j=h;j>0;j--)for(let i=j*n+w;i>j*n;i--){
   d[i]=Math.min(d[i],d[i+1]+dx,d[i+n]+dy,d[i+n+1]+diag,d[i+n-1]+diag)
   radius=Math.max(radius,d[i])
  }
  const detail=!/^(body|head|shorts|saucer|hair_back|wing_.*|leg_.*|arm_.*|forearm_.*|shoe_.*|ear_.*|hand_.*|tail|prop.*|beak|bill|nose|muzzle)$/.test(id)
  const thick=detail?.09:/^shoe/.test(id)?1.42:wide?.84:/^ear|^wing/.test(id)?.46:.74
  const depth=Math.max(.32,radius*thick),pos=[],uv=[],indices=[],shade=[]
  for(let y=0;y<h+2;y++)for(let x=0;x<w+2;x++){
   const u=(x-.5)/w,v=(y-.5)/h,i=y*n+x
   const t=Math.min(1,d[i]/Math.max(.01,radius))
   // Round the middle, then ease the last few texels gently into the ink.
   // A vertical tangent at the trim would expose both edges on a turn.
   const curve=t*(2-t)
   const z=depth*(.3*Math.sqrt(curve)+.7*curve)
   for(const side of [1,-1]){
    pos.push(f.x+u*f.w,-f.y-v*f.h,side*z);uv.push(u,1-v)
    const light=(bird&&id==='head')||detail?1:.95+.05*Math.min(1,t*3)
    shade.push(light,light,light)
   }
   if(!y||!x||!(d[i]||d[i-1]||d[i-n]||d[i-n-1]))continue
   const a=i*2,b=a-2,e=a-2*n,g=e-2
   indices.push(g,b,a,g,a,e,g+1,a+1,b+1,g+1,e+1,a+1)
  }
  const geo=new T.BufferGeometry()
  for(const [key,array,size] of [['position',pos,3],['uv',uv,2],['color',shade,3]])geo.setAttribute(key,new T.Float32BufferAttribute(array,size))
  geo.setIndex(indices)
  const map=new T.Texture(im);map.needsUpdate=true
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,vertexColors:true,alphaTest:.32,side:T.DoubleSide}))
  mesh.name=id;mesh.matrixAutoUpdate=false;model.add(mesh)
  return {mesh,depth,detail,base:detail?geo.attributes.position.array.slice():null,surface(x,y){
   const i=Math.min(w,Math.max(1,Math.round((x-f.x)/dx+.5)))
   const j=Math.min(h,Math.max(1,Math.round((y-f.y)/dy+.5)))
   const k=6*(j*n+i)+2
   return pos[k]
  }}
 }
 function draw(action,t,yaw=0){
  if(!frame||frame.act!==action||t<frame.t){rig.reset();frame=null}
  const next=rig.sample(0,action,t)
  if(next){frame=next;frame.t=t;rig.draw(ctx,images,frame)}
  for(const {mesh} of cache.values())mesh.visible=false
  const pieces=[],by=new Map()
  for(const l of frame.ls){
   if(l.hide||!frame.mats.has(l))continue
   // Both wings come from the same shoulder drawing for this bird.
   // Pose artwork can change on the reference side only.
   const wing=bird&&l.kind==='wing'?bundle.views.front.find(o=>o.id==='wing_left'):null
   const cut=wing||l,item=bundle.custom[cut.k]||bundle.stock[cut.k]
   const {f,m,surface}=rig.volume(frame,l,item,wing)
   if(wing){
    const sx=Math.hypot(m.a,m.b)||1,sy=Math.hypot(m.c,m.d)||1
    const size=wing.scale??1
    m.scaleSelf((l.id==='wing_right'?-1:1)*size/sx,size/sy)
   }
   const k=[l.id,cut.k,f.speak,f.x,f.y,f.w,f.h].join('/')
   if(!cache.has(k))cache.set(k,shell(surface(images),f,l))
   const p={...cache.get(k),l,m};pieces.push(p);by.set(l.id,p)
  }
  const still=action==='Rest',walk=action==='Walk'||action==='Run'
  const phase=2*pi*(frame.u??0),beat=still?0:Math.sin(phase),sway=still?0:Math.sin(phase-.55)
  const head=by.get('head')||by.get('body'),body=by.get('body')||head
  const scale=p=>p?Math.hypot(p.m.a,p.m.b):1
  const size=p=>(p?.depth||0)*scale(p)
  const top=size(head),chest=size(body),lift=head===body?0:Math.max(2,chest*(bird?.89:.39))
  // The head and its entire family turn together, about the neck.
  // Gestures play on the action clock and resolve at the loop boundary.
  const name=identity.split(' ·')[0]
  const pulse=(at,width)=>Math.exp(-(((frame.u-at)/width)**2))
  const listen=still||walk?0:pulse(.32,.105)-.38*pulse(.54,.08)
  const bounce=action==='Talk'?Math.sin(3*phase):0
  const attitude=/Dee|Jo|Nico|Ollie|Kit|Striped Kid|DJ Mouse/.test(name)?.14:
   /Princess|Curator|Librarian|Queen|Flower|Star Glasses/.test(name)?-.105:
   /Inspector|Sal|Officer|Teacher|Scientist/.test(name)?-.055:.072
  const nod=bird?.14*listen:mouse?.08*listen:.045*bounce
  const cock=listen*attitude+(name==='Dee'?.075*Math.sin(phase*2):0)
  const turn=new T.Matrix4().makeTranslation(head.m.e-240,397-head.m.f,lift)
   .multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(nod,listen*.09,cock)))
   .multiply(new T.Matrix4().makeTranslation(240-head.m.e,head.m.f-397,-lift))
  function onHead(l){
   for(let i=0;l&&i<8;i++){
    if(l.id==='head')return true
    l=by.get(l.parent)?.l
   }
   return false
  }
  const blink=still?1:1-.9*Math.max(0,1-Math.abs((t%3.25)-2.58)/.09)
  let detailLevel=0
  for(const piece of pieces){
   const {l,m,mesh,depth,detail,base}=piece
   const id=l.id,s=id.endsWith('left')?-1:1
   let z=0,tilt=0,spin=0,twist=0,sy=1
   function seat(p){
    const local=p.m.inverse().transformPoint({x:m.e,y:m.f})
    return p.surface(local.x,local.y)*scale(p)
   }
   const face=lift+seat(head)
   const inFront=pieces.indexOf(piece)>pieces.indexOf(body)
   if(id==='head')z=lift
   else if(id==='body')z=0
   else if(/^leg|^shoe/.test(id)){
    const step=walk?s*Math.cos(phase):0
    const reach=(mouse?12:bird?9:19)*step
    if(/^shoe/.test(id)){z=reach+depth*.4;spin=s*.14}
    else {tilt=-Math.atan2(reach,l.h);sy=Math.hypot(1,reach/l.h)}
   }else if(/^arm|^forearm|^hand|^shoulder|^prop|^cord/.test(id)){
    const swing=walk?-s*Math.cos(phase)*(mouse?10:16):0
    const distal=/^hand|^prop|^cord/.test(id)
    z=(mouse?.66:.35)*chest+swing*(distal?1:/^forearm/.test(id)?.55:0)
    if(inFront&&!mouse)z+=chest*.84+3
    if(distal)z+=depth*.45
    if(/^prop|^cord/.test(id))z+=6
    if(!distal)tilt=-Math.atan2(.5*swing,l.h)
   }else if(id==='shorts')z=2
   else if(id==='tail'||id.endsWith('_back')||id==='power_cord'){z=-chest*.72;twist=.12*sway;spin=.28*beat}
   else if(/^wing|^flap/.test(id)){z=chest*.73;spin=s*(.22+.12*beat);tilt=.2*sway}
   else if(/^ear_/.test(id)){z=lift-(mouse?.15:.02)*top;spin=s*.23;twist=s*(mouse?.055:.02)*sway}
   else if(id==='hair'&&pieces.indexOf(by.get(id))<pieces.indexOf(head))z=lift-top*.62
   else if(id==='hat'||id==='cap'){
    z=lift+Math.max(seat(head),top*.68)+.6
    twist=(mouse&&l.w<35?.08:.027)*sway;tilt=.035*beat
   }else if(/^(roof|hair|headwear|tuft|helmet)$/.test(id)){
    z=lift+top*.15;twist=.017*sway
   }else if(/^(antenna|horn|smoke|spike|chimney|top_fin|tail_fin|petals)/.test(id)){
    z=lift;twist=(id==='smoke'?.15:.045)*sway
   }else if(l.parent==='head'||/^(eye|nose|mouth|beak|bill|glasses|whisker)/.test(id)){
    z=(id==='glasses'?lift+top:face)+(/^(nose|beak|bill)/.test(id)?4:/^(eye_|mouth|brow|mustache)/.test(id)?2:id==='glasses'?3:.5)
    if(/^eye_(left|right)$/.test(id))sy=blink
    if(id==='beak'||id==='bill')tilt=action==='Talk'?.1*Math.sin(phase*3):0
    if(id==='flower_clip')twist=.08*sway
   }else z=Math.max(.25*chest,seat(body))+1
   // Fit printed details to the underlying convex surface. Keep layer
   // order for opaque lenses, uniform insignia and overlapping hats.
   const isFace=onHead(l)||/^(eye|mouth|nose|glasses|brow|lash|beak|bill|muzzle|hat|freckle|whisker|cap|headwear|hair_front)/.test(id)
   if((detail&&inFront&&!/^(shoulder|horn|antenna|tail_fin|top_fin|spike|chimney|petals|smoke|cord|ring_back|power_cord|earring)/.test(id))||/^(nose|beak|bill|muzzle)$/.test(id)){
    const anchor=isFace?head:body
    const a=anchor.m.inverse().multiply(m),pos=mesh.geometry.attributes.position
    const unit=scale(piece),radius=size(anchor)
    z=(isFace?lift:0)+.65+(++detailLevel)*.51
    if(isFace&&by.has('glasses')&&/^eye_/.test(id))z+=1.8
    if(isFace&&by.has('muzzle')&&/^(nose|mouth)/.test(id))z+=size(by.get('muzzle'))*.86
    if(base){
     for(let j=0;j<base.length;j+=6){
      const x=base[j],y=-base[j+1]
      const u=a.a*x+a.c*y+a.e,v=a.b*x+a.d*y+a.f
      const surface=Math.max(radius*(id==='ring'?.84:.48),anchor.surface(u,v)*scale(anchor))
      const level=surface/unit
      pos.array[j+2]=level+Math.min(.45,base[j+2])
      pos.array[j+5]=level-Math.min(.45,base[j+2])
     }
     pos.needsUpdate=true
    }else z+=seat(anchor)
    if(id==='hat'||id==='cap')twist=tilt=0
    if(id==='waist_shirt'||id==='rim')z+=size(by.get('shorts'))*.75
    if(id==='ring'){twist=.04*sway;z+=3}
    if(id==='hat'&&mouse&&l.w<35)twist=.09*sway
   }
   if(id==='saucer')z=-depth
   if(id==='petals')z=lift+top*.19
   if(id==='ring'||id==='ring_back')z+=id==='ring'?4:-2
   if(id==='sprout'&&name==='Broccoli')z+=top*.52

   if(id==='prop_right'&&name==='Gus')z+=8
   if(id==='mouth'&&by.has('muzzle'))z+=size(by.get('muzzle'))*.78
   if(id==='nose'&&by.has('muzzle'))z+=size(by.get('muzzle'))*.54
   if(id==='rim')z=chest+3
   if(id==='hair'&&pieces.indexOf(piece)<pieces.indexOf(head))z=-top*.72
   if(id==='shorts')z=-size(piece)*.65
   if(id==='wing_left'||id==='wing_right'){
    z=chest*.92
    twist=s*((action==='Wave'&&s>0?.35*listen:0)+.06*sway)
   }
   if(id==='tail'&&mouse)twist+=.22*listen
   if(id==='ear_left'||id==='ear_right'){
    if(mouse)twist+=s*.1*(pulse(.26,.04)-pulse(.36,.035))*(still?0:1)
    if(name==='Rabbit'||name==='Dog')twist+=s*.19*listen
   }
   mesh.visible=true
   mesh.matrix.set(m.a,-m.c,0,m.e-240,-m.b,m.d,0,397-m.f,0,0,Math.hypot(m.a,m.b),z,0,0,0,1)
   mesh.matrix.multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(tilt,spin,twist))).scale(new T.Vector3(1,sy,1))
   if(onHead(l))mesh.matrix.premultiply(turn)
   mesh.matrixWorldNeedsUpdate=true
  }
  model.rotation.y=yaw
  renderer.render(scene,camera)
  return sheet
 }
 return {load,draw,dispose(){clear();renderer.dispose()}}
}
