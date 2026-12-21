  treehouse:{w:7,d:7,h:3.3,door:{side:'+x',c:0,hw:0.5},spawn:[0,1.2,0],build(R,api){const {PX,INK,rr,tex,planks,plane,card,group}=api;
  const WALL='#d9b27a',WALL2='#b88a52',FLOOR='#c8995c',FLOOR2='#9b6a37';
  const {w,d,h}=R;
  // floor and its striped rug
  plane(w,d,tex(w,d,o=>{planks(o,FLOOR,FLOOR2,true);const {g,X,Y}=o;const cx=w/2,cy=d/2;
    for(const [r,c] of [[1.5,'#c25b4a'],[1.25,'#e9d29a'],[1.0,'#6f8f7d'],[0.75,'#e9d29a'],[0.5,'#c25b4a']]){g.fillStyle=c;g.beginPath();g.ellipse(X(cx),Y(cy),r*1.3*PX,r*PX,0,0,Math.PI*2);g.fill()}
    g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.ellipse(X(cx),Y(cy),1.5*1.3*PX,1.5*PX,0,0,Math.PI*2);g.stroke()}),[0,0,0],0,-Math.PI/2);
  // ceiling
  plane(w,d,tex(w,d,o=>planks(o,'#c09060',FLOOR2,false)),[0,h,0],0,Math.PI/2);
  // back wall (-z): the round window on the leaves, the shelf, the smiley picture
  plane(w,h,tex(w,h,o=>{planks(o,WALL,WALL2,false);const {g,X,Y,ink,box,disc}=o;
    disc(w/2,2.0,0.62,'#b9d6e6',6);                                        // sky
    g.save();g.beginPath();g.arc(X(w/2),Y(2.0),0.6*PX,0,Math.PI*2);g.clip();
    for(let i=0;i<26;i++){g.fillStyle=['#8ea567','#7d9459','#a3b77a'][i%3];g.beginPath();g.arc(X(w/2-0.7+rr()*1.4),Y(1.4+rr()*1.3),(0.14+rr()*0.16)*PX,0,Math.PI*2);g.fill()}
    g.restore();g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.arc(X(w/2),Y(2.0),0.62*PX,0,Math.PI*2);g.stroke();
    ink([[w/2-0.62,2.0],[w/2+0.62,2.0]],4);ink([[w/2,1.38],[w/2,2.62]],4);
    box(0.6,1.9,2.2,1.98,'#9b6a37',4);                                       // the shelf, with books
    [['#c25b4a',0.18],['#6f8f7d',0.22],['#e7b739',0.16],['#4f6fa0',0.2],['#c25b4a',0.14]].reduce((x,[c,wd])=>{box(x,1.98,x+wd,1.98+0.32+rr()*0.12,c,3);return x+wd+0.02},0.7);
    box(w-2.1,1.55,w-0.9,2.45,'#f0e6cc',6);disc(w-1.5,2.0,0.28,'#f5efe0',4);   // a framed smiley
    g.fillStyle=INK;g.beginPath();g.arc(X(w-1.6),Y(2.07),5,0,7);g.arc(X(w-1.4),Y(2.07),5,0,7);g.fill();
    g.lineWidth=4;g.beginPath();g.arc(X(w-1.5),Y(2.02),0.15*PX,0.2*Math.PI,0.8*Math.PI);g.stroke()}),[0,h/2,-d/2],0);
  // side walls
  plane(d,h,tex(d,h,o=>{planks(o,WALL,WALL2,false);const {g,X,Y,ink,box}=o;     // left wall (-x): the lamp on a little table
    box(d/2-0.5,0,d/2+0.5,0.7,'#9b6a37',4);ink([[d/2,0.7],[d/2,1.25]],5);
    g.fillStyle='#e7b739';g.beginPath();g.moveTo(X(d/2-0.35),Y(1.25));g.lineTo(X(d/2+0.35),Y(1.25));g.lineTo(X(d/2+0.2),Y(1.6));g.lineTo(X(d/2-0.2),Y(1.6));g.closePath();g.fill();
    g.strokeStyle=INK;g.lineWidth=4;g.stroke()}),[-w/2,h/2,0],Math.PI/2);
  const doorT=tex(d,h,o=>{planks(o,WALL,WALL2,false);const {g,X,Y,box,disc}=o;    // right wall (+x): the way out
    box(d/2-0.55,0,d/2+0.55,2.1,'#6f8f7d',6);disc(d/2,1.45,0.2,'#f5efe0',4);
    g.fillStyle=INK;g.beginPath();g.arc(X(d/2-0.07),Y(1.5),5,0,7);g.arc(X(d/2+0.07),Y(1.5),5,0,7);g.fill();
    g.lineWidth=4;g.beginPath();g.arc(X(d/2),Y(1.46),0.11*PX,0.2*Math.PI,0.8*Math.PI);g.stroke();
    g.beginPath();g.arc(X(d/2+0.38),Y(1.0),6,0,7);g.fill();
    g.font='bold '+Math.round(0.2*PX)+'px Georgia, serif';g.textAlign='center';g.fillText('OUT',X(d/2),Y(2.3))});
  R.doorMesh=plane(d,h,doorT,[w/2,h/2,0],-Math.PI/2);
  plane(w,h,tex(w,h,o=>planks(o,WALL,WALL2,false)),[0,h/2,d/2],Math.PI);      // front wall (+z)
  // the shoebox bed with a sock blanket, standing against the back wall
  const bed=card(2.0,0.9,tex(2.0,0.9,o=>{const {g,box,ink}=o;box(0.05,0.05,1.95,0.55,'#e6dcc6',5);   // the box
    box(0.05,0.55,1.95,0.68,'#d8cbb0',4);                                                          // its lid edge
    g.fillStyle='#c25b4a';g.fillRect(o.X(0.5),o.Y(0.85),o.X(1.4)-o.X(0.5),o.Y(0.5)-o.Y(0.85));        // the sock
    for(let x=0.6;x<1.4;x+=0.18){g.fillStyle='#f5efe0';g.fillRect(o.X(x),o.Y(0.85),0.07*110,o.Y(0.5)-o.Y(0.85))}
    ink([[0.5,0.5],[0.5,0.85],[1.4,0.85],[1.4,0.5]],4);g.font='bold 18px Georgia, serif';g.fillStyle='#1a1a1a';g.fillText('SHOES',o.X(0.15),o.Y(0.2))}),[-1.9,0.45,-d/2+0.6],0);

  }},