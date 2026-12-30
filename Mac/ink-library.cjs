// Generate editable PNG layers from the same neutral poses used by Animation Lab.
const birdPose=require('./bird-layers.cjs')
const fs=require('node:fs'),os=require('node:os'),{execFileSync}=require('node:child_process')
const root=fs.mkdtempSync(os.tmpdir()+'/scribble-ink-')
const {cast,rig,svg,G,defaults,viewKeys,residents,partFamily,P,E,shoe,palmPath,palmFolds,gripPath,gripFolds}=Function(fs.readFileSync('Animation-Lab.html','utf8').split('<script>')[1].split('</script>')[0]+fs.readFileSync('Mac/study-art.js','utf8')+'\n'+fs.readFileSync('Mac/residents.js','utf8')+';return {cast,rig,svg,G,defaults,viewKeys,residents,partFamily,P,E,shoe,palmPath,palmFolds,gripPath,gripFolds}')()
// Keep 2.4 keys valid when the painter's order changes in a later build.
const {prior,keys,old,v25}=require('./ink-compat.json')
const hands207=require('./ink-hands-207.json')
const templates={},stock={},all=[],images=new Map()
// Retain the original paths in a separate editor-only resource. Both render
// passes rasterize 480 units at 2x before measuring the crop in PNG pixels.
const vectors={},talkVectors={}
function croppedVector(drawing,[x,y,w,h]){
 const source=svg('','0 0 480 480',960,960).slice(0,-6)
 if(!drawing.startsWith(source)||!drawing.endsWith('</svg>'))throw Error('Unexpected part viewport')
 const content=drawing.slice(source.length,-6)
 return svg('<g transform="translate('+(-x)+' '+(-y)+') scale(2)">'+content+'</g>','0 0 '+w+' '+h,w,h)
}
const legacy=Function(fs.readFileSync('Character Parts.html','utf8').split('<script>')[1].split('</script>')[0]+';return Object.keys(originalParts)')()
if(legacy.length!==64||legacy[20]!=='Curly Boy')throw Error('Review the legacy character mapping')
const jobs=cast.map((title,who)=>({title,who,num:who}))
const aliases={},files=new Map(),variants=new Map()
residents.names.forEach((name,resident)=>{
 const who=residents.template(resident)
 const title=Object.hasOwn(residents.original,resident)?cast[who]:name==='Basketball'?'Athlete Mouse':resident>=33&&!name.endsWith('Mouse')?name+' Mouse':name
 if(!Object.hasOwn(residents.original,resident))jobs.push({title,who,resident,num:10+resident})
 if(resident>=20)aliases[legacy[resident+1]]=title+' · Ink'
})
aliases[legacy[20]]=cast[5]+' · Ink'
legacy.slice(0,20).forEach((name,bird)=>{
 const title=name==='Cap Bird'?'Flock Cap Bird':name
 aliases[name]=title+' · Ink'
 jobs.push({title,bird,num:100+bird})
})
try{
 for(const {title,num,who,resident,bird} of jobs){
  const views=templates[title+' · Ink']={}
  viewKeys.forEach((key,dir)=>{
   const pose=bird===undefined?rig({...defaults,who,resident,dir,act:'Rest',legacyMouseArt:true},0,false,true):birdPose(bird,dir)
   views[key]=pose.parts.map(a=>{
    const x=240+a.x*pose.side,y=395+a.y
    const drawing=svg(G(a.art,240,395,0,pose.side,1),'0 0 480 480',960,960)
    if(!files.has(drawing)){
     const index=files.size
     fs.writeFileSync(root+'/'+index+'.svg',drawing)
     files.set(drawing,index)
    }
    const layer={id:a.id,kind:a.kind,parent:a.parent,x,y,scale:1,r:0,flip:false}
    // Ignore canvas placement in the picker, but retain side, rotation,
    // proportions and all original crop keys for existing projects.
    let variant
    if(bird===undefined&&who!==2&&['hand','foot'].includes(a.kind)){
     const shape=pose.side+':'+a.art.replace(/^<g transform="translate\([^)]*\)/,'')
     if(!variants.has(shape))variants.set(shape,variants.size)
     variant=variants.get(shape)
    }
    all.push({layer,key,who:num,variant,file:files.get(drawing),name:title+' '+key+' '+a.id.replaceAll('_',' ')})
    return layer
   })
  })
 }
 execFileSync('swiftc',['-module-cache-path',os.tmpdir()+'/scribble-swift-cache','-O','Mac/crop-ink.swift','-o',root+'/crop'])
 const bounds=JSON.parse(execFileSync(root+'/crop',[root,String(files.size)],{encoding:'utf8'}))
 const sources=[...files.keys()]
 const slots=all.map((_,i)=>i).sort((a,b)=>Number(all[a].key==='front')-Number(all[b].key==='front'))
 for(const i of slots){
  const {layer,name,key,who,file}=all[i]
  const url='data:image/png;base64,'+fs.readFileSync(root+'/'+file+'.png').toString('base64')
  const [l,t,w,h]=bounds[file]
  if(!images.has(url)){
   const prev=keys[[cast[who]+' · Ink',key,layer.id]]
   let k=prev&&(!old[prev]||old[prev].url===url)&&!stock[prev]?prev:'ink2-v4-'+who+'-'+viewKeys.indexOf(key)+'-'+layer.id.replaceAll('_','-')
   // Changed crops must not take over keys still used in custom projects.
   if(hands207.stock[k])k='ink208-'+k
   if((who===0&&layer.id==='pine')||(who===2&&layer.id==='bill'))k='ink549-'+k
   if(who===4&&layer.id==='body')k='tv642-'+k
   images.set(url,k)
   vectors[k]=croppedVector(sources[file],bounds[file])
   stock[k]={variant:all[i].variant,name:'Shared Ink · '+name,kind:layer.kind,url}
  }
  Object.assign(layer,{k:images.get(url),px:(2*layer.x-l)/w,py:(2*layer.y-t)/h,w:w/2,h:h/2})
 }
 // Preserve custom saves without exposing legacy art to any stock browser.
 const fallback=Object.fromEntries(Object.entries({...old,...hands207.stock}).filter(([key])=>!stock[key]))
 // Rebuild the previous neutral views from just the old hand placements.
 const v207={}
 for(const [name,views] of Object.entries(hands207.changes)){
  v207[name]={}
  for(const [view,changes] of Object.entries(views)){
   const layers=v207[name][view]=structuredClone(templates[name][view])
   for(const [id,k,px,py,w,h] of changes)
    Object.assign(layers.find(l=>l.id===id),{k,px,py,w,h})
  }
 }
 const used=new Set(Object.values(templates).flatMap(views=>Object.values(views).flat().map(l=>l.k)))
 if(used.size!==images.size||[...used].some(k=>!stock[k]))throw Error('Orphaned or missing character artwork')
 const index=Object.fromEntries(jobs.map(({title,who,resident,bird})=>[title+' · Ink',{who,resident,bird,family:bird==null&&who!==2?partFamily(who,resident):'birds'}]))
 const artist=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/artist-599.json.gz')))
 const previous=require('./directional-library.cjs')({artist,root,stock,templates,fallback,index,viewKeys,vectors,talkVectors,croppedVector,kit:{G,P,E,svg,shoe,palmPath,palmFolds,gripPath,gripFolds,residents,rig,defaults}})
 // Preserve the old PNGs for edited poses and imported v548 projects only.
 const v548=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/ink-548.json.gz')))
 for(const [key,item] of Object.entries(v548.art))if(!stock[key])fallback[key]=item
 const v551=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/ink-551.json.gz')))
 for(const [key,item] of Object.entries(v551.art))if(!stock[key])fallback[key]=item
 const bloom552=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/bloom-552.json.gz')))
 for(const [key,item] of Object.entries(bloom552.art))if(!stock[key])fallback[key]=item
 const arms553=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/arms-553.json.gz')))
 for(const [key,item] of Object.entries(arms553.art))if(!stock[key])fallback[key]=item
 const {priorEyes,alignment}=require('./split-eyes.cjs')({root,stock,templates,vectors,talkVectors,croppedVector,fallback})
 const likes=require('./Original-Likes/manifest.json')
 for(const key in vectors)if(!stock[key])delete vectors[key]
 for(const key in stock){
  if(!vectors[key]||!!stock[key].talk!==!!talkVectors[key])throw Error('Missing part vector '+key)
 }
 const safe=value=>JSON.stringify(value).replaceAll('<','\\u003c')
 const styles=require('./part-styles.cjs')
 styles.register({stock,templates,vectors,talkVectors})
 // Retain original registrations for older hand-edited masters outside
 // the current picker. Match saved rigs by artwork key, even on duplicates.
 // Keep 596 head registrations for existing projects. Only match older
 // bird views if the full stock drawing, fit and order still agree.
 const headwear=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/heads-596.json.gz')))
 const legacyHeads=headwear.heads,legacyArt=headwear.art
 Object.assign(vectors,headwear.vectors)
 Object.assign(talkVectors,headwear.talkVectors)
 for(const [name,file] of [['Kit','kit-594'],['Bear','bear-595']]){
  const prior=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/'+file+'.json.gz')))
  legacyHeads[name+' · Ink']=prior.heads
  Object.assign(legacyArt,prior.art)
  Object.assign(vectors,prior.vectors)
  Object.assign(talkVectors,prior.talkVectors)
 }
 // Retain pre-split drawings for private masters. The three birds
 // carried their rims in the eyes, the other ten in the head.
 const eyewear=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/eyewear-597.json.gz')))
 const stalk=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/broccoli-606.json.gz')))
 const hoods=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/artist-606.json.gz')))
 const features=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/features-598.json.gz')))
 const king=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/king-709.json.gz')))
 for(const [k,item] of Object.entries(king.art))if(!stock[k])fallback[k]=item
 const tv=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync(__dirname+'/tv-641.json.gz')))
 for(const revision of [eyewear,features,artist,hoods,stalk,tv,king])for(const [k,item] of Object.entries(revision.art)){
  if(stock[k])continue
  legacyArt[k]=item
  vectors[k]=revision.vectors[k]
  if(revision.talkVectors?.[k])talkVectors[k]=revision.talkVectors[k]
 }
 // The Doctor's 688 keys also have editable masters. Keep their
 // original teal-on-teal vectors for projects with private artwork.
 const doctor='Doctor Mouse · Ink'
 for(const view of ['front','¾ R','side','Left','¾ L']){
  const tunic=views=>views[doctor][view].find(l=>l.id==='body').k
  const old=tunic(arms553.views),current=tunic(templates)
  if(old===current||stock[old]||!fallback[old])continue
  legacyArt[old]=fallback[old]
  vectors[old]=vectors[current].replace('fill="#fff"','fill="#539fa9"')
 }
 Object.assign(fallback,legacyArt)
 // Dee's earlier shirt predates the extra hood cords. Its print
 // and blank are identical to the first two components of today's shirt.
 for(const view of ['front','¾ R','¾ L']){
  const name='Dee · Ink',body=ls=>ls.find(l=>l.id==='body')
  const old=body(arms553.views[name][view]),current=body(templates[name][view])
  if(['w','h','px','py'].some(k=>old[k]!==current[k]))throw Error('Dee shirt fit '+view)
  fallback[old.k].pieces={body:stock[current.k].pieces.body.filter(l=>l.id!=='drawstrings')}
 }
 fs.writeFileSync('Mac/part-vectors.js',require('./master-art.cjs').pack({...legacyArt,...stock},vectors,talkVectors,safe))
 styles.qualify(stock,templates)
 fs.writeFileSync(root+'/library.js','const priorKing='+safe(king.views)+';\nconst priorTVBodies='+safe(tv.bodies)+';\nconst priorStalkShirt='+safe(stalk.body)+';\nconst broccoliFit='+safe(require('./broccoli-fit.json'))+';\nconst priorArtist='+safe({views:artist.views,prior:artist.prior,hoods:hoods.views})+';\nconst priorHeads='+safe(legacyHeads)+';\nconst priorFeatures='+safe(features.views)+';\nconst priorGlasses='+safe({heads:eyewear.heads,eyes:eyewear.eyes})+';\nconst priorEyePositions='+safe(alignment)+';\nconst priorEyes='+safe(priorEyes)+';\nconst priorArms='+safe(arms553.views)+';\nconst priorFaces='+safe(v551.views)+';\nconst originalLikes='+safe(likes)+';\nconst castIndex='+JSON.stringify(index)+';\nconst castAliases='+JSON.stringify(aliases)+';\nconst previousInkViews='+JSON.stringify([prior,v25,v207,previous,v548.views,v548.interim,bloom552.views,headwear.birds,eyewear.prior]).slice(0,-1)+',earlyInk]'+';\n'+'Object.assign(retiredParts,'+JSON.stringify(fallback)+');\nObject.assign(stock,'+JSON.stringify(stock)+');\nObject.assign(templates,'+JSON.stringify(templates)+');\n')
 // Parts uses the very same solver as startup. Keep its symbols private.
 const solver=fs.readFileSync('Animation-Lab.html','utf8').split('<script>')[1].split('</script>')[0]
 fs.appendFileSync(root+'/library.js','\nconst sampleClassic=(()=>{'+solver+'\nreturn (who,dir,act,time,motion)=>rig({...defaults,...motion,who,dir,act},time)})();\n')
 fs.copyFileSync(root+'/library.js','Mac/ink-library.js')
 console.log(all.length+' layers, '+images.size+' unique drawings')
}finally{fs.rmSync(root,{recursive:true,force:true})}
