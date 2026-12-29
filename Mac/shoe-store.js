// The Box. Preserve the existing chapter key, including saves made mid-flash.
const STORY=(()=>{
  const STORE='Foot Rocker',ink='#251f1a',cream='#fff8e7',gold='#ffce42',red='#d84932';
  const laces=globalThis.DESIGNER_LACES;
  const sv=MH.load('story',{ch:1,step:'locked'});
  const S={ch:sv.ch,step:sv.step,shop:null};
  function progress(step){S.step=step;MH.save('story',{ch:S.ch,step})}
  if(S.step==='flash')progress('open');
  const discovered=()=>S.step==='find'||S.step==='open';
  const inside=key=>INTERIOR.on&&INTERIOR.roomKey===key;
  const available=()=>state==='play'&&!window.labEditing&&!INTERIOR.busy&&!DAY.asleep&&!DAY.WR.on&&
    !active&&!mapBox.classList.contains('big')&&!INTRO.inConversation()&&
    tasksPanel.style.display!=='block'&&!document.querySelector('dialog[open]');
  // The door centre and the window use the same 242-unit facade as corner.js.
  // Take the parcel after world edits, and use the delivery street numbers.
  S.locate=lot=>{
    if(!lot||lot.fc?.shop!=='sole')return false;
    const {nx,nz,x,z,w,d}=lot,depth=(lot.dep??(nz?d:w))/2,unit=(lot.fw??(nz?w:d))/242;
    const fx=x+nx*depth,fz=z+nz*depth;
    if(S.shop?.lot!==lot)(lot.moveArt??=[]).push(()=>S.locate(lot));
    S.shop={lot,x:fx+.65*nx,z:fz+.65*nz,fx,fz,nx,nz,half:31*unit};
    // Match the delivery addresses, using the appropriate side of the street.
    const nearest=(lines,v)=>lines.reduce((best,n,i)=>Math.abs(n-v)<Math.abs(lines[best]-v)?i:best,0);
    if(nz){
      const street=STREETS[nearest(SZ,fz)];
      S.address=(2*Math.round(Math.abs(x-AVE[0])/4.3)+(nz>0?2:1))+' '+street+(street==='Montgomery'?' Place':' Street');
    }else{
      const avenue=['7th Avenue','8th Avenue','Prospect Park West'][nearest(AVE,fx)];
      S.address=(100+2*Math.round(Math.abs(z+93.5)/4.3)+(nx>0?2:1))+' '+avenue;
    }
    return true;
  };
  S.locate(lots.find(l=>l.fc?.shop==='sole'));
  const el=(tag,klass='',text='')=>{
    const e=document.createElement(tag);if(klass)e.className=klass;if(text)e.textContent=text;return e
  };
  const canvas=(w,h)=>{const c=el('canvas');c.width=w;c.height=h;return c};
  function path(g,d,fill,stroke,width=3){
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
    return p;
  }
  function dot(g,x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()}
  function pin(g,x,y,r){
    g.save();g.translate(x,y);g.scale(r/50,r/50);g.lineJoin=g.lineCap='round';
    dot(g,0,0,50,ink);dot(g,0,0,45,gold);
    g.rotate(-.14);
    path(g,'M-30 19 Q-32 12 -27 4 L-24 -25 Q-15 -22 -4 -26 L3 -24 Q5 -4 21 1 Q38 5 32 21 Q9 24 -30 21Z',cream,ink,5);
    path(g,'M-28 11 Q-6 15 33 12 M14 11 Q14 5 21 1',null,ink,3);
    path(g,'M-2 -17 L6 -19 M1 -10 L10 -12 M6 -4 L15 -6',null,red,4);
    dot(g,-12,-7,8,ink);dot(g,-12,-7,5,gold);g.restore()
  }
  S.drawPin=pin;
  const oldMap=P2.drawMap;
  P2.drawMap=()=>{
    oldMap?.();
    if(S.shop&&discovered()&&!flight)drawMapMark({...S.shop,label:STORE,icon:'sole'});
  };
  // One drawing for the new destination, from the paper stamp to the watch.
  function stamp(){
    const c=canvas(174,174);pin(c.getContext('2d'),87,87,86);
    c.setAttribute('aria-hidden','true');return c
  }
  function sparkle(g,x,y,r){
    g.save();g.translate(x,y);g.scale(r/12,r/12);
    path(g,'M0 -16 Q2 -2 12 0 Q2 2 0 16 Q-2 2 -12 0 Q-2 -2 0 -16Z','#fffdf1','#ffcc26',2.6);
    g.restore()
  }
  function drawTag(g,t,shimmer){
    g.save();g.scale(2,2);g.clearRect(0,0,220,164);g.lineJoin=g.lineCap='round';
    const knot='M49 73 Q20 71 21 41 Q21 17 55 18 Q77 20 71 36 Q65 44 55 28';
    path(g,knot,null,ink,7);path(g,knot,null,cream,3);
    const edge=path(g,'M25 78 L63 34 L184 35 Q190 35 190 41 L190 123 Q190 130 184 130 L61 129Z',gold,ink,6);
    dot(g,47,78,10,ink);dot(g,47,78,5,cream);
    g.fillStyle=ink;g.font='900 38px Nunito, Arial Rounded MT Bold, sans-serif';g.textAlign='center';
    g.fillText('$34.99',120,95,119);
    if(shimmer){
      const x=(t%2.35)*235-40;
      if(x<295){
        g.save();g.clip(edge);g.translate(x,0);
        path(g,'M-8 0 H20 L-48 160 H-76Z M36 0 H44 L-24 160 H-32Z','#fffde5cf');g.restore();
      }
      for(const [x,y,delay] of [[182,35,.18],[67,119,1.32]]){
        const k=Math.sin(Math.PI*clamp((t%2.35-delay)/.82,0,1));
        if(k>.01)sparkle(g,x,y,k*21)
      }
    }
    g.restore()
  }
  function decorate(R){
    if(!R?.box||R.tag)return;
    const c=canvas(440,328),g=c.getContext('2d'),tex=new THREE.CanvasTexture(c);
    tex.anisotropy=4;drawTag(g,0,S.step==='tag');
    const tag=R.tag=new THREE.Mesh(new THREE.PlaneGeometry(.81,.604),
      new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.04,side:THREE.DoubleSide}));
    tag.position.set(.68,.36,.558);tag.rotation.z=-.12;
    R.box.add(tag);tag.visible=S.step!=='locked';
    let frame=-1;
    R.shine=(time)=>{
      const n=S.step==='tag'?Math.floor(time*30):-1;
      if(n===frame)return;
      frame=n;drawTag(g,time,n>=0);tex.needsUpdate=true
    };
  }
  const oldDecorate=P2.decorate;
  P2.decorate=R=>{oldDecorate(R);decorate(R)};
  decorate(INTERIOR.rooms.treehouse);

  // Modal controls use the watch's X and the same grey scrim. Keep the
  // game world visible, but release movement before the new screen opens.
  let active=null,flight=null,cancelMemory=null,stockObserver;
  S.modal=()=>!!active;
  const overlay=el('div','soleOverlay'),content=el('div','soleContent');
  const closeButton=document.getElementById('mapClose').cloneNode(true);
  closeButton.removeAttribute('id');closeButton.className='soleClose';
  closeButton.setAttribute('aria-label','Close');
  overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
  overlay.hidden=true;overlay.append(content,closeButton);document.body.append(overlay);
  for(const name of ['pointerdown','pointerup','click'])overlay.addEventListener(name,e=>e.stopPropagation());
  function present(type,title){
    shoeStick.digital.clear();shoeStick.release();inp.F=inp.B=inp.L=inp.R=inp.J=false;
    jumpSources.clear();tiltKey=0;dragging=false;
    prompt.hidden=true;
    active=type;overlay.dataset.type=type;overlay.setAttribute('aria-label',title);
    document.body.classList.add('soleViewing');
    overlay.hidden=false;closeButton.hidden=type==='memory';
    content.replaceChildren();content.scrollTop=0;
    (closeButton.hidden?overlay:closeButton).focus({preventScroll:true})
  }
  function dismiss(){
    if(!active)return;
    stockObserver?.disconnect();stockObserver=null;
    if(active==='tag'&&flight?.pending)sendPin();
    if(active==='memory'){cancelMemory?.();cancelMemory=null}
    else globalThis.gameSound?.ui('mapClose');
    active=null;overlay.hidden=true;content.replaceChildren();
    document.body.classList.remove('soleViewing')
  }
  closeButton.onclick=dismiss;
  overlay.tabIndex=-1;
  overlay.onclick=e=>{if(active==='memory'||e.target===overlay)dismiss()};
  window.addEventListener('keydown',e=>{
    if(active){
      e.stopImmediatePropagation();
      if(e.key==='Escape'||(active==='memory'&&['Enter',' '].includes(e.key))){e.preventDefault();dismiss()}
      else if(e.key==='Tab'){
        const list=overlay.querySelectorAll('button:not(:disabled):not([hidden]),select:not(:disabled):not([hidden])');
        if(!list.length){e.preventDefault();return}
        if(e.shiftKey&&document.activeElement===list[0]){e.preventDefault();list[list.length-1].focus()}
        else if(!e.shiftKey&&document.activeElement===list[list.length-1]){e.preventDefault();list[0].focus()}
      }
    }else if(!prompt.hidden&&e.key.toLowerCase()==='e'&&!e.repeat){
      e.stopImmediatePropagation();prompt.click()
    }
  },true);

  function sendPin(){
    const f=flight;if(!f?.pending)return;
    clearTimeout(f.timer);f.pending=false;
    const source=f.from.getBoundingClientRect(),dest=hud.getBoundingClientRect();
    const x=source.x+source.width/2,y=source.y+source.height/2;
    const dx=dest.x+dest.width/2-x,dy=dest.y+dest.height/2-y;
    const size=Math.max(38,source.width),arc=Math.min(innerHeight*.18,120);
    const c=f.icon=stamp();c.className='soleFlight';
    c.style.cssText='width:'+size+'px;left:'+(x-size/2)+'px;top:'+(y-size/2)+'px';
    document.body.append(c);mapBox.classList.add('soleReceiving');
    function animate(now){
      if(f!==flight)return;
      const t=clamp((now-f.start)/820,0,1),u=t*t*(3-2*t);
      c.style.transform='translate('+dx*u+'px,'+(dy*u-4*arc*u*(1-u))+'px) scale('+(1+.32*Math.sin(t*Math.PI)-.66*u)+')';
      if(t<1){requestAnimationFrame(animate);return}
      c.remove();flight=null;mapBox.classList.remove('soleReceiving');
      hud.animate([{transform:'scale(1)'},{transform:'scale(1.13)'},{transform:'scale(1)'}],{duration:320});
      globalThis.gameSound?.hit('coin');
    }
    f.start=performance.now();requestAnimationFrame(animate)
  }
  function showTag(x,y){
    if(active||!S.shop||S.step==='locked')return;
    present('tag','Price tag · '+STORE+' · '+S.address);
    const paper=el('div','soleTicket');
    paper.innerHTML=`<svg viewBox="0 0 628 376" aria-hidden="true" stroke="${ink}" stroke-width="6" stroke-linejoin="round">
      <path fill="${cream}" d="M15 107 L104 16 Q108 12 118 12 L598 15 Q613 15 613 30 L615 345 Q615 361 600 361 L111 363 Q102 363 97 356 L15 270Z"/>
      <path fill="${gold}" d="M15 107 L103 16 L107 359 L15 270Z"/>
      <circle cx="60" cy="188" r="24" fill="${cream}"/><circle cx="60" cy="188" r="11" fill="${ink}"/>
      <path d="M128 246 L589 246" stroke-width="3" stroke-dasharray="10 8"/>
      <path d="M128 122 Q310 115 564 121" fill="none" stroke="${red}" stroke-width="7" stroke-linecap="round"/>
      <path d="M569 46 l11 -20 M580 60 l20 -6" fill="none" stroke="${red}" stroke-width="6" stroke-linecap="round"/>
    </svg><strong>${STORE}</strong><div class="soleAddress">${S.address}<br>Brooklyn, NY</div>
    <div class="soleItem">ProVerse &nbsp;·&nbsp; Size 4<br>Cream high-tops</div><b>$34.99</b>`;
    const icon=stamp();paper.append(icon);content.append(paper);
    const r=paper.getBoundingClientRect();
    paper.animate([{transform:'translate('+(x-r.x-r.width/2)+'px,'+(y-r.y-r.height/2)+'px) scale(.07) rotate(-9deg)'},
      {transform:'scale(1.025) rotate(1deg)',offset:.8},{transform:'none'}],{duration:345,easing:'ease-out'});
    globalThis.gameSound?.ui('map');
    if(S.step==='tag'){
      progress('find');
      flight={from:icon,pending:true,timer:setTimeout(sendPin,620)}
    }
  }

  function header(title,filter){
    const head=el('header','soleShopHead'),balance=el('b','soleBalance');
    balance.setAttribute('aria-live','polite');
    head.append(el('h2','',title));
    if(filter)head.append(filter);
    head.append(balance);content.append(head);
    const update=()=>{balance.textContent='$'+P2.coins};
    update();return update
  }

  // Shop actions share the same wallet. Inspecting a lace is free. Recheck
  // ownership at checkout so even a double click only spends coins once.
  function showRack(id,socks=false){
    const title=socks?'Sock Hole':'Designer laces';
    const stock=socks?{
      styles:sockCatalog.styles,collections:sockCatalog.collections,
      equipped:()=>WARDROBE.socks,owned:key=>key==='none'||WARDROBE.ownedSocks.includes(key),
      equip:key=>WARDROBE.equipSocks(key),
      grant:key=>{WARDROBE.addSocks(key);WARDROBE.equipSocks(key)},
      preview:key=>key==='none'?el('span','','No socks'):sockKit.preview(key),
      swatch:key=>sockKit.preview(key)
    }:laces;
    present('rack',title);
    const filter=el('select','soleCollection');
    filter.setAttribute('aria-label',socks?'Sock collection':'Lace collection');
    const groups={All:stock.styles,...stock.collections};
    for(const [group,styles] of Object.entries(groups)){
      const option=el('option','',group+' · '+styles.length);
      option.value=group;filter.append(option);
    }
    const mine=el('option','','Owned');mine.value='Owned';filter.append(mine);
    filter.value='All';
    const balance=header(title,filter);
    const shelf=el('div','soleShelf'),list=el('div','soleChoices'),fitting=el('div','soleFitting');
    const art=el('div','soleTryOn'),name=el('h3'),buy=el('button','soleBuy');
    const original=socks?{id:'none',name:'No socks',price:0}:{id:'',name:'Original laces',price:0};
    const current=style=>(socks||!globalThis.LUCKY_LACES?.equipped())&&stock.equipped()===style.id;
    const owned=style=>style===original||stock.owned(style.id);
    const buttons=[];
    let selected;
    function select(style){
      selected=style;
      for(const [s,b,tag] of buttons){
        b.setAttribute('aria-pressed',String(style===s));
        tag.textContent=current(s)?'Wearing':owned(s)?'Wear':'$'+s.price;
      }
      art.replaceChildren(stock.preview(style.id));
      name.textContent=style.name;
      const on=current(style),cost=owned(style)?0:style.price;
      buy.textContent=on?'Wearing':!cost?'Wear':cost>P2.coins?'Need $'+(cost-P2.coins)+' more':'Buy & wear · $'+cost;
      buy.disabled=on||cost>P2.coins;
    }
    // Sock previews also prepare the knitted fabric map. Do that only
    // for the visible portion of this hundred-pair rack.
    if(socks&&typeof IntersectionObserver!=='undefined'){
      stockObserver=new IntersectionObserver((entries,observer)=>{
        for(const {target,isIntersecting} of entries)if(isIntersecting&&stockObserver===observer){
          observer.unobserve(target);target.firstChild.replaceWith(stock.swatch(target.dataset.sock));
        }
      },{root:list,rootMargin:'160px'});
    }
    for(const s of [...stock.styles,original]){
      const b=el('button','soleLace'),tag=el('b');
      b.dataset[socks?'sock':'lace']=s.id||'none';
      if(s!==original){
        if(stockObserver){
          const blank=el('canvas');blank.width=192;blank.height=112;
          b.append(blank);stockObserver.observe(b)
        }
        else b.append(stock.swatch(s.id));
      }
      b.append(el('span','',s.name),tag);
      b.onclick=()=>select(s);
      list.append(b);buttons.push([s,b,tag]);
    }
    filter.onchange=()=>{
      // Recheck ownership each time so a purchase appears here immediately.
      const group=filter.value;
      const ids=new Set((groups[group]||[]).map(s=>s.id));
      const visible=buttons.filter(([s])=>group==='All'||(group==='Owned'?owned(s):ids.has(s.id)));
      list.replaceChildren(...visible.map(([,b])=>b));
      list.scrollTop=0;
      select(visible[0][0]);
    };
    buy.onclick=()=>{
      if(active!=='rack'||current(selected))return;
      if(owned(selected))stock.equip(selected.id);
      else{
        if(P2.coins<selected.price)return;
        P2.addCoins(-selected.price);
        stock.grant(selected.id);
        globalThis.gameSound?.hit('coin');
      }
      balance();select(selected)
    };
    fitting.append(art,name,buy);shelf.append(list,fitting);content.append(shelf);
    select(stock.styles.find(s=>s.id===(id||stock.equipped()))||stock.styles[0]);
    const initial=buttons.find(([s])=>s===selected)[1];
    initial.scrollIntoView({block:'nearest',inline:'nearest'})
  }
  function showSocks(){
    present('socks','Sole-o-Matic');
    const balance=header('Sole-o-Matic');
    const list=el('div','soleSocks'),rows=[];
    content.append(list);
    const owned=id=>id==='none'||WARDROBE.ownedSocks.includes(id);
    function update(){
      balance();
      for(const [id,b,price] of rows){
        const wearing=WARDROBE.socks===id;
        b.textContent=wearing?'Wearing':owned(id)?'Wear':'$'+price;
        b.disabled=wearing||(!owned(id)&&price>P2.coins);
      }
    }
    for(const [id,{name,price=0}] of sockCatalog.stock){
      const row=el('div','solePair'),b=el('button');
      b.dataset.sock=id;
      b.setAttribute('aria-label',name);
      row.append(id==='none'?el('span'):sockKit.preview(id),el('span','',name),b);
      b.onclick=()=>{
        if(active!=='socks'||WARDROBE.socks===id)return;
        if(!owned(id)){
          if(P2.coins<price)return;
          P2.addCoins(-price);WARDROBE.addSocks(id);globalThis.gameSound?.hit('coin')
        }
        WARDROBE.equipSocks(id);update()
      };
      rows.push([id,b,price]);list.append(row)
    }
    update()
  }
  const prompt=el('button','solePrompt');
  prompt.hidden=true;document.body.append(prompt);
  for(const name of ['pointerdown','pointerup','click'])prompt.addEventListener(name,e=>e.stopPropagation());
  function nearest(R){
    const x=P.x-INTERIOR.O.x,z=P.z-INTERIOR.O.z;
    const distance=m=>Math.hypot(x-m.position.x,z-m.position.z);
    const a=distance(R.rack),b=distance(R.socks);
    if(a<=2.1&&a<b)return 'rack';
    if(b<=1.7)return 'socks'
  }
  const openForShopping=()=>inside('socksShop')||inside('sole')&&S.step==='open';
  prompt.onclick=()=>{
    if(!available()||!openForShopping())return;
    const which=nearest(INTERIOR.room);
    if(which==='rack')showRack();
    if(which==='socks')inside('socksShop')?showRack(null,true):showSocks()
  };
  function onTag(ray,e,tag){
    if(ray.intersectObject(tag,false).length)return true;
    // Preserve a 44-point target on distant and small-screen views. The
    // sleep bubble receives its own pointer events above the renderer.
    const p=tag.getWorldPosition(new THREE.Vector3()).project(cam);
    if(Math.abs(p.z)>1||Math.abs(p.x)>1||Math.abs(p.y)>1)return false;
    const r=renderer.domElement.getBoundingClientRect();
    return Math.abs(e.clientX-r.left-(p.x+1)*.5*r.width)<=22&&
           Math.abs(e.clientY-r.top-(1-p.y)*.5*r.height)<=22;
  }
  MH.onTap((ray,e)=>{
    if(!INTERIOR.on||!available())return false;
    const R=INTERIOR.room;
    if(inside('treehouse')&&R.tag?.visible&&S.step!=='locked'&&onTag(ray,e,R.tag)){
      showTag(e.clientX,e.clientY);return true
    }
    if(!openForShopping())return false;
    if(inside('socksShop')){
      const hit=R.catalogHit(ray);
      if(!hit)return false;
      showRack(hit.id,hit.socks);return true
    }
    const hit=R.rack.visible&&ray.intersectObject(R.rack,false)[0];
    if(hit){
      // Same paper stock coordinates as roomArt.sole. A tap on a card
      // selects the matching pair. Tapping the header opens the whole rack.
      const x=338*hit.uv.x,y=264*(1-hit.uv.y);
      const i=Math.round((x-68)/101),j=Math.floor((y-66)/95);
      const index=i>=0&&i<3&&j>=0&&j<2?i+j*3:-1;
      showRack(laces.styles[index]?.id);return true
    }
    if(R.socks.visible&&ray.intersectObject(R.socks,false).length){showSocks();return true}
    return false
  });

  // Face out when returning to the sidewalk. The facade normal follows
  // building rotations in the world editor, as does the entry strip.
  // Keep the trailing camera beyond the glass and the lamp beside the
  // arena sign. Offsets follow the facade if the player moves the store.
  function outside(distance=2.55,side=.22){
    const {fx,fz,nx,nz}=S.shop;
    return {x:fx+nx*distance+nz*side,z:fz+nz*distance-nx*side,yaw:Math.atan2(-nx,-nz)}
  }
  let dirtyNotice=false;
  function tryDoor(dt){
    const {lot,fx,fz,nx,nz,half}=S.shop,dx=P.x-fx,dz=P.z-fz;
    const depth=dx*nx+dz*nz,across=dx*nz-dz*nx;
    if(!INTERIOR.busy||INTERIOR.on)lot.entering=false;
    if(INTERIOR.cool===lot&&!INTERIOR.busy&&(!inp.F&&!inp.B||depth>3))INTERIOR.cool=null;
    const near=depth>=0&&depth<1.6&&Math.abs(across)<half+.14&&!lot.editHidden&&
      !INTERIOR.on&&INTERIOR.cool!==lot&&P.grounded&&discovered()&&available()&&P2.canBrowseStreet();
    const dirty=near&&globalThis.WEATHER?.dirty();
    const open=streetDoor(lot,near&&!dirty,dt);
    if(!near||Math.abs(across)>half){dirtyNotice=false;return}
    if(forwardStride<=0||(Math.sin(P.yaw)*nx+Math.cos(P.yaw)*nz)<=.6)return;
    if(dirty&&depth<.9){
      if(!dirtyNotice)MH.toast('Muddy soles! Jump in a puddle to wash up first.');
      dirtyNotice=true;return
    }
    if(open&&depth<=SHOE_CLEARANCE+.22){
      enterRoom('sole',{...outside(),door:lot});
      lot.entering=INTERIOR.busy;
    }
  }
  MISSIONS.stepHooks.push(dt=>{
    if(S.shop)tryDoor(dt);
    if(S.shop&&S.step==='locked'&&DAY.started&&DAY.day>=2&&P2.coinsOn)progress('tag');
    const R=INTERIOR.room;
    if(inside('treehouse')&&R?.tag?.visible)R.shine(performance.now()/1000);
    let which;
    if(inside('socksShop')&&available())which=nearest(R);
    else if(inside('sole')&&available()){
      if(S.step==='find'){
        // Record the visit before the flash. Skipping or reloading during
        // the fitting must never force the player to watch it twice.
        progress('open');present('memory','A familiar fitting');
        cancelMemory=globalThis.playSoleMemory(content,dismiss);
      }else if(S.step==='open')which=nearest(R)
    }
    prompt.hidden=!which;
    if(which&&prompt.dataset.station!==which){
      prompt.dataset.station=which;
      prompt.textContent=which==='rack'?'Try on laces':'Try on socks'
    }
  });
  const oldTop=P2.tasksTop;
  P2.tasksTop=panel=>{
    oldTop?.(panel);
    if(S.step==='locked')return;
    const r=el('div','row'),title=el('span','','Side story · The box');
    const note={tag:'Look for a price tag on your shoebox at home.',
      find:'Walk into '+STORE+' at '+S.address+'.',open:'You found where you came from.'};
    title.append(el('small','',note[S.step]));
    const done=S.step==='open',chip=el('span','chip',done?'done':'now');
    chip.style.background=done?'#9fd18a':'#fcfaf4';
    r.append(title,chip);
    if(S.step==='find'){
      const b=el('button','go','Show on map');
      b.onclick=()=>{tasksPanel.style.display='none';mapBox.classList.add('big')};
      r.append(b)
    }
    panel.append(el('h3','','Story'),r)
  };
  S.reset=()=>{
    if(flight){
      clearTimeout(flight.timer);flight.icon?.remove();flight=null;
      mapBox.classList.remove('soleReceiving')
    }
    dismiss();prompt.hidden=true;
    S.ch=1;progress('locked');dirtyNotice=false;
    if(INTERIOR.rooms.treehouse?.tag)INTERIOR.rooms.treehouse.tag.visible=false;
    WARDROBE.ownedSocks.length=0;MH.save('socksOwned',WARDROBE.ownedSocks);
    WARDROBE.equipSocks('none');laces.reset()
  };
  function atStore(){
    // The checkpoint starts beside the lamppost, aimed through the middle
    // of the doorway. Keep the custom high-tops in frame.
    const {x,z}=outside(3.1,.32);
    P.x=x;P.z=z;P.y=surfaceY(x,z)+BALL_R;P.vy=0;P.grounded=true;
    P.yaw=Math.atan2(x-S.shop.fx,z-S.shop.fz);lookYaw=0;lookPitch=.014
  }
  S.testButtons=mk=>{
    if(S.step==='locked'&&DAY.started)mk('Start the shoebox story',()=>{DAY.day=Math.max(2,DAY.day);progress('tag')});
    if(['tag','find'].includes(S.step)&&S.shop)mk('Go to the shoe store',()=>{
      progress('find');
      if(INTERIOR.on){leaveRoom();setTimeout(atStore,1000)}else atStore()
    })
  };
  // Editor checkpoints run on a preview save. The normal discovery and
  // test-button paths never award the editor's sample shopping money.
  S.playStep=step=>{
    INTRO.skip();P2.beginRoaming();DAY.day=2;DAY.t=420;DAY.started=true;P2.addCoins(12);
    if(step==='store'){progress('find');atStore()}
    else if(step==='rack'){progress('open');enterRoom('sole',outside())}
    else{progress('tag');enterHome()}
  };
  return S
})();
globalThis.STORY=STORY;
