// Small loose finds, separate from the permanent pond outcrops. The same
// solid is used on the shore and in flight. Only nearby shores draw.
const shoreFinds=(()=>{
 const T=THREE,cache=new Map(),banks=new Map(),key='shore.finds.v1'
 const material=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 let taken
 function model(kind){
  if(!cache.has(kind)){
   const position=[],color=[],c=new T.Color()
   function tri(a,b,d,tone){
    position.push(...a,...b,...d)
    c.setHex(tone)
    for(let i=0;i<3;i++)color.push(c.r,c.g,c.b)
   }
   function quad(a,b,d,e,tone){tri(a,b,d,tone);tri(a,d,e,tone)}
   if(kind==='shell'){
    // Fluted scallop with a curved lip, a pinched hinge and a solid back.
    const hinge=[0,0,-.104],belly=[0,-.038,.017]
    function rim(i,inner){
     const a=(i-9)*.128,r=(inner?.116:.205)*(i%2?1:.952)
     return [r*Math.sin(a)*.83,(inner?.032:.004)+(i%2?.009:0),r*Math.cos(a)-.092]
    }
    for(let i=0;i<18;i++){
     const a=rim(i,true),b=rim(i+1,true),d=rim(i,false),e=rim(i+1,false)
     tri(hinge,a,b,i%2?0xeb906b:0xffc78e)
     quad(a,b,e,d,i%2?0xf5b087:0xffefcb)
     tri(belly,d,e,0xce7659)
     if(i===0||i===17){
      const p=i?b:a,q=i?e:d
      tri(belly,hinge,p,0xca7759);tri(belly,p,q,0xe79370)
     }
    }
   }else{
    const big=kind==='rock',w=big?.171:.115,h=big?.092:.044
    const rim=(i,r,y)=>{
     const a=i*Math.PI/4,f=w*r*(1+.083*Math.sin(3*a+.4))
     return [Math.cos(a)*f,y*h,.77*Math.sin(a)*f]
    }
    for(let i=0;i<8;i++){
     const a=rim(i,.68,.73),b=rim(i+1,.68,.73)
     const d=rim(i,1,-.18),e=rim(i+1,1,-.18)
     tri([-.03,h,.01],a,b,i===2?0xe3dab9:big?0xb1ab93:0x8ea7a4)
     quad(a,b,e,d,i%3?big?0x898a79:0x607e80:big?0x77796c:0x526c70)
     tri([0,-h,0],d,e,big?0x575c53:0x415658)
    }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(position,3))
   g.setAttribute('color',new T.Float32BufferAttribute(color,3))
   cache.set(kind,g)
  }
  const mesh=new T.Mesh(cache.get(kind),material)
  mesh.name='Shore '+kind
  return mesh
 }
 function load(){
  if(!taken){
   const saved=MH.load(key,[])
   taken=new Set(Array.isArray(saved)?saved:[])
  }
 }
 const kinds=['pebble','rock','shell'],pattern=['pebble','shell','rock','pebble','shell']
 function kindAt(pond,id){
  return pond?kinds[id%3]:pattern[(id<10?id:id-9)%5]
 }
 function count(kind){
  load()
  let n=0
  for(const slot of taken){
   if(typeof slot!=='string'||!/^([pb])\d+$/.test(slot))continue
   const pond=slot[0]==='p',id=Number(slot.slice(1))
   if(id<(pond?10:24)&&kindAt(pond,id)===kind)n++
  }
  return n
 }
 function create(pond){
  load()
  const slots=[],finds=[],batches=new Map()
  function add(id,x,z){
   const kind=kindAt(pond,id)
   const slot=(pond?'p':'b')+id
   if(blocked(x,z,.4)||inWater(x,z))return
   const y=(pond?H(x,z)+.09:surfaceY(x,z))+(kind==='rock'?.05:.028)
   slots.push({kind,id:slot,x,y,z,yaw:id*2.4})
  }
  if(pond){
   const angles=[Math.PI,2.84,3.43,2.65,3.58,1.78,4.49,5.65,6.21,.94]
   angles.forEach((a,i)=>{
    const r=dogPond.radius(a)*(1.09+.025*(i%3))
    add(i,dogPond.x+8*r*Math.cos(a),dogPond.z+5.8*r*Math.sin(a))
   })
  }else{
   for(let i=0;i<10;i++){
    const x=capeX+i*4.4
    add(i,x,beachW(x)-1-.35*(i%3))
   }
   for(let i=1;i<=14;i++){
    const a=i*Math.PI/14,r=1-(1+.4*(i%3))/capeR
    add(9+i,capeX-(capeX-BEACH_XMIN)*r*Math.sin(a),capeZ+capeR*r*Math.cos(a))
   }
  }
  const matrix=new T.Matrix4()
  function spawn(slot){
   const f={...slot}
   let batch=batches.get(f.kind)
   if(!batch){
    batch=new T.InstancedMesh(model(f.kind).geometry,material,slots.length)
    batch.name='Loose '+f.kind+'s'
    batch.frustumCulled=false;batch.count=0
    batch.visible=false;scene.add(batch);batches.set(f.kind,batch)
   }
   f.index=batch.count++
   batch.setMatrixAt(f.index,matrix.makeRotationY(f.yaw).setPosition(f.x,f.y,f.z))
   batch.instanceMatrix.needsUpdate=true
   finds.push(f)
  }
  for(const slot of slots)if(!taken.has(slot.id))spawn(slot)
  const bank={finds,batches,slots,spawn}
  banks.set(pond,bank)
  return bank
 }
 function update(){
  const pond=Math.abs(P.x-dogPond.x)<39&&Math.abs(P.z-dogPond.z)<36
  const nearby=!INTERIOR.on&&(pond||(P.x>BEACH_XMIN-30&&P.x<BEACH_X1+30&&P.z>BEACH_Z0-30&&P.z<capeZ+capeR+30))
  const bank=nearby&&(banks.get(pond)||create(pond))
  for(const area of banks.values())for(const batch of area.batches.values())batch.visible=area===bank&&batch.count>0
  if(!bank)return null
  let best=1.4**2,item=null
  for(const f of bank.finds){
   const d=(P.x-f.x)**2+(P.z-f.z)**2
   if(d<best){item=f;best=d}
  }
  return item
 }
 function collect(item){
  if(!item)return false
  const bank=banks.get(item.id[0]==='p')
  if(!bank||!bank.finds.includes(item))return false
  const batch=bank.batches.get(item.kind)
  const last=--batch.count
  if(item.index!==last){
   const matrix=new T.Matrix4()
   batch.getMatrixAt(last,matrix)
   batch.setMatrixAt(item.index,matrix);batch.instanceMatrix.needsUpdate=true
   bank.finds.find(f=>f.kind===item.kind&&f.index===last).index=item.index
  }
  bank.finds.splice(bank.finds.indexOf(item),1)
  taken.add(item.id);MH.save(key,[...taken])
  return true
 }
 // A thrown stone returns to a previously emptied spot. Choose the
 // closest matching vacancy even when it came from a different shore.
 function returnStone(kind){
  if(kind!=='rock'&&kind!=='pebble')return false
  let nearest=null,distance=Infinity,home
  for(const pond of [true,false]){
   const bank=banks.get(pond)||create(pond)
   for(const f of bank.slots){
    if(f.kind!==kind||!taken.has(f.id))continue
    const d=(P.x-f.x)**2+(P.z-f.z)**2
    if(d<distance){distance=d;nearest=f;home=bank}
   }
  }
  if(!nearest)return false
  taken.delete(nearest.id);MH.save(key,[...taken])
  home.spawn(nearest)
  return true
 }
 return {update,collect,model,returnStone,count}
})()
