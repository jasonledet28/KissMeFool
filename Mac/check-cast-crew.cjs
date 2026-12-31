// Exercise the in-game actor pass. The practice ball may never claim the court ball.
const T=require('./Game/three.min.js'),assert=require('node:assert/strict'),vm=require('node:vm')
const src=require('node:fs').readFileSync((process.argv[2]||'Scribble Animator.app/Contents/Resources')+'/runtime.js','utf8')
const scene=new T.Scene(),cam=new T.PerspectiveCamera(),ball=new T.Group()
const w={THREE:T,scene,cam,labBasketball:ball,INTERIOR:{on:false},INTRO:{},people:[],sidewalkPeople:[],CEMETERY_MICE:[]}
w.window=w
const code=src.slice(src.lastIndexOf('window.makeOpeningCast='))
 .replace('return rendererPass','return {...rendererPass,world,syncBasket3,syncRope3,syncFlock3}')
const cast=vm.runInNewContext(code+'\nwindow.makeOpeningCast()',w)
assert.equal(cast.roles['Basketball Mouse · Ink'],'ballmouse')
const srcBall=new T.Mesh(new T.SphereGeometry(.13),new T.MeshBasicMaterial({color:0xff6611}))
ball.add(srcBall);ball.userData.radius=.13;scene.add(ball);ball.position.set(4,1,-7)
const holder=new T.Group(),sprite=new T.Sprite()
holder.add(sprite);scene.add(holder);cast.placed3.push(sprite)
sprite.layers.mask=5
const u=sprite.userData
Object.assign(u,{neighborRole:'ballmouse',dribble:true,actorHeight:.79*480/224/1.35})
let time=0,frames=0
for(const act of ['Rest','Idle','Wave','Walk','Run','Hop','Talk','Rest']){
 u.act=act
 for(let n=0;n<120;n++){
  time+=1/60;u.phase=n%60/60;u.hx=Math.sin(n*Math.PI/60);u.hz=Math.cos(n*Math.PI/60)
  assert(cast.syncBasket3(time,true))
  assert.equal(sprite.layers.mask,0)
  const copy=cast.world.getObjectByName('Practice ball')
  assert.equal(!!copy?.visible,act==='Idle')
  if(copy){
   assert.notEqual(copy.children[0].geometry,srcBall.geometry)
   assert(copy.position.y>=17)
   copy.parent.updateMatrixWorld(true)
   copy.parent.traverseVisible(m=>assert(m.matrixWorld.elements.every(Number.isFinite)))
  }
  cast.syncBasket3(time,false)
  assert.equal(sprite.layers.mask,5)
  frames++
 }
}
assert(!srcBall.geometry.getAttribute('pigment'))
assert.equal(srcBall.parent,ball)
assert.deepEqual(ball.position.toArray(),[4,1,-7])
console.log('Basketball Mouse:',frames,'frames, all actions, ball ownership, restoration and turns passed.')
const rows=require('./volume-order.json')
assert.equal(Object.keys(cast.roles).length,rows.length)
let checked=0
for(const [id,name,key] of rows){
 assert.equal(cast.roles[key],id)
 const bird=/^b\d+$/.test(id)||id==='capbird'
 if(!bird&&id!=='ballmouse'&&!/^r(?:3[3-9]|[45]\d|6[0-2])$/.test(id))continue
 const update=bird?cast.syncFlock3:cast.syncBasket3
 for(const act of ['Rest','Idle','Walk','Run','Talk','Wave','Hop',...(bird||id==='r62'?['Float']:[])]){
  for(let n=0;n<8;n++){
   Object.assign(u,{neighborRole:id,act,phase:n/8,hx:Math.sin(n*Math.PI/4),hz:Math.cos(n*Math.PI/4)})
   time+=1/24
   assert(update(time,true),name+' '+act)
   assert.equal(sprite.layers.mask,0)
   update(time,false)
   assert.equal(sprite.layers.mask,5)
   checked++
  }
 }
}
console.log('All mouse and bird layers restored across',checked,'action and angle samples.')
