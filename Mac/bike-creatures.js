// Hand-painted BMX wraps. Slugs, not order or translated titles, identify reviews.
// Ground, stays, silhouette, spot ink, contrasting fork, spoke rim, companion print.
const bikeCreatures=[
 ['Honey Run','bee','#f6cb42','#202133','#211f32','#ffbe17','#ef613a','#fff3ce','comb'],
 ['Frog Pond','frog','#113856','#1d9281','#b2ef57','#ed799b','#aeeb52','#84edd0','ripple'],
 ['Polar Dip','penguin','#85e7ef','#2f4077','#1b2042','#ff882a','#fff3de','#f8edc3','ice'],
 ['Clever Fox','fox','#35235d','#e66c26','#ff8424','#ffcb44','#f6c445','#ffc672','pine'],
 ['Scarlet Flight','bug','#fee5b1','#192024','#f42738','#f18253','#de1b3b','#eeaf30','spots'],
 ['Octo Ink','octo','#173e93','#9c4edb','#ff8bc6','#ffbd31','#54d3e9','#92f7ff','bubbles'],
 ['Mud Club','pig','#7b302b','#fb826d','#ffb5ba','#ff5886','#dd9224','#ffdb83','tracks'],
 ['Night Watch','owl','#2c184b','#7961cd','#fdaf36','#ff6c47','#ffc04c','#f7cb7d','moon'],
 ['Lucky Shell','turtle','#95f7cd','#155c62','#146555','#8dd838','#f2b434','#ffe799','scale'],
 ['Coral Dash','crab','#ffd367','#e54636','#d51b29','#ff8954','#116d85','#fff3ba','ripple'],
 ['Morel Club','cap','#092e29','#61af83','#ff4b39','#ffcd55','#dd3824','#eece9e','fern'],
 ['Prickly Pear','cactus','#ffe9ba','#18896a','#047359','#f8416b','#ee6341','#ffc159','sun'],
 ['Falling Gold','maple','#611f38','#d64029','#ffc22f','#ff6727','#eba337','#ffce6b','seeds'],
 ['Palm Springs','palm','#ff99a6','#116555','#123c47','#ffc639','#06bba2','#fff399','ripple'],
 ['Berry Jam','berry','#ffbed5','#086449','#d9094b','#228040','#ff6178','#edf5ad','seeds'],
 ['Sunny Side','egg','#255ac4','#ff9f35','#fff9db','#ffb411','#ffbf30','#fff7d5','sun'],
 ['Sour Slice','lime','#17473c','#aace19','#cdea33','#ffffca','#e48c29','#f4ec6d','wedges'],
 ['Takeout','pizza','#321f40','#ea533c','#ffe165','#f22f40','#ff971a','#f9c656','checks'],
 ['Melon Rush','melon','#f6ffe0','#039464','#ff4260','#058057','#fa426f','#8af4b4','seeds'],
 ['Sprinkle Dip','icepop','#682aae','#22c9bb','#ff8cbe','#5af3e3','#ff7657','#fece74','jimmies']
].map(([name,slug,frame,rear,accent,trim,fork,rim,print])=>({
 name,pattern:'fauna-'+slug,frame,rear,accent,trim,fork,rim,print,
 seat:'#221c2e',grip:trim,pedal:fork
}))

