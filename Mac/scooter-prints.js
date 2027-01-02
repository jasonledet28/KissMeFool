// Long deck illustrations. The steering post repeats a smaller badge on
// opposite faces, and the deck edge carries the graphic at street height.
const scooterPrints=[
 ['Bunny Hop','hare','5423a8 ff90b8 ffcb28 fff4da'],
 ['Paper Plane','fold','2383df 152c61 ff5733 fff7df'],
 ['Shark Bite','shark','103056 f64355 61dce6 fff7db'],
 ['Magic Eight','eight','016d55 ffd047 ee6588 fdf4dc'],
 ['Skid Mark','snail','ffda45 4b2433 f44e30 733ba4'],
 ['Mint Chip','scoop','7bded1 4a2139 f64a70 fff4bf'],
 ['Rocket Fuel','rocket','1b1751 f84930 ffc32c 8de6fc'],
 ['Bandit','mask','ff7b31 212039 673db4 fff3cf'],
 ['Fried Rice','bowl','e63442 2a1e36 ffc529 fff6da'],
 ['Night Shift','bat','261532 a074ff f89522 e2fd56']
].map(([name,id,colors])=>{
 const [frame,grip,trim,accent]=colors.split(' ').map(x=>'#'+x)
 return {name,pattern:'draw-'+id,frame,grip,trim,accent}
})

