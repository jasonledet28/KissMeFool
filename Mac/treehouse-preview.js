// Reuse the shop's one WebGL context. This room has no player, inventory,
// save callbacks or update loop. A new piece replaces only the stand contents.
function treehousePreview(T,renderer,out){
 const scene=new T.Scene(),stand=new T.Group()
 const room=buildPreviewHome(T,stand)
 scene.add(room.group)
 const shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({
  color:0x4e2f22,transparent:true,opacity:.18,depthWrite:false
 }))
 shadow.rotation.x=-Math.PI/2
 shadow.position.y=.002
 stand.add(shadow)
 const camera=new T.PerspectiveCamera(42,out.width/out.height,.02,25)
 const home=stand.position.clone()
 const spots=[home,new T.Vector3(0,0,-.46),new T.Vector3(room.bed[0],0,room.bed[1]+1.32)]
 const w=renderer.domElement.width,h=renderer.domElement.height
 renderer.setSize(out.width,out.height,false)
 let closeUp=false,model,height=1
 function paint(){
  const {x,z}=stand.position
  if(closeUp){
   camera.position.set(x*.79,Math.max(1.03,height*.83),z+Math.max(1.85,height*1.98))
   camera.lookAt(x,height*.46,z)
  }else{
   camera.position.set(0,1.91,3.29)
   camera.lookAt(0,1.13,-2.42)
  }
  renderer.setViewport(0,0,out.width,out.height)
  renderer.render(scene,camera)
  out.getContext('2d').drawImage(renderer.domElement,0,0)
 }
 function release(root){
  root.traverse(o=>{
   o.geometry?.dispose()
   o.material?.map?.dispose()
   o.material?.dispose()
  })
  root.parent.remove(root)
 }
 return {
  show(selection){
   if(model)release(model)
   model=ScribbleCollection.stand(T,selection)
   const box=new T.Box3().setFromObject(model)
   shadow.scale.set((box.max.x-box.min.x)*.62,(box.max.z-box.min.z)*.64,1)
   height=box.max.y
   stand.add(model)
   paint()
  },
  place(i){stand.position.copy(spots[i]);paint()},
  zoom(value){closeUp=value;paint()},
  close(){
   release(room.group)
   renderer.setSize(w,h,false)
  }
 }
}
