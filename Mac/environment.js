// Apply saved edits to original parcel keys before colliders and mission targets are built.
const playProps=new Map(),playTrees=[]
if(!window.labEditBridge&&!window.labWorld){
 try{
  const preview=JSON.parse(localStorage.getItem('laces.preview.world')||'null')
  window.labWorld=preview?.world??preview // older previews stored only the world
  window.previewScales=preview?.placementScales
 }catch{}
}
const labEdits=Object.values(window.labWorld||{}).filter(o=>!o.artId);
{
 const parcelIds=new Map(mapBase.lots.map((q,index)=>[mapKey(q.x,q.z),'B'+index]))
 for(const l of lots)l.editId=parcelIds.get(l.source)
 const source=new Map(lots.map(l=>[l.source||mapKey(l.x,l.z),l]));
 for(const o of labEdits.filter(o=>o.layer==='Buildings')){
  const l=source.get(o.source);if(!l)continue;
  if(o.extra){if(!o.deleted)lots.push({...l,x:o.x,z:o.z,editId:o.id})}
  else if(o.deleted)lots.splice(lots.indexOf(l),1);
  else {l.x=o.x;l.z=o.z}
 }
}
// NEXT STAGE
{
 const trees=mapBase.trees.map((o,index)=>({...o,index,id:'T'+index,layer:'Trees'}));
 for(const o of labEdits.filter(o=>o.layer==='Trees')){
  if(o.extra)trees.push(o);else if(o.index<trees.length)trees[o.index]=o;
 }
 for(const o of trees)if(!o.deleted){treeSpots.push([o.x,o.z]);treeType.push(o.v);playTrees.push(o)}
}
// NEXT STAGE
{
 const edits=new Map(labEdits.filter(o=>o.layer==='Props'&&!o.extra).map(o=>[o.source,o]));
 const place=(v,o,foot)=>{
  if(o.deleted)return;
  const {x,z,ry,h}=o;
  if(v==='subway')foot={hx:1.4,hz:.15};
  const fi={x,z,ry,h},solid=foot.hx||foot.r?{x,z,...foot}:null;
  (FI[v]??=[]).push(fi);playProps.set(fi,{o,solid});
  if(v==='hydrant')hydrantSpots.push([x,z,o.id]);
  if(solid)solids.push(solid);
 };
 let propIndex=-1;
 for(const [v,list] of Object.entries(mapBase.props))for(const p of list){
  const index=++propIndex;
  if(p.deleted)continue;
  const o=edits.get(v+':'+mapKey(p.originalX??p.x,p.originalZ??p.z));
  if(!o)place(v,{...p,index,id:'P'+index,layer:'Props',v,ry:p.ry||0,source:v+':'+mapKey(p.originalX??p.x,p.originalZ??p.z),r:p.foot.r??.2},p.foot);
  else place(o.v,o,o.editFoot??(o.v===v&&p.originalX==null&&p.foot.hx&&o.r===.2?p.foot:{r:o.r}));
 }
 for(const o of labEdits)if(!o.deleted){
  if(o.layer==='Props'&&o.extra)place(o.v,o,o.editFoot??{r:o.r});
  if(o.layer==='Collision')solids.push({x:o.x,z:o.z,hx:o.w/2,hz:o.d/2});
 }
}
function furnFacing(x,z,ry){
  if(ry)return ry;
  let ds=1e9,sz=0;for(const v of SZ)if(Math.abs(z-v)<ds){ds=Math.abs(z-v);sz=v}
  let da=1e9,ax=0;for(const v of AVE)if(Math.abs(x-v)<da){da=Math.abs(x-v);ax=v}
  return ds<=da?(z>sz?Math.PI:0):(x>ax?-Math.PI/2:Math.PI/2);
}
// Preserve the seeded world layout after moving street furniture into the catalog.
eachBlock(()=>{for(let corner=0;corner<4;corner++)rnd()})
