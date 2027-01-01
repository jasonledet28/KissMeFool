// Share the ride slot below the watch. Leave the movement pad and its pointer alone.
function compactControls(api){
  const watch=document.getElementById('mapBox')
  const ride=document.getElementById('rideExit')
  const exitIcon=ride.innerHTML
  const camera=document.createElement('button')
  camera.id='compactView'
  camera.type='button'
  camera.hidden=true
  const style=document.createElement('style')
  style.textContent=`
    #compactView{
      --size:clamp(46px,calc(var(--watch-width) * .53),66px);
      position:absolute;top:calc(100% + clamp(7px,1.4vh,14px));left:calc(50% - var(--size) - 10px);
      width:var(--size);aspect-ratio:1;transform:translateX(-50%);appearance:none;
      padding:0;border:0;border-radius:50%;background:none;cursor:pointer;touch-action:manipulation
    }
    #compactView svg{display:block;width:100%;pointer-events:none}
    #compactView:active{transform:translate(-50%,2px) scale(.95)}
    /* Back the cutouts with watch cream so street colors never fill the symbols. */
    :is(#compactView,#rideExit[data-compact]) svg{
      background:radial-gradient(circle closest-side,#fff9e9 92%,transparent 93%)
    }
    :is(#compactView,#rideExit[data-compact]) svg>circle{fill:#231f1b;fill-opacity:1}
    :is(#compactView,#rideExit[data-compact]):active svg>circle{fill:#483b32}
    #compactView[hidden],#mapBox:is(.big,.incoming) #compactView,body:has(#invBig[open]) #compactView,
    body.compactDriving #ui [data-k=J],body.compactDriving #ui #shoeRun{display:none!important}
    @media(max-width:490px){
      #compactView{left:50%;top:calc(100% + clamp(7px,1.4vh,14px) + var(--size) + 10px)}
      body.compactDriving #watchTask{max-width:calc(100% - 2 * (var(--ui-side) + var(--watch-width)))}
    }`
  document.head.append(style)
  watch.append(camera)
  // Share rideExit's mask treatment and the camera shape on the watch.
  function icon(id,art){
    return `<svg viewBox="0 0 68 68" aria-hidden="true"><defs><mask id="compact${id}">
      <rect width="68" height="68" fill="#fff"/><g fill="#000" stroke="#000" stroke-linejoin="round">${art}</g>
      </mask></defs><circle cx="34" cy="34" r="33" fill="#1a1a1a" fill-opacity=".58" mask="url(#compact${id})"/></svg>`
  }
  const enterIcon=icon('Ride','<path stroke-width="4" d="M17 32l5-11h24l5 11v12H17Z"/><path d="M22 31l3-7h18l3 7Z" fill="white" stroke="none"/><path stroke-width="6" stroke-linecap="round" d="M21 43v5m26-5v5"/><path stroke="#fff" stroke-width="4" d="M20 38h6m16 0h6"/>')
  const stopIcon=icon('Stop','<rect x="21" y="21" width="26" height="26" rx="4"/>')
  camera.innerHTML=icon('Camera','<path d="M17 24h7l4-6h12l4 6h7q3 0 3 4v16q0 4-4 4H18q-4 0-4-4V28q0-4 3-4Z"/><circle cx="34" cy="35" r="8" fill="none" stroke="white" stroke-width="4"/>')
  let mode='',inside=null
  function label(button,text){
    button.title=text
    button.setAttribute('aria-label',text)
  }
  for(const type of ['pointerdown','pointerup','touchstart','touchend','keydown','keyup'])
    camera.addEventListener(type,e=>e.stopPropagation())
  function blocked(){
    return watch.matches('.big,.incoming')||document.querySelector('#invBig[open]')
  }
  camera.addEventListener('click',e=>{
    e.stopPropagation()
    if(!camera.hidden&&!blocked())api.switchView()
  })
  // Capture only while the car owns this button. The usual wagon and board
  // handlers remain intact, including their keyboard and touch handling.
  ride.addEventListener('click',e=>{
    if(!mode)return
    e.stopImmediatePropagation()
    if(blocked()||ride.hidden||e.detail>1)return
    if(mode==='enter')api.enter()
    else api.exit()
  },true)
  function update(active,near){
    const next=active?(api.moving()?'stop':'exit'):near?'enter':''
    if(next!==mode){
      mode=next
      document.body.classList.toggle('compactDriving',!!active)
      camera.hidden=!active
      inside=null
      if(mode){
        ride.dataset.compact=mode
        ride.hidden=false
        ride.innerHTML=mode==='enter'?enterIcon:mode==='stop'?stopIcon:exitIcon
        label(ride,mode==='enter'?'Ride in car':mode==='stop'?'Stop car':'Get out of car')
      }else{
        delete ride.dataset.compact
        ride.hidden=true
        ride.innerHTML=exitIcon
        ride.title=''
        ride.removeAttribute('aria-label')
      }
    }
    if(active&&inside!==api.inside()){
      inside=api.inside()
      label(camera,inside?'Switch to outside view':'Switch to driver’s view')
    }
  }
  return {update}
}
