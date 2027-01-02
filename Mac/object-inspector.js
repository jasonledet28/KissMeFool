// Shared by the game and UI Guide. The caller, never the viewer, owns discovery and rewards.
;(()=>{
 const css=`
 #objectInspector{position:fixed;inset:0;background:transparent;color:#fff9eb;border:0;margin:auto;padding:0;box-shadow:none;width:100%;max-width:none;height:100%;max-height:none;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;font:800 16px Nunito,ui-rounded,system-ui,sans-serif}
 #objectInspector::backdrop{background:#211912bd}
 #objectInspector[open]{display:grid;grid-template-rows:minmax(0,1fr) auto;box-sizing:border-box;padding:max(13px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left));gap:13px}
 #objectInspector [hidden]{display:none!important}
 #objectInspector .inspectStage{display:grid;place-items:center;min-height:0;min-width:0;container-type:size}
 #objectInspector button{cursor:pointer;padding:0;display:grid;place-items:center;appearance:none;touch-action:manipulation;font:inherit}
 #objectInspector button:focus-visible{outline:3px solid #13694e;outline-offset:4px}
 #objectInspector .inspectItem{display:flex;position:relative;width:min(96cqw,calc((100cqh - 22px) * var(--ratio)));aspect-ratio:var(--ratio);margin:0;border:0;background:none;box-sizing:border-box}
 #objectInspector .sheet{flex:1;display:block;position:relative;overflow:hidden;height:100%}
 #objectInspector .bound>.sheet{position:absolute;top:0;width:50%;height:100%;border:none;box-sizing:border-box;background:#fff5de;box-shadow:0 0 0 2px #2c211b,0 6px #fff2cd,0 8px #2c211b,0 12px #aaa8a3,0 14px #2c211b,4px 19px #21191270;backface-visibility:hidden}
 #objectInspector .bound>.left{left:0;transform-origin:right center;border-radius:12px 2px 2px 12px}
 #objectInspector .bound>.right{left:50%;transform-origin:left center;border-radius:2px 12px 12px 2px}
 #objectInspector .bound>.sheet:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(to right,#31211452 0 1px,#31211418 1px,transparent 5%)}
 #objectInspector .bound>.left:after{transform:scaleX(-1)}
 #objectInspector .bound>.old{pointer-events:none}
 #objectInspector .bound:before{position:absolute;content:'';height:22px;width:2%;bottom:-22px;left:12%;background:#2b231e;clip-path:polygon(0 0,100% 0,100% 100%,50% 80%,0 100%)}
 #objectInspector .bound:has(>.right):not(:has(>.inspectBack)):before{left:62%}
 #objectInspector .sheet img{position:absolute;max-width:none;max-height:none;display:block;pointer-events:none}
 /* Reuse the unmarked cloth above the sticker. The elastic runs down the left on the back. */
 #objectInspector .inspectBack .cloth{position:absolute;inset:0;background:var(--cloth) center/100% 100%;transform:scaleX(-1);pointer-events:none}
 #objectInspector .inspectBack .cloth:after{content:'';position:absolute;inset:54% 0 0;background:var(--cloth) 0 22%/100% 217.3913%}
 /* Lift just the sticker from the approved cover. Use its bare grey cloth
    underneath, leaving the elastic, scuffs and little emphasis lines still. */
 #objectInspector .lemon{position:absolute;inset:0;pointer-events:none}
 #objectInspector .lemon:before,#objectInspector .lemon:after{content:'';position:absolute;inset:0;background:var(--cloth) center/100% 100%}
 #objectInspector .lemon:before{transform:translateY(48%);clip-path:polygon(62% 36%,66% 25%,73% 21%,75% 16%,83% 14%,88.4% 17%,88.4% 24%,86% 27%,87.5% 35%,86.1% 42%,82.4% 47%,78% 50.7%,72% 51.3%,67% 49%,62% 45%)}
 #objectInspector .lemon:after{transform-origin:75% 81%;clip-path:polygon(62% 84%,66% 73%,73% 69%,75% 64%,83% 62%,88.4% 65%,88.4% 72%,86% 75%,87.5% 83%,86.1% 90%,82.4% 95%,78% 98.7%,72% 99.3%,67% 97%,62% 93%)}
 @media (prefers-reduced-motion:no-preference){
  #objectInspector .inspectCover:not(.old) .lemon:after{animation:lemonHint 5s 1.4s ease-in-out infinite}
 }
 @keyframes lemonHint{
  0%,12%,100%{transform:none}
  3%{transform:translateY(-1%) rotate(-6deg)}
  6%{transform:translateY(-1.4%) rotate(3deg)}
  9%{transform:translateY(-.5%) rotate(-3deg)}
 }
 #objectInspector .inspectBar{display:flex;justify-content:flex-end;min-height:48px}
 #objectInspector .inspectClose{border:none;background:none;width:48px;height:48px}
 #objectInspector .inspectClose svg{width:100%;height:100%;overflow:visible;pointer-events:none}
 `
 function create(){
  const style=document.createElement('style');style.textContent=css;document.head.append(style)
  const el=document.createElement('dialog');el.id='objectInspector'
  el.innerHTML='<div class="inspectStage"></div><div class="inspectBar"><button class="inspectClose" aria-label="Close inspection">'+(document.getElementById('mapClose')?.innerHTML||'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="#fff8e5" stroke="#291f19" stroke-width="3"/><path d="M16 16L32 32M16 32L32 16" stroke="#291f19" stroke-width="4" stroke-linecap="round"/></svg>')+'</button></div>'
  for(const type of ['pointerdown','pointerup','click','touchstart','keyup','keydown','wheel'])el.addEventListener(type,e=>e.stopPropagation())
  document.body.append(el)
  return el
 }
 let dialog
 // pages[0] is the outside of a book, or the whole item for a single find.
 globalThis.objectInspectionOpen=()=>!!document.getElementById('objectInspector')?.open
 globalThis.inspectObject=({name,pages,bound=false,ratio=1.5,openLabel='Open',onClose})=>{
  if(!pages?.length||dialog?.open)return false
  const el=dialog??=create(),stage=el.firstChild,close=el.querySelector('.inspectClose')
  el.setAttribute('aria-label',name)
  let index=0,finishTurn=null
  const book=bound&&pages.length>1
  // One spread defines the footprint, even when only the front or back is visible.
  const item=document.createElement('div')
  item.className='inspectItem'+(book?' bound':'')
  item.style.setProperty('--ratio',ratio*(book?2:1))
  stage.replaceChildren(item)
  // Start decoding the inside art while the reader is looking at the cover.
  const preload=book?[...new Set(pages.map(p=>p.src).filter(Boolean))].map(src=>{
   const img=new Image();img.src=src;return img
  }):[]
  function leaf(page,side,cover){
   const sheet=document.createElement(pages.length>1?'button':'span')
   sheet.className='sheet '+side
   if(cover)sheet.classList.add('inspectCover')
   if(pages.length>1){
    const action=cover?openLabel:!book?'Turn over':side==='left'?'Previous page':'Next page'
    sheet.setAttribute('aria-label',cover?openLabel:action+' · '+page.label)
    sheet.onclick=()=>book?turn(side==='left'?-1:1):show((index+1)%pages.length)
   }
   if(page.back){
    sheet.classList.add('inspectBack')
    const cloth=document.createElement('span')
    cloth.className='cloth';cloth.style.setProperty('--cloth','url("'+page.src+'")')
    sheet.append(cloth)
    return sheet
   }
   if(!page.src)return sheet
   const img=preload.find(i=>!i.parentNode&&i.getAttribute('src')===page.src)||new Image()
   const {col=0,row=0,cols=1,rows=1}=page
   img.alt=page.label;img.draggable=false;if(!img.src)img.src=page.src
   img.style.cssText='width:'+cols*100+'%;height:'+rows*100+'%;left:'+(-col*100)+'%;top:'+(-row*100)+'%'
   sheet.append(img)
   if(cover&&page.lemon){
    const sticker=document.createElement('span')
    sticker.className='lemon';sticker.style.setProperty('--cloth','url("'+page.src+'")')
    sheet.append(sticker)
   }
   return sheet
  }
  function flip(old,forward){
   // The outgoing face hides the new page beneath it. The reverse face lands
   // over the old stationary page. Both rotate around the same inner edge.
   const outgoing=forward?'right':'left',incoming=forward?'left':'right'
   const front=old.find(s=>s.classList.contains(outgoing)),back=item.querySelector('.'+incoming)
   if(!front||!back||matchMedia('(prefers-reduced-motion: reduce)').matches)return
   for(const s of old){
    s.inert=true;s.classList.add('old');s.onclick=null
    item.append(s)
   }
   const direction=forward?-1:1
   const pose=(angle,light)=>({transform:'rotateY('+angle+'deg)',filter:'brightness('+light+')'})
   // Stop each face at the edge. WebKit snapshots can render the back
   // of a rotated element even with backface-visibility hidden.
   const half=170
   const timing={duration:half,fill:'both'}
   front.style.zIndex=back.style.zIndex='2'
   const lift=front.animate([pose(0,1),pose(direction*90,.82)],{...timing,easing:'ease-in'})
   const land=back.animate([pose(-direction*90,.82),pose(0,1)],{...timing,delay:half,easing:'ease-out'})
   // Occluded WebKit windows can suspend the animation timeline.
   // Settle the logical spread even if the finish event never arrives.
   const settle=()=>{
    if(finishTurn!==settle)return
    clearTimeout(timer);finishTurn=null
    old.forEach(s=>s.remove());back.style.zIndex='';lift.cancel();land.cancel()
   }
   const timer=setTimeout(settle,2*half+60)
   finishTurn=land.onfinish=settle
  }
  function show(n){
   const last=pages.length-1
   if(n>last&&index===last)return
   const before=index
   index=Math.max(0,Math.min(last,n))
   if(book&&index>0&&index%2===0)index--
   if(index===before&&item.childElementCount)return
   const cover=book&&index===0,pair=book&&!cover&&index<last
   finishTurn?.()
   const old=[...item.children]
   item.replaceChildren(leaf(pages[index],cover?'right':'left',cover))
   if(pair)item.append(leaf(pages[index+1],'right',false))
   if(book&&old.length)flip(old,index>before)
   // Keep keyboard navigation inside the dialog after replacing a focused leaf.
   const focus=pair&&index>before?item.children[1]:item.firstChild
   if(el.open&&pages.length>1)focus.focus({preventScroll:true})
  }
  const turn=step=>show(index+(book&&index>0?2:1)*step)
  close.onclick=()=>el.close()
  el.onkeydown=e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
   if(e.key==='Escape'){e.preventDefault();el.close()}
  }
  el.onclose=()=>{finishTurn?.();stage.replaceChildren();onClose?.()}
  el.showModal();show(0)
  return true
 }
 globalThis.inspectCatieBook=onClose=>globalThis.inspectObject({
  name:'Catie’s sketchbook',bound:true,openLabel:'Open sketchbook',onClose,
  pages:[{src:'Catie/Cover.webp',lemon:true,label:'Grey book with a smiling lemon sticker'},
   {src:'Catie/Inside.webp',label:'If lost, please return to Catie. Reward for return, one lemonade. Catie has golden pigtails and a striped shirt at the lemonade stand.'},
   ...['The crown','Wind','Sparks','Sunshine','Flowers','The blue sleeve'].map((label,i)=>({src:'Catie/Pages.webp',label,cols:2,rows:3,col:i%2,row:Math.floor(i/2)})),
   {label:'Inside back cover'},
   {src:'Catie/Cover.webp',back:true,label:'Grey back cover'}]
 })
})()
