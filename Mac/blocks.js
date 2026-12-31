// Original catalog and v1 scene backups use the 106.9-unit grid.
// Keep the curb strips rigid so a lamp, its tree guard and the crosswalk stay aligned.
const blockCut=4*4.3
// The closed slip road on the north side of Carroll, east of Seventh.
const BRIDGE_RAMP={x:-89.758,half:2.4}
// Preserve the original park row independently of changes to the city RNG.
// Reserve the two trees carrying the nest and cabin as fixed story anchors.
const parkRowTrees=(()=>{
 let state=2138291381
 const next=()=>{const u=(state-1)/2147483646;state=state*16807%2147483647;return u}
 return Array.from({length:40},(_,i)=>{
  const u=next(),z=(next()*2-1)*140,x=(z<-51.65?76.75:92.85)+1.5+u*2.5
  return {id:'T'+(900000+i),index:900000+i,layer:'Trees',v:(i*3)%7,x,z,parkSize:(2.5+next()*.4)/2}
 })
})()
const parkAnchor=o=>o.index===900011||o.index===900031
// Keep the original stained-glass scale. Remove one 99-unit bay per wing.
const meetingFront=800-2*99
const meetingWidth=30/1.4*meetingFront/800
const meetingScale=.68
// Remove two 108-unit side bays while keeping the front threshold in place.
const meetingSide=800-2*108
const meetingDepth=33/1.4*meetingSide/800
const meetingInset=(33/1.4-meetingDepth)*meetingScale/2
function upgradeMeetingHome(o){
 if(o&&Math.abs(o.d-33/1.4*meetingScale)<1e-6){
  o.z+=meetingInset*(o.editScale??1)
  o.d=meetingDepth*meetingScale
 }
}
// Stable parcel outside the procedural lot sequence. Keep existing building IDs intact.
const meetingHomeId='B900000'
function meetingHomeParcel(eighth){
 return {id:meetingHomeId,layer:'Buildings',kind:'meetingHome',source:'meetingHome',tint:0xb6a698,
  x:eighth+7.95+15/1.4,z:-6.1-16.5/1.4+meetingInset,w:meetingWidth*meetingScale,d:meetingDepth*meetingScale}
}
// Keep IDs outside the procedural lot sequence. The original shoreline
// index stays fixed even where the canal has removed houses.
function landmarkParcels(ave){
 const mid=(ave[0]+ave[1])/2
 const landmark=(id,kind,name,x,z,w,d,tint,nz=1)=>({id,kind,name,source:kind,layer:'Buildings',x,z,w,d,tint,nx:0,nz})
 return [
  landmark('B900001','school','PS 112',mid,23.375,43.6*(1/1.4),21.6*(1/1.4),0xcb9864,-1),
  landmark('B900002','cinema','Prospect Cinema',35,-66.65,10,8,0xba785c),
  landmark('B900004','arcade','Arcade',50,-66.65,10,8,0x475364),
  landmark('B900003','arena','More-Plays Center',mid+13.55,-84,30,24,0xae6546)
 ]
}
function waterfrontParcel(l){
 return {...l,id:'B'+(910000+l.yardIndex),layer:'Buildings',source:'waterfront'+l.yardIndex}
}
// The fence belongs to the original lot, independently of the movable home.
// Use one slot per bay and leave room between runs for future additions.
function meetingFencePanels(eighth){
 const panels=[],home=meetingHomeParcel(eighth),left=eighth+6.85,front=-5
 function run(slot,x,z,angle,length){
  const count=Math.round(length/1.28),railWidth=length/count
  for(let i=0;i<count;i++){
   const offset=(i+.5)*railWidth,fixtureSlot=slot+i
   panels.push({id:'f1ed0000-0000-4000-8000-'+fixtureSlot.toString(16).padStart(12,'0'),
    fixtureSlot,layer:'Props',extra:true,tone:3,artId:'stoneFence',r:.14,
    x:x+(angle?0:offset),z:z-(angle?offset:0),editAngle:angle,
    railWidth,railHeight:.75,railDepth:1/56,railLift:.07})
  }
 }
 run(176000,left,front,0,home.x-1.54-left)
 run(176100,home.x+1.54,front,0,15/1.4-1.54)
 run(176200,left,front,90,1.1+33/1.4)
 return panels
}
function compactX(x,z){
 const west=-143.8,middle=-36.9,east=70
 if(x<=west+7)return x+2*blockCut
 if(x>=east-7)return x
 const a=x<middle?west:middle,b=x<middle?middle:east
 const t=Math.min(1,Math.max(0,(x-a-7)/(b-a-14)))
 return x+blockCut*((a===west?2:1)-t)
}
function compactCatalog(c){
 // Stable World Editor parcel IDs. Keep delivery, gallery and story doors in place.
 const stores={
  44:'earlyCup',45:'bagel',46:'bagBakery',47:'barber',50:'books',51:'cycleFix',52:'tireShop',53:'deli',
  88:'bodega',89:'toolsShop',90:'soda209',91:'records',94:'pizza',95:'electronics',96:'books',97:'midCup',
  117:'antiqueShop',118:'vintageShop',119:'plants',120:'socksShop',125:'iceShop',126:'skateShop',127:'burgerShop',128:'petShop',
  335:'gallery',336:'puppetStage',337:'artShop',338:'comicShop',343:'toysShop',344:'laundro',345:'instrumentShop',346:'lateCup'
 }
 for(const [i,shop] of Object.entries(stores))if(c.lots[i]?.shop)c.lots[i].shop=shop
 // The closest Carroll Street facade to the More-Plays Center doors.
 // Keep the address, parcel key and service lane independent of the store.
 if(c.lots[69])Object.assign(c.lots[69],{kind:'shop',shop:'sole',stoop:false,h:c.lots[96]?.h??10})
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
 // Set the entire railing behind the curb and clear the approach.
 // Saved overrides still resolve against the original station and tree IDs.
 for(const stop of c.props.subway||[])if(stop.z===-49.75)stop.z=-50.7
 if(c.trees[15]?.v===3&&c.trees[15].z===-50)c.trees[15].z=-54
 // Keep the Engine 3 bay clear. User placements override this stock position.
 if(c.trees[37]?.v===6&&c.trees[37].z===-3.25)c.trees[37].x=-86.72
 // Clear two stock trees at the bridge slip road. Keep their IDs so
 // edited placements still override the catalog in both views.
 for(const tree of c.trees)if(tree.z===-50&&Math.abs(tree.x-BRIDGE_RAMP.x)<BRIDGE_RAMP.half+.4)tree.deleted=true
 // Retire the street trees in front of Prospect Cinema in both views.
 // Keep their slots so saved positions and later IDs survive.
 for(const tree of c.trees)if(Math.abs(tree.x-35)<5.5&&Math.abs(tree.z+46.75)<4)tree.deleted=true
 // Leave both municipal entrances clear without re-keying saved street furniture.
 for(const lamp of c.props.lampA||[])if(Math.abs(lamp.x-cityPool.x)<.01&&[49.75,90.5].includes(lamp.z)){
  const foot=c.solids?.find(s=>s.x===lamp.x&&s.z===lamp.z)
  lamp.originalX=lamp.x
  lamp.x+=lamp.z<cityPool.z?-4.65:4.65
  if(foot)foot.x=lamp.x
 }
 for(const t of c.trees)if(Math.abs(t.x-cityPool.x)<3&&[50,90.25].includes(t.z)){
  const foot=c.solids?.find(s=>s.x===t.x&&s.z===t.z)
  t.x=cityPool.x+Math.sign(t.x-cityPool.x)*3.52
  if(foot)foot.x=t.x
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
 for(const [i,l] of c.edge.entries())l.yardIndex=i
 c.edge=c.edge.filter(l=>!canalParcel(l))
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

// One project default per model in both editors. Snapshot dimensions by
// value so later individual edits cannot mutate the default or undo history.
function placementKey(o){
 if(o.layer==='Ground')return 'ground:'+o.finish
 if(o.layer==='Collision')return 'collision'
 if(o.layer==='Characters')return actorSizeKey(o)
 if(o.edition!=null)return 'newsBox'
 if(o.layer==='Trees'&&!o.parkSize&&o.v===1)return 'guardedPear'
 return o.artId??o.id
}
function actorSizeKey(o){return o.part?'actor:part:'+o.part:'actor:cast:'+o.who}
function validPlacementSize(model,value){
 if(typeof model!=='string')return false
 if(model.startsWith('actor:'))return /^actor:(part:.+|cast:\d+)$/.test(model)&&Number.isFinite(value)&&value>=.4&&value<=5
 if(model==='collision'||model.startsWith('ground:')){
  return (model==='collision'||Object.hasOwn(groundStyles,model.slice(7)))&&
   [value?.w,value?.d].every(n=>Number.isFinite(n)&&n>=(model==='collision'?.1:.5)&&n<=60)
 }
 return (['newsBox','guardedPear'].includes(model)||Object.hasOwn(streetKit.defs,model))&&Number.isFinite(value)&&value>=.5&&value<=2
}
function placementSizeFor(sizes,o){
 const key=placementKey(o)
 const size=sizes?.[key]
 if(o.layer==='Ground'||o.layer==='Collision'){
  const {w,d}=size??(o.layer==='Ground'?groundStyles[o.finish]:{w:2,d:2})
  return {w,d}
 }
 return size??1
}
function samePlacementSize(a,b){return a===b||typeof a==='object'&&a?.w===b?.w&&a?.d===b?.d}

// Keep the watch and editor on the same footprint as the navigable pier.
function carouselPier(fence){
 const p={z:-17.16,neck:2.09,half:9.5,run:12,walk:4,reach:25.08}
 p.x=fence-p.run-p.half
 return p
}
function carouselPierMap(rect,p){
 const {x,z,half,neck,run,walk,reach}=p,slab='#d8cfbc'
 for(const at of [z-reach,z,z+reach])rect(x+half,at-neck,run+1,2*neck,slab)
 rect(x+half,z-reach-neck,walk,2*(reach+neck),slab)
 rect(x-half,z-half,2*half,2*half,slab,1)
 rect(x-5.5,z-5.5,11,11,'#3c635d',1)
}
// Four rowhouse bays, from the 1st Street sidewalk through to 2nd.
const cityPool={x:-64.55,z:70.125,half:2*(106.9-blockCut-37.9)/12,depth:18.475,
 level:3.44,lift:.105,waterDrop:.066,front:16.65,gate:1.3,waterX:5.4,waterZ:11.65,offset:-1.35}
function poolInset(x,z){
 return Math.min(cityPool.waterX-Math.abs(x-cityPool.x),cityPool.waterZ-Math.abs(z-cityPool.z-cityPool.offset))
}
function poolParcel(o){
 return Math.abs(o.x-cityPool.x)<cityPool.half&&Math.abs(o.z-cityPool.z)<cityPool.depth-1.2
}
function poolBarriers(){
 const {x,z,half,front,gate,waterX,waterZ,offset}=cityPool
 // The buoys divide the lap lanes from the shallow spray area.
 const boxes=[{x:x-waterX/2,z:z+offset,hx:waterX/2,hz:waterZ}]
 for(const side of [-1,1]){
  boxes.push({x:x+2.6,z:z+offset+side*6,hx:.6,hz:.6},
   {x:x+waterX,z:z+offset+side*7.5,hx:.29,hz:.31})
  boxes.push({x:x+side*(8.4+gate)/2,z:z+front-1.25,hx:(8.4-gate)/2,hz:1.25},
   {x:x+side*(half-.14),z:z-.8,hx:.06,hz:17},
   {x:x+side*(half+1.48)/2,z:z-17.8,hx:(half-1.72)/2,hz:.06})
 }
 return boxes
}
function cityPoolMap(rect){
 const {x,z,half,depth,waterX:w,waterZ:d,offset,front,gate}=cityPool
 rect(x-half,z-depth,2*half,2*depth,'#ebd9b4')
 rect(x-w-.46,z+offset-d-.46,2*w+.92,2*d+.92,'#f8bc52',.7)
 rect(x-w,z+offset-d,2*w,2*d,'#5ac8df',.45)
 rect(x,z+offset-d,w,2*d,'#8adfcf')
 for(let i=0;i<4;i++)rect(x-w+.62+1.34*i,z+offset-d+1,.28,2*d-2,'#247a99')
 for(const s of [-1,1]){
  rect(x+2.6,z+offset+s*6-.5,1,1,'#fff9dc',.5)
  rect(x+(s<0?-8.4:gate),z+front-2.5,8.4-gate,2.5,'#b45d42',.35)
 }
}
// Market canal. Preserve every original catalog index so old saves still
// address the same buildings, trees, yards and props.
const canal={x:10.0416666667,half:3.2,walk:3,head:100.5,foot:116.875,span:1.5,street:140.25,road:4.9,mouth:163}
canal.left=canal.x-canal.half
canal.right=canal.x+canal.half
function canalParcel(l){
 return Math.abs(l.x-canal.x)<6.2&&[104.95,128.8,151.7].some(z=>Math.abs(l.z-z)<.01)
}
function canalWater(x,z){
 return Math.abs(x-canal.x)<canal.half&&z>canal.head&&z<=canal.mouth&&
  Math.abs(z-canal.foot)>canal.span&&Math.abs(z-canal.street)>canal.road
}
function canalMap(rect,paper,water,road){
 const {left,half,walk,head,foot,span,street,road:r,mouth}=canal
 rect(left-walk,head-2,2*(half+walk),mouth-head+2,paper)
 rect(left,head,2*half,mouth-head+.3,water)
 rect(left-.8,foot-span,2*half+1.6,2*span,'#b57748')
 rect(left-walk,street-r,2*(half+walk),2*r,paper)
 rect(left-walk,street-2.75,2*(half+walk),5.5,road)
}

// Only seed the saved canal clearing. A later move or deletion is permanent.
function installCanalCondo(p){
 if(p.canalCondoAdded||!['B416','B417','B419','B421'].every(id=>p.world?.[id]?.deleted))return
 const id='c0ad0000-0000-4000-8000-000000000241'
 const x=23.65,z=128.8
 if(Object.values(p.world).some(o=>o.layer==='Buildings'&&!o.deleted&&
   Math.abs(o.x-x)<6+o.w*(o.editScale||1)/2&&Math.abs(o.z-z)<5+o.d*(o.editScale||1)/2))return
 p.world[id]={id,extra:true,layer:'Buildings',artId:'canalCondo',tone:3,turn:0,x,z,w:12,d:10,editScale:1}
 p.canalCondoAdded=true
}
