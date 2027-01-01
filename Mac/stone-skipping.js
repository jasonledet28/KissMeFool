// Pocket counts are derived from the vacant shoreline slots. Moving a stone
// back to shore and spending it are the same save, even during a skip.
const stoneSkipping=(()=>{
 const T=THREE,labels={rock:'Rock',pebble:'Pebble',shell:'Shell'}
 const id=k=>'shore-'+k
 let near,flight,selected='pebble',lastPick
 function icon(g,k){
  g.save();g.translate(32,32);g.strokeStyle='#422f26';g.lineWidth=3
  if(k==='shell'){
   g.rotate(.33);g.fillStyle='#ffc595'
   g.beginPath();g.moveTo(-7,20);g.lineTo(-23,-4)
   for(let i=0;i<5;i++){
    const x=-23+9.2*i
    g.quadraticCurveTo(x+3,-27+Math.abs(i-2)*5,x+9.2,-17+Math.abs(i-1.5)*8)
   }
   g.lineTo(7,20);g.closePath();g.fill();g.stroke()
   g.strokeStyle='#b66747';g.lineWidth=2
   for(const x of [-15,-6,5,14]){g.beginPath();g.moveTo(x*.24,14);g.lineTo(x,-12+Math.abs(x)*.35);g.stroke()}
  }else{
   const rock=k==='rock'
   g.fillStyle=rock?'#a78c74':'#8d9eaa'
   g.beginPath()
   if(rock){g.moveTo(-23,8);g.lineTo(-15,-13);g.lineTo(6,-19);g.lineTo(22,-6);g.lineTo(20,12);g.lineTo(-6,17);g.closePath()}
   else g.ellipse(0,1,22,13,-.27,0,Math.PI*2)
   g.fill();g.stroke();g.strokeStyle='#f7e9cf';g.beginPath();g.moveTo(-11,-4);g.lineTo(-2,-8);g.stroke()
  }
  g.restore()
 }
 function region(){
  if(INTERIOR.on||INTERIOR.busy||!P.grounded||globalThis.WARDROBE?.ride||globalThis.compactRide?.active||
    window.labEditing||talk!==null||!['play','near'].includes(state)||globalThis.INTRO?.hold||
    globalThis.INTRO?.inConversation?.()||mapBox.classList.contains('big'))return
  if(dogPond.wet(P.x,P.z,1.52))return 'pond'
  if(inBeach(P.x,P.z)&&sandDepth(P.x,P.z)<3.5)return 'beach'
 }
 function stone(){
  if(inv[id(selected)])return selected
  return inv[id('pebble')]?'pebble':inv[id('rock')]?'rock':null
 }
 function wet(area,x,z){
  return area==='pond'?dogPond.wet(x,z,1,0):inWater(x,z)&&!onPier(x,z)
 }
 function route(area,kind,target){
  const pond=area==='pond'
  let dx=target?target.x-P.x:pond?dogPond.x-P.x:P.x<capeX?(P.x-capeX)*capeR/(capeX-BEACH_XMIN):0
  let dz=target?target.z-P.z:pond?dogPond.z-P.z:P.x<capeX?P.z-capeZ:1
  const len=Math.hypot(dx,dz)
  if(len<.05)return
  dx/=len;dz/=len
  let distance=.94
  while(distance<6&&!wet(area,P.x+dx*distance,P.z+dz*distance))distance+=.14
  if(distance>=6)return
  distance+=.28
  const points=[{x:P.x,y:P.y+.51,z:P.z,time:0}]
  for(let i=0;i<(kind==='pebble'?5:3);i++){
   const x=P.x+dx*distance,z=P.z+dz*distance
   if(!wet(area,x,z))break
   const y=pond?dogPond.level+.107:waterY(x)+.037
   points.push({x,y,z,time:i?.36*Math.pow(.76,i-1):.32+distance*.058})
   distance+=(kind==='pebble'?1.65:1.29)*Math.pow(.69,i)
  }
  if(points.length>=3)return points
 }
 function launch(area,k,target){
  if(flight||!area||!k||!inv[id(k)])return false
  const points=route(area,k,target)
  if(!points||!shoreFinds.returnStone(k))return false
  invTake(id(k));selected=k
  const mesh=shoreFinds.model(k)
  mesh.name='Skipping '+k;mesh.scale.setScalar(.82)
  mesh.position.set(P.x,P.y+.51,P.z);scene.add(mesh)
  flight={mesh,points,i:1,age:0}
  return true
 }
 function advance(dt){
  if(!flight)return
  const f=flight,{mesh,points,i}=f,a=points[i-1],b=points[i]
  f.age+=dt
  const t=Math.min(1,f.age/b.time)
  mesh.position.set(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t+4.9*b.time*b.time*t*(1-t),a.z+(b.z-a.z)*t)
  mesh.rotation.y+=dt*19;mesh.rotation.x=.14*Math.sin(f.age*14)
  if(t===1){
   if(!INTERIOR.on)WEATHER.splash(b.x,b.z,b.y,i===1||i===points.length-1)
   f.age-=b.time;f.i++
   if(f.i===points.length){scene.remove(mesh);flight=null}
  }
 }
 function use(k){
  const area=region()
  if(k==='shell'||!area||flight||!route(area,k)){
   showAppHint(invBigEl,k==='shell'?'A fluted shell from the shore.':'Stand at the edge of Dog Pond or the beach to skip this stone.',3200)
   return
  }
  toggleInv();launch(area,k)
 }
 for(const k of Object.keys(labels)){
  MH.addItem({id:id(k),name:labels[k],desc:k==='shell'?'A fluted shell from the shore.':'Skip it at Dog Pond or the beach.',draw:g=>icon(g,k),use:()=>use(k)})
  inv[id(k)]=shoreFinds.count(k)
 }
 renderInv()
 const button=document.createElement('button')
 button.id='shoreAction';button.hidden=true;button.type='button'
 button.style.cssText='position:fixed;bottom:calc(var(--ui-bottom) + var(--jump-gap,0px) + var(--jump-size,68px) * 1.56 + 8px);right:var(--ui-side);min-height:44px;padding:8px 16px;border:2px solid #362821;border-radius:24px;background:#fff6e4;color:#362821;font:800 16px Nunito,system-ui;white-space:nowrap;z-index:14;touch-action:manipulation'
 document.body.appendChild(button)
 function take(item){
  if(!shoreFinds.collect(item))return
  invAdd(id(item.kind));lastPick=item;near=null
  if(item.kind!=='shell')selected=item.kind
  MH.toast(labels[item.kind]+' · In your pocket')
  globalThis.gameSound?.ui('pocket')
 }
 function show(){
  const area=region(),k=stone()
  const label=!area||flight||invBigEl.open||tasksPanel.style.display==='block'||document.querySelector('dialog[open]')?
   '':near?'Pick up '+near.kind:k?'Skip '+k:''
  if(button.hidden!==!label)button.hidden=!label
  if(label&&label!==button.textContent)button.textContent=label
 }
 button.onclick=()=>{
  const area=region()
  if(!area||flight)return
  if(near)take(near)
  else if(!launch(area,stone()))MH.toast('Move closer to the water.')
  show()
 }
 MH.onTap(ray=>{
  const area=region()
  if(!area||flight)return false
  if(near&&ray.ray.distanceToPoint(near)<.24){take(near);show();return true}
  const k=stone()
  if(!k)return false
  const {origin:o,direction:d}=ray.ray,pond=area==='pond'
  const slope=pond?0:.05
  const distance=((pond?dogPond.level+.09:waterY(o.x))-o.y)/(d.y+slope*d.x)
  if(!(distance>0&&distance<36))return false
  const x=o.x+d.x*distance,z=o.z+d.z*distance
  if(!wet(area,x,z))return false
  return launch(area,k,{x,z})
 })
 MH.onStep(dt=>{
  advance(dt)
  near=shoreFinds.update()
  if(lastPick&&Math.hypot(lastPick.x-P.x,lastPick.z-P.z)>1.5)lastPick=null
  if(lastPick?.id===near?.id)near=null
  show()
 })
 return {route,launch,get flight(){return flight}}
})()
