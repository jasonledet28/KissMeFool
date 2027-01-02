// Art in travel direction. Let the color blocks at both deck ends peek out
// around the rider's sneakers, then echo those blocks on the sidewall.
const scooterMasks=[
 ['Curb Cut','curb','#ffe130','#1c2438','#ed4934','#202132'],
 ['Air Letter','mail','#ffe9bf','#2354b8','#e43e42','#2354b8'],
 ['Water Slide','slide','#103d64','#23b6cc','#ff875c','#97f3df'],
 ['Cherry Pits','pit','#b62e43','#492242','#ff9a85','#ffedc7'],
 ['Lozenge','sweet','#a688ec','#352474','#ff548b','#fff2a9'],
 ['Flyover','bridge','#142d3b','#ff7a29','#f0d494','#ff712f'],
 ['Half Slice','slice','#ff625c','#164e45','#96df80','#fff4bc'],
 ['Afterimage','echo','#23233c','#ef5786','#f467ae','#70f1eb'],
 ['Sprout Club','shoot','#096850','#efa224','#ffbf34','#cff89d'],
 ['Punch Card','ticket','#ffd477','#472244','#f16d43','#442a50']
].map(([name,id,frame,grip,trim,accent])=>({name,pattern:'mask-'+id,frame,grip,trim,accent}))

function paintScooterMask(c,s,part){
 const {frame:f,grip:g,trim:t,accent:a}=s
 const edge=part==='edge',stem=part==='stem'
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const disk=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()}
 const shape=(d,color)=>{c.fillStyle=color;c.fill(new Path2D(d))}
 const line=(d,color,w)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d))}
 const times=(n,w,draw)=>{
  for(let i=0;i<n;i++){
   c.save();c.translate(i*w,0);draw(i);c.restore()
  }
 }
 c.save()
 rect(0,0,360,edge?30:stem?108:90,f)
 c.lineCap='round';c.lineJoin='round'
 for(const y of stem?[27,81]:edge?[15]:[45]){
  c.save();c.translate(0,y);c.scale(1,edge?1/3:stem?.6:1)
  c.beginPath();c.rect(0,-45,360,90);c.clip()
  switch(s.pattern){
   case 'mask-curb':
    if(edge)times(8,45,()=>shape('M-13 45L17 -45H38L8 45Z',a))
    else{
     shape('M0 -45H94L42 45H0ZM360 45H266L318 -45H360Z',t)
     times(5,51,()=>shape('M74 36L116 -36H142L100 36Z',a))
     if(stem)rect(0,-45,86,90,a)
    }
    break
   case 'mask-mail':
    if(!stem){
     for(const side of [1,-1]){
      c.save();c.scale(1,side)
      times(12,30,i=>shape('M-6 45L6 24H23L11 45Z',i%2?a:t))
      c.restore()
     }
    }
    if(!edge){
     const letter=()=>{rect(-36,-29,72,58,a);rect(-30,-23,60,46,f);line('M-32 -24L0 0 32 -24',a,6);disk(0,3,10,t)}
     if(stem)times(4,90,i=>{c.translate(45,0);if(i%2)letter();else{rect(-45,-45,90,90,t);disk(0,0,14,f)}})
     else{c.translate(180,0);letter()}
    }
    break
   case 'mask-slide':
    if(edge)rect(0,-14,360,28,g)
    line('M-12 -23H67C123 -23 106 22 162 22H190C255 22 219 -23 286 -23H372',a,stem?35:26)
    if(!edge){line('M-8 5H56Q83 5 102 36M256 31Q267 5 294 5H369',t,12);disk(180,-20,15,t)}
    break
   case 'mask-pit':
    rect(0,-45,360,90,g)
    if(edge)times(6,60,i=>disk(30,0,18,i%2?t:a))
    else{
     times(stem?6:4,stem?60:90,i=>{
      const x=stem?30:45
      disk(x,0,x-3,i%2?t:f);disk(x,0,x*.55,a);disk(x,0,x*.24,g)
      if(!stem)line('M45 -11Q48 -32 73 -39',g,6)
     })
    }
    break
   case 'mask-sweet':
    times(edge?6:4,edge?60:90,i=>{
     c.translate(edge?30:45,0);c.rotate(edge?0:i%2?.49:-.49)
     const half=edge?10:20
     line('M-'+half+' 0H'+half,g,edge?38:43)
     line('M-'+half+' 0H'+half,a,edge?26:32)
     line('M-'+half+' 0H-5',t,edge?26:32)
    })
    break
   case 'mask-bridge':
    if(edge){rect(0,-45,360,90,a);times(8,45,()=>rect(0,-45,11,90,f))}
    else{
     times(stem?4:3,stem?90:120,()=>{
      const w=stem?90:120
      line('M0 28Q'+w/2+' -72 '+w+' 28',a,17)
      rect(w/2-5,-21,10,51,t)
     })
     rect(0,23,360,12,t)
    }
    break
   case 'mask-slice':
    if(edge){rect(0,-45,360,90,g);rect(0,-28,360,25,t)}
    else times(stem?6:4,stem?60:90,i=>{
     const x=stem?30:45
     c.translate(x,0);if(i%2)c.rotate(Math.PI)
     line('M-'+(x-5)+' -7Q0 74 '+(x-5)+' -7',g,12)
     line('M-'+(x-6)+' -10Q0 60 '+(x-6)+' -10',t,9)
     times(3,13,j=>disk(-13,j===1?-9:-20,5,g))
    })
    break
   case 'mask-echo':
    times(3,120,()=>{
     for(const [x,col] of [[45,t],[66,a]]){
      c.translate(x,0)
      if(edge)rect(-17,-45,26,90,col)
      else shape('M-35 38L-3 -12 15 12 34 -37H6L-5 -17 -16 -37 -47 38Z',col)
      c.translate(-x,0)
     }
    })
    break
   case 'mask-shoot':
    if(edge)times(12,30,i=>disk(15,0,i%2?11:19,i%2?t:a))
    else{
     line('M-5 0H365',a,6)
     times(6,60,i=>{
      if(i%2)c.scale(1,-1)
      shape('M6 0Q12 -45 55 -34Q48 0 6 0',i%3?a:t)
      if(!stem)line('M18 -7L38 -23',f,4)
      disk(26,20,10,i%3?t:a)
     })
    }
    break
   case 'mask-ticket':
    rect(0,-45,360,90,t)
    rect(0,-34,360,68,f)
    times(12,30,()=>{disk(15,-45,9,g);disk(15,45,9,g)})
    if(edge)rect(0,-13,360,26,g)
    else times(12,30,i=>{
     if(i===1||i===10)disk(15,0,15,t)
     else rect(7,-23,i%3?9:18,46,a)
    })
    break
  }
  c.restore()
 }
 c.restore()
}
