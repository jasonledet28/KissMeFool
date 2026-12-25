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
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href]')
 if(!link)return
 e.preventDefault()
 send({character:link.dataset.character||null,view:decodeURIComponent(link.pathname.split('/').pop()),index:link.hash?Number(link.hash.slice(1)):-1})
},true)
let pending
window.selectInk=(index,character)=>{
 clearTimeout(pending)
 const select=document.getElementById('cast')
 const name=character||['Mountain','Ghost','Cap Bird','Basketball Mouse','TV','Curly Boy','Cap Boy','Flower Cloud Girl','House Head','Planet Head'][index]+' · Ink'
 if(!select.options.length){pending=setTimeout(()=>window.selectInk(index,character),100);return}
 if(Array.from(select.options).some(o=>o.value===name)){
 select.value=name; select.dispatchEvent(new Event('change'))
 }
}
})()

;(()=>{
 const file=decodeURIComponent(location.pathname.split('/').pop())
 if(file==='Park.html')return
 const load=(src,after)=>{const el=document.createElement('script');el.src=src;if(after)el.onload=after;document.body.appendChild(el)}
 if(file==='Animation-Lab.html')load('three.min.js',()=>load('editor.js',()=>load('navigation.js')))
 else if(file==='Character Parts.html'){
  load('navigation.js')
  let previous=''
  function publish(){
   const text=JSON.stringify(S)
   if(previous!==text){
    window.webkit.messageHandlers.studio.postMessage({library:text})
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
 clearTimeout(timer)
 const stamp=JSON.stringify(S)
 return await new Promise(resolve=>{
  const tx=db.transaction('data','readwrite')
  tx.objectStore('data').put(S,'last')
  tx.oncomplete=()=>{document.getElementById('saveState').textContent='Saved locally';resolve(!drag&&JSON.stringify(S)===stamp)}
  tx.onabort=()=>resolve(false)
 })
}
