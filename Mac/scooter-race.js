// Race plates and track markings. The post repeats on the two broad faces.
const scooterRace=[
 ['Pole Position','pole','d92732 1d2340 ffb833 fff3cf'],
 ['Velodrome','oval','0a4a63 20bda7 ff9d36 fef0be'],
 ['Photo Finish','finish','191825 ff6185 ff6185 fff4db'],
 ['Pit Crew','pitcrew','e5ea36 181b24 2e54ad 181b24'],
 ['Switchback','switch','4a2b79 282043 ed7599 ffc066'],
 ['Bank Shot','bank','f78b3d 123852 166a91 fff1b7'],
 ['Go Light','lights','162135 37db93 f75342 ffc83e'],
 ['Drag Strip','drag','185fc5 172146 f7682a ffe851'],
 ['Hot Lap','lap','ffdc54 bd213c f45036 312637'],
 ['Winner Circle','wreath','20533d 102e32 e79e39 fff2a8'],
 ['Vert Wall','vert','f68bb2 34244b ffefdd 34244b'],
 ['Speed Trap','speed','163242 ff634a 3cc6ae ffffcc'],
 ['Slalom Run','cone','3a3571 ffa33c ff7436 fff4dd'],
 ['Tail Whip','whip','bdf146 272537 e04776 272537'],
 ['Grandstand','podium','813457 33193c f28b45 ffe4a4']
].map(([name,id,colors])=>{
 const [frame,grip,trim,accent]=colors.split(' ').map(color=>'#'+color)
 return {name,pattern:'race-'+id,frame,grip,trim,accent}
})

