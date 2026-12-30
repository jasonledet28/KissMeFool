// Run from the project root. Exercise the Parts motion function shared by
// Animate against stock and pose-edited Alien layers. No project file I/O.
const assert=require('node:assert/strict')
const read=f=>require('node:fs').readFileSync(f,'utf8')
const first=s=>s.split('<script>')[1].split('</script>')[0]
const parts=read('Character Parts.html'),lab=read('Animation-Lab.html')
const matrix=parts.slice(parts.indexOf('function matrixList('),parts.indexOf('function render('))

// Minimal affine DOMMatrix for Node, in canvas coordinates.
class Matrix{
 constructor(a=1,b=0,c=0,d=1,e=0,f=0){Object.assign(this,{a,b,c,d,e,f})}
 multiply(m){
  const {a,b,c,d,e,f}=this
  return new Matrix(a*m.a+c*m.b,b*m.a+d*m.b,a*m.c+c*m.d,b*m.c+d*m.d,a*m.e+c*m.f+e,b*m.e+d*m.f+f)
 }
 translate(x,y){return this.multiply(new Matrix(1,0,0,1,x,y))}
 translateSelf(x,y){return Object.assign(this,this.translate(x,y))}
 rotate(deg){const r=deg*Math.PI/180,s=Math.sin(r),c=Math.cos(r);return this.multiply(new Matrix(c,s,-s,c))}
 scale(x,y=x){return this.multiply(new Matrix(x,0,0,y))}
 inverse(){
  const {a,b,c,d,e,f}=this,k=a*d-b*c
  return new Matrix(d/k,-b/k,-c/k,a/k).translate(-e,-f)
 }
}

