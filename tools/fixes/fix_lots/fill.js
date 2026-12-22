// ======== FIX_LOTS: what fills the gaps in the avenue fronts (owner, 22 Dec 2026) ========
// A construction site (fenced off; its sign says a mini golf course is coming), a playground, an empty lot and a community garden.
// PLACEHOLDER art throughout, built in the game's 3D look (flat colour, an ink outline on the outer edge): ground, fences, the
// sign, the digger, scaffolding, swings, slide, beds, weeds and so on. Swap in his drawings later.
const LOTFILL=(()=>{
  const INK=0x1a1a1a, F={};
  const inkM=new THREE.MeshBasicMaterial({color:INK,side:THREE.BackSide});
  const mats={};const M=c=>mats[c]||(mats[c]=new THREE.MeshBasicMaterial({color:c}));
  const tex=(w,h,draw,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}return t};
  const add=(grp,m,outline,k)=>{m.userData.seeFlat=true;grp.add(m);if(outline){const o=new THREE.Mesh(m.geometry,inkM);o.position.copy(m.position);o.rotation.copy(m.rotation);o.scale.copy(m.scale).multiplyScalar(k||1.06);o.userData.seeFlat=true;grp.add(o)}return m};
  const seeded=s=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};
  // one gap's own frame: u runs along the front (z), v runs from the front back into the lot
  function frame(G){const depth=G.x1-G.x0, w=G.z1-G.z0;
    const W=(u,v)=>[G.front-G.nx*v,G.z0+u];   // world x,z
    const y=(u,v)=>{const [x,z]=W(u,v);return H(x,z)};
    return {depth,w,W,y,ry:G.nx>0?Math.PI/2:-Math.PI/2}}
  // the ground: a sheet that follows the slope
  function ground(grp,G,fr,t,rep){const g=new THREE.PlaneGeometry(fr.depth,fr.w,12,12);g.rotateX(-Math.PI/2);const p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=(G.x0+G.x1)/2+p.getX(i),z=(G.z0+G.z1)/2+p.getZ(i);p.setY(i,H(x,z)+0.035)}g.computeBoundingSphere();
    if(rep){t.repeat.set(fr.depth/rep,fr.w/rep)}
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));m.position.set((G.x0+G.x1)/2,0,(G.z0+G.z1)/2);add(grp,m)}
  // a fence along the front, with an optional gate gap in the middle; solids for the panels
  function fence(grp,G,fr,t,h,tileW,gate,alpha){const v=0.25;const segs=gate?[[0.3,fr.w/2-gate/2],[fr.w/2+gate/2,fr.w-0.3]]:[[0.3,fr.w-0.3]];
    for(const [a,b] of segs){const len=b-a;if(len<0.3)continue;const tt=t.clone();tt.needsUpdate=true;tt.repeat.set(len/tileW,1);
      const m=new THREE.Mesh(new THREE.PlaneGeometry(len,h),new THREE.MeshBasicMaterial({map:tt,transparent:!!alpha,alphaTest:alpha?0.3:0,side:THREE.DoubleSide}));
      const [x,z]=fr.W((a+b)/2,v);m.position.set(x,fr.y((a+b)/2,v)+h/2,z);m.rotation.y=fr.ry;add(grp,m);
      solids.push({x,z,hx:0.12,hz:len/2})}
    // posts at the ends and the gate
    const posts=gate?[0.3,fr.w/2-gate/2,fr.w/2+gate/2,fr.w-0.3]:[0.3,fr.w-0.3];
    for(const u of posts){const [x,z]=fr.W(u,v);const p=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,h+0.15,8),M(0x6d6d6d));p.position.set(x,fr.y(u,v)+(h+0.15)/2,z);add(grp,p,true,1.5)}}
  const boxAt=(grp,fr,u,v,w,h,d,c,lift,ryExtra)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(d,h,w),M(c));const [x,z]=fr.W(u,v);m.position.set(x,fr.y(u,v)+(lift||0)+h/2,z);if(ryExtra)m.rotation.y=ryExtra;return add(grp,m,true,1.04)};
  const cylAt=(grp,fr,u,v,r,h,c,lift,horiz)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,12),M(c));const [x,z]=fr.W(u,v);m.position.set(x,fr.y(u,v)+(lift||0)+(horiz?r:h/2),z);if(horiz){m.rotation.x=Math.PI/2}return add(grp,m,true,1.08)};
  const solidAt=(fr,u,v,hu,hv)=>{const [x,z]=fr.W(u,v);solids.push({x,z,hx:hv,hz:hu})};
  const sign=(grp,fr,u,v,w,h,lift,draw)=>{const t=tex(Math.round(w*160),Math.round(h*160),draw);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));
    const [x,z]=fr.W(u,v);m.position.set(x,fr.y(u,v)+lift+h/2,z);m.rotation.y=fr.ry;add(grp,m);return m};
  const txt=(g,s,x,y,size,col,bold)=>{g.fillStyle=col;g.font=(bold?'bold ':'')+size+'px Nunito, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)};
  // ---------- textures ----------
  const dirtT=tex(256,256,(g,w,h)=>{g.fillStyle='#b58f63';g.fillRect(0,0,w,h);const r=seeded(7);for(let i=0;i<260;i++){g.fillStyle=r()<0.5?'rgba(90,64,40,.35)':'rgba(230,210,170,.35)';g.beginPath();g.arc(r()*w,r()*h,1+r()*4,0,7);g.fill()}
    g.strokeStyle='rgba(80,56,34,.4)';g.lineWidth=3;for(let i=0;i<10;i++){g.beginPath();const x=r()*w,y=r()*h;g.moveTo(x,y);g.lineTo(x+20+r()*30,y+r()*8);g.stroke()}},true);
  const rubberT=tex(256,256,(g,w,h)=>{g.fillStyle='#7fb3cf';g.fillRect(0,0,w,h);g.fillStyle='#d9755f';g.beginPath();g.arc(70,80,46,0,7);g.fill();g.fillStyle='#f2d35c';g.beginPath();g.arc(190,180,40,0,7);g.fill();
    g.fillStyle='#9fd18a';g.fillRect(150,30,70,50);g.strokeStyle='rgba(26,26,26,.5)';g.lineWidth=3;g.strokeRect(150,30,70,50);g.beginPath();g.arc(70,80,46,0,7);g.stroke();g.beginPath();g.arc(190,180,40,0,7);g.stroke()},true);
  const weedT=tex(256,256,(g,w,h)=>{g.fillStyle='#a8b27a';g.fillRect(0,0,w,h);const r=seeded(11);for(let i=0;i<14;i++){g.fillStyle='rgba(181,143,99,.8)';g.beginPath();g.ellipse(r()*w,r()*h,10+r()*26,6+r()*14,r()*3,0,7);g.fill()}
    g.strokeStyle='rgba(80,100,50,.7)';g.lineWidth=2;for(let i=0;i<220;i++){const x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-0.5)*6,y-6-r()*8);g.stroke()}},true);
  const soilT=tex(256,256,(g,w,h)=>{g.fillStyle='#c9b48e';g.fillRect(0,0,w,h);const r=seeded(13);for(let i=0;i<200;i++){g.fillStyle='rgba(120,96,64,.3)';g.beginPath();g.arc(r()*w,r()*h,1+r()*3,0,7);g.fill()}},true);
  const plyT=tex(256,192,(g,w,h)=>{g.fillStyle='#d9b77e';g.fillRect(0,0,w,h);g.strokeStyle='rgba(140,100,50,.35)';g.lineWidth=2;for(let y=8;y<h;y+=14){g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*0.3,y+4,w*0.6,y-4,w,y+2);g.stroke()}
    g.strokeStyle='#1a1a1a';g.lineWidth=5;g.strokeRect(2,2,w-4,h-4);g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke()},true);
  const chainT=tex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#8a8f94';g.lineWidth=3;for(let i=-w;i<w*2;i+=22){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();g.beginPath();g.moveTo(i,h);g.lineTo(i+h,0);g.stroke()}
    g.strokeStyle='#5d6166';g.lineWidth=6;g.beginPath();g.moveTo(0,4);g.lineTo(w,4);g.stroke()},true);
  const ironT=tex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#2c2c2c';g.fillRect(0,6,w,7);g.fillRect(0,h-16,w,7);for(let x=8;x<w;x+=20){g.fillRect(x,0,6,h);g.beginPath();g.moveTo(x-4,8);g.lineTo(x+3,-4);g.lineTo(x+10,8);g.fill()}},true);
  const picketT=tex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fbf8f0';g.strokeStyle='#1a1a1a';g.lineWidth=3;for(let x=6;x<w;x+=32){g.beginPath();g.moveTo(x,h);g.lineTo(x,22);g.lineTo(x+10,6);g.lineTo(x+20,22);g.lineTo(x+20,h);g.closePath();g.fill();g.stroke()}
    g.fillRect(0,50,w,10);g.strokeRect(-2,50,w+4,10);g.fillRect(0,96,w,10);g.strokeRect(-2,96,w+4,10)},true);
  // ---------- builders ----------
  F.build=(grp,G,fr)=>{
    ground(grp,G,fr,dirtT.clone(),3);
    fence(grp,G,fr,plyT,2.4,2.4,0,false);
    // the sign on the fence: a mini golf course is coming
    sign(grp,fr,fr.w*0.38,0.12,3.2,1.6,0.5,(g,w,h)=>{g.fillStyle='#2f6b4a';g.fillRect(0,0,w,h);g.strokeStyle='#1a1a1a';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
      txt(g,'COMING SOON',w/2,h*0.2,Math.round(h*0.14),'#f2d35c',true);txt(g,'SLOPE MINI GOLF',w/2,h*0.42,Math.round(h*0.15),'#fbf8f0',true);
      g.strokeStyle='#fbf8f0';g.lineWidth=8;g.beginPath();g.moveTo(w*0.5,h*0.86);g.lineTo(w*0.5,h*0.56);g.stroke();g.fillStyle='#c25b4a';g.beginPath();g.moveTo(w*0.5,h*0.56);g.lineTo(w*0.62,h*0.62);g.lineTo(w*0.5,h*0.68);g.fill();
      g.fillStyle='#fbf8f0';g.beginPath();g.arc(w*0.4,h*0.84,h*0.04,0,7);g.fill();g.fillStyle='#1a1a1a';g.beginPath();g.ellipse(w*0.5,h*0.88,w*0.06,h*0.025,0,0,7);g.fill()});
    sign(grp,fr,fr.w*0.78,0.12,1.4,0.7,1.0,(g,w,h)=>{g.fillStyle='#fbf8f0';g.fillRect(0,0,w,h);g.strokeStyle='#c25b4a';g.lineWidth=12;g.strokeRect(6,6,w-12,h-12);
      txt(g,'HARD HAT',w/2,h*0.36,Math.round(h*0.22),'#c25b4a',true);txt(g,'AREA',w/2,h*0.66,Math.round(h*0.22),'#c25b4a',true)});
    // dirt piles, the digger, pipes, a porta-potty, cones and scaffolding at the back
    const pile=(u,v,r,hh)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,8,0,Math.PI*2,0,Math.PI/2),M(0xa47c52));const [x,z]=fr.W(u,v);m.position.set(x,fr.y(u,v),z);m.scale.y=hh/r;add(grp,m,true,1.04)};
    pile(fr.w*0.25,fr.depth*0.55,1.6,1.3);pile(fr.w*0.35,fr.depth*0.7,1.1,0.9);
    {const u=fr.w*0.62,v=fr.depth*0.45;boxAt(grp,fr,u,v,1.4,0.5,2.2,0x3a3a3a,0);boxAt(grp,fr,u,v,1.3,1.1,1.6,0xf2c23a,0.5);boxAt(grp,fr,u+0.2,v+0.35,0.8,0.8,0.8,0xa9c4c0,1.6);
      const arm=boxAt(grp,fr,u,v-1.3,0.25,2.6,0.25,0xf2c23a,1.2);arm.rotation.z=G.nx>0?0.6:-0.6;arm.rotation.y=0;
      boxAt(grp,fr,u,v-2.3,0.7,0.5,0.6,0x6d6d6d,0.2);solidAt(fr,u,v,1.1,1.4)}
    for(let i=0;i<3;i++)cylAt(grp,fr,fr.w*0.15+i*0.42,fr.depth*0.3,0.2,2.6,0x9aa3ab,0,true);
    {const u=fr.w*0.88,v=fr.depth*0.75;boxAt(grp,fr,u,v,1.0,2.1,1.0,0x4f7fb0,0);boxAt(grp,fr,u,v,1.1,0.12,1.1,0x3d6690,2.1);solidAt(fr,u,v,0.55,0.55)}
    for(const [u,v] of [[fr.w*0.5,fr.depth*0.25],[fr.w*0.55,fr.depth*0.3],[fr.w*0.12,fr.depth*0.6]]){const m=new THREE.Mesh(new THREE.ConeGeometry(0.18,0.55,10),M(0xe8743a));const [x,z]=fr.W(u,v);m.position.set(x,fr.y(u,v)+0.28,z);add(grp,m,true,1.12)}
    {const v=fr.depth-1.2;const pipe=0x8a8f94;for(let i=0;i<=4;i++){const u=1+i*(fr.w-2)/4;cylAt(grp,fr,u,v,0.05,5.4,pipe);cylAt(grp,fr,u,v+1.0,0.05,5.4,pipe)}
      for(const lift of [1.8,3.6,5.3]){const m=new THREE.Mesh(new THREE.BoxGeometry(1.1,0.08,fr.w-1.6),M(0xc9a77a));const [x,z]=fr.W(fr.w/2,v+0.5);m.position.set(x,fr.y(fr.w/2,v+0.5)+lift,z);add(grp,m,true,1.03)}}
  };
  F.play=(grp,G,fr)=>{
    ground(grp,G,fr,rubberT.clone(),4);
    fence(grp,G,fr,ironT,1.2,1.2,2.2,true);
    // swings
    {const u=fr.w*0.25,v=fr.depth*0.45,hh=2.4,red=0xc25b4a;
      for(const du of [-1.6,1.6])for(const dv of [-0.7,0.7]){const m=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,hh*1.05,8),M(red));const [x,z]=fr.W(u+du,v+dv*0.5);m.position.set(x,fr.y(u,v)+hh/2,z);
        m.rotation.x=dv>0?0.28:-0.28;if(G.nx<0)m.rotation.x*=-1;m.rotation.order='YXZ';m.rotation.y=fr.ry;add(grp,m,true,1.4)}
      cylAt(grp,fr,u,v,0.07,3.4,red,hh-0.07,true);
      for(const du of [-0.6,0.6]){for(const dd of [-0.18,0.18]){const c=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,1.6,4),M(0x5d6166));const [x,z]=fr.W(u+du+dd,v);c.position.set(x,fr.y(u,v)+hh-0.8,z);add(grp,c)}
        boxAt(grp,fr,u+du,v,0.5,0.06,0.2,0x1a1a1a,hh-1.65)}
      solidAt(fr,u,v,1.8,0.5)}
    // slide: a tower, a ladder, the slide
    {const u=fr.w*0.7,v=fr.depth*0.5,t=1.5;
      for(const du of [-0.5,0.5])for(const dv of [-0.5,0.5])cylAt(grp,fr,u+du,v+dv,0.06,t+1.0,0x4f6fa0);
      boxAt(grp,fr,u,v,1.1,0.12,1.1,0xf2d35c,t);boxAt(grp,fr,u,v,1.15,0.6,0.05,0x4f6fa0,t+0.12);
      const sl=new THREE.Mesh(new THREE.BoxGeometry(0.7,0.08,2.6),M(0xf2d35c));const [sx,sz]=fr.W(u+1.6,v);sl.position.set(sx,fr.y(u,v)+t/2+0.05,sz);sl.rotation.x=0.58;sl.rotation.order='YXZ';sl.rotation.y=0;add(grp,sl,true,1.06);
      for(let k=0;k<5;k++)boxAt(grp,fr,u-0.75,v,0.6,0.05,0.08,0x4f6fa0,0.3*k+0.2);
      solidAt(fr,u,v,0.7,0.7)}
    // a spring rider and a bench
    {const u=fr.w*0.5,v=fr.depth*0.8;cylAt(grp,fr,u,v,0.12,0.5,0x6d6d6d);boxAt(grp,fr,u,v,0.35,0.45,0.8,0x9fd18a,0.5);boxAt(grp,fr,u,v,0.3,0.3,0.3,0x9fd18a,0.95)}
    {const u=fr.w*0.85,v=fr.depth*0.2;boxAt(grp,fr,u,v,1.6,0.08,0.45,0x8a5a33,0.45);boxAt(grp,fr,u,v+0.2,1.6,0.45,0.06,0x8a5a33,0.5);for(const du of [-0.7,0.7])boxAt(grp,fr,u+du,v,0.08,0.45,0.4,0x3a3a3a,0)}
    sign(grp,fr,fr.w/2+1.6,0.12,1.4,0.55,1.25,(g,w,h)=>{g.fillStyle='#2f6b4a';g.fillRect(0,0,w,h);g.strokeStyle='#1a1a1a';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);txt(g,'PLAYGROUND',w/2,h/2,Math.round(h*0.36),'#fbf8f0',true)});
  };
  F.open=(grp,G,fr)=>{
    ground(grp,G,fr,weedT.clone(),3);
    fence(grp,G,fr,chainT,2.0,1.0,1.4,true);
    sign(grp,fr,fr.w*0.25,0.08,1.2,0.6,1.0,(g,w,h)=>{g.fillStyle='#fbf8f0';g.fillRect(0,0,w,h);g.strokeStyle='#1a1a1a';g.lineWidth=8;g.strokeRect(4,4,w-8,h-8);txt(g,'NO DUMPING',w/2,h/2,Math.round(h*0.3),'#c25b4a',true)});
    // tires, a mattress, weeds
    for(const [u,v] of [[fr.w*0.3,fr.depth*0.5],[fr.w*0.36,fr.depth*0.55]]){const m=new THREE.Mesh(new THREE.TorusGeometry(0.32,0.13,8,16),M(0x2c2c2c));const [x,z]=fr.W(u,v);m.position.set(x,fr.y(u,v)+0.13,z);m.rotation.x=Math.PI/2;add(grp,m,true,1.05)}
    {const m=boxAt(grp,fr,fr.w*0.7,fr.depth*0.65,1.0,0.2,1.9,0xe9dcc6,0);m.rotation.z=0.12}
    const weed=tex(64,64,(g)=>{g.strokeStyle='#5f7a3a';g.lineWidth=4;g.lineCap='round';for(const [a,l] of [[-0.5,40],[-0.15,52],[0.2,46],[0.5,36]]){g.beginPath();g.moveTo(32,62);g.quadraticCurveTo(32+Math.sin(a)*20,40,32+Math.sin(a)*30,62-l);g.stroke()}});
    const wm=new THREE.MeshBasicMaterial({map:weed,transparent:true,alphaTest:0.3,side:THREE.DoubleSide});const r=seeded(5);
    for(let i=0;i<22;i++){const u=0.6+r()*(fr.w-1.2),v=0.8+r()*(fr.depth-1.6),s=0.4+r()*0.5;const [x,z]=fr.W(u,v);
      for(const a of [0,Math.PI/2]){const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),wm);m.position.set(x,fr.y(u,v)+s/2,z);m.rotation.y=a+r();add(grp,m)}}
  };
  F.garden=(grp,G,fr)=>{
    ground(grp,G,fr,soilT.clone(),3);
    fence(grp,G,fr,picketT,1.0,1.0,1.4,true);
    sign(grp,fr,fr.w/2+1.4,0.1,1.8,0.6,1.05,(g,w,h)=>{g.fillStyle='#fbf8f0';g.fillRect(0,0,w,h);g.strokeStyle='#5f7a3a';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);txt(g,'COMMUNITY GARDEN',w/2,h/2,Math.round(h*0.24),'#5f7a3a',true)});
    const r=seeded(9);
    for(let row=0;row<2;row++)for(let k=0;k<2;k++){const u=fr.w*(0.28+0.44*k),v=fr.depth*(0.35+0.32*row);
      boxAt(grp,fr,u,v,2.4,0.4,1.2,0x9b6a3f,0);boxAt(grp,fr,u,v,2.2,0.08,1.0,0x5e4a33,0.36);
      for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(0.16+r()*0.08,8,6),M([0x7d9459,0x9fd18a,0x6f8f3a][i%3]));const [x,z]=fr.W(u-0.9+i*0.36,v+(r()-0.5)*0.5);m.position.set(x,fr.y(u,v)+0.5,z);add(grp,m,true,1.1)}
      solidAt(fr,u,v,1.2,0.6)}
    // sunflowers along the back
    const flower=tex(64,64,(g)=>{g.fillStyle='#f2c23a';g.strokeStyle='#1a1a1a';g.lineWidth=2;for(let i=0;i<12;i++){const a=i/12*6.28;g.beginPath();g.ellipse(32+Math.cos(a)*16,32+Math.sin(a)*16,9,5,a,0,7);g.fill();g.stroke()}g.fillStyle='#6b4a2a';g.beginPath();g.arc(32,32,11,0,7);g.fill();g.stroke()});
    for(let i=0;i<5;i++){const u=1+i*(fr.w-2)/4,v=fr.depth-0.8;cylAt(grp,fr,u,v,0.04,1.8,0x5f7a3a);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flower,transparent:true,alphaTest:0.2}));const [x,z]=fr.W(u,v);s.position.set(x,fr.y(u,v)+1.9,z);s.scale.set(0.6,0.6,1);add(grp,s)}
  };
  // ---------- build every gap ----------
  for(const G of (globalThis.GAPS||[])){const grp=new THREE.Group();grp.name='gap-'+G.kind;const fr=frame(G);try{F[G.kind]&&F[G.kind](grp,G,fr)}catch(e){console.warn('gap',G.kind,e)}scene.add(grp);G.grp=grp}
  return {gaps:globalThis.GAPS||[]};
})();
globalThis.LOTFILL=LOTFILL;