function paintRace(c,s,part){
 const {frame:f,grip:g,trim:t,accent:a}=s
 const edge=part==='edge',post=part==='stem'
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const disk=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()}
 const fill=(d,col)=>{c.fillStyle=col;c.fill(new Path2D(d))}
 const draw=(d,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(d))}
 const repeat=(count,offset,step,paint)=>{
  for(let j=0;j<count;j++){c.save();c.translate(offset+j*step,0);paint(j);c.restore()}
 }
 const checks=(x,n,col)=>{
  for(let i=0;i<n;i++)for(let j=0;j<4;j++)if((i+j)%2===0)rect(x+i*22.5,-45+j*22.5,22.5,22.5,col)
 }
 const star=(x,y,r,col)=>{
  c.save();c.translate(x,y);c.scale(r/20,r/20)
  fill('M0 -20L6 -6 21 -6 9 4 13 19 0 11 -13 19 -9 4 -21 -6 -6 -6Z',col)
  c.restore()
 }
 c.save()
 rect(0,0,360,edge?30:post?108:90,f)
 c.lineCap='round';c.lineJoin='round'
 for(const y of post?[27,81]:edge?[15]:[45]){
  c.save();c.translate(0,y);c.scale(1,edge?1/3:post?.6:1)
  c.beginPath();c.rect(0,-45,360,90);c.clip()
  switch(s.pattern){
   case 'race-pole':
    rect(0,-18,360,36,t);rect(0,-9,360,18,g)
    repeat(post?3:1,post?60:180,120,()=>{
     disk(0,0,41,g);disk(0,0,35,a)
     fill('M-17 -23H21V-11L-1 25H-17L5 -10H-17Z',f)
    })
    break
   case 'race-oval':
    if(post){rect(0,-45,65,90,t);rect(295,-45,65,90,g)}
    repeat(post?2:1,post?90:180,180,()=>{
     const p=post?47:135
     for(const [r,col] of [[33,a],[19,g]]){
      draw('M-'+p+' -'+r+'H'+p+'a'+r+' '+r+' 0 0 1 0 '+2*r+'H-'+p+'a'+r+' '+r+' 0 0 1 0 -'+2*r,col,9)
     }
     rect(-7,-43,14,36,t)
    })
    break
   case 'race-finish':
    checks(0,16,a)
    if(edge)rect(0,-8,360,16,t)
    else{
     fill('M88 45L145 -45H274L217 45Z',t)
     fill('M135 28L179 -27H220L177 28Z',f)
     star(178,0,18,a)
    }
    break
   case 'race-pitcrew':
    rect(0,-45,360,19,t);rect(0,26,360,19,t)
    repeat(post?4:3,post?45:60,post?90:120,()=>{
     disk(0,0,35,a);disk(0,0,24,f)
     fill('M-15 6V-7L0 -16 15 -7V6L0 16Z',g)
    })
    break
   case 'race-switch':
    for(let i=0;i<3;i++){
     c.save();c.translate(0,17*i-17)
     draw('M-5 -15H69Q88 -15 96 0T125 15H204Q224 15 232 0T260 -15H365',i===1?t:a,10)
     c.restore()
    }
    if(!edge){disk(42,20,13,t);disk(313,20,13,t)}
    break
   case 'race-bank':
    rect(0,-45,360,90,t)
    repeat(5,0,72,i=>{
     fill('M0 45V-45H72Q72 45 0 45Z',i%2?a:f)
     disk(24,-17,13,g)
    })
    break
   case 'race-lights':
    repeat(post?2:1,post?90:180,180,()=>{
     const gap=post?55:90
     draw('M-'+gap+' 0H'+gap,'#0b0d18',post?60:83)
     repeat(3,-gap,gap,j=>{disk(0,0,post?21:32,[t,a,g][j]);if(!edge)disk(-6,-8,6,'#fff8dd')})
    })
    break
   case 'race-drag':
    repeat(3,0,13,j=>{
     const y=27*j-27
     rect(0,y-6,237+j*26,12,a)
     rect(32+j*34,y-6,16,12,f)
    })
    fill('M135 -45H281L360 0 281 45H135L257 0Z',t)
    fill('M269 -32L337 0 269 32 291 0Z',a)
    break
   case 'race-lap':
    rect(0,-26,360,52,g)
    repeat(post?5:3,post?36:60,post?72:120,i=>{
     if(i%2)star(0,0,21,f)
     else{
      disk(0,0,35,a);disk(0,0,25,f)
      draw('M-11 -7L0 -14V15M-10 15H10',g,8)
     }
    })
    break
   case 'race-wreath':
    repeat(2,0,360,i=>{
     if(i)c.scale(-1,1)
     rect(0,-4,134,8,t)
     repeat(4,8,31,()=>fill('M0 0Q-1 -27 26 -32Q27 -8 0 0M0 0Q1 32 26 33Q28 6 0 0Z',a))
    })
    disk(180,0,40,g);star(180,0,32,t)
    break
   case 'race-vert':
    fill('M0 -45H46Q46 19 113 19H247Q314 19 314 -45H360V45H0Z',a)
    draw('M68 -45Q68 0 118 0H242Q292 0 292 -45',t,9)
    repeat(3,140,40,j=>disk(0,-24,10,j===1?a:t))
    break
   case 'race-speed':
    repeat(3,60,120,i=>{
     if(i%2)c.rotate(Math.PI)
     c.translate(0,24)
     draw('M-50 0A50 50 0 0 1 50 0',t,14)
     for(let j=0;j<5;j++){
      c.save();c.rotate((j-2)*Math.PI/5)
      rect(-3,-57,6,15,a);c.restore()
     }
     fill('M-9 -6L43 -36 6 8Z',g);disk(0,0,10,a)
    })
    break
   case 'race-cone':
    repeat(6,30,60,i=>{
     if(i%2)c.rotate(Math.PI)
     fill('M-24 28L-5 -33H5L24 28Z',t)
     fill('M-13 -7H13L17 7H-17Z',a)
     rect(-28,25,56,9,g)
    })
    break
   case 'race-whip':
    repeat(post?3:2,post?60:90,post?120:180,()=>{
     draw('M30 13C24 42 -40 40 -40 0C-40 -41 11 -44 15 -14Q20 14 -11 7',a,12)
     fill('M15 14L37 -20 55 18Z',t)
    })
    break
   case 'race-podium':
    repeat(3,60,120,()=>{
     rect(-56,-4,34,49,t);rect(-17,-22,34,67,a);rect(22,10,34,35,g)
     star(0,-33,11,t)
     if(!edge){disk(-39,-18,8,a);disk(39,-5,8,t)}
    })
    break
  }
  c.restore()
 }
 c.restore()
}
