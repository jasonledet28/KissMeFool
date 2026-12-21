  treehouse:{w:7,d:7,h:3.3,door:{side:'+x',c:0,hw:0.5},spawn:[0,1.2,0],build(R,api){const {PX,INK,rr,tex,planks,plane,card,group}=api;
  // PHASE 2 (fix_phase2): the treehouse starts bare: a shoe rack, a set of drawers, and a lighter patch where a poster once hung
  const WALL='#d9b27a',WALL2='#b88a52',FLOOR='#c8995c',FLOOR2='#9b6a37';
  const {w,d,h}=R;
  plane(w,d,tex(w,d,o=>planks(o,FLOOR,FLOOR2,true)),[0,0,0],0,-Math.PI/2);                       // bare floorboards
  plane(w,d,tex(w,d,o=>planks(o,'#c09060',FLOOR2,false)),[0,h,0],0,Math.PI/2);                   // ceiling
  // back wall (-z): the round window on the leaves (the pigeon on its sill), and the pale patch where a poster used to be
  plane(w,h,tex(w,h,o=>{planks(o,WALL,WALL2,false);const {g,X,Y,ink,disc}=o;
    disc(w/2,2.0,0.62,'#b9d6e6',6);
    g.save();g.beginPath();g.arc(X(w/2),Y(2.0),0.6*PX,0,Math.PI*2);g.clip();
    for(let i=0;i<26;i++){g.fillStyle=['#8ea567','#7d9459','#a3b77a'][i%3];g.beginPath();g.arc(X(w/2-0.7+rr()*1.4),Y(1.4+rr()*1.3),(0.14+rr()*0.16)*PX,0,Math.PI*2);g.fill()}
    g.restore();g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.arc(X(w/2),Y(2.0),0.62*PX,0,Math.PI*2);g.stroke();
    ink([[w/2-0.62,2.0],[w/2+0.62,2.0]],4);ink([[w/2,1.38],[w/2,2.62]],4);
    // the pale patch: sun-faded wall all around it, so it shows lighter; two nail holes and a scrap of tape
    const px0=w-2.35,px1=w-0.85,py0=1.15,py1=2.75;
    g.fillStyle='#ecd3a2';g.fillRect(X(px0),Y(py1),(px1-px0)*PX,(py1-py0)*PX);
    g.strokeStyle='rgba(120,80,40,.28)';g.lineWidth=3;g.strokeRect(X(px0),Y(py1),(px1-px0)*PX,(py1-py0)*PX);
    g.fillStyle=INK;for(const xx of [px0+0.12,px1-0.12]){g.beginPath();g.arc(X(xx),Y(py1-0.1),4,0,7);g.fill()}
    g.fillStyle='rgba(245,239,224,.85)';g.save();g.translate(X(px1-0.18),Y(py0+0.12));g.rotate(-0.5);g.fillRect(-14,-6,28,12);g.restore();
    // a grey pigeon on the window sill (placeholder drawing)
    const bx=w/2+0.3,by=1.42;g.fillStyle='#9aa0a6';g.strokeStyle=INK;g.lineWidth=4;
    g.beginPath();g.ellipse(X(bx),Y(by+0.16),0.2*PX,0.13*PX,0,0,7);g.fill();g.stroke();
    g.beginPath();g.arc(X(bx+0.17),Y(by+0.33),0.09*PX,0,7);g.fill();g.stroke();
    g.fillStyle='#e0a23a';g.beginPath();g.moveTo(X(bx+0.25),Y(by+0.34));g.lineTo(X(bx+0.34),Y(by+0.31));g.lineTo(X(bx+0.25),Y(by+0.28));g.closePath();g.fill();
    g.fillStyle=INK;g.beginPath();g.arc(X(bx+0.19),Y(by+0.35),4,0,7);g.fill();
    g.strokeStyle='#e0a23a';g.lineWidth=4;g.beginPath();g.moveTo(X(bx-0.04),Y(by+0.03));g.lineTo(X(bx-0.04),Y(by-0.03));g.moveTo(X(bx+0.06),Y(by+0.03));g.lineTo(X(bx+0.06),Y(by-0.03));g.stroke();
  }),[0,h/2,-d/2],0);
  plane(d,h,tex(d,h,o=>planks(o,WALL,WALL2,false)),[-w/2,h/2,0],Math.PI/2);                      // left wall: bare
  const doorT=tex(d,h,o=>{planks(o,WALL,WALL2,false);const {g,X,Y,box,disc}=o;    // right wall (+x): the way out
    box(d/2-0.55,0,d/2+0.55,2.1,'#6f8f7d',6);disc(d/2,1.45,0.2,'#f5efe0',4);
    g.fillStyle=INK;g.beginPath();g.arc(X(d/2-0.07),Y(1.5),5,0,7);g.arc(X(d/2+0.07),Y(1.5),5,0,7);g.fill();
    g.lineWidth=4;g.beginPath();g.arc(X(d/2),Y(1.46),0.11*PX,0.2*Math.PI,0.8*Math.PI);g.stroke();
    g.beginPath();g.arc(X(d/2+0.38),Y(1.0),6,0,7);g.fill();
    g.font='bold '+Math.round(0.2*PX)+'px Georgia, serif';g.textAlign='center';g.fillText('OUT',X(d/2),Y(2.3))});
  R.doorMesh=plane(d,h,doorT,[w/2,h/2,0],-Math.PI/2);
  plane(w,h,tex(w,h,o=>planks(o,WALL,WALL2,false)),[0,h/2,d/2],Math.PI);      // front wall (+z)
  // a set of drawers against the back wall, left of the window; a sock peeks out of the top drawer
  card(1.3,1.25,tex(1.3,1.25,o=>{const {g,box,X,Y}=o;box(0.05,0.03,1.25,1.12,'#9b6a37',5);box(0.0,1.08,1.3,1.2,'#8a5a33',4);
    for(const [y0,y1] of [[0.1,0.4],[0.44,0.74],[0.78,1.04]]){box(0.14,y0,1.16,y1,'#b57f4f',4);g.fillStyle=INK;g.beginPath();g.arc(X(0.65),Y((y0+y1)/2),6,0,7);g.fill()}
    g.fillStyle='#c25b4a';g.fillRect(X(0.85),Y(1.06),0.16*PX,0.1*PX);g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(X(0.85),Y(1.06),0.16*PX,0.1*PX);
    g.font='bold '+Math.round(0.1*PX)+'px Georgia, serif';g.fillStyle=INK;g.textAlign='center';g.fillText('SOCKS',X(0.65),Y(0.93))}),[-2.0,0.625,-d/2+0.45],0);
  R.blocks.push([-2.75,-d/2,-1.25,-d/2+0.8]);R.drawers=[-2.0,-d/2+0.9];
  // a shoe rack against the back wall, right of the window: two slatted shelves, empty
  card(1.5,0.75,tex(1.5,0.75,o=>{const {g,box,ink}=o;box(0.05,0.0,0.15,0.72,'#8a5a33',4);box(1.35,0.0,1.45,0.72,'#8a5a33',4);
    for(const y of [0.18,0.5])for(let k=0;k<3;k++)box(0.15,y+k*0.04,1.35,y+k*0.04+0.025,'#b57f4f',2);
    ink([[0.1,0.72],[1.4,0.72]],4)}),[1.7,0.375,-d/2+0.4],0);
  R.blocks.push([0.95,-d/2,2.45,-d/2+0.7]);R.rack=[1.7,-d/2+0.8];
  R.api=api;if(globalThis.P2&&P2.decorate)P2.decorate(R);   // what you've bought for the place
  }},