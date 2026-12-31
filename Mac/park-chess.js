// Keep each match on its own physical table, including editor-placed copies.
globalThis.parkChess=(()=>{
  const rules=globalThis.parkChessRules,tables=new Set(),pieces=new Map();
  const V=(...xyz)=>new THREE.Vector3(...xyz);
  const local=i=>V((3.5-(i>>3))*7.5,50.1,(i%8-3.5)*7.5);
  const ray=new THREE.Raycaster();
  let seat=null,blend=0,leaving=false,move=null,wait=0,selected=-1,options=[];
  const ui=document.createElement('div');
  ui.id='chessSeat';ui.className='tableView';ui.hidden=true;
  ui.innerHTML=`<style>
  body.atTable :is(#watchTask,#ui,#where,#tasksBtn,#bubble,#count,#prompt,.previewTool,#shoeStick,.previewDock,#pocketButton,#gumCount,#coinCount,#mHud,#mCompass,.mfBtn,#mapBox,#homeBtn){display:none!important}
  .tableView{position:fixed;inset:0;z-index:10100;touch-action:none;user-select:none;cursor:pointer;font:900 clamp(14px,2.2vh,21px) Nunito,sans-serif}
  .tableView button{border:0;padding:0;cursor:pointer;background:none;color:inherit;font:inherit}
  .tableView{--control:clamp(44px,7vh,64px);--paper:#fcfaf4;--ink:#241f1b}
  .tableView .restart,.tableView .turn,.tableView .leave{position:absolute;top:var(--ui-top,40px);height:var(--control);display:flex;align-items:center;justify-content:center;white-space:nowrap}
  .tableView .restart{left:var(--ui-side,40px);gap:.5em}
  .tableView .leave{right:var(--ui-side,40px)}
  .tableView :is(.restart,.leave) svg{width:var(--control);height:var(--control)}
  .tableView .turn{left:50%;transform:translateX(-50%);pointer-events:none}
  .tableView :is(.turn,.restart) span{display:flex;align-items:center;justify-content:center;height:78%;border-radius:.7em;background:var(--ink);color:var(--paper);padding:0 1em;line-height:1}
  .tableView :is(.restart,.leave):active{transform:scale(.95)}
  @media(max-width:540px){.tableView .restart span{display:none}}
  .tableView .choices{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border-radius:22px;background:#fff6da;border:4px solid #26211c;white-space:nowrap}
  .tableView .choices button{margin:7px;border-radius:12px;background:#ecbb57}
  .tableView canvas{display:block;width:clamp(44px,10vh,74px);height:auto;position:static}
  </style>
  <button class="restart" aria-label="Restart chess game">
    <span>Restart</span>
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 4.5 C35 3.6 44.2 12 43.6 24.4 C43.2 35.6 34.6 43.8 23.4 43.4 C12.2 43 4 34.2 4.6 23.2 C5.2 12.6 13.4 5.2 24 4.5 Z" fill="#fcfaf4" stroke="#2a2118" stroke-width="3.6"/>
      <path d="M15 18 C20 10 33 12 35 22 C37 32 26 39 17 33" fill="none" stroke="#2a2118" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M12 13 L12 22 L21 20 Z" fill="#2a2118" stroke="#2a2118" stroke-width="1.6" stroke-linejoin="round"/>
    </svg>
  </button>
  <div class="turn"><span role="status"></span></div>
  <div class="choices" hidden></div>
  <button class="leave" aria-label="Leave chess table">${document.getElementById('mapClose').innerHTML}</button>`;
  document.body.appendChild(ui);
  const turn=ui.querySelector('[role=status]'),choices=ui.querySelector('.choices');
  ui.querySelector('.restart').onclick=()=>{
    if(!seat||leaving)return;
    move=null;wait=0;selected=-1;options=[];
    choices.hidden=true;choices.replaceChildren();
    globalThis.lacesPlaytest?.table(seat.name);
    if(seat.variant)return seat.variant.restart();
    seat.game=rules.start();seat.last=null;
    paint();
  };
  function clearInput(){
    inp.F=inp.B=inp.L=inp.R=inp.J=false;tiltKey=0;shoeStick.digital.clear();shoeStick.release();jumpSources.clear();
  }
  function artwork(code){
    if(!pieces.has(code)){
      const c=document.createElement('canvas');c.width=128;c.height=144;
      drawParkChessPiece(c.getContext('2d'),code);
      pieces.set(code,new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false}));
    }
    return pieces.get(code);
  }
  function setup(t){
    const c=document.createElement('canvas');c.width=c.height=1088;
    t.ctx=c.getContext('2d');t.map=new THREE.CanvasTexture(c);
    t.root=new THREE.Group();t.model.add(t.root);
    t.board=new THREE.Mesh(new THREE.PlaneGeometry(68,68),new THREE.MeshBasicMaterial({map:t.map}));
    t.board.setRotationFromMatrix(new THREE.Matrix4().makeBasis(V(0,0,1),V(1,0,0),V(0,1,0)));
    t.board.position.y=49.88;t.root.add(t.board);
    if(t.name!=='chess'){t.variant=(t.name==='checkers'?checkersTable:dominoTable)(t,turn);t.variant.restart();return}
    t.men=Array.from({length:32},()=>{
      const m=new THREE.Sprite(artwork('P'));m.scale.set(6.3,7.09,1);m.center.set(.5,.18);
      t.root.add(m);return m;
    });
    t.game=rules.start();
  }
  function paint(){
    const {game,ctx:c,map,men,last}=seat,ink='#29231f',gold='#ffcc43';
    const status=rules.status(game),white=game.turn==='w';
    const danger=status==='check'||status==='checkmate';
    seat.over=['checkmate','draw','stalemate'].includes(status);
    turn.textContent=status==='checkmate'?(white?'Checkmate!':'You win!'):seat.over?(status==='draw'?'Draw':'Stalemate'):
      (status==='check'?'Check · ':'')+(white?'Your move':'Their move');
    c.fillStyle=ink;c.fillRect(0,0,1088,1088);
    c.fillStyle='#c78b54';c.fillRect(6,6,1076,1076);
    c.fillStyle='#edb979';c.fillRect(7,7,1074,9);
    c.fillStyle=ink;c.fillRect(58,58,972,972);
    c.textAlign='center';c.textBaseline='middle';c.font='900 29px Nunito,sans-serif';
    for(let i=0;i<8;i++){
      c.fillText('ABCDEFGH'[i],124+120*i,1055);
      c.fillText(8-i,32,124+120*i);
    }
    // Only mark pieces that can actually move, including when in check.
    const movable=new Set(white&&!seat.over?rules.moves(game).map(m=>m.from):[]);
    let n=0;
    men.forEach(m=>m.visible=false);
    for(let i=0;i<64;i++){
      const p=game.board[i],row=i>>3,col=i%8,x=64+120*col,y=64+120*row;
      c.fillStyle=(row+col)%2?'#477166':'#f7e5bb';c.fillRect(x,y,120,120);
      if(last&&(i===last.from||i===last.to)){
        c.fillStyle='#ffcb437a';c.fillRect(x,y,120,120);
        if(i===last.to){
          c.lineWidth=8;c.strokeStyle='#634720';c.strokeRect(x+7,y+7,106,106);
          c.lineWidth=4;c.strokeStyle=gold;c.strokeRect(x+7,y+7,106,106);
        }else{
          c.beginPath();c.arc(x+60,y+60,28,0,Math.PI*2);
          c.lineWidth=7;c.strokeStyle='#634720';c.stroke();
        }
      }
      if(i===selected){c.fillStyle=gold;c.fillRect(x,y,120,120)}
      if(danger&&p===(white?'K':'k')){
        c.fillStyle='#ee6549';c.fillRect(x,y,120,120);
        c.strokeStyle=ink;c.lineWidth=6;c.strokeRect(x+6,y+6,108,108);
      }
      if(p){
        const m=men[n++];m.visible=true;m.material=artwork(p);m.position.copy(local(i));m.userData.square=i;
        c.fillStyle='#281e184a';c.beginPath();c.ellipse(x+62,y+70,44,18,-.04,0,Math.PI*2);c.fill();
        if(selected<0&&movable.has(i)){
          c.beginPath();c.roundRect(x+36,y+97,48,12,6);
          c.fillStyle=gold;c.fill();c.strokeStyle=ink;c.lineWidth=4;c.stroke();
        }
      }
      if(options.some(o=>o.to===i)){
        c.strokeStyle=ink;c.lineWidth=6;c.fillStyle=gold;
        if(p){
          c.strokeRect(x+6,y+6,108,108);c.strokeStyle=gold;c.lineWidth=10;c.strokeRect(x+13,y+13,94,94);
        }else{c.beginPath();c.arc(x+60,y+60,18,0,Math.PI*2);c.fill();c.stroke()}
      }
    }
    seat.movable=movable;
    map.needsUpdate=true;
  }
  function travel(m){
    const man=seat.men.find(o=>o.visible&&o.userData.square===m.from);
    move={m,man,t:0};selected=-1;options=[];choices.hidden=true;
  }
  function pick(i){
    const matches=options.filter(o=>o.to===i);
    if(matches.length>1){
      choices.replaceChildren();choices.hidden=false;
      for(const m of matches){
        const b=document.createElement('button'),c=document.createElement('canvas');
        c.width=128;c.height=144;drawParkChessPiece(c.getContext('2d'),m.promotion.toUpperCase());
        b.ariaLabel=({q:'Queen',n:'Knight',b:'Bishop',r:'Rook'})[m.promotion];
        b.append(c);b.onclick=()=>travel(m);choices.append(b);
      }
    }else if(matches.length)travel(matches[0]);
    else{
      options=i===selected?[]:rules.moves(seat.game).filter(m=>m.from===i);
      selected=options.length?i:-1;paint();
    }
  }
  ui.addEventListener('pointerdown',e=>{
    e.stopPropagation();
    if(e.target.closest('button')||!seat||seat.over||move||blend<1||leaving||(!seat.variant&&seat.game.turn!=='w'))return;
    if(!choices.hidden){choices.hidden=true;return}
    ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam);
    const hit=ray.intersectObject(seat.board)[0];
    if(!hit)return;
    if(seat.variant)return seat.variant.tap(hit.uv.x*1088,(1-hit.uv.y)*1088);
    const col=Math.floor((hit.uv.x*68-4)/7.5),row=Math.floor(((1-hit.uv.y)*68-4)/7.5);
    // A tall crown can extend above its tile. Prefer the actual ink under
    // the finger, but never steal a tap on a highlighted destination.
    const square=row*8+col;
    if(!options.some(o=>o.to===square)){
      for(const {object,uv} of ray.intersectObjects(seat.men.filter(m=>m.visible))){
        // A blocked piece's crown must not swallow a tap on a playable
        // square behind it. Keep captures available through the sprite too.
        const at=object.userData.square;
        if(!seat.movable.has(at)&&!options.some(o=>o.to===at))continue;
        const img=object.material.map.image;
        if(img.getContext('2d').getImageData(uv.x*128,(1-uv.y)*144,1,1).data[3]>90){
          pick(object.userData.square);return;
        }
      }
    }
    if(col>=0&&col<8&&row>=0&&row<8)pick(square);
  });
  function leave(){leaving=true;choices.hidden=true}
  ui.querySelector('.leave').onclick=leave;
  addEventListener('keydown',e=>{
    if(!seat)return;
    if(e.key==='Tab')return;
    e.stopImmediatePropagation();
    // Let the focused table button activate natively without jumping in the street.
    if((e.key===' '||e.key==='Enter')&&e.target?.closest?.('.tableView button'))return;
    e.preventDefault();
    if(e.key==='Escape')leave();
  },true);
  function sit(t){
    if(seat)return;
    globalThis.lacesPlaytest?.table(t.name);
    seat=t;t.width=0;leaving=false;blend=0;move=null;selected=-1;options=[];wait=.62;
    clearInput();bubbleEl.style.display='none';talkNear=null;
    t.feet=SHOES.map(({card,shadow})=>({origin:card.position.clone(),shadow:shadow.visible}));
    t.start=cam.clone();t.showShoes=shoeRoot.visible;
    t.aim=cam.getWorldDirection(V()).multiplyScalar(cam.position.distanceTo(t.model.getWorldPosition(V()))).add(cam.position);
    if(!t.root)setup(t);
    t.root.visible=true;
    const idle=t.variant?['Idle '+t.name]:['Idle chess -1','Idle chess 1'];
    t.hidden=[...idle,'Move -1','Move 1','Near player'].map(name=>t.model.getObjectByName(name));
    const name=t.name;
    ui.querySelector('.restart').setAttribute('aria-label','Restart '+name+' game');
    ui.querySelector('.leave').setAttribute('aria-label','Leave '+name+' table');
    for(const part of t.hidden)part.visible=false;
    document.body.classList.add('atTable');ui.hidden=false;
    if(t.variant)t.variant.resume();else paint();
  }
  function frame(dt){
    const t=seat;
    blend=clamp(blend+dt*(leaving?-2:1.26),0,1);
    const f=THREE.MathUtils.smoothstep(blend,.17,1),short=cam.aspect<=1.5;
    const dist=Math.max(short?123:108,112/cam.aspect);
    const point=(x,y,z)=>t.model.localToWorld(V(x,y,z));
    cam.position.lerpVectors(t.start.position,point(-4-dist*.47,50+dist*.883,0),f);
    cam.position.y+=.38*Math.sin(f*Math.PI);
    // Keep the horizon level and the board centred during the seat change.
    cam.lookAt(t.aim.clone().lerp(point(-4,50,0),f));
    if(f===0)cam.quaternion.copy(t.start.quaternion);
    cam.fov=t.start.fov+(37-t.start.fov)*f;
    // Reserve only the space missing above the far rank. Keep the near
    // edge in place and use the same projection for taps and rendering.
    if(t.width!==innerWidth||t.height!==innerHeight){
      t.width=innerWidth;t.height=innerHeight;
      t.header=turn.parentElement.getBoundingClientRect().bottom+5;
    }
    const inset=f*Math.max(0,(t.header-innerHeight*(short?.122:.078))/(short?.878:.922));
    if(inset>0){
      const h=innerHeight-inset;
      cam.setViewOffset(h*cam.aspect,h,-inset*cam.aspect/2,-inset,innerWidth,innerHeight);
    }else cam.clearViewOffset();
    cam.updateMatrixWorld();
    // The shoes hop onto the vacated bench as the camera settles above it.
    SHOES.forEach(({card,shadow},i)=>{
      const k=THREE.MathUtils.smoothstep(blend,.015+i*.06,.49+i*.06);
      card.position.lerpVectors(t.feet[i].origin,point(-47,29,i?11:-11),k);
      card.position.y+=Math.sin(Math.PI*k)*.34;
      shadow.visible=t.feet[i].shadow&&k===0;
    });
    shoeRoot.visible=t.showShoes&&blend<.83;
    const reply=t.variant?t.variant.reply():move&&t.game.turn==='b'?move:null;
    t.group.userData.playTurn(0,reply);
    if(leaving&&blend===0){
      t.root.visible=false;for(const part of t.hidden)part.visible=true;
      shoeRoot.visible=t.showShoes;ui.hidden=true;document.body.classList.remove('atTable');
      clearInput();seat=null;return;
    }
    if(blend<1||leaving||t.over)return;
    if(t.variant)return t.variant.frame(dt);
    if(move){
      const {m,man}=move;
      move.t=Math.min(1,move.t+dt/(reply?.62:.28));
      const a=reply?clamp((move.t-.24)/.52,0,1):move.t;
      man.position.lerpVectors(local(m.from),local(m.to),a*a*(3-2*a));man.position.y+=3.2*Math.sin(a*Math.PI);
      if(move.t===1){t.game=rules.play(t.game,m);t.last=m;move=null;wait=.58;paint()}
    }else if(t.game.turn==='b'&&(wait-=dt)<=0)travel(rules.choose(t.game));
  }
  function cue(){
    if(seat||!P.grounded||INTERIOR.on||globalThis.WARDROBE?.ride||globalThis.INTRO?.hold||mapBox.classList.contains('big'))return;
    let best,distance=2.85;
    for(const t of tables){
      if(!t.group.parent||!t.group.visible||t.group.userData.editHidden)continue;
      const center=t.model.getWorldPosition(V()),d=Math.hypot(P.x-center.x,P.z-center.z);
      if(d<distance){distance=d;best=t}
    }
    if(best)return {key:'parkChess',tableGame:best.name,obj:best.model,off:best.label?.visible?1.02:1.25,wall:best.label,onSelect:()=>sit(best)};
  }
  function tablePaint(name,blockLetters){
    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=512
    const c=canvas.getContext('2d'),ink='#182349',cream='#fff0c1',salmon='#ff987c'
    c.scale(canvas.width/800,canvas.height/400)
    c.lineJoin=c.lineCap='round'
    const {letters,width}=blockLetters(name)
    const glyphs=letters.map(({d,x,y,angle})=>({path:new Path2D(d),x,y,angle}))
    function word(dx,dy,color,edge=0){
      for(const {path,x,y,angle} of glyphs){
        c.save()
        c.translate(395-width/2+dx+x,24+dy+y)
        c.rotate(angle*Math.PI/180)
        if(edge){c.strokeStyle=color;c.lineWidth=edge;c.stroke(path)}
        c.fillStyle=color;c.fill(path,'evenodd')
        c.restore()
      }
    }
    // Offset passes of paint leave the wall visible around each silhouette.
    word(10,12,salmon,15);word(0,0,salmon,15)
    word(10,12,cream,4);word(0,0,ink)
    // The tips share the exact table center. The shaft and head are different
    // on each game so players can recognize them from the end of the aisle.
    function arrow(d,paint){
      const shape=new Path2D(d)
      c.save();c.translate(6,8)
      c.lineWidth=21;c.strokeStyle=ink;c.stroke(shape)
      c.restore()
      c.lineWidth=20;c.strokeStyle=cream;c.stroke(shape)
      c.lineWidth=9;c.strokeStyle=ink;c.stroke(shape)
      c.fillStyle=paint;c.fill(shape)
    }
    if(name==='checkers'){
      arrow('M367 169L433 169L433 250L480 247L400 330L320 247L367 250Z',salmon)
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        c.fillStyle=(i+j)%2?cream:ink;c.fillRect(370+i*20,173+j*20,20,20)
      }
    }else if(name==='dominoes'){
      arrow('M296 234C310 149 422 147 425 237L463 219Q447 280 400 330Q352 281 339 222L377 237C376 201 334 197 315 240Z','#49bdb5')
      c.fillStyle=cream
      for(const [x,y] of [[349,192],[380,199],[399,224]]){
        c.beginPath();c.arc(x,y,6,0,2*Math.PI);c.fill()
      }
    }else{
      arrow('M398 166L460 166L412 222L458 217L418 278L450 271L400 337L353 272L376 277L397 243L341 251Z','#ffca4c')
    }
    return canvas
  }
  // The extra space above the halfway mark lets the roller reach higher
  // without moving the bottom of the coat or the lettering.
  const rollerMidline=88
  function rollerCoat(){
    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=512
    const c=canvas.getContext('2d')
    let seed=857
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    c.fillStyle='#fff5df'
    // Left edge, lift height and slope. Group long and short passes by
    // hand so the edge has a silhouette even from across the street.
    const passes=[
      [-24,121,.14],[48,103,-.28],[102,61,-.18],[178,72,.23],[248,47,-.29],
      [297,94,.12],[365,137,-.28],[441,108,-.23],[515,79,-.16],[587,27,.21],
      [645,67,-.26],[703,108,-.09],[788,122,.25],[838,96,-.26],[920,51,-.18],[989,78,.18]
    ]
    const lean=.22
    passes.forEach(([x,y,slope],index)=>{
      const width=(passes[index+1]?.[0]??canvas.width+20)-x+7
      // Overlap the passes along the same slight lean, including at deep dips.
      c.save();c.translate(x-lean*(y-rollerMidline),y);c.transform(1,slope,-lean,1,0,0)
      c.beginPath();c.moveTo(0,190);c.lineTo(0,5);c.quadraticCurveTo(0,0,5,0)
      c.lineTo(width-4,0);c.quadraticCurveTo(width,0,width,4);c.lineTo(width,190);c.fill()
      for(let i=5;i<95;i++){
        c.globalAlpha=random()*.42
        c.fillRect(1,i,-1-random()*3,2)
        c.fillRect(width-1,i,1+random()*2,1)
      }
      const nap=4+random()*7
      for(let i=2;i<width-2;i++){
        c.globalAlpha=.38+random()*.55
        c.fillRect(i,2,1,-2-random()*nap)
        c.globalAlpha=random()*.6
        c.fillRect(i,-3-random()*(nap+4),1+random()*2,random()*3)
      }
      c.restore()
    })
    c.fillRect(0,166,canvas.width,canvas.height-166)
    const map=new THREE.CanvasTexture(canvas)
    map.anisotropy=4
    const coat=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
    coat.name='Courtyard roller paint';coat.renderOrder=-1
    return coat
  }
  let coat
  // Paint directly on the west-facing side behind the courtyard tables.
  function paintNames(sites,blockLetters){
    // Attach the coat to the courtyard parcel independently of any tables.
    // Preserve the perimeter ink and leave player murals in front.
    const side=sites.find(b=>b.key==='B233')
    if(side){
      if(!coat){coat=rollerCoat();scene.add(coat)}
      const trim=.045,h=(side.height/2-trim)*512/(512-rollerMidline),r=side.front/2+.003
      coat.rotation.y=side.angle-Math.PI/2
      coat.scale.set(side.depth-2*trim,h,1)
      coat.position.set(side.x-r*Math.cos(side.angle),side.bottom+trim+h/2,side.z+r*Math.sin(side.angle))
      coat.visible=true
    }else if(coat)coat.visible=false
    for(const t of tables){
      const {group,name}=t,{x,z}=group.position;
      if(t.label)t.label.visible=false;
      if(!group.parent||group.userData.editHidden)continue;
      const wall=sites.find(b=>b.nz&&!b.angle&&b.x-b.front/2>x&&b.x-b.front/2<x+4&&Math.abs(z-b.z)<b.depth/2);
      if(!wall)continue;
      if(!t.label){
        const map=new THREE.CanvasTexture(tablePaint(name,blockLetters));map.anisotropy=4;
        const mat=new THREE.MeshBasicMaterial({map,transparent:true,opacity:.96,depthWrite:false});
        t.label=new THREE.Mesh(new THREE.PlaneGeometry(800/260,400/260),mat);
        t.label.rotation.y=-Math.PI/2;t.label.name='Wall lettering '+name;
        group.parent.add(t.label);
      }
      t.label.visible=true;
      t.label.position.set(wall.x-wall.front/2-.012,wall.bottom+2.25,z);
    }
  }
  return {paintNames,register(group,model,name){tables.add({group,model,name})},cue,frame,get active(){return !!seat}};
})();
