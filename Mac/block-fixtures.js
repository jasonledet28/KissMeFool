// Stock library models that use the district's surface shading and pen.
const fixtureTrees=new Set(['blossom','pear','sycamore','plane','ginkgo','winter','spruce'])
const fixtureProps=new Set(['parkStone','parkPier','greenWood','plazaArch','shrub','roof','worksite','news','can','recycle','litter','trolley','blueCart','bench','hydrant','guard',
 'lamp','globe','lantern','mail','postbox','pay','meter','rack','cone','trafficBarrel','pot','tub','planter',
 'crate','fruit','table','parasol','pretzelCart','iceCreamCart','stoopSale','chessTable','dominoTable','fountain','dolly','barrier','bollard','steam','weekly','box','bike','pump','swings','playTower','climber','soccerGoal'])
function hasBlockFixture(id){
 return fixtureTrees.has(id)||fixtureProps.has(id)
}
// Dress a fresh streetModel3 master before cloning or batching. Coordinates
// are in the original drawing units, so every mark moves with its fixture.
function blockFixture(T,model,id,palette,shadows=globalThis.worldShadows,distant=false){
 // The park light and edition-specific paper box are gameplay variants.
 const tree=fixtureTrees.has(id),foodCart=id==='pretzelCart'||id==='iceCreamCart'
 if(!hasBlockFixture(id)&&id!=='newsBox'&&id!=='parkLight')return model
 if(model.userData.blockFixture)return model
 if(model.userData.binBody)id=({wire:'litter',steel:'can',cart:'trolley'})[model.userData.binBody]||id
 model.userData.blockFixture=true
 if(id==='shrub')return model // Leaf bands already carry both lighting states.
 const strokes=bodegaStrokes(T,model,palette)
 // Keep the original geometry and reversible detail indices. A pair of
 // packed RGB attributes carries the two lighting states without new draws.
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3()
 // Include the carved pieces at rest, before street actors are attached.
 const faces=id==='chessTable'||id==='greenWood'?model.children.flatMap(m=>m.isGroup?m.children:[m]):model.children
 for(const part of faces){
  if(!part.isMesh||part.material.side!==T.FrontSide||part.material.map)continue
  const mat=part.material,hex=mat.color.getHexString(),p=part.geometry.attributes.position
  if(id==='worksite'&&['254e85','ffcf42'].includes(hex))continue // Protect the IDEA badge.
  if(tree&&!['977456','ac8554','cdb58b','638777'].includes(hex))continue
  // Fold the light fabric into shade so it stays visible against the sky.
  if(['302d29','fff4da',palette.ink.slice(1)].includes(hex))continue
  if(hex===palette.paper.slice(1)&&id!=='fruit'&&id!=='parasol'&&!foodCart&&id!=='barrier'&&id!=='steam')continue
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
 if(distant)return model // Match bark shading without carrying brush marks across the block.
 // Short tapering ribbons hug the front surface. Leave breaks between
 // strokes, well clear of headlines and moving parts.
 function mark(x,y,X,Y,z,width,color){
  const c=new T.Color(color),dx=X-x,dy=Y-y,L=Math.hypot(dx,dy)
  // The nail heads and short grain marks only need a tapered quad.
  const short=L<19&&(id==='crate'||id==='fruit'||foodCart||id==='stoopSale')
  const steps=short||id==='barrier'||id==='dolly'?1:3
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
 // Short, staggered joints on the two exposed faces. Leave clear space
 // for the gate travel, medallions and lettering.
 function masonry(x,y,w,z,depth){
  for(const side of [-1,1]){
   const u=x-side*w*.5
   seam(u,y,w*side,z*side,brown,depth)
   const joint=x+side*w*.14
   mark(joint,y,joint+.19*side,y+side*w*.23,z*side,depth*.86,palette.sand)
   mark(u+w*.13*side,y-2.3,u+w*.31*side,y-2.06,z*side,depth*.72,palette.paper)
  }
 }
 if(id==='parkStone'){
  for(const i of [0,5])rim(0,0,5.44,10,i,3,()=>8,.59,brown)
 }else if(id==='parkPier'){
  masonry(0,19,42,24.12,1.26)
  masonry(-7,10,25,24.12,.81)
  for(const i of [1,9])rim(0,0,9.17,16,i,5,()=>52,.92,brown)
 }else if(id==='plazaArch'){
  for(const side of [-1,1]){
   const x=123*side
   for(const dx of [-17,17]){
    masonry(x+dx,54,22,102.16,1.47)
    masonry(x+dx,98,22,102.16,1.16)
   }
   masonry(x,223,72,102.16,1.66)
   masonry(x+side*19,207,35,102.16,1.13)
  }
 }else if(id==='greenWood'){
  for(const x of [-114,0,114]){
   masonry(x,76,15,15.14,1.04)
   masonry(x,98,19,15.14,.91)
   masonry(x,111,26,15.14,1.14)
  }
 }else if(id==='crate')crateInk(0,0,65,28)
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
 }else if(id==='chessTable'||id==='dominoTable'){
  // The grid and the live pieces own the playing surface. Wrap the pen
  // around the stone fascia and the short ends of the wood slats only.
  for(const sign of [-1,1]){
   const edge=(u,v,X,Y,z,w,color)=>mark(sign*u,v,sign*X,Y,sign*z,w,color)
   edge(-34,47.95,9,48.06,35.6,1.08,denim)
   edge(14,48.04,35,47.87,35.6,.72,denim)
   edge(-31,44.1,-13,44.22,35.6,.84,denim)
   for(const side of [-1,1]){
    for(let i=0;i<3;i++){
     const x=side*(49+9*i)
     edge(x-3.8,26.2,x+3.3,26.1,23.6,.77,brown)
    }
    for(let i=0;i<2;i++){
     const x=side*(69+2*i)
     edge(x-.93,37+9*i,x-.82,43+9*i,23.6,.72,brown)
    }
   }
  }
 }else if(id==='fountain'){
  // Short broken arcs follow the cast brass lip, clear of the animated jet.
  for(const start of [-3,9]){
   rim(-13,0,15.5,24,start,4,()=>51,.84,palette.yellow)
   rim(-13,0,15.5,24,start+5,2,()=>51,.58,palette.yellow)
  }
  const stem=(x,y)=>Math.sqrt((9-4.4*(y-8)/31)**2-(x-12)**2)+.14
  mark(9,13,9.5,27,stem,1.07,denim)
  mark(9.6,29,9.73,32,stem,.79,denim)
  seam(-17,38.7,8,5.63,denim,.78)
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
 }else if(id==='weekly'){
  // Keep the masthead clear. Trace the folded edges and the three shelf lips.
  seam(-23,80.36,46,-7.88,pine,1.12)
  mark(-19,93.68,12,93.59,-7.88,.77,pine)
  for(let row=0;row<3;row++){
   const y=8+23*row,z=13-7*row
   seam(-22,y-.73,44,z+6.1,denim,.95)
   for(const x of [-11,11]){
    const front=(_,v)=>z-2+2.64/Math.cos(.13)-(v-y-12)*Math.tan(.13)
    mark(x-9,y+1.97,x+7,y+2.06,front,.84,brown)
   }
  }
 }else if(id==='box'){
  // The window sits proud of the gable. Follow each roof board separately.
  for(const sign of [-1,1]){
   mark(1*sign,105.03,32*sign,88.12,20.62,1.11,red)
   mark(sign*26.7,46,sign*26.53,84,16.1,1.03,brown)
   mark(sign*22,50,sign*21.93,81,18.62,.78,brown)
  }
  seam(-22,49.52,44,18.62,brown,1.06)
  seam(-20,82.16,40,18.62,brown,.8)
  mark(-12,87.1,16,87.18,-16.11,.93,brown)
  mark(-2.6,25,-2.42,37,4.62,.82,brown)
 }else if(id==='bike'){
  // Keep the small axle slots clear of the moving pedals.
  for(const side of [-1,1]){
   for(const x of [-36,36])mark(x-.71*side,23.73,x+.71*side,24.27,side*5.18,.54,denim)
  }
 }else if(id==='pump'){
  rim(0,0,6,16,-3,5,()=>53.4,1.14,red)
  rim(0,0,6,16,5,6,()=>53.3,1.02,red)
  seam(-18,1,36,8.61,pine,.91)
 }else if(id==='swings'){
  for(const x of [-63,63]){
   seam(x-18,24.52,36,8.61,red,1.12)
   mark(x+14,24.6,x-16,24.51,-8.61,.93,red)
  }
 }else if(id==='playTower'){
  for(const x of [-81,81]){
   seam(x-46,95.54,92,49.12,denim,1.46)
   mark(x+39,95.58,x-4,95.49,-49.12,1.32,denim)
  }
  seam(-32,96.15,64,35.12,brown,1.23)
  for(const i of [2,4,7])seam(-103,12*i-1,44,106.12-i*6.5,red,1.06)
 }else if(id==='climber'){
  for(const x of [-68,68]){
   mark(x-.32,75,x-.58,93,65.61,1.09,pine)
   mark(x-.51,95,x-.49,99,65.61,.83,pine)
  }
 }else if(id==='soccerGoal'){
  for(const x of [-108,108]){
   mark(x+.26,12,x+.56,28,3.57,1.22,denim)
   mark(x+.56,31,x+.52,36,3.57,.9,denim)
  }
 }else if(id==='dolly'){
  // Break the cardboard edge at the packing tape. Keep the label readable.
  for(const s of [-1,1]){
   mark(s*18.4,6,s*18.58,31,29.61,1.02,brown)
   mark(s*18.5,33,s*18.4,38,29.61,.68,brown)
   mark(s*18,38.3,s*4,38.17,29.61,1,brown)
   mark(s*3,39,s*3.09,23,30.61,.71,palette.sand)
  }
  seam(-17,5.88,35,29.61,brown,1.19)
  mark(9,12,14,12.22,29.61,.92,clay)
  mark(11,10,14,10.1,29.61,.72,clay)
  mark(-15.6,12,-5,11.96,30.61,.66,palette.paper)
  mark(17,38.3,-15,38.15,.39,.94,brown)
 }else if(id==='barrier'){
  // Follow each tilted plank in both directions. Stay outside the diagonal paint.
  for(const s of [-1,1])for(const cy of [25,54]){
   const face=(_,v)=>s*((68-cy)*.4+1.61/Math.cos(.36)-(v-cy)*Math.tan(.36))
   const top=cy+8.43,bottom=cy-7.34
   mark(-50*s,top,12*s,top+.04,face,.75,clay)
   mark(17*s,top,49*s,top-.06,face,.54,clay)
   mark(-49*s,bottom,-27*s,bottom+.05,face,.61,brown)
   mark(-23*s,bottom,50*s,bottom-.06,face,.86,brown)
  }
 }else if(id==='steam'||id==='bollard'){
  // Both posts use the same sixteen-sided sleeve. Match the facets even
  // at low detail so the broken rings never drift off their surface.
  const vent=id==='steam'
  for(const start of [-3,5]){
   if(vent){
    for(const y of [19,47,75]){
     rim(0,0,11,16,start,4,()=>y+.14,.96,clay)
     rim(0,0,11,16,start+5,2,()=>y-.08,.69,clay)
    }
   }else{
    rim(0,0,11,16,start,5,()=>60.68,1.12,pine)
    rim(0,0,7.3,16,start,3,()=>54.42,.82,palette.yellow)
    rim(0,0,7.3,16,start+4,3,()=>48.6,.74,palette.yellow)
   }
  }
 }else if(id==='worksite'){
  // A few chips on the covered walkway and a broken edge on the concrete.
  seam(-261,134,137,193.2,pine,2.4)
  mark(64,141,98,142,193.2,1.8,pine)
  seam(-91,243,148,93.18,palette.sand,2)
 }else if(tree){
  // Dry bark fragments below the forks, never on the leaves.
  const plane=id==='plane'||id==='sycamore'||id==='ginkgo'
  const surface=(x,y)=>{
   if(plane&&y>47){
    const t=(y-47)/48
    return 1-4*t+Math.sqrt((14-2*t)**2-(x+3-6*t)**2)
   }
   const t=plane?(y+3)/50:y/83
   const cx=plane?-3*t:-5*t,cz=plane?t:3*t,r=plane?17-3*t:15-4.5*t
   return cz+Math.sqrt(r*r-(x-cx)**2)
  }
  mark(-7,24,-7.6,34,surface,1.8,brown)
  mark(-7.5,37,-7.8,41,surface,1.2,brown)
  mark(3,49,3.6,57,surface,1.6,brown)
  mark(3.4,59,3.1,62,surface,.91,brown)
 }else if(id==='guard'){
  // Broken lower edge of the rails, on both sidewalk approaches.
  for(const s of [-1,1]){
   for(const x of [-65,7]){
    const edge=(u,v)=>mark(s*u,30.5,s*v,30.33,s*35.52,.94,pine)
    edge(x,x+21);edge(x+24,x+31)
   }
  }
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
  // Cast lip, foot and outlet plates. Track the facets around the body
  // so the broken seams stay attached from either side of the street.
  for(const start of [-4,8]){
   rim(0,0,13.6,24,start,6,i=>37.64+.1*Math.sin(i),1.15,red)
   rim(0,0,13.6,24,start+7,3,()=>37.7,.76,red)
   rim(0,0,13.55,24,start+1,8,()=>3.1,.97,red)
  }
  for(const [x,z] of [[1,0],[-1,0],[0,1]]){
   const tint=new T.Color(red)
   let prev
   for(let i=0;i<=10;i++){
    const a=i*Math.PI/9+.18,r=6.35+z
    const u=x*18.08+z*r*Math.cos(a),v=25-r*Math.sin(a),w=z*18.08-x*r*Math.cos(a)
    const t=i===0?.28:i===10?.14:.45+.08*Math.sin(i)
    const row=[-t,t].map(d=>[u+z*d*Math.cos(a),v-d*Math.sin(a),w-x*d*Math.cos(a),u,v,w,tint])
    if(prev)for(const q of [prev[0],row[0],prev[1],prev[1],row[0],row[1]])strokes.vertex(...q)
    prev=row
   }
  }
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
  const pot=id==='pot',r=pot?27:37,y=pot?28:38,tint=pot?clay:brown
  for(const start of [-4,6]){
   rim(0,0,r,20,start,5,()=>y,1.42,tint)
   rim(0,0,r,20,start+6,2,()=>y+.14,.82,tint)
  }
  const body=(x,h)=>Math.sqrt(((r-2)*(.76+.24*(h-1)/y))**2-x*x)+.12
  mark(-10,9,-11,17,body,1.45,tint)
  mark(-11,19,-11.4,22,body,.94,tint)
 }else if(id==='planter'){
  for(const s of [-1,1]){
   seam(-42,27,82,s*19.12,clay,1.55)
   mark(-44*s,12,-43.5*s,20,s*19.12,1.25,clay)
   mark(26*s,8,39*s,8.25,s*19.12,.89,clay)
  }
 }
 else if(id==='pay')seam(-9,45,18,11.64,denim)
 else if(id==='cone')mark(-1,8,-.6,14,(_,y)=>15-(y-4)*3.8/13+.05,.8,clay)
 else if(id==='trafficBarrel')mark(-1,38,-.6,45,(_,y)=>19.5-(y-35)*.5/13+.08,1,clay)
 else if(id==='rack'){
  for(const x of [-23,23])mark(x,22,x+.1,28,3.07,.86,denim)
 }else if(['lamp','globe','lantern','parkLight','meter'].includes(id)){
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
