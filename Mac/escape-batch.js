// Consume the pen's freshly flattened fire escape triangles before any mesh
// is uploaded. Keep both the palette and triangle order at each face intact.
function batchEscape3(T,group,batches){
 for(const back of [false,true]){
  const positions=[],colors=[],indices=[],curves=[]
  for(const part of batches.values()){
   if(part.back!==back)continue
   const {p}=part,c=new T.Color(part.color),base=positions.length
   if(part.curves)for(const {start,pattern} of part.curves){
    curves.push({start:indices.length+start,pattern})
   }
   // A single seven-sided rail or step fits in 24 unique vertices. A short
   // lookback reuses its corners without hashing strings or welding colors.
   for(let i=0;i<p.length;i+=3){
    const x=p[i],y=p[i+1],z=p[i+2],limit=Math.max(base,positions.length-72)
    let j=positions.length-3
    while(j>=limit&&(positions[j]!==x||positions[j+1]!==y||positions[j+2]!==z))j-=3
    if(j<limit){
     j=positions.length
     positions.push(x,y,z)
     colors.push(c.r,c.g,c.b)
    }
    indices.push(j/3)
   }
  }
  if(!indices.length)continue
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  if(curves.length&&typeof detailControl!=='undefined')detailControl.bind(geo,curves)
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:back?T.BackSide:T.FrontSide})
  group.add(new T.Mesh(geo,mat))
 }
 return group
}
