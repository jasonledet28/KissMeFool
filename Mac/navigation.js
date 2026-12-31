(()=>{
 const parts=location.pathname.endsWith('/Character%20Parts.html')||decodeURIComponent(location.pathname).endsWith('/Character Parts.html')
 const send=msg=>window.webkit.messageHandlers.studio.postMessage(msg)
 const host=document.createElement('div')
 host.style='position:fixed;inset:0 auto 0 0;width:172px;z-index:100;background:#242b26'
 document.body.prepend(host)
 document.body.style.paddingLeft='172px'
 const shadow=host.attachShadow({mode:'open'})
 const entries=[
 ['Home','M3 11L12 3l9 8v10h-6v-7H9v7H3Z'],
 ['Agents','M8 14a4 4 0 1 0-.01 0M1 22q0-6 7-6t7 6M14 4a3.6 3.6 0 1 1 1 7M15 13q7 0 7 6h-4M3 4l1-2 1 2 2 1-2 1-1 2-1-2-2-1Z'],
 ['World Editor','M2 5l7-3 7 3 6-3v17l-6 3-7-3-7 3ZM9 2v17M16 5v17'],
 ['Characters','M12 12a5 5 0 1 0-.01 0M3 21q1-8 9-8t9 8'],
 ['Rig Review','M3 5h18v14H3zM10 9l5 3-5 3zM7 2v3m10-3v3M7 19v3m10-3v3'],
   ['Cast Height Ruler','M5 2h14v20H5zM5 6h7M5 10h4M5 14h7M5 18h4'],
 ['Cast Review','M2 20v-2q0-5 6-5t6 5v2ZM8 11a4 4 0 1 0-.01 0M16 4a4 4 0 0 1 0 7M16 13q6 0 6 6v1h-5'],
 ['Hands & Feet','M4 13V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v6-4a1.5 1.5 0 0 1 3 0v8l3-3q3-1 2 2l-5 7q-2 3-7 2-5-1-5-9Z'],
 ['Asset Library','M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z'],
 ['Accessories Shop','M2 15Q2 5 10 5T19 14L22 17Q22 20 13 17L2 16ZM2 15Q9 12 19 14M10 5Q6 8 7 14M10 4h1'],
 ['Furniture & Collectibles','M3 20h18M5 20V9h14v11M4 9h16M8 9V5q4-5 8 0v4M8 13h8M8 16h8'],
 ['UI Editor','M3 4h18v16H3ZM3 9h18M10 9v11M14 13h4M14 16h2'],
 ['Texture Editor','M3 6q3-4 6 0t6 0t6 0M3 12q3-4 6 0t6 0t6 0M3 18q3-4 6 0t6 0t6 0'],
 ['Color Palette','M12 2a10 10 0 1 0 0 20c3 0 3-3 2-4s-1-4 2-4h3c5 0 3-12-7-12ZM7 10h1M11 6h1M16 8h1M7 15h1'],
 ['Character Development','M4 3h10v4M4 3v18h16v-7M8 16l1-4L19 2l3 3-10 10Z'],
 ['Dialogue','M3 4h18v13h-9l-6 5v-5H3ZM7 9h10M7 13h6'],
 ['Missions','M5 22V3q5-3 9 0t7 0v11q-3 3-7 0t-9 0'],
 ['Sound Studio','M3 10v4m4-9v14m5-17v20m5-16v12m4-8v4'],
 ['Effects','M12 2q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10ZM19 2v5m-2-2h5'],
 ['Project','M3 6h7l2 3h9v11H3ZM3 10h18']]
 shadow.innerHTML=`<style>*{box-sizing:border-box}section{display:flex;flex-direction:column;height:100%;overflow:auto;padding:23px 10px;color:#fff9e9;font:13px system-ui}strong{font:italic bold 21px Georgia;letter-spacing:-1px;padding:0 7px 6px}em{color:#ffcc50}small{font-size:10px;color:#bec6b9;letter-spacing:1.5px;margin:21px 10px 6px;font-weight:700}button{cursor:pointer;background:none;color:inherit;border:0;border-radius:8px;text-align:left;font:inherit;font-weight:500;display:flex;align-items:center;gap:9px;padding:9px 9px;margin:1px 0}button[data-shop]{font-size:12px;gap:6px;padding-inline:7px}button:hover{background:#38443c}button.on{background:#f9f4e8;color:#202820;font-weight:700}svg{width:17px;height:17px;flex:none}button.play{background:#ffd053;color:#252a1e;font-weight:700;justify-content:center;margin:16px 0 0}button.play:hover{background:#ffe08a}
 section{overflow-x:hidden;scrollbar-width:thin;scroll-padding-bottom:62px}
 section::-webkit-scrollbar{width:5px}
 section::-webkit-scrollbar-thumb{background:#667269;border-radius:4px}
 strong{white-space:nowrap}
 button.play{position:sticky;bottom:0;box-shadow:0 13px 0 8px #242b26}
 @media(max-height:965px){
  section{padding-block:17px}
  button{padding-block:7px}
  small{margin-block:16px 5px}
 }
 @media(max-height:820px){
  section{padding-block:12px;padding-inline:8px}
  button{padding-block:6px;gap:7px;padding-inline:7px}
  small{margin-block:12px 4px}
  button.play{margin-top:10px}
 }
 @media(max-height:766px){
  button{padding-block:5px}
  small{margin-block:9px 3px}
 }
 </style><section><strong>Scribble <em>Lab</em></strong><small>PARK SLOPE</small>`+entries.map(([name,d])=>(name==='World Editor'?'<small>BUILD</small>':name==='Color Palette'?'<small>STYLE GUIDE</small>':name==='Character Development'?'<small>STORY & FX</small>':name==='Project'?'<div style="flex:1;min-height:20px"></div>':'')+`<button ${['Accessories Shop','Furniture & Collectibles'].includes(name)?'data-shop':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>${name}</button>`).join('')+'<button class=play>▶　Playtest</button></section>'
 const buttons=[...shadow.querySelectorAll('button')]
 window.setSection=name=>buttons.forEach(b=>b.classList.toggle('on',b.textContent===({'Building Editor':'Asset Library','3D Object Study':'Asset Library','Cast Study':'Characters','Animation Lab':'Characters','Character Parts':'Characters'}[name]||name)))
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
 buttons.forEach(b=>b.onclick=()=>{if(!b.classList.contains('on')||['Characters','Asset Library'].includes(b.textContent))window.navigateLab(b.classList.contains('play')?'Playtest':b.textContent)})
 if(parts)window.setSection('Character Parts')
 else {window.labPage('Home');send({ready:true})}
})()
