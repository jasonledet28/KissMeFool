// All coordinates, including the pointer targets, live on the felt texture.
function dominoTable(t,status){
  const rules=globalThis.parkDominoRules,c=t.ctx,ink='#292320',cream='#fff3ce',gold='#ffd053';
  let selected=-1,hits=[],timer=0,flight=null;
  const pipInk=[ink,'#a93527','#1e6179','#296042','#663982','#8f4125',ink];
  function box(x,y,w,h,r,fill,edge=ink,lw=5){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
    if(edge){c.lineWidth=lw;c.strokeStyle=edge;c.stroke()}
  }
  function dot(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
  }
  function text(s,x,y,size,color=cream){
    c.font='900 '+size+'px Nunito,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y);
  }
  function tile(x,y,w,a,pair,fill=cream){
    c.save();c.translate(x,y);c.rotate(a);c.scale(w/100,w/100);
    box(-50,-90,100,190,14,'#ba8964',ink,6);
    box(-50,-96,100,188,14,fill,ink,6);
    if(pair){
      box(-40,-4,80,4,2,ink,null);dot(0,-2,6,ink);dot(0,-2,3,'#d89c51');
      pair.forEach((n,j)=>{
        const cy=j*94-49;
        if(n===-1){
          dot(0,cy,36,ink);dot(0,cy,31,gold);
          for(const k of [-1,1])dot(k*10,cy-8,5,ink);
          c.strokeStyle=ink;c.lineWidth=5;c.beginPath();c.arc(0,cy,16,.28,2.86);c.stroke();
          return;
        }
        const paint=pipInk[n];
        if(n%2)dot(0,cy,n===1?15:10,paint);
        if(n>=2)for(const k of [-1,1])dot(24*k,cy-24*k,10,paint);
        if(n>=4)for(const k of [-1,1])dot(24*k,cy+24*k,10,paint);
        if(n===6)for(const k of [-1,1])dot(24*k,cy,10,paint);
      });
    }else{
      box(-37,-82,74,160,9,'#ae5442','#ffca82',4);
      dot(0,0,29,ink);dot(0,0,25,gold);
      for(const k of [-1,1])dot(9*k,-6,4,ink);
      c.strokeStyle=ink;c.lineWidth=4;c.beginPath();c.arc(0,0,12,.26,2.88);c.stroke();
    }
    c.restore();
  }
  // Port zero extends the run. Doubles can also send a branch out
  // either long edge. Only the opening tile has a free incoming end.
  const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
  const heading=(p,port)=>(p.d+[0,1,3,2][port])%4;
  function layout(links,compact=false){
    const cells=[],used=new Set();
    let left=0,right=0,top=0,bottom=0;
    for(const {parent,port} of links){
      let x=0,y=0,d=0;
      if(parent>=0){
        const prev=cells[parent],forward=heading(prev,port);
        // Prefer straight runs. Turn out of occupied cells, then search
        // successive rings if other branches have enclosed this end.
        let best=Infinity;
        for(let r=1;best===Infinity;r++){
          for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){
            if(Math.abs(dx)+Math.abs(dy)!==r)continue;
            const tx=prev.x+dx,ty=prev.y+dy;
            if(used.has(tx+','+ty))continue;
            const dir=Math.abs(dx)>=Math.abs(dy)?(dx>0?0:2):(dy>0?1:3);
            const cols=Math.max(right,tx)-Math.min(left,tx);
            const rows=Math.max(bottom,ty)-Math.min(top,ty);
            const pair=t.game.chain[parent],junction=pair[0]===pair[1];
            const score=(dir===forward?0:dir===(forward+2)%4?100: junction?14:3)
              +Math.max(0,cols-4)**2*1.8+Math.max(0,rows-2)**2*4+rows*.12;
            if(score<best){best=score;x=tx;y=ty;d=dir}
          }
        }
      }
      used.add(x+','+y);cells.push({x,y,d});
      left=Math.min(left,x);right=Math.max(right,x);
      top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    // Horizontal runs need less height than upright tiles.
    const heights=Array(bottom-top+1).fill(1.84);
    for(const p of cells)if(p.d%2)heights[p.y-top]=2.45;
    const height=heights.reduce((a,b)=>a+b,0);
    const h=compact?438:562;
    const w=Math.min(101,942/(2.45*(right-left)+2.52),h/(height+.24));
    return cells.map(({x,y,d})=>({x:544+(x-(left+right)/2)*2.45*w,
      y:202+h/2+(heights.slice(0,y-top).reduce((a,b)=>a+b,0)+(heights[y-top]-height)/2)*w,w,d,a:(d-1)*Math.PI/2}));
  }
  function portPoint(p,port){
    const [dx,dy]=dirs[heading(p,port)],r=p.w*(port===1||port===2?.89:1.12);
    return {x:p.x+dx*r,y:p.y+dy*r};
  }
  function palm(i,hand,count){
    const rows=!hand&&count>10?2:1,cols=Math.ceil(count/rows);
    const gap=Math.min(hand?77:133,930/cols);
    const w=Math.min(hand?66:rows===2?60:107,gap*.82);
    return {x:544+(i%cols-(cols-1)/2)*gap,y:hand?107:rows===1?935:855+123*Math.floor(i/cols),w,a:0};
  }
  function hit(x,y,w,h,fn){hits.push({x,y,w,h,fn})}
  let buttonPaint;
  function paint(){
    buttonPaint=globalThis.scribbleButtonPaint;
    const {hands,turn,chain,stock,winner}=t.game,over=winner!==null;
    const moves=over||turn?[]:rules.moves(t.game);
    const legal=moves.filter(m=>m.index===selected);
    hits=[];
    c.fillStyle=ink;c.fillRect(0,0,1088,1088);
    box(8,8,1072,1072,12,'#c68d59');
    box(29,29,1030,1030,15,'#305d54');
    box(42,42,1004,1004,10,'#376b60','#82a38a',3);
    for(const x of [18,1070])for(const y of [18,1070])dot(x,y,5,ink);
    status.textContent=over?['You win!','They win!','Draw'][winner]:turn?'Their move':!moves.length?(stock.length?'Draw a tile':'Pass'):selected<0?'Pick a tile':chain.length?'Tap a +':'Place tile';
    for(const side of [0,1]){
      hands[side].forEach((p,i)=>{
        if(flight&&side===turn&&flight.m.index===i)return;
        const {x,y,w}=palm(i,side,hands[side].length);
        const can=!side&&moves.some(m=>m.index===i);
        const active=!side&&selected===i;
        const raised=y-(active?.25:can?.1:0)*w;
        if(can)box(x-.55*w,raised-.99*w,1.1*w,2.06*w,w*.15,active?cream:gold,null);
        tile(x,raised,w,0,side&&!over?null:p,side&&!over?'#dc9662':active?gold:can||over?cream:'#a5b6a5');
        if(can)hit(x,raised,Math.max(115,w*1.24),Math.max(124,w*2.21),()=>{selected=active?-1:i;paint()});
      });
    }
    if(chain.length===0){
      box(408,417,272,163,36,'#2a564e',selected<0?'#759882':gold,6);
      if(selected<0){
        text('DOMINOES',544,489,43);text('Doubles branch',544,542,27,'#d7dfba');
      }else{
        tile(544,499,96,-Math.PI/2,hands[0][selected],gold);
        hit(544,499,292,200,()=>travel(legal[0]));
      }
    }
    const needDraw=!over&&!turn&&!moves.length;
    const locations=layout(t.game.links,needDraw);
    if(flight){
      const k=THREE.MathUtils.smoothstep(flight.time,0,.55);
      locations.forEach((p,i)=>{
        for(const key of ['x','y','w'])p[key]+=(flight.next[i][key]-p[key])*k;
      });
    }
    // Join endpoints before painting tiles, so links disappear under the edges.
    locations.forEach((p,i)=>{
      if(!i)return;
      const {parent,port}=t.game.links[i],prev=locations[parent];
      const a=portPoint(prev,port),b=portPoint(p,3);
      c.beginPath();c.moveTo(prev.x,prev.y);c.lineTo(a.x,a.y);
      // At a folded run, follow the edge of the parent before turning
      // into the next tile. A diagonal shortcut can hide under its face.
      if(heading(prev,port)%2!==p.d%2){
        const x=p.d%2?a.x:b.x,y=p.d%2?b.y:a.y;
        c.bezierCurveTo(x,y,x,y,b.x,b.y);
      }else c.lineTo(b.x,b.y);
      c.lineTo(p.x,p.y);
      c.lineJoin='round';c.lineWidth=p.w*.17;c.strokeStyle='#e2c090';c.stroke();
    });
    locations.forEach(({x,y,w,a},i)=>tile(x,y,w,a,chain[i],i===chain.length-1?'#bce9ce':cream));
    if(chain.length&&!over){
      for(const end of rules.ends(t.game)){
        const p=locations[end.parent],tip=portPoint(p,end.port);
        const {x,y}=tip;
        const m=legal.find(m=>m.parent===end.parent&&m.port===end.port);
        if(!m){
          if(chain[end.parent][0]===chain[end.parent][1])dot(tip.x,tip.y,p.w*.09,'#ffda79');
          continue;
        }
        const r=Math.max(16,Math.min(34,.35*p.w));
        const base=buttonPaint?.('dominoPlace','base',gold)??gold;
        const mark=buttonPaint?.('dominoPlace','ink',ink)??ink;
        dot(x,y,r+4,mark);dot(x,y,r,base);
        box(x-r*.62,y-r*.15,r*1.24,r*.30,2,mark,null);
        box(x-r*.15,y-r*.62,r*.30,r*1.24,2,mark,null);
        hit(x,y,158,158,()=>travel(m));
        if(legal.filter(q=>q.parent===end.parent).length===1)
          hit(p.x,p.y,p.d%2?p.w:2*p.w,p.d%2?2*p.w:p.w,()=>travel(m));
      }
    }
    if(over){
      const total=h=>h.reduce((n,[a,b])=>n+(a<0?7:a)+(b<0?7:b),0);
      text('Pips left   '+total(hands[0])+'  /  '+total(hands[1]),544,191,27);
    }else if(!turn&&!moves.length){
      const action=stock.length?'dominoDraw':'dominoPass';
      const base=buttonPaint?.(action,'base',gold)??gold;
      const label=buttonPaint?.(action,'ink',ink)??ink;
      box(402,663,284,105,40,base,label);
      text(stock.length?'Draw  ·  '+stock.length:'Pass',544,715,44,label);
      hit(544,715,310,132,()=>{rules.draw(t.game);selected=-1;timer=.74;paint()});
    }else if(!chain.length)text('Smileys are wild',544,666,34,gold);
    if(flight){
      const {x,y,w,a}=flight.pos;tile(x,y,w,a,flight.pair);
    }
    t.map.needsUpdate=true;
  }
  function travel(m){
    const {turn,hands}=t.game,from=palm(m.index,turn,hands[turn].length);
    if(!turn)from.y-=.25*from.w;
    const next=layout([...t.game.links,m]);
    flight={m,from,next,to:next.at(-1),pos:{...from},pair:m.pair,time:0};selected=-1;
  }
  function frame(dt){
    if(!flight){
      if(buttonPaint!==globalThis.scribbleButtonPaint)paint();
      if(t.game.winner!==null||!t.game.turn||(timer-=dt)>0)return;
      const m=rules.choose(t.game);
      if(m)travel(m);
      else{rules.draw(t.game);timer=.62;paint();return}
    }
    const {from,to,pos,m}=flight;
    const p=Math.min(1,flight.time+=dt/(t.game.turn?.68:.32));
    const u=THREE.MathUtils.smoothstep(p,.16,.84);
    for(const k of ['x','y','w','a'])pos[k]=from[k]+(to[k]-from[k])*u;
    pos.w*=1+.1*Math.sin(u*Math.PI);
    if(p===1){rules.play(t.game,m);flight=null;timer=.72}
    paint();
  }
  function tap(x,y){
    if(flight||t.game.turn||t.game.winner!==null)return;
    const distance=h=>Math.hypot(x-h.x,y-h.y);
    const target=hits.filter(h=>Math.abs(x-h.x)<=h.w/2&&Math.abs(y-h.y)<=h.h/2)
      .sort((a,b)=>distance(a)-distance(b))[0];
    if(target)target.fn();
    else{selected=-1;paint()}
  }
  function reply(){
    if(!flight||!t.game.turn)return null;
    const {x,y}=flight.pos;
    return {m:{from:flight.from.x<544?0:7},man:{position:new THREE.Vector3((544-y)/16,50,(x-544)/16)},t:flight.time};
  }
  function restart(){t.game=rules.start();resume()}
  function resume(){selected=-1;flight=null;timer=.7;paint()}
  return {restart,resume,frame,reply,tap};
}
