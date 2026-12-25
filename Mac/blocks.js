// Original catalog and v1 scene backups use the 106.9-unit grid.
// Keep the curb strips rigid so a lamp, its tree guard and the crosswalk stay aligned.
const blockCut=4*4.3
function compactX(x,z){
 const west=-143.8,middle=-36.9,east=70
 if(x<=west+7)return x+2*blockCut
 if(x>=east-7)return x
 const a=x<middle?west:middle,b=x<middle?middle:east
 const t=Math.min(1,Math.max(0,(x-a-7)/(b-a-14)))
 return x+blockCut*((a===west?2:1)-t)
}
function compactCatalog(c){
 const avenues=[-143.8,-36.9,70]
 const width=(106.9-blockCut-37.9)/12
 // Keep original indices, including retired slots, so saved IDs never change owners.
 for(const l of c.lots){
  l.oldX=l.x
  const a=l.x<avenues[1]?0:1
  if(!l.nz||l.deleted){
   l.x+=blockCut*(2-avenues.reduce((i,x,j)=>Math.abs(x-l.x)<Math.abs(avenues[i]-l.x)?j:i,0))
   continue
  }
  const edge=avenues[a]+18.95,k=Math.round((l.x-edge)/l.w-.5)
  // Preserve driveways and take two houses off each side of the school.
  const cuts=!a&&l.z>0&&l.z<46.75?[2,3,12,13]:[6,8,10,13]
  if(cuts.includes(k)){l.deleted=l.retired=true;continue}
  l.w=width
  l.x=edge+blockCut*(2-a)+width*(k-cuts.filter(i=>i<k).length+.5)
 }
 for(const obj of [...c.trees,...Object.values(c.props).flat()]){
  obj.oldX=obj.x
  obj.x=compactX(obj.x,obj.z)
 }
 // Paper stands face the walking lane from the curb. Keep the old map keys
 // so existing edits and deletions still override these default placements.
 for(const kind of ['news','free'])for(const stand of c.props[kind]||[]){
  const street=Math.round(stand.z/46.75)*46.75
  stand.originalX=stand.x
  stand.originalZ=stand.z
  // Align with the middle of the facade on the waterfront, away from either entry.
  // On the inland block leave space beside the lamp at the parcel boundary.
  if(street===93.5)stand.x-=1.04
  else if(stand.x<0)stand.x=kind==='news'?-94.88:-81.74
  stand.z=street+3.14
  stand.ry=0
  stand.foot=kind==='news'?{hx:.34,hz:.27}:{hx:.36,hz:.25}
 }
 if(c.ave)c.ave=avenues.map((x,i)=>x+(2-i)*blockCut)
 const mid=(avenues[0]+avenues[1])/2+1.5*blockCut
 const eighth=avenues[1]+blockCut,cemetery=(eighth+avenues[2])/2
 // The skate park keeps its full width. The final run only spans half a block.
 const runs=[[avenues[0]+2*blockCut+7.95,mid-15,5],[mid+15,eighth-7.95,5],[eighth+6.75,cemetery-.35,9]]
 const previous=c.edge
 c.edge=[]
 for(const [i,[left,right,count]] of runs.entries()){
  const w=(right-left)/count
  for(let j=0;j<count;j++)c.edge.push({...previous[i*7+j],x:left+(j+.5)*w,w})
 }
 return c
}

// Ground footprints are walkable finishes. Keep them separate from solids.
const groundStyles={
 grass:{name:'Grass',color:'#acc178',w:6,d:6},
 lot:{name:'Vacant lot',color:'#cfb591',w:8,d:10},
 sidewalk:{name:'Sidewalk',color:'#d7d1c4',w:8,d:2.15},
 backyard:{name:'Backyard',color:'#87ae76',w:5,d:7},
 gravel:{name:'Gravel',color:'#aeaba2',w:4,d:6}
}
const groundOptions=Object.entries(groundStyles).map(([finish,a])=>({...a,id:finish,finish,layer:'Ground'}))
function groundIcon(finish){
 const {color}=groundStyles[finish]
 const detail=finish==='sidewalk'?'<path d="M0 32H96M24 0V64M72 0V64" stroke="#928e86"/>':
 finish==='backyard'?'<path d="M38 0h20v14H38zM38 23h20v17H38zM38 49h20v15H38z" fill="#eee5d1"/>':
 '<path d="M12 16l5 -4M41 49l6 -3M67 20l4 -5M82 44l5 -3M18 40l4 -3M37 21l5 -2" stroke="#30271855" stroke-width="3" stroke-linecap="round"/>'
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 64"><rect width="96" height="64" rx="6" fill="'+color+'"/>'+detail+'</svg>'
}
