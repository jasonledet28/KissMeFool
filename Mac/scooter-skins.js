// Review the stock scooter with painted surfaces attached to its existing pivot.
const scooterRows=[[scooterPrints,'Graphics',paintScooterPrint],[scooterMasks,'Paint masks',paintScooterMask],
 ...scooterPairs,[scooterWild,'Wild cards',paintWild],[scooterRace,'Race day',paintRace]]
 .flatMap(([list,theme,paint])=>list.map(s=>({id:'scooter-skin-'+s.pattern,name:s.name,theme,skin:s,paint})))

function scooterPictures(rows){
 const T=THREE,renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setSize(1440,960,false)
 const camera=new T.OrthographicCamera(-84,84,56,-56,1,500)
 const scene=new T.Scene()
 try{
  return rows.map(({skin,paint})=>{
   const scooter=streetModel3(T,'scooter',{paint:skin.frame,grip:skin.grip})
   const joint=scooter.getObjectByName('whipDeck')
   const canvas=h=>{
    const el=document.createElement('canvas')
    el.width=720;el.height=h
    return el
   }
   function panel(part,h){
    const el=canvas(2*h),c=el.getContext('2d')
    c.scale(2,2);c.fillStyle=skin.frame;c.fillRect(0,0,360,h)
    paint(c,skin,part)
    return el
   }
   const top=panel('deck',90),edge=panel('edge',30),stem=panel('stem',108)
   function wrap(target,geometry,art){
    const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(art)})
    target.add(new T.Mesh(geometry,mat))
   }
   wrap(joint,new T.PlaneGeometry(68,17).rotateX(-Math.PI/2).translate(-42,-17.47,0),top)
   for(const sign of [-1,1]){
    wrap(joint,new T.PlaneGeometry(68,5).rotateY(sign===1?0:Math.PI).translate(-42,-20,sign*8.53),edge)
   }
   const axis=new T.Vector3(-8,54,0)
   const geo=new T.CylinderGeometry(2.66,2.66,axis.length(),24,1,true)
   const uv=geo.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),1-uv.getX(i))
   // Put the seam along the inner face, with one centered print per side.
   geo.rotateY(-Math.PI/2)
   geo.rotateZ(Math.atan2(8,54)).translate(33,58,0)
   wrap(scooter,geo,stem)
   scene.add(scooter)
   function view(x,y,z){
    camera.position.set(x,y,z);camera.lookAt(0,47,0)
    renderer.render(scene,camera)
    return renderer.domElement.toDataURL()
   }
   const details=canvas(504),ctx=details.getContext('2d')
   ctx.drawImage(top,0,0);ctx.drawImage(edge,0,204);ctx.drawImage(stem,0,288)
   const pics={front:view(-85,151,200),reverse:view(82,92,-200),strip:details.toDataURL()}
   scene.remove(scooter)
   scooter.traverse(m=>{if(m.isMesh){m.material.map?.dispose();m.material.dispose();m.geometry.dispose()}})
   return pics
  })
 }finally{renderer.dispose();renderer.forceContextLoss()}
}
