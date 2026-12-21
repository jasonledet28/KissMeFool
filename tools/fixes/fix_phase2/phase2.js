
// ======== PHASE 2, part 1 (fix_phase2): home, socks, money, the job flyer ========
// Owner's plan (21 Dec 2026, "Next phases" in the planning doc). PLACEHOLDER art: the room's furniture, the flyer and the coin are simple
// drawings; the lime-green checkered socks are a new pattern in the sock list.
const P2=(()=>{
  const ST={stage:'none',coins:0,coinsOn:false,running:false};
  const S=MH.load('p2',null);if(S){ST.stage=S.stage||'none';ST.coinsOn=!!S.coinsOn}
  ST.coins=MH.load('coins',0);
  const save=()=>MH.save('p2',{stage:ST.stage,coinsOn:ST.coinsOn});
  const ui=()=>INTRO.ui;
  // ---- the coin counter: a coin, then the amount; only once the pigeon has brought money up ----
  const css=document.createElement('style');css.textContent=`
#coinCount{position:fixed;top:16px;left:8px;height:48px;display:none;align-items:center;gap:8px;padding:0 16px 0 8px;border:2px solid #1a1a1a;border-radius:24px;background:rgba(252,250,244,.94);font:bold 18px Georgia,serif;color:#1a1a1a;z-index:9;pointer-events:none;box-sizing:border-box}
#coinCount svg{width:32px;height:32px}
#coinCount.flash{animation:gumFlash .5s ease-out}
#p2Choice{position:fixed;left:50%;top:16px;transform:translateX(-50%);display:none;width:min(520px,calc(100vw - 32px));box-sizing:border-box;padding:16px 24px 24px;border-radius:16px;background:rgba(26,26,26,.94);font:17px/1.45 Georgia,serif;z-index:21;color:#f5efe0}
#p2Choice b{display:block;font-size:13px;letter-spacing:.04em;text-transform:uppercase;margin-bottom:8px;color:#f2d35c}
#p2Choice .opts{display:flex;gap:16px;margin-top:16px}
#p2Choice button{flex:1;display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px 8px;border:2px solid #f5efe0;border-radius:12px;background:#2e2e2e;color:#f5efe0;font:16px Georgia,serif;cursor:pointer}
#p2Choice button:hover{background:#3a3a3a}
#p2Flyer{position:fixed;left:50%;top:50%;transform:translate(-50%,-44%) rotate(-2deg);display:none;width:264px;box-sizing:border-box;padding:24px 24px 0;background:#fbf6e6;border:2px solid #1a1a1a;box-shadow:8px 8px 0 rgba(26,26,26,.25);font:16px/1.3 Georgia,serif;color:#1a1a1a;text-align:center;z-index:19;pointer-events:none}
#p2Flyer h3{margin:0 0 8px;font-size:24px;letter-spacing:.04em}
#p2Flyer .big{font-size:20px;font-weight:bold;margin:8px 0}
#p2Flyer .tabs{display:flex;margin:16px -24px 0;border-top:2px dashed #1a1a1a}
#p2Flyer .tabs span{flex:1;border-right:2px dashed #1a1a1a;font-size:11px;padding:8px 0;writing-mode:vertical-rl;height:72px}
#p2Flyer .tabs span:last-child{border-right:none}`;
  document.head.appendChild(css);
  const COIN='<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="13" fill="#f2c94c" stroke="#1a1a1a" stroke-width="2.5"/><circle cx="16" cy="16" r="8.5" fill="none" stroke="#c99a1f" stroke-width="2"/><text x="16" y="21" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="13" fill="#1a1a1a">$</text></svg>';
  const coinEl=document.createElement('div');coinEl.id='coinCount';document.body.appendChild(coinEl);
  function showCoins(flash){coinEl.innerHTML=COIN+'<span>$'+ST.coins+'</span>';coinEl.style.display=ST.coinsOn?'flex':'none';
    if(flash){coinEl.classList.remove('flash');void coinEl.offsetWidth;coinEl.classList.add('flash')}}
  ST.addCoins=n=>{ST.coins=Math.max(0,ST.coins+n);MH.save('coins',ST.coins);showCoins(true)};
  // keep the top-left tidy: coins first, then the gum splat, then the "Nothing yet" box
  function layoutTopLeft(){
    const gum=document.getElementById('gumCount'),inv=document.getElementById('inv');let x=8;
    if(coinEl.style.display==='flex'){x+=coinEl.offsetWidth+8}
    if(gum&&gum.style.display==='flex'){gum.style.left=x+'px';x+=72+8}
    if(inv)inv.style.left=Math.max(84,x+8)+'px';
  }
  // ---- the sock choice: the ones you have on, or checkered lime-green ----
  const choice=document.createElement('div');choice.id='p2Choice';document.body.appendChild(choice);
  for(const ev of ['pointerdown','pointerup','click'])choice.addEventListener(ev,e=>e.stopPropagation());
  function swatch(key){const c=document.createElement('canvas');c.width=96;c.height=48;const g=c.getContext('2d');
    const pal={limechecks:['#a6d83a','#f5efe0'],checks:['#1a1a1a','#f29cc0'],stripes:['#c25b4a','#fbf8f0'],dots:['#4f6fa0','#f2d35c'],rainbow:['#c25b4a','#f2d35c']}[key];
    if(!pal){g.fillStyle='#f5efe0';g.fillRect(0,0,96,48);g.fillStyle='#1a1a1a';g.font='14px Georgia';g.textAlign='center';g.fillText('bare',48,30)}
    else{g.fillStyle=pal[0];g.fillRect(0,0,96,48);g.fillStyle=pal[1];if(key==='limechecks'||key==='checks'){for(let y=0;y<48;y+=12)for(let x=((y/12)%2)*12;x<96;x+=24)g.fillRect(x,y,12,12)}else for(let y=0;y<48;y+=12)g.fillRect(0,y,96,6)}
    g.strokeStyle='#1a1a1a';g.lineWidth=4;g.strokeRect(2,2,92,44);c.style.width='96px';c.style.height='48px';c.style.borderRadius='6px';return c}
  function sockChoice(done){
    const W=globalThis.WARDROBE, cur=(W&&W.socks)||'none';
    choice.innerHTML='<b>Pigeon</b><div>Pick a pair. The ones you have on, or these checkered lime-green ones?</div><div class="opts"></div>';
    const opts=choice.querySelector('.opts');
    for(const [key,label] of [[cur,'Keep mine'],['limechecks','Lime checks']]){const b=document.createElement('button');b.appendChild(swatch(key));const t=document.createElement('span');t.textContent=label;b.appendChild(t);
      b.onclick=()=>{choice.style.display='none';if(W){W.socks=key;MH.save('custom.socks',key)}done(key==='limechecks'&&cur!=='limechecks')};opts.appendChild(b)}
    ui().hush();choice.style.display='block';
  }
  // ---- the job flyer ----
  const flyer=document.createElement('div');flyer.id='p2Flyer';
  flyer.innerHTML='<h3>HELP WANTED</h3><div>Pizza delivery</div><div class="big">Scooter riders wanted!</div><div>Fast delivery = big tips<br>Ask inside</div><div class="tabs">'+'<span>PIZZA JOB</span>'.repeat(6)+'</div>';
  document.body.appendChild(flyer);
  // ---- the scene at home ----
  const inHome=()=>INTERIOR.on&&INTERIOR.roomKey==='treehouse';
  function nearDrawers(){const R=INTERIOR.room;if(!R||!R.drawers)return false;return Math.hypot(P.x-(INTERIOR.O.x+R.drawers[0]),P.z-(INTERIOR.O.z+R.drawers[1]))<1.0}
  function scene(){
    if(ST.running)return;ST.running=true;ST.stage='home';save();
    const U=ui();
    U.lines(["Here it is. Home sweet home.","Hmm. This place could use some clean up and decoration."],()=>{
      ST.stage='socks';save();
      U.task("Let's start with the basics. Go look in the sock drawer.","Walk over to the drawers.",nearDrawers,()=>sockChoice(fresh=>{
        U.lines([fresh?"Ooh. Fresh.":"Classic. Good choice.","You're gonna need some money to spruce this place up."],()=>{
          ST.coinsOn=true;ST.stage='money';save();showCoins(true);
          U.lines(["You'll need a mini fridge to store your soda and beef jerky. That's $40 at the electronics store.","Here, take a look at this."],()=>{
            flyer.style.display='block';
            U.lines(["Look for these around town. Finish jobs and make some coin.","Get started with food deliveries. You get to ride an electric scooter!","Open Tasks and it will show you where to go on your map to get hired."],()=>{
              flyer.style.display='none';ST.stage='hire';save();ST.running=false;
              MH.toast('New in Tasks: Pizza delivery');
            },true)})})}));
    });
  }
  ST.afterIntro=()=>{if(inHome()&&['none','home','socks'].includes(ST.stage))scene()};
  // coming home later with the scene unfinished starts it again
  let homeT=0;
  MISSIONS.stepHooks.push(dt=>{
    layoutTopLeft();
    if(inHome()&&INTRO.stage==='done'&&!ST.running&&['none','home','socks','money'].includes(ST.stage)){homeT+=dt;if(homeT>1.2){homeT=0;if(ST.stage==='money')ST.stage='socks';scene()}}else homeT=0;
    if(!inHome()&&ST.running&&['home','socks'].includes(ST.stage)){ST.running=false;ui().hush();choice.style.display='none'}   // left the room mid-scene: it picks up next time
  });
  ST.reset=()=>{ST.stage='none';ST.coinsOn=false;ST.running=false;ST.coins=0;MH.save('coins',0);save();showCoins();choice.style.display='none';flyer.style.display='none'};
  ST.skipHome=()=>{INTRO.skip();ST.reset();if(INTERIOR.on)ST.afterIntro();else{enterHome();setTimeout(()=>ST.afterIntro(),1400)}};
  ST.tasksTop=panel=>{
    if(!['hire'].includes(ST.stage))return;
    const g=document.createElement('h3');g.textContent='Jobs';panel.appendChild(g);
    const r=document.createElement('div');r.className='row';const sp=document.createElement('span');sp.textContent='Pizza delivery';
    const sm=document.createElement('small');sm.textContent='Get hired at the pizza place: the scooter test comes in the next build';sp.appendChild(sm);r.appendChild(sp);
    const ch=document.createElement('span');ch.className='chip';ch.style.flex='none';ch.textContent='get hired';ch.style.background='#fcfaf4';r.appendChild(ch);panel.appendChild(r)};
  ST.testButtons=row=>{
    const mk=(t,f)=>{const b=document.createElement('button');b.className='go';b.textContent=t;b.style.marginRight='8px';b.onclick=()=>{tasksPanel.style.display='none';f()};row.insertBefore(b,row.lastChild)};
    if(!['hire'].includes(ST.stage))mk('Skip to home',()=>ST.skipHome());
    if(ST.coinsOn)mk('Give $50',()=>ST.addCoins(50));
  };
  showCoins();
  return ST;
})();
globalThis.P2=P2;