const part='Alien · Ink'
const {views,viewKeys,poseLayers,fitSaucerViews,frame,flightDrawing,frameDrawing,stock}=Function('DOMMatrix','part',[
 first(lab),first(parts),read('Mac/ink-library.js'),matrix,
 'const motionField={value:"Idle"},$=id=>{if(id!=="motion")throw Error(id);return motionField}',
 'return {views:templates[part],viewKeys,poseLayers,fitSaucerViews,flightDrawing,frameDrawing,stock,frame(act,time,dir,ls){motionField.value=act;return matrixList(time,{dir,part},ls)}}'
].join('\n'))(Matrix,part)
const close=(a,b,label)=>assert(Math.abs(a-b)<1e-6,label+' ('+a+' vs '+b+')')
const keys=['a','b','c','d','e','f']
const angle=m=>Math.atan2(m.b,m.a)
const saved=structuredClone(views)
assert.equal(viewKeys.length,8)
const steps=24
let samples=0
for(const edited of [false,true])for(const act of ['Idle','Walk','Run']){
 const lean=[]
 for(const [dir,key] of viewKeys.entries()){
  const label=[edited?'edited':'stock',act,key].join(' ')
  const source=structuredClone(views[key])
  if(edited){
   // A saved, asymmetric hand offset must survive even when the two hands
   // coincide in profile. Include ancestor and per-pose edits.
   const hand=source.find(l=>l.id==='hand_left')
   hand.poses={...hand.poses,[act]:{...hand.poses?.[act],x:hand.x+3.25,y:hand.y-2,r:8,scaleX:1.15}}
   const root=source.find(l=>l.id==='saucer')
   root.x+=5
   root.r=-4
  }
  const ls=poseLayers(source,act),before=structuredClone(ls)
  const root=ls.find(l=>l.id==='saucer'),hands=ls.filter(l=>l.kind==='hand')
  assert(root,label+' missing saucer')
  assert.equal(hands.length,2,label+' missing hands')
  const setup=frame(act,null,dir,ls),start=frame(act,0,dir,ls)
  const relative=(map,l)=>map.get(root).inverse().multiply(map.get(l)).translate(l.x,l.y)
  if(edited){
   const hand=hands.find(l=>l.id==='hand_left')
   const p=relative(setup,hand)
   close(p.e,hand.x,label+' lost the saved hand x')
   close(p.f,hand.y,label+' lost the saved hand y')
   close(angle(setup.get(root)),-4*Math.PI/180,label+' lost the saved saucer rotation')
  }
  const height=[]
  lean[dir]=0
  for(let i=0;i<=steps;i++){
   const m=frame(act,i/steps,dir,ls)
   samples++
   for(const layer of m.sequence.filter(l=>['head','saucer'].includes(l.id)||l.kind==='shoulder')){
    const item=stock[layer.k],box=frameDrawing(layer,item,i/steps)
    const drawn=flightDrawing(m,layer,item,box,(t,d,w,fill)=>{
     assert(keys.every(k=>Number.isFinite(t[k]))&&!/NaN|undefined/.test(d),label+' invalid flight artwork')
     if(fill==='#dfd9c8')close(t.f,setup.get(root).translate(root.x,root.y+96).f,label+' floating shadow')
    })
    // The projected sleeve follows its own arm in both diagonals of each turn.
    // Front and Back retain their original full-width shoulder drawings.
    assert.equal(drawn,layer.kind!=='shoulder'||dir%4!==0,label+' '+layer.id)
    if(layer.kind==='shoulder'&&dir%2){
     const cuff=m.profileCuffs?.get(layer)
     assert.equal(cuff?.arm.id,layer.parent,label+' detached cuff')
     assert.equal(cuff.fore.parent,cuff.arm.id,label+' wrong elbow')
    }
    assert(!flightDrawing(m,layer,{...item},box),label+' bypassed custom master')
   }
   const order=m.sequence
   assert(order.filter(l=>l.kind==='leg'||l.kind==='foot').every(l=>order.indexOf(l)<order.indexOf(root)),label+' legs in front')
   const grips=order.filter(l=>l.kind==='hand')
   assert.equal(grips.length,[2,6].includes(dir)?1:2,label+' grip count')
   if(dir===2||dir===6)assert.equal(grips[0].id,dir===2?'hand_left':'hand_right')
   for(const l of ls){
    const t=m.get(l)
    assert(t&&keys.every(k=>Number.isFinite(t[k])),label+' invalid '+l.id)
    if(i===steps)for(const k of keys)close(t[k],start.get(l)[k],label+' loop '+l.id+' '+k)
   }
   for(const hand of hands){
    const p=relative(m,hand),ref=relative(setup,hand)
    for(const k of ['e','f'])close(p[k],ref[k],label+' drifting '+hand.id+' '+k)
   }
   height.push(m.get(root).translate(root.x,root.y).f)
   if(i<steps)lean[dir]+=(angle(m.get(root))-angle(setup.get(root)))/steps
  }
  assert(Math.max(...height)-Math.min(...height)>.01,label+' saucer frozen')
  assert.deepEqual(ls,before,label+' playback modified resolved layers')
 }
 if(act!=='Idle')for(const dir of [1,2,3]){
  const label=act+' '+viewKeys[dir]+' / '+viewKeys[8-dir]
  assert(Math.abs(lean[dir])>1e-5,label+' missing travel lean')
  close(lean[dir],-lean[8-dir],label+' travel lean not mirrored')
 }
}
assert.deepEqual(views,saved,'UFO playback changed the source character')
console.log('Alien Idle, Walk and Run passed in all eight views. '+samples+' stock and edited samples checked for hand contact, hover, loop closure and mirrored travel.')

// Test a fully fitted Walk like the editor's saved eight-view project.
const fitted=structuredClone(views)
for(const ls of Object.values(fitted)){
 ls.find(l=>l.id==='head').poses={Walk:{x:243},Wave:{x:239}}
}
fitted.Left.find(l=>l.id==='hand_right').poses={Walk:{hide:true}}
fitSaucerViews(fitted)
const once=structuredClone(fitted)
fitSaucerViews(fitted)
assert.deepEqual(fitted,once)
for(const [dir,key] of viewKeys.entries())for(const act of ['Rest','Idle','Walk','Run','Float','Hop','Wave','Talk']){
 const ls=poseLayers(fitted[key],act)
 assert.equal(ls.find(l=>l.id==='head').x,act==='Wave'?239:243)
 if(act==='Rest')continue
 const start=frame(act,0,dir,ls)
 for(let i=1;i<=24;i++){
  const m=frame(act,i/24,dir,ls)
  const visible=m.sequence.filter(l=>!l.hide)
  if(dir===2||dir===6)assert.equal(visible.filter(l=>l.kind==='hand').length,1)
  if(i===24)for(const l of ls)for(const k of keys)close(m.get(l)[k],start.get(l)[k],key+' '+act+' '+l.id)
 }
}
console.log('Fitted view inheritance, Wave overrides, profile visibility and all flight loops passed.')

