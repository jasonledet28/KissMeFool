// Retain logical objects across mesh batching. Only store overrides on save.
const editableObjects=new Map()
let spawnEditable,spawnDistrict
function editableArt(a){
 return ['Buildings','Trees','Props'].includes(a.layer)&&!streetKit.groundArt.has(a.id)&&!['subway','greenWood','plazaArch','treehouse'].includes(a.id)
}
// Stable slots for scenery generated outside the map catalog. Keep tombstones
// for these slots, while ordinary duplicates still get a fresh UUID.
const fixtureId=slot=>'f1ed0000-0000-4000-8000-'+slot.toString(16).padStart(12,'0')
const missionBinIds=Array.from({length:7},(_,i)=>fixtureId(142000+i))
const missionBinIndex=id=>missionBinIds.indexOf(id)
function fixture(slot,artId,x,z,tone,r,details={}){
 return {id:fixtureId(slot),layer:'Props',artId,x,z,tone,r,extra:true,fixtureSlot:slot,...details}
}
const radians=degrees=>degrees*Math.PI/180
function footprint(r,p){
 const k=p.editScale??r.o.editScale??1
 const shape=r.foot
 if(!shape)return null
 if(shape.r!=null){
  const a=radians(p.editAngle??r.o.editAngle??0),offset=r.o.artId==='fountain'?.2*k:0
  return {...p,x:p.x+offset*Math.cos(a),z:p.z-offset*Math.sin(a),r:shape.r*k}
 }
 return {...p,hx:shape.hx*k,hz:shape.hz*k,editRotation:radians(p.editAngle??r.o.editAngle??0)}
}
function registerEditable(source,solid,items,ref){
 const o={...source,editScale:source.editScale??1,editAngle:source.editAngle??0}
 o.editFacing??=items.map(i=>i.m.rotation.y)
 const foot=solid&&(solid.r!=null?{r:solid.r}:{hx:solid.hx,hz:solid.hz})
 if(foot?.hx&&o.layer==='Props'&&!o.artId)o.editFoot=foot
 const r={o,solid,items,ref,foot,bounds:new THREE.Box3(),hidden:false}
 for(const [i,item] of items.entries()){
  const m=item.m
  item.baseScale=m.scale.clone()
  item.baseYaw=o.editFacing[i]??m.rotation.y
  item.lift=m.position.y-surfaceY(o.x,o.z)
  m.rotation.y=item.baseYaw
  const box=new THREE.Box3().setFromObject(m)
  item.baseBox=box.translate(m.position.clone().negate())
 }
 editableObjects.set(o.id,r)
 poseEditable(r)
}
function poseEditable(r){
 const {o,items,bounds,solid}=r
 const {x,z,editScale:k,editAngle}=o,y=surfaceY(x,z),a=radians(editAngle)
 bounds.makeEmpty()
 for(const item of items){
  const m=item.m
  // Batch matrices live in world space. Cache the part relative to its root
  // once so repeated drag, rotation and undo do not accumulate drift.
  if(item.parts?.length&&!item.relativeParts){
   m.updateMatrixWorld(true)
   const inverse=m.matrixWorld.clone().invert(),flip=new THREE.Matrix4().makeScale(-1,1,1)
   item.relativeParts=item.parts.map(({matrix,batch})=>{
    const local=matrix.clone()
    if(batch.flipped)local.premultiply(flip)
    return local.premultiply(inverse)
   })
   item.flip=flip
  }
  item.x=x;item.z=z
  m.position.set(x,y+item.lift*k,z)
  m.rotation.y=item.baseYaw+a;m.scale.copy(item.baseScale).multiplyScalar(k)
  m.userData.fitGrade?.(x,z,m.rotation.y,k)
  m.updateMatrixWorld(true)
  if(item.relativeParts)item.parts.forEach(({matrix,batch},i)=>{
   matrix.multiplyMatrices(m.matrixWorld,item.relativeParts[i])
   if(batch.flipped)matrix.premultiply(item.flip)
  })
  const pose=new THREE.Matrix4().makeRotationY(a).scale(new THREE.Vector3(k,k,k)).setPosition(m.position)
  bounds.union(item.baseBox.clone().applyMatrix4(pose))
 }
 if(solid)Object.assign(solid,footprint(r,{x,z}))
 if(r.ref)Object.assign(r.ref,{x,z})
 for(const {m} of items)m.userData.waterPose?.(x,z,a,k)
}
// Project the 3D overlays at a constant screen width so they remain legible
// on asphalt and bright pavement, independently of WebGL's line-width cap.
function editGuides(ui){
 const overlay=document.createElement('canvas'),ctx=overlay.getContext('2d')
 overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
 ui.prepend(overlay)
 const polygons=[],vector=new THREE.Vector3()
 let lastX=Infinity,lastZ=Infinity,previous=''
 function refresh(){
  polygons.length=0
  lastX=cam.position.x;lastZ=cam.position.z
  for(const s of solids){
   const {x,z}=s
   if(Math.hypot(lastX-x,lastZ-z)>26+(s.half||s.hx||s.r||0)+(s.hz||0))continue
   const a=s.fieldRun?Math.atan2(-s.uz,s.ux):s.editRotation||0,c=Math.cos(a),d=Math.sin(a)
   const corners=[]
   function add(u,v){
    const X=x+c*u+d*v,Z=z-d*u+c*v
    corners.push([X,surfaceY(X,Z)+.055,Z])
   }
   if(s.r!=null){
    for(let i=0;i<=20;i++){
     const t=i*Math.PI/10
     add(Math.cos(t)*s.r+(s.half||0)*(i<=5||i>15?1:-1),Math.sin(t)*s.r)
    }
   }else if(s.hx!=null&&s.hz!=null){
    add(-s.hx,-s.hz);add(s.hx,-s.hz);add(s.hx,s.hz);add(-s.hx,s.hz)
   }
   if(corners.length)polygons.push(corners)
  }
 }
 function project([x,y,z]){
  vector.set(x,y,z).project(cam)
  if(Math.abs(vector.z)>1)return null
  return [(vector.x+1)*innerWidth/2,(1-vector.y)*innerHeight/2]
 }
 function stroke(color,width){
  ctx.lineWidth=width+2;ctx.strokeStyle='#291d17ab';ctx.stroke()
  ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
 }
 return {
  hide(){previous=''},
  dirty(){lastX=Infinity;previous=''},
  show(r,collision){
   const dpr=Math.min(2,devicePixelRatio||1)
   const key=[...cam.matrixWorld.elements,cam.fov,innerWidth,innerHeight,dpr,collision,r?.o.id].join(',')
   if(previous===key)return
   previous=key
   const w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr)
   if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h}
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,innerWidth,innerHeight)
   ctx.lineJoin=ctx.lineCap='round'
   if(collision){
    if(Math.hypot(lastX-cam.position.x,lastZ-cam.position.z)>3)refresh()
    ctx.fillStyle='rgba(255,70,60,.18)'
    for(const polygon of polygons){
     const points=polygon.map(project)
     if(points.some(p=>!p))continue
     ctx.beginPath();ctx.moveTo(...points[0])
     for(let i=1;i<points.length;i++)ctx.lineTo(...points[i])
     ctx.closePath();ctx.fill();stroke('#ff7162',2)
    }
   }
   if(r){
    const {min,max}=r.bounds,points=[]
    for(let i=0;i<8;i++)points.push(project([i&1?max.x:min.x,i&2?max.y:min.y,i&4?max.z:min.z]))
    ctx.beginPath()
    for(let i=0;i<8;i++)for(const bit of [1,2,4]){
     if((i&bit)||!points[i]||!points[i|bit])continue
     ctx.moveTo(...points[i]);ctx.lineTo(...points[i|bit])
    }
    stroke('#ffdb58',2.5)
   }
  }
 }
}
function installLiveEdit(data,updateDistrict,updateStreet,inkCenter){
 const T=THREE,ray=new T.Raycaster(),point=new T.Vector3(),keys=new Set(),history=[]
 const open=document.createElement('button'),ui=document.createElement('div'),css=document.createElement('style')
 open.textContent='Edit';open.id='editWorld'
 ui.id='liveEdit';ui.hidden=true
 css.textContent=`
 body.editWorld > :not(canvas):not(#liveEdit){visibility:hidden!important}
 #liveEdit{position:fixed;inset:0;z-index:50000;touch-action:none;cursor:grab;color:#fff9eb;font:600 14px system-ui;user-select:none}
 #liveEdit header,#liveEdit footer{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;width:max-content;max-width:94vw;background:#222c27f5;padding:10px 14px;border-radius:15px;box-shadow:0 3px 10px #21180528;cursor:default}
 #liveEdit header{top:14px}#liveEdit footer{bottom:16px}
 #liveEdit b{color:#ffda68}#liveEdit button,#liveEdit select{font:inherit;border:none;border-radius:9px;background:#424c46;color:inherit;padding:9px 13px;cursor:pointer}
 #liveEdit button:disabled{opacity:.4;cursor:default}#liveEdit button:hover:enabled{background:#586961}
 #liveEdit select{max-width:190px;background:#fff9eb;color:#222}
 #liveEdit button.save:enabled{background:#ffda68;color:#222}#liveEdit .remove{color:#ffb29c}
 #liveEdit output{width:100%;text-align:center;padding:1px 0 4px}
 #liveEdit i{position:absolute;pointer-events:none;width:38px;height:20px;border:4px solid #ffdb58;box-shadow:0 0 0 2px #242921;border-radius:100%;transform:translate(-50%,-50%)}
 #liveEdit aside{position:absolute;left:14px;top:82px;bottom:144px;width:min(310px,39vw);background:#222c27fa;border-radius:17px;padding:13px;cursor:default;box-shadow:0 4px 14px #12170838}
 #liveEdit aside:not([hidden]){display:flex;flex-direction:column;gap:9px}
 #liveEdit aside div{display:flex;align-items:center;gap:6px}
 #liveEdit .filters{flex-wrap:wrap}
 #liveEdit .filters button{font-size:12px;padding:6px 8px}
 #liveEdit section [hidden]{display:none}
 #liveEdit aside b{flex:1;font-size:16px}
 #liveEdit input{font:inherit;background:#fff9eb;color:#242b26;border:0;border-radius:8px;padding:10px;min-width:0}
 #liveEdit .shelf{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));overflow:auto;align-content:start;gap:6px}
 #liveEdit .shelf button{padding:6px 3px;background:#fff8e8;color:#272921;font-size:11px;min-height:100px}
 #liveEdit .shelf button:hover:enabled{background:#ffda68}
 #liveEdit img{width:100%;height:64px;object-fit:contain;display:block;margin-bottom:4px;pointer-events:none}
 #liveEdit button[aria-pressed=true]{background:#ffda68;color:#20241e}
 #liveEdit section{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center}
 #liveEdit section[hidden]{display:none}
 #liveEdit section span{width:52px;text-align:center;font-variant-numeric:tabular-nums}
 #liveEdit footer{max-width:min(94vw,800px)}
 #liveEdit header,#liveEdit footer{box-sizing:border-box}
 #liveEdit button{padding:9px 11px}
 #liveEdit .actions{width:100%;display:flex;justify-content:center;gap:7px;flex-wrap:wrap}
 @media(max-width:800px),(max-height:580px){#liveEdit header small{display:none}#liveEdit button{padding:7px}#liveEdit aside{bottom:128px;top:66px;width:245px}#liveEdit{font-size:12px}}
 `
 ui.innerHTML=`<header><b>3D EDIT</b><small>Right-drag to look · WASD move · Q / E height</small>
 <select aria-label="Selection layer"><option value="">All layers</option><option>Buildings</option><option>Ground</option><option>Trees</option><option>Props</option></select>
 <button>Reset view</button><button aria-pressed="false">Collisions</button><button>Overhead</button></header>
 <i hidden></i>
 <aside hidden><div><b>Place an object</b><button aria-label="Close library">×</button></div>
 <input type="search" aria-label="Find an object" placeholder="Search objects">
 <div class="filters"><button>All</button><button>Props</button><button>Trees</button><button>Buildings</button><button>Ground</button></div>
 <div class="shelf"></div></aside>
 <footer><output></output>
 <section hidden><button title="Rotate left 15°">↶</button><span></span><button title="Rotate right 15°">↷</button>
 <button title="Scale down">−</button><span></span><button title="Scale up">+</button><button title="Resize matching objects and set the size for new placements">Resize all</button><button>Duplicate</button><button class="remove">Remove</button></section>
 <div class="actions"><button>＋ Objects</button><button>Undo</button><button>Redo</button><button>Discard changes</button><button class="save">Save</button><button>Return to play</button></div></footer>`
 document.body.append(css,ui)
 const selectionLayer=ui.querySelector('header select')
 selectionLayer.onchange=()=>{selected=null;clearPlacement();refresh();selectionLayer.blur()}
 const [reset,collision,overhead]=ui.querySelectorAll('header button')
 const [library,undo,redo,cancel,save,leave]=ui.querySelectorAll('.actions button')
 const [left,right,smaller,bigger,resizeAll,duplicate,remove]=ui.querySelectorAll('section button')
 const [degrees,percent]=ui.querySelectorAll('section span')
 const pane=ui.querySelector('aside'),shelf=ui.querySelector('.shelf'),search=ui.querySelector('input')
 const msg=ui.querySelector('output'),ring=ui.querySelector('i'),tools=ui.querySelector('section')
 const guides=editGuides(ui),future=[]
 // A mission bin keeps its original pickup bit, label and lid interaction.
 // Only its position is editable. Extra bins are independent scenery.
 const bins=(globalThis.BLOCK_STORY?.dumpsters||[]).map((site,i)=>{
  const id=missionBinIds[i],saved=data.world?.[id],m=site.m
  const o={id,extra:true,layer:'Props',artId:'dumpster',tone:3,r:1,x:site.home[0],z:site.home[1]}
  registerEditable(o,site.collider,[{m}])
  const r=editableObjects.get(id)
  r.missionBin=true;r.label='Dumpster · '+site.tag
  r.move=({x,z})=>{
   Object.assign(r.o,{x,z});site.pt[0]=x;site.pt[1]=z
   site.relocated=Math.hypot(x-site.home[0],z-site.home[1])>.01
   poseEditable(r)
  }
  if(saved&&!saved.deleted)r.move(saved)
  return {site,r}
 })
 function showMissionBins(editing){
  for(const {site,r} of bins){
   if(editing)r.wasVisible=site.m.visible
   site.m.visible=site.shade.visible=editing||r.wasVisible
  }
 }
 const palette=streetKit.list.filter(editableArt).concat(streetKit.defs.dumpster,groundOptions,bins.map(({r})=>({...streetKit.defs.dumpster,name:r.label,mission:r}))).sort((a,b)=>a.name.localeCompare(b.name))
 let failed=false,selected,drag,origin,rotation,lastTime,busy=false,placement,copy,category='All',showCollision=false
 const angles=new T.Euler(0,0,0,'YXZ')
 const art=o=>o.layer==='Ground'?groundStyles[o.finish]:streetKit.defs[o.artId||(o.layer==='Trees'?districtTrees:districtProps)[o.v]]
 // Match the actual model, including catalog and placed copies. The three
 // newspaper editions share one model, distinct from the older single box.
 const modelKey=o=>missionBinIndex(o.id)>=0||['Buildings','Ground'].includes(o.layer)?null:o.edition!=null?'newsBox':o.layer==='Trees'&&o.v===1?'guardedPear':art(o)?.id
 // Keep unsaved defaults separate from the last project snapshot.
 if(!window.labEditBridge&&window.previewScales)data.placementScales??=window.previewScales
 const placementScales={...data.placementScales}
 function matches(){
  const id=modelKey(selected.o)
  return [...editableObjects.values()].filter(r=>!r.hidden&&id&&modelKey(r.o)===id)
 }
 function clearPlacement(){copy=placement=null;pane.hidden=true}
 function browse(){
  for(const b of ui.querySelectorAll('.filters button'))b.setAttribute('aria-pressed',b.textContent===category)
  const q=search.value.trim().toLowerCase()
  shelf.replaceChildren()
  for(const a of palette){
   if(category!=='All'&&a.layer!==category||!a.name.toLowerCase().includes(q))continue
   const b=document.createElement('button'),img=new Image()
   img.loading='lazy';img.alt=''
   img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(a.finish?groundIcon(a.finish):streetKit.asset(a.id,data.district?.tone??3))
   b.append(img,a.name);shelf.append(b)
   b.onclick=()=>{clearPlacement();selected=null;placement=a;refresh()}
  }
  if(!shelf.children.length)shelf.textContent='No matches'
  shelf.scrollTop=0
 }
 search.oninput=browse
 for(const b of ui.querySelectorAll('.filters button'))b.onclick=()=>{category=b.textContent;browse()}
 pane.querySelector('button').onclick=()=>{pane.hidden=true;refresh()}
 library.onclick=()=>{
  const show=pane.hidden
  clearPlacement();selected=null;keys.clear()
  if(show){pane.hidden=false;browse()}
  refresh()
 }
 collision.onclick=()=>{showCollision=!showCollision;collision.setAttribute('aria-pressed',showCollision);guides.dirty();refresh()}
 function refresh(note){
  guides.dirty()
  undo.disabled=!history.length||busy;redo.disabled=!future.length||busy
  library.disabled=leave.disabled=save.disabled=busy
  cancel.disabled=busy||!history.length
  if(!history.length)failed=false
  save.textContent=busy?'Saving…':failed?'Retry save':'Save'
  leave.textContent=failed?'Play with unsaved edits':'Return to play'
  library.setAttribute('aria-pressed',!pane.hidden)
  tools.hidden=!selected||busy
  if(selected){
   const tile=selected.ground,building=selected.o.layer==='Buildings'
   for(const b of [left,right,smaller,bigger,degrees,percent])b.hidden=building
   resizeAll.hidden=building||!!tile
   duplicate.hidden=remove.hidden=!!selected.parcel
   tools.hidden=busy||!!selected.parcel||!!selected.missionBin
   const count=matches().length
   resizeAll.textContent='Resize all ('+count+')'
   resizeAll.disabled=!modelKey(selected.o)
   degrees.textContent=selected.o.editAngle+'°'
   percent.textContent=Math.round(selected.o.editScale*100)+'%'
   smaller.disabled=selected.o.editScale<=.5;bigger.disabled=selected.o.editScale>=2
   left.textContent=tile?'−':'↶';right.textContent=tile?'+':'↷'
   left.title=tile?'Decrease width':'Rotate left 15°';right.title=tile?'Increase width':'Rotate right 15°'
   smaller.title=tile?'Decrease depth':'Scale down';bigger.title=tile?'Increase depth':'Scale up'
   for(const [button,field,limit] of [[left,'w',.5],[right,'w',60],[smaller,'d',.5],[bigger,'d',60]]){
    if(tile)button.disabled=limit===.5?selected.o[field]<=limit:selected.o[field]>=limit
    else if(button===left||button===right)button.disabled=false
   }
   if(tile){degrees.textContent='W '+selected.o.w;percent.textContent='D '+selected.o.d}
  }
  msg.textContent=note||(failed?'Unsaved · Play keeps your edits in this preview only. Reopen Edit to retry.':'')||(placement?'Click the ground to place '+placement.name+' · Esc to cancel':selected?(selected.o.edition!=null?'Newspaper stand':selected.label||art(selected.o)?.name||'Object')+' · Drag to move · Snaps to ground':showCollision?'Red outlines show blocked areas':'Drag a building or object · Open Objects to add ground')
  ui.style.cursor=placement?'crosshair':'grab'
 }
 // Existing job flyers stay with their poles, or find another free pole.
 const lamps=[...editableObjects.values()].filter(r=>r.o.v?.startsWith?.('lamp'))
 const flyers=[]
 function bindFlyers(){
  flyers.length=0
  for(const entry of [...(window.JOBS_ART?.posters||[]),...(window.P2?.posters||[])]){
   const m=entry.m||entry
   const owner=lamps.find(r=>!r.hidden&&r.o.x===m.position.x&&r.o.z===m.position.z)
   if(owner)flyers.push({entry,m,owner})
  }
 }
 function syncFlyers(){
  const used=new Set(flyers.map(f=>f.owner).filter(r=>!r.hidden))
  for(const {entry,m,owner} of flyers){
   let host=owner
   if(owner.hidden){
    let best=Infinity
    for(const r of lamps){
     if(r.hidden||used.has(r))continue
     const d=Math.hypot(r.o.x-owner.o.x,r.o.z-owner.o.z)
     if(d<best){best=d;host=r}
    }
   }
   used.add(host)
   const {x,z}=host.o
   m.position.set(x,surfaceY(x,z)+1.05*host.o.editScale,z)
   if(entry.m){entry.lx=x;entry.lz=z}
  }
 }
 function stateOf(r){return r.hidden?null:{x:r.o.x,z:r.o.z,editAngle:r.o.editAngle,editScale:r.o.editScale,...(r.ground?{w:r.o.w,d:r.o.d}:{})}}
 function apply(r,p,sync=true){
  const {o,items,solid,ref}=r
  if(solid&&r.hidden!==!p){
   const i=solids.indexOf(solid)
   if(p&&i<0)solids.push(solid)
   if(!p&&i>=0)solids.splice(i,1)
  }
  if(ref&&FI[o.v]&&r.hidden!==!p){
   const list=FI[o.v],index=list.indexOf(ref)
   if(!p&&index>=0){r.slot=index;list.splice(index,1)}
   if(p&&index<0)list.splice(r.slot,0,ref)
  }
  r.hidden=!p
  for(const {m} of items){
   m.userData.editHidden=!p
   if(r.ground||o.artId==='dumpster'||m.userData.waterPose)m.visible=!!p
  }
  if(!p){
   for(const {m} of items)m.userData.waterPose?.(o.x,o.z,0,0)
   if(lamps.includes(r))syncFlyers()
   return
  }
  if(r.move)r.move(p)
  else {Object.assign(o,p);poseEditable(r)}
  guides.dirty()
  if(sync&&lamps.includes(r))syncFlyers()
 }
 function record(r,before){
  history.push({r,before,after:stateOf(r)});future.length=0
 }
 resizeAll.onclick=()=>{
  if(!selected||busy||drag)return
  const model=modelKey(selected.o)
  if(!model)return
  const editScale=selected.o.editScale,group=matches(),previous=placementScales[model]??1
  const changes=group.filter(r=>r.o.editScale!==editScale).map(r=>{
   const before=stateOf(r)
   return {r,before,after:{...before,editScale}}
  })
  if(!changes.length&&previous===editScale)return refresh('Existing and new objects already use this size.')
  if(changes.some(({r,after})=>!safe(r,after)))return refresh('Resize cancelled. Move the shoes away from the matching object first.')
  for(const {r,after} of changes)apply(r,after,false)
  syncFlyers()
  // A preview can load from a newer bundle while its host lab is still
  // running. Older labs reject a whole batch containing a size preference.
  if(window.labEditBridge&&data.supportsPlacementScales!==true){
   if(changes.length)history.push({r:selected,changes,model,before:previous,after:previous})
   future.length=0
   return refresh('Existing objects only · Reopen Scribble Lab to set placement defaults.')
  }
  placementScales[model]=editScale
  history.push({r:selected,changes,model,before:previous,after:editScale});future.length=0
  refresh('Existing and new placements · '+percent.textContent+' · Undo to revert')
 }
 function rewind(back=true){
  const entry=(back?history:future).pop(),state=back?entry.before:entry.after
  ;(back?future:history).push(entry)
  if(entry.changes){
   placementScales[entry.model]=state
   for(const change of entry.changes)apply(change.r,back?change.before:change.after,false)
   syncFlyers()
   selected=entry.r
  }else{apply(entry.r,state);selected=state?entry.r:null}
  clearPlacement();refresh()
 }
 function transform(angle,scale){
  if(!selected||busy||drag)return
  const before=stateOf(selected)
  if(selected.ground){
   const k=angle?'w':'d',delta=angle?-Math.sign(angle):Math.sign(scale)
   const value=Math.max(.5,Math.min(60,Math.round((before[k]+delta*.5)*100)/100))
   apply(selected,{...before,[k]:value});record(selected,before);refresh();return
  }
  const next={...before,editAngle:(before.editAngle+angle+360)%360,editScale:Math.max(.5,Math.min(2,Math.round((before.editScale+scale)*100)/100))}
  if(!safe(selected,next))return refresh('Leave a little space around the shoes.')
  apply(selected,next);record(selected,before);refresh()
 }
 left.onclick=()=>transform(15,0);right.onclick=()=>transform(-15,0)
 smaller.onclick=()=>transform(0,-.1);bigger.onclick=()=>transform(0,.1)
 duplicate.onclick=()=>{
  if(!selected)return
  copy={...selected.o};placement=copy.finish?groundOptions.find(a=>a.finish===copy.finish):art(copy);selected=null;refresh()
 }
 function aim(e){
  const b=renderer.domElement.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},cam)
 }
 function ground(){
  const {direction:d,origin:a}=ray.ray
  if(d.y>=-.015)return
  let t=0
  for(let i=0;i<9;i++){
   t=(surfaceY(a.x+t*d.x,a.z+t*d.z)-a.y)/d.y
   if(t<0||t>65)return
  }
  const x=a.x+d.x*t,z=a.z+d.z*t
  if(Math.max(Math.abs(x),Math.abs(z))<299)return {x,z}
 }
 const proxy=new T.Mesh(),mirror=new T.Matrix4().makeScale(-1,1,1)
 function pick(){
  let best=65,hit
  for(const r of editableObjects.values()){
   if(selectionLayer.value&&selectionLayer.value!==r.o.layer)continue
   if(r.hidden||!r.items.some(i=>i.m.visible)||!ray.ray.intersectBox(r.bounds,point))continue
   // Test actual geometry after broad-phase pruning. A canopy box often spans
   // the camera and the entire sidewalk beneath the branches.
   for(const item of r.items){
    if(!item.m.visible)continue
    const hits=ray.intersectObject(item.m,true)
    for(const {batch,matrix} of item.parts||[]){
     if(!batch.mesh)continue
     proxy.geometry=batch.o.geometry;proxy.material=batch.o.material
     proxy.matrixWorld.copy(matrix)
     if(batch.flipped)proxy.matrixWorld.premultiply(mirror)
     proxy.raycast(ray,hits)
    }
    for(const h of hits)if(h.distance<best&&h.distance>cam.near){best=h.distance;hit=r}
   }
  }
  return hit
 }
 function safe(r,p){return r.parcel?r.safe(p):!r.solid||!hits(P.x,P.z,footprint(r,p),.28)}
 ui.onpointerdown=e=>{
  if(e.target!==ui||busy||drag)return
  e.preventDefault();ui.setPointerCapture(e.pointerId);aim(e)
  const p=ground()
  pane.hidden=true
  if(placement&&e.button===0){
   if(!p)return refresh('Choose ground closer to the camera.')
   const a=placement,id=crypto.randomUUID()
   if(a.mission){
    const r=a.mission
    if(!safe(r,p))return refresh('Leave a little space around the shoes.')
    const before=stateOf(r)
    apply(r,p);record(r,before);selected=r;clearPlacement()
    if(selectionLayer.value)selectionLayer.value='Props'
    refresh();return
   }
   if(a.finish){
    const {finish,w,d}=copy||a
    addGroundPatch({layer:'Ground',finish,w,d,extra:true,id,...p})
   }else if(copy){
    const o={...copy,id,extra:true,...p}
    delete o.source;delete o.index;delete o.fixtureSlot;delete o.rowOffset
    if(o.artId)spawnEditable(o)
    else spawnDistrict(o)
   }else if(a.layer==='Buildings'){
    spawnEditable({id,extra:true,layer:a.layer,artId:a.id,tone:data.district?.tone??3,turn:0,w:4.3125,d:7,
     kit:{frame:data.windowFrame||'brick',...data.district?.kits?.[a.id]},...p})
   }else spawnEditable({id,extra:true,artId:a.id,editScale:placementScales[a.id]??1,layer:a.layer,tone:data.district?.tone??3,r:a.r,...p})
   const r=editableObjects.get(id)
   if(!safe(r,p)){apply(r,null);return refresh('Leave a little space around the shoes.')}
   if(selectionLayer.value&&selectionLayer.value!==r.o.layer)selectionLayer.value=r.o.layer
   record(r,null);selected=r;clearPlacement();refresh();return
  }
  const hit=e.button===0&&pick()
  // Leave room for camera movement over large painted areas.
  const r=hit?.ground&&e.altKey?null:hit
  selected=r||null
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,r,before:r&&stateOf(r),p}
  // A facade may be above the horizon. Drag on the street plane relative
  // to the centre of the parcel instead of jumping to a distant ray hit.
  if(r?.o.layer==='Buildings'){
   const range=Math.max(3,cam.position.distanceTo(new T.Vector3(r.o.x,surfaceY(r.o.x,r.o.z),r.o.z)))
   drag.unit=2*range*Math.tan(radians(cam.fov/2))/renderer.domElement.getBoundingClientRect().height
  }
  refresh()
 }
 ui.onwheel=e=>{
  if(e.target!==ui||busy||drag)return
  e.preventDefault()
  cam.translateZ(Math.max(-3,Math.min(3,e.deltaY*.012)))
 }
 ui.oncontextmenu=e=>e.preventDefault()
 ui.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.r){
   angles.y-=dx*.004;angles.x=Math.max(-1.51,Math.min(1.43,angles.x-dy*.004))
   drag.x=e.clientX;drag.y=e.clientY;cam.quaternion.setFromEuler(angles);return
  }
  if(!drag.moved&&Math.hypot(dx,dy)<4)return
  aim(e)
  let p=ground()
  if(drag.unit){
   const c=Math.cos(angles.y),s=Math.sin(angles.y)
   p={x:drag.before.x+(dx*c+dy*s)*drag.unit,z:drag.before.z+(dy*c-dx*s)*drag.unit}
  }else if(!p||!drag.p)return
  else {p.x+=drag.before.x-drag.p.x;p.z+=drag.before.z-drag.p.z}
  if(!safe(drag.r,p)||Math.max(Math.abs(p.x),Math.abs(p.z))>299)return
  apply(drag.r,p);drag.moved=true
 }
 function endDrag(){
  if(drag?.moved)record(drag.r,drag.before)
  drag=null;refresh()
 }
 ui.onlostpointercapture=()=>{if(drag)endDrag()}
 remove.onclick=()=>{if(!selected||selected.parcel||selected.missionBin||busy||drag)return;const before=stateOf(selected);apply(selected,null);record(selected,before);selected=null;refresh()}
 redo.onclick=()=>{if(future.length)rewind(false)}
 undo.onclick=()=>{if(history.length)rewind()}
 reset.onclick=()=>{
  cam.position.copy(origin);cam.quaternion.copy(rotation)
  angles.setFromQuaternion(rotation,'YXZ');cam.position.y+=1.6;angles.x=Math.min(-.28,angles.x-.18);cam.quaternion.setFromEuler(angles)
 }
 overhead.onclick=()=>{
  if(drag||busy)return
  const target=selected?.o||cam.position
  cam.position.set(target.x,surfaceY(target.x,target.z)+26,target.z)
  angles.set(-Math.PI/2,0,0,'YXZ');cam.quaternion.setFromEuler(angles);cam.updateMatrixWorld()
 }
 function finish(keepDraft=false){
  cam.position.copy(origin);cam.quaternion.copy(rotation);cam.updateMatrixWorld()
  if(!keepDraft)history.length=future.length=0
  keys.clear();clearPlacement();guides.hide();selected=drag=null
  showMissionBins(false)
  document.body.classList.remove('editWorld');ui.hidden=true;window.labEditing=false
 }
 cancel.onclick=()=>{
  if(busy||drag||!history.length||!confirm('Discard changes since your last save?'))return
  while(history.length)rewind()
  future.length=0;refresh('Restored the last save.')
 }
 leave.onclick=()=>{
  if(busy||drag)return
  if(!history.length)return finish()
  if(failed){
   if(confirm('Play with unsaved edits? They will stay in this preview only. Reopen Edit to retry before closing the app.'))finish(true)
   return
  }
  if(confirm('Save your changes and return to play? Cancel to keep editing.'))saveChanges(true)
 }
 let pending,returnAfterSave,request=0,watchdog
 window.playEditSaved=(ok,id)=>{
  if(!busy||window.labSaveIds&&id!==request)return
  clearTimeout(watchdog)
  busy=false
  if(!ok){
   failed=true
   return refresh('Save failed · Retry or play with your edits kept in this preview only.')
  }
  data.world=pending;window.labWorld=pending;data.placementScales={...placementScales}
  saved()
 }
 function saved(){
  failed=false
  history.length=future.length=0
  if(returnAfterSave)finish()
  else refresh('Saved · Continue editing')
 }
 save.onclick=()=>saveChanges(false)
 function saveChanges(returning){
  if(busy||drag)return
  returnAfterSave=returning
  keys.clear()
  const changes=[]
  pending={...data.world}
  for(const r of new Set(history.flatMap(h=>h.changes?h.changes.map(c=>c.r):[h.r]))){
   const {id,extra}=r.o
   const after=r.hidden?(extra&&r.o.fixtureSlot==null?null:{...r.o,deleted:true}):{...r.o}
   if(!after&&!pending[id])continue
   if(after)pending[id]=after;else delete pending[id]
   changes.push({id,after})
  }
  // A single instance (or identical scales) may change only the default.
  for(const model of new Set(history.filter(h=>h.model).map(h=>h.model))){
   const scale=placementScales[model]??1
   if(scale!==(data.placementScales?.[model]??1))changes.push({model,scale})
  }
  if(!changes.length)return saved()
  busy=true;request++;refresh('Saving…')
  const id=request
  if(window.labSaveIds)watchdog=setTimeout(()=>window.playEditSaved(false,id),15000)
  try{
   if(window.labEditBridge)window.webkit.messageHandlers.studio.postMessage({worldEdit:JSON.parse(JSON.stringify(changes)),request:id})
   else{localStorage.setItem('laces.preview.world',JSON.stringify({world:pending,placementScales}));window.playEditSaved(true)}
  }catch{window.playEditSaved(false,id)}
 }
 window.resumeUnsavedEdit=()=>{
  if(!history.length)return false
  if(!window.labEditing)open.click()
  if(!window.labEditing)alert('Finish this interaction, then reopen Edit to save or discard your changes.')
  return true
 }
 window.updateEditButton=()=>{open.hidden=INTERIOR.on||INTERIOR.busy||state==='title'||talk!==null}
 open.onclick=()=>{
  if(INTERIOR.on||INTERIOR.busy)return
  if(!window.labEditBridge&&window.webkit?.messageHandlers?.studio&&location.protocol==='file:'){
   alert('Reopen Scribble Animator to enable 3D editing and saving.');return
  }
  shoeStick.release()
  bindFlyers()
  origin=cam.position.clone();rotation=cam.quaternion.clone();lastTime=performance.now()
  for(const k of Object.keys(inp))inp[k]=false
  showMissionBins(true)
  window.labEditing=true;document.body.classList.add('editWorld');ui.hidden=false;reset.onclick();refresh()
 }
 for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
  if(!window.labEditing)return
  e.stopImmediatePropagation()
  if(type==='keyup'){keys.delete(e.code);return}
  if((e.target===search||e.target===selectionLayer)&&e.code!=='Escape')return
  if(busy||drag)return
  if(e.code==='KeyS'&&(e.metaKey||e.ctrlKey)){e.preventDefault();save.click();return}
  if(e.code.startsWith('Arrow'))e.preventDefault()
  if(e.code==='Escape'){if(placement||selected||!pane.hidden){clearPlacement();selected=null;refresh()}else leave.click();return}
  if(e.code==='KeyZ'&&(e.metaKey||e.ctrlKey)){e.preventDefault();(e.shiftKey?redo:undo).click();return}
  if(e.code==='KeyY'&&(e.metaKey||e.ctrlKey)){e.preventDefault();redo.click();return}
  if(e.code==='Delete'||e.code==='Backspace'){e.preventDefault();remove.click();return}
  keys.add(e.code)
 },true)
 window.addEventListener('blur',()=>keys.clear())
 window.renderEdits=()=>{
  const now=performance.now(),speed=Math.min(.05,(now-lastTime)/1000)*(keys.has('ShiftLeft')||keys.has('ShiftRight')?18:5)
  lastTime=now
  const key=(...codes)=>Number(codes.some(c=>keys.has(c)))
  const f=key('KeyW','ArrowUp')-key('KeyS','ArrowDown'),s=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')
  const a=angles.y,p=cam.position
  p.x+=speed*(s*Math.cos(a)-f*Math.sin(a));p.z-=speed*(s*Math.sin(a)+f*Math.cos(a))
  p.x=Math.min(299,Math.max(-299,p.x));p.z=Math.min(299,Math.max(-299,p.z))
  p.y=Math.max(surfaceY(p.x,p.z)+.45,p.y+speed*(key('KeyE')-key('KeyQ')))
  inkCenter.value.set(p.x,p.z)
  updateDistrict();updateStreet(0)
  guides.show(selected,showCollision)
  ring.hidden=true
  if(selected){
   const {x,z}=selected.o
   point.set(x,surfaceY(x,z)+.04,z).project(cam)
   if(Math.abs(point.z)<=1){ring.hidden=false;ring.style.left=(1+point.x)*50+'%';ring.style.top=(1-point.y)*50+'%'}
  }
  renderer.setRenderTarget(rt);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(postScene,postCam)
 }
 return open
}

