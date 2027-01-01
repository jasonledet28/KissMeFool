// Stock library models that use the district's surface shading and pen.
const fixtureTrees=new Set(['blossom','pear','sycamore','plane','ginkgo','winter','spruce'])
const fixtureProps=new Set(['worksite','news','can','recycle','litter','trolley','blueCart','bench','hydrant',
 'lamp','globe','lantern','mail','postbox','pay','meter','rack','cone','trafficBarrel','pot','tub','planter',
 'crate','fruit','table','parasol','pretzelCart','iceCreamCart','stoopSale'])
function hasBlockFixture(id){
 return fixtureTrees.has(id)||fixtureProps.has(id)
}
// Dress a fresh streetModel3 master before cloning or batching. Coordinates
// are in the original drawing units, so every mark moves with its fixture.
function blockFixture(T,model,id,palette,shadows=globalThis.worldShadows){
 // The park light and edition-specific paper box are gameplay variants.
 const tree=fixtureTrees.has(id),foodCart=id==='pretzelCart'||id==='iceCreamCart'
 if(!hasBlockFixture(id)&&id!=='newsBox'&&id!=='parkLight')return model
 if(model.userData.blockFixture)return model
 if(model.userData.binBody)id=({wire:'litter',steel:'can',cart:'trolley'})[model.userData.binBody]||id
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
  // Fold the light fabric into shade so it stays visible against the sky.
  if(['302d29','fff4da',palette.ink.slice(1)].includes(hex))continue
  if(hex===palette.paper.slice(1)&&id!=='fruit'&&id!=='parasol'&&!foodCart)continue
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
  shadows?.bind(mat,'faces')
 }
 // Short tapering ribbons hug the front surface. Leave breaks between
 // strokes, well clear of headlines and moving parts.
 function mark(x,y,X,Y,z,width,color){
  const c=new T.Color(color),dx=X-x,dy=Y-y,L=Math.hypot(dx,dy)
  // The nail heads and short grain marks only need a tapered quad.
  const steps=(id==='crate'||id==='fruit'||foodCart||id==='stoopSale')&&L<19?1:3
  let previous
  for(let i=0;i<=steps;i++){
   const t=i/steps,a=x+dx*t,b=y+dy*t,h=typeof z==='function'?z(a,b):z
   const line=[-1,1].map(side=>{
    const q=width*(steps===1?side*(i?.32:.55):side*[.37,.53,.41,.18][i]+[0,.16,-.08,0][i])/L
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
 // Follow the actual facets, including the mug and scalloped canopy.
 // Each strip tapers at its ends and shares the district ink draw.
 function rim(cx,cz,r,n,start,count,y,width,tint){
  const color=new T.Color(tint)
  let last
  for(let i=0;i<=count;i++){
   const angle=(start+i)*2*Math.PI/n
   const x=cx+(r+.09)*Math.sin(angle),z=cz+(r+.09)*Math.cos(angle)
   const h=y(start+i),w=width*(i===count?.13:i===0?.32:.48+.08*Math.sin(4*i))
   const row=[-w,w].map(d=>[x,h+d,z,x,h,z,color])
   if(last)for(const v of [last[0],row[0],last[1],last[1],row[0],row[1]])strokes.vertex(...v)
   last=row
  }
 }
 function crateInk(x,y,w,h){
  const left=x-w/2+2
  for(const s of [1,-1]){
   // Turn the brush over for the back boards so the stroke faces out.
   const edge=(u,v,X,Y,t,c)=>mark(s>0?u:X,s>0?v:Y,s>0?X:u,s>0?Y:v,s*17.1,t,c)
   for(let j=0;j<3;j++){
    const v=y+(j+1)*h/3-1.08
    edge(left,v,left+w*(j===1?.36:.67),v+.07,1.05,j===1?palette.sand:palette.yellow)
    edge(left+w*.74,v,left+w-4.5,v-.12,.74,brown)
    for(const u of [left+1,left+w-5])edge(u,v-2,u+1.1,v-2.2,1.46,brown)
   }
   edge(left+w*.48,y+h*.48,left+w*.57,y+h*.44,.8,brown)
  }
 }
 if(id==='crate')crateInk(0,0,65,28)
 else if(id==='fruit'){
  for(const y of [9,51])for(const x of [-30,30])crateInk(x,y,57,23)
  for(let i=0;i<6;i++){
   const x=(i-2.5)*22
   const cloth=i%2?palette.paper:red
   mark(x-10,112.1,x+10,112,26.64,1.28,cloth)
   mark(x-10.5,111.7,x-10.42,102,26.64,.88,cloth)
  }
  for(const x of [-58,58])mark(x,82,x+.12,95,19.07,1.03,pine)
 }else if(id==='table'){
  for(let i=0;i<4;i++){
   rim(0,0,49,20,5*i,4,j=>56.9+.15*Math.sin(j*3),1.36,palette.yellow)
   rim(0,0,49,20,5*i+2,2,()=>52,.88,brown)
  }
  rim(17,8,7,12,0,12,()=>72.7,1.45,pine)
  rim(17,8,7,12,-3,2,()=>61.2,.85,brown)
 }else if(id==='parasol'||foodCart){
  const ice=id==='iceCreamCart'
  const stripe=ice?palette.pink:foodCart?palette.yellow:red
  const cy=foodCart?118:108
  for(let i=0;i<12;i++){
   const start=i*8+(i%2?1:2)
   rim(foodCart?-3:0,foodCart?-13:0,74,96,start,4,j=>cy-1-6*Math.sin((j%8)*Math.PI/8),.84,i%2?palette.paper:stripe)
  }
  if(foodCart){
   // Follow the counter lip and the enamel sign, leaving the type clear.
   const body=ice?palette.mint:red,sign=ice?palette.paper:palette.yellow
   seam(-76,67,152,24.64,palette.paper,1.6)
   seam(-59,56.3,119,24.64,sign,1.24)
   seam(-58,31.9,118,24.64,sign,1.58)
   for(const x of [-58.7,58.7]){
    mark(x,32,x+.08,55,24.64,1.18,sign)
    for(const y of [35,53])mark(x*.94,y,x*.94+1.3,y+.12,24.64,1.9,brown)
   }
   for(const side of [-1,1]){
    // Wheel wells sit proud of the kick plate on both faces.
    mark(-38*side,22,9*side,22.2,21.64*side,1.4,body)
    mark(13*side,22,34*side,21.84,21.64*side,1.05,body)
   }
   // Service hatch and louvres on the vendor side.
   mark(75,67,-74,66.94,-24.64,1.4,palette.paper)
   mark(58,58,-58,58.1,-21.64,1.18,body)
   mark(58,32,-58,31.95,-21.64,1.35,body)
   for(const x of [-58,0,58])mark(x,58,x+.1,32,-21.64,1.12,body)
   for(const y of [40,44,48])mark(-32,y,-50,y-.1,-21.64,1.72,body)
   for(const x of [-9,9])mark(x,51,x+.08,42,-21.64,2.2,body)
  }
 }else if(id==='stoopSale'){
  // Trace the paper edges under the tape, outside the original lettering.
  seam(-26,65.4,53,-10.94,palette.paper,.78)
  mark(-26.6,66,-27,90,-10.94,.86,palette.paper)
  mark(26.3,89,26.2,65,-10.94,.82,palette.paper)
  mark(-19,93,18,93.15,-10.94,.71,palette.paper)
  seam(-32,34.22,64,14.12,brown,.96)
  mark(31,34.3,-30,34.16,-14.12,1,brown)
  // Dog-eared record bin and picture frame. Keep the price card legible.
  for(const y of [2,14.92])seam(22,y,26,24.61,brown,.88)
  for(const x of [23,46])mark(x,12.6,x+.95,12.5,24.61,1.26,brown)
  mark(-45.1,1,-45,31,14.61,.94,brown)
  seam(-45,31,25,14.61,brown,.87)
  mark(-44,1,-21,1.12,14.61,.89,brown)
 }else if(id==='worksite'){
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
  seam(-14,30.8,28,17.84,denim)
  mark(-17.4,35,-17.4,56,16.08,1.2,clay)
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
  seam(mail?-22:-14,mail?24:22,mail?44:28,mail?16.64:12.82,denim)
  mark(-10,mail?50:43,-6,mail?51:44,mail?16.64:12.82,.77,denim)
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
 else if(id==='cone')mark(-1,8,-.6,14,(_,y)=>15-(y-4)*3.8/13+.05,.8,clay)
 else if(id==='trafficBarrel')mark(-1,38,-.6,45,(_,y)=>19.5-(y-35)*.5/13+.08,1,clay)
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
 if(typeof packLight3==='function')packLight3(T,model,id,shadows)
 strokes.finish()
 return model
}
