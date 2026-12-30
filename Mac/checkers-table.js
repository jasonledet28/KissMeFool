// The second park table shares the seat, camera, raycast and opponent rig with chess.
globalThis.checkersTable=(()=>{
  const rules=globalThis.parkCheckersRules,ink='#28221e',gold='#ffce43'
  const local=i=>new THREE.Vector3((3.5-(i>>3))*7.5,50.02,(i%8-3.5)*7.5)
  const discs=new Map()
  function checker(code){
    if(discs.has(code))return discs.get(code)
    const red=code.toLowerCase()==='r',king=code===code.toUpperCase()
    const face=red?'#e3593f':'#3e4045',edge=red?'#973a2b':'#191c20',light=red?'#ff9570':'#838787'
    const top=document.createElement('canvas');top.width=top.height=192
    const c=top.getContext('2d')
    c.translate(96,96);c.lineCap=c.lineJoin='round'
    function ring(r,w,color,start=0,end=2*Math.PI){
      c.beginPath();c.arc(0,0,r,start,end);c.lineWidth=w;c.strokeStyle=color;c.stroke()
    }
    c.fillStyle=face;c.fillRect(-96,-96,192,192)
    ring(90,12,ink);ring(79,6,light,3.35,5.91);ring(64,6,edge);ring(60,3,light,.14,2.9)
    if(king){
      c.beginPath();c.moveTo(-35,21);c.lineTo(-44,-28);c.lineTo(-16,-9);c.lineTo(0,-42)
      c.lineTo(18,-9);c.lineTo(43,-29);c.lineTo(35,21);c.closePath()
      c.fillStyle=gold;c.fill();c.lineWidth=7;c.strokeStyle=ink;c.stroke()
      c.beginPath();c.moveTo(-29,33);c.lineTo(29,33);c.strokeStyle=gold;c.stroke()
    }
    const group=new THREE.Group(),rim=new THREE.MeshBasicMaterial({color:ink}),side=new THREE.MeshBasicMaterial({color:edge})
    for(let i=0;i<(king?2:1);i++){
      const band=new THREE.Mesh(new THREE.CylinderGeometry(3.09,3.09,1.17,32),side)
      band.position.y=.66+i*1.18;group.add(band)
      const foot=new THREE.Mesh(new THREE.CylinderGeometry(3.12,3.12,.26,32),rim)
      foot.position.y=.14+i*1.18;group.add(foot)
    }
    const lid=new THREE.Mesh(new THREE.PlaneGeometry(6.24,6.24),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(top)}))
    lid.rotation.order='YXZ';lid.rotation.set(-Math.PI/2,-Math.PI/2,0)
    lid.position.y=king?2.45:1.27
    // Clip the painted top to a circle with transparent corners.
    c.globalCompositeOperation='destination-in';c.beginPath();c.arc(0,0,96,0,Math.PI*2);c.fill()
    lid.material.alphaTest=.45;group.add(lid)
    discs.set(code,group)
    return group
  }
  return (table,turn)=>{
    const ctx=table.ctx,men=Array.from({length:24},()=>{
      const m=new THREE.Group();table.root.add(m);return m
    })
    let game,legal,selected,last,motion,delay
    function paint(){
      const human=game.turn==='r',forced=game.forced>=0
      table.over=game.draw||!legal.length
      turn.textContent=game.draw?'Draw':table.over?(human?'You lost':'You win!'):
        !human?'Their move':forced?'Jump again':legal[0].capture!=null?'Jump required':'Your move'
      ctx.fillStyle=ink;ctx.fillRect(0,0,1088,1088)
      ctx.fillStyle='#c98b54';ctx.fillRect(7,7,1074,1074)
      ctx.fillStyle='#efba78';ctx.fillRect(8,8,1072,10)
      ctx.fillStyle=ink;ctx.fillRect(56,56,976,976)
      for(const y of [32,1056]){
        ctx.fillStyle=y===32?'#34353b':'#d8452f'
        for(const x of [36,1052]){
          ctx.beginPath();ctx.arc(x,y,13,0,Math.PI*2);ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=5;ctx.stroke()
        }
      }
      ctx.font='900 30px Nunito,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink
      ctx.fillText('C H E C K E R S',544,1055)
      let n=0
      const choices=human&&!table.over?legal.filter(m=>m.from===selected):[]
      for(let i=0;i<64;i++){
        const row=i>>3,col=i%8,code=game.board[i],x=64+120*col,y=64+120*row
        ctx.fillStyle=(row+col)%2?'#44756b':'#f8e7c2';ctx.fillRect(x,y,120,120)
        if(last&&(i===last.from||i===last.to)){
          ctx.fillStyle='#ffd36373';ctx.fillRect(x,y,120,120)
          ctx.beginPath();ctx.arc(x+60,y+60,i===last.from?28:55,0,Math.PI*2)
          ctx.lineWidth=7;ctx.strokeStyle='#ffe2a3';ctx.stroke()
        }
        if(selected===i){ctx.fillStyle=gold;ctx.fillRect(x,y,120,120)}
        if(code){
          const m=men[n++];m.visible=true;m.position.copy(local(i));m.userData.square=i;m.scale.setScalar(1)
          if(m.userData.code!==code){
            if(m.children.length)m.remove(m.children[0])
            m.add(checker(code).clone());m.userData.code=code
          }
          ctx.fillStyle='#20181366';ctx.beginPath();ctx.ellipse(x+61,y+67,51,50,0,0,Math.PI*2);ctx.fill()
          if(human&&!table.over&&selected<0&&legal.some(a=>a.from===i)){
            if(legal[0].capture!=null){
              ctx.strokeStyle=gold;ctx.lineWidth=8;ctx.strokeRect(x+5,y+5,110,110)
            }else{
              ctx.beginPath();ctx.roundRect(x+37,y+103,46,12,6);ctx.fillStyle=gold;ctx.fill()
              ctx.strokeStyle=ink;ctx.lineWidth=4;ctx.stroke()
            }
          }else if(choices.some(a=>a.capture===i)){
            ctx.strokeStyle='#ff9478';ctx.lineWidth=8;ctx.strokeRect(x+6,y+6,108,108)
          }
        }else if(choices.some(a=>a.to===i)){
          const jumping=choices[0].capture!=null
          ctx.beginPath();ctx.arc(x+60,y+60,jumping?31:20,0,Math.PI*2);ctx.fillStyle=gold;ctx.fill()
          ctx.strokeStyle=ink;ctx.lineWidth=6;ctx.stroke()
          if(jumping){
            const dx=Math.sign(col-selected%8),dy=Math.sign(row-(selected>>3))
            ctx.beginPath();ctx.moveTo(x+60-12*dx,y+60-12*dy)
            ctx.lineTo(x+60+12*dx,y+60+12*dy);ctx.lineTo(x+60-9*dx,y+60+12*dy)
            ctx.moveTo(x+60+12*dx,y+60+12*dy);ctx.lineTo(x+60+12*dx,y+60-9*dy)
            ctx.lineWidth=8;ctx.stroke()
          }
        }
      }
      for(;n<men.length;n++)men[n].visible=false
      table.map.needsUpdate=true
    }
    function resume(){
      motion=null;delay=.52;legal=rules.legal(game);selected=game.turn==='r'?game.forced:-1;paint()
    }
    function travel(m){
      const piece=i=>men.find(p=>p.visible&&p.userData.square===i)
      motion={m,t:0,man:piece(m.from),taken:m.capture!=null?piece(m.capture):null}
    }
    function tap(x,y){
      if(motion||game.turn!=='r'||table.over||x<64||y<64||x>=1024||y>=1024)return
      const i=Math.floor((x-64)/120)+8*Math.floor((y-64)/120)
      // A marked opponent and its landing square are the same jump.
      const move=legal.find(m=>m.from===selected&&(m.to===i||m.capture===i))
      if(move)return travel(move)
      if(game.forced>=0)return
      selected=selected!==i&&legal.some(m=>m.from===i)?i:-1;paint()
    }
    function frame(dt){
      if(!motion){
        if(game.turn==='b'&&(delay-=dt)<=0)travel(rules.choose(game))
        return
      }
      const {m,man}=motion,cpu=game.turn==='b',jump=m.capture!=null
      motion.t=Math.min(1,motion.t+dt/(cpu?.68:jump?.38:.24))
      const t=cpu?clamp((motion.t-.24)/.52,0,1):motion.t
      man.position.lerpVectors(local(m.from),local(m.to),t*t*(3-2*t))
      man.position.y+=(jump?6:1.6)*Math.sin(t*Math.PI)
      if(jump)motion.taken.scale.setScalar(1-THREE.MathUtils.smoothstep(t,.46,.94))
      if(motion.t===1){last=m;game=rules.apply(game,m);resume()}
    }
    return {tap,frame,resume,restart(){game=rules.initial();last=null;resume()},reply:()=>game.turn==='b'?motion:null}
  }
})()