// The profile shoes already point 39 degrees down in their drawings.
// The ankle should trail the saucer without rotating a toe past vertical.
for(const [dir,key] of viewKeys.entries()){
 const run=poseLayers(fitted[key],'Run'),setup=frame('Run',null,dir,run)
 for(let i=0;i<steps;i++){
  const m=frame('Run',i/steps,dir,run)
  for(const shoe of run.filter(l=>l.kind==='foot')){
   const delta=angle(setup.get(shoe).inverse().multiply(m.get(shoe)))
   assert(Math.abs(delta)<28*Math.PI/180,key+' over-rotated '+shoe.id)
  }
 }
 for(const act of ['Idle','Float']){
  const ls=poseLayers(fitted[key],act),head=ls.find(l=>l.id==='head')
  const eyeFrame=(m,l)=>m.get(head).inverse().multiply(m.get(l)).translate(l.x,l.y)
  const open=frame(act,0,dir,ls),blink=frame(act,.69,dir,ls)
  for(const eye of ls.filter(l=>l.kind==='eyes')){
   const a=eyeFrame(open,eye),b=eyeFrame(blink,eye)
   close(a.e,b.e,key+' eye x');close(a.f,b.f,key+' eye y')
   close(Math.hypot(b.c,b.d),.09*Math.hypot(a.c,a.d),key+' blink')
  }
 }
 const wave=poseLayers(fitted[key],'Wave'),m=frame('Wave',.42,dir,wave)
 const neutral=frame('Wave',0,dir,wave)
 const wrists=m.sequence.filter(l=>l.kind==='hand'&&!l.hide)
 const waving=wrists.filter(l=>{
  const elbow=wave.find(a=>a.id===l.parent)
  const rel=f=>f.get(elbow).inverse().multiply(f.get(l))
  return Math.abs(angle(rel(m))-angle(rel(neutral)))>.05
 })
 assert.equal(waving.length,1,key+' expected one articulating wrist')
}
// Preserve the order of deliberately layered art under the hull while
// tucking only the portions of the legs that would overlap the saucer.
for(const act of ['Walk','Wave']){
 const ls=poseLayers(fitted.back,act)
 const under=ls.find(l=>l.kind==='hand')
 under.order={[act]:-1}
 const order=frame(act,.5,4,ls).sequence
 assert.equal(order[0],under,act+' lost the hand order behind the hull')
}
console.log('Checked UFO shoe angles, blink registration, waving wrists and rear layer order.')

// The far hand must stay attached to the far arm behind the torso in the
// stock rear diagonals. Promote the near hand so the wave clears the rim.
// A deliberately reordered far hand in a custom pose remains editable.
for(const dir of [3,5]){
 const key=viewKeys[dir],ls=structuredClone(views[key])
 const near=ls.find(l=>l.id===(dir===3?'hand_left':'hand_right'))
 const far=ls.find(l=>l.kind==='hand'&&l!==near)
 const check=order=>{
  const index=id=>order.findIndex(l=>l.id===id)
  assert(index(far.parent)<index(far.id)&&index(far.id)<index('body'),key+' detached far grip')
  assert(index(near.id)>index('rim'),key+' obscured near grip')
 }
 check(ls)
 for(const act of ['Idle','Run','Wave','Talk'])check(frame(act,.42,dir,ls).sequence)
 far.order={Wave:ls.length}
 assert.equal(frame('Wave',.42,dir,ls).sequence.at(-1),far,key+' lost custom hand order')
}
