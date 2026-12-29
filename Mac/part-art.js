// Keep native file handles out of project data. A saved drawing always belongs
// to its original layer, view and expression, even after switching characters.
const partBridge=window.webkit?.messageHandlers?.studio
const partSessions=new Map()
function masterId(k,talk){
 if(S.custom[k])return
 return activeMaster(talk?stock[k]?.talk:stock[k],S.masters)
}
function masterRecord(id){
 return window.rigMasters[id]||window.legacyMasters[id]
}
function registered(id,frame,k){
 const item=frame==='talk'?stock[k].talk:stock[k]
 return item?.master===id||item?.previousMaster===id
}
function masterUsers(id,talk){
 return Object.entries(S.cast).filter(([,views])=>Object.values(views).some(ls=>
  artworkKeys(ls).some(k=>masterId(k,talk)===id))).map(([name])=>name)
}
function placement(fit){
 const group=document.createElementNS('http://www.w3.org/2000/svg','g')
 group.setAttribute('transform',[...fit.start.matchAll(/transform="([^"]*)"/g)].map(m=>m[1]).concat(fit.placement||'').join(' '))
 const m=group.transform.baseVal.consolidate()?.matrix
 return m?new DOMMatrix([m.a,m.b,m.c,m.d,m.e,m.f]):new DOMMatrix()
}
function fitMaster(id,k,svg){
 const {frame,key}=masterRecord(id)
 if(k===key)return svg
 const fits=window.rigFits[frame],to=fits[k]
 // Preserve joint coordinates even when the editor rewrites tag spacing,
 // paint attributes or relative line commands. Scale only the outer rig.
 const from=fits[key]
 let useJoints=false
 if(from.placement?.includes('rotate(')){
  const original=[from.value].flat(),target=[to.value].flat()
  const lines=[...svg.matchAll(/<path\b[^>]*?\sd="([^"]+)"/g)]
  const points=d=>{
   if(!/^\s*[Mm][-.,\d\sLl+eE]+$/.test(d))return []
   let relative=false
   const coords=[]
   for(const token of d.match(/[mMlL]|[-+]?(?:\d*\.)?\d+(?:[eE][-+]?\d+)?/g)){
    if(/[mMlL]/.test(token)){relative=token===token.toLowerCase();continue}
    coords.push(Number(token)+(relative&&coords.length>=2?coords.at(-2):0))
   }
   return coords
  }
  useJoints=lines.length>0&&lines.every((p,i)=>{
   const a=points(p[1]),b=points(original[i%original.length])
   return a.length===b.length&&a.length&&a.every((n,j)=>Math.abs(n-b[j])<.01)
  })
  if(useJoints){
   let i=0
   svg=svg.replace(/(<path\b[^>]*?\sd=")[^"]+"/g,(_,tag)=>tag+target[i++%target.length]+'"')
  }
 }
 // A shared outline may have several ink weights. Carry through an
 // untouched stroke or fill while propagating actual user paint edits.
 if(from.details&&to.details){
  const dict=frame==='talk'?window.partTalkVectors:window.partVectors
  const paints=text=>[...text.matchAll(/(fill|stroke|stroke-width)="([^"]+)"/g)]
  const src=paints(dict[key]),dest=paints(dict[k]),edited=paints(svg)
  if(src.length===dest.length&&src.length===edited.length&&src.every((a,i)=>a[1]===edited[i][1]&&a[1]===dest[i][1])){
   let index=0
   svg=svg.replace(/(fill|stroke|stroke-width)="([^"]+)"/g,(tag,name,v)=>{
    const i=index++
    return v===src[i][2]?dest[i][0]:tag
   })
  }
 }
 const outer=f=>placement(useJoints?{start:f.start}:{...f,placement:f.projection||f.placement})
 const m=outer(to).multiply(outer(from).inverse())
 const matrix=[m.a,m.b,m.c,m.d,m.e,m.f]
 if(!registered(id,frame,k)||!matrix.every(Number.isFinite))throw Error('Invalid shared artwork registration.')
 // A second viewport clips transformed joints before they reach the fit.
 // Keep root paint and translate its viewBox into the master artboard units.
 const tag=svg.match(/^<svg\b[^>]*>/)[0]
 const [x,y,w,h]=tag.match(/\sviewBox="([^"]+)"/)[1].trim().split(/[ ,\s]+/).map(Number)
 const width=Number(tag.match(/\swidth="([^"]+)"/)[1]),height=Number(tag.match(/\sheight="([^"]+)"/)[1])
 const scale=Math.min(width/w,height/h)
 const group=tag.replace(/^<svg/,'<g').replace(/\s(?:width|height|viewBox|xmlns|x|y|overflow|preserveAspectRatio)="[^"]*"/g,'')
 const body=group+svg.slice(tag.length,-6)+'</g>'
 const units='translate('+((width-w*scale)/2)+' '+((height-h*scale)/2)+') scale('+scale+') translate('+(-x)+' '+(-y)+')'
 return to.root+'<g transform="matrix('+matrix.join(' ')+') '+units+'">'+body+'</g></svg>'
}
function fittedVector(k,talk){
 const item=asset(k),source=talk?item.talk:item
 const id=masterId(k,talk),edit=S.masters?.[id]
 return edit?fitMaster(id,k,edit.svg):source?.svg||(talk?window.partTalkVectors:window.partVectors)?.[k]
}
async function prepareMaster(id,svg){
 const {frame}=masterRecord(id),urls={}
 const keys=Object.keys(window.rigFits[frame]).filter(k=>registered(id,frame,k))
 for(let i=0;i<keys.length;i+=8)await Promise.all(keys.slice(i,i+8).map(async k=>{
  const drawing=fitMaster(id,k,svg)
  urls[k]=await readArt(new Blob([drawing],{type:'image/svg+xml'}))
 }))
 return {svg,urls}
}
async function restoreMasters(data){
 const masters={}
 for(const [id,record] of Object.entries(data||{})){
  if(!Object.hasOwn(window.rigMasters,id)&&!Object.hasOwn(window.legacyMasters,id))throw Error('Unknown master')
  const root=cleanVector(record.svg)
  dimensions(root)
  masters[id]=await prepareMaster(id,new XMLSerializer().serializeToString(root))
 }
 return masters
}
$('artScope').onchange=showPartActions
function editTarget(){
 const a=selected()
 if(!a)return null
 const item=asset(a.k),talk=action()==='Talk'&&!!item.talk
 const id=masterId(a.k,talk),master=id&&masterRecord(id)
 const shared=!!master&&$('artScope').value==='shared'
 const k=shared?master.key:a.k
 const source=shared?(talk?stock[k].talk:stock[k]):talk?item.talk:item
 const svg=shared?(S.masters?.[id]?.svg||(talk?window.partTalkVectors:window.partVectors)[k]):fittedVector(k,talk)
 const key=JSON.stringify([S.name,S.view,a.id,action(),talk,shared,id,a.k])
 return {key,a,item,source,talk,svg,id,shared,project:S,version:S.masters?.[id]}
}
function showPartActions(){
 const a=selected()
 if(!a)return
 const {key,svg,id,talk,shared}=editTarget()
 $('scopeLabel').hidden=!id
 if($('artScope').options)$('artScope').options[1].textContent=action()==='Base'?'This base layer':'This pose only'
 const names=id?masterUsers(id,talk):[]
 $('linkedCount').textContent=shared?'Linked to '+names.length+' character'+(names.length===1?'':'s')+' · '+(talk?'Talk':'Base art'):'Private edit · '+action()+' · '+S.view
 $('linkedCount').title=names.join(', ')
 $('illustrate').textContent=partBridge?'Edit in Illustrator':'Export SVG'
 $('illustrate').disabled=!svg
 $('sketchPart').hidden=!partBridge
 $('sketchPart').disabled=!svg
 $('revealPart').hidden=!partSessions.get(key)?.ready
 $('reloadArt').hidden=!partBridge
 $('reloadArt').disabled=!partSessions.get(key)?.ready
 $('partNote').textContent=!svg?'Bitmap only. Import a replacement SVG to edit paths.':
  partSessions.get(key)?.message||(shared?'Paste, reload or import updates every linked drawing. Keep the master artboard size.':'Edits follow the selected pose and view. Keep the artboard size when saving.')
}
function cleanVector(text){
 // Never inject Illustrator markup into the document. Only accept standalone,
 // local path art, including Illustrator's internal style classes and clips.
 if(typeof text!=='string'||new Blob([text]).size>5000000||/<!ENTITY/i.test(text))throw Error('Choose a standalone SVG under 5 MB.')
 const doc=new DOMParser().parseFromString(text,'image/svg+xml'),root=doc.documentElement
 if(root.localName!=='svg'||root.namespaceURI!=='http://www.w3.org/2000/svg'||doc.querySelector('parsererror'))throw Error('Export the artwork as SVG.')
 doc.querySelectorAll('metadata,desc,title').forEach(n=>n.remove())
 for(const n of doc.querySelectorAll('*')){
  if(!/^(svg|g|path|circle|ellipse|line|polygon|polyline|rect|defs|style|clipPath|mask|linearGradient|radialGradient|stop|use|symbol|pattern|text|tspan)$/.test(n.localName)||n.namespaceURI!==root.namespaceURI)throw Error('Expand effects and embedded images to paths first.')
  for(const a of n.attributes){
   if(/^on/i.test(a.localName)||a.localName==='base'||(a.localName==='href'&&!a.value.startsWith('#')))throw Error('Use local SVG paths only.')
  }
 }
 const xml=new XMLSerializer().serializeToString(root)
 if(/@import|url\s*\(\s*(?!['"]?#)|\\/i.test(xml))throw Error('Remove external links and fonts from the SVG.')
 return root
}
function dimensions(root){
 const vb=root.viewBox.baseVal
 if(vb.width>0&&vb.height>0)return [vb.width,vb.height]
 const w=parseFloat(root.getAttribute('width')),h=parseFloat(root.getAttribute('height'))
 if(!(w>0&&h>0))throw Error('The SVG needs an artboard.')
 root.setAttribute('viewBox','0 0 '+w+' '+h)
 return [w,h]
}
async function replaceVector(target,text,token){
 const root=cleanVector(text),[w,h]=dimensions(root)
 if(!root.querySelector('path,rect,circle,ellipse,polygon,polyline,line,text,use'))throw Error('Blank SVG. Copy the whole graphic in Sketch. No artwork changed.')
 const original=new Image();original.src=target.source.url;await original.decode()
 const W=original.naturalWidth,H=original.naturalHeight
 if(Math.abs(w/h/(W/H)-1)>.005)throw Error('Artboard proportions changed. Restore the original artboard to keep alignment.')
 root.setAttribute('width',W);root.setAttribute('height',H)
 const svg=new XMLSerializer().serializeToString(root)
 if(target.shared&&svg===new XMLSerializer().serializeToString(cleanVector(target.svg)))return msg('Master unchanged.')
 const url=await readArt(new Blob([svg],{type:'image/svg+xml'}),true)
 const update=target.shared?await prepareMaster(target.id,svg):null
 const current=editTarget()
 if(token&&partSessions.get(target.key)?.token!==token)throw Error('Working copy changed. Reload the current SVG.')
 if(current?.key!==target.key||current.a.k!==target.a.k||current.project!==target.project||current.version!==target.version||current.svg!==target.svg)throw Error('Selection changed. Return to the original layer and reload.')
 if(update){
  edit(()=>{(S.masters??={})[target.id]=update;cache.clear()})
  const count=masterUsers(target.id,target.talk).length
  const message='Updated shared art for '+count+' character'+(count===1?'':'s')+'. Undo is available.'
  const session=partSessions.get(current.key)
  if(!token)partSessions.delete(current.key)
  else if(session)session.message=message
  showPartActions();msg(message);return
 }
 const k=uid(),art={...current.item,name:S.name.replace(/ · Ink$/,'')+' · '+S.view+' '+current.a.id}
 // Preserve editable paths for both expressions when the copy gets a new key.
 art.svg=fittedVector(current.a.k,false)
 if(art.talk)art.talk={...art.talk,svg:fittedVector(current.a.k,true)}
 Object.assign(target.talk?art.talk:art,{url,svg})
 delete art.master;if(art.talk)delete art.talk.master
 edit(()=>{S.custom[k]=art;current.a.k=k})
 const session=partSessions.get(current.key)
 if(!token)partSessions.delete(current.key)
 else if(session){partSessions.delete(current.key);partSessions.set(editTarget().key,session);session.k=k;session.message='Updated this view. Save or export over the same SVG to revise.'}
 showPartActions();msg('Updated '+action()+' · '+S.view+' only. Undo is available.')
}

$('illustrate').onclick=()=>openPart('Illustrator')
$('sketchPart').onclick=()=>openPart('Sketch')
$('revealPart').onclick=()=>{
 const session=partSessions.get(editTarget()?.key)
 if(session?.ready)partBridge.postMessage({revealPart:session.token})
}
function openPart(editor){
 try{
  const {svg,key,a,talk,shared,item}=editTarget(),token=uid()
  const name=shared?'Shared '+partLabel(item,talk)+(talk?' Talk':''):[S.name,S.view,a.id,action()].join(' ')
  const root=cleanVector(svg)
  // Sketch can drop line styling inherited from the outer SVG. Keep editable
  // centerlines and materialize the nearest declared value on each shape.
  if(editor==='Sketch'&&!root.querySelector('style')){
   simplifySketchGroups(root)
   for(const shape of root.querySelectorAll('path,line,polyline,polygon,rect,ellipse,circle')){
    for(const key of ['stroke-linecap','stroke-linejoin']){
     for(let node=shape;node;node=node.parentElement){
      const v=node.style?.getPropertyValue(key)||node.getAttribute(key)
      if(!v||v==='inherit')continue
      if(node!==shape)shape.setAttribute(key,v)
      break
     }
    }
   }
  }
  const text=new XMLSerializer().serializeToString(root)
  if(!partBridge)return download(new Blob([text],{type:'image/svg+xml'}),name+'.svg')
  if(!window.partEditors){
   $('partNote').textContent='Quit and reopen Scribble Animator to activate the updated Mac editor controls.'
   return
  }
  const session={token,k:a.k,editor,message:'Opening '+editor+'…'}
  partSessions.set(key,session)
  partBridge.postMessage({editPart:{name,svg:text,token,editor}})
  setTimeout(()=>{
   if(!session.responded&&partSessions.get(key)===session){
    session.message='No response from the Mac app. Reopen Scribble Animator and try again.'
    showPartActions()
   }
  },8000)
  showPartActions()
 }catch(e){msg(e.message)}
}
window.partEditStatus=(token,message,ready=false)=>{
 const session=[...partSessions.values()].find(s=>s.token===token)
 if(session){session.responded=true;session.ready ||= ready;session.message=ready&&session.editor==='Sketch'&&message.startsWith('Export the full frame')?'Sketch → select the whole graphic → Edit → Copy SVG Code. Return here and press ⌘V.':message;showPartActions()}
}
$('reloadArt').onclick=()=>{
 const t=editTarget(),session=partSessions.get(t.key)
 if(session?.k!==t.a.k)return msg('The drawing changed. Open a fresh working copy.')
 partBridge.postMessage({reloadPart:session.token})
}
window.partEditReload=async(token,text)=>{
 const t=editTarget(),session=t&&partSessions.get(t.key)
 if(session?.token!==token||session.k!==t.a.k)return msg('Return to the original layer before reloading.')
 try{await replaceVector(t,text,token)}catch(e){msg(e.message)}
}
$('importVector').onclick=()=>$('svgFile').click()
$('svgFile').onchange=async e=>{
 const file=e.target.files[0],t=editTarget();e.target.value=''
 if(file&&t)try{await replaceVector(t,await file.text())}catch(err){msg(err.message)}
}

// Read only on an explicit paste. Keep the exact layer and scope across
// clipboard permission prompts, decoding and fitted render generation.
let pendingPaste
async function applyPaste(target,text){
 if(!target)return msg('Select a part first.')
 if(!/<svg[\s>]/i.test(text||''))return msg('In Sketch, select the whole graphic and choose Edit → Copy SVG Code.')
 try{await replaceVector(target,text)}catch(e){msg(e.message)}
}
window.receivePartPaste=(token,text)=>{
 if(token!==pendingPaste?.token)return
 const {target}=pendingPaste
 pendingPaste=null
 return applyPaste(target,text)
}
$('pasteSVG').onclick=async()=>{
 const target=editTarget()
 if(!target)return msg('Select a part first.')
 if(partBridge&&window.nativePartPaste){
  const token=uid()
  pendingPaste={token,target}
  partBridge.postMessage({pastePart:token})
  return
 }
 try{await applyPaste(target,await navigator.clipboard.readText())}
 catch{msg('Press ⌘V with the layer selected to paste SVG code.')}
}
addEventListener('paste',event=>{
 if(event.defaultPrevented||event.target?.isContentEditable||event.target?.closest?.('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]'))return
 const text=event.clipboardData?.getData('image/svg+xml')||event.clipboardData?.getData('text/plain')
 if(!text)return
 event.preventDefault()
 applyPaste(editTarget(),text)
})
// Sketch sometimes exports a blank graphic for nested transform-only groups.
// Bake their combined placement onto the children without outlining strokes.
function simplifySketchGroups(root){
 for(const group of Array.from(root.querySelectorAll('g')).reverse()){
  if(Array.from(group.attributes).some(a=>a.name!=='transform'))continue
  const children=Array.from(group.children)
  if(!children.every(c=>/^(path|g|rect|ellipse|circle|polygon|polyline|line)$/.test(c.localName)))continue
  for(const child of children){
   const transforms=[group,child].map(n=>n.getAttribute('transform')).filter(Boolean)
   if(transforms.length){
    child.setAttribute('transform',transforms.join(' '))
    child.transform.baseVal.consolidate()
   }
   group.parentNode.insertBefore(child,group)
  }
  group.remove()
 }
}
