// The stitched pocket and the selected category share the same silhouette.
const pocketArt=`
 <path class="pocketTab" fill="#ffd34e" d="M53 13h7v10h-7Z"/>
 <path class="pocketEdge" fill="#fff9e9" stroke-width="4" d="M6 15Q6 5 16 5H44Q54 5 54 15V39Q54 45 48 48L34 55Q30 57 26 55L12 48Q6 45 6 39Z"/>
 <path stroke-width="1.6" stroke-dasharray="2.7 2.9" d="M11 17Q11 11 17 11H43Q49 11 49 17V38Q49 42 45 44L30 51 15 44Q11 42 11 38Z"/>
 <path stroke="#967d5e" stroke-width="1" d="m15 36 3-3m-2 6 5-5m19 3 4-4"/>`;
const pocketButton=document.createElement('button');
pocketButton.id='pocketButton';pocketButton.hidden=true;
pocketButton.setAttribute('aria-label','Open inventory');
pocketButton.setAttribute('aria-haspopup','dialog');
pocketButton.title='Inventory (I)';
pocketButton.innerHTML=appIcon(pocketArt);
document.body.append(pocketButton);
const invBigEl=document.createElement('dialog');
invBigEl.id='invBig';invBigEl.setAttribute('aria-label','Inventory');
invBigEl.innerHTML=`
<div class="shoeCase">
<svg aria-hidden="true" viewBox="0 0 1000 900" preserveAspectRatio="none" fill="none" stroke="#291f19" stroke-linejoin="round" stroke-linecap="round">
 <defs>
  <pattern id="soleHatch" width="14" height="14" patternUnits="userSpaceOnUse"><path stroke-width="4" d="M0 14 14 0"/></pattern>
  <radialGradient id="soleGold"><stop stop-color="#ffda75"/><stop offset="1" stop-color="#f8bb4e"/></radialGradient>
 </defs>
 <g class="shoeShell">
 <path fill="#fff7e4" stroke-width="12" d="M196 -20C174 220 44 476 48 732C48 970 247 1010 497 1010S952 970 952 719C952 499 830 214 803 -20Q796 -65 500 -65T196 -20Z"/>
 <path fill="url(#soleGold)" stroke-width="9" d="M253 -20C220 242 105 482 106 724C105 911 265 952 497 952S894 911 894 723C895 501 784 244 747 -20Z"/>
 <path stroke-width="5" stroke-dasharray="17 13" d="M224 -16C190 250 76 479 77 730C78 940 256 981 497 981S924 940 923 726C922 481 804 241 776 -16Q775 -37 500 -37T224 -16"/>
 <path fill="url(#soleHatch)" stroke="none" d="M243 127Q213 290 499 279Q782 289 756 130Z"/>
 <path fill="#fff7e4" stroke-width="11" d="M243 -28Q222 151 260 202Q299 262 500 255Q707 259 742 198Q778 143 757 -28Q500 -64 243 -28Z"/>
 <path stroke-width="4" stroke-dasharray="16 13" d="M268 45Q255 140 279 182Q308 228 500 228Q691 228 720 181Q744 148 732 45"/>
 <path stroke-width="8" fill="#ffc938" d="M607 64H692V135Q692 145 682 145H618Q608 145 608 135Z"/>
</g></svg>
<svg class="shoeBow" aria-hidden="true" viewBox="0 0 1300 640" fill="none" stroke="#291f19" stroke-linecap="round" stroke-linejoin="round">
 <defs>
  <path id="pocketCord" d="M643 55C424 25 175 79 154 236S126 394 51 538M668 56C894 24 1092 95 1128 250S1205 384 1242 550"/>
  <path id="pocketLoops" d="M628 56C534 26 322 -32 327 57S547 64 628 56ZM669 56C787 30 971 -32 974 54S784 75 669 56Z"/>
 </defs>
 <use href="#pocketCord" stroke-width="44"/><use href="#pocketCord" stroke="#fff7e4" stroke-width="25"/>
 <path fill="#fff7e4" stroke-width="8" d="M36 532q17-4 30 14l-22 45q-6 14-21 7t-9-22ZM1228 557q5-15 28-12l18 49q5 15-10 20t-20-11Z"/>
 <use href="#pocketLoops" stroke-width="54"/><use href="#pocketLoops" stroke="#fff7e4" stroke-width="33"/>
 <path fill="#fff7e4" stroke-width="10" d="M651 24Q599 1 601 60Q597 109 650 96Q702 110 699 56Q697 6 651 24Z"/>
 <path stroke-width="6" d="M644 26Q665 48 653 83"/>
</svg>
<div id="pocketContents"></div>
</div>
<div id="pocketCash"></div>`;
document.body.append(invBigEl);
const pocketClose=document.getElementById('mapClose').cloneNode(true);
pocketClose.id='pocketClose';pocketClose.setAttribute('aria-label','Close inventory');
invBigEl.append(pocketClose);
installAppButtons(invBigEl,[
 ['Pocket',pocketArt],
 ['Wardrobe',`<path fill="#a8d4dc" d="m22 12-14 9 7 12 6-3-2 21q13 3 26 0l-2-21 6 3 7-12-14-9q-10 10-20 0Z"/><path stroke-width="2" d="M22 13q9 18 20 0M20 46q12 3 24 0"/><path fill="#fff8df" stroke-width="2" d="M32 27h9v7l-5 3-4-3Z"/>`],
 ['Tools',`<path fill="#adc6c6" d="M38 12q6-3 12 0l-9 9 4 5 9-8q3 16-13 16L22 52Q11 57 11 45l19-19q-1-9 8-14Z"/><path d="m18 45 11-11" stroke-width="7" stroke="#e87855"/><circle cx="18" cy="45" r="2" fill="#261f1b" stroke="none"/>`],
 ['Vehicles',`<g stroke-width="3"><circle cx="16" cy="41" r="10"/><circle cx="48" cy="41" r="10"/><path d="m16 41 9-15h17L32 41H16m16 0-9-20m25 20-9-25h8M18 21h10"/><path d="M24 27h16L32 39Z" fill="#f07b5b"/></g>`],
 ['Food',`<path fill="#f4c35a" d="m11 19 13 34 29-29Q33 10 11 19Z"/><path fill="#dc9251" d="M12 23Q30 16 48 29q9-1 6-8Q34 7 11 15q-6 4 1 8Z"/><g fill="#dc604b" stroke-width="2"><circle cx="24" cy="30" r="4"/><circle cx="36" cy="29" r="3"/><circle cx="27" cy="40" r="3"/></g>`],
 ['Graffiti',`<g transform="rotate(14 32 32)"><path fill="#ffc638" d="M26 14V7h12v7Z"/><path fill="#78bcb8" d="M16 24q2-10 16-10t16 10Z"/><path fill="#fff9e9" d="M16 23h32v32H16Z"/><path fill="#ec805e" stroke-width="2.5" d="M16 24h32v5q-6 8-9 1-4-4-6 6-5 6-6-5-3-6-6 1l-5-2Z"/><path d="M15 54h34M15 23h34M26 42v2m12-2v2"/><path stroke-width="2" d="M29 47q3 4 6 0"/></g>`]
],renderInventoryPage);

