function street(o){
  const N=256, c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');
  let s=20261219;const R=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
  const wrap=(fn,px,py)=>{for(const dx of [-N,0,N])for(const dy of [-N,0,N])fn(px+dx,py+dy)};
  x.fillStyle=o.base;x.fillRect(0,0,N,N);
  for(let i=0;i<o.patches;i++){const px=R()*N,py=R()*N,r=12+R()*30,dark=R()<0.62;      // soft patches of wear
    wrap((a,b)=>{const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,dark?'rgba(80,80,80,0.22)':'rgba(248,248,246,0.24)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a-r,b-r,2*r,2*r)},px,py)}
  x.globalAlpha=o.hatch/100;x.lineWidth=0.8;
  for(let k=-N;k<2*N;k+=12){x.strokeStyle='rgba(26,26,26,'+(0.08+R()*0.09).toFixed(2)+')';   // fine diagonal hatch
    wrap((a,b)=>{x.beginPath();x.moveTo(a,b+N);x.lineTo(a+N,b);x.stroke()},k,0)}
  x.globalAlpha=1;for(let i=0;i<o.grain;i++){const px=R()*N,py=R()*N,r=0.45+R()*0.85;x.fillStyle='rgba(26,26,26,'+(0.10+R()*0.16).toFixed(2)+')';   // ink stipple, lighter
    wrap((a,b)=>{x.beginPath();x.arc(a,b,r,0,TAU);x.fill()},px,py)}
  for(let i=0;i<240;i++){const px=R()*N,py=R()*N;x.fillStyle='rgba(255,252,244,'+(0.35+R()*0.3).toFixed(2)+')';   // pale grit
    wrap((a,b)=>{x.fillRect(a,b,1,1)},px,py)}
  x.strokeStyle='rgba(26,26,26,0.45)';x.lineWidth=0.9;
  for(let i=0;i<o.cracks;i++){let px=R()*N,py=R()*N;const L=18+R()*22;   // a few cracks
    wrap((a,b)=>{x.beginPath();x.moveTo(a,b);for(let j=1;j<=6;j++)x.lineTo(a+j*L/6+(R()-0.5)*4,b+(R()-0.5)*6+j*0.6);x.stroke()},px,py)}
  return c
}
function grass(o){
  const S=512,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
  let sd=20261220;const R=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};
  const wrap=(px,py,r,f)=>{for(const ox of [-S,0,S])for(const oy of [-S,0,S]){if(px+ox<-r||px+ox>S+r||py+oy<-r||py+oy>S+r)continue;f(px+ox,py+oy)}};
  x.fillStyle=o.base;x.fillRect(0,0,S,S);
  // soft patches, lighter and darker (several passes of big faint blobs)
  for(let i=0;i<o.patches;i++){const px=R()*S,py=R()*S,r=30+R()*70,light=R()<0.5;
    wrap(px,py,r,(X,Y)=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,light?'rgba(240,226,140,0.35)':'rgba(150,150,70,0.28)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(X-r,Y-r,2*r,2*r)})}
  // grass strokes: short slanted blades in olives and golds
  const blades=['rgba(128,135,58,0.55)','rgba(110,120,50,0.5)','rgba(170,160,70,0.5)','rgba(95,100,45,0.45)','rgba(205,190,100,0.5)'];
  x.lineCap='round';
  for(let i=0;i<o.blades;i++){const px=R()*S,py=R()*S,L=3+R()*7,a=-Math.PI/2+(R()-0.5)*0.9;x.strokeStyle=blades[i%blades.length];x.lineWidth=1+R()*1.2;
    wrap(px,py,L,(X,Y)=>{x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(a)*L*0.5+(R()-0.5)*2,Y+Math.sin(a)*L*0.5,X+Math.cos(a)*L,Y+Math.sin(a)*L);x.stroke()})}
  // One round stroke, printed into the grass so it fades with the ground.
 for(let i=0;i<o.tufts;i++){
  const px=R()*S,py=R()*S,r=4+R()*4
  x.strokeStyle=o.ink+'50';x.lineWidth=1.6
  wrap(px,py,10,(X,Y)=>{x.beginPath();x.moveTo(X-r,Y);x.quadraticCurveTo(X,Y-r*1.3,X+r,Y);x.stroke()})
 }
 // pale highlights and a light dust of dark specks, so it still reads as the drawing's stipple
  for(let i=0;i<900;i++){x.fillStyle=R()<0.5?'rgba(255,248,210,0.5)':'rgba(26,26,26,'+(0.12+R()*0.18).toFixed(2)+')';x.fillRect(R()*S,R()*S,1.6,1.6)}
  return c
}
function sidewalk(o){
  const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d');
  x.fillStyle=o.base; x.fillRect(0,0,128,128);
  let s=20231; const R=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};
  x.globalAlpha=o.strength/100;for(let i=0;i<o.grain;i++){ x.fillStyle='rgba(26,26,26,'+(0.05+R()*0.12).toFixed(2)+')'; x.fillRect(R()*128,R()*128,o.size/10,o.size/10); }
  return c
}
function water(o=defaults.water,rr){
 let sd=7
 if(!rr)rr=()=>{sd=sd*16807%2147483647;return (sd-1)/2147483646}
 const canvasTex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c}
  const waveMarks=(g,W,Hh,n,col,lw,sz)=>{g.strokeStyle=col;g.lineWidth=lw;g.lineCap='round';
    for(let i=0;i<n;i++){const x=rr()*W,y=rr()*Hh,w=sz*(0.6+rr()*0.8);g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w/2,y-w*0.45,x,y);g.quadraticCurveTo(x+w/2,y-w*0.45,x+w,y);g.stroke();
      for(const dx of [-W,W])for(const dy of [-Hh,Hh,0]){if(x+dx<-w||x+dx>W+w)continue}}};
  const baseT=canvasTex(256,256,(g,W,Hh)=>{g.fillStyle=o.base;g.fillRect(0,0,W,Hh);
    for(let i=0;i<900;i++){g.fillStyle='rgba(26,60,70,'+(rr()*0.07).toFixed(3)+')';g.fillRect(rr()*W,rr()*Hh,1+rr()*2,1+rr()*2)}
    waveMarks(g,W,Hh,o.waves,o.ink,o.weight/10,14)});
  const inkT=canvasTex(256,256,(g,W,Hh)=>{waveMarks(g,W,Hh,Math.round(o.marks*.47),'rgba(26,26,26,0.55)',2.5,12);waveMarks(g,W,Hh,Math.round(o.marks*.53),'rgba(255,255,255,0.7)',2.5,10)});
return [baseT,inkT]}
function puddle(o){
 const c=document.createElement('canvas');c.width=256;c.height=160;const g=c.getContext('2d')
 g.beginPath();g.moveTo(30,80);g.bezierCurveTo(20,30,90,18,140,26);g.bezierCurveTo(200,14,246,50,232,88);g.bezierCurveTo(224,128,170,146,120,138);g.bezierCurveTo(70,148,36,120,30,80);g.closePath();
    g.fillStyle=o.base;g.globalAlpha=o.opacity/100;g.fill();g.lineWidth=o.weight;g.strokeStyle=o.ink;g.globalAlpha=1;if(o.weight)g.stroke();
    g.strokeStyle=o.shine;g.globalAlpha=o.glint/100;g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(80,60);g.quadraticCurveTo(110,48,140,52);g.stroke();g.beginPath();g.moveTo(160,96);g.lineTo(184,92);g.stroke();return c}
