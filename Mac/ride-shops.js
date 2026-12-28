
// The shop preview and street ride use the same mesh, paint and moving parts.
function installRideShops(data,contours,inkCenter){
 const rides=Object.fromEntries(RIDES.map(v=>[v.kind,v]))
 const palette=['#56bcb1','#99bcdc','#ffbf24','#364c50','#e65a50']
 const schemes={
  bike:[['Frame',['BMX','Road','Pennant','Florist']],['Paint',['Mint','Sky','Gold','Ink','Coral'],palette]],
  scooter:[['Paint',['Pine','Mint','Sky','Gold','Coral'],[undefined,palette[0],palette[1],palette[2],palette[4]]],['Grips',['Leather','Cream','Ink','Red'],[undefined,'#fff2ce','#29282b','#e65a50']]],
  skate:[['Deck',['Crown','Blue wave','Pink web']],['Wheels',['Orange','Cream','Mint','Gold'],[undefined,'#fff2ce',palette[0],palette[2]]]]
 }
 const saved=MH.load('rideStyles',{}),choices={}
 function make(kind,[a,b]){
  const rows=schemes[kind],color=rows[1][2][b]
  const opt=kind==='bike'?{bikeStyle:a,ridePedals:true,paint:color}:kind==='skate'?{print:a,wheel:color}:{paint:rows[0][2][a],grip:color}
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
   contours.delete(o.material)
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
 for(const kind of Object.keys(rides)){
  const value=choices[kind]=schemes[kind].map((row,i)=>row[1][saved?.[kind]?.[i]]?Number(saved[kind][i]):0)
  equip(kind,make(kind,value))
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
 @media(max-height:490px) and (min-width:540px){
 #rideShop{width:min(660px,90vw)}
 #rideShop .work{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:center}
 #rideShop canvas{height:38vh}
 }
 </style><header></header><div class="work"><canvas width="640" height="420"></canvas><section></section></div><footer><button>Cancel</button><button class="save">Done</button></footer>`
 document.body.append(dialog)
 const header=dialog.querySelector('header'),section=dialog.querySelector('section'),canvas=dialog.querySelector('canvas')
 const preview=new THREE.Scene(),camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,10)
 const pixels=new Uint8Array(canvas.width*canvas.height*4)
 const target=new THREE.WebGLRenderTarget(canvas.width,canvas.height)
 preview.background=new THREE.Color('#fff6df')
 let kind,draft,model
 function display(){
  if(model)dispose(model)
  model=make(kind,draft[kind]);preview.add(model)
  const box=new THREE.Box3().setFromObject(model),center=box.getCenter(new THREE.Vector3())
  const span=Math.max(box.max.x-box.min.x,(box.max.y-box.min.y)*1.55)*.56
  camera.left=-span;camera.right=span;camera.top=span*420/640;camera.bottom=-camera.top
  camera.position.copy(center).add(new THREE.Vector3(.49,kind==='skate'?2.7:.55,2.9))
  camera.lookAt(center);camera.updateProjectionMatrix()
  const prior=renderer.getRenderTarget(),origin=inkCenter.value.clone()
  try{
   inkCenter.value.set(0,0);renderer.setRenderTarget(target);renderer.render(preview,camera)
   renderer.readRenderTargetPixels(target,0,0,canvas.width,canvas.height,pixels)
  }finally{renderer.setRenderTarget(prior);inkCenter.value.copy(origin)}
  canvas.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer),canvas.width,canvas.height),0,0)
 }
 function select(next){
  kind=next
  for(const b of header.children)b.setAttribute('aria-pressed',b.dataset.kind===kind)
  section.replaceChildren()
  schemes[kind].forEach(([name,labels],i)=>{
   const row=document.createElement('div')
   row.className='choice'
   row.innerHTML='<button aria-label="Previous '+name+'">‹</button><span aria-live="polite"></span><button aria-label="Next '+name+'">›</button>'
   const update=()=>row.children[1].textContent=name+' · '+labels[draft[kind][i]]
   for(const dir of [-1,1])row.children[1+dir].onclick=()=>{
    draft[kind][i]=(draft[kind][i]+labels.length+dir)%labels.length
    update();display()
   }
   update();section.append(row)
  })
  display()
 }
 function open(d){
  if(globalThis.rideShopCue()!==d)return
  globalThis.rideShopOpen=true
  shoeStick.digital.clear();shoeStick.release()
  inp.F=inp.B=inp.L=inp.R=inp.J=false;jumpSources.clear()
  bubbleEl.style.display='none'
  draft={};header.replaceChildren()
  for(const key of d.kinds){
   draft[key]=choices[key].slice()
   const b=document.createElement('button')
   b.textContent={skate:'Skateboard',bike:'Bike',scooter:'Scooter'}[key]
   b.dataset.kind=key;b.onclick=()=>select(key);header.append(b)
  }
  dialog.setAttribute('aria-label',d.kinds.length===1?'Skate Shop':'Bike Repair')
  dialog.showModal()
  select(d.kinds.includes(WARDROBE.ride?.kind)?WARDROBE.ride.kind:d.kinds[0])
 }
 dialog.querySelector('footer button').onclick=()=>dialog.close()
 dialog.querySelector('.save').onclick=()=>{
  for(const [key,value] of Object.entries(draft)){
   if(value.every((x,i)=>x===choices[key][i]))continue
   choices[key]=value;equip(key,make(key,value))
  }
  MH.save('rideStyles',choices);dialog.close()
 }
 dialog.onclose=()=>{
  if(model)dispose(model)
  model=null;target.dispose();globalThis.rideShopOpen=false
 }
 for(const e of ['keydown','keyup','pointerdown','pointerup','click'])dialog.addEventListener(e,event=>event.stopPropagation())
 const doors=lots.concat(EDGE_LOTS).filter(l=>['cycleFix','skateShop'].includes(l.fc?.shop)).map(l=>{
  const {nx,nz}=l,across=(nz?l.w:l.d)*84/242,depth=(nz?l.d:l.w)/2
  const x=l.x+nx*depth+nz*across,z=l.z+nz*depth-nx*across
  const obj=new THREE.Object3D()
  obj.position.set(x+nx*.08,surfaceY(x,z),z+nz*.08);scene.add(obj)
  const d={lot:l,kinds:l.fc.shop==='cycleFix'?['bike','scooter']:['skate'],x,z,obj,off:1.45,key:'rideShop',onSelect:()=>open(d)}
  return d
 })
 globalThis.rideShopCue=()=>{
  if(!P.grounded||INTERIOR.on||INTERIOR.busy||window.labEditing||globalThis.INTRO?.hold||mapBox.classList.contains('big')||document.querySelector('dialog[open]'))return
  return doors.find(d=>!d.lot.editHidden&&MH.near(d.x,d.z,2.6)&&(P.x-d.x)*d.lot.nx+(P.z-d.z)*d.lot.nz>0)
 }
}
