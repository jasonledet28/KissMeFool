// The broad faces carry the print. The other tubes borrow swatches from
// the same repeat, like contrasting cuffs and hems on a shirt.
const bikeTextiles=[
 ['Sunday Best','argyle','#291f54','#977bda','#ff9853','#ffefa6'],
 ['Park Picnic','picnic','#fff6d8','#ee665e','#ac2145','#8cdaaf'],
 ['Mended Jeans','denim','#173859','#4577af','#f7eed1','#ff9851'],
 ['Fishbone','twill','#f6c56a','#722645','#192139','#ff6e48'],
 ['Paper Wind','mill','#feecc5','#09786e','#e94653','#ffb72c'],
 ['Tulip Row','tulip','#ffe596','#1d705b','#e13847','#ff9875'],
 ['Sound Check','speaker','#131939','#00b8c5','#fa669b','#fbedca'],
 ['Jagged Silk','ikat','#db4b32','#7f2440','#ffe3a3','#32c9b1'],
 ['Contour Cut','contour','#103c37','#229569','#cfee69','#fffaaa'],
 ['Moon Quilt','moon','#273287','#7069cc','#ffd543','#ffaeb5'],
 ['Chain Stitch','chain','#ef809f','#612958','#fff3ca','#e94436'],
 ['Daybreak','rays','#fa6147','#962449','#ffe354','#fff7d4'],
 ['Cut Paper','bauhaus','#ffedbf','#1f2c79','#fc5539','#0ba27f'],
 ['Rain Drum','rain','#172742','#017f9c','#79def7','#e0ffcd'],
 ['Rugby Club','rugby','#882042','#00443e','#fff1cc','#eeae30'],
 ['Fan Dance','fan','#47174d','#b7387a','#ffaea8','#ffe38e'],
 ['Zip It','zip','#34343d','#666783','#efedff','#d2ff43'],
 ['Soft Serve','loops','#b6eff3','#257699','#ba2a61','#fffdd6'],
 ['Pepita','hound','#fffbe5','#211d35','#211d35','#f74f89'],
 ['High Pass','peak','#f7a35e','#48315e','#20488b','#fff6d8']
].map(([name,id,frame,rear,accent,trim])=>({
 name,pattern:'cloth-'+id,frame,rear,accent,trim,seat:'#231f32',fork:rear,pedal:trim,grip:accent,rim:trim
}))