function renderInventoryPage(panel,button){
  const page=button.title;
  invBigEl.querySelector('.shoeCase').hidden=page!=='Pocket';
  panel.dataset.page=page;
  panel.classList.remove('graffitiAlbum');
  if(page==='Pocket')return;
  panel.setAttribute('aria-label',page);
  if(page==='Graffiti')return beachStudio.showAlbum(panel);
  const title=document.createElement('strong'),body=document.createElement('div');
  title.textContent=page;body.className='inventoryRack';
  panel.append(title,body);
  const icon=()=>button.firstElementChild.cloneNode(true);
  function display(art,label,active=false,action=null){
    const tile=document.createElement(action?'button':'div'),caption=document.createElement('small');
    caption.textContent=label;tile.append(art,caption);
    if(active)tile.className='equipped';
    if(action){tile.onclick=action;tile.setAttribute('aria-pressed',String(active))}
    body.append(tile);
  }
  if(page==='Tools'){
    BLOCK_STORY.showTools(body);
    if(!body.querySelector('svg'))body.replaceChildren(icon(),body.querySelector('small'));
  }else if(page==='Wardrobe'){
    const current=globalThis.WARDROBE?.socks||'none';
    const names=globalThis.WARDROBE_SOCK_NAMES;
    const pairs=WARDROBE.ownedSocks;
    for(const id of ['none',...pairs]){
      const art=id==='none'?svgRide('<circle cx="32" cy="32" r="22" fill="#fff9e9"/><path d="M17 47 47 17"/>'):P2.sockPairCanvas(id);
      display(art,names[id],id===current,()=>{
        WARDROBE.equipSocks(id);
        panel.replaceChildren();renderInventoryPage(panel,button);
      });
    }
    if(globalThis.LUCKY_LACES?.owned()){
      const art=svgRide('<path fill="#ff735f" d="M30 29C4 2 1 35 27 34L13 49l5 4 14-17 12 18 6-4-13-17C68 33 56 3 34 28l6 1q13-12 10-4-1 4-15 4L30 29q-16 0-14-5 1-4 10 5Z"/><circle cx="32" cy="31" r="6" fill="#ffd357"/>');
      display(art,'Lucky laces',LUCKY_LACES.equipped(),()=>{
        const on=LUCKY_LACES.equip(!LUCKY_LACES.equipped());
        panel.replaceChildren();renderInventoryPage(panel,button);
        showAppHint(invBigEl,on?'Lucky laces · Run 20% faster':'Lucky laces put away',2000);
      });
    }
  }else if(page==='Vehicles'){
    const ride=globalThis.WARDROBE?.ride;
    const drawings={
      scooter:'<path d="M14 48h29l6-34h-9" stroke-width="5"/><path stroke="#e48354" d="M16 48h25"/><circle cx="13" cy="48" r="6" fill="#fdf6dc"/><circle cx="49" cy="48" r="6" fill="#fdf6dc"/>',
      skate:'<g transform="rotate(-14 32 32)"><path fill="#f8c853" d="M5 25q5 5 10 5h34q5 0 10-5v7q-4 5-10 5H15q-6 0-10-5Z"/><circle cx="17" cy="42" r="5"/><circle cx="47" cy="42" r="5"/></g>'
    };
    for(const v of globalThis.RIDES||[]){
      if(v.kind==='scooter'&&(!INTRO.homeKnown()||P2.welcomePending()))continue;
      if(v.kind==='skate'&&!globalThis.SKATE_LESSONS?.canRide())continue;
      const label=v.kind==='skate'&&SKATE_LESSONS.owned()?'Ollie’s old board':v.K.name;
      display(drawings[v.kind]?svgRide(drawings[v.kind]):icon(),label[0].toUpperCase()+label.slice(1),ride===v,v.kind==='skate'?()=>{
        if(INTERIOR.on||INTERIOR.busy||MISSIONS.active||P2.running||P2.deliveryOn()||!P.grounded||v.m.userData.editHidden){
          showAppHint(invBigEl,'Try outside between activities.',2000);return
        }
        toggleInv();
        if(ride===v)RIDE_API.hopOff();else RIDE_API.hopOn(v,true);
      }:null);
    }
    if(!body.children.length)display(icon(),'No rides yet');
  }else if(page==='Food'){
    for(const d of INV_DEFS.filter(d=>['hotdog','candy','soda','lemonade','jerky'].includes(d.id)&&inv[d.id]>0)){
      body.append(inventoryItem(d,true));
    }
    if(!body.children.length)display(icon(),'No food yet');
  }
}
function svgRide(art){
  const holder=document.createElement('div');holder.innerHTML=appIcon(art);return holder.firstElementChild;
}
function inventoryItem(d,caption=false){
  const item=document.createElement('button');
  item.title=d.name+' · '+d.desc;
  item.setAttribute('aria-label',d.name+' × '+inv[d.id]);
  item.append(invIcon(d));
  const label=(caption?d.name:'')+(inv[d.id]>1?' ×'+inv[d.id]:'');
  if(label)item.append(label);
  item.onclick=d.use||(()=>showAppHint(invBigEl,item.title,3200));
  return item;
}
const pocketContents=document.getElementById('pocketContents');
let pocketUnlocked=false,pocketLoaded=false;
function unlockPocket(){
  if(pocketUnlocked)return;
  pocketUnlocked=true;
  globalThis.MH?.save('pocketUnlocked',true);
}
function pocketDiscovered(){
  const intro=globalThis.INTRO;
  // A tutorial replay keeps existing inventory, but reveals the button at the first stomp.
  if(intro&&!intro.first&&['hang','controls','problem','first'].includes(intro.stage))return false;
  if(intro?.first||intro?.got?.length)unlockPocket();
  if(!pocketLoaded){
    pocketLoaded=true;
    if(MH.load('pocketUnlocked',false)||MH.load('socksOwned',[]).some(id=>id!=='none'))unlockPocket();
  }
  if(!pocketUnlocked){
    const w=globalThis.WARDROBE;
    if((w?.socks&&w.socks!=='none')||w?.ride||globalThis.BLOCK_STORY?.hasCrowbar||
       globalThis.beachStudio?.hasCollectible)unlockPocket();
  }
  return pocketUnlocked;
}
function renderInv(){
  pocketContents.replaceChildren();
  for(const d of INV_DEFS.filter(d=>inv[d.id]>0)){
    unlockPocket();
    pocketContents.append(inventoryItem(d));
  }
}
function pocketAvailable(){
  return (state==='play'||state==='near')&&!window.labEditing&&!globalThis.INTRO?.hold&&talk===null&&pocketDiscovered()&&
    !mapBox.classList.contains('big')&&!INTERIOR.busy&&tasksPanel.style.display!=='block'&&!document.querySelector('dialog[open]');
}
function toggleInv(){
  if(invBigEl.open){invBigEl.close();globalThis.gameSound?.ui('pocketClose');return}
  if(!pocketAvailable()||globalThis.INTRO?.inConversation?.())return;
  shoeStick.release();shoeStick.digital.clear();jumpSources.clear();
  for(const k of Object.keys(inp))inp[k]=false;
  dragging=false;tiltKey=0;
  renderInv();
  hideBalance();
  cashTotal.textContent=String(globalThis.P2?.coins??0);
  invBigEl.showModal();globalThis.gameSound?.ui('pocket');pocketClose.focus({preventScroll:true});
}
pocketButton.onclick=toggleInv;
pocketClose.onclick=toggleInv;
for(const type of ['pointerdown','pointerup','click','wheel','keyup']){
  invBigEl.addEventListener(type,e=>e.stopPropagation());
}
invBigEl.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.key.toLowerCase()==='i'||e.key==='Escape'){e.preventDefault();if(!e.repeat)toggleInv()}
});
function questFrame(){
  pocketButton.hidden=!pocketAvailable();
  pocketButton.disabled=!!globalThis.INTRO?.inConversation?.();
}

