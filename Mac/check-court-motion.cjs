// Inspect the shared solver used for Parts, solo, lineup and placed actors.
// Include regressions that a still Cast Review image cannot catch.
const assert=require('node:assert/strict'),read=f=>require('node:fs').readFileSync(f,'utf8')
const parts=read('Character Parts.html'),first=s=>s.split('<script>')[1].split('</script>')[0]
const matrix=parts.slice(parts.indexOf('function matrixList('),parts.indexOf('function render('))
const shim=read('Mac/check-ufo-motion.cjs')
const Matrix=Function(shim.slice(shim.indexOf('class Matrix{'),shim.indexOf('const part='))+';return Matrix')()
const api=Function('DOMMatrix',[
 first(parts),read('Mac/ink-library.js'),matrix,
 'const field={value:"Idle"},$=()=>field',
 'return {stock,templates,poseLayers,joinActions,viewKeys:rigViewKeys,drawOrder,frameDrawing,frame(c,time,ls,project){field.value=c.act;return matrixList(time,c,ls,project)}}'
].join('\n'))(Matrix)
const point=(m,l)=>m.get(l).translate(l.x,l.y)
const near=(a,b,label)=>assert(Math.abs(a-b)<1e-4,label+' '+a+' ≠ '+b)
const snapshot=ls=>ls.map(l=>l.id)
const project={custom:{}}
let frames=0
for(const name of ['Jo','Pip','Nico','Ace']){
 const part=name+' · Ink',views=api.templates[part]
 const initial=structuredClone(views)
 for(const [dir,key] of api.viewKeys.entries())for(const [act,n] of Object.entries({Idle:72,Walk:24,Run:12,Talk:36,Wave:48})){
  const config={part,dir,act},ls=api.poseLayers(views[key],act)
  const layer=id=>ls.find(l=>l.id===id)
  const frame=t=>api.frame(config,t,ls,project)
  const before=structuredClone(ls),left=layer('shoe_left'),right=layer('shoe_right')
  const label=[name,key,act].join(' '),start=frame(0)
  assert(!frame(null).court,label+' changed setup pose')
  const end=frame(1)
  for(const l of ls)for(const k of ['a','b','c','d','e','f'])near(start.get(l)[k],end.get(l)[k],label+' seam '+l.id)
  for(let i=0;i<n;i++){
   const t=i/n,m=frame(t),stack=m.sequence||api.drawOrder(ls,act)
   frames++
   assert(m.court&&m.size===ls.length,label)
   assert.deepEqual(snapshot(stack).sort(),snapshot(ls).sort(),label+' missing parts')
   if(name==='Ace'&&[3,5].includes(dir)&&['Walk','Run','Wave'].includes(act)){
    const side=dir===3?'left':'right'
    for(const joint of ['arm','forearm','hand']){
     const above=stack.indexOf(layer(joint+'_'+side))>stack.indexOf(layer('body'))
     assert.equal(above,act!=='Wave',label+' near '+joint+' on wrong side of shirt')
    }
   }
   for(const l of ls){
    const q=m.get(l)
    assert(Number.isFinite(q.e+q.f)&&Math.abs(q.a*q.d-q.b*q.c)>1e-5,label+' '+l.id)
    const item=api.stock[l.k],box=api.frameDrawing(l,item,t,false,m.court)
    assert(Number.isFinite(box.x+box.y+box.w+box.h),label+' invalid crop '+l.id)
    if(act==='Talk'&&item.talk&&l.kind!=='mouth')assert(box.speak,label+' flashing gesture '+l.id)
   }
   for(const s of ['left','right']){
    const forearm=m.court.paths.get(layer('forearm_'+s))
    if(forearm){
     const [x,y]=forearm.line.split('L').at(-1).split(' ').map(Number)
     const wrist=point(m,layer('hand_'+s))
     near(x,wrist.e,label+' wrist x');near(y,wrist.f,label+' wrist y')
    }
    const l=layer('leg_'+s),shoe=layer('shoe_'+s)
    const path=m.court.paths.get(l).line
    const [hx,hy,kx,ky,ax,ay]=path.slice(1).split(/[LQ ]/).map(Number)
    assert(Number.isFinite(hx+hy+kx+ky+ax+ay),label+' invalid knee')
    const foot=point(m,shoe)
    near(ax,foot.e,label+' ankle x');near(ay,foot.f,label+' ankle y')
    if(dir===2&&act==='Run'&&i===(s==='left'?10:4)){
     assert(kx>hx+25&&ky-hy<16,label+' missing knee drive')
     assert(point(m,left).f<left.y&&point(m,right).f<right.y,label+' missing toe-off')
    }
    if(!['Walk','Run'].includes(act)){
     near(foot.e,shoe.x,label+' sliding foot x');near(foot.f,shoe.y,label+' sliding foot y')
    }else if(!dir){
     assert(stack.indexOf(layer('forearm_'+s))>stack.indexOf(layer('body')),label+' invisible forearm')
     assert(stack.indexOf(layer('hand_'+s))>stack.indexOf(layer('body')),label+' invisible hand')
    }
   }
  }
  if(act==='Wave'){
   const h=layer(dir>4?'hand_right':'hand_left')
   const hand=point(frame(.5),h),head=point(frame(.5),layer('head'))
   assert(Math.abs(hand.e-head.e)>47,label+' palm behind head')
   for(const t of [.055,.94]){
    const a=point(frame(t-1e-7),h),b=point(frame(t+1e-7),h)
    near(a.e,b.e,label+' wrist pop x');near(a.f,b.f,label+' wrist pop y')
   }
  }
  assert.deepEqual(ls,before,label+' mutated resolved rig')
 }
 // Match both the layer and the visible motion during a profile turn.
 // In the live game the project contains the entire saved cast.
 const saved={cast:{[part]:structuredClone(views)},custom:{}}
 const pose=(dir,act)=>{
  const ls=api.poseLayers(saved.cast[part][api.viewKeys[dir]],act)
  const conf={dir,act,part,bounce:84,tilt:119}
  return {dir,act,ls,mats:api.frame(conf,act==='Rest'?null:.34,ls,saved)}
 }
 const compare=(left,right,label)=>{
  const ref=left.mats.mirrorStand
  assert(ref,label+' missing mirror')
  for(const l of ref.ls){
   const source=right.ls.find(r=>r.id===l.id)
   assert.equal(l.k,source.k,label+' art '+l.id)
   for(const k of ['a','b','c','d','e','f'])near(ref.mirror.get(l)[k],right.mats.get(source)[k],label+' motion '+l.id)
  }
 }
 let last
 for(const act of ['Rest','Idle','Walk','Run','Hop','Wave','Talk']){
  const label=name+' '+act,right=pose(2,act),left=pose(6,act)
  assert.equal(right.mats.turnArt.body?.id,'body',label+' missing profile jersey')
  compare(left,right,label)
  for(const dir of [3,4,5])assert.equal(pose(dir,act).mats.turnArt.curls?.id,'hair',label+' missing curls '+dir)
  if(last)compare(api.joinActions(last.left,left,.42,saved),api.joinActions(last.right,right,.42,saved),label+' blend')
  last={left,right}
 }
 for(const dir of [2,6]){
  const hand=saved.cast[part][api.viewKeys[dir]].find(l=>l.id==='hand_left')
  hand.x++
  assert(!pose(6,'Wave').mats.mirrorStand,name+' replaced saved hand')
  hand.x--
 }
 const hair=saved.cast[part][api.viewKeys[4]].find(l=>l.id==='hair')
 saved.custom[hair.k]={...api.stock[hair.k]}
 assert(!pose(4,'Idle').mats.turnArt.curls,name+' replaced custom hair')
 // Rehearse an edited front stack, local shoe offset, custom limb and
 // placement changes on a disposable copy, leaving the library intact.
 const config={part,dir:0,act:'Walk'},source=structuredClone(views.front)
 const foot=source.find(l=>l.id==='shoe_left'),upper=source.find(l=>l.id==='arm_left')
 const shift=t=>{const ls=api.poseLayers(source,'Walk'),m=api.frame(config,t,ls,project);return point(m,ls.find(l=>l.id===foot.id))}
 const original=shift(.25)
 foot.poses={Walk:{x:foot.x+7}}
 near(shift(.25).e,original.e+7,name+' shoe offset')
 for(const [i,l] of source.entries())l.order={Walk:-i}
 project.custom[upper.k]={...api.stock[upper.k]}
 const edits=structuredClone(source),ls=api.poseLayers(source,'Walk'),m=api.frame(config,.25,ls,project)
 assert.deepEqual(snapshot(m.sequence||api.drawOrder(ls,'Walk')),snapshot(ls).reverse())
 assert(!m.court.paths.has(ls.find(l=>l.id===upper.id)),name+' ignored replacement art')
 delete project.custom[upper.k]
 assert.deepEqual(source,edits)
 assert.deepEqual(views,initial)
}
console.log('Court lineup passed '+frames+' frames across 160 clips, including pose, order and artwork checks.')