function paintTextiles(c,s,part){
 const {frame:f,rear:r,accent:a,trim:t}=s
 const id=s.pattern.slice(6)
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const dot=(x,y,radius,color)=>{c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.fillStyle=color;c.fill()}
 const fill=(path,color)=>{c.fillStyle=color;c.fill(new Path2D(path))}
 const pen=(path,color,size)=>{c.lineWidth=size;c.strokeStyle=color;c.stroke(new Path2D(path))}
 function repeat(step,draw){
  for(let i=0;i*step<360;i++){
   c.save();c.translate((i+.5)*step,0);draw(i);c.restore()
  }
 }
 c.save()
 c.lineCap='round';c.lineJoin='round'
 for(const y of [30,90]){
  c.save();c.translate(0,y)
  c.beginPath();c.rect(0,-30,360,60);c.clip()
  rect(0,-30,360,60,f)
  if(part==='top'||part==='down'){
   const alt=part==='down'
   // Mirror the diagonal tube so that motifs meet the joints at different phases.
   if(alt){c.translate(360,0);c.scale(-1,1)}
   switch(id){
    case 'argyle':
     repeat(60,i=>{
      fill('M-30 0L0 -30 30 0 0 30Z',i%2?a:r)
      c.setLineDash([5,4]);pen('M-30 -30L30 30M-30 30L30 -30',t,3)
     })
     break
    case 'picnic':
     repeat(60,()=>{
      rect(-15,-30,30,60,r);rect(-30,-15,60,30,r);rect(-15,-15,30,30,a)
      pen('M-23 -30V30M-30 23H30',a,2)
     })
     break
    case 'denim':
     c.setLineDash([13,7])
     pen('M0 -19H360M0 19H360',t,4)
     repeat(45,i=>{
      if(i%3===1)rect(-18,-16,36,32,r)
      c.setLineDash([]);pen('M-10 -9L10 9M-10 9L10 -9',a,5)
     })
     break
    case 'twill':
     repeat(40,i=>{
      fill('M-20 -30H0L20 0H0Z',i%3===0?t:a)
      fill('M0 0H20L0 30H-20Z',r)
     })
     break
    case 'mill':
     repeat(60,()=>{
      for(const color of [r,t,a,r]){
       fill('M0 0L-26 -27H11Z',color);c.rotate(Math.PI/2)
      }
      dot(0,0,6,f)
     })
     break
    case 'tulip':
     pen('M0 23H360',r,6)
     repeat(60,i=>{
      pen('M0 3V20',r,5)
      fill('M0 21Q-24 24 -25 5Q-6 8 0 21M0 21Q8 5 26 4Q24 22 0 21',r)
      fill('M-21 -25L-8 -13 1 -26 10 -13 21 -25Q23 8 0 8Q-23 8 -21 -25',i%3===2?t:a)
     })
     break
    case 'speaker':
     repeat(72,i=>{
      rect(-34,-30,68,60,i%2?r:a)
      dot(0,0,29,f);dot(0,0,20,i%2?a:r);dot(0,0,11,f);dot(0,0,5,t)
     })
     break
    case 'ikat':
     repeat(72,()=>{
      for(let x=-30;x<=30;x+=6){
       const h=28-Math.abs(x)*.69+(x%12?3:-2)
       rect(x-3,-h,6,2*h,a)
       if(h>14)rect(x-3,14-h,6,2*(h-14),r)
      }
      rect(-4,-8,8,16,t)
     })
     break
    case 'contour':
     repeat(120,()=>{
      for(let j=0;j<5;j++){
       c.scale(.78,.75)
       pen('M-66 -9Q-52 -57 -3 -38C46 -22 74 -24 57 16S9 28 -24 35T-66 -9Z',j%2?r:a,7)
      }
     })
     break
    case 'moon':
     repeat(60,i=>{
      if(i%2)c.rotate(Math.PI)
      dot(0,0,26,i%3?a:t);dot(13,-7,22,f)
      fill('M10 -12L14 -4 23 0 14 4 10 12 6 4 -3 0 6 -4Z',i%3?t:a)
     })
     break
    case 'chain':
     repeat(72,()=>{
      pen('M-20 -14H15A14 14 0 0 1 15 14H-20A14 14 0 0 1 -20 -14Z',r,10)
      pen('M-36 0H-13M13 0H36',a,10)
     })
     break
    case 'rays':
     repeat(90,()=>{
      c.translate(0,13)
      for(let i=0;i<9;i++){c.rotate(Math.PI/9);fill('M0 0L-50 0 -50 9Z',t)}
      c.rotate(-Math.PI);dot(0,0,25,f);dot(0,0,20,a)
      rect(-45,10,90,20,r);rect(-20,15,40,4,t);rect(-11,23,22,4,a)
     })
     break
    case 'bauhaus':
     repeat(60,i=>{
      if(i%2)c.rotate(Math.PI)
      rect(-30,-30,60,60,i%3===0?t:f)
      fill('M-30 -30H30Q30 30 -30 30Z',i%2?a:r)
      dot(-13,-13,12,i%2?t:a)
     })
     break
    case 'rain':
     repeat(72,()=>{
      fill('M-10 -6Q-10 -13 0 -26Q14 -7 8 -3Q0 6 -10 -6',a)
      for(let i=0;i<3;i++){
       c.translate(0,8);pen('M-33 1Q0 15 33 1',i===1?t:r,5)
      }
     })
     break
    case 'rugby':
     repeat(120,()=>{
      rect(-45,-30,90,60,a);rect(-37,-30,74,60,r)
      rect(-8,-30,16,60,t);rect(-2,-30,4,60,f)
     })
     break
    case 'fan':
     repeat(72,()=>{
      for(const radius of [36,28,20,12,5]){
       dot(0,11,radius,({36:t,28:r,20:a,12:f,5:t})[radius])
      }
      fill('M-36 11Q-8 11 0 35Q8 11 36 11V30H-36Z',r)
     })
     break
    case 'zip':
     rect(0,-30,360,60,r)
     repeat(30,()=>{
      rect(-15,-30,30,20,f);rect(-15,10,30,20,f)
      rect(-14,-11,12,16,a);rect(1,-4,12,15,a)
     })
     c.translate(alt?138:225,0)
     fill('M-28 -21H15L35 0 15 21H-28Z',t)
     rect(-15,-6,29,12,f)
     break
    case 'loops':
     repeat(90,()=>{
      pen('M-45 0C-30 -28 6 -28 0 0S-32 22 -15 -2S20 -28 45 0',a,10)
      pen('M-45 0Q-31 27 -5 22T45 0',r,7)
      dot(15,-1,6,t)
     })
     break
    case 'hound':
     repeat(60,i=>{
      fill('M-30 -30L-15 -15H0L15 0V15L30 30H15L0 15H-15L-30 0H-15L-30 -15Z',i===3?t:a)
      fill('M0 -30H15L30 -15V0ZM-30 15L-15 30H-30Z',a)
     })
     break
    case 'peak':
     repeat(90,()=>{
      dot(20,-9,14,t)
      fill('M-45 22L-11 -26 25 22 45 -4V30H-45Z',a)
      fill('M-30 1L-11 -26 7 -2 -10 -10 -14 -4 -17 -9Z',t)
      fill('M-45 22L-26 9 0 23 30 1 45 22V30H-45Z',r)
     })
     break
   }
   if(alt){
    rect(0,-30,48,60,r);rect(48,-30,8,60,t)
    rect(312,-30,48,60,t);rect(316,-30,8,60,r)
   }
  }else{
   rect(0,-30,360,60,r)
   const index=bikeTextiles.findIndex(row=>row.pattern===s.pattern)
   const offset={seat:0,fork:1,rear:2}[part]||0
   repeat(60,i=>{
    const ink=i%3===0?t:f
    if(i===offset+1){rect(-30,-30,60,60,t);return}
    switch((index+offset)%5){
     case 0:fill('M-25 0L0 -25 25 0 0 25Z',ink);dot(0,0,7,r);break
     case 1:pen('M-24 11L0 -11 24 11',ink,11);break
     case 2:rect(-19,-30,12,60,ink);rect(1,-30,6,60,t);break
     case 3:dot(0,0,18,ink);dot(0,0,8,r);break
     case 4:pen('M-9 -11L9 11M-9 11L9 -11',ink,8);break
    }
   })
  }
  c.restore()
 }
 c.restore()
}
