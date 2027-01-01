// Device defaults belong to the game export, separate from scene and rig edits.
function deviceSettingsPage(area){
 const store=window.lacesDeviceSettings
 const devices=[['phone','Phone','iPhone'],['tablet','Tablet','iPad']]
 const controls=[
  ['distance','Camera distance',70,170],
  ['height','Camera height',70,140],
  ['shoes','High-top scale',70,150],
  ['joystick','Joystick scale',75,150],
  ['jump','Jump scale',75,150]
 ]
 const card=([id,title,platform])=>`
  <article class="card" aria-labelledby="device-${id}">
   <header>
    <h2 id="device-${id}"><svg aria-hidden="true" viewBox="0 0 36 30" fill="none" stroke="currentColor" stroke-width="2">
     <rect x="2" y="${id==='phone'?7:3}" width="32" height="${id==='phone'?16:24}" rx="4"/>
     <path d="M6 13v4" stroke-linecap="round"/>
    </svg>${title}</h2>
    <button type="button" aria-label="Reset ${title} defaults" title="Restore ${platform} defaults" data-reset="${id}">Reset</button>
   </header>
   ${controls.map(([key,label,min,max])=>{
    const field='device-'+id+'-'+key
    return `<div class="deviceRow">
     <div class="line"><label for="${field}">${label}</label><output for="${field}"></output></div>
     <input id="${field}" type="range" aria-label="${title} ${label.toLowerCase()}" min="${min}" max="${max}" step="5">
     <div class="line" aria-hidden="true"><span>${min}%</span><span>${max}%</span></div>
    </div>`
   }).join('')}
   <p>${platform} defaults · ${controls.map(([key])=>store.defaults[id][key]+'%').join(' / ')}</p>
  </article>`
 area.innerHTML=`<div class="styleBook deviceSettings">
  <style>
   .deviceSettings .devices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,258px),1fr));gap:18px}
   .deviceSettings h2{display:flex;gap:12px;align-items:center;margin:0}
   .deviceSettings h2 svg{width:36px;color:var(--green)}
   .deviceSettings .deviceRow{padding:10px 0;border-top:1px solid var(--edge)}
   .deviceSettings article header{margin-bottom:16px}
   .deviceSettings label{font-size:15px;margin:0}
   .deviceSettings output{color:var(--green);font-size:17px;font-weight:700;font-variant-numeric:tabular-nums}
   .deviceSettings input{display:block;width:100%;height:26px;margin:3px 0 0;cursor:pointer}
   .deviceSettings .deviceRow span,.deviceSettings article p{font-size:12px;color:#63665b}
   .deviceSettings article p{border-top:1px solid var(--edge);padding-top:14px}
   .deviceSettings [role=status]{color:var(--green);font-weight:600}
   .deviceSettings [role=status].failed{color:#9f3929}
   @media(max-height:750px){
    .deviceSettings .lead{font-size:14px;margin-bottom:15px}
    .deviceSettings .deviceRow{padding:5px 0}
    .deviceSettings .deviceRow .line[aria-hidden]{display:none}
    .deviceSettings .deviceRow input{height:23px;margin:0}
    .deviceSettings article p{display:none}
    .deviceSettings article{padding:14px}
    .deviceSettings article header{margin-bottom:8px}
   }
  </style>
  <header><div><small>STYLE GUIDE</small><h1>Device Settings</h1></div>
   <div role="status">Changes save automatically</div></header>
  <p class="lead">Set the follow camera, high-tops and touch controls for each device. New builds use these settings. Story shots keep their own framing.</p>
  <div class="devices">${devices.map(card).join('')}</div>
 </div>`
 const status=area.querySelector('[role=status]')
 function refresh(data){
  for(const [id] of devices)for(const [key] of controls){
   const input=area.querySelector('#device-'+id+'-'+key)
   input.value=data[id][key]
   const text=input.value+'%'
   input.setAttribute('aria-valuetext',text)
   area.querySelector('output[for="'+input.id+'"]').value=text
  }
 }
 function save(id,changes){
  const data=store.read()
  const ok=store.save({...data,[id]:{...data[id],...changes}})
  refresh(store.read())
  status.classList.toggle('failed',!ok)
  status.textContent=ok?'Saved on this Mac':'Couldn’t save. Restored the last saved values.'
 }
 for(const [id] of devices){
  for(const [key] of controls){
   const input=area.querySelector('#device-'+id+'-'+key)
   input.oninput=()=>save(id,{[key]:input.valueAsNumber})
  }
  area.querySelector('[data-reset="'+id+'"]').onclick=()=>save(id,store.defaults[id])
 }
 refresh(store.read())
}
