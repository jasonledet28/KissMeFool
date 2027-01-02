// A strip of city landmarks and record-shop finds. Each repeat is centered
// on both faces of the tube, with simpler contrasting bands on narrow parts.
const bikeCity=[
 ['Long Play','lp','f64a2e 201d32 fff4ca 42e0bf'],
 ['Cross Town','metro','142a41 ffd538 ec4434 e7fff1'],
 ['Brownstone','steps','f29156 702b40 ffe4bb 214553'],
 ['Keys Please','keys','e9f6f1 17182b fe4569 00baad'],
 ['Ball Court','hoops','26429c ff7737 fff3b3 211833'],
 ['Matinee','film','191c31 ffaed9 ffdb45 fff5e6'],
 ['Sun Roof','sky','ee5c79 271b50 ffd846 885ac9'],
 ['Radio Club','dial','23202d b7fc4b ff694d fff5e5'],
 ['Ticket Stub','ticket','044c56 ffca94 f43d63 fff7d4'],
 ['After Rain','rain','834bca ffd847 ff96ca dcfaff'],
 ['Lace Up','lace','c22640 fff4dc 161d42 86c2ff'],
 ['Toll Bridge','bridge','fcda85 086467 e93e1f fff3de'],
 ['Boardwalk','wheel','1b1e48 ff4899 81f7fe ffcb18'],
 ['Fresh Coat','drip','ffda45 e52f68 46338c fffae6'],
 ['Sunday Paper','press','fff2d7 1e2555 ee4c27 478ac4'],
 ['Bass Bin','bass','161525 f86235 8a58fe e6fa45'],
 ['Roll Call','tape','67e1bd 24204c f8567c fff1a9'],
 ['Underpass','arch','162858 f79673 ffdb58 fff6e4'],
 ['Canal Club','boat','2d90ac fff5d6 f74e29 10295b'],
 ['Night Owl','eye','321e48 fffcd5 b2ef4b f45fb5']
].map(([name,key,colors])=>{
 const [frame,rear,accent,trim]=colors.split(' ').map(x=>'#'+x)
 return {name,pattern:'city-'+key,frame,rear,accent,trim,seat:'#242032',rim:trim,grip:accent,pedal:rear,fork:accent}
})
function paintCity(c,s,part){
 const {frame:bg,rear:a,accent:b,trim:d}=s,key=s.pattern.slice(5)
 const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 const dot=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()}
 const path=(p,f,w)=>{
  const o=new Path2D(p)
  if(w){c.strokeStyle=f;c.lineWidth=w;c.stroke(o)}
  else{c.fillStyle=f;c.fill(o)}
 }
 const repeat=(n,fn)=>{for(let i=0;i<n;i++){c.save();c.translate((i+.5)*360/n,0);fn(i);c.restore()}}
 const spokes=(n,fn)=>{for(let i=0;i<n;i++){c.save();c.rotate(i*2*Math.PI/n);fn(i);c.restore()}}
 const main=part==='top'||part==='down'
 box(0,0,360,120,main?bg:part==='fork'?b:a)
 c.lineCap='round'
 for(const y of [30,90]){
  c.save();c.translate(0,y)
  if(!main){
   const f=part==='fork'?a:bg
   if(['metro','bridge','arch','boat'].includes(key)){
    box(0,-5,360,10,f);repeat(5,()=>{dot(0,0,15,f);dot(0,0,7,d)})
   }else if(['lp','bass','wheel','eye','tape'].includes(key)){
    repeat(8,i=>{dot(0,0,i%2?9:21,f);if(!(i%2))dot(0,0,10,part==='fork'?bg:b)})
   }else{
    repeat(part==='rear'?4:6,i=>{c.transform(1,0,i%2?.36:-.36,1,0,0);box(-20,-30,24,60,f);box(9,-30,7,60,d)})
   }
  }else switch(key){
   case 'lp':repeat(6,i=>{dot(0,0,28,a);dot(0,0,12,i%2?d:b);dot(0,0,3,a);path('M-20 0Q-20 -15 -5 -20',b,3)});break
   case 'metro':
    path('M0 14H86L114 -14H232L260 14H360',a,10)
    path('M0 -14H40L68 14H174L202 -14H360',b,8)
    for(const [x,h] of [[40,-14],[100,0],[155,14],[220,-14],[285,14],[322,-14]]){dot(x,h,12,bg);dot(x,h,8,d)}break
   case 'steps':repeat(6,i=>{box(-28,-18,56,48,i%2?a:d);box(-30,-23,60,6,b);for(const x of [-18,1]){box(x,-10,14,16,b);box(x,13,14,16,b)}});break
   case 'keys':repeat(12,i=>{box(-15,-30,3,60,a);if(![2,6,9].includes(i))box(-10,-30,19,36,a);if(i%3===1)dot(1,18,7,i%2?b:d)});break
   case 'hoops':repeat(5,i=>{c.rotate(i*.75);dot(0,0,28,a);path('M0 -27V27M-27 0H27M-18 -19Q-3 0 -18 19M18 -19Q3 0 18 19',d,4)});break
   case 'film':repeat(6,i=>{for(const x of [-20,0,20])for(const h of [-24,24])box(x-5,h-3,10,6,d);box(-26,-16,52,32,i%2?a:b);path('M-7 -12L13 0L-7 12Z',bg)});break
   case 'sky':dot(191,0,29,b);repeat(18,i=>{const h=[-13,4,-25,-5,10,-8,2,8,15,21,17,3,-22,1,-17,2,-24,6][i];box(-10,h,20,30-h,i%2?a:d);for(let j=h+5;j<26;j+=12)box(-5,j,7,6,b)});break
   case 'dial':repeat(36,i=>{const h=5+21*Math.abs(Math.sin(i*.33)*Math.cos(i*.14));box(-3,-h,7,2*h,h>21?b:a)});box(141,-29,7,58,d);break
   case 'ticket':repeat(4,i=>{box(-42,-22,84,44,i%2?d:a);for(const x of [-42,42])dot(x,0,9,bg);box(17,-22,4,44,bg);path('M-10 -18L-5 -6L9 -5L-2 4L1 17L-10 10L-22 17L-18 4L-30 -5L-16 -6Z',b)});break
   case 'rain':repeat(5,i=>{c.rotate(i%2?.23:-.23);path('M0 -19V14Q0 28 10 18',d,4);path('M-32 1Q-27 -40 10 -22Q26 -16 32 1Q20 -7 11 1Q0 -6 -11 1Q-21 -7 -32 1',i%2?a:b)});break
   case 'lace':repeat(5,()=>{for(const x of [-30,30])for(const h of [-18,18])dot(x,h,9,b);path('M-30 -18L30 18M-30 18L30 -18',a,8)});break
   case 'bridge':box(0,15,360,15,a);repeat(3,()=>{box(-5,-27,10,51,b);path('M-60 10Q-20 10 0 -24Q20 10 60 10',b,6);for(const x of [-24,24])box(x,-1,4,18,b)});break
   case 'wheel':repeat(4,i=>{path('M-16 30L0 -9L16 30',d,5);spokes(8,j=>{box(-1,-24,3,24,b);dot(0,-23,6,(i+j)%2?a:d)});dot(0,0,8,a)});break
   case 'drip':repeat(9,i=>{const h=[4,-8,14,0,9][i%5];box(-20,-30,40,26,a);box(-20,-8,20,h+8,a);dot(-10,h,10,a);dot(10,-4,10,bg);dot(10,15,6,b)});break
   case 'press':repeat(5,i=>{box(-32,-24,64,48,a);box(-27,-18,54,7,bg);box(-26,-6,23,24,i%2?d:b);for(let h=-6;h<=16;h+=7)box(2,h,23,3,bg)});break
   case 'bass':repeat(4,()=>{box(-42,-27,84,54,b);dot(-13,0,25,bg);dot(-13,0,17,a);dot(-13,0,8,bg);for(const h of [-12,12]){dot(24,h,11,bg);dot(24,h,5,d)}});break
   case 'tape':repeat(4,i=>{box(-38,-24,76,48,a);box(-33,-18,66,27,i%2?d:b);for(const x of [-19,19]){dot(x,-5,11,a);dot(x,-5,5,bg)}path('M-22 20L-16 12H16L22 20Z',bg)});break
   case 'arch':repeat(5,i=>{for(const [r,f] of [[35,a],[26,b],[17,d],[9,bg]]){dot(0,8,r,f);box(-r,8,2*r,22,f)}});break
   case 'boat':repeat(5,i=>{path('M-30 9H30L18 22H-20Z',d);path('M-4 -26V4H-27Z',i%2?a:b);path('M1 -20L25 4H1Z',i%2?b:a)});break
   case 'eye':repeat(5,i=>{path('M-34 0Q0 -42 34 0Q0 42 -34 0',a);dot(0,0,18,i%2?b:d);dot(i%2?-4:4,0,10,bg);dot(-3,-6,4,a)});break
  }
  c.restore()
 }
}
