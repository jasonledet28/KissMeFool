# Missions (owner's list, 20 Dec): Physical Activity, Sports and Subway, on the missions frame (fix_missions).
#  phys.track     Track Mile: a painted running track (an oval) on the park lawn at its north end; 4 laps = the mile; timer, best time saved.
#  phys.marathon  Marathon Training: three training runs of growing length, checkpoint to checkpoint round the blocks; a training log
#                 (runs done, distance run) is kept.
#  phys.rope      Jump Rope Goal: in the existing jump rope game, 10, 25 and 50 jumps in a row each earn a medal (bronze, silver, gold).
#  phys.skatepark Skatepark: ramps in the skate plot south of 3rd St (a quarter pipe, a kicker and a fun box, flat colour with ink edges);
#                 the shoes ride up them and get air off the kicker's lip and the quarter pipe's top; land 5 airs.
#  sports.soccer  Soccer: in the school's back yard, two goals and a ball you kick by walking into it; two neighbourhood kids (his
#                 striped kid and cap boy, from his traced character drawings) chase the ball; first to 3 wins.
#  subway.explore Explore the Subway: walk into (or tap) his subway entrance on Carroll St to go down to a platform (its own interior
#                 scene): tiles, a track, pillars, a station sign and a train that comes and goes; find 3 lost things, then come back up.
#  Everything drawn here (track, ramps, goals, ball, net, the platform room, train, medals, lost things) is DERIVED placeholder art.
#  Inserted at /*MISSION_SLOT*/ (the marker is kept); no other text in the page is changed. surfaceY is wrapped at runtime (ramps).
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
MARK="/*MISSION_SLOT*/"
assert s.count(MARK)==1
js=r'''
// ==== MISSIONS: Physical Activity, Sports, Subway (fix_m_phys). Drawn pieces are PLACEHOLDER art made here ====
(function(){
  const INKC='#1a1a1a';
  // move the shoes to a place (debug-style missions start where they happen)
  const tp=(x,z,yaw)=>{if(INTERIOR.on)return;if(talk!==null)closeTalk();P.x=x;P.z=z;P.y=surfaceY(x,z)+BALL_R;P.vy=0;P.grounded=true;P.yaw=yaw;lookYaw=0;lookPitch=0.25};
  const fmt=t=>{const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1)};
  const wrapA=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
  // flat-colour solids with ink edges (same style as the 3D stoops and furniture): faces [[p,p,p,(p)],colour] and ink segments [a,b]
  function inkSolid(faces,segs,lw){
    const pos=[],col=[];
    for(const [pts,c] of faces){const cc=new THREE.Color(c);const tri=pts.length===4?[0,1,2,0,2,3]:[0,1,2];for(const i of tri){pos.push(...pts[i]);col.push(cc.r,cc.g,cc.b)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    const grp=new THREE.Group();const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}));
    m.userData.seeFlat=true;grp.add(m);
    if(typeof inkRibbonGeo==='function'&&segs.length){const l=new THREE.Mesh(inkRibbonGeo(segs.map(([a,b])=>[a,b,lw||0.03])),inkRibbonMat());l.userData.seeFlat=true;l.frustumCulled=false;grp.add(l)}
    return grp;
  }
  // a prism: a closed profile [[u,y],...] (u along `dir`, y up) pushed across a width; on the ground at (ox,oz), height y0
  function prism(ox,oz,y0,dir,w,prof,cTop,cSide,lw){
    const dx=Math.cos(dir),dz=Math.sin(dir),px=-dz,pz=dx;
    const W=(u,v,y)=>[ox+dx*u+px*v,y0+y,oz+dz*u+pz*v];
    const faces=[],segs=[],n=prof.length,hw=w/2;
    for(const v of [-hw,hw]){const L=prof[n-1];for(let i=0;i<n-2;i++)faces.push([[W(L[0],v,L[1]),W(prof[i][0],v,prof[i][1]),W(prof[i+1][0],v,prof[i+1][1])],cSide]);
      for(let i=0;i<n;i++){const a=prof[i],b=prof[(i+1)%n];segs.push([W(a[0],v,a[1]),W(b[0],v,b[1])])}}
    for(let i=0;i<n;i++){const a=prof[i],b=prof[(i+1)%n];if(a[1]<0.001&&b[1]<0.001)continue;   // the bottom stays open
      const top=Math.abs(b[0]-a[0])>0.01&&b[0]>a[0];
      faces.push([[W(a[0],-hw,a[1]),W(b[0],-hw,b[1]),W(b[0],hw,b[1]),W(a[0],hw,a[1])],top?cTop:cSide]);
      if(a.sharp!==false)segs.push([W(a[0],-hw,a[1]),W(a[0],hw,a[1])])}
    return inkSolid(faces,segs,lw);
  }
  // canvas-drawn inventory icons (64 x 64)
  const medal=(fill,txt)=>x=>{x.fillStyle='#c25b4a';x.beginPath();x.moveTo(20,4);x.lineTo(32,28);x.lineTo(44,4);x.closePath();x.fill();x.strokeStyle=INKC;x.lineWidth=3;x.stroke();
    x.fillStyle=fill;x.beginPath();x.arc(32,40,17,0,7);x.fill();x.stroke();x.fillStyle=INKC;x.font='bold 13px Georgia';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,32,41)};

  // ================= TRACK MILE =================
  const TR={cx:110,cz:-118,ax:7,az:16,band:1.5,laps:4,N:140};
  {
    const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d');g.fillStyle='#b5643a';g.fillRect(0,0,64,256);
    let sd=31;const rr=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};
    for(let i=0;i<500;i++){g.fillStyle='rgba(60,25,10,'+(rr()*0.25).toFixed(2)+')';g.fillRect(rr()*64,rr()*256,2,2)}
    g.fillStyle='#f6f1e6';for(const x of [2,31,62])g.fillRect(x-1.5,0,3,256);
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;
    const pos=[],uv=[],idx=[];
    for(let i=0;i<=TR.N;i++){const a=i/TR.N*Math.PI*2,cxp=TR.cx+TR.ax*Math.cos(a),czp=TR.cz+TR.az*Math.sin(a);let nx=Math.cos(a)/TR.ax,nz=Math.sin(a)/TR.az;const l=Math.hypot(nx,nz);nx/=l;nz/=l;
      for(const sd2 of [-1,1]){const x=cxp+nx*sd2*TR.band/2,z=czp+nz*sd2*TR.band/2;pos.push(x,surfaceY(x,z)+0.035,z);uv.push(sd2<0?0:1,i/TR.N*18)}
      if(i){const b=(i-1)*2;idx.push(b,b+2,b+1,b+1,b+2,b+3)}}
    const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g2.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g2.setIndex(idx);
    const m=new THREE.Mesh(g2,new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.userData.seeFlat=true;scene.add(m);
    // the start line, across the track on its east side, and the word START beside it
    MH.decal((g,W,Hh)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#1a1a1a':'#f6f1e6';g.fillRect(i*W/8,0,W/8,Hh)}},TR.band,0.3,TR.cx+TR.ax,TR.cz,0,{lift:0.06});
    MH.decal((g,W,Hh)=>{g.fillStyle='#f6f1e6';g.font='bold '+Math.round(Hh*0.8)+'px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText('START',W/2,Hh/2)},1.3,0.38,TR.cx+TR.ax+1.5,TR.cz,Math.PI/2,{lift:0.06});
  }
  let trS=null;
  missionRegister({id:'phys.track',group:'Physical Activity',title:'Track Mile',desc:'Run 4 laps of the park track (a mile)',objective:'Get on the track at START',
    start(MH){tp(TR.cx+TR.ax+0.1,TR.cz+1.0,0);trS={prog:0,a:null,t:0,run:false,mk:MH.marker(TR.cx+TR.ax,TR.cz)}},
    stop(MH){if(trS&&trS.mk)MH.remove(trS.mk);trS=null},
    frame(dt,MH){if(!trS)return;const dx=(P.x-TR.cx)/TR.ax,dz=(P.z-TR.cz)/TR.az,r=Math.hypot(dx,dz),a=Math.atan2(dz,dx);
      const on=Math.abs(r-1)<TR.band/2/TR.ax*1.6;
      if(on){if(trS.a!==null)trS.prog+=wrapA(a-trS.a);if(!trS.run&&Math.abs(trS.prog)>0.02){trS.run=true;if(trS.mk)MH.remove(trS.mk);trS.mk=null}}
      trS.a=a;if(trS.run)trS.t+=dt;
      const laps=Math.floor(Math.abs(trS.prog)/(Math.PI*2));
      MH.hud(trS.run?('Lap '+Math.min(TR.laps,laps+1)+' of '+TR.laps+' · '+fmt(trS.t)+(on?'':' · back on the track!')):'Get on the track at START and run');
      if(laps>=TR.laps){const best=MH.load('track.best',null),t=trS.t;if(best===null||t<best)MH.save('track.best',t);
        MH.missionDone('phys.track','A mile in '+fmt(t)+(best===null||t<best?' · new best!':' · best '+fmt(best)))}},
    progressText(MH){const b=MH.load('track.best',null);return b===null?'no time yet':'best '+fmt(b)}});

  // ================= MARATHON TRAINING =================
  const C=(a,k,sx,sz)=>[AVE[a]+sx*(RD_HALF_A+1.1),SZ[k]+sz*(RD_HALF_S+1.1)];   // a block's corner, on the sidewalk
  const MAR=[
    {name:'Easy run',pts:[C(0,2,1,1),C(1,2,-1,1),C(1,3,-1,-1),C(0,3,1,-1),C(0,2,1,1)]},
    {name:'Long run',pts:[C(0,1,1,1),C(1,1,-1,1),C(1,1,1,1),C(2,1,-1,1),C(2,3,-1,-1),C(1,3,1,-1),C(1,3,-1,-1),C(0,3,1,-1),C(0,1,1,1)]},
    {name:'Race pace',pts:[C(0,0,1,1),C(1,0,-1,1),C(1,0,1,1),C(2,0,-1,1),C(2,2,-1,1),C(2,5,-1,-1),C(1,5,1,-1),C(1,5,-1,-1),C(0,5,1,-1),C(0,2,1,1),C(0,0,1,1)]}];
  let maS=null;
  missionRegister({id:'phys.marathon',group:'Physical Activity',title:'Marathon Training',desc:'Three training runs, each longer, checkpoint to checkpoint',objective:'Run to the first checkpoint',
    start(MH){const k=Math.min(MAR.length-1,MH.load('mar.session',0));maS={k,i:0,d:0,lx:P.x,lz:P.z,mk:null,t:0};const p=MAR[k].pts[0];maS.mk=MH.marker(p[0],p[1]);
      MH.toast('Training run '+(k+1)+' of 3: '+MAR[k].name)},
    stop(MH){if(maS&&maS.mk)MH.remove(maS.mk);maS=null},
    frame(dt,MH){if(!maS)return;const R=MAR[maS.k],p=R.pts[maS.i];maS.t+=dt;
      const step=Math.hypot(P.x-maS.lx,P.z-maS.lz);if(step<1)maS.d+=step;maS.lx=P.x;maS.lz=P.z;
      if(Math.hypot(P.x-p[0],P.z-p[1])<1.6){maS.i++;if(maS.mk)MH.remove(maS.mk);maS.mk=null;
        if(maS.i>=R.pts.length){const tot=MH.load('mar.dist',0)+maS.d;MH.save('mar.dist',tot);const k=maS.k+1;MH.save('mar.session',k);
          if(k>=MAR.length)MH.missionDone('phys.marathon','Training done: '+Math.round(tot*1.4)+' m run. You are ready for the marathon!');
          else{const msg=R.name+' done: '+Math.round(maS.d*1.4)+' m in '+fmt(maS.t)+'. Next time: '+MAR[k].name;MH.missionStop();MH.toast(msg)}return}
        const q=R.pts[maS.i];maS.mk=MH.marker(q[0],q[1])}
      MH.hud(R.name+' · checkpoint '+(maS.i+1)+' of '+R.pts.length+' · '+Math.round(maS.d*1.4)+' m · '+fmt(maS.t))},
    progressText(MH){return 'runs done '+Math.min(3,MH.load('mar.session',0))+' of 3 · '+Math.round(MH.load('mar.dist',0)*1.4)+' m'}});

  // ================= JUMP ROPE GOAL =================
  const RG=[[10,'medal10','Bronze Jump Medal','#d39a5a','10'],[25,'medal25','Silver Jump Medal','#d8d8d8','25'],[50,'medal50','Gold Jump Medal','#f2d35c','50']];
  for(const [n,id,name,col,t] of RG)MH.addItem({id,name,desc:n+' jumps in a row at the jump rope.',draw:medal(col,t)});
  let rgMk=null;
  missionRegister({id:'phys.rope',group:'Physical Activity',title:'Jump Rope Goal',desc:'10, 25 and 50 jumps in a row each earn a medal',objective:'Talk to a mouse at the rope to play',always:true,
    setup(MH){for(const [n,id] of RG)if(MH.load('rope.'+id,false))MH.give(id)},
    start(MH){if(typeof ROPE==='undefined')return;tp(ROPE.c.x+1.4,ROPE.c.z+0.8,Math.PI/2);rgMk=MH.marker(ROPE.c.x-ROPE.len/2-0.2,ROPE.c.z)},
    stop(MH){MH.remove(rgMk);rgMk=null},
    frame(dt,MH){if(typeof ROPE==='undefined')return;const c=ROPE.mode==='play'?ROPE.count:0;
      for(const [n,id,name] of RG)if(c>=n&&!MH.load('rope.'+id,false)){MH.save('rope.'+id,true);MH.give(id);MH.toast(n+' in a row! You earned the '+name+'.')}
      if(MISSIONS.active&&MISSIONS.active.id==='phys.rope'){const next=RG.find(g=>!MH.load('rope.'+g[1],false));
        if(!next){MH.missionDone('phys.rope','All three jump medals!');return}
        MH.hud((ROPE.mode==='play'?'Jumps in a row: '+c+(ROPE.speed>1.001?' · rope ×'+ROPE.speed.toFixed(2):'')+' · ':'Ask a mouse "wanna play?" · ')+'next medal at '+next[0]);
        if(rgMk&&ROPE.mode!=='idle'){MH.remove(rgMk);rgMk=null}}},
    progressText(MH){return RG.filter(g=>MH.load('rope.'+g[1],false)).length+' of 3 medals'}});

  // ================= SKATEPARK =================
  const SK=(EDGE_PLOTS.find(p=>p.name==='skate'))||{x0:-131.15,x1:-101.15,z0:145.15,z1:161.15};
  const qpR=1.2,qpProf=[[0,0]];for(let i=1;i<=8;i++){const u=qpR*i/8;const p=[u,qpR-Math.sqrt(Math.max(0,qpR*qpR-u*u))];p.sharp=false;qpProf.push(p)}
  qpProf[qpProf.length-1].sharp=true;qpProf.push([1.6,qpR],[1.6,0]);
  const RAMPS=[
    {kind:'qp',ox:(SK.x0+SK.x1)/2,oz:SK.z1-3.4,dir:Math.PI/2,w:SK.x1-SK.x0-4,prof:qpProf,top:qpProf.slice(0,qpProf.length-1),L:1.6},
    {kind:'kicker',ox:SK.x0+6,oz:SK.z0+6.5,dir:0,w:1.6,prof:[[0,0],[1.6,0.45],[1.6,0]],top:[[0,0],[1.6,0.45]],L:1.6},
    {kind:'box',ox:SK.x1-9.5,oz:SK.z0+6.5,dir:0,w:1.8,prof:[[0,0],[1.0,0.35],[2.6,0.35],[3.6,0]],top:[[0,0],[1.0,0.35],[2.6,0.35],[3.6,0]],L:3.6}];
  for(const R of RAMPS){R.dx=Math.cos(R.dir);R.dz=Math.sin(R.dir);R.y0=surfaceY(R.ox,R.oz)-0.01;
    // the quarter pipe's u runs toward the back fence, along +z; its profile is laid out from its foot
    const CC={qp:['#d2ad74','#9b7448'],kicker:['#dcb27a','#9b6a37'],box:['#8fb0c9','#5f7f99']}[R.kind];   // plywood ramps, a painted fun box
    scene.add(prism(R.ox,R.oz,R.y0,R.dir,R.w,R.prof,CC[0],CC[1],0.035))}
  const rampAt=(x,z)=>{let best=null;for(const R of RAMPS){const u=(x-R.ox)*R.dx+(z-R.oz)*R.dz,v=-(x-R.ox)*R.dz+(z-R.oz)*R.dx;
      if(u<0||u>R.L||Math.abs(v)>R.w/2)continue;const T=R.top;let y=T[T.length-1][1];
      for(let i=0;i<T.length-1;i++){const a=T[i],b=T[i+1];if(u>=a[0]&&u<=b[0]){y=a[1]+(b[1]-a[1])*(u-a[0])/Math.max(1e-6,b[0]-a[0]);break}}
      if(!best||R.y0+y>best.y)best={R,u,y:R.y0+y}}return best};
  // the shoes ride up the ramps: surfaceY learns their heights
  {const _sy=surfaceY;surfaceY=function(x,z){const b=_sy(x,z);if(x<SK.x0||x>SK.x1||z<SK.z0||z>SK.z1)return b;const r=rampAt(x,z);return r?Math.max(b,r.y):b}}
  const skS={air:false,last:null,count:0};
  MH.onStep(dt=>{if(INTERIOR.on)return;
    if(P.x<SK.x0||P.x>SK.x1||P.z<SK.z0||P.z>SK.z1){skS.last=null;return}
    const r=rampAt(P.x,P.z),fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),moving=inp.F;
    if(skS.air&&P.grounded){skS.air=false;skS.last=null;if(MISSIONS.active&&MISSIONS.active.id==='phys.skatepark'){skS.count++;MH.toast(['Ollie!','Nice air!','Big air!','Smooth landing!','Sick!'][skS.count%5]+' '+skS.count+' of 5')}}
    if(P.grounded&&moving&&skS.last&&skS.last.R.kind!=='box'){const L=skS.last,dot=fx*L.R.dx+fz*L.R.dz,off=!r||r.R!==L.R;
      if(L.R.kind==='kicker'&&dot>0.4&&L.u>L.R.L-0.35&&off){P.grounded=false;P.vy=2.7;P.y=L.y+BALL_R;skS.air=true;skS.last=null;return}
      else if(L.R.kind==='qp'&&dot>0.4&&L.u>qpR-0.15){P.grounded=false;P.vy=3.1;P.y=L.y+BALL_R;P.yaw+=Math.PI;skS.air=true;skS.last=null;return}}
    skS.last=r&&P.grounded?{R:r.R,u:r.u,y:r.y}:(P.grounded?null:skS.last)});
  missionRegister({id:'phys.skatepark',group:'Physical Activity',title:'Skatepark',desc:'Get air off the ramps: land 5',objective:'Run up the kicker or the quarter pipe and get air',
    start(MH){skS.count=0;tp((SK.x0+SK.x1)/2,SK.z0+3,Math.PI)},
    frame(dt,MH){MH.hud('Airs landed: '+skS.count+' of 5 · run up the kicker or the quarter pipe');if(skS.count>=5)MH.missionDone('phys.skatepark','Skatepark: 5 airs landed!')},
    progressText(MH){return MH.load('done.phys.skatepark',false)?'cleared':'5 airs to land'}});

  // ================= SOCCER =================
  const FX0=-129.5,FX1=-102.5,FZ0=SCH_Z1+1.5,FZ1=SZ[3]-RD_HALF_S-SWALK_W-FACE-0.7,FZC=(FZ0+FZ1)/2,GW=1.5;
  // the goals: white posts and bar with ink, a net behind
  const goal=(gx,sgn)=>{const y0=surfaceY(gx,FZC),Hh=1.05,d=0.08,faces=[],segs=[];
    const post=(z)=>{const a=[gx-d,y0,z-d],b=[gx+d,y0,z-d],c=[gx+d,y0,z+d],e=[gx-d,y0,z+d],A=[gx-d,y0+Hh,z-d],B=[gx+d,y0+Hh,z-d],Cc=[gx+d,y0+Hh,z+d],E=[gx-d,y0+Hh,z+d];
      faces.push([[a,b,B,A],'#f6f1e6'],[[b,c,Cc,B],'#e6e0d4'],[[c,e,E,Cc],'#f6f1e6'],[[e,a,A,E],'#e6e0d4']);segs.push([a,A],[b,B],[c,Cc],[e,E])};
    post(FZC-GW);post(FZC+GW);
    const bar=[[gx-d,y0+Hh-2*d,FZC-GW],[gx+d,y0+Hh-2*d,FZC-GW],[gx+d,y0+Hh,FZC-GW],[gx-d,y0+Hh,FZC-GW]],bar2=bar.map(p=>[p[0],p[1],FZC+GW]);
    for(let i=0;i<4;i++){faces.push([[bar[i],bar[(i+1)%4],bar2[(i+1)%4],bar2[i]],'#f6f1e6']);segs.push([bar[i],bar2[i]])}
    scene.add(inkSolid(faces,segs,0.025));
    const net=MH.card((g,W,Hh2)=>{g.strokeStyle='rgba(40,40,40,0.75)';g.lineWidth=2;for(let x=0;x<=W;x+=10){g.beginPath();g.moveTo(x,0);g.lineTo(x,Hh2);g.stroke()}for(let y=0;y<=Hh2;y+=10){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}},GW*2,Hh,gx+sgn*0.5,FZC,{billboard:false});
    net.rotation.y=Math.PI/2;};
  goal(FX0,-1);goal(FX1,1);
  MH.decal((g,W,Hh)=>{g.strokeStyle='rgba(255,255,255,0.85)';g.lineWidth=5;g.strokeRect(4,4,W-8,Hh-8);g.beginPath();g.moveTo(W/2,4);g.lineTo(W/2,Hh-4);g.stroke();g.beginPath();g.arc(W/2,Hh/2,Hh*0.18,0,7);g.stroke()},FX1-FX0,FZ1-FZ0,(FX0+FX1)/2,FZC,0,{px:24,lift:0.088});
  let soc=null;
  const ballTex=(()=>{const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.fillStyle='#f6f1e6';g.fillRect(0,0,128,64);g.fillStyle=INKC;
    for(const [x,y] of [[16,16],[48,40],[80,16],[112,40],[32,52],[96,52],[64,8]]){g.beginPath();for(let k=0;k<5;k++){const a=k/5*Math.PI*2;g.lineTo(x+Math.cos(a)*8,y+Math.sin(a)*8)}g.closePath();g.fill()}return new THREE.CanvasTexture(c)})();
  const KIDS=[4,22];
  const kidMake=i=>{const m=charSprite(i,0);m.scale.setScalar(CHAR_SCALE);m.userData.seeFlat=true;scene.add(m);return {i,m,x:0,z:0,ph:i,cd:0,f:-1}};
  const kidDraw=(k,dt,moving)=>{k.m.position.set(k.x,surfaceY(k.x,k.z),k.z);faceCamera(k.m);k.m.scale.set(CHAR_SCALE,CHAR_SCALE,CHAR_SCALE);
    if(moving)k.ph+=dt*7;const f=moving?2+Math.floor(k.ph)%4:1;if(k.f!==f){k.f=f;k.m.material=charMat(k.i,0,f)}};
  const socReset=()=>{const S=soc;S.bx=(FX0+FX1)/2;S.bz=FZC;S.vx=0;S.vz=0;S.kids[0].x=S.bx+2.5;S.kids[0].z=FZC;S.kids[1].x=FX1-0.8;S.kids[1].z=FZC;S.pause=1.2};
  missionRegister({id:'sports.soccer',group:'Sports',title:'Soccer',desc:'Beat the neighbourhood kids: first to 3',objective:'Kick the ball into the goal behind the kids',
    start(MH){tp((FX0+FX1)/2-2.5,FZC,-Math.PI/2);
      const ball=new THREE.Mesh(new THREE.SphereGeometry(0.15,16,12),new THREE.MeshBasicMaterial({map:ballTex}));const hull=new THREE.Mesh(new THREE.SphereGeometry(0.15*1.14,16,12),new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.BackSide}));
      ball.add(hull);ball.userData.seeFlat=true;scene.add(ball);
      soc={ball,you:0,them:0,kids:KIDS.map(i=>kidMake(i)),pause:0,bx:0,bz:0,vx:0,vz:0,lx:P.x,lz:P.z};socReset();
      MH.toast('Score in the goal behind the kids (east). First to 3!')},
    stop(MH){if(!soc)return;MH.remove(soc.ball);for(const k of soc.kids)MH.remove(k.m);soc=null},
    frame(dt,MH){if(!soc)return;const S=soc;
      const pv=Math.hypot(P.x-S.lx,P.z-S.lz)/Math.max(dt,1e-4);S.lx=P.x;S.lz=P.z;
      if(S.pause>0){S.pause-=dt;for(const k of S.kids)kidDraw(k,dt,false)}
      else{
        // the shoes kick: walking into the ball sends it on
        const dx=S.bx-P.x,dz=S.bz-P.z,d=Math.hypot(dx,dz);
        if(d<0.3){const ux=dx/(d||1),uz=dz/(d||1),sp=pv>0.5?3.4:1.2;S.vx=ux*sp;S.vz=uz*sp;S.bx=P.x+ux*0.31;S.bz=P.z+uz*0.31}
        // the kids: one chases and shoots west, one keeps the east goal
        const A=S.kids[0],K=S.kids[1];
        {const gx=FX0,gz=FZC,bx=S.bx,bz=S.bz,l=Math.hypot(bx-gx,bz-gz)||1,tx=bx+(bx-gx)/l*0.35,tz=bz+(bz-gz)/l*0.35;
         const mx=tx-A.x,mz=tz-A.z,ml=Math.hypot(mx,mz),v=1.2;let mv=false;if(ml>0.05){A.x+=mx/ml*Math.min(ml,v*dt);A.z+=mz/ml*Math.min(ml,v*dt);mv=true}
         A.cd-=dt;if(Math.hypot(bx-A.x,bz-A.z)<0.32&&A.cd<=0){const ux=gx-bx,uz=gz+(Math.random()-0.5)*2-bz,u=Math.hypot(ux,uz);S.vx=ux/u*3.0;S.vz=uz/u*3.0;A.cd=0.5}
         kidDraw(A,dt,mv)}
        {const tz=Math.max(FZC-GW+0.2,Math.min(FZC+GW-0.2,S.bz)),tx=FX1-0.8,mx=tx-K.x,mz=tz-K.z,ml=Math.hypot(mx,mz);let mv=false;
         if(ml>0.05){K.x+=mx/ml*Math.min(ml,1.0*dt);K.z+=mz/ml*Math.min(ml,1.0*dt);mv=true}
         K.cd-=dt;if(Math.hypot(S.bx-K.x,S.bz-K.z)<0.33&&K.cd<=0){S.vx=-3.0;S.vz=(Math.random()-0.5)*2;K.cd=0.7}
         kidDraw(K,dt,mv)}
        // the ball rolls, slows, and bounces off the edges of the field; a goal at either end
        S.bx+=S.vx*dt;S.bz+=S.vz*dt;const fr=Math.exp(-1.1*dt);S.vx*=fr;S.vz*=fr;
        if(S.bz<FZ0){S.bz=FZ0;S.vz=Math.abs(S.vz)*0.6}if(S.bz>FZ1){S.bz=FZ1;S.vz=-Math.abs(S.vz)*0.6}
        const inMouth=Math.abs(S.bz-FZC)<GW-0.1;
        if(S.bx<FX0){if(inMouth){S.them++;MH.toast('The kids score! '+S.you+' – '+S.them);socReset()}else{S.bx=FX0;S.vx=Math.abs(S.vx)*0.6}}
        if(S.bx>FX1){if(inMouth){S.you++;MH.toast('Goal! '+S.you+' – '+S.them);socReset()}else{S.bx=FX1;S.vx=-Math.abs(S.vx)*0.6}}
      }
      S.ball.position.set(S.bx,surfaceY(S.bx,S.bz)+0.15,S.bz);S.ball.rotation.z-=S.vx*dt/0.15;S.ball.rotation.x+=S.vz*dt/0.15;
      MH.hud('You '+S.you+' – '+S.them+' Kids · first to 3 · shoot east');
      if(S.you>=3){MH.missionDone('sports.soccer','You beat the neighbourhood kids '+S.you+' – '+S.them+'!')}
      else if(S.them>=3){MH.toast('The kids win '+S.them+' – '+S.you+'. Rematch!');S.you=0;S.them=0;socReset()}},
    progressText(MH){return MH.load('done.sports.soccer',false)?'won':'not won yet'}});

  // ================= SUBWAY =================
  const SUBE=(FI.subway&&FI.subway[0])||null;
  if(SUBE&&typeof ROOM_DEFS!=='undefined'){
    const ry=furnFacing(SUBE.x,SUBE.z,SUBE.ry), nx=Math.sin(ry), nz=Math.cos(ry);   // the way the entrance faces (toward the street)
    const IT=[['metrocard','MetroCard','A MetroCard someone dropped on the platform.',x=>{x.fillStyle='#f2d35c';x.fillRect(8,18,48,30);x.strokeStyle=INKC;x.lineWidth=3;x.strokeRect(8,18,48,30);x.fillStyle='#4f6fa0';x.fillRect(8,40,48,5);x.fillStyle=INKC;x.font='bold 10px Georgia';x.fillText('Metro',12,32)}],
      ['mitten','Lost Mitten','A red mitten, waiting for its other half.',x=>{x.fillStyle='#c25b4a';x.strokeStyle=INKC;x.lineWidth=3;x.beginPath();x.moveTo(20,56);x.lineTo(20,22);x.quadraticCurveTo(32,4,44,22);x.lineTo(44,56);x.closePath();x.fill();x.stroke();x.beginPath();x.ellipse(15,34,6,9,-0.5,0,7);x.fill();x.stroke();x.fillStyle='#f6f1e6';x.fillRect(20,48,24,8);x.strokeRect(20,48,24,8)}],
      ['token','Old Token','An old brass subway token with a Y cut through it.',x=>{x.fillStyle='#d8b25a';x.beginPath();x.arc(32,32,20,0,7);x.fill();x.strokeStyle=INKC;x.lineWidth=3;x.stroke();x.beginPath();x.moveTo(24,22);x.lineTo(32,32);x.lineTo(40,22);x.moveTo(32,32);x.lineTo(32,44);x.stroke()}]];
    for(const [id,name,desc,draw] of IT)MH.addItem({id,name,desc,draw});
    ROOM_DEFS.subway={w:14,d:7,h:3.8,door:{side:'+z',c:5,hw:0.9},spawn:[5,2.3,0],   /* owner: the exit works at the drawn stairs (the front wall is seen from inside, so its drawing is mirrored) */
     build(R,api){const {PX,rr,tex,plane,card}=api;const {w,d,h}=R;
      const tile=(o,base,line)=>{const {g,W,H}=o;g.fillStyle=base;g.fillRect(0,0,W,H);g.strokeStyle=line;g.lineWidth=2;for(let x=0;x<W;x+=0.3*PX){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=0.15*PX){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}};
      // the floor: platform tiles, the yellow edge, and the track bed with its rails (the back 1.9 units, under the train)
      plane(w,d,tex(w,d,o=>{const {g,X,Y,ink}=o;g.fillStyle='#bdb7aa';g.fillRect(0,0,o.W,o.H);for(let i=0;i<700;i++){g.fillStyle='rgba(40,40,40,'+(rr()*0.15).toFixed(2)+')';g.fillRect(rr()*o.W,rr()*o.H,2,2)}
        g.fillStyle='#3b3a38';g.fillRect(0,Y(d),o.W,1.9*PX);for(let x=0;x<w;x+=0.5){g.fillStyle='#5a4632';g.fillRect(X(x),Y(d-0.25),0.18*PX,1.3*PX)}
        g.fillStyle='#a9a9a9';g.fillRect(0,Y(d-0.55),o.W,6);g.fillRect(0,Y(d-1.35),o.W,6);g.fillStyle='#f2d35c';g.fillRect(0,Y(d-1.9),o.W,0.2*PX);ink([[0,d-1.9],[w,d-1.9]],5)   /* owner: the track on the train's side (the back) */}),[0,0,0],0,-Math.PI/2);
      plane(w,d,tex(w,d,o=>{tile(o,'#e9e4d8','#d6d0c2')}),[0,h,0],0,Math.PI/2);
      // the back wall, across the tracks: tiles, a mosaic band and the station name
      plane(w,h,tex(w,h,o=>{tile(o,'#f2eee4','#d9d3c5');const {g,X,Y,box}=o;g.fillStyle='#4f8a6f';g.fillRect(0,Y(2.9),o.W,0.25*PX);g.fillStyle='#c25b4a';g.fillRect(0,Y(0.9),o.W,0.12*PX);
        box(w/2-2.2,1.7,w/2+2.2,2.5,'#2a2a2a',5);g.fillStyle='#f6f1e6';g.font='bold '+Math.round(0.45*PX)+'px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText('CARROLL ST',X(w/2),Y(2.1));
        for(const [cx,c,l] of [[w/2+3.1,'#f3a65c','F'],[w/2+3.8,'#9fd18a','G']]){g.fillStyle=c;g.beginPath();g.arc(X(cx),Y(2.1),0.3*PX,0,7);g.fill();g.strokeStyle='#1a1a1a';g.lineWidth=4;g.stroke();g.fillStyle='#1a1a1a';g.font='bold '+Math.round(0.36*PX)+'px Georgia';g.fillText(l,X(cx),Y(2.08))}}),[0,h/2,-d/2],0);
      // the end walls: the tunnel mouths, over the track bed
      for(const sg of [-1,1])plane(d,h,tex(d,h,o=>{tile(o,'#f2eee4','#d9d3c5');const {g,X,Y}=o;const tx=sg<0?d-1.0:1.0;g.fillStyle='#141414';g.beginPath();g.moveTo(X(tx-1.05),Y(0));g.lineTo(X(tx-1.05),Y(2.2));g.quadraticCurveTo(X(tx),Y(3.0),X(tx+1.05),Y(2.2));g.lineTo(X(tx+1.05),Y(0));g.closePath();g.fill();
        g.strokeStyle='#1a1a1a';g.lineWidth=6;g.stroke()}),[sg*w/2,h/2,0],-sg*Math.PI/2);
      // the front wall: the stairs up (the way out), a map
      R.doorMesh=plane(w,h,tex(w,h,o=>{tile(o,'#f2eee4','#d9d3c5');const {g,X,Y,box,ink}=o;const c=w/2-5;
        box(c-0.9,0,c+0.9,2.8,'#cfc9bc',6);for(let i=0;i<7;i++)ink([[c-0.9,0.35+i*0.35],[c+0.9,0.35+i*0.35]],4);g.fillStyle='#1a1a1a';g.font='bold '+Math.round(0.26*PX)+'px Georgia';g.textAlign='center';g.fillText('EXIT TO STREET',X(c),Y(3.1));
        box(w/2+1.5,1.0,w/2+4.0,2.6,'#f6f1e6',5);for(let i=0;i<6;i++){g.strokeStyle=['#f3a65c','#9fd18a','#8fc9ea','#c25b4a','#f2d35c','#c7a6e8'][i];g.lineWidth=5;g.beginPath();g.moveTo(X(w/2+1.7),Y(1.2+i*0.22));g.lineTo(X(w/2+3.8),Y(1.4+i*0.18));g.stroke()}
        g.fillStyle='#1a1a1a';g.font='bold '+Math.round(0.18*PX)+'px Georgia';g.fillText('SUBWAY MAP',X(w/2+2.75),Y(2.45))}),[0,h/2,d/2],Math.PI);
      // pillars along the platform edge, and a bench
      for(let x=-5.25;x<=5.25;x+=3.5){card(0.36,h,tex(0.36,h,o=>{const {g,box}=o;box(0.02,0,0.34,h,'#4f8a6f',5);g.fillStyle='rgba(255,255,255,0.25)';g.fillRect(o.X(0.08),0,6,o.H)}),[x,h/2,-1.2],0);R.blocks.push([x-0.25,-1.45,x+0.25,-0.95])}
      card(2.0,0.7,tex(2.0,0.7,o=>{const {box}=o;box(0.05,0.35,1.95,0.5,'#8a5a33',4);box(0.15,0,0.3,0.35,'#2a2a2a',3);box(1.7,0,1.85,0.35,'#2a2a2a',3)}),[3.0,0.35,d/2-0.6],0);R.blocks.push([2.0,d/2-0.9,4.0,d/2]);
      R.blocks.push([-w/2-1,-d/2-1,w/2+1,-1.55]);   // the track bed: not for walking
      // the train: a drawn subway car that comes out of one tunnel, stops, and goes on into the other
      const tw=10.5,th=2.3;R.train=card(tw,th,tex(tw,th,o=>{const {g,X,Y,box}=o;box(0.05,0.15,tw-0.05,th-0.05,'#c9ccd1',6);g.fillStyle='#4f6fa0';g.fillRect(X(0.05),Y(0.75),o.W-0.1*PX,0.12*PX);
        for(let x=0.6;x<tw-0.6;x+=1.15){if(Math.floor(x/1.15)%3===1){box(x,0.2,x+0.9,1.9,'#a9adb3',4);box(x+0.1,1.0,x+0.8,1.8,'#cfe0e6',3)}else box(x+0.1,1.05,x+0.85,1.75,'#cfe0e6',4)}
        g.fillStyle='#1a1a1a';g.beginPath();g.arc(X(0.9),Y(0.12),0.12*PX,0,7);g.fill();g.beginPath();g.arc(X(tw-0.9),Y(0.12),0.12*PX,0,7);g.fill();g.fillStyle='#f3a65c';g.beginPath();g.arc(X(tw-0.5),Y(1.95),0.17*PX,0,7);g.fill();g.fillStyle='#1a1a1a';g.font='bold '+Math.round(0.24*PX)+'px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillText('F',X(tw-0.5),Y(1.94))}),[-30,th/2+0.05,-2.6],0);
      R.trainT=0;
    }};
    // the way down: walk into the entrance from the sidewalk, or tap it
    const hit=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.6,0.8),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(SUBE.x,surfaceY(SUBE.x,SUBE.z)+0.8,SUBE.z);hit.rotation.y=ry;scene.add(hit);
    const sbHint=document.createElement('div');sbHint.style.cssText='position:fixed;left:50%;bottom:104px;transform:translateX(-50%);padding:6px 12px;font:15px Georgia,serif;background:#fcfaf4;border:2px solid #1a1a1a;border-radius:12px;display:none;z-index:9;pointer-events:none';document.body.appendChild(sbHint);
    let armed=true;
    const goDown=()=>{armed=false;sbHint.style.display='none';enterRoom('subway',{x:SUBE.x+nx*1.3,z:SUBE.z+nz*1.3,yaw:Math.atan2(nx,nz),pitch:0.25})};
    MH.onTap((ray)=>{if(INTERIOR.on||INTERIOR.busy)return false;if(Math.hypot(P.x-SUBE.x,P.z-SUBE.z)>4)return false;if(ray.intersectObject(hit).length){goDown();return true}return false});
    const sbS={found:0,items:[],wasIn:false};
    MH.onStep(dt=>{
      if(!INTERIOR.on){
        const dx=P.x-SUBE.x,dz=P.z-SUBE.z,n=dx*nx+dz*nz,u=dx*nz-dz*nx,inZone=n>0&&n<1.5&&Math.abs(u)<1.2,dist=Math.hypot(dx,dz);
        if(dist>2.2)armed=true;
        const show=inZone&&armed&&!INTERIOR.busy&&(state==='play'||state==='near');sbHint.textContent='Walk into the entrance to go down to the subway';sbHint.style.display=show?'block':'none';
        if(show&&inp.F){const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);if(fx*-nx+fz*-nz>0.5)goDown()}
        if(sbS.wasIn&&!INTERIOR.busy){sbS.wasIn=false;if(MISSIONS.active&&MISSIONS.active.id==='subway.explore'&&sbS.found>=3)MH.missionDone('subway.explore','You explored the subway and found 3 lost things!')}
        return}
      sbHint.style.display='none';
      if(INTERIOR.roomKey!=='subway')return;sbS.wasIn=true;
      const R=INTERIOR.room;if(!R||!R.train)return;
      // the train: arrives (4 s), stands (5 s), leaves (4 s), gone (9 s)
      R.trainT=(R.trainT+dt)%22;const t=R.trainT;let x;
      if(t<4){const f=t/4;x=-26+26*(1-(1-f)*(1-f))}else if(t<9)x=0;else if(t<13){const f=(t-9)/4;x=26*f*f}else x=-30;
      R.train.position.x=x;
      // the lost things on the platform
      for(const it of sbS.items){if(it.got)continue;if(Math.hypot(P.x-it.m.position.x,P.z-it.m.position.z)<0.5){it.got=true;MH.remove(it.m);MH.give(it.id);sbS.found++;MH.toast('Found: '+it.name+' ('+sbS.found+' of 3)')}}
      if(MISSIONS.active&&MISSIONS.active.id==='subway.explore')MH.hud(sbS.found<3?('Find the lost things on the platform: '+sbS.found+' of 3'):'All found! Take the stairs back up to the street')});
    missionRegister({id:'subway.explore',group:'Subway',title:'Explore the Subway',desc:'Go down the Carroll St entrance, find 3 lost things, come back up',objective:'Go to the subway entrance on Carroll St',
      start(MH){tp(SUBE.x+nx*1.6,SUBE.z+nz*1.6,Math.atan2(nx,nz));sbS.found=0;for(const it of sbS.items)MH.remove(it.m);
        const O=INTERIOR.O,spots=[[-2.2,-0.6,'metrocard','MetroCard'],[4.6,1.8,'mitten','Lost Mitten'],[1.0,2.6,'token','Old Token']];
        sbS.items=spots.map(([lx,lz,id,name])=>({id,name,got:false,m:MH.card((g,W,Hh)=>{const d=INV_DEFS.find(e=>e.id===id);g.save();g.scale(W/64,Hh/64);d.draw(g);g.restore()},0.4,0.4,O.x+lx,O.z+lz,{y:O.y+0.05,parent:INTERIOR.scene})}));
        for(const it of sbS.items)it.m.userData.bob=true;
        MH.hud('Walk into the subway entrance to go down')},
      stop(MH){for(const it of sbS.items)MH.remove(it.m);sbS.items=[]},
      progressText(MH){return MH.load('done.subway.explore',false)?'explored':'not yet'}});
    globalThis.SUBWAY_ENTRANCE={x:SUBE.x,z:SUBE.z,nx,nz};
  }
  globalThis.M_PHYS={TR,MAR,RAMPS,SK,FX0,FX1,FZ0,FZ1,FZC,get soc(){return soc},skS};
})();
'''
s=s.replace(MARK,js+MARK)
assert s.count(MARK)==1
open(dst,'w').write(s);print('phys/sports/subway missions in:',dst)
