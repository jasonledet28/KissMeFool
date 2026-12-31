// Dress a fresh streetModel3 master before cloning or batching. Coordinates
// are in the original drawing units, so every mark moves with its fixture.
function blockFixture(T,model,id,palette){
 const tree=['blossom','pear','sycamore','plane','ginkgo','winter','spruce'].includes(id)
 if(!tree&&!['worksite','newsBox','news','can','recycle','litter','trolley','blueCart','bench','hydrant',
  'lamp','globe','lantern','parkLight','mail','postbox','pay','meter','rack','cone','pot','tub','planter'].includes(id))return model
 if(model.userData.blockFixture)return model
 model.userData.blockFixture=true
 const strokes=bodegaStrokes(T,model,palette)
 // Keep the original geometry and reversible detail indices. A pair of
 // packed RGB attributes carries the two lighting states without new draws.
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3()
 for(const part of model.children){
  if(!part.isMesh||part.material.side!==T.FrontSide||part.material.map)continue
  const mat=part.material,hex=mat.color.getHexString(),p=part.geometry.attributes.position
  if(id==='worksite'&&['254e85','ffcf42'].includes(hex))continue // Protect the IDEA badge.
  if(tree&&!['977456','ac8554','cdb58b'].includes(hex))continue
  if(['302d29','fff4da',palette.ink.slice(1),palette.paper.slice(1)].includes(hex))continue
  const fill=new Uint8Array(3*p.count),base=new Uint8Array(3*p.count)
  const color=mat.color.toArray().map(c=>Math.round(c*255))
  for(let i=0;i<p.count;i+=3){
   A.fromBufferAttribute(p,i);B.fromBufferAttribute(p,i+1);C.fromBufferAttribute(p,i+2)
   const normal=B.sub(A).cross(C.sub(A)).normalize()
   const sun=-normal.x*.76+normal.y*.64+normal.z*.32
   const k=sun<-.08?.59:sun<.14?.8:1
   for(let j=3*i;j<3*i+9;j++){
    base[j]=color[j%3];fill[j]=Math.round(color[j%3]*k)
   }
  }
  part.geometry.setAttribute('unshaded',new T.BufferAttribute(base,3,true))
  part.geometry.setAttribute('color',new T.BufferAttribute(fill,3,true))
  mat.color.set(0xffffff);mat.vertexColors=true
  globalThis.worldShadows?.bind(mat,'faces')
 }
 // Short tapering ribbons hug the front surface. Leave breaks between
 // strokes, well clear of headlines and moving parts.
 function mark(x,y,X,Y,z,width,color){
  const c=new T.Color(color),dx=X-x,dy=Y-y,L=Math.hypot(dx,dy)
  let previous
  for(let i=0;i<=3;i++){
   const t=i/3,a=x+dx*t,b=y+dy*t,h=typeof z==='function'?z(a,b):z
   const line=[-1,1].map(side=>{
    const q=width*(side*[.37,.53,.41,.18][i]+[0,.16,-.08,0][i])/L
    return [a-dy*q,b+dx*q,h,a,b,h,c]
   })
   if(previous)for(const v of [previous[0],line[0],previous[1],previous[1],line[0],line[1]])strokes.vertex(...v)
   previous=line
  }
 }
 function seam(x,y,w,z,color,t=1){
  mark(x,y,x+w*.64,y+.08,z,t,color)
  mark(x+w*.72,y+.03,x+w*.97,y-.11,z,t*.69,color)
 }
 const {pine,denim,red,clay,brown,green}=palette
 if(id==='worksite'){
  // A few chips on the covered walkway and a broken edge on the concrete.
  seam(-261,134,137,193.2,pine,2.4)
  mark(64,141,98,142,193.2,1.8,pine)
  seam(-91,243,148,93.18,palette.sand,2)
 }else if(tree){
  // Two dry bark fragments below the forks, never on the leaves.
  const plane=id==='plane'||id==='sycamore'||id==='ginkgo'
  const surface=(x,y)=>{
   const t=plane?(y+3)/50:y/83
   const cx=plane?-3*t:-5*t,cz=plane?t:3*t,r=plane?17-3*t:15-4.5*t
   return cz+Math.sqrt(r*r-(x-cx)**2)
  }
  mark(-7,24,-7.6,34,surface,1.8,brown)
  mark(-7.5,37,-7.8,41,surface,1.2,brown)
 }else if(id==='newsBox'){
  seam(-17,45,34,20.16,denim,1.3)
  mark(-18.55,48,-18.45,74,20.14,1.05,denim)
  seam(-10,21.65,21,17.72,brown)
 }else if(id==='news'){
  seam(-18,30.8,37,18.64,denim)
  mark(-20,35,-20,56,16.62,1.2,clay)
 }else if(id==='bench'){
  for(const [i,x] of [-54,10,-23].entries()){
   const y=33.4+11*i
   seam(x,y,32,(_,v)=>-11-2.3*i+2.56-.208*(v-36-i*11),brown,1.35)
  }
 }else if(id==='hydrant'){
  const rim=x=>Math.sqrt(13.6**2-x*x)+.08
  seam(-9,38,18,rim,red,.95)
  mark(5,30,5.4,35,(x,y)=>Math.sqrt((10.8+(y-5)/66)**2-x*x)+.08,1,red)
 }else if(id==='mail'||id==='postbox'){
  const mail=id==='mail'
  seam(mail?-22:-14,mail?24:22,mail?44:28,mail?16.64:12.14,denim)
  mark(-10,mail?50:43,-6,mail?51:44,mail?16.64:12.14,.77,denim)
 }else if(id==='trolley'||id==='blueCart'){
  seam(-6,27,12,12.64,pine)
  mark(-4,30,-2,31,12.62,.85,pine)
 }else if(id==='can'||id==='recycle'||id==='litter'){
  const r=id==='litter'?20.14:19.44
  seam(-9,id==='litter'?49:52,18,x=>Math.sqrt(r*r-x*x),pine,1.1)
 }else if(id==='pot'||id==='tub'){
  const r=id==='pot'?27:37
  seam(-12,id==='pot'?28:38,24,x=>Math.sqrt(r*r-x*x)+.09,clay,1.2)
 }else if(id==='planter')seam(-42,27,82,19.12,clay,1.55)
 else if(id==='pay')seam(-9,45,18,11.64,denim)
 else if(id==='cone')mark(-1,34,-.6,40,(_,y)=>7-(y-32)*4/13+.08,.8,clay)
 else if(id==='rack'){
  for(const x of [-23,23])mark(x,22,x+.1,28,3.07,.86,denim)
 }else{
  const r={lamp:3.2,globe:3,lantern:3,parkLight:2.5,meter:3.8}[id]
  const pole=model.userData.lightPole
  const z=pole?(x,y)=>Math.sqrt((pole.r+(Math.min(pole.r,3)-pole.r)*(y-38)/pole.height)**2-x*x)+.05
   :(x,y)=>Math.sqrt((r+(id==='globe'||id==='lantern'?1-(y-39)/130:id==='parkLight'?-.6*(y-33)/147:0))**2-x*x)+.05
  mark(-1.1,52,-1.15,60,z,.86,green)
  if(id!=='meter')mark(-1.15,63,-1.2,83,z,1.1,pine)
 }
 if(typeof packLight3==='function')packLight3(T,model,id)
 strokes.finish()
 return model
}
