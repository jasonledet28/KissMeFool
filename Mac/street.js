const streetTabs=['Street','Buildings','Landmarks']
const streetItems=tab=>tab==='Landmarks'
 ? objectItems().filter(row=>row.group===tab).map(row=>streetKit.defs[row.id])
 : streetKit.list.filter(row=>row.layer===tab)
const streetKey='scribble.street.v1',street={block:0,frame:'brick',tone:3,cast:true,tab:'Street',id:'bagel'}
try{
 const s=JSON.parse(localStorage.getItem(streetKey))
 if(s&&[0,1,2,3].includes(s.block)&&[0,1,2,3].includes(s.tone)&&typeof s.cast==='boolean'&&streetTabs.includes(s.tab)&&Object.hasOwn(streetKit.defs,s.id))Object.assign(street,s)
}catch{}
if(!street.kits||typeof street.kits!=='object'||Array.isArray(street.kits))street.kits=structuredClone(districtDefaults)
let kitSaved=true
const frameOptions={brick:'Brick',sage:'Sage',none:'No frame',stone:'Stone'}
if(!Object.hasOwn(frameOptions,street.frame))street.frame='brick'
const tones=[0,1,2,3].map(i=>[i,streetKit.colors(i).name])
const streetSpec=(artId,tone=street.tone)=>{
 const {layer,r}=streetKit.defs[artId]
 return {layer,artId,tone,...(layer==='Buildings'?{turn:0,w:artId==='canalCondo'?12:4.3125,d:artId==='canalCondo'?10:7,kit:{frame:street.frame,...street.kits[artId]}}:{r})}
}
function buildingPage(){
 const {id,tone,kits}=street,choice=kits[id]||{},a=streetKit.defs[id],b=streetKit.building(id,choice,street.frame)
 const preview=key=>streetKit.asset(key,tone,false,false,street.frame,kits[key])
 const list=streetKit.list.filter(o=>o.wall).map(o=>`<button data-do="street-item:${o.id}" class="${o.id===id?'active':''}">${preview(o.id)}<span>${o.name}</span></button>`).join('')
 const row=(name,key,items,selected)=>`<div class=kitrow><small>${name}</small><div>${Object.entries(items).map(([value,label])=>btn(label,'street-part:'+key+'='+value,selected===value?'active':'')).join('')}</div></div>`
 const swatches=(key,items,value)=>`<div class=swatches>${[...new Set(items)].map(k=>`<button title="${k}" aria-label="${key} ${k}" aria-pressed="${value===k}" data-do="street-part:${key}=${k}" style="background:${streetKit.colors(tone)[k]}"></button>`).join('')}</div>`
 return `<div class=buildingkit>
 <div class=kitlist>${list}</div>
 <div class="card kithero"><div class=kicker>Front elevation</div><h2>${a.name}</h2>${preview(id)}
 <div class=line>${btn('Walk this block','street-walkkit','primary')}${btn('Export SVG','street-export')}</div>
 ${btn('Place in World Editor','street-place')}</div>
 <aside class="card stack"><div class=line><h2>Parts</h2>${btn('Reset building','street-resetkit')}</div>
 ${id==='canalCondo'?'<div class=kicker>Repeated parts</div>':''}
 <small>Wall</small>${swatches('wall',[a.wall,'brown','red','denim','mint','sand','green'],b.wall)}
 ${id==='canalCondo'?`
 ${row('Window bays','bay',{folded:'Angled',bow:'Bow'},b.bay)}
 <small>Floor bands</small>${swatches('band',['stone','pine'],b.band)}
 <div class=kicker>Unique parts</div>
 <small>Penthouse</small>${swatches('penthouse',['denim','pine','brown'],b.penthouse)}
 ${row('Lobby canopy','canopy',{pine:'Pine',red:'Red',off:'None'},b.canopy)}`:''}
 <small>${id==='unionMarket'?'Shutter':'Door'}</small>${swatches('door',['pine','red','yellow','denim',...(id==='library'?['brown']:[])],b.door)}
 ${b.home?row('Door & stoop','entry',{left:'Left',right:'Right'},b.entry):''}
 ${b.shop&&id!=='unionMarket'&&id!=='soda209'?row('Storefront awning','awning',{striped:'Stripe',solid:'Solid',off:'None'},b.awning):''}
 ${id==='canalCondo'?'':`
 ${row('Window frame','frame',{auto:'Street',...frameOptions},choice.frame||'auto')}
 ${id==='studio'?'':row('Window top','lintel',{flat:'Flat',arch:'Arch'},b.arch?'arch':'flat')}
 ${(b.home||b.shop)&&id!=='bay'?row('Fire escape','escape',{off:'Off',left:'Left',center:'Center',right:'Right'},b.escape):''}
 ${row('Roof','roof',{plain:'Plain',tank:'Water tower'},b.tank?'tank':'plain')}`}
 <small>${kitSaved?'Saved locally · Placed copies keep their parts.':'Storage full · Changes kept in this session only.'}</small></aside></div>`
}
function streetPage(){
 if(!streetTabs.includes(street.tab))street.tab='Street'
 const items=streetItems(street.tab)
 if(items.length&&!items.some(row=>row.id===street.id))street.id=items[0].id
 const {block,tone,tab,id}=street,item=streetKit.defs[id],wide=tab==='Street'
 const tabs=streetTabs.map(v=>btn(v,'street-tab:'+v,tab===v?'active':'')).join('')+btn('Asset Library','Asset Library')
 const choices=tones.map(([i,name])=>btn(name,'street-tone:'+i,i===tone?'active':'')).join('')
 const selection=[3,0,1,2].map(i=>btn(streetKit.streets[i][0],'street-block:'+i,i===block?'active':'')).join('')
 const cards=tab==='Buildings'?'':items.map(v=>`<button class="${v.id===id?'active':''}" data-do="street-item:${v.id}">${streetKit.asset(v.id,tone)}<span>${v.name}</span></button>`).join('')
 return `<header><div><div class=kicker>Park Slope　 /　 v${labBuild}</div><h1>Street Study</h1></div><div class=line>${tabs}</div></header>
 <div class="line streetbar"><div class=line>${wide?selection:'<h2>'+tab+' · '+items.length+'</h2>'}</div><div class=line>${choices}</div></div>
 ${wide?`<div class=streetscape>${streetKit.scene(block,tone,street.cast,street.frame,street.kits)}</div>
 <div class=line><div class=line>${btn(street.cast?'Hide cast':'Show cast','street-cast')}${btn('Export SVG','street-export')}</div><div class=line>${'<small>Window frame</small>'+Object.entries(frameOptions).map(([key,label])=>btn(label,'street-frame:'+key,key===street.frame?'active':'')).join('')}${btn('Walk this block','street-play','primary')}</div></div>`:
 tab==='Buildings'?buildingPage():`<div class=streetgrid><div class="streetcards landmarkcards">${cards}</div><aside class="card stack"><div class=kicker>${tab}</div><h2>${item.name}</h2>${streetKit.asset(id,tone)}<small>${item.w} × ${item.h} drawing units</small>${!item.wall&&!streetKit.groundArt.has(id)?btn('Review in 3D','street-review','primary'):''}${btn('Place in World Editor','street-place')}${btn('Export SVG','street-export')}</aside></div>`}
 `
}
function streetAction(op,value){
 const {block,tone,id,tab}=street
 if(op==='street-walkkit'){playtest('street');return}
 if(op==='street-resetkit')delete street.kits[id]
 if(op==='street-part:'+value){
  const [key,v]=value.split('=')
  const parts=street.kits[id]={...street.kits[id]}
  if(v==='auto')delete parts[key];else parts[key]=v
 }
 if(op==='street-review'){obj3.id=id;obj3.batch=false;obj3.match=true;obj3.zoom=100;window.labPage('3D Object Study');return}
 if(op==='street-play'){playtest('street');return}
 if(op==='street-export'){
  const wide=tab==='Street'
  const src=wide?streetKit.scene(block,tone,street.cast,street.frame,street.kits):streetKit.asset(id,tone,false,false,street.frame,street.kits[id])
  window.download(new Blob([src],{type:'image/svg+xml'}),(wide?streetKit.streets[block][0]:id)+'-'+tones[tone][1]+'.svg');return
 }
 if(op==='street-place'){
  category=streetKit.shelfGroup(streetKit.defs[id]);query='';paletteScroll=0
  window.labPage('World Editor');pendingTool=palette().findIndex(o=>o.artId===id);draw();return
 }
 if(op==='street-tab:'+value){
  street.tab=value
  const items=streetItems(value)
  if(items.length&&!items.some(row=>row.id===id))street.id=items[0].id
 }
 if(op==='street-block:'+value)street.block=+value
 if(op==='street-tone:'+value)street.tone=+value
 if(op==='street-item:'+value)street.id=value
 if(op==='street-frame'&&Object.hasOwn(frameOptions,value))street.frame=value
 if(op==='street-cast')street.cast=!street.cast
 try{localStorage.setItem(streetKey,JSON.stringify(street));kitSaved=true}catch{kitSaved=false}
 draw()
}
function streetDemo(data){
 const selectedKit=street.tab==='Buildings'
 const block=selectedKit?streetKit.streets.findIndex(([,ids])=>ids.includes(street.id)):street.block
 fillStreet(data,Math.max(0,block),block<0?street.id:null)
 if(selectedKit){
  const lot=Object.values(data.world).find(o=>o.artId===street.id&&!o.deleted)
  if(lot){data.start.x=lot.x;data.focus.x=lot.x}
 }
}
function fillStreet(data,block,feature=null){
 const ids=[...streetKit.streets[block][1],'tile']
 if(feature)ids[2]=feature
 data.world={};data.mode='scene';data.streetPreview=true;data.windowFrame=street.frame;data.rain=0
 const put=(name,x,z,over={})=>{
  const id=crypto.randomUUID()
  data.world[id]={...streetSpec(name),x,z,id,extra:true,...over}
  if(over.guarded)data.cornerStudy.guard=id
 }
 const lots=[]
 for(const o of baseMap.values()){
  if(o.deleted||Math.abs(o.x-start.x)>13)continue
  if(o.layer==='Buildings'&&Math.abs(o.z+11.45)<.1)lots.push(o)
  else if(!['Trees','Props'].includes(o.layer)||(Math.abs(o.z+4)>1.9&&Math.abs(o.z-3.25)>1.1))continue
  data.world[o.id]={...o,deleted:true}
 }
 lots.sort((a,b)=>a.x-b.x).forEach((o,i)=>{
  if(feature==='canalCondo'&&i>=1&&i<=3){
   if(i===2)put(feature,o.x,o.z)
   return
  }
  if(ids[i])put(ids[i],o.x,o.z,{d:o.d})
  else {put('plane',o.x,o.z+3);put('fence',o.x,o.z+5)}
 })
 const center=(lots[2].x+lots[3].x)/2
 data.cornerStudy={x:center,tone:street.tone,block}
 if(block===3){
  const x=center
  data.start={x,z:1.68};data.focus={x,z:-6}
  put('plane',x-5.65,-3.6,{r:.62,guarded:true})
  put('bench',x-1.2,-5.54,{r:0})
  put('hydrant',x+2.9,-3.39)
  put('ginkgo',x+6.6,-3.48)
  put('pear',x-10.1,-3.72)
  data.actors=street.cast?[[5,-1.91,-4.02,1],[3,.37,-4.49,7],[7,4.43,-4.36,7]].map(([who,dx,z,dir],i)=>({who,id:crypto.randomUUID(),name:cast[who],x:x+dx,z,act:'Idle',dir,height:who===3?1.24:1.65,lines:['Race you to the top step!','The oranges just came in.','Watch the pigeon by the curb.'][i],target:''})):[]
  return
 }
 const c=lots[2].x
 data.start={x:c,z:1.85};data.focus={x:c,z:-6}
 const props=[
  [['bike',-7],['board',-5],['lamp',-3.08,-4.7],['hydrant',4],['bench',7.45,-5.5,{r:0}],['pear',10],['plane',-9.65,-3.6,{r:.62,guarded:true}]],
  [['blossom',-8.3,-3.5],['cart',-5,-3.65],['post',-3.35,-4.95],['news',-2],['tub',4.6,-5.25],['planter',6.4,-5.5],['ginkgo',8,-3.6,{r:.62,guarded:true}]],
  [['subway',-7.25],['box',-5],['bench',0,-5.5,{r:0}],['lamp',2],['ball',4],['tubing',5,-5.5],['spruce',8,-3.55],['plane',-9.85,-3.6,{r:.62,guarded:true}]]
 ]
 for(const [id,dx,z=-3.2,over] of props[block])put(id,c+dx,z,over)
 data.actors=street.cast?[[0,[-1.45,-.48,-1.6][block]],[3,[.1,.76,-.15][block]],[7,[2.7,2.5,1.12][block]]].map(([who,dx])=>({who,id:crypto.randomUUID(),name:cast[who],x:c+dx,z:-4.05,act:'Idle',dir:0,height:who===3?1.25:1.65,lines:'See you on the block!',target:''})):[]
}
