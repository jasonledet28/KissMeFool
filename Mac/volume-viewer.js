// A disposable fitting room for the saved views and game models.
function showFittings(list,read,initial=0){
 const d=document.createElement('dialog')
 d.setAttribute('aria-label','Cast fittings')
 d.innerHTML=`<style>
 dialog.fittings{max-width:94vw;padding:0;border:0;border-radius:22px;color:#282421;background:#faf7ee;width:min(94vw,1150px);max-height:94vh;box-shadow:0 24px 80px #25160944;font:16px -apple-system,BlinkMacSystemFont,sans-serif}
 .fittings::backdrop{background:#241f1db3}
 .fittings .tools{display:flex;align-items:center;gap:10px;padding:14px 20px;flex-wrap:wrap;background:#eee9dd}
 .fittings :is(button,select){font:600 15px -apple-system,BlinkMacSystemFont,sans-serif;border:1px solid #d4cebd;border-radius:9px;padding:8px 13px;background:#fffdf8;color:#27221e;cursor:pointer;height:auto}
 .fittings button:hover{background:#e0d5be}
 .fittings .action{background:#155b50;color:white}
 .fittings .action:hover{background:#134a42}
 .fittings .space{flex:1}
 .fittings .twins{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));text-align:center;font-weight:700;color:#16594e;padding:17px 0 0}
 .fittings .twins div+div{border-left:1px solid #d7d1c3;color:#97481f}
 .fittings canvas{width:min(45vw,56vh,530px);height:auto;display:block;margin:0 auto;position:static;max-width:100%;background:none}
 .fittings .note{padding:10px 16px;text-align:center;font:14px/1.5 -apple-system,BlinkMacSystemFont,sans-serif}
 .fittings input{accent-color:#166056;width:132px}
 </style>
 <div class="tools"><button aria-label="Previous character">←</button><select aria-label="Character"></select><button aria-label="Next character">→</button><span class="space"></span><select aria-label="Action"></select><button class="action">Pause</button><button>Close</button></div>
 <div class="twins"><div>Saved 2D<canvas width="960" height="960"></canvas></div><div>3D · Game model<canvas width="960" height="960"></canvas></div></div>
 <div class="tools"><label>Time <input aria-label="Time" type="range" min="0" max="6" value="0" step=".025"></label><span class="space"></span><label>Turn <input aria-label="Turn" type="range" min="-180" max="180" value="0"></label><button>Front</button><button>Full screen</button></div>
 <div class="note" role="status"></div>`
 d.className='fittings';document.body.append(d);d.showModal()
 const all=k=>d.querySelectorAll(k)
 const [prev,next,play,close,front,full]=all('button'),[pick,act]=all('select'),[time,angle]=all('input')
 const [flat,solid]=all('canvas'),note=d.querySelector('.note')
 const stage=document.createElement('canvas'),pens=[flat,solid].map(c=>c.getContext('2d'))
 let job,engine,serial=0,last=0,t=0,zoom=1,running=true,ready=false
 const stop=()=>{cancelAnimationFrame(job);serial++;engine?.dispose();d.remove()}
 d.onclose=stop;close.onclick=()=>d.close()
 try{engine=modelReview(THREE,stage)}catch(e){note.textContent='3D preview unavailable. '+e.message;return}
 list.forEach(([id,name],i)=>pick.add(new Option((i+1)+' / '+list.length+'   ·   '+name,i)))
 function render(){
  if(!ready)return
  const a=engine.draw(act.value,t,Number(angle.value)*Math.PI/180)
  for(const [i,c] of pens.entries()){
   c.clearRect(0,0,960,960);c.fillStyle='#dad6ca';c.fillRect(0,849,960,2)
   c.drawImage(i?stage:a,480-480*zoom,850-794*zoom,960*zoom,960*zoom)
  }
  flat.parentElement.firstChild.nodeValue=act.value==='Dribble'?'Saved 2D · Idle':'Saved 2D'
  time.value=t
 }
 function loop(ms){
  if(ready&&running&&ms-last>=1000/30){
   if(last)t=(t+Math.min(.1,(ms-last)/1000))%6
   last=ms;render()
  }
  job=requestAnimationFrame(loop)
 }
 function pause(on){
  running=!on;last=0;play.textContent=running?'Pause':'Play'
 }
 async function choose(i){
  const token=++serial
  i=(i+list.length)%list.length;pick.value=i;ready=false
  const [id,name,key]=list[i]
  const action=act.value||(id==='r62'?'Float':'Idle')
  act.replaceChildren()
  for(const a of ['Rest','Idle','Walk','Run','Wave','Talk','Hop',...(id==='r62'||/^b\d+$/.test(id)||id==='capbird'?['Float']:[]),...(id==='ballmouse'?['Dribble']:[])])act.add(new Option(a==='Rest'?'Stand':a,a))
  act.value=id==='ballmouse'&&action==='Idle'?'Dribble':id==='r62'?'Float':[...act.options].some(o=>o.value===action)?action:'Idle'
  note.textContent='Fitting '+name+'…'
  for(const c of pens)c.clearRect(0,0,960,960)
  try{
   const install=await engine.load(key,await read(id,key),id)
   if(token!==serial)return
   install()
   const ref=engine.draw('Rest',0,0).getContext('2d').getImageData(0,0,960,960).data
   let width=1,height=1
   for(let p=3;p<ref.length;p+=4)if(ref[p]>100){
    width=Math.max(width,Math.abs((p>>2)%960-480))
    height=Math.max(height,794-Math.floor((p>>2)/960))
   }
   zoom=Math.min(690/(height+65),350/(width+36),2.35)
   note.textContent='Same scale and baseline  ·  Turn through 360°  ·  Saved views on the left'
   ready=true;t=last=0;render()
  }catch(e){if(token===serial)note.textContent='Could not fit '+name+'. '+e.message}
 }
 prev.onclick=()=>choose(+pick.value-1);next.onclick=()=>choose(+pick.value+1)
 pick.onchange=()=>choose(+pick.value)
 act.onchange=()=>{t=last=0;render()}
 play.onclick=()=>pause(running)
 time.oninput=()=>{pause(true);t=+time.value;render()}
 angle.oninput=render;front.onclick=()=>{angle.value=0;render()}
 // A modal dialog cannot be the fullscreen element. Expand the document.
 full.hidden=!document.fullscreenEnabled
 full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
 choose(initial);job=requestAnimationFrame(loop)
}
