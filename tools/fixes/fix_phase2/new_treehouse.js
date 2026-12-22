  treehouse:{w:7,d:7,h:3.3,door:{side:'+x',c:0,hw:0.5},spawn:[0,1.2,0],build(R,api){const {PX,INK,rr,tex,planks,plane,card,group}=api;
  // PHASE 2 (fix_phase2): the treehouse starts bare: just a shoebox bed (owner, 21 Dec), and a lighter patch where a poster once hung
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
  // the shoebox bed (with a sock blanket) against the back wall, left of the window: the only furniture to start with
  card(2.0,0.9,tex(2.0,0.9,o=>{const {g,box,ink}=o;box(0.05,0.05,1.95,0.55,'#e6dcc6',5);
    box(0.05,0.55,1.95,0.68,'#d8cbb0',4);
    g.fillStyle='#c25b4a';g.fillRect(o.X(0.5),o.Y(0.85),o.X(1.4)-o.X(0.5),o.Y(0.5)-o.Y(0.85));
    for(let x=0.6;x<1.4;x+=0.18){g.fillStyle='#f5efe0';g.fillRect(o.X(x),o.Y(0.85),0.07*110,o.Y(0.5)-o.Y(0.85))}
    ink([[0.5,0.5],[0.5,0.85],[1.4,0.85],[1.4,0.5]],4);g.font='bold 18px Georgia, serif';g.fillStyle='#1a1a1a';g.fillText('SHOES',o.X(0.15),o.Y(0.2))}),[-1.9,0.45,-d/2+0.6],0);
  R.blocks.push([-2.95,-d/2,-0.85,-d/2+0.95]);R.bed=[-1.9,-d/2+1.2];
  R.api=api;if(globalThis.P2&&P2.decorate)P2.decorate(R);   // what you've bought for the place
  }},