// Prints are separate from map undo and scene exports. The Mac preview uses
// temporary WebKit storage, so ask the host for the album on first open.
const photoBook=(()=>{
 const key='scribble.photos.v1',capacity=24
 let photos=null,page=0,focus=-1,busy=false,panel,icon,shot='',status='',pending
 function capture(){
  renderGameView()
  const src=renderer.domElement,canvas=document.createElement('canvas')
  const scale=Math.min(1,960/Math.max(src.width,src.height))
  canvas.width=Math.round(src.width*scale);canvas.height=Math.round(src.height*scale)
  canvas.getContext('2d').drawImage(src,0,0,canvas.width,canvas.height)
  return canvas.toDataURL('image/jpeg',.86)
 }
 function sync(next){
  if(busy)return
  busy=true;pending=next;status=''
  try{
   if(window.labPhotoStore){
    window.webkit.messageHandlers.studio.postMessage({album:next?'write':'read',prints:next||[]})
    draw();return
   }
   if(next)localStorage.setItem(key,JSON.stringify(next))
   done(true,next||JSON.parse(localStorage.getItem(key)||'[]'))
  }catch{done(false)}
 }
 function done(ok,items){
  busy=false
  if(ok){
   photos=items||pending
   if(pending&&focus<0)page=Math.floor((photos.length-1)/4)
   focus=-1;page=Math.min(page,Math.max(0,Math.ceil(photos.length/4)-1))
  }else status=photos?'Couldn’t save. Try again.':'Couldn’t load photos.'
  pending=null;draw()
 }
 window.photoBookSaved=done
 function draw(){
  if(!panel?.classList.contains('photoBook'))return
  const count=photos?.length||0,pages=Math.max(1,Math.ceil(count/4))
  const arrow=d=>'<svg viewBox="0 0 32 32"><path d="M19 8l-8 8 8 8" transform="rotate('+d+' 16 16)" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>'
  panel.innerHTML=`<div class="binding" aria-hidden="true">${'<i></i>'.repeat(5)}</div>
  <div class="printPage"><header><b>Photo Album</b><svg viewBox="0 0 48 40" fill="#ffcf49" stroke="#29231d" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="M15 4l8 9 12-3-6 11 7 11-13-3-9 9 1-13L4 19l12-4Z"/><path d="M36 5l3-3m0 15 6-1M5 29l-3 3" fill="none"/></svg></header>
  <div class="prints"></div><footer><button aria-label="Previous page" ${!page?'disabled':''}>${arrow(0)}</button><span>Page ${page+1} / ${pages}</span><button aria-label="Next page" ${page+1>=pages?'disabled':''}>${arrow(180)}</button></footer></div>`
  const grid=panel.querySelector('.prints'),footer=panel.querySelector('footer')
  if(!photos){grid.textContent=status||'Opening…';return}
  if(focus>=0){
   grid.classList.add('enlarged')
   const img=new Image();img.src=photos[focus].src;img.alt='Photo '+(focus+1);grid.append(img)
   grid.onclick=()=>{focus=-1;draw()}
   footer.innerHTML='<button>Back</button><span></span><button>Remove</button>'
   footer.firstChild.onclick=grid.onclick
   footer.lastChild.onclick=()=>{if(!busy&&confirm('Remove this photo from your album?'))sync(photos.filter((_,i)=>i!==focus))}
  }else{
   footer.firstChild.onclick=()=>{page--;draw()}
   footer.lastChild.onclick=()=>{page++;draw()}
   for(let i=page*4;i<page*4+4;i++){
    const entry=photos[i],slot=document.createElement(entry?'button':'div')
    slot.className='mount';grid.append(slot)
    if(entry){
     const img=new Image(),label=document.createElement('span')
     img.src=entry.src;img.alt='Photo '+(i+1);label.textContent=entry.caption
     slot.append(img,label);slot.onclick=()=>{focus=i;draw()}
    }else if(!count&&!i&&shot){
     const img=new Image();img.src=shot;img.alt='Current view'
     slot.classList.add('proof');slot.append(img,'Current view')
    }else slot.textContent=String(i+1).padStart(2,'0')
   }
   const take=document.createElement('button')
   take.className='shutter';take.append(icon.cloneNode(true),count===capacity?'Album full':'Take photo')
   take.disabled=busy||count>=capacity
   take.onclick=()=>{
    try{
     const src=capture(),caption=document.querySelector('#mapTime span')?.textContent||'Brooklyn'
     sync([...photos,{src,caption}])
    }catch{status='Couldn’t take photo.';draw()}
   }
   panel.querySelector('header').append(take)
  }
  if(status||busy||window.labEditBridge&&!window.labPhotoStore)footer.querySelector('span').textContent=status||(busy?'Saving…':'Preview only')
 }
 return (target,button)=>{
  panel=target;icon=button.firstElementChild;focus=-1;status=''
  panel.setAttribute('aria-label','Photo album')
  if(!photos?.length)try{shot=capture()}catch{shot=''}
  if(!photos&&!busy)sync(null);else draw()
 }
})()
