// The signed Playground on 8th Avenue. Keep the approach aligned with the book.
globalThis.catieQuest=(()=>{
 const x=-8.35,z=64.55,id='catieBook',key='catie.book'
 let book,cover,phase=0
 function release(){
  shoeStick.release();shoeStick.digital.clear();jumpSources.clear()
  for(const k of Object.keys(inp))inp[k]=false
  dragging=false;tiltKey=0
 }
 function read(){
  if(invBigEl.open)invBigEl.close()
  release()
  globalThis.inspectCatieBook(release)
 }
 function discover(){
  if(phase||!book?.visible||!P2.canVisitShop()||P2.running||MISSIONS.active||WARDROBE.ride)return false
  phase=1;book.visible=false;MH.save(key,phase);MH.give(id);read()
  return true
 }
 function start(){
  if(book)return
  phase=MH.load(key,0)
  cover=new THREE.TextureLoader().load('Catie/Cover.webp',()=>{if(phase===1)renderInv()})
  if(THREE.SRGBColorSpace)cover.colorSpace=THREE.SRGBColorSpace
  cover.anisotropy=4
  book=makeCatieBook(THREE,cover)
  book.position.set(x,H(x,z)+.095,z);book.rotation.y=.18
  book.visible=false;scene.add(book)
  MH.addItem({id,name:'Catie’s sketchbook',desc:'Look inside',use:read,draw(ctx){
   ctx.save();ctx.translate(32,31);ctx.rotate(-.13)
   ctx.fillStyle='#30231e';ctx.fillRect(-29,-20,58,43)
   ctx.fillStyle='#fff2cd';ctx.fillRect(-26,15,52,5)
   if(cover.image)ctx.drawImage(cover.image,-27,-18,54,36)
   ctx.restore()
  }})
  if(phase===1&&!MH.has(id))MH.give(id)
  const target=new THREE.Box3().setFromCenterAndSize(book.position,new THREE.Vector3(1.1,.32,.85))
  MH.onTap(ray=>book.visible&&Math.hypot(P.x-x,P.z-z)<3&&ray.ray.intersectsBox(target)&&discover())
 }
 function tick(){
  if(!book||phase)return
  const distance=Math.hypot(P.x-x,P.z-z)
  book.visible=!INTERIOR.on&&distance<38
  if(distance<.72)discover()
 }
 function returnBook(saveInv){
  if(phase!==1)return
  INTRO.ui.play('catieReturn',()=>{
   if(phase!==1)return
   phase=2;MH.save(key,phase);MH.take(id);MH.give('lemonade');saveInv()
  })
 }
 function reset(){phase=0;MH.save(key,phase);if(MH.has(id))MH.take(id)}
 return {start,tick,reset,returnBook,get carrying(){return phase===1},approach:{x,z:z+2.05,yaw:0}}
})()
