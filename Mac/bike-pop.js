// Tape masks for a 360 × 120 tube. A seam falls at 0/120 and the broad
// faces are at 30 and 90. Only non-directional graphics wrap the far side.
function bikePop(c,s,part){
 const ink='#19172e',milk='#fff8e4'
 // Each recipe has five tubes (top, down, seat, fork, rear).
 // Each panel specifies the ground, graphic ink and stencil.
 const recipes={
  dots:['02d 31q 14x','31x 02d 24s','10s 23b','13d 42+','10d 32s'],
  wave:['02w 42s 13b','30b 02w 10d','02d 20w','10w 43+','10s 32w'],
  stars:['02* 14s 30v','31v 02* 13s','04s 23*','10* 34x','32* 10b'],
  petals:['02f 10s 40f','12f 02f 23d','40d 12f','10f 40x','13s 10f'],
  checker:['02c 34v 02c','20v 30c 02s','12s 30b','02c 12v','12v 02c'],
  bolt:['02z 32x 14s','23s 02z 31b','04z 10x','10z 34s','31+ 02z'],
  stripe:['02b 14+ 20w','20w 43s 10b','02+ 20b','13s 02b','20+ 14x'],
  flame:['02h 31c 12h','32h 02h 13s','10s 32h','13h 02c','02h 13b']
 }
 const swatches={
  dots:[s.frame,s.fork,s.accent,s.trim,milk],
  wave:[s.frame,s.fork,s.accent,s.grip,ink],
  stars:[s.frame,s.fork,s.accent,s.rear,milk],
  petals:[s.frame,s.fork,s.accent,s.rim,s.trim],
  checker:[s.frame,s.rear,s.accent,s.pedal,milk],
  bolt:[s.frame,s.fork,s.accent,s.rear,milk],
  stripe:[s.frame,s.fork,s.accent,s.rear,milk],
  flame:[s.frame,s.fork,s.accent,s.seat,milk]
 }
 const arr=recipes[s.pattern],palette=swatches[s.pattern]
 const index=['top','down','seat','fork','rear'].indexOf(part)
 c.save()
 c.fillStyle=part==='fork'?s.fork:part==='rear'?s.rear:s.frame
 c.fillRect(0,0,360,120)
 if(!arr||index<0){c.restore();return}
 const cuts=[[0,144,218,360],[0,82,252,360],[0,153,360],[0,217,360],[0,126,360]][index]
 const dot=(x,y,a)=>{c.beginPath();c.arc(x,y,a,0,Math.PI*2);c.fill()}
 const path=(points,width)=>{
  c.beginPath()
  for(let i=0;i<points.length;i+=2)i?c.lineTo(points[i],points[i+1]):c.moveTo(points[i],points[i+1])
  if(width){c.lineWidth=width;c.stroke()}else{c.closePath();c.fill()}
 }
 c.lineCap='round';c.lineJoin='round'
 arr[index].split(' ').forEach(([base,paint,mark],panel)=>{
  const width=cuts[panel+1]-cuts[panel],count=Math.max(1,Math.round(width/60)),span=width/count
  c.save();c.translate(cuts[panel],0)
  c.beginPath();c.rect(0,0,width,120);c.clip()
  c.fillStyle=palette[base];c.fillRect(0,0,width,120)
  c.fillStyle=c.strokeStyle=palette[paint]
  if(mark==='s'){
   // Stable flecks at every zoom, with a few heavy drops.
   let state=513+index*29+panel
   const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
   for(let i=0;i<width*.82;i++){
    const x=random()*width,y=5+random()*110
    dot(x,y,i%7?1+random()*2.2:4+random()*3)
    if(i%11===0)path([x,y,x+10,y-6],3)
   }
  }else if(mark==='b'||mark==='c'){
   const w=width/(2*count)
   for(let j=0;j<4;j++)for(let i=0;i<count;i++)c.fillRect((i*2+(mark==='c'?j%2:0))*w,j*30,w,30)
  }else for(const y of [30,90]){
   for(let i=0;i<count;i++){
    c.save();c.translate((i+.5)*span,y)
    if(mark==='d'){
     dot(-span*.18,0,14);dot(span*.26,-19,7);dot(span*.26,19,7)
    }else if(mark==='w'){
     c.beginPath();c.moveTo(-span/2,0)
     c.bezierCurveTo(-span*.34,-47,span*.34,47,span/2,0);c.lineWidth=13;c.stroke()
    }else if(mark==='*'){
     const pts=[]
     for(let j=0;j<10;j++){
      const a=j*Math.PI/5-1.52,b=j%2?10:24
      pts.push(b*Math.cos(a),b*Math.sin(a))
     }
     path(pts)
    }else if(mark==='f'){
     c.fillStyle=base==='1'?milk:palette[paint]
     for(let j=0;j<6;j++){dot(14,0,9);c.rotate(Math.PI/3)}
     c.fillStyle=base==='1'?s.accent:s.rim;dot(0,0,8)
    }else if(mark==='z')path([-27,7,6,-26,0,-8,28,-14,-7,26,-2,6])
    else if(mark==='h'){
     c.beginPath();c.moveTo(-span*.5,17);c.bezierCurveTo(-20,-17,0,1,5,-25)
     c.quadraticCurveTo(11,-13,4,-4);c.quadraticCurveTo(26,-14,span*.5,-21)
     c.quadraticCurveTo(20,21,-span*.5,17);c.fill()
    }else if(mark==='v')path([-14,-16,9,0,-14,16],11)
    else if(mark==='x')path([-17,16,-6,-17,18,13,-17,16],8)
    else if(mark==='+'){c.fillRect(-20,-6,40,12);c.fillRect(-6,-20,12,40)}
    else if(mark==='q'){
     c.beginPath();c.moveTo(-22,9);c.bezierCurveTo(-5,-37,1,36,22,-12);c.lineWidth=10;c.stroke()
    }
    c.restore()
   }
  }
  c.restore()
  if(panel){c.fillStyle=milk;c.fillRect(cuts[panel]-3,0,6,120)}
 })
 c.restore()
}