// Drape finishes on the walking surface, never up an adjacent stoop.
// UVs stay in world units when a patch is stretched or moved.
function addGroundPatch(source){
 const o={...source,editScale:1,editAngle:0}
 const m=new THREE.Group(),bounds=new THREE.Box3()
 const r={o,items:[{m}],bounds,hidden:false,ground:true}
 const turf=['grass','backyard'].includes(o.finish)
 const material=turf?grassWorldMat():sidewalkMat.clone()
 if(o.finish!=='grass'&&o.finish!=='sidewalk')material.color.set(({backyard:0xb4d59b,lot:0xeec88f,gravel:0xb1b3b5})[o.finish])
 material.side=THREE.DoubleSide
 const trim=sidewalkMat.clone()
 if(o.finish==='sidewalk')trim.color.set(0x9f998e)
 function patch(w,d,mat,lift){
  const geometry=new THREE.PlaneGeometry(w,d,Math.ceil(w/.48),Math.ceil(d/.48)).rotateX(-Math.PI/2)
  const mesh=new THREE.Mesh(geometry,mat)
  mesh.userData.lift=lift
  mesh.renderOrder=mat===trim?2:1
  m.add(mesh)
  return mesh
 }
 function layout(){
  while(m.children.length){const child=m.children[0];m.remove(child);child.geometry.dispose()}
  const {w,d}=o
  patch(w,d,material,.009)
  if(o.finish==='sidewalk'){
   const along=w>=d,n=Math.max(1,Math.round(Math.max(w,d)/1.65))
   for(let i=1;i<n;i++){
    const line=patch(along?.022:w,along?d:.022,trim,.014)
    line.position[along?'x':'z']=(i/n-.5)*(along?w:d)
   }
  }else if(o.finish==='backyard'){
   const n=Math.floor(d/.85)
   for(let i=0;i<n;i++){
    const slab=patch(Math.min(.77,w*.74),.61,trim,.017)
    slab.position.z=(i-(n-1)/2)*.85
   }
  }
 }
 r.move=p=>{
  const resize=p.w!==undefined&&(p.w!==o.w||p.d!==o.d)
  Object.assign(o,p)
  if(resize||!m.children.length)layout()
  m.position.set(o.x,0,o.z)
  for(const mesh of m.children){
   const geo=mesh.geometry,{position:v,uv}=geo.attributes
   for(let i=0;i<v.count;i++){
    const x=o.x+mesh.position.x+v.getX(i),z=o.z+mesh.position.z+v.getZ(i)
    v.setY(i,surfaceY(x,z,true)+mesh.userData.lift)
    uv.setXY(i,x/3,z/3)
   }
   v.needsUpdate=uv.needsUpdate=true
   geo.computeBoundingBox();geo.computeBoundingSphere()
  }
  m.updateMatrixWorld(true);bounds.setFromObject(m)
 }
 r.move(o);editableObjects.set(o.id,r);scene.add(m)
}
