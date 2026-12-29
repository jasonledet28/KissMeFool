(()=>{
const send=data=>window.webkit.messageHandlers.studio.postMessage(data)
const exportFile=(blob,name)=>{
 const reader=new FileReader()
 reader.onload=()=>send({name,bytes:reader.result.split(',')[1]})
 reader.onerror=()=>alert('Export failed. Please try again.')
 reader.readAsDataURL(blob)
}
window.download=exportFile
const home=document.querySelector('footer a[href*="Studio"]')
if(home){home.href='Character%20Parts.html';home.textContent='Character Parts  ⌘2'}
const toAnimation=document.querySelector('header a[href="Animation-Lab.html"]')
const tag=toAnimation||document.querySelector('header .tag')
if(tag){
 const bar=document.createElement('div')
 bar.setAttribute('role','group')
 bar.setAttribute('aria-label','Character mode')
 bar.style.cssText='display:inline-flex;background:#eae6d9;padding:3px;border-radius:10px;gap:2px'
 for(const name of ['Parts','Animate']){
  const b=document.createElement('button'),active=(name==='Parts')===!!toAnimation
  b.textContent=name
  b.setAttribute('aria-pressed',String(active))
  b.style.cssText='margin:0;padding:7px 12px;border:0;border-radius:8px;font:600 14px system-ui;background:'+(active?'#ffdc76':'transparent')
  if(!active)b.onclick=async()=>{
   if(toAnimation){
    stop()
    if(!await window.flushPartsForUpdate())return alert('Finish editing and check the local save before switching to Animate.')
    window.publishCast(true)
    send({view:'Animation-Lab.html'})
   }else document.getElementById('editParts').click()
  }
  if(!active)window.switchCharacterMode=()=>{
   if(!toAnimation&&bar.closest('header').hidden)send({view:'Character Parts.html',index:-1})
   else b.click()
  }
  bar.append(b)
 }
 if(toAnimation)document.querySelector('header h1 b')?.remove()
 tag.replaceWith(bar)
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href]')
 if(!link)return
 e.preventDefault()
 const context=link.id==='editParts'&&window.rigModeContext?.()
 send({character:context?'rig:'+JSON.stringify(context):link.dataset.character||null,view:decodeURIComponent(link.pathname.split('/').pop()),index:link.hash?Number(link.hash.slice(1)):-1})
},true)
let pending
window.selectInk=(index,character)=>{
 clearTimeout(pending)
 const select=document.getElementById('cast')
 const name=character||['Mountain','Ghost','Cap Bird','Basketball Mouse','TV','Curly Boy','Cap Boy','Flower Cloud Girl','House Head','Planet Head'][index]+' · Ink'
 if(!select.options.length){pending=setTimeout(()=>window.selectInk(index,character),100);return}
 if(name==='creator:human'){window.openHumanCreator();return}
 if(name.startsWith('rig:{')){
  const context=JSON.parse(name.slice(4))
  if(Object.hasOwn(S.cast,context.name)){
   rememberPart()
   sourceForCast()
   restorePart(context.name,context)
   refresh()
   return
  }
 }
 if(select.value===name)return
 if(Array.from(select.options).some(o=>o.value===name)){
 select.value=name; select.dispatchEvent(new Event('change'))
 }
}
})()

;(()=>{
 const file=decodeURIComponent(location.pathname.split('/').pop())
 if(file==='Park.html')return
 const load=(src,after)=>{const el=document.createElement('script');el.src=src;if(after)el.onload=after;document.body.appendChild(el)}
 if(file==='Animation-Lab.html')load('editor.js',()=>load('navigation.js'))
 else if(file==='Character Parts.html'){
  load('navigation.js')
  let previous=''
  function publish(animate=false){
   const text=JSON.stringify(S)
   if(animate||previous!==text){
    window.webkit.messageHandlers.studio.postMessage({library:animate?JSON.stringify({...S,openInAnimator:{name:S.name,view:S.view,pose:action()}}):text})
    previous=text
   }
  }
  window.publishCast=publish
  const state=document.getElementById('saveState')
  new MutationObserver(()=>{if(state.textContent==='Saved locally')publish()}).observe(state,{childList:true})
  const ready=()=>document.getElementById('cast').options.length?publish():setTimeout(ready,100)
  ready()
 }
})()

window.flushPartsForUpdate=async()=>{
 if(!db||drag||document.querySelector('dialog[open]')||!document.getElementById('cast').options.length)return false
 return await flush()&&!drag
}
