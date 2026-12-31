// Run from the workspace with node Mac/check-shared-parts.cjs
const fs=require('node:fs'),assert=require('node:assert/strict')
const T=require(process.cwd()+'/Mac/Game/three.min.js')
const read=s=>fs.readFileSync(s,'utf-8')
const core=read('Mac/Demos/actor-core.js')
const lib=core.slice(0,core.indexOf('// Draw the real geometry'))+ 'const toon={};\n'+core.slice(core.indexOf('function pigment('),core.indexOf('function shadow('))
const limbs=read('Mac/Demos/town-limbs.js')
const shoe=limbs.slice(0,limbs.indexOf('function makeTownLegs('))
const makeCastSlipOn=new Function('THREE',lib+shoe+';return makeCastSlipOn')(T)
function same(a,b){
 assert.equal(a.children.length,b.children.length)
 for(let i=0;i<a.children.length;i++){
  const A=a.children[i].geometry,B=b.children[i].geometry
  assert.deepEqual(A.index.array,B.index.array)
  for(const name of Object.keys(A.attributes))assert.deepEqual(A.attributes[name].array,B.attributes[name].array)
 }
}
for(const side of [-1,1]){
 const root=new T.Group(),base=makeCastSlipOn(root,side,{color:'#302521',trim:'#fff8e9',toe:1}).shoe
 const s=makeCastSlipOn(root,side)
 for(const style of [undefined,null,{}, {trim:'garbage',color:'#fgffaa',toe:NaN},{color:'#302521',trim:'#FFF8E9',toe:1}])same(base,makeCastSlipOn(root,side,style).shoe)
 const k=makeCastSlipOn(root,side,{toe:1.1,color:'#346237',trim:'#234567'})
 assert.deepEqual([...k.sole.geometry.attributes.pigment.array.slice(0,4)],[0x34,0x62,0x37,24+(side<0?187:188)])
 assert.deepEqual([...k.shoe.children[1].geometry.attributes.pigment.array.slice(0,3)],[0x23,0x45,0x67])
 const a=s.sole.geometry.attributes.position,b=k.sole.geometry.attributes.position
 let changed=0
 for(let i=0;i<a.count;i++){
   assert.equal(a.getY(i),b.getY(i));assert.equal(a.getZ(i),b.getZ(i))
   if(a.getZ(i)<=0)assert.equal(a.getX(i),b.getX(i))
   if(a.getX(i)!==b.getX(i)){assert(Math.abs(b.getX(i))>Math.abs(a.getX(i)));changed++}
 }
 assert(changed>0)
 same(makeCastSlipOn(root,side,{toe:1.1}).shoe,makeCastSlipOn(root,side,{toe:2}).shoe)
 same(makeCastSlipOn(root,side,{toe:.9}).shoe,makeCastSlipOn(root,side,{toe:.1}).shoe)
 k.ankle.y=0;k.shoe.position.x=5;k.shoe.scale.x=2;k.sole.geometry.attributes.position.setY(0,-1)
 assert.deepEqual(s.ankle.toArray(),[0,20,-14]);assert.equal(s.shoe.position.x,0);assert.equal(s.shoe.scale.x,1);same(base,s.shoe)
 console.log(side, 'Default and fallback buffers, contact, pigment, bounds and independent instances pass, changed vertices', changed, '/', a.count)
}

// Exercise the production shoe branch with a disposable relief and a
// transparent, unused vertex below the floor. Both sides are independent.
const build=new Function('THREE','castRoles',lib+limbs+';return makeTownLegs')
const saved={slipOn:{color:'#98442c',trim:'#ffe6a4',toe:1.08},fit:{pizza:1.12}}
for(const role of ['pizza','surveyor','buyer']){
 for(const variant of ['stock','custom','swap']){
  const make=build(T,{test:role})
  const root=new T.Group(),body=new T.Group(),parts=new Map(),front=[]
  for(const side of [-1,1]){
   const suffix=side<0?'left':'right'
   const l={id:'shoe_'+suffix,k:suffix,x:24*side,y:381,scale:1,w:62,h:26}
   front.push({...l})
   if(side>0&&variant==='swap')l.k='replacement'
   parts.set(l.id,{l,origin:new T.Vector3(l.x,16,0),image:true})
   parts.set('leg_'+suffix,{l:{w:14},origin:new T.Vector3(l.x,95,0)})
  }
  let fits=0
  const fit=()=>{
   fits++
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([22,0,0,24,12,5,26,2,-2,0,-99,0],3))
   g.setIndex([0,1,2])
   const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:{closed:{value:false}}}))
   return {mesh,radius:6}
  }
  const bundle={parts3D:saved,original:{front},custom:variant==='custom'?{right:{}}:{}}
  make(root,body,parts,'test',bundle,fit)
  const left=root.getObjectByName('test left shoe'),right=root.getObjectByName('test right shoe')
  assert.equal(fits,variant==='stock'?0:1)
  assert.equal(left.scale.x,role==='pizza'?1.12:1)
  assert.equal(right.scale.x,variant==='stock'?left.scale.x:1)
  assert.equal(!!right.getObjectByName('Sole'),variant==='stock')
  assert.deepEqual([...left.getObjectByName('Sole').geometry.attributes.pigment.array.slice(0,3)],[152,68,44])
  if(fits){
   const fitted=right.children[0]
   assert(fitted.material.uniforms.closed.value)
   assert.equal(fitted.geometry.attributes.position.getY(0),0)
  }
 }
}
console.log('Three wearers passed shared style, individual fit, imported art, swapped stock and contact checks.')
