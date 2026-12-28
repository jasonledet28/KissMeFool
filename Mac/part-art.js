// Keep native file handles out of project data. A saved drawing always belongs
// to its original layer, view and expression, even after switching characters.
const partBridge=window.webkit?.messageHandlers?.studio
const partSessions=new Map()
function editTarget(){
 const a=selected()
 if(!a)return null
 const item=asset(a.k),talk=$('expression').value==='Talk'&&!!item.talk
 const source=talk?item.talk:item
 const svg=source.svg||(talk?window.partTalkVectors:window.partVectors)?.[a.k]
 const key=JSON.stringify([S.name,S.view,a.id,action(),talk])
 return {key,a,item,source,talk,svg}
}
function showPartActions(){
 const a=selected()
 if(!a)return
 const {key,svg}=editTarget()
 $('illustrate').textContent=partBridge?'Edit in Illustrator':'Export SVG'
 $('illustrate').disabled=!svg
 $('sketchPart').hidden=!partBridge
 $('sketchPart').disabled=!svg
 $('revealPart').hidden=!partSessions.get(key)?.ready
 $('reloadArt').hidden=!partBridge
 $('reloadArt').disabled=!partSessions.get(key)?.ready
 $('partNote').textContent=!svg?'Bitmap only. Import a replacement SVG to edit paths.':
  partSessions.get(key)?.message||'Edits follow the selected pose and view. Keep the artboard size when saving.'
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
 const original=new Image();original.src=target.source.url;await original.decode()
 const W=original.naturalWidth,H=original.naturalHeight
 if(Math.abs(w/h/(W/H)-1)>.005)throw Error('Artboard proportions changed. Restore the original artboard to keep alignment.')
 root.setAttribute('width',W);root.setAttribute('height',H)
 const svg=new XMLSerializer().serializeToString(root)
 const url=await readArt(new Blob([svg],{type:'image/svg+xml'}))
 const current=editTarget()
 if(token&&partSessions.get(target.key)?.token!==token)throw Error('Working copy changed. Reload the current SVG.')
 if(current?.key!==target.key||current.a.k!==target.a.k||current.item!==target.item)throw Error('Selection changed. Return to the original layer and reload.')
 const k=uid(),art={...current.item,name:S.name.replace(/ · Ink$/,'')+' · '+S.view+' '+current.a.id}
 // Preserve editable paths for both expressions when the copy gets a new key.
 art.svg=current.item.svg||window.partVectors?.[current.a.k]
 if(art.talk)art.talk={...art.talk,svg:art.talk.svg||window.partTalkVectors?.[current.a.k]}
 Object.assign(target.talk?art.talk:art,{url,svg})
 edit(()=>{S.custom[k]=art;current.a.k=k})
 const session=partSessions.get(current.key)
 if(!token)partSessions.delete(current.key)
 else if(session){session.k=k;session.message='Updated this view. Save or export over the same SVG to revise.'}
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
  const {svg,key,a,talk}=editTarget(),token=uid()
  const name=[S.name,S.view,a.id,action()].join(' ')
  const root=cleanVector(svg)
  // Sketch can drop line styling inherited from the outer SVG. Keep editable
  // centerlines and materialize the nearest declared value on each shape.
  if(editor==='Sketch'&&!root.querySelector('style')){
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
  const session={token,k:a.k,message:'Opening '+editor+'…'}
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
 if(session){session.responded=true;session.ready ||= ready;session.message=message;showPartActions()}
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