function paintCreatures(c,s,part){
 const {frame:F,rear:R,accent:A,trim:T,rim:W,fork:B}=s
 const K='#19172a',C='#fff9e5',tau=Math.PI*2
 const slug=s.pattern.slice(6)
 function shape(fill,d){c.fillStyle=fill;c.fill(new Path2D(d))}
 function line(color,w,d){c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d))}
 function oval(color,x,y,w,h=w,angle=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.fill()
 }
 function box(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function pair(draw){draw();c.save();c.scale(-1,1);draw();c.restore()}
 function eye(x,y,rad=6){oval(C,x,y,rad);oval(K,x,y,rad*.56)}
 function hero(){
  switch(slug){
   case 'bee':
    oval(C,-12,-12,9,15,-.69);oval(C,3,-12,8,14,.35)
    shape(A,'M-22 0L-42 5L-22 10');oval(A,0,5,31,17)
    line(T,8,'M-15 -6Q-19 5 -14 15M-1 -8Q-5 6 0 17');eye(18,2)
    break
   case 'frog':
    oval(A,0,5,34,18)
    pair(()=>{oval(A,18,-10,14);eye(18,-10,9);oval(T,24,6,5,3)})
    line(K,3,'M-14 7Q0 20 14 7')
    break
   case 'penguin':
    oval(A,0,2,22,26);oval(C,1,9,15,15)
    pair(()=>{oval(A,23,4,6,17,-.65);oval(T,12,23,10,4);eye(9,-7)})
    shape(T,'M-7 0H7L0 8Z')
    break
   case 'fox':
    shape(A,'M-34 -26L-10 -15H10L34 -26L30 5L0 26L-30 5Z')
    pair(()=>{shape(C,'M0 23Q9 3 32 3Q18 19 0 23');oval(K,13,-2,4)})
    oval(K,0,20,7,5)
    break
   case 'bug':
    oval(K,19,0,14);oval(A,-5,0,25,23);line(K,4,'M-29 0H17')
    pair(()=>{oval(K,4.5,-11,5);oval(K,4.5,11,5)})
    oval(K,-15,-10,6);oval(K,-15,10,6);eye(24,-4,4)
    break
   case 'octo':
    oval(A,0,-4,23,21)
    pair(()=>{line(A,9,'M5 5Q7 31 18 19M15 6Q31 23 35 5');oval(K,10,-5,4,6)})
    oval(T,0,5,5);oval(K,0,5,2)
    break
   case 'pig':
    shape(A,'M-25 4L-36 -22Q-24 -28 -9 -13H9Q24 -28 36 -22L25 4')
    oval(A,0,2,30,22);oval(T,0,10,16,10)
    pair(()=>{oval(K,12,-6,4);oval(K,6,10,3.5,5)})
    break
   case 'owl':
    shape(A,'M-28 -25L0 -15L28 -25Q34 25 0 25Q-34 25 -28 -25')
    pair(()=>eye(13,-3,12))
    shape(T,'M-6 6H6L0 18Z')
    break
   case 'turtle':
    pair(()=>{oval(A,16,-16,7,11,.65);oval(A,16,16,7,11,-.65)})
    oval(A,29,0,11,10);oval(K,31,-3,3);oval(A,-4,0,26,20)
    shape(T,'M-23 0L-14 -13H4L14 0L4 13H-14Z')
    break
   case 'crab':
    pair(()=>{
     line(A,5,'M9 11L22 22M14 9L34 15M15 5L30 -4M8 1V-11')
     shape(A,'M28 2Q12 -4 23 -22L30 -12L36 -24Q50 -7 28 2');eye(8,-10,6)
    })
    oval(A,0,5,20,11)
    break
   case 'cap':
    oval(C,0,10,12,16)
    shape(A,'M-30 6Q-22 -25 0 -25Q23 -25 30 6Z')
    oval(C,-12,-4,6);oval(C,4,-15,5);oval(C,15,-2,4)
    break
   case 'cactus':
    line(A,13,'M0 20V-17M0 13Q-23 13 -23 -3M0 5Q20 5 20 -12')
    oval(T,-22,-10,7);oval(T,1,-21,6)
    break
   case 'maple':
    shape(A,'M0 -27L10 -11L21 -19L19 -7L33 -9L27 2L32 5L9 15L11 20L2 17V27H-2V17L-11 20L-9 15L-32 5L-27 2L-33 -9L-19 -7L-21 -19L-10 -11Z')
    break
   case 'palm':
    oval(T,11,0,24)
    shape(A,'M-13 25L-4 -10Q-21 -9 -28 12Q-30 -6 -17 -13L-37 -11Q-23 -26 -4 -17Q11 -31 31 -14L11 -13Q28 -6 20 11Q14 -4 2 -9L-2 25Z')
    break
   case 'berry':
    shape(A,'M-25 -3C-29 -28 30 -28 25 -3Q16 21 0 26Q-16 21 -25 -3')
    shape(T,'M-20 -23L-8 -16L-17 -9L-1 -14L10 -7L10 -15L23 -20L4 -19L0 -27L-4 -19Z')
    oval(C,0,9,2,4);pair(()=>oval(C,11,-2,2,4))
    break
   case 'egg':
    shape(A,'M-32 -5Q-29 -20 -8 -17Q6 -31 17 -17Q38 -13 31 6Q27 23 8 20Q-10 31 -19 15Q-38 12 -32 -5')
    oval(T,2,-1,14);oval(C,6,-6,4)
    break
   case 'lime':
    oval(A,0,0,26);oval(T,0,0,21)
    for(let j=0;j<6;j++){shape(A,'M3 2L18 2Q18 9 11 15Z');c.rotate(tau/6)}
    break
   case 'pizza':
    shape(A,'M-30 -18Q0 -25 30 -18L0 26Z')
    line('#f1912c',9,'M-29 -18Q0 -25 29 -18')
    oval(T,-11,-6,6);oval(T,10,-6,6);oval(T,0,9,5)
    break
   case 'melon':
    shape(T,'M-36 -14H36C34 37 -34 37 -36 -14')
    shape(A,'M-29 -14H29C26 24 -26 24 -29 -14')
    oval(K,0,3,2,4);pair(()=>oval(K,13,-5,2,4,.4))
    break
   case 'icepop':
    line(C,8,'M0 5V23')
    shape(A,'M-18 14V-7A18 18 0 0 1 18 -7V14Z')
    line(T,5,'M-9 -9V6M3 -12V4')
  }
 }
 // Repeat the smaller related print on the stays and isolated tape panels.
 function detail(ink,pop){
  switch(s.print){
   case 'comb':shape(ink,'M-21 0L-11 -18H11L21 0L11 18H-11Z');oval(pop,0,0,9);break
   case 'ripple':line(ink,9,'M-31 0Q-15 -27 0 0T31 0');break
   case 'ice':line(ink,7,'M0 -21V21M-18 -11L18 11M18 -11L-18 11');break
   case 'pine':shape(ink,'M0 -23L-18 0H-10L-22 17H22L10 0H18Z');break
   case 'spots':oval(ink,-9,-6,12);oval(ink,12,9,7);break
   case 'bubbles':oval(ink,0,-3,17);oval(pop,0,-3,9);oval(ink,17,16,5);break
   case 'tracks':oval(ink,0,8,14,11);oval(ink,0,-12,5,7);pair(()=>oval(ink,14,-8,5,7));break
   case 'moon':oval(ink,0,0,19);oval(pop,8,-5,14);break
   case 'scale':line(ink,7,'M-24 -13Q0 24 24 -13M-24 3Q0 40 24 3');break
   case 'fern':line(ink,5,'M-20 15L21 -15');oval(ink,-6,-6,7,13,-.6);oval(ink,8,6,14,6,-.2);break
   case 'sun':oval(ink,0,0,18);box(pop,-21,-4,42,8);break
   case 'seeds':oval(ink,-10,0,7,16,.45);oval(ink,11,0,5,12,.45);break
   case 'wedges':shape(ink,'M-19 -17L20 0L-19 17Z');break
   case 'checks':box(ink,-30,-30,30,30);box(ink,0,0,30,30);break
   case 'jimmies':line(ink,9,'M-17 9L-9 -10M9 15L20 -3');break
  }
 }
 c.save();c.lineJoin='round';c.lineCap='round'
 const main=part==='top'||part==='down',base=main?F:part==='fork'?B:R
 box(base,0,0,360,120)
 const mask=part==='top'?150:part==='down'?0:part==='seat'?120:part==='fork'?240:60
 const length=part==='top'?60:part==='down'?120:60
 box(T,mask,0,length,120)
 for(const x of [mask,mask+length])box(C,x-3,0,6,120)
 for(const y of [30,90]){
  c.save();c.translate(0,y)
  const motifs=part==='top'?[42,111,249,318]:part==='down'?[163,237,311]:[]
  for(const [i,x] of motifs.entries()){
   c.save();c.translate(x,0);c.scale(i%2?-.9:.9,.9);hero();c.restore()
  }
  for(let i=0;i<(part==='top'?1:6);i++){
   const x=part==='top'?180:30+i*60,masked=x>=mask&&x<mask+length
   if(main&&!masked)continue
   c.save();c.translate(x,0)
   const ground=masked?T:base
   const lum=[1,3,5].reduce((v,k,j)=>v+parseInt(ground.slice(k,k+2),16)*[.3,.59,.11][j],0)
   detail(lum>148?K:C,ground)
   c.restore()
  }
  c.restore()
 }
 c.restore()
}
