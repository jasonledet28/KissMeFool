// Run from the Laces directory. Exercise the same pose data, joint solver
// and crop calculations used by Characters, Animate and placed actors.
const assert=require('node:assert/strict')
const read=f=>require('node:fs').readFileSync(f,'utf8')
const html=read('Character Parts.html'),shim=read('Mac/check-ufo-motion.cjs')
const Matrix=Function(shim.slice(shim.indexOf('class Matrix{'),shim.indexOf('const part='))+';return Matrix')()
const api=Function('DOMMatrix',[
 html.split('<script>')[1].split('</script>')[0],read('Mac/ink-library.js'),
 html.slice(html.indexOf('function matrixList('),html.indexOf('function render(')),
 'const field={value:"Idle"},$=()=>field',
 'return {stock,templates,poseLayers,dirs:rigViewKeys,drawOrder,frameDrawing,frame(c,t,ls,p){field.value=c.act;return matrixList(t,c,ls,p)}}'
].join('\n'))(Matrix)
const near=(a,b,label)=>assert(Math.abs(a-b)<1e-5,label+' '+a+' ≠ '+b)
const names=['Sal','Bea','Kit'],actions={Idle:72,Walk:24,Run:12,Talk:36,Wave:48}
const project={custom:{}},strides=new Set()
assert.equal(api.dirs.length,8)
for(const name of names){
 const part=name+' · Ink',source=api.templates[part],before=structuredClone(source)
 let frames=0
 for(const [dir,key] of api.dirs.entries())for(const [act,n] of Object.entries(actions)){
  const config={part,dir,act},ls=api.poseLayers(source[key],act),saved=structuredClone(ls)
  const label=[name,key,act].join(' '),gait=act==='Walk'||act==='Run'
  const layer=id=>ls.find(l=>l.id===id),frame=t=>api.frame(config,t,ls,project)
  const pos=(m,id)=>{const l=layer(id);return m.get(l).translate(l.x,l.y)}
  const start=frame(0),end=frame(1)
  assert(!frame(null).court,label+' moved setup')
  for(const l of ls)for(const k of ['a','b','c','d','e','f'])near(start.get(l)[k],end.get(l)[k],label+' seam '+l.id)
  if(!dir&&act==='Walk')strides.add(start.court.distance)
  for(let i=0;i<n;i++){
   const t=i/n,m=frame(t),stack=m.sequence||api.drawOrder(ls,act)
   frames++
   assert.equal(m.size,ls.length,label)
   assert.equal(m.court.paths.size,6,label+' missing articulated lines')
   assert.deepEqual(stack.map(l=>l.id).sort(),ls.map(l=>l.id).sort(),label+' missing layers')
   if(name==='Kit'){
    const head=layer('head'),hat=layer('hat')
    assert.equal(hat.parent,head.id)
    assert(stack.indexOf(hat)>stack.indexOf(head),label+' buried cap')
    for(const k of ['a','b','c','d','e','f'])near(m.get(hat)[k],m.get(head)[k],label+' cap drift')
   }
   for(const l of ls){
    const q=m.get(l),item=api.stock[l.k],box=api.frameDrawing(l,item,t,false,m.court)
    assert(Number.isFinite(q.e+q.f+box.x+box.y+box.w+box.h)&&Math.abs(q.a*q.d-q.b*q.c)>1e-5,label+' '+l.id)
    if(act==='Talk'&&item.talk&&l.kind!=='mouth')assert(box.speak,label+' flashing speaking art '+l.id)
   }
   const line=id=>m.court.paths.get(layer(id)).line.slice(1).split(/[L ]/).map(Number)
   for(const side of ['left','right']){
    const [sx,sy,ex,ey]=line('arm_'+side),[jx,jy,wx,wy]=line('forearm_'+side)
    const sleeve=pos(m,'shoulder_'+side),wrist=pos(m,'hand_'+side)
    near(sleeve.e,sx,label+' sleeve x');near(sleeve.f,sy,label+' sleeve y')
    near(ex,jx,label+' elbow x');near(ey,jy,label+' elbow y')
    near(wx,wrist.e,label+' hand x');near(wy,wrist.f,label+' hand y')
    if(name==='Sal'&&side==='right'){
     const watch=pos(m,'prop_right')
     for(const k of ['a','b','c','d','e','f'])near(watch[k],wrist[k],label+' loose watch')
     assert(stack.indexOf(layer('prop_right'))>stack.indexOf(layer('hand_right')),label+' hidden watch')
    }
    const [hx,hy,kx,ky,x,y]=line('leg_'+side),shoe=pos(m,'shoe_'+side),base=layer('shoe_'+side)
    assert(Number.isFinite(hx+hy+kx+ky),label+' invalid knee')
    near(x,shoe.e,label+' shoe x');near(y,shoe.f,label+' shoe y')
    if(!gait){
     near(x,base.x,label+' sliding foot x');near(y,base.y,label+' sliding foot y')
    }else if(dir===2||dir===6){
     const sign=dir===2?1:-1,phase=(t+(side==='right'?.5:0))%1
     const contact=act==='Run'?1/3:.5
     if(phase<=contact){
      // Measure the actual rotating support point in ground coordinates.
      const heel=shoe.b*sign<0,axis=sign*(name==='Sal'?(heel?-15:37):(heel?-12:34))
      const ground=shoe.translate(axis,14.4)
      near(ground.f,395,label+' sinking sole')
      near(ground.e,240+axis+sign*m.court.distance*(contact*.5-phase),label+' foot skating')
     }
     if(act==='Run'&&Math.abs(phase-5/6)<1e-5){
      assert(sign*(kx-hx)>40&&ky-hy<25,label+' lead knee')
      for(const leg of ['left','right'])assert(pos(m,'shoe_'+leg).f<base.y,label+' missing flight')
     }
    }
   }
   if(act==='Talk'){
    const hand=pos(m,'hand_right'),sleeve=pos(m,'shoulder_right')
    assert(Math.abs(hand.e-sleeve.e)>40,label+' gesture hidden by sleeve')
   }
   if(act==='Wave'&&t>=.34&&t<=.62){
    const palm=pos(m,name==='Sal'||dir>4?'hand_right':'hand_left'),head=pos(m,'head')
    assert(Math.abs(palm.e-head.e)>60,label+' hand in face')
   }
  }
  if(!dir&&name==='Sal'&&act==='Idle')assert(pos(start,'prop_right').f-pos(frame(.5),'prop_right').f>40,'watch check')
  if(!dir&&name==='Bea'&&act==='Idle'){
   const palm=pos(frame(.4),'hand_right')
   assert(Math.abs(palm.e-292)<8&&palm.f<249,'Bea missed the satchel')
  }
  if(dir===4&&name==='Kit'&&['Idle','Talk'].includes(act)){
   const scratch=t=>pos(frame(t),'hand_left').f
   assert(scratch(.46)>scratch(.53)+5&&scratch(.60)>scratch(.53)+5,'Kit double scratch')
  }
  assert.deepEqual(ls,saved,label+' rewrote resolved pose')
 }
 // Rehearse edits only on a disposable copy. Override stacking, a shoe's
 // local offset and one shared vector, then verify that each edit wins.
 const copy=structuredClone(source.front),config={part,dir:0,act:'Walk'}
 const sample=()=>{const ls=api.poseLayers(copy,'Walk'),m=api.frame(config,.25,ls,project);return {m,ls}}
 const shoe=copy.find(l=>l.id==='shoe_left'),arm=copy.find(l=>l.id==='arm_left')
 const old=sample()
 shoe.poses={Walk:{x:shoe.x+7}}
 for(const [i,l] of copy.entries())l.order={Walk:-i}
 project.custom[arm.k]={...api.stock[arm.k]}
 const {m,ls}=sample()
 const foot=a=>{const l=a.ls.find(l=>l.id==='shoe_left');return a.m.get(l).translate(l.x,l.y).e}
 near(foot({m,ls}),foot(old)+7,name+' local placement')
 assert.deepEqual((m.sequence||api.drawOrder(ls,'Walk')).map(l=>l.id),ls.map(l=>l.id).reverse())
 assert(!m.court.paths.has(ls.find(l=>l.id===arm.id)),name+' replaced edited vector')
 delete project.custom[arm.k]
 assert.deepEqual(source,before,name+' changed project')
 console.log(name+' passed '+frames+' frames, 40 clips, local placement, order and artwork overrides.')
}
assert.equal(strides.size,3,'repeated stride')
