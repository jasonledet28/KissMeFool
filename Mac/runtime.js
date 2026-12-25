(()=>{
const exit=document.createElement('button')
exit.textContent='←  Back to editor'
const dock=document.createElement('div')
dock.className='previewDock'
dock.style='position:fixed;z-index:10000;bottom:var(--ui-bottom,40px);left:50%;transform:translateX(-50%);display:flex;align-items:stretch;gap:6px;white-space:nowrap'
exit.style='background:#242b26;color:white;border:0;border-radius:9px;padding:10px 18px;font:600 14px system-ui;cursor:pointer'
exit.onclick=()=>{
 if(window.resumeUnsavedEdit?.())return
 window.webkit.messageHandlers.studio.postMessage({exit:true})
}
exit.classList.add('previewExit');dock.append(exit);document.body.append(dock)
const info=document.createElement('div')
info.style='position:fixed;z-index:2000;bottom:57px;left:50%;transform:translateX(-50%);background:#fff9e6;border-radius:8px;padding:6px 12px;font:600 13px system-ui;pointer-events:none'
document.body.append(info)
info.textContent='Loading Park Slope…'
const fountainGlints=[]
function fitFountain(m,x,z,water){
 const sparkle=new THREE.Mesh(new THREE.SphereGeometry(.84,7,5),new THREE.MeshBasicMaterial({color:0xfffee8}))
 m.add(sparkle)
 const glint={sparkle,x,z}
 fountainGlints.push(glint)
 return (x,z,a,k)=>{
  glint.x=x;glint.z=z
  water.x=x-.22*k*Math.cos(a);water.z=z+.22*k*Math.sin(a);water.r=.9*k
 }
}
// A reversible index for the flattened triangles in each street material.
// Keep seams, cap centers, fill colors and the complete collision model intact.
function modelDetailControl(){
 const patterns=new Map(),parts=new WeakMap(),tracked=new WeakSet()
 let percent=100,saved=0
 function record(batch,geo,start){
  const p=geo.parameters
  if(!geo.index||!p)return
  let w,h,caps=false
  switch(geo.type){
   case 'CylinderGeometry':w=p.radialSegments;h=p.heightSegments;caps=true;if(w<=4)return;break
   case 'SphereGeometry':w=p.widthSegments;h=p.heightSegments;break
   case 'TorusGeometry':w=p.tubularSegments;h=p.radialSegments;break
   case 'TubeGeometry':w=p.radialSegments;h=p.tubularSegments;break
   default:return
  }
  const key=[geo.type,w,h,geo.index.count,p.thetaStart||0,p.thetaLength||0,p.radiusTop===0,p.radiusBottom===0].join('/')
  if(!patterns.has(key))patterns.set(key,{w,h,caps,sphere:geo.type==='SphereGeometry'&&p.thetaStart===0&&p.thetaLength===Math.PI,src:geo.index.array})
  ;(batch.curves??=[]).push({start,pattern:patterns.get(key)})
 }
 function reduced(pattern){
  if(pattern.percent===percent)return pattern.result
  const {src,w,h,caps}=pattern
  const cols=Math.min(w,Math.max(caps?4:5,Math.round(w*percent/100)))
  const rows=Math.min(h,Math.max(4,Math.round(h*percent/100)))
  const grid=(w+1)*(h+1)
  const snap=(j,n,m)=>Math.round(Math.round(j*m/n)*n/m)
  function collapse(i){
   if(i<grid){
    const row=snap(Math.floor(i/(w+1)),h,rows)
    // All longitudes coincide at each pole. The flattened source omits one corner there.
    if(pattern.sphere&&(row===0||row===h))return row===0?0:grid-1
    return row*(w+1)+snap(i%(w+1),w,cols)
   }
   // Cylinder caps each have w duplicate centers followed by w+1 rim vertices.
   const j=(i-grid)%(2*w+1)-w
   return j<0?i:i-j+snap(j,w,cols)
  }
  const first=[],out=[]
  for(let i=0;i<src.length;i++)first[src[i]]??=i
  for(let i=0;i<src.length;i+=3){
   const a=collapse(src[i]),b=collapse(src[i+1]),c=collapse(src[i+2])
   if(a===b||b===c||c===a)continue
   if(first[a]==null||first[b]==null||first[c]==null){
    pattern.percent=percent;pattern.result=Array.from(src,(_,j)=>j);return pattern.result
   }
   out.push(first[a],first[b],first[c])
  }
  pattern.percent=percent;pattern.result=out
  return out
 }
 function apply(geo,entry){
  if(entry.percent===percent)return
  const count=geo.attributes.position.count
  let next=null
  if(percent<100){
   const idx=[]
   let cursor=0
   for(const {start,pattern} of entry.curves){
    while(cursor<start)idx.push(cursor++)
    for(const j of reduced(pattern))idx.push(start+j)
    cursor=start+pattern.src.length
   }
   while(cursor<count)idx.push(cursor++)
   if(idx.length<count)next=idx
  }
  if(geo.index)geo.dispose()
  geo.setIndex(next)
  entry.percent=percent
 }
 function bind(geo,curves){
  if(!curves)return
  const entry={curves,percent:100}
  parts.set(geo,entry);apply(geo,entry)
 }
 function sync(root){
  root.traverse(o=>{
   const g=o.geometry,entry=parts.get(g)
   if(!entry)return
   apply(g,entry)
   if(tracked.has(o))return
   tracked.add(o)
   const before=o.onBeforeRender
   o.onBeforeRender=function(...args){
    before.apply(this,args)
    if(g.index)saved+=(g.attributes.position.count-g.index.count)/3*(this.isInstancedMesh?this.count:1)
   }
  })
 }
 return {record,bind,sync,set(value){percent=value;sync(scene)},reset(){saved=0},get saved(){return saved}}
}
const detailControl=modelDetailControl()
/*STREET*/
// Perch or forage with the same articulated city pigeon. Local +X is its beak.
function pigeonPose(model,index){
 const part=name=>model.getObjectByName(name)
 const head=part('Head'),eyes=part('Eyes'),wings=[part('Wing-1'),part('Wing1')],feet=[part('Foot-1'),part('Foot1')]
 const offset=index*2.37,rate=.93+(index*7%11)*.017
 const pose=(time,walk=0,flight=0)=>{
  const t=time*rate+offset,u=t%8.7,idle=(1-walk)*(1-flight)
  const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
  const hold=(start,end,r)=>ease((u-start)/r)*ease((end-u)/r)
  const glance=hold(.3,1.86,.22)-hold(4.9,6.52,.27)
  const peck=(hold(2.52,3.04,.23)+hold(3.18,3.61,.19))*idle
  const blink=t%3.13
  eyes.scale.y=1-.94*Math.max(0,1-Math.abs(blink-.1)/.09)
  head.rotation.set(.18*glance,.94*glance*(1-flight),.055*Math.sin(t*3.6)-1.48*peck-.3*flight,'YXZ')
  head.position.x=6+walk*1.7*Math.sin(t*16)
  head.position.y=16+.46*Math.sin(t*3.6)-.9*peck
  for(let i=0;i<2;i++){
   const sign=i?1:-1
   const lift=flight*4+walk*Math.max(0,sign*Math.sin(t*16))*2
   feet[i].position.y=10+lift
   feet[i].rotation.z=walk*sign*.31*Math.cos(t*16)-flight*.8
   const stretch=flight*(.7+.3*Math.sin(time*35))+.16*idle*hold(7,7.58,.25)
   wings[i].rotation.y=sign*stretch*1.34
   wings[i].rotation.z=-flight*.85*Math.sin(time*35)-.12*idle*hold(7,7.58,.25)
   wings[i].scale.x=1+flight*.5
  }
 }
 pose.walking=time=>(time*rate+offset)%8.7>4.1
 return pose
}
function startWildPigeons(){
 if(pigeons.some(b=>b.wild))return
 const master=streetModel3(THREE,'pigeon',{tone:window.roomTone})
 master.scale.setScalar(.0105)
 // Keep the town seed independent of flock size.
 const savedSeed=seed
 for(let i=0;i<10;i++){
  const m=master.clone(),{x,z}=spawnWalkable()
  m.position.set(x,surfaceY(x,z),z);scene.add(m)
  trackCharacter(m,.18)
  pigeons.push({wild:true,m,x,z,h:0,dir:rnd()*TAU,t:rnd()*3,flee:0,clock:0,pose:pigeonPose(m,i)})
 }
 seed=savedSeed
 FLOCK.t=0
}

window.labRig.birdScale=streetKit.propScale.pigeon[0]
window.runLab=async data=>{
 window.gameSound.configure(data)
 if(!window.labEditBridge&&window.labWorld&&!Object.keys(data.world||{}).length)data.world=window.labWorld
 const story={dialogue:{...data.dialogue},gumLessonArchive:data.gumLessonArchive,treehouseWelcomeArchive:data.treehouseWelcomeArchive}
 upgradeGumLesson(story)
 upgradeTreehouseWelcome(story)
 INTRO.dialogue=story.dialogue
 window.roomTone=data.district?.tone??3
 labDesign.apply(data.appearance)
 startResidents(data)
 const {svg,rig,clips}=window.labRig
 // The stock idle Ghost on Montgomery duplicates the walking resident.
 // Keep authored dialogue, quest roles and the stored editor scene intact.
 const actors=data.actors.filter(a=>{
  if(a.who!==1||a.part||a.act!=='Idle'||a.lines!=='Hi there!'||a.target||
     data.actors.some(other=>other.target===a.id)||data.streetPreview||
     Math.abs(a.z-SW_OFF_S)>.01||Math.abs(a.x-START.x)>4)return true
  const ghost=people.find(p=>p.ch===5)
  Object.assign(ghost,{alongX:true,fixed:a.z,s:a.x,dir:1,lat:0,crossing:null})
  return false
 })
 const images=new Map(),facadeSources=new Map()
 const prefix='data:image/svg+xml;charset=utf-8,'
 let inkOn=true,blackInk=68
 const contours=new Map(),flatMaps=new Map(),distanceStyled=new WeakSet()
 const inkCenter={value:new THREE.Vector2(P.x,P.z)},inkRange={value:40}
 // Use ground distance from the shoes, independent of camera zoom or building height.
 // Apply instance transforms before measuring, even when one batch spans several blocks.
 function fadeInk(m,flat){
  if(distanceStyled.has(m))return
  distanceStyled.add(m)
  const previous=m.onBeforeCompile,cache=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>cache+(flat?'|inkFace':'|inkShell')
  m.onBeforeCompile=function(shader,renderer){
   previous.call(this,shader,renderer)
   shader.uniforms.inkCenter=inkCenter
   shader.uniforms.inkRange=inkRange
   if(flat)shader.uniforms.flatInkMap={value:flat}
   shader.vertexShader='varying vec2 inkWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 inkPoint=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     inkPoint=instanceMatrix*inkPoint;
    #endif
    inkWorld=(modelMatrix*inkPoint).xz;
   `)
   shader.fragmentShader=`
    varying vec2 inkWorld;
    uniform vec2 inkCenter;
    uniform float inkRange;
    ${flat?'uniform sampler2D flatInkMap;':''}
   `+shader.fragmentShader.replace('#include <map_fragment>',`
    float inkWeight=1.-smoothstep(inkRange*.666667,inkRange,distance(inkWorld,inkCenter));
    ${flat? `
     vec4 inkPixel=mix(texture2D(flatInkMap,vUv),texture2D(map,vUv),inkWeight);
     diffuseColor*=mapTexelToLinear(inkPixel);
    ` : `
     // Screen-door coverage keeps opaque depth ordering on overlapping shells.
     if(inkWeight<=0.)discard;
     if(inkWeight<1. && fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=inkWeight)discard;
     #include <map_fragment>
    `}
   `)
  }
  m.needsUpdate=true
 }
 function bindFacade(m){
  const flat=flatMaps.get(m?.map)
  if(flat)fadeInk(m,flat)
 }
 // Black over the local fill. Keep the shell opaque so overlapping layers never darken twice.
 function styleContour(m,fill){
  if(!m||!(m.userData?.wallInk||m===inkMat||m.side===THREE.BackSide&&m.color&&!m.map&&!m.isShaderMaterial))return
  if(!contours.has(m)){
   if(!m.visible)return
   fadeInk(m)
   contours.set(m,m.vertexColors?new THREE.Color(0xffffff):fill?.clone()||new THREE.Color(0x988c79))
  }
  m.visible=inkOn
  m.color.copy(contours.get(m)).multiplyScalar(1-blackInk/100)
 }
 window.styleWorldContour=styleContour
 function tintedSource(svg){
  const shades=new Map()
  return prefix+encodeURIComponent(svg.replace(/( fill="(#[a-fA-F0-9]{3,6})" stroke=")(?!none")[^"]+"/g,(_,start,fill)=>{
   if(!inkOn)return start+'none"'
   if(!shades.has(fill))shades.set(fill,'#'+new THREE.Color(fill).multiplyScalar(1-blackInk/100).getHexString())
   return start+shades.get(fill)+'"'
  }))
 }
 function streetSource(src){
  if(!src.startsWith(prefix))return src
  const svg=decodeURIComponent(src.slice(prefix.length))
  if(!/ fill="#[a-fA-F0-9]{3,6}" stroke="(?!none")/.test(svg))return src
  facadeSources.set(src,svg)
  return tintedSource(svg)
 }
 function texture(src){
  if(!images.has(src)){
   const image=new Image(),tex=new THREE.Texture(image)
   tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false
   image.onload=()=>tex.needsUpdate=true
   image.src=streetSource(src);images.set(src,tex)
   if(facadeSources.has(src)){
    const clean=new Image(),flat=new THREE.Texture(clean)
    flat.minFilter=THREE.LinearFilter;flat.generateMipmaps=false
    clean.onload=()=>flat.needsUpdate=true
    clean.src=prefix+encodeURIComponent(facadeSources.get(src).replace(/( fill="(?!none")[^"]+" stroke=")[^"]+"/g,'$1none"'))
    flatMaps.set(tex,flat)
   }
  }
  return images.get(src)
 }
 // Ride hit volumes exist before the editor supplies the street art palette.
 const cycleBar=document.createElement('div')
 cycleBar.style='position:fixed;left:50%;top:78px;transform:translateX(-50%);display:none;align-items:center;gap:8px;padding:7px 12px;border-radius:13px;background:#25312e;z-index:9900;color:#fff7da;font:600 13px system-ui'
 const bikeNames=['BMX','Road','Pennant','Florist']
 const paints=['#56bcb1','#99bcdc','#ffbf24','#364c50','#e65a50']
 const cycleParts=new Map()
 let bicycle,cycleModel,styleIndex=0,paintIndex=0
 function updateCycle(){
  const key=styleIndex*paints.length+paintIndex
  if(!cycleParts.has(key)){
   const art=streetModel3(THREE,'bike',{tone:data.district?.tone??3,bikeStyle:styleIndex,ridePedals:true,paint:paints[paintIndex]})
   art.scale.setScalar(bicycle.w/120);art.name='bike'
   cycleParts.set(key,art)
  }
  if(cycleModel)bicycle.m.remove(cycleModel)
  cycleModel=bicycle.cycle=cycleParts.get(key);detailControl.sync(cycleModel);bicycle.m.add(cycleModel)
  frameButton.textContent='Bike · '+bikeNames[styleIndex]+'  ›'
  paintButton.textContent='Paint · '+['Mint','Sky','Gold','Ink','Coral'][paintIndex]+'  ›'
  paintButton.style.borderLeft='10px solid '+paints[paintIndex]
 }
 function cycleButton(action){
  const button=document.createElement('button')
  button.style='background:none;color:inherit;cursor:pointer;font:inherit;border:0;padding:4px 7px'
  button.onclick=e=>{e.stopPropagation();action();updateCycle();button.blur()}
  cycleBar.append(button);return button
 }
 const frameButton=cycleButton(()=>{styleIndex=(styleIndex+1)%bikeNames.length})
 const paintButton=cycleButton(()=>{paintIndex=(paintIndex+1)%paints.length})
 for(const event of ['pointerdown','pointerup','click'])cycleBar.addEventListener(event,e=>e.stopPropagation())
 document.body.append(cycleBar)
 for(const ride of globalThis.RIDES||[]){
  if(ride.kind==='bike'){bicycle=ride;updateCycle();continue}
  const model=streetModel3(THREE,ride.kind,{tone:data.district?.tone??3})
  model.name=ride.kind
  model.scale.setScalar(ride.w/100)
  ride.m.add(model)
 }
 for(const [id,x,z] of [['greenWood',CEM_CX,CEM_Z],['plazaArch',ARCH.x,ARCH.z]]){
  const monument=streetModel3(THREE,id,{tone:window.roomTone})
  monument.name=id
  monument.scale.setScalar(.05)
  monument.position.set(x,H(x,z),z)
  scene.add(monument)
 }
 const perches=[]
 for(const lot of window.GAPS||[]){
  for(const [id,u,v,scale] of lot.playKit||[]){
   const m=streetModel3(THREE,id,{tone:window.roomTone})
   const x=lot.front-lot.nx*v,z=lot.z0+u
   m.name=id;m.position.set(x,H(x,z)+.09,z);m.rotation.y=lot.nx*Math.PI/2;m.scale.setScalar(scale);lot.grp.add(m)
  }
  if(lot.kind!=='build'||!lot.grp||lot.grp.getObjectByName('worksite'))continue
  const site=streetModel3(THREE,'worksite',{tone:window.roomTone})
  const width=lot.z1-lot.z0,depth=lot.x1-lot.x0,z=(lot.z0+lot.z1)/2
  site.name='worksite'
  site.rotation.y=lot.nx*Math.PI/2
  site.position.set(lot.front-lot.nx*depth/2,H(lot.front,z),z)
  site.scale.set((width-.6)/580,.019,(depth-1)/400)
  lot.grp.add(site)
  for(const [f,angle] of [[.08,.6],[.13,2.3],[.83,-.8]]){
   const bird=streetModel3(THREE,'pigeon',{tone:window.roomTone})
   bird.scale.setScalar(.009)
   bird.rotation.y=angle
   bird.position.set(lot.front-lot.nx*.25,H(lot.front-lot.nx*.25,z)+2.4,lot.z0+width*f)
   lot.grp.add(bird)
   bird.userData.perched=true;trackCharacter(bird,.15)
   perches.push(pigeonPose(bird,perches.length))
  }
 }
 globalThis.GUM_BUSTERS?.attach(streetModel3(THREE,'minibus',{tone:window.roomTone}))
 for(const car of [...cars,plazaCab]){
  if(car.m.children.length)continue
  const model=streetModel3(THREE,car.m.userData.design.id,{tone:window.roomTone})
  model.scale.setScalar(1/70)
  car.m.userData.wheels=model.children.filter(m=>m.userData.radius)
  car.m.add(model)
 }
 const ball=window.labBasketball
 if(ball&&!ball.children.length){
  const model=streetModel3(THREE,'ball',{tone:window.roomTone})
  const bounds=new THREE.Box3().setFromObject(model)
  const scale=2*ball.userData.radius/bounds.getSize(new THREE.Vector3()).x
  model.scale.multiplyScalar(scale)
  bounds.getCenter(model.position).multiplyScalar(-scale)
  ball.add(model)
 }
 const cart=streetModel3(THREE,'wagon',{tone:data.district?.tone??3})
 cart.scale.setScalar(.01)
 window.labWagon.add(cart)
 const fountain=streetModel3(THREE,'fountain',{tone:window.roomTone})
 for(const [slot,{x,z,solid,water}] of drinkingFountains.entries()){
  const base=fixture(slot,'fountain',x,z,data.district?.tone??3,.22)
  const o=data.world?.[base.id]||base
  if(o.deleted){
   water.r=0
   const i=solids.indexOf(solid);if(i>=0)solids.splice(i,1)
   continue
  }
  const m=fountain.clone();m.name='Drinking fountain';m.scale.setScalar(1/60)
  m.position.set(o.x,surfaceY(o.x,o.z),o.z);scene.add(m)
  m.userData.waterPose=fitFountain(m,o.x,o.z,water)
  registerEditable(o,solid,[{m}])
 }
 const updateStreet=addStreetArt(data,texture)
 const updateDistrict=addDistrict(data,texture)
 // Keep the cart by the curb, off the crossing and out of the walking lane.
 if(!data.streetPreview){
  const z=zOf('1st')-RD_HALF_S-.48
  const base=fixture(141000,'cart',AVE[2]-SW_OFF_A-6,z,window.roomTone,.4)
  const saved=data.world?.[base.id]
  if(!saved){
   for(let dx=0;dx<=14;dx+=.5){
    const x=base.x-dx
    if([-.9,-.45,0,.45,.9].every(off=>!blocked(x+off,z,.53)&&!blocked(x+off,z-.85,.3))){
     base.x=x;break
    }
    if(dx===14)base.deleted=true
   }
  }
  const o=saved||base
  if(!o.deleted){
   const m=streetModel3(THREE,'cart',{tone:o.tone})
   m.name='First Street hot dogs';m.scale.setScalar(1/76);m.rotation.y=Math.PI-.12
   m.position.set(o.x,surfaceY(o.x,o.z),o.z);scene.add(m)
   const solid={x:o.x,z:o.z,hx:1,hz:.38}
   solids.push(solid);registerEditable(o,solid,[{m}])
   const record=editableObjects.get(o.id)
   P2.streetCart=()=>record.hidden?null:record.o
  }
 }
 for(const o of Object.values(data.world||{}))if(o.layer==='Ground'&&!o.deleted)addGroundPatch(o)
 const edit=!data.streetPreview&&!data.noWorldEdit?installLiveEdit(data,updateDistrict,updateStreet,inkCenter):null
 const readers=addReaders(data)
 if(!data.streetPreview)startWildPigeons()
 // Keep the original inks on residents, lettering and the player.
 const inkPanel=document.createElement('div'),outlines=document.createElement('button')
 const amount=document.createElement('input'),readout=document.createElement('span')
 amount.type='range';amount.min=0;amount.max=100;amount.value=blackInk
 amount.setAttribute('aria-label','Black ink opacity')
 const radius=document.createElement('input'),rangeText=document.createElement('span')
 radius.type='range';radius.min=4;radius.max=60;radius.value=inkRange.value
 radius.setAttribute('aria-label','Outline distance from shoes')
 radius.oninput=()=>{
  inkRange.value=Number(radius.value)
  rangeText.textContent=radius.value
 }
 rangeText.textContent=radius.value
 scene.traverse(o=>{styleContour(o.material,o.parent?.material?.color);bindFacade(o.material)})
 for(const q of occ?.objs||[]){bindFacade(q.base);bindFacade(q.fade);styleContour(q.base);styleContour(q.fade,contours.get(q.base))}
 function showInk(on){
  inkOn=on
  outlines.textContent=on?'On':'Off'
  outlines.title=on?'Hide world outlines':'Show world outlines'
  outlines.setAttribute('aria-pressed',String(on))
  readout.textContent=blackInk+'%'
  for(const m of contours.keys())styleContour(m)
 }
 function refreshFacades(){
  for(const [src,svg] of facadeSources)images.get(src).image.src=tintedSource(svg)
 }
 let pendingInk
 amount.oninput=()=>{
  blackInk=Number(amount.value);showInk(true)
  clearTimeout(pendingInk);pendingInk=setTimeout(refreshFacades,85)
 }
 amount.onchange=()=>{clearTimeout(pendingInk);refreshFacades()}
 outlines.onclick=()=>{showInk(!inkOn);refreshFacades()}
 showInk(true)
 const meter=document.createElement('div'),meterButton=document.createElement('button'),metrics=document.createElement('div')
 const detail=document.createElement('input'),level=document.createElement('label'),restore=document.createElement('button'),readings=document.createElement('div')
 meter.classList.add('previewTool','stickMeter')
 meter.style='position:fixed;right:var(--ui-side,40px);top:min(202px,30vh);max-height:calc(100% - min(202px,30vh) - var(--ui-bottom,40px));overflow:auto;border-radius:11px;background:#242b26ed;color:#fff9e6;z-index:9800;font:600 13px/1.6 system-ui;font-variant-numeric:tabular-nums'
 meterButton.style='background:none;border:none;padding:7px 12px;color:inherit;font:inherit;cursor:pointer'
 meterButton.textContent='Performance'
 metrics.style='padding:0 12px 10px;width:228px'
 readings.style='white-space:pre-line;margin-bottom:6px'
 readings.textContent='Measuring…'
 detail.type='range';detail.min=20;detail.max=100;detail.step=5;detail.value=100
 detail.setAttribute('aria-label','Curved model detail')
 detail.style='display:block;width:100%;accent-color:#efd38d;margin:6px 0'
 level.textContent='Model detail 100%'
 restore.textContent='Reset'
 restore.style='float:right;border:0;color:#efd38d;background:none;font:inherit;cursor:pointer'
 metrics.append(readings,restore,level,detail)
 const spacing=document.createElement('input'),stanceLabel=document.createElement('label')
 const original=document.createElement('button'),ticks=document.createElement('div')
 spacing.type='range';spacing.min=80;spacing.max=200;spacing.step=5
 spacing.id='shoeStance';stanceLabel.htmlFor=spacing.id
 spacing.style.cssText=detail.style.cssText
 spacing.setAttribute('aria-label','Standing shoe spacing')
 original.style.cssText=restore.style.cssText;original.textContent='Original'
 ticks.style='display:flex;justify-content:space-between;font-size:11px;color:#efd38d'
 for(const n of [80,120,160,200]){
  const label=document.createElement('span');label.textContent=n+'%';ticks.append(label)
 }
 spacing.oninput=()=>{
  globalThis.shoeStanceScale=spacing.valueAsNumber/100
  stanceLabel.textContent='Shoe stance '+spacing.value+'%'
  spacing.setAttribute('aria-valuetext',spacing.value+' percent of original spacing')
 }
 spacing.onchange=()=>{MH.save('shoeStance',spacing.valueAsNumber);spacing.blur()}
 original.onclick=()=>{spacing.value=100;spacing.oninput();spacing.onchange();original.blur()}
 spacing.value=MH.load('shoeStance',120);spacing.oninput()
 metrics.append(original,stanceLabel,spacing,ticks)
 const stickLabel=document.createElement('label'),stickChoice=document.createElement('select')
 stickLabel.textContent='Joystick '
 for(const [value,text] of [['auto','Auto'],['A','A · Outline'],['B','B · Arrows'],['C','C · Smiley']])stickChoice.add(new Option(text,value))
 stickChoice.style='margin:9px 0;padding:5px;border-radius:6px;font:inherit;color:#242b26;background:#fff9e6'
 stickChoice.onchange=()=>{shoeStick.choose(stickChoice.value);stickChoice.blur()}
 stickLabel.append(stickChoice);metrics.append(stickLabel)

 meter.append(meterButton,metrics);document.body.append(meter)
 for(const event of ['pointerdown','pointerup','click'])meter.addEventListener(event,e=>e.stopPropagation())
 let lastSample=0,frames=0,pendingDetail
 function applyDetail(){
  clearTimeout(pendingDetail)
  detailControl.set(Number(detail.value))
  lastSample=frames=0
 }
 detail.oninput=()=>{
  level.textContent='Model detail '+detail.value+'%'
  clearTimeout(pendingDetail);pendingDetail=setTimeout(applyDetail,95)
 }
 detail.onchange=()=>{applyDetail();detail.blur()}
 restore.onclick=()=>{detail.value=100;detail.oninput();applyDetail();restore.blur()}
 function toggleMeter(open){
  meter.hidden=metrics.hidden=!open;meterButton.setAttribute('aria-expanded',String(open))
  meterButton.textContent=open?'Performance  −':'Performance'
  lastSample=frames=0
 }
 toggleMeter(false)
 meterButton.onclick=()=>{toggleMeter(false);more.focus({preventScroll:true})}
 // Keep the actual controls in one dialog. Performance stays live over
 // gameplay after launch so it measures the scene with the dialog closed.
 const more=document.createElement('button'),menu=document.createElement('dialog'),style=document.createElement('style')
 more.id='gameToolsButton';more.className='previewTool'
 more.setAttribute('aria-label','Game tools');more.setAttribute('aria-haspopup','dialog')
 menu.id='gameTools';menu.setAttribute('aria-labelledby','gameToolsTitle')
 more.setAttribute('aria-controls',menu.id);more.setAttribute('aria-expanded','false')
 more.innerHTML='<svg viewBox="0 0 26 10" aria-hidden="true"><g fill="currentColor"><circle cx="4" cy="5" r="2.5"/><circle cx="13" cy="4.7" r="2.7"/><circle cx="22" cy="5" r="2.5"/></g></svg>'
 menu.innerHTML=`<header><h2 id="gameToolsTitle">Game tools</h2><button type="button" class="close" aria-label="Close game tools">×</button></header>
 <h3>Quick actions</h3>
 <div class="launchers"><button class="go">Performance</button></div>
 <h3 class="outlineHeading">World outlines</h3>`
 const close=menu.querySelector('.close'),launch=menu.querySelector('.launchers'),performanceButton=launch.firstElementChild
 style.textContent=`
 .previewDock :is(#gameToolsButton,#tasksBtn){position:static;display:grid;place-items:center;width:44px;height:auto;border:0;border-radius:9px;background:#242b26;color:white;cursor:pointer;padding:0;touch-action:manipulation;opacity:1;font:bold 16px Nunito,system-ui,sans-serif}
 #gameToolsButton svg{display:block;width:24px}
 .previewDock button:active{transform:scale(.93)}
 #gameTools{position:fixed;inset:0;margin:auto;max-width:92vw;overscroll-behavior:contain;color:#1a1a1a;font-variant-numeric:tabular-nums}
 #gameTools::backdrop{background:rgba(30,25,18,.16)}
 #gameTools button{color:inherit;appearance:none;-webkit-appearance:none;touch-action:manipulation}
 #gameTools header{min-height:32px;display:flex;align-items:center}
 #gameTools h2{margin:0}
 #gameTools .close{display:grid;place-items:center;padding:0;line-height:1}
 #gameTools .close::after{content:"";position:absolute;inset:-7px}
 #gameTools .launchers{display:flex;gap:8px;flex-wrap:wrap;padding:8px 0 2px}
 #gameTools button.go{min-height:34px}
 #gameTools .outlineHeading{display:flex;align-items:center;justify-content:space-between;padding-bottom:4px}
 #gameTools .outlineHeading button{border:1.5px solid #1a1a1a;border-radius:8px;background:#fcfaf4;min-width:50px;cursor:pointer;padding:3px 9px;font:700 12px Nunito,sans-serif}
 #gameTools .outlineHeading button[aria-pressed=true]{background:#a8d489}
 #gameTools button:hover{filter:brightness(.95)}
 #gameTools :focus-visible{outline:2px solid #27634e;outline-offset:3px}
 #gameTools .sliders{display:grid;grid-template-columns:max-content minmax(0,1fr) 4ch;align-items:center;gap:4px 18px;padding-top:4px}
 #gameTools .sliders span{text-align:right;font-weight:700}
 #gameTools input[type=range]{appearance:none;-webkit-appearance:none;display:block;min-width:0;width:100%;height:40px;margin:0;cursor:pointer;background:transparent;touch-action:none}
 #gameTools input::-webkit-slider-runnable-track{height:10px;border:2px solid #1a1a1a;border-radius:10px;background:linear-gradient(to right,#f2d35c var(--value),#ece9df var(--value))}
 #gameTools input::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;border-radius:50%;border:2px solid #1a1a1a;background:#fcfaf4;margin-top:-7px}
 #gameTools input:active::-webkit-slider-thumb{background:#f2d35c}
 @media(max-width:480px){#gameTools{padding-inline:16px}#gameTools .sliders{column-gap:10px}}
 @media(max-height:390px){#gameTools{max-height:96vh;padding-block:10px}#gameTools .close{top:10px}#gameTools h3{margin-top:6px}#gameTools .sliders{gap:0 12px}}
 `
 inkPanel.className='sliders'
 outlines.setAttribute('aria-label','World outlines')
 menu.querySelector('.outlineHeading').append(outlines)
 function sliderRow(label,id,input,value){
  const name=document.createElement('label')
  name.textContent=label;name.htmlFor=input.id=id
  const fill=()=>input.style.setProperty('--value',100*(input.valueAsNumber-Number(input.min))/(Number(input.max)-Number(input.min))+'%')
  input.addEventListener('input',fill);fill()
  inkPanel.append(name,input,value)
 }
 sliderRow('Black ink','worldInkAmount',amount,readout)
 sliderRow('Range','worldInkRange',radius,rangeText)
 if(edit){edit.classList.add('go');launch.prepend(edit);edit.addEventListener('click',()=>menu.close(),true)}
 tasksBtn.textContent='T';tasksBtn.title='Tasks';tasksBtn.setAttribute('aria-label','Tasks')
 tasksBtn.setAttribute('aria-controls','tasksPanel')
 menu.append(inkPanel);dock.append(more,tasksBtn);document.body.append(style,menu)
 more.onclick=()=>{
  shoeStick.digital.clear();shoeStick.release();jumpSources.clear()
  dragging=false;tiltKey=0
  for(const k of Object.keys(inp))inp[k]=false
  performanceButton.textContent=metrics.hidden?'Performance':'Hide performance'
  menu.showModal();more.setAttribute('aria-expanded','true')
 }
 close.onclick=()=>menu.close()
 menu.onclose=()=>{more.setAttribute('aria-expanded','false');if(!window.labEditing)more.focus({preventScroll:true})}
 menu.onclick=e=>{
  if(e.target!==menu)return
  const b=menu.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)menu.close()
 }
 for(const type of ['keydown','keyup','pointerdown','pointerup','click'])menu.addEventListener(type,e=>e.stopPropagation())
 performanceButton.onclick=()=>{menu.close();toggleMeter(metrics.hidden)}

 const countLabel=n=>Math.round(n).toLocaleString('en-US')
 window.labStats=info=>{
  const removed=detailControl.saved
  detailControl.reset()
  if(metrics.hidden)return
  const time=performance.now(),elapsed=time-lastSample
  if(!lastSample||elapsed>1500){lastSample=time;frames=0;return}
  frames++
  if(elapsed<450)return
  const total=info.triangles+removed
  readings.textContent=Math.round(frames*1000/elapsed)+' FPS   ·   '+(elapsed/frames).toFixed(1)+' ms/frame\n'+
    countLabel(info.triangles)+' triangles   ·   '+countLabel(info.calls)+' calls\n'+
    countLabel(removed)+' removed ('+(total?100*removed/total:0).toFixed(1)+'%)'
  frames=0;lastSample=time
 }
 const lookup=id=>actors.find(a=>a.id===id)
 let stars=0
 const showProgress=()=>{
  info.hidden=!actors.some(a=>a.target)||state==='title'
  const a=actors.find(a=>a.stage===1||a.stage===2)
  info.textContent='★ '+stars+(a?'   ·   Talk to '+(a.stage===1?lookup(a.target):a).name:'   ·   '+actors.filter(a=>a.stage===3).length+' / '+actors.filter(a=>a.target).length+' deliveries')
 }
 window.labLine=id=>{
  const a=lookup(id);if(!a)return ''
  const giver=actors.find(b=>b.target===id&&b.stage===1)
  if(giver){giver.stage=2;showProgress();return giver.reply||'Thanks!'}
  if(a.stage===2){a.stage=3;stars+=a.reward;showProgress();return a.thanks||'Thank you!'}
  if(a.target&&a.stage!==3){a.stage=1;showProgress();return (a.ask||'Deliver a message')+'  → '+lookup(a.target).name}
  const lines=a.lines.split('\n').filter(Boolean)
  return lines[a.index++%lines.length]||'Hello!'
 }
 window.labReset=()=>{stars=0;actors.forEach(a=>{a.stage=0;a.index=0});showProgress()}
 for(const a of actors){
  const group=new THREE.Group()
  group.position.set(a.x,surfaceY(a.x,a.z)+.012,a.z)
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,alphaTest:.06}))
  // An untextured SpriteMaterial renders as an opaque white square. Keep the
  // last decoded frame during changes and compile with a map on first draw.
  sprite.material.visible=false
  sprite.center.set(.5,a.part?79/480:32/420)
  sprite.scale.setScalar(a.height*(a.part?1.35:1.65))
  group.add(sprite);scene.add(group);trackCharacter(sprite)
  a.sprite=sprite;a.cache=new Map()
  const heading=(a.dir??0)*Math.PI/4
  a.hx=Math.sin(heading);a.hz=Math.cos(heading)
  if(a.part){
   // Prefer an exact view, then its mirror, then the closest available art.
   const available=Object.keys(a.drawings).map(Number)
   a.views=Array.from({length:8},(_,dir)=>{
    let best=Infinity,choice
    for(const id of available)for(const flip of [false,true]){
     const delta=Math.abs(dir-(flip?(8-id)%8:id))
     const score=Math.min(delta,8-delta)*2+Number(flip)
     if(score<best){best=score;choice={id,flip}}
    }
    return choice
   })
  }
  talkers.push({key:a.id,obj:group,off:a.height+.15})
  if(a.target)MISSION_GIVERS[a.id]=()=>a.stage!==3
 }
 let fx
 if(data.rain&&data.mode!=='wire'){
  const geo=new THREE.BufferGeometry(),pos=new Float32Array(data.rain*6*6)
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3))
  fx=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0x556a79,transparent:true,opacity:.62}));fx.frustumCulled=false;scene.add(fx)
 }
 function showFrame(sprite,texture){
  const mat=sprite.material,first=!mat.map
  mat.map=texture
  if(first)mat.needsUpdate=true
  mat.visible=true
 }
 let elapsed=0
 window.labTick=dt=>{
  window.updateEditButton?.()
  cycleBar.style.display=bicycle?.ridden&&!INTERIOR.on?'flex':'none' 
  inkCenter.value.set(P.x,P.z)
  updateStreet(elapsed);updateDistrict()
  elapsed+=dt
  for(const pose of perches)pose(elapsed)
  for(const {sparkle,x,z} of fountainGlints){
   sparkle.visible=!INTERIOR.on&&Math.hypot(P.x-x,P.z-z)<25
   if(sparkle.visible)sparkle.position.set(...fountainJet((elapsed*1.6+Math.abs(x))%1))
  }
  for(const a of actors){
   const sprite=a.sprite
   const dir=actorView(sprite.userData,a.hx,a.hz,cam.position.x-a.x,cam.position.z-a.z)
   const view=a.views?.[dir],frames=view&&a.drawings[view.id]
   const m=a.motion,n=frames?frames.length:Math.round(clips[a.act]*m.fps)
   const i=Math.floor(elapsed*(frames?8*(m?.speed??100)/100:m.fps*m.speed/100))%(frames?n:n*window.labRig.orbitCycles(m))
   const markerTime=(i%n)/n*Math.round(clips[a.act]*24)
   if(!INTERIOR.on&&Math.hypot(P.x-a.x,P.z-a.z)<8&&a.markerTime!==markerTime)
    gameSound.markers(a.act,a.markerTime??(markerTime===0?-1:markerTime),markerTime)
   a.markerTime=markerTime
   // Preserve user-supplied raster frames at native resolution.
   const pixels=frames?0:inkResolution(sprite.userData,sprite.scale.y,Math.hypot(cam.position.x-a.x,cam.position.z-a.z))
   const key=dir+'/'+i+'/'+pixels
   if(sprite.userData.frame===key)continue
   sprite.userData.frame=key
   let tex=a.cache.get(key)
   if(tex){a.cache.delete(key);a.cache.set(key,tex)}
   else{
    const src=frames?frames[i]:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(rig({...m,dir},i/n).art,'-210 -388 420 420',pixels,pixels))
    const img=new Image()
    tex=new THREE.Texture(img)
    tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false
    if(view?.flip){tex.repeat.x=-1;tex.offset.x=1}
    img.onload=()=>{
     tex.needsUpdate=true
     if(sprite.userData.frame===key&&a.cache.get(key)===tex)showFrame(sprite,tex)
    }
    a.cache.set(key,tex)
    img.onerror=()=>{
     if(a.cache.get(key)!==tex)return
     if(!frames)a.cachedPixels-=tex.inkPixels
     a.cache.delete(key);tex.dispose()
     if(sprite.userData.frame===key)sprite.userData.frame=null
    }
    img.src=src
   }
   if(tex.version)showFrame(sprite,tex)
   if(!frames&&!tex.inkPixels){
    tex.inkPixels=pixels*pixels
    a.cachedPixels=(a.cachedPixels||0)+pixels*pixels
   }
   if(a.cache.size>Math.max(48,n*2)||a.cachedPixels>12*1024*1024){
    for(const [id,old] of a.cache){
     if(old===sprite.material.map||old===tex)continue
     if(!frames)a.cachedPixels-=old.inkPixels
     old.dispose();a.cache.delete(id)
     if(a.cache.size<=Math.max(48,n*2)&&!(a.cachedPixels>12*1024*1024))break
    }
   }
  }
  if(fx){
   const attr=fx.geometry.attributes.position
   for(let i=0;i<attr.count;i+=2){
    let x=P.x+((i*79.7)%34)-17,z=P.z+((i*57.37)%34)-17,y=P.y+15-(elapsed*14+i*71.73)%19
    attr.setXYZ(i,x,y,z);attr.setXYZ(i+1,x-.04,y-.32,z)
   }
   attr.needsUpdate=true
  }
 }
 if(data.mode==='wire'){
  begin()
 }else{
  const preview=data.surfaceTest
  const start=preview==='grass'?{x:TREEHOUSE.pit[0]+5,z:TREEHOUSE.pit[1]}:preview&&preview!=='water'?{...START}:data.mode==='water'?{x:PIER.x,z:PIER.z0+5}:data.start
  const subject=readers[data.readerPreview]
  if(subject){
   const {x,z}=subject.col
   data.focus={x,z}
   // Look toward the approaching reader along the sidewalk.
   for(const sign of [1,-1]){
    const dx=subject.alongX?sign*3.4:0,dz=subject.alongX?0:sign*3.4
    if(!blocked(x+dx,z+dz,.32)&&!isRoad(x+dx,z+dz)){
     start.x=x+dx;start.z=z+dz;subject.dir=sign;break
    }
   }
  }
  if(data.focus&&!subject&&!data.streetPreview){
   // Search outward, preferring a clear sight line from the street.
   const f=data.focus,free=(x,z)=>!solids.some(c=>hits(x,z,c,.28))
   let found=false
   for(let d=2.2;d<=35&&!found;d+=.55){
    for(const a of [0,Math.PI,Math.PI/2,-Math.PI/2,.785,-.785,2.356,-2.356]){
     const dx=Math.sin(a),dz=Math.cos(a),x=f.x+d*dx,z=f.z+d*dz
     if(x< -185||x>137||z< -125||z>218||!free(x,z)||!free(x-dx,z-dz)||!free(x+dx,z+dz))continue
     start.x=x;start.z=z;found=true;break
    }
   }
  }
  Object.assign(START,start)
  reset();state='play';hide();INTRO.skip()
  P.y=surfaceY(P.x,P.z)+BALL_R
  if(data.mode==='water')P.yaw=Math.PI
  if(preview==='grass')P.yaw=Math.PI/2
  if(preview==='puddle'){
   const q=WEATHER.puddles[0]
   q.x=P.x-Math.sin(P.yaw)*1.2;q.z=P.z-Math.cos(P.yaw)*1.2
   q.m.position.set(q.x,surfaceY(q.x,q.z)+.02,q.z);q.m.visible=true
   WEATHER.previewWet=true
  }
 }
 window.labReset();window.labTick(0)
 const distance=a=>Math.hypot(a.x-P.x,a.z-P.z)
 const first=actors.slice().sort((a,b)=>distance(a)-distance(b))[0]
 if(data.focus)P.yaw=Math.atan2(P.x-data.focus.x,P.z-data.focus.z)
 else if(!data.surfaceTest&&data.mode==='scene'&&first&&distance(first)<12)P.yaw=Math.atan2(P.x-first.x,P.z-first.z)
 if(typeof debugLabel!=='undefined')debugLabel.style.display='none'
 if(data.streetPreview){lookPitch=-REST_PITCH+.045;return null}
 return lots.map(l=>[l.x-l.w/2,l.z-l.d/2,l.w,l.d])
}
})()
