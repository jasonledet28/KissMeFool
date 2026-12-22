
// ======== FIRST-TIME GAMEPLAY (fix_intro): the shoes on the wire, the pigeon, 25 pieces of gum, the nest, the treehouse ========
// Owner's plan (21 Dec 2026, doc "The Scribble: first-time gameplay"). PLACEHOLDER art throughout: the wire, poles, laces and nest
// are simple drawn shapes; the pigeon is one of the town's pigeons.
const INTRO=(()=>{
  const I={stage:'none',got:[],first:false,gum:[],line:null,task:null,timers:[]};
  const N_GUM=25, INK='#1a1a1a';
  const save=()=>MH.save('intro',{stage:I.stage,got:I.got,first:I.first});
  const css=document.createElement('style');css.textContent=`
#homeBtn{display:none!important}
#introBox{position:fixed;left:50%;top:16px;transform:translateX(-50%);display:none;width:min(520px,calc(100vw - 448px));min-width:300px;box-sizing:border-box;padding:16px 16px 16px 24px;border-radius:16px;background:rgba(26,26,26,.92);font:17px/1.45 Georgia,serif;z-index:20;color:#f5efe0}
#introBox .in{display:flex;align-items:center;gap:16px}
#introBox .tx{flex:1}
#introBox b{display:block;font-size:13px;letter-spacing:.04em;text-transform:uppercase;margin-bottom:8px;color:#f2d35c}
#introBox button{flex:none;width:48px;height:48px;border-radius:50%;border:2px solid #f5efe0;background:#f2d35c;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}
#introBox button svg{width:24px;height:24px}
#introBox .try{font-size:14px;color:#f5efe0;opacity:.7;margin-top:8px}
@media (max-width:760px){#introBox{top:88px;width:calc(100vw - 32px);min-width:0}}
#gumCount{position:fixed;top:8px;left:8px;width:72px;height:72px;background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2080%2080%22%3E%3Cpath%20d%3D%22M70.6%2C40.0C71.5%2C41.3%2072.4%2C42.9%2072.8%2C44.3C73.1%2C45.8%2073.1%2C47.4%2072.6%2C48.7C72.2%2C50.1%2071.1%2C51.4%2070.1%2C52.5C69.0%2C53.5%2067.6%2C54.4%2066.4%2C55.2C65.2%2C56.1%2063.9%2C56.8%2062.8%2C57.5C61.7%2C58.3%2060.8%2C59.1%2059.8%2C59.8C58.7%2C60.5%2057.8%2C61.2%2056.7%2C61.7C55.6%2C62.3%2054.4%2C62.6%2053.3%2C63.0C52.1%2C63.3%2050.9%2C63.4%2049.8%2C63.7C48.7%2C64.1%2047.8%2C64.5%2046.8%2C65.2C45.7%2C65.9%2044.8%2C67.1%2043.7%2C68.1C42.6%2C69.0%2041.3%2C70.3%2040.0%2C70.8C38.7%2C71.4%2037.2%2C71.6%2035.9%2C71.3C34.6%2C71.1%2033.3%2C70.2%2032.1%2C69.4C31.0%2C68.6%2030.0%2C67.5%2029.0%2C66.6C28.0%2C65.7%2027.1%2C64.7%2026.2%2C64.0C25.2%2C63.2%2024.3%2C62.5%2023.2%2C62.0C22.0%2C61.4%2020.8%2C61.0%2019.5%2C60.5C18.2%2C60.0%2016.7%2C59.6%2015.3%2C58.9C14.0%2C58.3%2012.4%2C57.5%2011.4%2C56.5C10.4%2C55.5%209.6%2C54.1%209.3%2C52.7C9.0%2C51.3%209.3%2C49.6%209.7%2C48.1C10.1%2C46.6%2011.1%2C45.1%2011.9%2C43.7C12.7%2C42.3%2013.8%2C41.1%2014.5%2C40.0C15.2%2C38.9%2015.7%2C37.9%2016.1%2C36.8C16.4%2C35.8%2016.4%2C34.8%2016.4%2C33.7C16.3%2C32.5%2016.0%2C31.3%2015.7%2C30.0C15.5%2C28.6%2014.9%2C27.0%2014.7%2C25.4C14.5%2C23.8%2014.2%2C21.9%2014.6%2C20.5C14.9%2C19.1%2015.8%2C17.7%2016.9%2C16.9C18.1%2C16.2%2019.9%2C16.0%2021.4%2C15.8C22.9%2C15.5%2024.5%2C15.6%2025.8%2C15.3C27.1%2C15.0%2028.1%2C14.5%2029.2%2C14.0C30.3%2C13.4%2031.3%2C12.5%2032.5%2C11.9C33.6%2C11.3%2034.9%2C10.8%2036.1%2C10.5C37.4%2C10.2%2038.7%2C10.1%2040.0%2C10.1C41.3%2C10.1%2042.6%2C10.2%2043.9%2C10.3C45.2%2C10.5%2046.5%2C10.6%2047.8%2C10.9C49.1%2C11.2%2050.4%2C11.5%2051.6%2C12.0C52.8%2C12.6%2053.9%2C13.3%2054.9%2C14.2C55.8%2C15.1%2056.7%2C16.3%2057.3%2C17.4C58.0%2C18.6%2058.5%2C19.9%2058.9%2C21.1C59.3%2C22.3%2059.5%2C23.6%2059.8%2C24.8C60.1%2C26.0%2060.2%2C27.1%2060.5%2C28.2C60.8%2C29.2%2061.2%2C30.1%2061.8%2C31.0C62.3%2C31.9%2063.1%2C32.7%2064.0%2C33.6C65.0%2C34.5%2066.2%2C35.3%2067.3%2C36.4C68.3%2C37.5%2069.7%2C38.7%2070.6%2C40.0Z%22%20fill%3D%22%23f29cc0%22%20stroke%3D%22%231a1a1a%22%20stroke-width%3D%223%22%20stroke-linejoin%3D%22round%22/%3E%3Cellipse%20cx%3D%2229%22%20cy%3D%2225%22%20rx%3D%228%22%20ry%3D%224.5%22%20transform%3D%22rotate%28-30%2029%2025%29%22%20fill%3D%22%23fbd3e4%22/%3E%3C/svg%3E") center/contain no-repeat;display:none;align-items:center;justify-content:center;font:bold 15px Georgia,serif;color:#1a1a1a;z-index:9;pointer-events:none;padding-top:2px;box-sizing:border-box}
#gumCount.flash{animation:gumFlash .5s ease-out}
@keyframes gumFlash{0%{transform:scale(1.35)}100%{transform:scale(1)}}
/* the universal talk bubble (owner, 21 Dec 2026): the cloud bubble, blackish with off-white type, no tick lines around it */
#introBox{background:none!important;border-radius:0!important;padding:24px 32px 40px!important}
#bubble:not(.open){animation:none!important}   /* no bobbing: too hard to read (owner) */
#introBox .cloud{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:0;filter:url(#bubBoil)}
#introBox .cloud path{fill:#1f1d1b;stroke:#1a1a1a;stroke-width:3;stroke-linejoin:round}
#introBox .in{position:relative;z-index:1}
#bubbleBody path{fill:#1f1d1b!important}
#bubble,#bubbleText,#bubbleLabel{color:#f5efe0!important}
#bubble .tk{display:none!important}
#bubble button[data-a]{color:#f5efe0!important;border-color:#f5efe0!important}
#bubbleClose path{stroke:#1a1a1a!important}
/* round white buttons with black icons, bottom right of the bubble (owner, 22 Dec 2026): check = yes, X = no or close */
#bubble.open{padding-bottom:96px!important}
#bubbleClose{top:auto!important;bottom:40px!important;right:24px!important;width:48px!important;height:48px!important;padding:10px!important;border-radius:50%!important;background:#f5efe0!important;border:2px solid #f5efe0!important;box-sizing:border-box}
#ropeAsk{position:absolute!important;right:24px;bottom:40px;margin:0!important;gap:16px!important}
#bubble:has(#ropeAsk[style*="flex"]) #bubbleClose{display:none!important}
#bubble button[data-a]{width:48px!important;height:48px!important;padding:0!important;border-radius:50%!important;background:#f5efe0!important;border:2px solid #f5efe0!important;display:flex;align-items:center;justify-content:center}
#bubble button[data-a] svg{width:26px;height:26px;pointer-events:none}
#introBox .in{align-items:flex-end!important}
#introBox .tx{min-height:48px}
@media (max-width:760px){#introBox{top:208px!important}}   /* phones: below the map and the clock, still clear of the shoes */
#inv{display:none!important}   /* the little list of things you have (medals and so on) under the counters: not needed (owner, 22 Dec 2026) */
#introBox .t .h{visibility:hidden}   /* the rest of the line is laid out from the start, so the bubble and the name never move while it types */
#introBox button{background:#f5efe0!important;border-color:#f5efe0!important}
#introBox button[aria-label="Next"] svg{animation:arrowNudge 1.6s ease-in-out infinite}
@keyframes arrowNudge{0%,100%{transform:translateX(-2px)}50%{transform:translateX(4px)}}`;
  document.head.appendChild(css);
  const box=document.createElement('div');box.id='introBox';box.innerHTML='<div class="in"><div class="tx"><b>Pigeon</b><div class="t"></div><div class="try"></div></div><button aria-label="Next"></button></div>';document.body.appendChild(box);
  const boxT=box.querySelector('.t'), boxTry=box.querySelector('.try'), boxBtn=box.querySelector('button');
  boxT.innerHTML='<span class="v"></span><span class="h"></span>';const boxV=boxT.firstChild,boxH=boxT.lastChild;
  function showTo(n){boxV.textContent=full.slice(0,n);boxH.textContent=full.slice(n)}
  // the Yes / No under "Wanna play?": a check and an X
  {const icon=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
    const y=document.querySelector('#ropeAsk button[data-a="yes"]'),n=document.querySelector('#ropeAsk button[data-a="no"]');
    if(y){y.innerHTML=icon('M5 12.5l4.5 4.5L19 7');y.setAttribute('aria-label','Yes')}if(n){n.innerHTML=icon('M6.5 6.5l11 11M17.5 6.5l-11 11');n.setAttribute('aria-label','No')}}
  // the cloud behind the pigeon's words: the same shape as the characters' talk bubble, redrawn whenever the box changes size
  {const NS='http://www.w3.org/2000/svg',sv=document.createElementNS(NS,'svg'),pa=document.createElementNS(NS,'path');sv.setAttribute('class','cloud');sv.setAttribute('aria-hidden','true');sv.appendChild(pa);box.prepend(sv);
    let lw=0,lh=0;const fit=()=>{const w=Math.round(box.offsetWidth),h=Math.round(box.offsetHeight);if(!w||!h||(w===lw&&h===lh))return;lw=w;lh=h;sv.setAttribute('viewBox','0 0 '+w+' '+h);
      pa.setAttribute('d',typeof bubbleD==='function'?bubbleD(w,h,true):'M0 0H'+w+'V'+h+'H0Z')};
    try{new ResizeObserver(fit).observe(box)}catch(e){setInterval(fit,200)}
    // the same line boil as the characters' bubble, while the pigeon talks
    {let bs=3;setInterval(()=>{if(box.style.display==='block'){const bn=document.getElementById('bubBoilN');if(bn){bs=bs%7+1;bn.setAttribute('seed',bs)}}},111)}}
  for(const ev of ['pointerdown','pointerup','click'])box.addEventListener(ev,e=>e.stopPropagation());
  const cnt=document.createElement('div');cnt.id='gumCount';document.body.appendChild(cnt);
  const showCnt=flash=>{const n=I.got.length+(I.first?1:0);cnt.textContent=n+'/'+N_GUM;cnt.style.display='flex';if(flash){cnt.classList.remove('flash');void cnt.offsetWidth;cnt.classList.add('flash')}};
  const gumN=()=>I.got.length+(I.first?1:0);

  const ICON_ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',ICON_CHECK='<svg viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
  // ---- the line box: one line at a time, typed out; Next (or Enter) moves on ----
  let typeT=null,full='',onNext=null;
  function say(text,next,opts={}){
    clearInterval(typeT);full=text;let n=0;showTo(0);box.style.display='block';onNext=next||null;box.querySelector('b').textContent=opts.name||'Pigeon';
    boxTry.textContent=opts.tryText||'';boxTry.style.display=opts.tryText?'block':'none';
    boxBtn.innerHTML=opts.check?ICON_CHECK:ICON_ARROW;boxBtn.setAttribute('aria-label',opts.check?'Done':'Next');boxBtn.style.display=opts.noBtn?'none':'flex';
    typeT=setInterval(()=>{n+=1;showTo(n);if(n>=full.length){clearInterval(typeT);typeT=null}},28);
  }
  function hush(){clearInterval(typeT);typeT=null;box.style.display='none';onNext=null;I.task=null}
  function next(){if(typeT){clearInterval(typeT);typeT=null;showTo(full.length);return}const f=onNext;hush();if(f)f()}
  boxBtn.addEventListener('click',next);
  boxT.addEventListener('click',()=>{if(typeT){clearInterval(typeT);typeT=null;showTo(full.length)}});
  addEventListener('keydown',e=>{if(e.key==='Enter'&&box.style.display==='block'){e.preventDefault();next()}});
  // a run of lines, each with Next, then fn
  function lines(list,fn,endCheck,name){const go=i=>{if(i>=list.length){if(fn)fn();return}say(list[i],()=>go(i+1),{check:endCheck&&i===list.length-1,name})};go(0)}

  // ---- the wire: two poles at the curbs and a sagging line across Montgomery Pl, between 7th and 8th Ave ----
  const W={};
  {const zc=SZ[2], zn=zc-(RD_HALF_S+0.35), zs=zc+(RD_HALF_S+0.35);
    let x=-100;for(let k=0;k<40;k++){const cx=-100+(k%2?1:-1)*Math.ceil(k/2)*0.6;
      const near=(px,pz)=>treeSpots.concat(lampSpots).some(([a,b])=>Math.hypot(a-px,b-pz)<1.3);if(!near(cx,zn)&&!near(cx,zs)){x=cx;break}}
    W.x=x;W.zc=zc;W.zn=zn;W.zs=zs;W.top=4.6;
    W.y=z=>{const t=(z-zn)/(zs-zn);return H(x,z)*0+Math.max(H(x,zn),H(x,zs))+W.top-0.55*4*t*(1-t)};   // sags 0.55 in the middle
    const poleM=new THREE.MeshBasicMaterial({color:0x7a5638}), inkM=new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.BackSide});
    for(const z of [zn,zs]){const h=W.top+0.5, y0=surfaceY(x,z);
      const p=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.09,h,10).translate(0,h/2,0),poleM);p.position.set(x,y0,z);
      const o=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.12,h+0.04,10).translate(0,h/2,0),inkM);o.position.copy(p.position);
      const arm=new THREE.Mesh(new THREE.BoxGeometry(0.9,0.07,0.07),poleM);arm.position.set(x,Math.max(H(x,zn),H(x,zs))+W.top+0.02,z);
      for(const m of [p,o,arm]){m.userData.seeFlat=true;scene.add(m)}}
    const pts=[];for(let i=0;i<=24;i++){const z=zn+(zs-zn)*i/24;pts.push(new THREE.Vector3(x,W.y(z),z))}
    const wire=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),48,0.016,5),new THREE.MeshBasicMaterial({color:0x1a1a1a}));wire.userData.seeFlat=true;scene.add(wire);
    // the laces: two pale strands from the knot on the wire down to the shoes; hidden once the shoes are free
    const laceM=new THREE.MeshBasicMaterial({color:0xe9e1cc}),laceInk=new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.BackSide});
    W.laces=[];for(let i=0;i<2;i++){const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,1,5).translate(0,-0.5,0),laceM));
      g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,1,5).translate(0,-0.5,0),laceInk));g.userData.seeFlat=true;g.visible=false;scene.add(g);W.laces.push(g)}
    W.knot=new THREE.Vector3(x,W.y(zc),zc);
  }
  I.wire=W;

  // ---- the pigeon: one of the town's pigeons, taken over by the story while it runs ----
  const B=pigeons.find(b=>!b.bh)||pigeons[0];B.guide=false;
  const G={x:0,z:0,y:0,fly:false,tx:null,speed:4,onArrive:null,face:null};
  I.bird=G;I.B=B;
  function flyTo(x,z,y,speed,fn){G.tx=[x,z,y];G.speed=speed||4;G.fly=true;G.onArrive=fn||null}
  function place(x,z,y){G.x=x;G.z=z;G.y=y;G.tx=null;G.fly=false}
  globalThis.guideBirdFrame=(b,dt)=>{
    let hx=P.x-G.x,hz=P.z-G.z;
    if(G.tx){const [tx,tz,ty]=G.tx,dx=tx-G.x,dz=tz-G.z,dy=ty-G.y,d=Math.hypot(dx,dz,dy);
      if(d<0.05){G.x=tx;G.z=tz;G.y=ty;G.tx=null;G.fly=false;const f=G.onArrive;G.onArrive=null;if(f)f()}
      else{const st=Math.min(d,G.speed*dt);G.x+=dx/d*st;G.z+=dz/d*st;G.y+=dy/d*st;if(Math.hypot(dx,dz)>0.01){hx=dx;hz=dz}}}
    if(G.hop){G.hop-=dt;if(G.hop<0)G.hop=0}
    const hopY=G.hop?Math.abs(Math.sin(G.hop*Math.PI*3.3))*0.12:0;
    b.x=G.x;b.z=G.z;b.flee=G.fly?1:0;b.h=G.fly?1:0;
    b.m.position.set(G.x,G.y+hopY,G.z);
    const hl=Math.hypot(hx,hz)||1;faceCamera(b.m,hx/hl,hz/hl);
    try{animPigeon(b,dt)}catch(e){}
  };

  // ---- the nest: a placeholder bowl of twigs in a street tree on Montgomery Pl, past 8th Ave ----
  const NEST={};
  {const want=[-24,SZ[2]+RD_HALF_S+0.5];let best=null,bd=1e9;for(const [x,z] of treeSpots){const d=Math.hypot(x-want[0],z-want[1]);if(d<bd){bd=d;best=[x,z]}}
    NEST.x=best[0];NEST.z=best[1];NEST.y=surfaceY(NEST.x,NEST.z)+2.0;NEST.fixed=false;}
  // ---- his pigeon mural ("Cheerful Pigeon Graffiti Crew", owner's art, straightened from his picture) on the wall behind the nest tree ----
  {const tex=new THREE.TextureLoader().load(MURAL_URI);tex.anisotropy=4;
    // find the wall: cast from the middle of the street toward the nest side, at a few points along the block, and take the nearest wall past the trees
    const side=Math.sign(NEST.z-SZ[2])||1, meshes=[];scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.visible&&!o.userData.billboard&&o.geometry&&o.geometry.attributes.position)meshes.push(o)});
    const rc=new THREE.Raycaster(),hits=[];scene.updateMatrixWorld(true);
    for(const dx of [-2.5,0,2.5]){rc.set(new THREE.Vector3(NEST.x+dx,surfaceY(NEST.x,SZ[2])+2.2,SZ[2]),new THREE.Vector3(0,0,side));rc.far=14;
      let best=1e9;for(const m of meshes){try{const h=rc.intersectObject(m,false);for(const q of h)if(q.distance>RD_HALF_S+SWALK_W-0.4&&q.distance<best)best=q.distance}catch(e){}}if(best<1e9)hits.push(best)}
    hits.sort((a,b)=>a-b);const d=hits.length?hits[Math.floor(hits.length/2)]:RD_HALF_S+SWALK_W;
    const zw=SZ[2]+side*(d-0.07), w=7.2, h=w*620/960, y0=surfaceY(NEST.x,SZ[2]+side*(RD_HALF_S+SWALK_W-0.3))+0.25;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
    m.position.set(NEST.x+0.6,y0+h/2,zw);m.rotation.y=side>0?Math.PI:0;m.userData.seeFlat=true;m.renderOrder=1;scene.add(m);
    const ink=new THREE.Mesh(new THREE.PlaneGeometry(w+0.12,h+0.12),new THREE.MeshBasicMaterial({color:0x1a1a1a}));ink.position.set(m.position.x,m.position.y,zw+side*0.01);ink.rotation.y=m.rotation.y;ink.userData.seeFlat=true;scene.add(ink);
    I.mural={mesh:m,z:zw,d,hits};}
  const drawNest=fixed=>(g,W2,H2)=>{g.clearRect(0,0,W2,H2);g.lineCap='round';
    g.fillStyle='#9b6a37';g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.moveTo(W2*0.06,H2*0.3);g.quadraticCurveTo(W2*0.5,H2*1.05,W2*0.94,H2*0.3);g.closePath();g.fill();g.stroke();
    g.strokeStyle='#5e3d1f';g.lineWidth=2.5;const n=fixed?14:22;for(let i=0;i<n;i++){const x0=W2*(0.1+0.8*((i*37)%100)/100),y0=H2*(0.3+0.4*((i*53)%100)/100);
      g.beginPath();g.moveTo(x0,y0);g.lineTo(x0+(fixed?18:30)*Math.cos(i*1.7),y0+(fixed?6:16)*Math.sin(i*2.3));g.stroke()}
    if(!fixed){g.strokeStyle='#7a5638';for(let i=0;i<6;i++){g.beginPath();g.moveTo(W2*(0.2+i*0.12),H2*0.55);g.lineTo(W2*(0.15+i*0.13),H2*0.98);g.stroke()}}   // loose twigs falling out
    else{g.fillStyle='#f29cc0';g.strokeStyle=INK;g.lineWidth=2;for(let i=0;i<9;i++){const x0=W2*(0.15+0.08*i),y0=H2*(0.42+0.2*((i*7)%3)/2);g.beginPath();g.arc(x0,y0,H2*0.06,0,7);g.fill();g.stroke()}}};
  function nestCard(){if(NEST.m)MH.remove(NEST.m);NEST.m=MH.card(drawNest(NEST.fixed),1.3,0.6,NEST.x,NEST.z,{y:NEST.y,px:160})}

  // ---- gum: the pink blobs from the gum cleanup task, stepped on to pick up; at ground level on the sidewalks near the wire and the nest ----
  const drawGum=(g,W2,H2)=>{g.fillStyle='#f29cc0';g.strokeStyle=INK;g.lineWidth=3;g.beginPath();
    for(let i=0;i<=12;i++){const a=i/12*Math.PI*2,r=(0.34+0.08*Math.sin(i*2.3))*W2;g.lineTo(W2/2+Math.cos(a)*r,H2/2+Math.sin(a)*r)}g.closePath();g.fill();g.stroke();
    g.fillStyle='#fbd3e4';g.beginPath();g.ellipse(W2*0.42,H2*0.4,W2*0.1,W2*0.06,-0.5,0,7);g.fill()};
  // the gum as a small lumpy mound (rock treatment): pink, three shades from the light, a dark outline on the outer edge only, thick and thin
  const GUM_GEO=(()=>{
    const g=new THREE.SphereGeometry(1,22,8,0,Math.PI*2,0,Math.PI/2),p=g.attributes.position,v=new THREE.Vector3();
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const a=Math.atan2(v.z,v.x),r=1+0.14*Math.sin(a*3+0.7)+0.08*Math.sin(a*5+2.1);
      p.setXYZ(i,v.x*r*0.21,v.y*0.095*(0.85+0.3*Math.sin(a*2+1.3)),v.z*r*0.18)}
    g.computeVertexNormals();
    const n=g.attributes.normal,col=new Float32Array(p.count*3),L=new THREE.Vector3(0.35,0.85,0.4).normalize(),c=new THREE.Color();
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(n,i);const d=v.dot(L);c.set(d>0.82?'#f8bdd8':d>0.45?'#f29cc0':'#d97ba6');col.set([c.r,c.g,c.b],i*3)}
    g.setAttribute('color',new THREE.BufferAttribute(col,3));
    const o=g.clone(),q=o.attributes.position;
    for(let i=0;i<q.count;i++){v.fromBufferAttribute(n,i);const x=q.getX(i),y=q.getY(i),z=q.getZ(i),a=Math.atan2(z,x),w=0.02*(0.6+0.8*(0.5+0.5*Math.sin(a*4+1.1)));
      q.setXYZ(i,x+v.x*w,y+v.y*w*0.5,z+v.z*w)}
    o.deleteAttribute('color');
    return {fill:g,ink:o,fillM:new THREE.MeshBasicMaterial({vertexColors:true}),inkM:new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.BackSide})};
  })();
  function gumMound(x,z,rot){const G2=new THREE.Group();G2.add(new THREE.Mesh(GUM_GEO.fill,GUM_GEO.fillM));G2.add(new THREE.Mesh(GUM_GEO.ink,GUM_GEO.inkM));
    const k=0.9+0.25*Math.abs(Math.sin(rot*7.1));G2.scale.set(k,k,k);G2.rotation.y=rot;G2.position.set(x,surfaceY(x,z)-0.005,z);G2.userData.seeFlat=true;scene.add(G2);return G2}
  const SPOTS=(()=>{const rr=MH.rnd(2112),c=[];const zc=SZ[2];
    for(let k=0;k<1400&&c.length<400;k++){let x,z;const r=rr();
      if(r<0.62){x=-132+rr()*118;z=zc+(rr()<0.5?-1:1)*(RD_HALF_S+SWALK_W*(0.25+0.5*rr()))}
      else{const a=rr()<0.5?0:1;x=AVE[a]+(rr()<0.5?-1:1)*(RD_HALF_A+SWALK_W*(0.25+0.5*rr()));z=zc-26+rr()*52}
      if(isRoad(x,z)||x<edgeWestMin(z)+0.3)continue;
      if(Math.abs(surfaceY(x,z)-H(x,z))>0.2)continue;   // at ground level: not on a stoop
      if(blocked(x,z,0.35))continue;
      if(treeSpots.some(([tx,tz])=>Math.hypot(tx-x,tz-z)<0.9))continue;
      let busy=false;for(const t in FI)for(const o of FI[t])if(Math.hypot(o.x-x,o.z-z)<0.8){busy=true;break}if(busy)continue;
      if(Math.hypot(x-W.x,z-zc)<5)continue;
      c.push([x,z])}
    const out=[];for(const p of c){if(out.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<4))continue;out.push(p);if(out.length>=N_GUM-1)break}
    return out})();
  I.spots=SPOTS;I.nest=NEST;
  function layGum(){for(const g of I.gum)MH.remove(g.m);I.gum=[];
    SPOTS.forEach(([x,z],i)=>{if(I.got.includes(i))return;I.gum.push({i,x,z,m:gumMound(x,z,(i*1.3)%6)})})}

  // ---- stages ----
  function clearAll(){hush();for(const g of I.gum)MH.remove(g.m);I.gum=[];if(I.firstGum){MH.remove(I.firstGum.m);I.firstGum=null}if(I.mark){MH.remove(I.mark);I.mark=null}
    W.laces.forEach(l=>l.visible=false);cnt.style.display='none';I.hold=false;B.guide=false;I.cam=null;I.lockInput=false;I.allow=null;I.watch=null}
  function startHang(){
    clearAll();I.stage='hang';I.got=[];I.first=false;save();NEST.fixed=false;nestCard();
    B.guide=true;place(W.x+5,W.zc-8,W.y(W.zc)+2.2);   // off to the side, up high
    I.hold=true;I.swing=0;P.x=W.x;P.z=W.zc;P.yaw=-Math.PI/2;lookYaw=0;lookPitch=0;inp.F=inp.B=inp.L=inp.R=inp.J=false;
    W.laces.forEach(l=>l.visible=true);
    I.lockInput=true;I.cam={mode:'intro',t:0,last:performance.now()};I.birdCalled=false;
    I.callBird=()=>{if(I.stage!=='hang')return;flyTo(W.x,W.zc-0.75,W.y(W.zc-0.75),6.5,()=>{
      lines(["Oooo, funny place for a pair of shoes.","You don't look my size... or style.","Want me to help you down?","Ok... but..."],
        ()=>say("Pinky promise to help me if I help you.",()=>say("Ok...",()=>{hush();
          flyTo(W.x,W.zc-0.12,W.y(W.zc)+0.02,2,()=>{G.hop=0.9;setTimeout(drop,900)})}),{check:true}))})};
  }
  // the drop: you land facing the spot where the pigeon lands, straight ahead on the sidewalk, and can't do anything until it talks
  function drop(){hush();I.hold=false;W.laces.forEach(l=>l.visible=false);P.grounded=false;P.vy=0;I.stage='controls';save();
    const lz=W.zc+RD_HALF_S+0.9;I.spot={x:W.x+1.5,z:lz};   /* beside the pole, not behind it */P.yaw=Math.atan2(-(I.spot.x-P.x),-(I.spot.z-P.z));lookYaw=0;lookPitch=0;
    I.allow={};I.lockInput=false;
    if(I.cam&&I.cam.mode==='intro')I.cam={mode:'blend',t:0,last:performance.now(),pos:cam.position.clone(),q:cam.quaternion.clone()};
    setTimeout(()=>flyTo(I.spot.x,I.spot.z,surfaceY(I.spot.x,I.spot.z),4,()=>controls()),500)}
  // the controls: each line waits for the player to try it, or for Next
  function task(text,tryText,done,fn,opts){say(text,fn,Object.assign({tryText},opts||{}));I.task={done,fn,t:0}}
  // the controls, one at a time: only the control being taught works, until the pigeon moves on (owner, 21 Dec 2026)
  function controls(){
    I.stage='controls';save();B.guide=true;I.lockInput=false;
    const d=()=>Math.hypot(P.x-G.x,P.z-G.z);
    let jumped=false,landed=false,looked=false,mapped=false,turned=0,lastYaw=P.yaw;
    I.watch=()=>{if(!P.grounded&&P.vy>0)jumped=true;if(jumped&&P.grounded)landed=true;if(mapBox.classList.contains('big'))mapped=true;
      turned+=Math.abs(P.yaw-lastYaw);lastYaw=P.yaw};
    I.lookMark=()=>{if(I.allow&&I.allow.look)looked=true};
    const nb={noBtn:true};
    I.allow={F:true};
    task("Now walk towards me.","Up arrow or W. On a phone, the up button.",()=>d()<1.15,()=>{
     I.allow={B:true};
     task("OK OK! Too close. Back up please.","Down arrow or S.",()=>d()>2.3,()=>{
      I.allow={J:true};
      task("Let me see you jump.","Space, or the jump button.",()=>landed,()=>{
       I.allow={L:true,R:true,look:true};
       task("Nice air! Now take a look around.","Left and right arrows to turn, or drag the screen.",()=>turned>2.6||looked,()=>{
        I.allow={};I.watch=null;problem()},nb)},nb)},nb)},nb);   /* locked and facing the pigeon again for its next lines (owner, 22 Dec 2026) */
  }
  function problem(){
    I.stage='problem';save();
    lines(["OK. Time to pay the pinky promise.","I'm a lousy builder. My nest won't stay together.","I can keep my nest together with a little chewed bubble gum.","Bring me 25 pieces and we will call us even."],()=>{
      const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);let gx=P.x+fx*1.6,gz=P.z+fz*1.6;
      if(blocked(gx,gz,0.3)||isRoad(gx,gz)){gx=P.x;gz=P.z+(P.z>W.zc?0.9:-0.9)}
      I.firstGum={x:gx,z:gz,m:gumMound(gx,gz,0.4)};I.mark=MH.marker(gx,gz);
      I.stage='first';save();
      I.allow=null;say("Here is a piece of gum. Step on it to grab it.",null,{noBtn:true,tryText:'Step on the gum.'});
    });
  }
  function gotFirst(){
    MH.remove(I.firstGum.m);I.firstGum=null;MH.remove(I.mark);I.mark=null;I.first=true;showCnt(true);save();
    I.allow={};   /* locked and facing the pigeon while it explains the gum hunt */
    lines(["All you need is 24 more.","Use the map to find me when you are done.","You can tap the map to see where more gum is... later!"],()=>{
      I.allow=null;I.stage='gum';save();layGum();flyTo(NEST.x,NEST.z,NEST.y+0.05,4)},true);
  }
  function gumFrame(){
    for(const g of I.gum){if(!g.m.parent||!P.grounded)continue;if(Math.hypot(P.x-g.x,P.z-g.z)<0.42){MH.remove(g.m);I.got.push(g.i);save();showCnt(true);
      if(gumN()>=N_GUM){MH.toast('All 25! Take them to the pigeon\'s nest.');I.mark=MH.marker(NEST.x,NEST.z,1.9)}
      else MH.toast('Gum '+gumN()+' of '+N_GUM)}}
    I.gum=I.gum.filter(g=>g.m.parent);
    const d=Math.hypot(P.x-NEST.x,P.z-NEST.z);
    if(d<3.2&&!I.atNest){I.atNest=true;
      if(gumN()>=N_GUM)handoff();
      else say("Only "+gumN()+" so far. I need 25 to make it stick.",null,{check:true})}
    if(d>4.5)I.atNest=false;
  }
  function handoff(){
    I.stage='handoff';save();if(I.mark){MH.remove(I.mark);I.mark=null}
    say("You got all 25! Pass them up.",()=>{cnt.style.display='none';NEST.fixed=true;nestCard();G.hop=0.9;
      say("There. Sticky and sturdy. Thank you!",()=>say("Now I want to show you something. Follow me!",()=>follow(),{check:true}))});
  }
  // follow: the pigeon flies east along Montgomery Pl, then into the park to the treehouse tree; it waits for you when you fall behind
  // a walkable route on a 1-unit grid (8 neighbours), then trimmed to the corners that need turning
  function route(ax,az,bx,bz){
    const x0=Math.min(ax,bx)-12,z0=Math.min(az,bz)-12,x1=Math.max(ax,bx)+12,z1=Math.max(az,bz)+12,C=1,nx=Math.ceil((x1-x0)/C),nz=Math.ceil((z1-z0)/C);
    const ok=new Uint8Array(nx*nz);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=x0+i*C,z=z0+j*C;ok[i*nz+j]=(!blocked(x,z,BALL_R+0.15)&&!inWater(x,z)&&x>edgeWestMin(z)+0.3)?1:0}
    const cell=(x,z)=>[Math.round((x-x0)/C),Math.round((z-z0)/C)];
    const [si,sj]=cell(ax,az),[ti,tj]=cell(bx,bz);const prev=new Int32Array(nx*nz).fill(-1),q=[si*nz+sj];prev[si*nz+sj]=si*nz+sj;let found=false;
    for(let h=0;h<q.length;h++){const c=q[h],i=Math.floor(c/nz),j=c%nz;if(i===ti&&j===tj){found=true;break}
      for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=nx||b>=nz)continue;const n=a*nz+b;if(prev[n]!==-1||!ok[n])continue;
        if(di&&dj&&(!ok[(i+di)*nz+j]||!ok[i*nz+j+dj]))continue;prev[n]=c;q.push(n)}}
    if(!found)return [[bx,bz]];
    let pts=[];for(let c=ti*nz+tj;;c=prev[c]){pts.push([x0+Math.floor(c/nz)*C,z0+(c%nz)*C]);if(c===prev[c])break}pts.reverse();
    const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/0.4);for(let k=1;k<n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;if(blocked(x,z,BALL_R+0.1))return false}return true};
    const out=[pts[0]];let i=0;while(i<pts.length-1){let j=pts.length-1;while(j>i+1&&!clear(pts[i],pts[j]))j--;out.push(pts[j]);i=j}
    return out.slice(1);
  }
  I.route=route;
  // follow: the pigeon flies a walkable route to the treehouse tree, a little faster than you walk; it waits for you when you fall behind
  function follow(){
    I.stage='follow';save();B.guide=true;
    const T=TREEHOUSE,fx=T.pit[0]+1.8,fz=T.pit[1];
    const path=route(P.x,P.z,fx,fz);
    let k=0;I.path=path;
    const leg=()=>{if(k>=path.length){I.followWait=true;return}const [x,z]=path[k];k++;flyTo(x,z,surfaceY(x,z)+2.2,1.8,leg)};
    G.y=Math.max(G.y,surfaceY(G.x,G.z)+2.2);I.followWait=false;leg();
  }
  function followFrame(){
    const d=Math.hypot(P.x-G.x,P.z-G.z);
    if(G.tx){G.speed=d>7?0:1.8}   // waits in the air when you fall behind
    const T=TREEHOUSE;
    if(I.followWait&&Math.hypot(P.x-T.pit[0],P.z-T.pit[1])<5&&!I.ending){I.ending=true;
      flyTo(T.pit[0]+0.9,T.pit[1]+0.9,surfaceY(T.pit[0],T.pit[1])+1.2,3);
      lines(["This is yours if you want it.","Haven't seen a kid in it for 475 days and 8 hours.","Go on up and have a look around."],()=>{
        I.stage='done';save();B.guide=false;I.ending=false;
        if(typeof enterHome==='function')enterHome();else goHome();
        if(globalThis.P2)setTimeout(()=>P2.afterIntro(),1400);else setTimeout(()=>MH.toast('Your treehouse. Tap Home on the map to come back any time.'),1200)},true)}
  }
  // ---- once a frame ----
  // the nest (and the pigeon sitting in it) stand just in front of the tree's crown drawing, as the tree cards are layered
  function nestFront(){if(!NEST.m)return null;const ux=cam.position.x-NEST.x,uz=cam.position.z-NEST.z,ul=Math.hypot(ux,uz)||1,k=(typeof CARD_DEPTH!=='undefined'?CARD_DEPTH:0.3)+0.18;
    const x=NEST.x+ux/ul*k,z=NEST.z+uz/ul*k;NEST.m.position.x=x;NEST.m.position.z=z;return [x,z]}
  I.frame=dt=>{
    {const f=nestFront();if(f&&(I.stage==='gum'||I.stage==='handoff')&&!G.tx&&Math.hypot(G.x-NEST.x,G.z-NEST.z)<0.8){G.x=f[0];G.z=f[1]}}
    if(I.task&&I.task.done()){const f=I.task.fn;hush();f()}
    if(I.watch)I.watch();
    if((I.stage==='controls'||I.stage==='problem'||I.stage==='first')&&!I.allow){   // the pigeon keeps close to you while it teaches (not in the locked lesson: it stays put)
      if(!G.tx){const d=Math.hypot(P.x-G.x,P.z-G.z);if(d>3.4){const a=Math.atan2(G.x-P.x,G.z-P.z),x=P.x+Math.sin(a)*1.8,z=P.z+Math.cos(a)*1.8;if(!blocked(x,z,0.2))flyTo(x,z,surfaceY(x,z),4)}}}
    if(I.stage==='first'&&I.firstGum&&P.grounded&&Math.hypot(P.x-I.firstGum.x,P.z-I.firstGum.z)<0.45)gotFirst();
    if(I.stage==='gum')gumFrame();
    if(I.stage==='follow')followFrame();
    if(I.hold){const k=W.knot;for(let i=0;i<2;i++){const l=W.laces[i];const sx=P.x+(i?0.08:-0.08),sy=P.y+0.32,sz=P.z;
      l.position.copy(k);const dx=sx-k.x,dy=sy-k.y,dz=sz-k.z,len=Math.hypot(dx,dy,dz);l.scale.set(1,len,1);
      l.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),new THREE.Vector3(dx/len,dy/len,dz/len))}}
  };
  // while hanging: the shoes sway under the knot; turning still works, walking and jumping do not
  I.holdStep=dt=>{
    if(I.lockInput&&state==='play'){inp.F=inp.B=inp.L=inp.R=inp.J=false;lookYaw=0;lookPitch=0}
    if(I.allow&&state==='play'){const A=I.allow;if(!A.F)inp.F=false;if(!A.B)inp.B=false;if(!A.L)inp.L=false;if(!A.R)inp.R=false;if(!A.J)inp.J=false;
      if(!A.look){lookYaw=0;lookPitch=0}if(!A.map&&mapBox.classList.contains('big'))mapBox.classList.remove('big')
      if(!A.L&&!A.R&&!A.look&&B.guide&&!G.tx){const ty=Math.atan2(-(G.x-P.x),-(G.z-P.z));let d=ty-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));P.yaw+=d*Math.min(1,dt*6)}}
    if(globalThis.P2&&P2.blockJump)inp.J=false;
    if(state==='play'&&mapBox.classList.contains('big')){inp.F=inp.B=inp.L=inp.R=inp.J=false;tiltKey=0}
    if(globalThis.DAY&&DAY.hold(dt))return true;
    if(!I.hold||state!=='play')return false;
    I.swing+=dt;P.yaw=-Math.PI/2;
    P.x=W.x+Math.sin(I.swing*1.3)*0.05;P.z=W.zc+Math.sin(I.swing*0.9)*0.04;P.y=W.y(W.zc)-0.95;P.vy=0;P.grounded=false;inp.J=false;
    return true;
  };
  I.onBegin=()=>{
    const s=MH.load('intro',null);
    if(!s||!s.stage||['none','hang','controls','problem','first'].includes(s.stage)){startHang();return}
    clearAll();I.got=s.got||[];I.first=!!s.first;I.stage=s.stage;
    if(s.stage==='done'){NEST.fixed=true;nestCard();return}
    B.guide=true;
    if(s.stage==='gum'){NEST.fixed=false;nestCard();layGum();showCnt(false);place(NEST.x,NEST.z,NEST.y+0.05);if(gumN()>=N_GUM)I.mark=MH.marker(NEST.x,NEST.z,1.9);return}
    NEST.fixed=true;nestCard();place(NEST.x,NEST.z,NEST.y+0.05);P.x=NEST.x+1.5;P.z=NEST.z+0.5;P.y=surfaceY(P.x,P.z)+BALL_R;follow();   // handoff or follow: pick up from the nest
  };
  // ---- the opening shot: close on the hanging shoes, then a slow pull back to the street under the wire; the pigeon flies in once it's framed ----
  const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
  const _p=new THREE.Vector3(),_t=new THREE.Vector3();
  I.camFrame=()=>{
    const C=I.cam;if(!C||C.mode!=='intro'||state!=='play')return false;
    const now=performance.now();C.t+=Math.min(0.05,(now-C.last)/1000);C.last=now;
    const wy=W.y(W.zc), u=ease((C.t-1.8)/3.4);
    const p0=[P.x-1.05,P.y+0.32,P.z+0.32], t0=[P.x,P.y+0.14,P.z];                 // close on the shoes
    const p1=[W.x-2.9,wy+0.12,W.zc], t1=[W.x+12,wy-1.75,W.zc];                     // the street, the wire across it, the shoes below
    _p.set(p0[0]+(p1[0]-p0[0])*u,p0[1]+(p1[1]-p0[1])*u,p0[2]+(p1[2]-p0[2])*u);
    _t.set(t0[0]+(t1[0]-t0[0])*u,t0[1]+(t1[1]-t0[1])*u,t0[2]+(t1[2]-t0[2])*u);
    cam.position.copy(_p);cam.lookAt(_t);
    if(C.t>3.4&&!I.birdCalled&&I.callBird){I.birdCalled=true;I.callBird()}   // the pigeon sets off during the pull-back and lands as the shot settles
    return true;
  };
  I.camBlend=()=>{
    const C=I.cam;if(!C||C.mode!=='blend')return;
    const now=performance.now();C.t+=Math.min(0.05,(now-C.last)/1000);C.last=now;const u=ease(C.t/1.4);
    if(u>=1){I.cam=null;return}
    cam.position.lerpVectors(C.pos,cam.position.clone(),u);cam.quaternion.copy(C.q.clone().slerp(cam.quaternion,u));
  };
  I.ui={say,lines,hush,task,box};
  I.restart=()=>{MH.save('intro',null);startHang()};
  I.skip=()=>{clearAll();I.stage='done';I.got=SPOTS.map((_,i)=>i);I.first=true;save();NEST.fixed=true;nestCard()};
  I.homeKnown=()=>I.stage==='done';
  I.lookDrag=()=>{if(I.lookMark)I.lookMark()};
  I.drawMap=()=>{
    if(globalThis.P2&&P2.drawMap)P2.drawMap();
    if(['gum','first'].includes(I.stage)){hc.fillStyle='#ff4fa3';hc.strokeStyle=INK;hc.lineWidth=1.2*HS;
      for(const g of I.gum){hc.beginPath();hc.arc(hudX(g.x),hudZ(g.z),3*HS,0,TAU);hc.fill();hc.stroke()}
      if(I.firstGum){hc.beginPath();hc.arc(hudX(I.firstGum.x),hudZ(I.firstGum.z),3*HS,0,TAU);hc.fill();hc.stroke()}}   /* the first piece shows too */
    if(['gum','handoff','follow','first','problem','controls'].includes(I.stage)&&B.guide)drawMapMark({x:G.x,z:G.z,label:'Pigeon',icon:'pigeon'});
  };
  // the map: a tap on Home takes you home, once the treehouse is yours
  hud.addEventListener('click',e=>{
    if(!mapBox.classList.contains('big')||!I.homeKnown()||!TREEHOUSE.pit)return;
    const r=hud.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*hud.width,py=(e.clientY-r.top)/r.height*hud.height;
    if(Math.hypot(px-hudX(TREEHOUSE.pit[0]),py-hudZ(TREEHOUSE.pit[1]))<40*HS){mapBox.classList.remove('big');goHome();e.stopImmediatePropagation()}
  },true);
  // a drag on the world counts as looking around
  addEventListener('pointermove',e=>{if(e.buttons&&e.target===renderer.domElement)I.lookDrag()});
  addEventListener('wheel',()=>I.lookDrag(),{passive:true});
  // the Tasks list: FTUE (first-time user experience) at the top, with Restart: back to the very beginning of the game
  I.restartGame=()=>{missionStop();if(globalThis.P2)P2.reset();if(typeof INTERIOR!=='undefined'&&INTERIOR.on&&typeof leaveRoom==='function')leaveRoom();reset();state='play';hide();I.restart()};
  if(false)missionRegister({id:'ftue.restart',group:'FTUE',title:'First-time experience',desc:'From the telephone wire to the treehouse',btn:'Restart',
    chip:()=>I.stage==='done'?'done':I.stage==='none'?'not started':'in progress',start(){I.restartGame()}});
  // drawn first in the Tasks list, above everything else
  // Tasks: the FTUE section only while the first-time experience runs (it ends when you wake up from the shoebox the first time);
  // the test buttons sit in their own section at the bottom and wrap, so the panel never scrolls sideways (owner, 21 Dec 2026)
  {const st=document.createElement('style');st.textContent='#tasksPanel{overflow-x:hidden}#tasksPanel .row{flex-wrap:wrap}#tasksPanel .row>span:first-child{flex:1 1 180px;min-width:0}#tasksPanel .row>span:not(:first-child){flex:none}#tasksPanel .testBtns{display:flex;flex-wrap:wrap;gap:8px;padding:8px 0}#tasksPanel .testBtns button.go{margin:0!important}';document.head.appendChild(st)}
  I.ftueOn=()=>!(globalThis.DAY&&DAY.started);
  // the big map: a grey scrim behind it (a tap on it closes the map), and no walking, jumping or looking while it's open (owner, 21 Dec 2026)
  {const scrim=document.createElement('div');scrim.id='mapScrim';scrim.style.cssText='position:fixed;inset:0;display:none;background:rgba(26,26,26,.5);z-index:25';
    document.body.appendChild(scrim);scrim.addEventListener('click',e=>{e.stopPropagation();mapBox.classList.remove('big')});
    const sync=()=>{const big=mapBox.classList.contains('big');scrim.style.display=big?'block':'none';mapBox.style.zIndex=big?'26':''};
    new MutationObserver(sync).observe(mapBox,{attributes:true,attributeFilter:['class']});sync()}
  I.tasksTop=panel=>{
    // the test buttons first, at the top of the list (owner, 22 Dec 2026); they wrap, so nothing scrolls sideways
    const tg=document.createElement('h3');tg.textContent='Test buttons';const tb=document.createElement('div');tb.className='testBtns';
    const b=document.createElement('button');b.className='go';b.textContent='Restart';b.onclick=()=>{tasksPanel.style.display='none';I.restartGame()};tb.appendChild(b);
    if(I.ftueOn()&&['hang','controls','problem','first','gum'].includes(I.stage)){const c=document.createElement('button');c.className='go';c.textContent='Collect all';
      c.onclick=()=>{tasksPanel.style.display='none';I.collectAll()};tb.appendChild(c)}
    tb.appendChild(document.createElement('span'));if(globalThis.P2)P2.testButtons(tb);tb.lastChild.remove();
    panel.appendChild(tg);panel.appendChild(tb);
    if(I.ftueOn()){const g=document.createElement('h3');g.textContent='FTUE';panel.appendChild(g);
      const r=document.createElement('div');r.className='row';const sp=document.createElement('span');sp.textContent='First-time experience';
      const sm=document.createElement('small');sm.textContent='From the telephone wire to your first night in the shoebox';sp.appendChild(sm);r.appendChild(sp);
      const stt=I.stage==='none'?'not started':'in progress';
      const ch=document.createElement('span');ch.className='chip';ch.style.flex='none';ch.textContent=stt;ch.style.background=stt==='in progress'?'#9fd18a':'#fcfaf4';r.appendChild(ch);
      panel.appendChild(r)}
    if(globalThis.P2)P2.tasksTop(panel)};
  // test helper: all 25 pieces of gum at once; from earlier in the opening it skips ahead to the gum errand with the pigeon at its nest
  I.collectAll=()=>{
    if(I.stage!=='gum'){const hanging=I.hold;clearAll();NEST.fixed=false;nestCard();B.guide=true;place(NEST.x,NEST.z,NEST.y+0.05);
      if(hanging){P.x=W.x+1;P.z=W.zc+RD_HALF_S+1;P.y=surfaceY(P.x,P.z)+BALL_R;P.vy=0;P.yaw=-Math.PI/2;lookYaw=0;lookPitch=0}
      I.stage='gum'}
    for(const g of I.gum)MH.remove(g.m);I.gum=[];I.got=SPOTS.map((_,i)=>i);I.first=true;save();showCnt(true);
    if(I.mark)MH.remove(I.mark);I.mark=MH.marker(NEST.x,NEST.z,1.9);I.atNest=false;
    MH.toast('All 25! Take them to the pigeon\'s nest.');
  };
  MISSIONS.stepHooks.push(dt=>I.frame(dt));
  return I;
})();
globalThis.INTRO=INTRO;
