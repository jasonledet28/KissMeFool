(()=>{
 const parts=location.pathname.endsWith('/Character%20Parts.html')||decodeURIComponent(location.pathname).endsWith('/Character Parts.html')
 const send=msg=>window.webkit.messageHandlers.studio.postMessage(msg)
 const host=document.createElement('div')
 const width='clamp(172px,14.4vw,204px)'
 host.style='position:fixed;inset:0 auto 0 0;z-index:100;background:#232e28;width:'+width
 document.body.prepend(host)
 document.body.style.paddingLeft=width
 const shadow=host.attachShadow({mode:'open'})
 const groups=[
  ['STUDIO',[
   ['Home','M3 11L12 3l9 8v10h-6v-7H9v7H3Z'],
   ['Agents','M8 14a4 4 0 1 0-.01 0M1 22q0-6 7-6t7 6M14 4a3.6 3.6 0 1 1 1 7M15 13q7 0 7 6h-4M3 4l1-2 1 2 2 1-2 1-1 2-1-2-2-1Z'],
   ['Project','M3 6h7l2 3h9v11H3ZM3 10h18'],
   ['Business Plans','M8 5H5v16h14V5h-3M9 3h6v4H9zM8 12l2 2 5-5M8 17h7']]],
  ['CREATE',[
   ['World Editor','M2 5l7-3 7 3 6-3v17l-6 3-7-3-7 3ZM9 2v17M16 5v17'],
   ['Characters','M12 12a5 5 0 1 0-.01 0M3 21q1-8 9-8t9 8'],
   ['Asset Library','M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z'],
   ['Accessories Shop','M2 15Q2 5 10 5T19 14L22 17Q22 20 13 17L2 16ZM2 15Q9 12 19 14M10 5Q6 8 7 14M10 4h1']]],
  ['REVIEW',[
   ['Animation Review','M3 5h18v14H3zM10 9l5 3-5 3zM7 2v3m10-3v3M7 19v3m10-3v3'],
   ['Cast Height Ruler','M5 2h14v20H5zM5 6h7M5 10h4M5 14h7M5 18h4'],
   ['Feedback Inbox','M2 13 6 4h12l4 9v7H2zM2 13h6l2 3h4l2-3h6M9 8h6']]],
  ['STORY',[
   ['Game Plan','M3 3h7v6H3zM14 15h7v6h-7zM6 9v9h8M13 6h5v6'],
   ['Character Development','M4 3h10v4M4 3v18h16v-7M8 16l1-4L19 2l3 3-10 10Z'],
   ['Dialogue','M3 4h18v13h-9l-6 5v-5H3ZM7 9h10M7 13h6'],
   ['Missions','M5 22V3q5-3 9 0t7 0v11q-3 3-7 0t-9 0']]],
  ['DESIGN',[
   ['UI Editor','M3 4h18v16H3ZM3 9h18M10 9v11M14 13h4M14 16h2'],
   ['Texture Editor','M3 6q3-4 6 0t6 0t6 0M3 12q3-4 6 0t6 0t6 0M3 18q3-4 6 0t6 0t6 0'],
   ['Effects','M12 2q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10ZM19 2v5m-2-2h5'],
   ['Sound Studio','M3 10v4m4-9v14m5-17v20m5-16v12m4-8v4']]],
  ['STYLE GUIDE',[
   ['Device Settings','M3 4h13v5M3 4v15h6M12 10h9v11h-9zM15 18h3M6 16h2'],
   ['Color Palette','M12 2a10 10 0 1 0 0 20c3 0 3-3 2-4s-1-4 2-4h3c5 0 3-12-7-12ZM7 10h1M11 6h1M16 8h1M7 15h1'],
   ['Bodega Style','M3 10v11h18V10M2 8l2-5h16l2 5q-2 5-5 1-2 4-5 0-3 4-5 0-3 4-5-1ZM7 21v-7h4v7M15 14h3v3h-3Z'],
   ['Furniture Style','M5 12V5q0-2 2-2h10q2 0 2 2v7M6 16V12a2 2 0 0 0-4 0v5q0 2 2 2h16q2 0 2-2v-5a2 2 0 0 0-4 0v4ZM5 19v3m14-3v3']]],
 ]
 const labels={Agents:'Team'}
 const parents={'Building Editor':'Asset Library','3D Object Study':'Asset Library','Rig Review':'Characters','Cast Review':'Characters','Hands & Feet':'Characters','Cast Study':'Characters','Animation Lab':'Characters','Character Parts':'Characters'}
 const item=([name,d])=>`<button data-page="${name}" ${name.length>15||name==='Device Settings'?'data-compact':''}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>${labels[name]||name}</button>`
 shadow.innerHTML=`<style>
 *{box-sizing:border-box}
 div{height:100%;display:flex;flex-direction:column;padding:0 9px;color:#fff9e9;font:13px/1.25 -apple-system,system-ui,sans-serif}
 strong{font:italic bold clamp(18px,1.5vw,21px)/1.1 Georgia;letter-spacing:-.9px;margin:19px 8px 9px;white-space:nowrap}em{color:#ffd061}
 nav{overflow:auto;scrollbar-width:thin;scrollbar-color:#647268 transparent;flex:1;scroll-padding-block:6px}
 nav::-webkit-scrollbar{width:4px}nav::-webkit-scrollbar-thumb{background:#667269;border-radius:4px}
 small{display:block;color:#b7c6bb;font:700 10px/1.2 system-ui;letter-spacing:1.5px;margin:17px 9px 6px}
 button{position:relative;width:100%;cursor:pointer;background:none;color:inherit;border:0;border-radius:8px;text-align:left;font:inherit;font-weight:500;display:flex;align-items:center;gap:8px;padding:8px;margin:1px 0}
 button:hover{background:#36473d}button:focus-visible{outline:2px solid #ffd053;outline-offset:-2px}
 button.on{background:#fbf6e9;color:#202820;font-weight:700}
 button[data-count]::after{content:attr(data-count);background:#ffd159;color:#272b24;margin-left:auto;min-width:17px;text-align:center;padding:2px 4px;border-radius:12px;font-size:10px;font-weight:bold}
 svg{width:17px;height:17px;flex:none}
 button.play{background:#ffd053;color:#252a1e;font-weight:700;justify-content:center;margin:10px 0 12px;padding:10px}
 button.play:hover{background:#ffe08a}button.play:focus-visible{outline-color:#fff}
 @media(max-width:1280px){button[data-compact],button[data-count]{font-size:12px;gap:6px;padding-inline:6px}}
 @media(max-height:905px){small{margin:12px 8px 4px}button{padding-block:6px}strong{margin-block:14px 4px}}
 @media(max-height:780px){small{margin:9px 8px 3px}button{padding-block:4px}button.play{padding:8px;margin-block:7px}strong{margin-block:11px 2px}}
 </style><div><strong>Scribble <em>Studio</em></strong><nav aria-label="Studio">`+
 groups.map(([heading,entries])=>'<small>'+heading+'</small>'+entries.map(item).join('')).join('')+
 '<\/nav><button data-page="Playtest" class="play">▶　Playtest</button></div>'
 const buttons=[...shadow.querySelectorAll('button')]
 window.setSection=name=>buttons.forEach(b=>{
  const active=b.dataset.page===(parents[name]||name)
  b.classList.toggle('on',active)
  if(active){b.setAttribute('aria-current','page');b.scrollIntoView({block:'nearest'})}
  else b.removeAttribute('aria-current')
 })
 window.studioBadge=count=>{
  const b=buttons.find(b=>b.dataset.page==='Feedback Inbox')
  if(!b)return
  if(count>0)b.dataset.count=count>99?'99+':count
  else delete b.dataset.count
  b.setAttribute('aria-label','Feedback Inbox'+(count?' · '+count+' need attention':''))
 }
 window.navigateLab=async name=>{
  if(parts){
   if(!await window.flushPartsForUpdate()){
    msg('Still in Character Parts. Finish the edit or use Save project if local saving failed.')
    return
   }
   window.publishCast()
  }
  if(parts&&name!=='Character Parts')send({page:name})
  else if(name==='Character Parts')send({view:'Character Parts.html',index:-1})
  else window.labPage(name)
 }
 buttons.forEach(b=>b.onclick=()=>{if(!b.classList.contains('on')||['Characters','Asset Library'].includes(b.dataset.page))window.navigateLab(b.dataset.page)})
 if(parts)window.setSection('Character Parts')
 else {window.labPage('Home');send({ready:true})}
})()
