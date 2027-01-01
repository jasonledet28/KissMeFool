// The Underground. The test owns its own campaign and never spends the player's coins.
const venue=(()=>{
 const key='chapter.venue',title='The Underground',active=()=>MISSIONS.active?.id===key
 const fresh=()=>({step:0,flyers:0,sets:0,swept:0,acts:[0,0],design:-1,posters:0})
 let data=fresh(),back=null,speaking=false,playing=null,editor=null,last=''
 try{
  const saved=native?JSON.parse(window.savedVenue||'null'):MH.load('venue.v1',null)
  if(saved&&Number.isInteger(saved.step)&&saved.step>=0&&saved.step<=8&&saved.acts?.length===2)data={...data,...saved}
 }catch{}
 function persist(){
  if(back)return
  if(native)window.webkit.messageHandlers.studio.postMessage({venue:JSON.stringify(data)})
  else MH.save('venue.v1',data)
 }
 const inside=()=>INTERIOR.on&&INTERIOR.roomKey==='venue'
 const permitted=()=>!preview&&(back||beat===3&&freePlay())&&!busy()
 const availableHere=()=>permitted()&&(active()||!MISSIONS.active)&&!P2.running&&!P2.deliveryOn()&&!WARDROBE.ride&&!WARDROBE.sheet&&!BLOOM.active()&&!LEND.active()
 const count=n=>Number(!!(n&1))+Number(!!(n&2))+Number(!!(n&4))
 const rooms=[local(-2,1),local(2,.1),local(-1,-2.45)],stagePt=local(0,-2.55)
 const acts=[{name:'Pip',ch:39,home:4,item:6,thing:'sticks'},{name:'DJ Brie',ch:42,home:1,item:5,thing:'record'}]
 const colors=[gold,'#ff907a','#8bd5c4']

 function print(g,design){
  const bg=design<0?cream:colors[design],color=design===1?ink:red
  g.lineJoin=g.lineCap='round'
  function stamp(d,c,w=4){const p=new Path2D(d);g.fillStyle=c;g.fill(p);g.lineWidth=w;g.strokeStyle=ink;g.stroke(p)}
  stamp('M6 5L233 8L235 296L9 293Z',bg)
  function word(t,y,size,c=ink){g.fillStyle=c;g.font='1000 '+size+'px Nunito,sans-serif';g.textAlign='center';g.fillText(t,120,y,208)}
  word(design<0?'ON THE CORNER':'OPENING NIGHT',42,23)
  stamp('M20 54L221 51L219 120L21 124Z',ink)
  word('R.A.T.',109,63,bg)
  g.save();g.translate(120,177);g.rotate(-.13)
  if(design===1)stamp('M0 45C-110 -12 -34 -68 0 -20C46 -79 97 -6 0 45Z',cream,6)
  else if(design===2)stamp('M0 -45L15 -13L56 -9L23 12L31 46L0 27L-35 43L-23 10L-54 -16L-14 -14Z',gold,6)
  else stamp('M-48 32L-60 -29L-23 0L0 -42L23 0L59 -29L46 33Z',design<0?gold:red,6)
  g.restore()
  word(design<0?'LIVE • FREE':'THE UNDERGROUND',253,26,color)
  word(design<0?'7TH & 1ST  /  8TH & 2ND':'PIP  +  DJ BRIE',279,18)
 }
 function designPoster(){
  brake()
  const box=editor=document.createElement('dialog')
  box.id='posterPicker'
  box.style.cssText='background:#fff9e9;color:#251e19;border:3px solid;border-radius:20px;padding:16px;max-width:calc(100vw - 120px);max-height:calc(100dvh - 120px);text-align:center;font:900 20px Nunito,sans-serif'
  box.innerHTML='<div>Pick an opening poster</div><div style="display:flex;gap:12px;margin:12px 0"></div><button style="background:transparent;font:inherit;border:none;cursor:pointer">Cancel</button>'
  colors.forEach((color,i)=>{
   const b=document.createElement('button'),c=document.createElement('canvas')
   b.style.cssText='border:none;background:none;padding:0;cursor:pointer';b.title=['Crown','Heart','Star'][i]
   c.width=480;c.height=600;c.style.width='min(21vw, 160px, calc(65dvh - 90px))'
   const g=c.getContext('2d');g.scale(2,2);print(g,i);b.append(c);box.children[1].append(b)
   b.onclick=()=>{box.close();data.design=i;refresh();MH.toast('3 opening posters in your Pocket')}
  })
  box.lastChild.onclick=()=>box.close()
  box.onclose=()=>{box.remove();if(editor===box)editor=null}
  for(const e of ['pointerdown','pointerup','click','keydown'])box.addEventListener(e,ev=>ev.stopPropagation())
  document.body.append(box);box.showModal()
 }
 // Counts are projected from the same placement bits that survive a save or test.
 const campaigns=[
  {id:'venueFlyer',name:'R.A.T. flyers',step:1,bits:'flyers'},
  {id:'venuePoster',name:'Opening posters',step:6,bits:'posters'}
 ]
 for(const c of campaigns)MH.addItem({id:c.id,name:c.name,desc:'Post on a lamppost, a building side and the green construction wall.',draw(g){
  g.save();g.translate(32,32);g.rotate(-.09);g.scale(.19,.19);g.translate(-120,-150)
  print(g,c.step===1?-1:data.design);g.restore()
 }})
 function syncPaper(){
  for(const c of campaigns){
   const n=data.step===c.step&&(c.step===1||data.design>=0)?3-count(data[c.bits]):0
   const diff=n-inv[c.id]
   if(diff>0)MH.give(c.id,diff)
   for(let j=0;j>diff;j--)MH.take(c.id)
  }
 }
 syncPaper()
 // Select actual street fixtures, avoiding existing hiring and job notices.
 const mounts=[]
 const free=(x,z)=>!isRoad(x,z)&&!blocked(x,z,.29)
 function mount(kind,x,z,nx,nz,w,bottom){
  const pt=[x,z],yaw=Math.atan2(nx,nz)
  const m=card(pt,w,w*1.25,240,300,(g,path)=>{
   path('M8 9L232 6L234 291L7 294Z','#fff9dd99',0)
   g.strokeStyle=cream;g.setLineDash([19,13]);path('M9 9H231V291H9Z',null,7)
   g.setLineDash([]);g.strokeStyle=green
   path('M120 93V207M63 150H177',null,24)
  },{y:bottom,billboard:false,px:620})
  const sheet=card(pt,w,w*1.25,240,300,()=>{},{y:bottom,billboard:false,px:620})
  for(const mesh of [m,sheet]){
   mesh.rotation.y=yaw
   mesh.material.side=THREE.FrontSide
   if(kind==='Lamppost'){
    // Bend the sheet around the shaft, keeping both edges pinned as the view turns.
    const geo=new THREE.PlaneGeometry(w,w*1.25,20,1).translate(0,w*.625,0)
    const p=geo.attributes.position
    for(let j=0;j<p.count;j++)p.setZ(j,.119-.112*(2*p.getX(j)/w)**2)
    mesh.geometry.dispose();mesh.geometry=geo
   }
  }
  mounts.push({pt,m,sheet,kind,yaw,nx,nz,design:null,off:w*1.25+.1})
 }
 function lamp(ax,az){
  const choices=[]
  for(const [x,z] of flyerPoles()){
   if(mounts.some(b=>Math.hypot(b.pt[0]-x,b.pt[1]-z)<4))continue
   if(JOBS_ART.posters.some(m=>m.position.x===x&&m.position.z===z)||P2.posters.some(o=>o.lx===x&&o.lz===z))continue
   for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    if(![.6,1.2,1.8].every(d=>free(x+nx*d,z+nz*d)))continue
    choices.push({x,z,nx,nz,d:Math.hypot(x-ax,z-az)})
   }
  }
  const p=choices.sort((a,b)=>a.d-b.d)[0]
  if(!p)return sideWall(ax,az)
  mount('Lamppost',p.x,p.z,p.nx,p.nz,.54,surfaceY(p.x,p.z)+.86)
 }
 function sideWall(ax,az){
  const choices=[]
  for(const l of lots){
   if(!l.nx||!l.apt||l.fc?.shop)continue
   for(const sign of [-1,1]){
    const z=l.z+sign*l.d/2
    if(!SZ.some(s=>Math.abs(z+sign*(RD_HALF_S+SWALK_W)-s)<.1))continue
    if(artistFacades.some(f=>f.lot===l&&f.sign===sign))continue
    for(const dx of [0,-2,2,-4,4]){
     const x=l.x+dx
     if(Math.abs(dx)+.65>l.w/2||!free(x,z+sign*1.65))continue
     if(mounts.some(b=>Math.hypot(b.pt[0]-x,b.pt[1]-z)<12))continue
     if(GRAFFITI_TOWN.paintings.some(([axis,,c,a,w])=>!axis&&Math.abs(c-z)<.15&&Math.abs(a-x)<w/2+.6))continue
     if(GRAFFITI_TOWN.quads.some(([,axis,,c,a,,w])=>!axis&&Math.abs(c-z)<.15&&Math.abs(a-x)<w/2+.6))continue
     choices.push({x,z,sign,d:Math.hypot(x-ax,z-az)})
    }
   }
  }
  const p=choices.sort((a,b)=>a.d-b.d)[0]
  if(!p)return fence(830)
  mount('Building side',p.x,p.z+p.sign*.045,0,p.sign,.86,H(p.x,p.z)+.69)
 }
 function fence(u){
  const G=GAPS.find(g=>g.kind==='build')
  if(!G)return false
  // The fence is one 2048px texture. These two clear bays avoid notices and murals.
  const mid=(G.z0+G.z1)/2,x=G.front-G.nx*.25
  const z=mid-G.nx*(u/2048-.5)*(G.z1-G.z0-.6)
  mount('Green construction wall',x+G.nx*.024,z,G.nx,0,.8,H(x,mid)+.62)
  return true
 }
 for(const i of [0,1]){
  lamp(AVE[i],SZ[i+1])
  sideWall(AVE[i+1],SZ[i+2])
  if(!fence(i?1460:830))sideWall(AVE[0],SZ[4-i])
 }
 // Find a clear patch on the corner apron and keep the audience on the two sidewalks.
 function corner(a,s){
  const name=AVE_NAMES[a]+' & '+STREETS[s]+' St'
  const options=[]
  for(const dx of (a?[1,-1]:[1]))for(const dz of [-1,1]){
   for(const u of [1.23,1.52,.93])for(const v of [1.06,1.39,.83]){
    const x=AVE[a]+dx*(RD_HALF_A+u),z=SZ[s]+dz*(RD_HALF_S+v)
    if(!free(x,z))continue
    const at=(r,b)=>[x+dx*r,z+dz*b]
    const crowd=[]
    for(const pos of [[.5,-.78],[.65,.84],[1.48,-.72],[1.55,.82],[.22,1.74],[2.4,.8],[2.55,-.66]]){
     const q=at(...pos)
     if(free(...q)&&crowd.every(p=>Math.hypot(q[0]-p[0],q[1]-p[1])>.65))crowd.push(q)
    }
    const hat=at(.42,.32)
    const score=Math.min(4,crowd.length)+Number(free(...at(2.55,0)))*4+Number(free(...hat))
    options.push({pt:[x,z],name,hat,crowd:crowd.slice(0,4),yaw:dx*Math.PI/2,score})
   }
  }
  return options.sort((a,b)=>b.score-a.score)[0]
 }
 const shows=[corner(0,2),corner(1,3)]
 // Stand the painted board beside the stoop, clear of the walking line.
 const signboard=card([sx+2.25,sz+1.54],1.36,1.38,280,280,(g,path,label)=>{
  path('M38 275L50 48H75L68 275ZM216 275L207 47H233L244 275Z',ink)
  path('M9 9L272 6L268 219L12 224Z',gold,7)
  label('THE',140,53,31);label('UNDERGROUND',140,103,34)
  path('M27 126L253 124V202H29Z',ink);label('ENTER',140,184,51,cream)
 })
 const piles2=rooms.map(pt=>card(pt,1.15,.76,240,155,(g,path,label)=>{
   path('M75 42L59 12L99 8L94 39C187 96 157 150 79 146C-8 152 -1 85 75 42Z','#486363',6)
   path('M62 44L108 39M69 62Q44 70 39 102',null,6)
   path('M93 89L186 60L226 88L218 140L118 147Z','#bc8150',6)
   path('M94 89L132 105L224 87M132 105L130 145',null,4)
   path('M118 66L131 14L190 29L174 83Z',cream);label('LIVE',154,57,18)
  },{parent:INTERIOR.scene,y:INTERIOR.O.y}))
 const lost=acts.map((a,i)=>card(sites[a.item].pt,.73,.73,120,120,(g,path)=>{
   if(!i)path('M10 99L94 18Q95 3 109 11Q117 25 101 26L19 110ZM16 23Q4 6 24 9L112 98L101 109Z',gold,5)
   else for(const [r,c] of [[51,ink],[40,green],[34,ink],[20,red],[5,cream]])path('M'+(60-r)+' 60a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0',c,2)
 },{lift:.25,bob:true}))
 // Low instruments deliberately leave the mouse faces and their headwear clear.
 const gear=[-1,1].map(side=>card(local(1.38*side,-2.29),.81,.39,240,115,(g,path,label)=>{
  if(side<0){
   path('M32 39L17 106M32 39L53 108M207 36L197 109M207 36L221 107',null,6)
   path('M6 28Q33 8 66 24Q63 39 6 28ZM172 26Q202 6 232 24Q225 38 172 26Z',gold,5)
   path('M34 52h166l-4 42H40Z',red,7)
   path('M71 61A49 49 0 1 0 169 61A49 49 0 1 0 71 61Z',cream,7)
   label('PIP',120,74,32)
  }else{
   path('M28 48V108M210 45V108',null,9)
   path('M8 46L29 10H211L232 49V88H8Z',green,7)
   path('M8 47H232',null,5)
   for(const x of [64,176]){g.fillStyle=ink;g.beginPath();g.ellipse(x,29,34,11,0,0,TAU);g.fill();g.fillStyle=gold;g.fillRect(x-6,26,12,6)}
   label('DJ BRIE',120,78,28,cream)
  }
 },{parent:INTERIOR.scene,y:INTERIOR.O.y,billboard:false}))
 const tips=card(dest,.54,.33,180,110,(g,path,label)=>{
  path('M11 61L40 12L138 13L168 60L154 99L20 99Z',green,7)
  path('M12 61L168 60L154 99L20 99Z',cream,5)
  path('M53 39Q45 9 78 7L100 46Z',gold,4)
  label('TIPS',90,91,30)
 })
 const star=shoeWearer('R.A.T.')
 const people=[39,42,50,0,7,31,3,58,33,35,38].map(ch=>{const m=charSprite(ch);m.visible=false;scene.add(m);return {ch,m}})
 const owner=people[2]
 function place(m,pt,h=0){
  const parent=inside()?INTERIOR.scene:scene
  if(m.parent!==parent)parent.add(m)
  m.position.set(pt[0],(inside()?INTERIOR.O.y:surfaceY(...pt))+h,pt[1]);m.visible=true
 }
 function citizen(n,pt,dt,face,chat=false,hop=0){
  const p=people[n];place(p.m,pt,hop)
  rigUpdate(p,dt,chat,face[0]-pt[0],face[1]-pt[1],false)
 }
 ROOM_DEFS.venue={w:8,d:8,h:3.65,door:{side:'+z',c:0,hw:.94},spawn:[0,2.65,0],
  build(R,{tex,plane}){
   const h=R.h
   plane(8,8,tex(8,8,o=>{roomArt.wood(o,'#b27a57',true)
    o.box(1,5.72,7,7.89,green,4);o.box(1.11,5.81,6.89,7.8,'#a64a44',3)
    for(let j=0;j<25;j++)o.ink([[1.17+j*.23,5.71],[1.19+j*.23,5.62]],2)
   }),[0,0,0],0,-Math.PI/2)
   plane(8,8,tex(8,8,o=>o.box(0,0,8,8,'#423039',0)),[0,h,0],0,Math.PI/2)
   for(let i=0;i<4;i++){
    const t=tex(8,h,({g,W,H,X,Y,box,ink:line,disc})=>{
     box(0,0,8,h,i===0?'#354957':'#88483c',0)
     for(let j=0;j<14;j++){
      const v=j*.28;g.strokeStyle='#24181933';g.lineWidth=2;g.beginPath();g.moveTo(0,Y(v));g.lineTo(W,Y(v))
      for(let a=j%2*.37;a<8;a+=.74){g.moveTo(X(a),Y(v));g.lineTo(X(a),Y(v+.28))}g.stroke()
     }
     box(0,0,8,.19,'#33252b',4)
     function text(s,y,size,c){g.font='1000 '+size+'px Nunito,sans-serif';g.textAlign='center';g.fillStyle=c;g.fillText(s,X(4),Y(y),X(4.7))}
     if(i===0){
      box(1.55,1.87,6.45,2.89,'#211d23',5);text('THE UNDERGROUND',2.22,Math.floor(H*.15),gold)
      for(const a of [.25,6.61]){
       box(a,0,a+1.13,1.89,'#252128',5)
       for(const [v,r] of [[.57,.45],[1.41,.29]]){disc(a+.565,v,r,'#736467',4);disc(a+.565,v,r*.64,'#302831',4);disc(a+.565,v,r*.28,gold,3)}
      }
     }else if(i===2){
      box(3.05,0,4.95,2.55,green,5);box(3.22,.92,4.78,2.39,'#bcd7ce',4);disc(4.7,.78,.08,gold,3);text('EXIT',2.78,Math.floor(H*.085),cream)
     }else for(let j=1;j<8;j+=2){box(j-.68,.9,j+.68,2.6,ink,4);box(j-.6,.98,j+.6,2.52,colors[j%3],2);disc(j,1.76,.47,ink,3);disc(j,1.76,.15,cream,3)}
     const pts=Array.from({length:17},(_,j)=>[j*.5,3.56-.37*Math.abs(Math.sin(j*Math.PI/8))])
     line(pts,4);for(const [u,v] of pts)disc(u,v-.074,.079,gold,2)
    })
    const mesh=plane(8,h,t,[[0,h/2,-4],[-4,h/2,0],[0,h/2,4],[4,h/2,0]][i],i*Math.PI/2)
    if(i===2)R.doorMesh=mesh
   }
   R.resetService=()=>{if(playing)quiet()}
  }}
 function say(id,done){
  speaking=true;brake();missionHud(null);last=''
  const finish=ok=>{if(!speaking)return;speaking=false;if(ok){done();refresh()}}
  INTRO.ui.play(id,()=>finish(true),{},null,()=>finish(false))
 }
 function refresh(){syncPaper();last='';persist();tasksRender()}
 function quiet(){playing=null;gameSound.stopShow();last='';if(back)tasksRender()}
 function gig(){
  playing={time:0,room:inside()};gameSound.show(inside(),data.sets);brake()
 }
 function perform(){
  if(!playing)return
  if(playing.room!==inside()||!inside()&&(!near(shows[data.sets].pt,8)||INTERIOR.on)){quiet();return}
  playing.time=gameSound.showTime()
  if(playing.time<(playing.room?16:7))return
  quiet()
  if(inside()){
   if(data.step===8)return
   data.step=8;refresh()
   const msg='House full! The Underground is open.'
   if(back)MH.toast(msg);else missionDone(key,msg)
  }else{
   data.sets++
   MH.toast('+$30 in tips  ·  Building fund $'+data.sets*30)
   if(data.sets===2)data.step=3
   refresh()
  }
 }
 const exitPt=local(0,3.82)
 function enterClub(){
  brake();enterRoom('venue',{x:dest[0],z:dest[1],yaw:Math.PI/2,pitch:.25,door:clubDoor})
  clubDoor.entering=INTERIOR.busy
 }
 function goals(){
  const s=data.step
  const spot=(pt,obj,off,text,go)=>({pt,obj,off,text,go})
  const only=(...args)=>[spot(...args)]
  const exit=()=>only(exitPt,null,0,'Walk out through the EXIT doors')
  if(INTERIOR.on&&!inside())return []
  if(inside()){
   if(s===4)return rooms.flatMap((pt,i)=>data.swept&1<<i?[]:[spot(pt,piles2[i],.82,'Bag the mess  ·  '+count(data.swept)+'/3',()=>{
    data.swept|=1<<i
    if(data.swept===7){data.step=5;MH.toast('All clean! Find Pip and DJ Brie.')}
   })])
   if(s>=7)return only(stagePt,star.body,1.55,s===8?'Encore with R.A.T.':'Tap R.A.T. to open the show',gig)
   return exit()
  }
  if(!s)return only(dest,star.body,1.55,'Meet R.A.T. at the saved building',()=>say('venuePlan',()=>{data.step=1;MH.toast('R.A.T. gave you 3 flyers · Check your Pocket')}))
  if(s===1||s===6&&data.design>=0){
   const mode=s===1?'flyers':'posters'
   return mounts.flatMap(({pt,m,off,kind},i)=>{
    const bit=1<<(i%3)
    if((i<3)!==(s===1)||data[mode]&bit)return []
    return [spot(pt,m,off,(s===1?'Street flyers':'Opening posters')+'  '+count(data[mode])+'/3  ·  '+kind,()=>{
     if(data[mode]&bit)return
     data[mode]|=bit;gameSound.hit('flyer')
     if(data[mode]===7)data.step++
     else MH.toast((3-count(data[mode]))+' left in your Pocket')
    })]
   })
  }
  if(s===2){const site=shows[data.sets]
   return only(site.pt,star.body,1.55,'Play at '+site.name+'  ·  $'+30*data.sets+'/$60',gig)}
  if(s===3)return only(dest,owner.m,1.05,'Make the owner an offer  ·  $60',()=>say('venueBuy',()=>data.step=4))
  if(s===5)return acts.flatMap((a,i)=>{
   const k=data.acts[i],item=k===1
   if(k===3)return []
   const place=sites[item?a.item:a.home]
   return [spot(place.pt,item?lost[i]:people[i].m,item?1.14:1.05,(item?'Find the '+a.thing:k?'Return to '+a.name:'Meet '+a.name)+'  ·  '+place.tag,()=>{
    if(item){data.acts[i]++;MH.toast('Found the '+a.thing+'!')}
    else say('venueAct'+i+k,()=>{
     data.acts[i]++
     if(data.acts.every(v=>v===3))data.step=6
    })
   })]
  })
  if(s===6)return only(dest,star.body,1.55,'Pick a poster with R.A.T.',designPoster)
  return only(dest,signboard,1.48,s===4?'Enter and clean up the club':s===7?'Opening night! Go inside':'Visit The Underground',enterClub)
 }
 const nearest=()=>goals().sort((a,b)=>dist(a.pt)-dist(b.pt))[0]
 function wrongSide(goal){
  const mount=mounts.find(b=>b.m===goal?.obj)
  return mount&&(P.x-mount.pt[0])*mount.nx+(P.z-mount.pt[1])*mount.nz<.05?mount:null
 }
 function callout(){
  if(!availableHere()||playing||editor||speaking||INTERIOR.busy||!P.grounded||talk!==null||INTRO.ui.box.style.display==='block')return null
  if(!active()&&data.step>0&&data.step<8){
   if(star.body.visible&&near(dest,3.25))return {key:'venue',obj:star.body,off:1.55,onSelect:()=>missionStart(key)}
   return null
  }
  const goal=nearest()
  if(wrongSide(goal))return null
  if(!goal?.obj?.visible||!near(goal.pt,3.25))return null
  return {key:'venue',obj:goal.obj,off:goal.off,onSelect(){
   if(playing||speaking||editor||wrongSide(goal)||!goal.obj.visible||!near(goal.pt,3.25))return
   if(!active()&&data.step!==8)missionStart(key)
   if(active()||data.step===8){goal.go();refresh()}
  }}
 }
 // Crossing the threshold visits the room. Only the chapter sign can
 // advance a mission, even if R.A.T. or a worker is standing by the door.
 function walkIntoClub(dt){
  if(!INTERIOR.busy||INTERIOR.on)clubDoor.entering=false
  if(INTERIOR.cool===clubDoor&&!INTERIOR.busy&&(!inp.F&&!inp.B||!near(dest,3)))INTERIOR.cool=null
  const across=Math.abs(P.z-sz)
  const ready=INTERIOR.cool!==clubDoor&&P.x>sx+1.5&&P.x<sx+3.24&&across<.76&&
    !playing&&!speaking&&!editor&&!mapBox.classList.contains('big')&&
    tasksPanel.style.display!=='block'&&!document.querySelector('dialog[open]')&&
    globalThis.canExploreDoor?.()
  const open=streetDoor(clubDoor,ready,dt)
  if(open&&forwardStride>0&&Math.sin(P.yaw)>.65&&across<.53&&stepAt(P.x,P.z)!=null){
   const cue=signboard.visible&&callout()
   if(cue?.obj===signboard)cue.onSelect()
   else enterClub()
  }
 }
 const previous=P2.drawMap
 P2.drawMap=()=>{
  previous()
  if(active()&&!INTERIOR.on)for(const g of goals())drawMapMark({x:g.pt[0],z:g.pt[1],icon:'objective',label:g.text})
 }
 function resetVisuals(){
  for(const {m,sheet} of mounts)m.visible=sheet.visible=false
  for(const m of [...lost,...piles2,...gear,tips,star.body,signboard])m.visible=false
  for(const p of people)p.m.visible=false
 }
 let paint=-1,visible=false
 MH.onStep(dt=>{
  walkIntoClub(dt)
  if(visible){resetVisuals();visible=false}
  if(playing&&INTERIOR.on&&!inside())quiet()
  if(active()&&INTERIOR.on&&!inside()){
   MISSIONS.target=null
   if(last!=='Outside'){missionHud(title,'Go outside to continue');last='Outside'}
  }
  if(!permitted()||INTERIOR.on&&!inside())return
  if(!active()&&!availableHere())return
  visible=true
  perform()
  const s=data.step,inRoom=inside(),player=[P.x,P.z]
  if(active()&&!speaking&&!editor){
   const goal=nearest()
   const close=goal?.obj&&near(goal.pt,3.25),mount=close&&!playing&&wrongSide(goal)
   MISSIONS.target=mount?[mount.pt[0]+2.25*mount.nx,mount.pt[1]+2.25*mount.nz]
    :close||playing?player:goal?.pt||null
   const line=playing?(inRoom?'Opening night  •  Live':'Playing for tips  •  $'+30*data.sets+'/$60'):mount?'Walk around to the front':goal?.text||'Go outside'
   if(last!==line){missionHud(title,line);last=line}
  }
  let pt=null
  if(!active()&&s>0&&s<8){
   if(!inRoom)pt=dest
  }else if(inRoom){
   if(s===4)rooms.forEach((p,i)=>{
    if(data.swept&1<<i)return
    piles2[i].visible=true
    citizen(i+8,[p[0]+.68,p[1]-.09],dt,player)
   })
   if(s>=7)pt=stagePt
  }else{
   if(s===0||s===6&&data.design<0)pt=dest
   if(s===2)pt=shows[data.sets].pt
   if(s===3)citizen(2,dest,dt,player,speaking)
   if(s===4||s>=7)signboard.visible=true
   if(s===5)acts.forEach((a,i)=>{
    if(data.acts[i]===1)lost[i].visible=true
    else if(data.acts[i]!==3&&near(sites[a.home].pt,36))citizen(i,sites[a.home].pt,dt,player,speaking&&near(sites[a.home].pt,3.3))
   })
   mounts.forEach((b,i)=>{
    if(i<3?s<1||s>3:s<6||data.design<0)return
    if(!near(b.pt,65))return
    if(!((i<3?data.flyers:data.posters)&1<<(i%3))){b.m.visible=s===(i<3?1:6);return}
    const d=i<3?-1:data.design,m=b.sheet
    if(d!==b.design){
     const c=m.userData.canvas,g=c.getContext('2d')
     g.setTransform(c.width/240,0,0,c.height/300,0,0);print(g,d)
     m.material.map.needsUpdate=true;b.design=d
    }
    m.visible=true
   })
  }
  if(!pt||!near(pt,40))return
  const [x,z]=pt,body=star.body,phase=(playing?.time??clock)*10
  if(inRoom)for(const m of gear)m.visible=true
  else if(s===2)place(tips,shows[data.sets].hat)
  place(body,pt)
  body.rotation.y=Math.atan2(cam.position.x-x,cam.position.z-z)
  Object.assign(star.shade,{x,z})
  if(clock-paint>.065){
   paint=clock;star.beginInk(body.position.distanceTo(cam.position))
   neighbourInk(star.ctx,'king',{time:clock,back:false,jump:0,step:playing ? .8*Math.sin(phase) : 0,talk:speaking||!!playing,weight:0,load:0,mic:s===2||inRoom})
   globalThis.followCast3?.(body,'king',speaking||playing?'Talk':'Idle',clock,inRoom?0:Math.atan2(P.x-x,P.z-z),{mic:s===2||inRoom})
   star.texture.needsUpdate=true
  }
  if(inRoom||playing){
   const bounce=i=>playing?Math.max(0,Math.sin(phase+i))*.105:0
   if(inRoom)for(let i=0;i<2;i++)citizen(i,[x+(i?1.38:-1.38),z+.1],dt,[x,z+4],false,bounce(i))
   for(let i=0;i<(inRoom?8:shows[data.sets].crowd.length);i++){
    const side=i%2?1:-1,rank=i>>1
    const q=inRoom?[x+side*[2.48,1.65,2.56,1.31][rank],z+1.63+rank*.83]:shows[data.sets].crowd[i]
    if(near(q,.54))continue
    citizen(inRoom?[3,4,7,8,5,6,9,10][i]:i+3,q,dt,pt,false,bounce(i+2))
   }
  }
 })
 function skip(){
  if(INTERIOR.busy||editor||speaking||playing)return
  const g=nearest()
  if(!g?.obj){if(INTERIOR.on)leaveRoom();return}
  brake()
  if(inside()){jumpTo([g.pt[0],Math.min(g.pt[1]+(g.pt===stagePt?2.94:1.89),2.98+INTERIOR.O.z)],0);P.y=INTERIOR.O.y+BALL_R}
  else if(mounts.some(b=>b.m===g.obj))facePoint(g.pt,1.8,mounts.find(b=>b.m===g.obj).yaw)
  else if(data.step===2)facePoint(g.pt,2.55,shows[data.sets].yaw)
  else facePoint(g.pt,2.15,g.pt===dest?Math.PI/2:g.pt===sites[5].pt?-Math.PI/2:0)
 }
 function test(concert,checkpoint){
  if(!outdoors()||P2.running||MISSIONS.active||P2.deliveryOn()||P2.stage==='test'||BLOOM.active()||LEND.active()||talk!==null||WARDROBE.ride||WARDROBE.sheet){
   MH.toast('Return to the shoes outside first.');return
  }
  back={data,pt:[P.x,P.z],yaw:P.yaw,pitch:lookPitch,look:lookYaw,intro:INTRO.stage!=='done',state:MISSIONS.byId[key].state}
  if(back.intro)INTRO.pauseForTest()
  data=fresh()
  const step=concert?7:checkpoint==='post'?6:Number(checkpoint||0)
  data.step=step
  if(step>=2)data.flyers=7
  if(step>=3)data.sets=2
  if(step>=5)data.swept=7
  if(step>=6)data.acts=[3,3]
  if(checkpoint==='post'||step===7)data.design=0
  if(step===7)data.posters=7
  syncPaper();missionStart(key);skip()
 }
 function stop(){
  quiet();resetVisuals();MISSIONS.target=null;editor?.close()
  if(speaking){INTRO.ui.hush();speaking=false}
  const saved=back
  if(saved){data=saved.data;back=null;MISSIONS.byId[key].state=saved.state}
  syncPaper()
  function restore(){
   if(INTERIOR.busy){requestAnimationFrame(restore);return}
   if(saved?INTERIOR.on:inside()&&data.step!==8){leaveRoom();requestAnimationFrame(restore);return}
   if(saved){jumpTo(saved.pt,saved.yaw);lookPitch=saved.pitch;lookYaw=saved.look;if(saved.intro)INTRO.onBegin()}
  }
  restore()
 }
 missionRegister({id:key,title,start(){last=''},stop,watchSteps(add){
  const steps=['Meet R.A.T.','Post three flyers','Earn $60 in tips','Buy the club','Clean the club','Recruit Pip and DJ Brie','Put up posters','Open the show']
  if(data.step>=steps.length)return
  const done=steps.slice(0,data.step)
  if(data.step===6&&data.design>=0)done.push('Pick a poster')
  const next=mHud.querySelector('.t')?.textContent||steps[data.step]
  const short=['Meet R.A.T.','Post flyers','Earn tips','Buy the club','Clean up','Find the acts',data.design<0?'Pick a poster':'Post signs','Open show']
  add(title,next,done,short[data.step])
 }})
 function tasks(panel,add){
  add('h3','Chapter 2 · The Underground')
  const row=add('div','',panel,'row bloomTest');row.style.flexWrap='wrap'
  const button=(name,fn,disabled=false)=>{
   const b=add('button',name,row,name==='Stop'?'go stopTask':'go');b.disabled=disabled;b.onclick=()=>{panel.style.display='none';fn()}
  }
  add('span',active()?data.step===8?'Show complete':nearest()?.text||title:beat!==3?'After Chapter 1':data.step===8?'Club open':'R.A.T.',row)
  if(active()){
   if(back)button('Next stop',skip,!!playing||speaking||INTERIOR.busy)
   button(back?'End test':'Stop',missionStop)
   return true
  }
  if(beat===3&&data.step!==8&&availableHere()&&outdoors())button(data.step?'Resume':'Start',()=>missionStart(key))
  button('Test Chapter 2',()=>test(false),!!MISSIONS.active)
  button('Test concert',()=>test(true),!!MISSIONS.active)
  return false
 }
 return {test,active,callout,tasks,get testing(){return !!back},get locked(){return speaking||!!editor},reset(){
  if(active())missionStop()
  quiet();data=fresh();syncPaper();persist()
 }}
})()