// Both meters use the same coin and type. Only a transaction reveals the HUD copy.
function balanceMeter(el){
  el.className='balanceMeter';
  el.innerHTML=coinArt;
  const amount=document.createElement('span');
  el.append(amount);
  return amount;
}
const cashTotal=balanceMeter(document.getElementById('pocketCash'));
const coinMeter=document.createElement('span');
coinMeter.id='coinCount';coinMeter.hidden=true;
coinMeter.setAttribute('aria-hidden','true');
const coinTotal=balanceMeter(coinMeter);
pocketButton.append(coinMeter);
let coinFrame,coinTimer,coinPulse;
function hideBalance(){
  clearTimeout(coinTimer);
  if(coinFrame!=null)cancelAnimationFrame(coinFrame);
  coinFrame=null;coinPulse?.cancel();coinPulse=null;
  coinMeter.hidden=true;
}
function pulseBalance(before,after){
  const from=coinMeter.hidden?before:Number(coinTotal.textContent);
  hideBalance();
  unlockPocket();
  cashTotal.textContent=String(after);
  if(invBigEl.open)return;
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  coinMeter.hidden=false;
  coinTotal.textContent=String(reduce?after:from);
  if(!reduce){
    coinPulse=coinMeter.animate?.([
      {opacity:0,transform:'scale(.68)'},{opacity:1,transform:'scale(1.12)',offset:.6},
      {opacity:1,transform:'scale(1)'}
    ],{duration:280,easing:'ease-out'});
    const start=performance.now(),duration=Math.min(650,200+Math.abs(after-from)*12);
    const count=now=>{
      const t=Math.min(1,Math.max(0,(now-start)/duration));
      coinTotal.textContent=String(Math.round(from+(after-from)*t*(2-t)));
      coinFrame=t<1?requestAnimationFrame(count):null;
    };
    coinFrame=requestAnimationFrame(count);
  }
  coinTimer=setTimeout(()=>{
    if(reduce||!coinMeter.animate){hideBalance();return}
    coinPulse=coinMeter.animate([{transform:'scale(1)'},{transform:'scale(1.05)',offset:.25},
      {opacity:0,transform:'scale(.7)'}],{duration:230,easing:'ease-in'});
    coinPulse.onfinish=hideBalance;
  },1850);
}
