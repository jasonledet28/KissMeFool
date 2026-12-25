// One reader per route. Walk with the street cast, outside the mission registry.
// Use a local sequence so adding to this cast never changes the seeded city.
function addReaders(data){
 const rows=[],places=[]
 let seed=7041
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 function strip(alongX,line,side,lo,hi){
  const row=[],fixed=line+side*(alongX?SW_OFF_S:SW_OFF_A)
  for(let s=lo+random()*2;s<hi;s+=3.5+random()*1.7)
   row.push({x:alongX?s:fixed,z:alongX?fixed:s,alongX,side})
  if(alongX&&fixed===START.z&&lo<START.x&&hi>START.x)rows.unshift(row)
  else rows.push(row)
 }
 for(const side of [-1,1]){
  for(const z of SZ)for(let i=1;i<AVE.length;i++)strip(true,z,side,AVE[i-1]+9,AVE[i]-9)
  for(const x of AVE)for(let i=1;i<SZ.length;i++)strip(false,x,side,SZ[i-1]+7,SZ[i]-7)
 }
 // Spread the cast across both street and avenue sidewalks. Start near
 // Montgomery Place, then interleave the other blocks before reusing a row.
 const reserved=[START,...data.actors,...(globalThis.RIDES||[])]
 const first=rows[0]
 // Shuffle the remaining sidewalks without repeating a route.
 for(let i=rows.length-1;i>1;i--){
  const j=1+Math.floor(random()*i)
  ;[rows[i],rows[j]]=[rows[j],rows[i]]
 }
 first.sort((a,b)=>Math.abs(a.x-START.x-5)-Math.abs(b.x-START.x-5))
 for(const row of rows){
  if(places.length===readerCount)break
  while(row.length){
   const [q]=row.splice(row===first?0:Math.floor(random()*row.length),1),{x,z,alongX,side}=q
   if(isRoad(x,z)||people.some(o=>Math.hypot(x-(o.alongX?o.s:o.fixed),z-(o.alongX?o.fixed:o.s))<1.5)||reserved.some(o=>Math.hypot(x-o.x,z-o.z)<2.5)||places.some(o=>Math.hypot(x-o.x,z-o.z)<6))continue
   if(blocked(x,z,.45)||[-1,1].some(d=>[1,2,3.4].some(step=>blocked(x+(alongX?d*step:0),z+(alongX?0:d*step),.3))))continue
   const id=places.length,reader=readerParts(id,data.readers),ch=readerHeads[reader.head]
   const m=charSprite(ch)
   m.name='Reader '+(id+1)
   Object.assign(m.userData,{reader,readerId:id})
   m.position.set(x,surfaceY(x,z),z);scene.add(m)
   const p={m,ch:'reader-'+id,alongX,fixed:alongX?z:x,s:alongX?x:z,dir:random()<.5?-1:1,
    v:.82+.28*random(),ph:random()*TAU,col:{x,z,r:.22}}
   sidewalkPeople.push(p);places.push(p)
   break
  }
 }
 window.readerNear=(x,z)=>places.some(p=>(x-p.col.x)**2+(z-p.col.z)**2<.57**2)
 return places
}
