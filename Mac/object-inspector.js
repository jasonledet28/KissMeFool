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
 #objectInspector .bound:has(>.right):before{left:62%}
 #objectInspector .sheet img{position:absolute;max-width:none;max-height:none;display:block;pointer-events:none}
 #objectInspector .inspectBar{position:relative;display:flex;align-items:center;justify-content:center;gap:12px;min-height:48px;padding-inline:50px}
 #objectInspector .inspectBar button{border-radius:50%;background:#fff8e5;color:#291f19;border:2.5px solid #291f19;width:46px;height:46px}
 #objectInspector button:disabled{opacity:.45;cursor:default}
 #objectInspector .inspectBar svg{width:26px;height:26px;pointer-events:none}
 #objectInspector .inspectBar .inspectClose{position:absolute;right:0;bottom:0;border:none;background:none;width:48px;height:48px}
 #objectInspector .inspectClose svg{width:100%;height:100%;overflow:visible}
 #objectInspector .inspectCount{min-width:64px;text-align:center;font-variant-numeric:tabular-nums}
 #objectInspector .inspectBar:has(.inspectCount[hidden]){min-height:44px}
 `
 const art=(d)=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/></svg>'
 function create(){
  const style=document.createElement('style');style.textContent=css;document.head.append(style)
  const el=document.createElement('dialog');el.id='objectInspector'
  el.innerHTML='<div class="inspectStage"></div><div class="inspectBar"><button aria-label="Previous page">'+art('M15 4L7 12L15 20')+'</button><span class="inspectCount" aria-live="polite"></span><button aria-label="Next page">'+art('M9 4L17 12L9 20')+'</button><button class="inspectClose" aria-label="Close inspection">'+(document.getElementById('mapClose')?.innerHTML||'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="#fff8e5" stroke="#291f19" stroke-width="3"/><path d="M16 16L32 32M16 32L32 16" stroke="#291f19" stroke-width="4" stroke-linecap="round"/></svg>')+'</button></div>'
  for(const type of ['pointerdown','pointerup','click','touchstart','keyup','keydown','wheel'])el.addEventListener(type,e=>e.stopPropagation())
  document.body.append(el)
  return el
 }
 let dialog
 // pages[0] is the outside of a book, or the whole item for a single find.
 globalThis.objectInspectionOpen=()=>!!document.getElementById('objectInspector')?.open
 globalThis.inspectObject=({name,pages,bound=false,ratio=1.5,openLabel='Open',onClose})=>{
  if(!pages?.length||dialog?.open)return false
  const el=dialog??=create(),stage=el.firstChild,count=el.querySelector('.inspectCount')
  const [prev,next,close]=el.lastChild.querySelectorAll('button')
  el.setAttribute('aria-label',name)
  let index=0,down=null,swiped=false,finishTurn=null
  const book=bound&&pages.length>1
  // One spread defines the footprint, even when only the front or back is visible.
  const item=document.createElement('div')
  item.className='inspectItem'+(book?' bound':'')
  item.style.setProperty('--ratio',ratio*(book?2:1))
  stage.replaceChildren(item)
  // Start decoding the inside art while the reader is looking at the cover.
  const preload=book?[...new Set(pages.map(p=>p.src))].map(src=>{
   const img=new Image();img.src=src;return img
  }):[]
  function leaf(page,side,cover){
   const sheet=document.createElement(cover?'button':'span')
   const img=preload.find(i=>!i.parentNode&&i.getAttribute('src')===page.src)||new Image()
   sheet.className='sheet '+side
   if(cover){
    sheet.classList.add('inspectCover');sheet.setAttribute('aria-label',openLabel)
    sheet.onclick=()=>{if(!swiped)show(1)}
   }
   const {col=0,row=0,cols=1,rows=1}=page
   img.alt=page.label;img.draggable=false;if(!img.src)img.src=page.src
   img.style.cssText='width:'+cols*100+'%;height:'+rows*100+'%;left:'+(-col*100)+'%;top:'+(-row*100)+'%'
   sheet.append(img)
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
   prev.hidden=next.hidden=count.hidden=pages.length===1
   prev.disabled=index===0;next.disabled=index+(pair?2:1)>=pages.length
   count.textContent=cover?'Cover':(index+(book?0:1))+(pair?'–'+(index+1):'')+' / '+(pages.length-(book?1:0))
   if(cover&&el.open)item.firstChild.focus({preventScroll:true})
  }
  const turn=step=>show(index+(book&&index>0?2:1)*step)
  prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);close.onclick=()=>el.close()
  el.onkeydown=e=>{
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
   if(e.key==='Escape'){e.preventDefault();el.close()}
  }
  stage.onpointerdown=e=>{if(e.isPrimary){down=e;swiped=false}}
  stage.onpointercancel=()=>{down=null}
  stage.onpointerup=e=>{
   if(!down||e.pointerId!==down.pointerId)return
   const dx=e.clientX-down.clientX,dy=e.clientY-down.clientY;down=null
   if(Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy)){swiped=true;turn(dx<0?1:-1)}
  }
  stage.onclick=e=>{if(swiped){e.preventDefault();swiped=false}}
  el.onclose=()=>{finishTurn?.();stage.replaceChildren();onClose?.()}
  el.showModal();show(0)
  return true
 }
 globalThis.inspectCatieBook=onClose=>globalThis.inspectObject({
  name:'Catie’s sketchbook',bound:true,openLabel:'Open sketchbook',onClose,
  pages:[{src:'Catie/Cover.webp',label:'Grey book with a smiling lemon sticker'},
   {src:'Catie/Inside.webp',label:'If lost, please return to Catie. Reward for return, one lemonade. Catie has golden pigtails and a striped shirt at the lemonade stand.'},
   ...['The crown','Wind','Sparks','Sunshine','Flowers','The blue sleeve'].map((label,i)=>({src:'Catie/Pages.webp',label,cols:2,rows:3,col:i%2,row:Math.floor(i/2)}))]
 })
})()
