// Exercise both installations and earlier saved projects without changing a save.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8')
const html=read('Character Parts.html')
const api=Function(html.split('<script>')[1].split('</script>')[0]+read('Mac/ink-library.js')+
 ';return {templates,stock,fitCastPass,upgradeParts,separateAccessories,separateView,validRig,poseLayers,rigAsset,rigActions}')()
const {templates,stock,separateAccessories,separateView,poseLayers,validRig,rigActions}=api
const project=process.argv[2]?JSON.parse(read(process.argv[2])):{cast:structuredClone(templates),custom:{}}
api.upgradeParts(project)
api.fitCastPass(project)
const old=structuredClone(project),views=separateAccessories(project)
let people=0,additions=0
for(const [name,rig] of Object.entries(project.cast)){
 let active=false
 for(const [view,ls] of Object.entries(rig)){
  const prior=old.cast[name][view]
  if(ls.length===prior.length)continue
  active=true
  additions+=ls.length-prior.length
  assert(validRig(ls),name+' '+view)
  assert.equal(new Set(ls.map(l=>l.id)).size,ls.length)
  for(const l of ls)if(l.attachedArt){
   assert(stock[l.k]?.master&&stock[l.k].partStyle)
   assert(Number.isFinite(l.px+l.py+l.x+l.y+l.w+l.h)&&l.w>0&&l.h>0)
   assert(ls.some(p=>p.id===l.parent))
  }
  for(const act of ['Base',...rigActions]){
   const order=stack=>poseLayers(stack,act).map((l,i)=>({l,i:l.order?.[act]??l.order?.Base??i})).sort((a,b)=>a.i-b.i).map(t=>t.l)
   const stack=order(ls)
   // Existing attachments can already have an independently saved order.
   const before=order(prior).map(l=>l.id)
   assert.deepEqual(stack.filter(l=>before.includes(l.id)).map(l=>l.id),before,name+' '+view+' '+act)
   for(const [i,l] of stack.entries())if(!before.includes(l.id)){
    assert(l.attachedArt)
    const last=stack[i-1]
    assert.equal(last.attachedArt||last.id,l.attachedArt)
   }
  }
 }
 if(active)people++
}
assert.equal(separateAccessories(project),0)
console.log(people+' rigs, '+views+' views, '+additions+' attachments. Saved orders, pivots and parents checked.')
if(!process.argv[2]){
 const face=name=>project.cast[name+' · Ink'].front.map(l=>l.id)
 for(const [n,list] of Object.entries({Bea:['satchel','satchel_strap','earring_left','postal_patch'],
 'Coffee Cop':['badge','belt','buckle','cap_badge'],Cowboy:['vest','badge','bandana'],
 'Graffiti Kid':['crown_patch','drawstrings','pocket'],Broccoli:['sprout','pocket'],Jo:['jersey_number'],
 Inspector:['tie','safety_vest','suspender_left','suspender_right'],'Mrs. Bloom':['earring_right'],Dee:['shirt_print','drawstrings']}))
  for(const id of list)assert(face(n).includes(id),n+' missing '+id)
}
// A translated, mirrored, resized and ordered outfit with a hand-edited
// pose should be identical after split. A replaced shirt stays whole.
const ls=structuredClone(templates['Bea · Ink'].front)
const parent=ls.find(l=>l.id==='body'),key=parent.k,p=stock[key].pieces.body.find(l=>l.id==='satchel')
Object.assign(parent,{px:.36,py:.61,flip:true,scale:1.3,r:14,scaleX:1.42,scaleY:.95,x:201,y:195,order:{Walk:2},
 poses:{Walk:{x:210,y:189,scaleX:1.3,flip:false},Wave:{k:'private'},Run:{hide:true}}})
const copy=structuredClone([parent])
separateView(copy,{custom:{[key]:{url:'private'}}})
assert.deepEqual(copy.find(l=>l.id==='body'),parent)
assert(!copy.some(l=>l.id==='satchel'))
const clone=structuredClone([parent])
separateView(clone,{custom:{},masters:{[stock[key].master]:{urls:{[key]:'private'}}}})
assert.deepEqual(clone.find(l=>l.id==='body'),parent)
assert(separateView(ls,{custom:{}}))
const get=(act,id)=>poseLayers(ls,act).find(l=>l.id===id)
for(const act of ['Base','Walk']){
 const a={...parent,...parent.poses[act]},bag=get(act,'satchel')
 const dx=(p.left+p.w/2-(a.flip?1-a.px:a.px)*a.w)*(a.flip?-1:1)
 assert.equal(bag.x,a.x+dx*a.scaleX)
 assert.equal(bag.y,a.y+(p.top+p.h/2-a.py*a.h)*a.scaleY)
 assert.equal(bag.flip,a.flip)
}
assert(get('Run','satchel').hide)
assert(get('Wave','satchel').hide)
assert.equal(get('Wave','body').k,'private')
assert.equal(get('Wave','body').w,parent.w)
const saved=JSON.parse(JSON.stringify(ls.filter(l=>l.id!=='satchel')))
assert(!separateView(saved,{custom:{}}))
assert(!saved.some(l=>l.id==='satchel'))
console.log('Private drawings, reordering, pose-only replacements, mirroring, stretch and accessory removal passed.')

// Keep the two moustache halves independent even on an edited profile.
for(const key of ['front','¾ R','side','Left','¾ L']){
 const view=structuredClone(templates['Fry Guys · Ink'][key])
 const pair=view.find(l=>l.id==='mustache')
 pair.poses={Walk:{x:208,r:15,flip:true},Talk:{k:'private'}}
 assert(separateView(view,{custom:{private:{url:'custom'}}}))
 const halves=act=>poseLayers(view,act).filter(l=>l.id.startsWith('mustache'))
 const [left,right]=halves('Walk')
 assert(left.k!==right.k&&left.parent==='head'&&right.parent==='head')
 for(const l of [left,right])assert(l.x===208&&l.r===15&&l.flip)
 assert.equal(halves('Talk')[0].k,'private')
 assert(halves('Talk')[1].hide)
 assert(!separateView(view,{custom:{}}))
}