function paintScooterPrint(c,s,part){
 const {frame:F,grip:G,trim:T,accent:A}=s,K='#19172a',C='#fff7df'
 const id=s.pattern.slice(5),deck=part==='deck',edge=part==='edge'
 const height=deck?90:edge?30:108
 const fill=(color,d)=>{c.fillStyle=color;c.fill(new Path2D(d))}
 const line=(color,w,d)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d))}
 const dot=(color,x,y,a,b=a,angle=0)=>{
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fill()
 }
 const box=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const at=(x,y,k,fn)=>{c.save();c.translate(x,y);c.scale(k,k);fn();c.restore()}
 function motif(){
  switch(id){
   case 'hare':
    dot(A,-29,-9,45,11,.26);dot(A,-27,13,39,10,-.29)
    dot(G,-29,-9,32,5,.26);dot(G,-27,13,28,4,-.29)
    dot(A,24,2,37,28);dot(A,53,9,13,10);dot(K,37,-4,6);dot(K,64,5,5)
    break
   case 'fold':
    fill(A,'M-79 -31L86 0L-77 30L-45 0Z')
    fill('#97cef2','M-78 -31L-29 6L86 0L-39 0Z')
    fill(G,'M-29 6L-40 22L6 4Z')
    break
   case 'shark':
    fill(T,'M-42 -9L-80 -31L-71 -1L-78 26L-42 11Q-13 31 52 19L79 3Q65 -16 12 -18L-12 -34L-11 -15Z')
    fill(A,'M-42 10Q3 18 79 3L52 20Q-6 31 -42 10')
    fill(K,'M31 9L75 5L54 16Z');dot(K,46,-5,5)
    line(F,4,'M14 -6L10 6M5 -6L1 6')
    break
   case 'eight':
    dot(K,0,0,35);dot(A,0,0,24)
    for(const y of [-8,8]){dot(K,0,y,10);dot(A,0,y,4)}
    line(C,3,'M-27 -10Q-24 -21 -13 -26')
    break
   case 'snail':
    line(G,4,'M45 1L39 -19M53 1L61 -17');dot(G,39,-19,5);dot(G,61,-17,5)
    fill(A,'M-68 24Q-60 12 -21 12H34Q42 -14 62 -4Q74 23 42 26Z')
    dot(T,-8,-3,32);line(G,5,'M-4 18Q-41 -4 -15 -19Q9 -27 11 -6Q8 10 -5 3Q-11 -2 -4 -6')
    break
   case 'scoop':
    fill('#e99742','M-3 -26L70 0L-3 26Z')
    line(G,4,'M10 -17L32 12M30 -13L44 5M13 18L35 -12M4 4L21 -15')
    dot(T,-8,0,24,31);dot(A,-36,0,27,28)
    dot(G,-44,8,5);dot(G,-30,-12,5);dot(G,-21,11,4);dot(T,-63,0,9)
    break
   case 'rocket':
    fill(T,'M-34 -9L-74 -15L-60 -6L-87 0L-62 8L-69 16L-34 8Z')
    fill(G,'M12 0L-50 -33L-39 0L-50 33Z')
    fill(A,'M-39 -13Q30 -29 76 0Q36 27 -39 13Z')
    fill(G,'M38 -15Q59 -11 76 0Q60 10 38 14Z')
    dot(F,10,0,13);dot(C,13,-3,6)
    break
   case 'mask':
    dot(K,-32,-17,17);dot(K,32,-17,17)
    fill('#988bd3','M-57 7Q0 -72 57 7Q0 56 -57 7')
    fill(K,'M-49 5Q-34 -20 0 -2Q32 -20 49 5Q28 33 0 10Q-28 33 -49 5')
    for(const x of [-21,21]){dot(A,x,3,9);dot(K,x,5,5)}
    dot(A,0,20,15,10);dot(K,0,15,9,6)
    break
   case 'bowl':
    line(K,4,'M9 -5L43 -35M15 -5L56 -31')
    dot(A,0,-4,40,19);dot(A,-22,-11,13);dot(T,-3,-11,12);dot(G,24,-12,5)
    fill(G,'M-47 -4H47Q39 29 0 30Q-39 29 -47 -4')
    box(G,-19,25,38,8);line(T,6,'M-35 6H35')
    break
   case 'bat':
    fill(A,'M-76 -23Q-33 -34 -11 -6L-12 -21L0 -13L12 -21L11 -6Q33 -34 76 -23Q52 -16 53 6Q31 -4 25 18Q10 10 0 31Q-10 10 -25 18Q-31 -4 -53 6Q-52 -16 -76 -23')
    dot(F,-6,-2,4);dot(F,6,-2,4)
  }
 }
 function mark(i){
  const color=i%2?T:A
  switch(id){
   case 'hare':line(color,7,'M-7 8L1 -6L10 8');break
   case 'fold':box(color,-11,-4,22,8);break
   case 'shark':fill(color,'M-16 -11H16L0 12Z');break
   case 'eight':dot(color,0,0,10);dot(F,0,0,5);break
   case 'snail':dot(color,0,0,14,6,-.63);break
   case 'scoop':line(i%2?T:G,7,'M-7 -7L6 6');break
   case 'rocket':fill(color,'M-15 0L-4 -4L0 -14L4 -4L15 0L4 4L0 14L-4 4Z');break
   case 'mask':fill(i%2?T:K,'M-15 -15H3L15 15H-3Z');break
   case 'bowl':line(color,5,'M-14 0Q-7 -15 0 0T14 0');break
   case 'bat':dot(color,0,0,12);dot(F,6,-5,10);break
  }
 }
 c.save();c.lineCap='round';box(F,0,0,360,height)
 if(edge){
  for(let i=0;i<12;i++)at(15+i*30,15,1,()=>mark(i))
 }else if(deck){
  if(id==='eight'||id==='bowl'||id==='mask'){
   for(let i=0;i<3;i++)at(64+116*i,45,i===1?1:.78,motif)
   for(const x of [117,243])at(x,45,id==='mask'?.45:.65,()=>mark(0))
  }else{
   for(const y of [11,79])for(const i of [0,1,2,9,10,11])at(15+30*i,y,.55,()=>mark(i))
   at(182,45,1.1,motif)
   for(const x of [43,317])at(x,45,1.32,()=>mark(1))
  }
 }else{
  for(const y of [27,81]){
   for(const x of [71,289])at(x,y,.66,motif)
   for(let i=0;i<3;i++)at(149+i*31,y,1,()=>mark(i))
  }
 }
 c.restore()
}
