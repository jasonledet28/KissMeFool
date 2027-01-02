
// The shop preview and street ride use the same mesh, paint and moving parts.
function installRideShops(data){
 const rides=Object.fromEntries(RIDES.map(v=>[v.kind,v]))
 const palette=['#56bcb1','#99bcdc','#ffbf24','#364c50','#e65a50']
 const schemes={
  bike:[['Frame',['BMX','Road','Pennant','Florist']],['Paint',['Mint','Sky','Gold','Ink','Coral'],palette]],
  scooter:[['Paint',['Pine','Mint','Sky','Gold','Coral'],[undefined,palette[0],palette[1],palette[2],palette[4]]],['Grips',['Leather','Cream','Ink','Red'],[undefined,'#fff2ce','#29282b','#e65a50']]],
  skate:[['Deck',skateDesigns.decks],['Wheels',skateDesigns.wheels,skateDesigns.colors],['Grip tape',skateDesigns.grips]]
 }
 const saved=MH.load('rideStyles',{}),choices={}
 // Keep the original [paint, grips] save format independent of model ownership.
 const shopName='Pumped Up Bicycle',cometPrice=10
 const unlocked=MH.load('scootersOwned',[])
 const owned=new Set(Array.isArray(unlocked)?unlocked:[])
 let equipped=owned.has('comet')&&MH.load('scooterModel')==='comet'?'comet':'classic'
 let scooterModel
 function make(kind,[a,b,grip],frame=equipped){
  const rows=schemes[kind],color=rows[1][2][b]
  const opt=kind==='bike'?{bikeStyle:a,ridePedals:true,paint:color}:kind==='skate'?{print:a,wheel:color,grip}:{paint:rows[0][2][a],grip:color,scooterModel:frame}
  const m=streetModel3(THREE,kind,{tone:data.district?.tone??3,...opt})
  m.name=kind
  m.scale.setScalar(rides[kind].w/(kind==='bike'?120:100))
  detailControl.sync(m)
  return m
 }
 function dispose(m){
  m.parent?.remove(m)
  m.traverse(o=>{
   if(!o.isMesh)return
   o.geometry.dispose();o.material.map?.dispose();o.material.dispose()
  })
 }
 function equip(kind,m){
  const v=rides[kind]
  if(v.shopModel)dispose(v.shopModel)
  v.m.add(m);v.shopModel=m
  if(kind==='bike')v.cycle=m
  if(kind==='scooter'&&v.motion)v.motion.hinge=null
 }
 function style(kind,value){
  if(kind==='skate')return skateDesigns.normalize(value)
  return schemes[kind].map(([,labels],i)=>{
   const index=Number(value?.[i]??0)
   return Number.isInteger(index)&&index>=0&&index<labels.length?index:0
  })
 }
 for(const kind of Object.keys(rides)){
  choices[kind]=style(kind,saved?.[kind])
  equip(kind,make(kind,choices[kind]))
 }
 const dialog=document.createElement('dialog')
 dialog.id='rideShop'
 dialog.innerHTML=`<style>
 #rideShop{background:#fff6df;color:#241f1c;border:4px solid;border-radius:27px;padding:clamp(10px,3vh,22px);width:min(520px,88vw);max-height:88dvh;box-sizing:border-box;font:900 clamp(16px,3vh,21px) Nunito,ui-rounded,sans-serif;box-shadow:0 5px #241f1c}
 #rideShop::backdrop{background:#201b186e}
 #rideShop header,#rideShop footer,#rideShop .choice{display:flex;align-items:center;justify-content:space-between;gap:8px}
 #rideShop button{min-width:44px;min-height:44px;border-radius:22px;font:inherit;background:transparent;color:inherit;border:0;padding:0 13px;cursor:pointer}
 #rideShop button[aria-pressed=true],#rideShop .save{background:#ffce42;box-shadow:inset 0 0 0 3px #241f1c}
 #rideShop .choice{margin:5px 0;background:#ede0c7;border-radius:24px}
 #rideShop .choice button{font-size:26px}
 #rideShop canvas{display:block;width:100%;height:clamp(90px,32vh,265px);object-fit:contain;transform:scaleY(-1)}
 #rideShop footer{margin-top:10px}
 #rideShop .save:disabled{background:#ede0c7;cursor:default;box-shadow:none}
 #rideShop .balance{font-size:.86em;text-align:center}
 #rideShop:not(.skates) header{flex-wrap:wrap;justify-content:center;gap:2px}
 #rideShop:not(.skates) strong{margin-right:auto}
 @media(max-height:400px) and (min-width:540px){
 #rideShop:not(.skates){padding:5px 12px;max-height:96dvh}
 #rideShop:not(.skates) .choice{margin:2px 0}
 #rideShop:not(.skates) footer{margin-top:0}
 }
 @media(max-width:440px){
 #rideShop:not(.skates) strong{width:100%;text-align:center}
 #rideShop:not(.skates) footer{gap:2px}
 #rideShop:not(.skates) footer button{padding:0 8px}
 }
 @media(max-height:490px) and (min-width:540px){
 #rideShop{width:min(660px,90vw)}
 #rideShop .work{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center}
 #rideShop canvas{height:38vh}
 }
 #rideShop.skates{width:min(820px,95vw);padding:clamp(10px,2vh,20px);font-size:clamp(15px,2.2vh,19px)}
 #rideShop.skates .work{display:grid;grid-template-columns:minmax(0,.78fr) minmax(254px,1fr);gap:16px;align-items:center}
 #rideShop.skates header{justify-content:flex-start;flex-wrap:wrap}
 #rideShop.skates strong{margin-right:auto;font-size:1.2em}
 #rideShop.skates button{border-radius:14px}
 #rideShop.skates canvas{min-width:0;height:clamp(230px,47vh,435px)}
 #rideShop.skates .rack{display:grid;grid-template-columns:repeat(5,minmax(44px,1fr));gap:6px}
 #rideShop.skates .rack button{background:#ede0c7;padding:3px;display:grid;place-items:center}
 #rideShop.skates .rack button[aria-pressed=true]{background:#a6decc;box-shadow:inset 0 0 0 3px #20564e}
 #rideShop.skates .rack canvas{height:clamp(56px,15vh,134px);width:auto;max-width:100%;aspect-ratio:32/104;transform:none}
 #rideShop.skates .wheel{width:32px;height:32px;border:3px solid;border-radius:50%;display:grid;place-items:center}
 #rideShop.skates .wheel:after{content:"";width:10px;height:10px;border:2px solid;border-radius:50%;background:#fff6df}
 #rideShop.skates .choice{text-align:center;font-size:.92em}
 #rideShop.skates .choice button{padding:0 8px;font-size:18px}
 #rideShop.skates .pages{display:flex;align-items:center;justify-content:space-between}
 #rideShop.skates select{font:inherit;border:2px solid;color:inherit;background:#fff6df;border-radius:12px;padding:4px;min-height:36px}
 @media(max-width:659px) and (min-height:491px){
 #rideShop.skates .work{grid-template-columns:minmax(0,1fr);gap:0}
 #rideShop.skates strong{width:100%;text-align:center}
 #rideShop.skates header{justify-content:center;gap:3px}
 #rideShop.skates header button{padding:0 9px}
 #rideShop.skates canvas{height:27vh}
 #rideShop.skates .rack canvas{height:clamp(66px,12vh,118px)}
 }
 @media(max-height:490px){
 #rideShop.skates{padding:6px 12px}
 #rideShop.skates .work{grid-template-columns:minmax(0,1fr) minmax(252px,1fr);gap:10px}
 #rideShop.skates header{gap:1px}
 #rideShop.skates button{padding:0 7px}
 #rideShop.skates canvas{height:55vh}
 #rideShop.skates footer{margin:0}
 }
 </style><header></header><div class="work"><canvas width="640" height="420"></canvas><section></section></div><footer><button>Cancel</button><span class="balance" aria-live="polite"></span><button class="save">Done</button></footer>`
 document.body.append(dialog)
 const header=dialog.querySelector('header'),section=dialog.querySelector('section'),canvas=dialog.querySelector('canvas')
 const preview=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,10)
 const pixels=new Uint8Array(canvas.width*canvas.height*4)
 const target=new THREE.WebGLRenderTarget(canvas.width,canvas.height)
 preview.background=new THREE.Color('#fff6df')
 let kind,draft,model,under,category,page
 function clearPreview(){
  // The second view of the skateboard shares all of the first one's GPU assets.
  if(under)preview.remove(under)
  if(model)dispose(model)
  model=under=null
 }
 const save=dialog.querySelector('.save'),balance=dialog.querySelector('.balance')
 function checkout(){
  save.disabled=false
  save.textContent='Done'
  balance.hidden=kind!=='scooter'
  if(balance.hidden)return
  balance.textContent='You have $'+P2.coins
  if(scooterModel==='classic'||owned.has(scooterModel)){
   if(equipped!==scooterModel)save.textContent='Equip'
   return
  }
  const short=cometPrice-P2.coins
  save.disabled=short>0
  save.textContent=short>0?'Need $'+short+' more':'Buy & equip · $'+cometPrice
 }
 function display(){
  checkout()
  clearPreview()
  model=make(kind,draft[kind],scooterModel);preview.add(model)
  const box=new THREE.Box3().setFromObject(model),center=box.getCenter(new THREE.Vector3())
  const span=Math.max(box.max.x-box.min.x,(box.max.y-box.min.y)*1.55)*.56
  if(kind==='skate'){
   // Stand the board upright like the shop rack, deck on the left and grip on the right.
   under=model.clone()
   preview.add(under)
   for(const [board,side] of [[model,1],[under,-1]]){
    board.rotation.set(side*1.26,0,Math.PI/2,'ZXY')
    board.position.copy(center).negate().applyQuaternion(board.quaternion)
    board.position.x+=side*span*.33
   }
   center.set(0,0,0)
  }
  camera.right=span*canvas.width/640;camera.left=-camera.right
  camera.top=span*canvas.height/640;camera.bottom=-camera.top
  camera.position.copy(center).add(kind==='skate'?new THREE.Vector3(0,0,3):new THREE.Vector3(.49,.55,2.9))
  camera.lookAt(center);camera.updateProjectionMatrix()
  const prior=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(target);renderer.render(preview,camera)
   renderer.readRenderTargetPixels(target,0,0,canvas.width,canvas.height,pixels)
  }finally{renderer.setRenderTarget(prior)}
  canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer),canvas.width,canvas.height),0,0)
 }
 // Ten prints at a time keeps the rack thumb-sized, even on a phone.
 function rack(){
  const [name,labels,colors]=schemes.skate[category],count=Math.ceil(labels.length/10)
  let value=draft.skate[category]
  const focused=Array.from(section.querySelectorAll('button,select')).indexOf(document.activeElement)
  for(const b of header.children)if(b.dataset.index)b.setAttribute('aria-pressed',Number(b.dataset.index)===category)
  section.replaceChildren()
  function button(parent,title,run,text=''){
   const b=document.createElement('button')
   b.setAttribute('aria-label',title);b.title=title;b.onclick=run;b.textContent=text
   parent.append(b);return b
  }
  function row(style){
   const line=document.createElement('div');line.className=style;section.append(line);return line
  }
  function choose(index){
   value=draft.skate[category]=(index+labels.length)%labels.length
   if(Math.floor(value/10)===page)mark()
   else{page=Math.floor(value/10);rack()}
   display()
  }
  const choice=row('choice'),label=document.createElement('span')
  button(choice,'Previous '+name,()=>choose(value-1),'‹')
  label.setAttribute('aria-live','polite');choice.append(label)
  button(choice,'Next '+name,()=>choose(value+1),'›')
  const tiles=row('rack')
  for(let i=page*10;i<Math.min(page*10+10,labels.length);i++){
   const b=button(tiles,name+' '+(i+1)+' · '+labels[i],()=>choose(i))
   if(colors){
    const wheel=document.createElement('span');wheel.className='wheel';wheel.style.background=colors[i]
    b.append(wheel)
   }else{
    const face=document.createElement('canvas');face.width=96;face.height=312
    const c=face.getContext('2d');c.scale(3,3);c.translate(16,2)
    c.lineJoin=c.lineCap='round'
    c.beginPath();c.roundRect(-13,0,26,100,13);c.clip()
    skateDesigns.paint(c,i,category===0)
    b.append(face)
   }
  }
  function mark(){
   label.textContent=(value+1)+' · '+labels[value]
   Array.from(tiles.children).forEach((b,i)=>b.setAttribute('aria-pressed',page*10+i===value))
  }
  mark()
  if(count>1){
   const pages=row('pages'),jump=document.createElement('select')
   const turn=n=>{page=(n+count)%count;rack()}
   button(pages,'Previous ten',()=>turn(page-1),'‹ 10')
   jump.setAttribute('aria-label','Browse '+name+' designs')
   for(let n=0;n<count;n++){
    const option=document.createElement('option');option.value=n;option.textContent=(n*10+1)+'–'+Math.min((n+1)*10,labels.length)
    jump.append(option)
   }
   jump.value=page;jump.onchange=()=>turn(Number(jump.value));pages.append(jump)
   button(pages,'Next ten',()=>turn(page+1),'10 ›')
  }
  if(focused>=0)section.querySelectorAll('button,select')[focused]?.focus({preventScroll:true})
 }
 function select(next){
  kind=next
  if(kind==='skate'){
   const title=document.createElement('strong');title.textContent='Gnarly Skates';header.append(title)
   for(const i of [0,2,1]){
    const b=document.createElement('button')
    b.dataset.index=String(i);b.textContent=schemes.skate[i][0]
    b.onclick=()=>{category=i;page=Math.floor(draft.skate[i]/10);rack()}
    header.append(b)
   }
   category=0;page=Math.floor(draft.skate[0]/10);rack();display();return
  }
  for(const b of header.children)if(b.dataset.kind)b.setAttribute('aria-pressed',b.dataset.kind===kind)
  section.replaceChildren()
  function choice(name,labels,index,set){
   const row=document.createElement('div')
   row.className='choice'
   row.innerHTML='<button aria-label="Previous '+name+'">‹</button><span aria-live="polite"></span><button aria-label="Next '+name+'">›</button>'
   const update=()=>row.children[1].textContent=name+' · '+labels[index]
   for(const dir of [-1,1])row.children[1+dir].onclick=()=>{
    index=(index+labels.length+dir)%labels.length
    set(index);update();display()
   }
   update();section.append(row)
  }
  if(kind==='scooter'){
   const label=owned.has('comet')?'Comet':'Comet · $'+cometPrice
   choice('Model',['Classic',label],scooterModel==='comet'?1:0,i=>scooterModel=i?'comet':'classic')
  }
  schemes[kind].forEach(([name,labels],i)=>choice(name,labels,draft[kind][i],index=>draft[kind][i]=index))
  display()
 }
 function open(d){
  if(globalThis.rideShopCue()!==d)return
  globalThis.rideShopOpen=true
  shoeStick.digital.clear();shoeStick.release()
  inp.F=inp.B=inp.L=inp.R=inp.J=false;jumpSources.clear()
  bubbleEl.style.display='none'
  draft={};header.replaceChildren()
  scooterModel=equipped
  if(d.kinds.includes('bike')){
   const title=document.createElement('strong');title.textContent=shopName;header.append(title)
  }
  for(const key of d.kinds){
   draft[key]=choices[key].slice()
   if(key==='skate')continue
   const b=document.createElement('button')
   b.textContent={bike:'Bike',scooter:'Scooter'}[key]
   b.dataset.kind=key;b.onclick=()=>select(key);header.append(b)
  }
  dialog.className=d.kinds.includes('skate')?'skates':''
  canvas.width=dialog.className?420:640;canvas.height=dialog.className?640:420
  target.setSize(canvas.width,canvas.height)
  dialog.setAttribute('aria-label',d.kinds.includes('skate')?'Gnarly Skates':shopName)
  dialog.showModal()
  select(d.kinds.includes(WARDROBE.ride?.kind)?WARDROBE.ride.kind:d.kinds[0])
 }
 dialog.querySelector('footer button').onclick=()=>dialog.close()
 save.onclick=()=>{
  if(!dialog.open||save.disabled)return
  // Only the active tab can authorize a purchase or change its ride.
  const changeModel=kind==='scooter'&&scooterModel!==equipped
  if(changeModel&&scooterModel==='comet'&&!owned.has('comet')){
   if(P2.coins<cometPrice){checkout();return}
   MH.save('scootersOwned',[...owned,'comet'])
   if(!MH.load('scootersOwned',[])?.includes('comet')){
    balance.textContent='Could not save'
    return
   }
   owned.add('comet')
   P2.addCoins(-cometPrice)
   globalThis.gameSound?.hit('coin')
  }
  if(changeModel){
   equipped=scooterModel
   MH.save('scooterModel',equipped)
  }
  if(changeModel||draft[kind].some((v,i)=>v!==choices[kind][i])){
   choices[kind]=draft[kind]
   equip(kind,make(kind,choices[kind]))
  }
  MH.save('rideStyles',choices);dialog.close()
 }
 dialog.onclose=()=>{
  clearPreview();target.dispose();globalThis.rideShopOpen=false
 }
 for(const e of ['keydown','keyup','pointerdown','pointerup','click'])dialog.addEventListener(e,event=>event.stopPropagation())
 function syncSkate(value){
  if(!Array.isArray(value))return
  const next=style('skate',value),prior=choices.skate
  if(next.every((v,i)=>v===prior[i]))return
  choices.skate=next;equip('skate',make('skate',next))
  if(dialog.open&&kind==='skate'){
   // Preserve any unsaved changes to the other face while Accessories is open.
   draft.skate=draft.skate.map((v,i)=>v===prior[i]?next[i]:v)
   page=Math.floor(draft.skate[category]/10);rack();display()
  }
 }
 globalThis.applySkateStyle=value=>{syncSkate(value);MH.save('rideStyles',choices)}
 addEventListener('storage',e=>{
  if(e.key!=='scribble.rideStyles'||!e.newValue)return
  let incoming
  try{incoming=JSON.parse(e.newValue)}catch{return}
  syncSkate(incoming?.skate)
 })
 // The same approach works at each walk-in shop. Pumped Up Bicycle retains its
 // outdoor workstand. Follow the actual glass after a World Editor move.
 const bikeDoors=[]
 for(const lot of lots.concat(EDGE_LOTS)){
  const key=lot.fc?.shop,entry=streetKit.shopDoors[key]
  if(!entry&&key!=='cycleFix')continue
  const d={lot}
  function locate(){
   const {nx,nz,fw,dep}=lot,unit=fw/242
   const across=entry?fw*(1-entry.width)/2+((entry.x+entry.r)/2-128)*unit*entry.width:2*unit
   const depth=dep*((entry?.depth??1)-.5)
   d.x=lot.x+nx*depth+nz*across;d.z=lot.z+nz*depth-nx*across
   d.yaw=Math.atan2(nx,nz);d.half=entry?(entry.r-entry.x)*entry.width*unit/2:32*unit
   if(!entry)d.obj.position.set(d.x+nx*.08,surfaceY(d.x,d.z),d.z+nz*.08)
  }
  if(!entry){
   Object.assign(d,{kinds:['bike','scooter'],obj:new THREE.Object3D(),off:1.45,key:'rideShop',onSelect:()=>open(d)})
   bikeDoors.push(d);scene.add(d.obj)
  }
  ;(lot.moveArt??=[]).push(locate)
  locate()
  if(!entry)continue
  function landing(){
   const dx=P.x-d.x,dz=P.z-d.z
   d.depth=dx*lot.nx+dz*lot.nz
   d.side=Math.abs(dx*lot.nz-dz*lot.nx)
   return !lot.editHidden&&d.depth>0&&d.depth<1.6&&d.side<d.half+.16&&
    INTERIOR.cool!==lot&&P2.canVisitShop()
  }
  function visit(){
   const back=CAM_BACK+.4
   enterRoom(key,{x:d.x+lot.nx*back,z:d.z+lot.nz*back,yaw:d.yaw+Math.PI,door:lot})
   lot.entering=INTERIOR.busy
  }
  MH.onStep(dt=>{
   if(!INTERIOR.busy||INTERIOR.on)lot.entering=false
   if(INTERIOR.cool===lot&&!INTERIOR.busy&&(!inp.F&&!inp.B||!MH.near(d.x,d.z,CAM_BACK+1)))INTERIOR.cool=null
   if(streetDoor(lot,landing(),dt)&&forwardStride>0&&Math.cos(P.yaw-d.yaw)>.6&&
      d.depth<=SHOE_CLEARANCE+.22+(globalThis.doorReach?.()||0)&&d.side<d.half)visit()
  })
  MH.onTap(ray=>{
   if(!landing()||!lot.leaves?.some(leaf=>ray.intersectObject(leaf).length))return false
   visit();return true
  })
 }
 const counter={kinds:['skate'],key:'rideShop',off:0,onSelect:()=>open(counter)}
 const bikeCounter={kinds:['bike','scooter'],key:'rideShop',off:0,onSelect:()=>open(bikeCounter)}
 const point=new THREE.Vector3()
 globalThis.rideShopCue=()=>{
  if(!P.grounded||INTERIOR.busy||window.labEditing||globalThis.INTRO?.hold||mapBox.classList.contains('big')||document.querySelector('dialog[open]'))return
  if(INTERIOR.on){
   const cue=INTERIOR.roomKey==='cycleFix'?bikeCounter:INTERIOR.roomKey==='skateShop'?counter:null
   if(!cue)return
   cue.obj=cue===bikeCounter?INTERIOR.room.bikeCounter:INTERIOR.room.skateCounter
   if(!cue.obj)return
   cue.obj.getWorldPosition(point)
   return MH.near(point.x,point.z,1.95)?cue:undefined
  }
  return bikeDoors.find(d=>!d.lot.editHidden&&MH.near(d.x,d.z,2.6)&&(P.x-d.x)*d.lot.nx+(P.z-d.z)*d.lot.nz>0)
 }
}
