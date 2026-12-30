// Printed at either end of the shared grip / underside atlas. The caller
// supplies the clip and the transform. Keep the center clear of truck bolts.
const deckPrints=(()=>{
 const names=[],prints=[]
 const K='#18192d',C='#fff0c8',Y='#ffcb36',O='#ff8845',R='#e94338',P='#ff8cba',
  V='#984cb8',F='#bfafff',B='#2855c7',A='#79dbff',T='#007d80',M='#62e1bc',
  L='#c4eb49',G='#268456',W='#8c4635'
 let c
 function art(name,base,draw){
  names.push(name)
  prints.push(()=>{r(-17,-1,34,102,base);draw()})
 }
 function r(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function finish(shape,color,width,edge){
  if(color){c.fillStyle=color;c.fill(shape)}
  if(width){c.lineWidth=width;c.strokeStyle=edge;c.stroke(shape)}
 }
 const paths=new Map()
 function p(d,color,width=1,edge=K){
  if(!paths.has(d))paths.set(d,new Path2D(d))
  finish(paths.get(d),color,width,edge)
 }
 const l=(d,color=K,width=1)=>p(d,null,width,color)
 function o(x,y,a,b,color,width=0,edge=K){
  const shape=new Path2D()
  shape.ellipse(x,y,a,b,0,0,2*Math.PI)
  finish(shape,color,width,edge)
 }
 function at(x,y,scale,angle,draw){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);draw();c.restore()
 }
 const both=draw=>{draw();c.save();c.scale(-1,1);draw();c.restore()}
 const row=(n,draw)=>{for(let i=0;i<n;i++)draw(i)}
 function bands(colors,dy=7,tilt=0){
  at(0,50,1,tilt,()=>row(Math.ceil(120/dy),i=>r(-66,i*dy-60,132,dy+.08,colors[i%colors.length])))
 }
 function dots(color,gap=6,size=1){
  row(Math.ceil(106/gap),j=>row(Math.ceil(32/gap),i=>o(-16+(i+j%2*.5)*gap,j*gap,size,size,color)))
 }
 function checks(a,b,size=6){
  row(Math.ceil(105/size),j=>row(Math.ceil(30/size),i=>r(i*size-15,j*size,size+.08,size+.08,(i+j)%2?a:b)))
 }
 const star=(x,y,s,col=Y,a=0)=>at(x,y,s,a,()=>p('M0 -5L1.6 -1.8L5 -1.4L2.4 1L3 4.8L0 3L-3 4.8L-2.4 1L-5 -1.4L-1.6 -1.8Z',col,.65))
 const shine=(x,y,s,col=C)=>at(x,y,s,0,()=>p('M0 -6Q.4 -.5 4 0Q.4 .6 0 6Q-.5 .6 -4 0Q-.5 -.5 0 -6Z',col,0))
 function stars(color=C){
  row(14,i=>shine((i*17)%23-11,6+i*6.9,.32+i%3*.18,color))
 }
 function rays(x,y,n,col){
  row(n,i=>at(x,y,1,i*2*Math.PI/n,()=>p('M0 0L-6 -110H20Z',col,0)))
 }
 const eye=(x,y,s=1,dx=.6)=>at(x,y,s,0,()=>{
  o(0,0,3,3.7,C,.83);o(dx,.2,1.55,2.25,K);o(dx+.5,-.8,.48,.64,C)
 })
 const eyes=(y,s=1)=>{eye(-3*s,y,s);eye(3*s,y-.6,s)}
 const smile=(x,y,s=1,col=K)=>at(x,y,s,0,()=>l('M-5 0Q0 8 5 -1M-6 1L-4 -1M4 -2L6 0',col,1.15))
 const bolt=(x,y,s,col=Y)=>at(x,y,s,0,()=>p('M-2 -9H7L1 0L6 -1L-6 12L-2 3L-7 4Z',col))
 const wave=(y,col)=>at(0,y,1,0,()=>p('M-17 0Q-11 -8 -5 -1T7 -1T19 -1V65H-17Z',col))
 const petal=(x,y,s,col,mid)=>at(x,y,s,0,()=>{
  row(7,i=>at(0,0,1,i*.898,()=>o(0,-5.3,2.75,4,col,.7)))
  o(0,0,4,4,mid,.75)
 })
 const teeth=(y,col=C)=>at(0,y,1,0,()=>p('M-11 0H11L8 6L5 1L2 7L-1 1L-4 6L-7 1L-9 6Z',col,.65))
 // The first three names are also the historical names of the grip set.
 // Each deck now gets its own print instead of a recolored grip.
 function maple(base='#e7bc82',grain='#d19f6f'){
  r(-16,-2,32,104,base)
  row(18,i=>at(-14+i*1.7,-18+i*7%26,.92+(i%5)*.11,0,()=>{
   l('M0 -9C3 23 -1 34 0 43S3 60 .7 73T0 142',grain,.11+.08*(i%3))
   if(i%4===0)l('M0 43Q-2 58 .7 69Q2 49 0 43Z',grain,.18)
  }))
 }
 function ticks(x,y,num,radius,size,color){
  row(num,i=>at(x,y,1,2*Math.PI*i/num,()=>r(-.16,radius,.32,size*(i%2?1:.57),color)))
 }
 function scroll(y,paint){
  at(0,y,1,0,()=>both(()=>{
   l('M0 3C4 -3 10 -1 8 2S4 1 6 .5M7 -1Q10 -3 10 -6M2 -.4Q3 -3 2 -5M7 4Q1 4 3 1',paint,.48)
   p('M2 -2Q-1 -6 4 -8Q6 -4 2 -2Z',paint,0)
   o(8,-4,.72,.72,paint)
  }))
 }
 art('Crown',K,()=>{
  const gilt='#f1bb52',bone='#f5e4be',coal='#201d21'
  maple(coal,'#32272a')
  for(const side of [0,1])at(0,100*side,1,side*Math.PI,()=>{
   both(()=>{l('M0 3C9 3 11 9 11 15V50M0 4.7Q10 4.7 10 15V33',gilt,.44)
    row(23,i=>o(11.85,16+i*1.43,.18,.28,bone))
    l('M0 20Q8 18 6 14T2 15M1 15Q7 22 8 11',gilt,.54)
   })
   scroll(13,gilt);shine(0,10,.56,bone)
  })
  ticks(0,52,48,8.65,6,gilt);o(0,52,9,9,coal,.65,gilt)
  at(0,52,1,-.17,()=>{
   both(()=>o(3,-2,1.1,1.95,bone));smile(0,.95,1.13,bone)
  })
  at(0,35,1,-.1,()=>{
   p('M-8 -5L-4 -1L0 -7L4 -1L8 -5L6 4Q0 6 -6 4Z',gilt,.84,coal)
   l('M-5 2Q0 3 5 2',coal,.55)
   both(()=>{o(8,-5,.88,.88,bone);o(4,.2,.65,.65,coal)})
   p('M0 -4L1.4 -1L0 1L-1.4 -1Z',coal,0)
  })
  both(()=>l('M0 75Q8 70 9 58M3 72Q2 68 4 66Q6 70 3 72ZM5 71Q8 68 10 68Q10 71 5 71Z',gilt,.69))
  shine(0,69,.8,gilt)
 })
 art('Blue wave','#f1e3c3',()=>{
  const cobalt='#103668',jade='#2d888d',sand='#f0ecd5',peach='#e06739'
  maple(sand,'#e8dbbc')
  o(4,29,7.8,7.8,peach)
  row(13,i=>r(-14,5+i*2.9,6+6*Math.sin(i)+5,.18,cobalt))
  gull(-6,12,.67,cobalt);gull(-1,9,.42,cobalt)
  p('M-17 50L-7 43L-.4 33L8 44L17 47V71H-17Z',cobalt,0)
  p('M-6 42L-.4 33L4 39L.6 37L-1 40L-1 38Z',sand,0)
  row(18,i=>at(-14+i*1.7,51,1,0,()=>l('M-3 2L6 -10',sand,.23)))
  for(const [y,flip] of [[57,1],[77,-1],[96,1]])at(0,y,1,-.25,()=>{
   c.scale(flip,1)
   p('M-18 2C-4 -21 11 -15 11 -3C6 -9 0 -2 5 2S12 6 19 2V34H-18Z',cobalt,.7,sand)
   row(8,i=>at(i*-.86,i*.94,1,0,()=>l('M9 -7Q1 -12 2 0T24 5',i%2?jade:sand,.58)))
   p('M-14 -3Q-6 -15 0 -13Q2 -16 6 -12Q9 -14 11 -9Q15 -7 11 -2L9 -6L7 -5L5 -9Q1 -12 -6 -7Z',sand,.48,cobalt)
   row(7,i=>o(-6+i*2,-14-Math.cos(i)*2,.42,.54,cobalt))
  })
 })
 art('Pink web','#ffd5d6',()=>{
  const berry='#7d1d4a',blush='#f25b8c',jet='#26182e'
  for(const i of [0,1])at(0,i*100,1,i*Math.PI,()=>{
   at(-7,5,1,-.45,()=>{
    row(11,j=>at(0,0,1,j*.32,()=>{
     l('M0 0V40',berry,.42)
     row(7,k=>at(0,0,4+k*5,0,()=>l('M0 1Q.17 .74 .32 .95',berry,.41/(4+k*5))))
    }))
   })
  })
  l('M0 1V48',jet,.53)
  ticks(0,51,44,10,4,blush)
  both(()=>row(4,i=>at(0,49+i*1.3,1,i*.44-.68,()=>{
   p('M0 0L8 -5L12 -1L14 7L10 0L8 -2L2 3Z',jet,0)
   l('M3 -.5L8 -3.8L10.5 -.7',blush,.4)
  })))
  p('M0 37C-14 37 -5 51 0 53C5 51 14 37 0 37Z',jet,.42)
  p('M0 47Q-7 41 -3 40Q-1 39 0 42Q3 38 4 41Q5 43 0 47Z',blush,0)
  o(0,54,4.7,4.5,jet);both(()=>o(1.8,54,.91,1.65,C))
  for(const [x,y] of [[8,30],[-7,68],[2,89]])shine(x,y,.82,berry)
 })
 // Neighbors. A short run of cut-paper, pen and spot-ink prints.
 // This shape is also used on the flying saucer further down the rack.
 function ghost(x,y,s,a,col){
  at(x,y,s,a,()=>{
   p('M-9 13V-4C-9 -18 9 -18 9 -4V13L4 9L0 14L-5 8Z',col)
   eyes(-4,.8);o(0,3,2,3,K)
  })
 }
 {
  const rice='#ffefd2',pumpkin='#ff6241',sun='#ffbd24',pine='#12675a',foam='#8ce4be',
   plum='#452744',maple='#e6ac68',teal='#50a8a5',rose='#f17d85',night='#172232'
  const slit=(x,y,s,field,inside=K)=>at(x,y,s,0,()=>{
   p('M-4 0Q-1 -5 4 0Q0 5 -4 0Z',field,.45,inside)
   o(0,0,.84,2.1,inside)
  })
  const hatch=(x,y,n,step,height,col=K,angle=0)=>at(x,y,1,angle,()=>{
   row(n,i=>at(i*step,0,height*(.85+.15*Math.cos(i*2)),0,()=>l('M0 0Q.4 -.52 .52 -1',col,.15)))
  })
  const wheel=(x,y,n,r,h,col,w=.41)=>row(n,i=>at(x,y,1,2*Math.PI*i/n,()=>l('M0 '+r+'v'+(h*(1-i%2*.37)),col,w)))
  function veneer(){
   row(14,i=>at(-13+2*i,0,1,0,()=>l('M0 0Q1.3 21 .1 38T.3 76L0 100','#cc8951',.2)))
   for(const [x,y] of [[-8,14],[10,46],[-3,80]])row(3,i=>o(x,y,.36+i*.41,2.24+i*1.52,null,.16,'#cc8951'))
  }
  function flecks(col,n=48){
   row(n,i=>o(12.7*Math.sin(i*9),i*137%101,.19+(i%3)*.11,.25,col))
  }
  function stalk(x,y,s,a,color,mid=K){
   at(x,y,s,a,()=>{
    l('M0 2Q-1 -8 1 -22',mid,.58)
    row(4,i=>at(i*.31,-i*3.61,1,0,()=>both(()=>{
     p('M0 -1Q.4 -6 5 -8Q5 -3 0 -1Z',color,.41,mid)
     l('M0 -1L3.5 -6',mid,.24)
    })))
   })
  }
  function skull(x,y,s,a,col){
   at(x,y,s,a,()=>{
    p('M-6 2C-12 -12 9 -13 7 0Q9 5 4 5L3 9H-4L-5 5Q-9 5 -6 2Z',col,.83)
    both(()=>{
     p('M1 -.2Q4 -4 5 -1Q6 3 2 3Q1 3 1 -.2Z',K,0)
     l('M1 9V6M2.7 8V6.2',K,.46)
    })
    p('M0 2L1 5H-1Z',K,0);hatch(-5,-3,4,.8,1.2)
   })
  }
  function ribbon(d,w,col){
   l(d,K,w+1.44);l(d,col,w)
  }
  art('Pigeon Patrol',rice,()=>{
   const sky='#78afc3'
   o(-1,35,18,18,pumpkin)
   wheel(-1,35,54,18.8,8,pumpkin,.58)
   row(8,i=>{let x=4*i-16,y=69+7*Math.cos(9*i);r(x,y,4,45,night);row(8,j=>r(x+1,y+1+3*j,1,1,sky))})
   p('M-9 46Q-7 43 -8 38C-12 23 9 23 7 36Q5 41 9 46Q20 63 -3 70L-12 84L-16 60Z',sky,1)
   p('M-9 41L-5 45L-5 43L0 46L6 42L8 46L4 51L4 48L-2 52L-3 49L-6 50Z',pine,.65)
   p('M-9 37L-6 41L-1 42L2 40L7 39L6 43L0 45L-6 41Z',foam,0)
   p('M-7 15L-8 5L-3.4 10L-.5 3L2.4 10L8 6L6 15Q0 13 -7 15Z',sun,.8)
   row(3,i=>o(-4.6+i*4,12.3,.74,.74,K))
   p('M5 33Q12 33 14 38L5 37L3 35Z',sun,.73)
   o(2,34,3.17,3.17,sun,.63);o(2.5,34,1.76,1.76,K);o(2,33,.64,.64,rice)
   hatch(-6,37,5,.81,1.8);hatch(6,60,5,.77,2.2,K,-.6)
   p('M-15 53C-10 46 4 52 4 57Q0 69 -14 75Z',K,.58)
   row(5,i=>at(-12+i*3,52+i*.54,1,.49,()=>p('M0 0Q6 -1 4 10L1 7L0 13Z',i%2?teal:rice,.5)))
   ribbon('M-16 87Q4 87 14 71',5,sun)
   row(5,i=>star(-8+4*i,86.4-1.36*i-.24*i*i,.43,K))
   shine(0,94,.74)
  })
  art('Alley Cat',rose,()=>{
   const pink='#ffd3c3'
   o(-2,28,14,14,pink);o(5,23,11,11,rose)
   stars(pink)
   l('M-14 68C18 90 13 101 -4 97C-13 95 -9 86 -3 89',K,4.22)
   p('M-5 55L-15 48L-12 31L-12 21L-4 33Q2 31 5 34L12 20L16 47L6 55Q15 63 11 78L15 84Q-11 93 -17 79Q-15 62 -5 55Z',K,0)
   both(()=>{
    p('M2 44Q6 38 12 39Q8 48 2 44Z',sun,0)
    o(7,42,1.13,3.8,K)
    l('M3 48L16 45M4 49L16 50M3 50L15 55M9 34L11 28L11.4 34',pink,.43)
    hatch(4,78,6,1,3,rose)
   })
   p('M-2 46H2L0 48Z',pink,0)
   l('M0 48Q-1 52 -3 50M0 48Q.8 52 3 50M-7 55Q.5 59 7 55',rose,.85)
   o(0,60,2.64,2.64,sun);r(-.25,60,.5,3,K);o(0,60,.6,.6,K)
   shine(-8,68,.87,pink);shine(-5,65,.46,pink);shine(5,71,.81,sun)
   slit(0,12,1.15,sun)
  })
  art('Hot Dog Run',rice,()=>{
   // Finish-line portrait. Ears, collar tag and tongue all catch the wind.
   o(0,46,21,24,sun)
   for(const y of [11,83])at(0,y,1,-.24,()=>row(3,j=>row(6,i=>r(-16+i*6+j%2*3,3*j,3.1,3.1,K))))
   wheel(0,46,38,13,13,pumpkin,.44)
   p('M-15 81L-8 51Q-12 35 -5 31Q5 27 6 36L8 45Q16 48 10 55L3 60L3 70Z','#bf4e26',1.1)
   p('M-6 52Q-2 56 5 53L2 70L-9 72Z',rice,0)
   p('M-6 34Q-9 31 -16 39Q-16 61 -11 54L-5 42Q-3 37 -6 34Z',K,.55)
   l('M-13 49Q-12 38 -8 37',plum,1.2)
   p('M-4 44Q-2 39 5 43L11 47L9 54Q1 59 -4 52Q1 52 1 49Z',maple,.74)
   p('M-6 50Q0 55 9 49Q6 61 -2 56Z',K,.59)
   p('M3 53Q5 56 9 56Q14 59 10 62Q4 62 0 54Z',rose,.73)
   l('M4 55L10 59',R,.55)
   o(9,46,4,3.9,K);o(10,44,1.46,.75,rice)
   eye(2,38,1.12,1.21);l('M-2 33Q1 30 4 32',K,.85)
   hatch(-6,60,5,.8,2.8)
   ribbon('M-11 58Q-6 66 4 65',3,teal)
   o(-2,68,3.4,3.4,sun,.69);star(-2,68,.5,K)
   star(-2,7,.84,R,.24);l('M-13 27L-6 23M-10 28L-5 25M-12 75L-4 73M-8 77L8 70',K,.6)
  })
  art('Gum Drop','#31b7aa',()=>{
   const ruby='#ed3747',milk='#fff5d8'
   rays(0,44,20,'#5fd6ba')
   const gum=(x,y,i)=>{o(x,y,2.44,2.44,[P,Y,M,O,F,ruby,A][i%7],.48);o(x-.65,y-.9,.64,.47,milk)}
   p('M-7 56L-10 72H10L7 56Z',ruby,1)
   p('M-9 71H9L10 74H-10Z',W,.69)
   o(0,44,12.4,13,milk,1.28)
   c.save();c.beginPath();c.ellipse(0,44,11.9,12.5,0,0,7);c.clip()
   r(-14,32,30,26,'#bcefeb')
   row(5,i=>row(6,j=>gum(j*4.61-12+i%2*2,56-4.14*i+Math.sin(j+i),i*5+j)))
   l('M-10 43Q-10 37 -5 35M-10 46V47',milk,1.22);c.restore()
   p('M-9 33Q0 24 9 33V34H-9Z',ruby,.86);o(0,28,1.6,1.6,Y,.72)
   p('M-9 55H9L8 58H-8Z',ruby,.95)
   o(0,61.25,3.25,3.25,milk,.77);l('M-2 62L2 60.4',K,1)
   p('M-4 71V68Q0 63 4 68V71Z',K,.72);gum(1,69.8,1)
   for(const [x,y,i] of [[-3,9,2],[4,12,3],[-4,88,1],[3,93,4]])gum(x,y,i)
   for(const [x,y] of [[7,26],[-8,59],[0,82],[8,84],[-8,15]])shine(x,y,.71,milk)
  })
  art('Panda Nap','#f4dfc5',()=>{
   o(-2,33,12,15,'#e98c76')
   both(()=>{
    l('M12 0L8 39L15 68M12 28L5 45L10 89',pine,1.8)
    row(5,i=>at(9,10+i*18,1,1.7-.3*(i%2),()=>{
     p('M0 0Q-4 7 -1 14Q2 7 0 0M0 0Q-6 4 -7 10Q-.5 6 0 0Z',pine,0)
    }))
   })
   at(0,47,1,.21,()=>{
    o(0,14,11,13,K)
    both(()=>o(8,-9,4,5,K))
    p('M-12 0Q-9 -14 1 -12Q11 -12 12 1Q13 10 0 10Q-13 10 -12 0Z',rice,.9)
    both(()=>{
     at(5,0,1,-.5,()=>o(0,0,3.4,5,K))
     l('M3 0Q5 2 7 -.4',rice,.64)
     hatch(6,6,4,.7,1.75,rose)
    })
    o(0,3,2,1,K);l('M0 4Q-1 6 -3 5M0 4Q1 6 3 5',K,.51)
   })
   ribbon('M-16 67L16 57',3,pine)
   for(const x of [-6,6]){
    o(x,63-x*.35,3.25,5.5,K)
    hatch(x-1.4,67-x*.35,3,1.3,1.53,rice)
   }
   l('M-6 34H-2L-6 37H-2M-2 27H4L-2 32H4M-7 15H1L-7 22H1',K,.85)
   stalk(-3,105,1,.36,pine,pine)
  })
  art('Snake Charmer',K,()=>{
   flecks(maple,26);wheel(0,13,29,5,4,maple)
   o(0,13,4.4,4.4,rice);o(1.8,11,3.46,3.46,K)
   const serpent='M-1 89C-25 56 19 80 6 57S-21 70 -4 61S15 35 -1 34'
   l(serpent,rice,6.22);l(serpent,pine,5.08)
   for(const [x,y,a] of [[-4.61,83.65,2.58],[-7.42,78.21,2.76],[-7.91,72.4,-2.75],[-2.75,69.45,-1.77],[3.35,68.5,-1.76],[8.21,65.46,-2.75],[7.02,58.95,2.71],[4.05,53.98,2.51],[-0.56,49.87,2.04],[-6.35,49.91,1.12],[-10.59,54.36,0.5],[-11.75,60.01,-0.17],[-6.73,62.16,-1.84],[-1.1,59.3,-2.14],[3.7,55.5,-2.33],[7.4,51.04,-2.57],[9.78,45.16,-2.96],[9.07,39.35,2.7]])
    at(x,y,1,a,()=>{p('M0 -2.7L2.5 0L0 2.7L-2.5 0Z',foam,.36);o(0,0,.94,.94,K)})
   p('M4 31Q-8 24 -11 36L-7 41Q0 41 3 35Z',rice,.8)
   slit(-4,34,.89,pumpkin);o(-9,36,.54,.53,K);hatch(-4,39,4,.72,1.33)
   l('M-8 39Q-12 42 -7 45L-4 44M-7 45L-6 48',R,.87)
   petal(-1,46,.68,pumpkin,rice)
   stalk(8,93,.71,.19,maple);slit(0,91,1.25,pumpkin,maple);shine(9,28,.6,maple)
  })
  art('Big Beak',rice,()=>{
   o(-2,37,18,21,pumpkin)
   both(()=>{stalk(12,36,1.52,-.33,pine);stalk(10,97,1.47,.32,teal)})
   p('M-15 50C-13 24 1 23 2 41L5 59Q13 68 -10 81L-17 83Z',night,0)
   p('M-10 40Q-5 31 1 41L5 61Q-6 61 -10 40Z',rice,0)
   p('M-1 33Q15 29 12 56Q8 47 0 46Q-3 41 -1 33Z',sun,.9)
   p('M4 33Q8 37 7 49L4 47Q5 38 1 33Z',pumpkin,0)
   p('M8 48Q12 44 12 41L12 56Z',K,.64)
   l('M0 42Q7 42 11 49',K,.71);l('M1 34Q7 34 9 38',rice,.67)
   o(-6,38,3.76,3.84,foam,.62);o(-5.67,38,2.6,2.61,K);o(-5,36.9,.86,.9,rice)
   p('M-14 53Q2 55 -6 67L-14 76Z',pine,.68)
   row(4,i=>at(i*2.27,0,1,0,()=>l('M-13 57L-17 67',foam,.6)))
   p('M10 53Q8 58 6 59M10 53Q11 58 11 61',null,.64,pine)
   o(6,60,2.7,2.7,R,.6);o(10,62,2.6,2.7,R,.6);o(7,59,.72,.56,rice);o(11,61,.72,.56,rice)
   stalk(-5,100,1.61,.77,pine);petal(-3,86,1.21,pumpkin,rice)
  })
  art('Street Raccoon',maple,()=>{
   veneer()
   p('M-12 39Q-14 27 -7 32Q1 24 7 31Q16 24 11 41L16 49L12 49L14 53L0 59L-14 53L-11 51L-15 50Z',maple,.88)
   both(()=>{
    p('M2 41Q9 35 14 48L9 47L10 50L3 48L0 50Z',K,.6)
    p('M8 33L11 30L11 38Z',K,0)
    o(6.4,43,2,2,rice);o(6.4,43,1.14,1.2,K)
    hatch(4,39,5,1,1.52);l('M4 49L13 51M3 50L11 54',K,.45)
   })
   o(0,50,2,1.5,K);l('M-3 52Q0 55 4 51',K,.6)
   p('M-12 56H12L9 92H-9Z',K)
   r(-14,56,28,3,maple);r(-13,60,26,.68,maple)
   row(6,i=>l('M'+(i*3-7.5)+' 64v26',maple,.54))
   both(()=>{o(8,57,3.52,3.8,K);hatch(6,60,4,1,1.85,maple)})
   at(0,16,1,.66,()=>{
    l('M-11 0H10M-4 4V-4M0 4V-4M4 3V-3M-7 0L-11 -4V4Z',K,1)
    p('M6 0L11 -5V5Z',K);o(9,-1,.73,.73,maple)
   })
   l('M-8 71L8 65V81L-8 85Z',K,2)
   at(0,75,.92,-.21,()=>skull(0,0,1,0,maple))
  })
  art('Moth Radio',night,()=>{
   flecks(rice)
   wheel(0,46,38,12,9,maple,.37)
   o(0,46,11,11,pumpkin)
   both(()=>{
    l('M1 43Q4 23 9 27Q11 31 9 31',rice,.61)
    p('M1 47Q5 33 13 30Q17 45 8 48Q15 55 8 70Q2 62 1 52Z',maple,.91)
    p('M2 47Q7 33 12 34Q14 44 2 47M3 51Q11 51 8 66Q4 62 3 51Z',K,.51)
    at(8,41,.81,-.66,()=>slit(0,0,1,foam,rice))
    o(6.65,56,1.53,2.54,pumpkin)
    row(4,i=>o(7+i*1.4,47-i*.58,.43,.43,K))
    l('M3 62Q11 72 3 78Q-1 81 2 84',maple,.6)
    row(3,i=>o(0,16,4.1+i*3.12,4.1+i*3.12,null,.51,foam))
   })
   o(0,49,2.16,9,rice,.71);row(5,i=>r(-2,46+i*2,4,.84,K));o(0,42,1.88,1.88,teal,.65)
   shine(0,16,.51,pumpkin);shine(0,91,1.1,maple)
  })
  art('Ribbit',L,()=>{
   const amphibian='#388230'
   rays(0,48,23,'#96ce42');flecks(pine)
   p('M-17 44L-13 29Q-7 20 0 32Q12 19 14 33L17 99H-17Z',amphibian,1.04)
   both(()=>{
    o(6,36,6.15,7.3,L,.66)
    o(6,36,4.48,5.86,rice,.74)
    o(5.55,37,3.2,3.54,K)
    o(4.55,35.4,1.12,1.25,rice)
    o(2,45,.62,.83,K)
    row(4,i=>o(i*1.6+6,46+i%2,1,1,L))
   })
   p('M-11 50Q0 53 11 49C9 75 -13 78 -11 50Z',K,1)
   p('M10 59Q-8 58 -7 76C-6 89 4 92 10 81C-5 83 -5 69 8 65Z',rose,.89)
   l('M8 62Q-5 64 -4 77',pumpkin,.72)
   at(1,12,.98,-.54,()=>{
    both(()=>{o(3,1,2.65,5.5,rice,.58);l('M2 0L4 2',K,.48)})
    o(0,0,1.9,5,K);both(()=>o(1.58,-3,1.6,1.6,pumpkin,.7))
   })
   p('M-14 90Q-6 85 5 95Q10 88 16 88V106H-14Z',pine,.7)
  })

  // After dark. A hand-inked crowd, old horror posters and tattoo ornaments.
  art('Boo Crew',maple,()=>{
   veneer()
   const wisp=(x,y,s,a,inverse=false)=>at(x,y,s,a,()=>{
    const fill=inverse?K:maple,eyes=inverse?maple:K
    p('M-7 8Q-9 -9 -1 -9Q7 -9 7 1Q7 9 11 6Q9 16 1 12L-5 9L-6 13Z',fill,.79)
    both(()=>o(2.3,-2,1.18,2.5,eyes));o(.44,3,1.5,1.93,eyes)
    hatch(-6,7,5,1.1,2.2,eyes)
   })
   for(const [i,dir] of [[0,1],[1,-1],[2,1]]){
    const y=i*31+7
    wisp(-7*dir,y,.94,.35,true);wisp(6*dir,y+4,1.2,-.15)
    skull(8*dir,y+16,.85,-.36,maple)
    wisp(-5*dir,y+18,1.33,-.48)
    wisp(2*dir,y+23,.73,.22,true)
   }
   skull(-3,91,1.56,.2,maple)
   l('M-4 19Q-5 15 -1 12M-2 20Q-2 16 1 15M-12 56Q-12 51 -7 49',maple,.52)
  })
  art('Street Tiger',rice,()=>{
   o(0,48,18,22,R);wheel(0,48,54,18,13,R,.42)
   both(()=>{
    stalk(7,28,1.12,-.76,pine)
    stalk(7,90,1.11,.41,pine)
    o(8,36,4.3,5.82,K);o(8,36,2.81,3.57,rose)
   })
   p('M-10 48Q-13 31 0 31Q13 31 10 48L14 52L11 52L13 57L9 56L7 65Q0 73 -7 65L-9 56L-13 57L-11 52L-14 52Z',O,.95)
   p('M-7 53L7 53Q7 68 0 67Q-7 68 -7 53Z',K,.52)
   p('M-4 63Q-3 57 0 60Q3 57 4 63Q0 69 -4 63Z',R,0)
   both(()=>{
    p('M0 32L6 33L1 35L0 38ZM10 36L4 36L2 39L6 38Z M11 40L7 41L11 43ZM11 46L7 48L10 49L13 52L8 51L11 55L7 54L6 48Z',K,0)
    p('M1 45Q3 39 8 42Q7 48 1 45Z',rice,.69)
    o(4.9,43.91,1.38,1.87,K);o(5.46,43.3,.47,.5,rice)
    l('M1 45L8 40',K,.91)
    p('M3 54L6 54L4 62Z',rice,.52)
    o(3.38,52,4.16,4.16,rice,.61)
    row(3,i=>o(2+i,52+i%2,.42,.46,K))
    l('M5 52L13 49M5 53L13 54M5 54L11 59',K,.37)
   })
   p('M-3 48Q0 47 3 48L0 51Z',K,.65)
   for(const y of [12,87])petal(0,y,.96,R,sun)
  })
  art('X Ray',night,()=>{
   const bone='#acedce'
   row(20,i=>r(-15,5*i,30,.16,pine))
   row(5,i=>r(-10+5*i,0,.16,100,pine))
   skull(0,37,1.26,-.13,bone)
   row(12,i=>at(0,49+i*1.82,1,.06,()=>o(0,0,1.55,.86,bone)))
   both(()=>{
    l('M1 51Q8 47 10 49L12 67M1 74Q4 67 9 76L3 83M11 73L7 86L9 96',bone,1.8)
    row(5,i=>at(0,53+i*3,1-i*.043,.1,()=>l('M1 0Q10 -3 8 3Q5 6 1 4',bone,1.06)))
    row(4,i=>at(9+i,71-i*.42,1,-.3,()=>l('M0 0V4',bone,.68)))
    p('M2 18Q5 12 5 8Q9 14 2 18Z',bone,0)
   })
   p('M2 56C-3 47 -8 56 3 64C17 51 4 48 2 56Z',pumpkin,.71)
   l('M-6 58H0L2 55L3 60L5 57H14',rice,.47)
   shine(0,18,1.16,bone)
  })
  art('Cyclops',rice,()=>{
   const iris='#1c73a7',green='#7f9f8c'
   // The loose, overlapping concentric lines are the wrinkles in the print.
   function lid(x,y,s,a,col){
    at(x,y,s,a,()=>{
     p('M-14 0Q-3 -21 14 0Q0 20 -14 0Z',green,.72)
     row(3,i=>at(0,i*1.16,1,0,()=>l('M-15 -2Q0 -17 15 -2M-13 3Q2 19 14 1',K,.29)))
     p('M-13 0Q0 -13 13 0Q0 13 -13 0Z',rice,.82)
     o(0,0,6.26,6.5,col,.72);wheel(0,0,28,3.5,2,K,.26)
     o(0,0,3.96,4.47,K);o(-1.8,-1.8,1.6,1.3,rice);o(1.02,2,.61,.61,rice)
     both(()=>l('M6 1L9 2L11 -.5M8 -1L12 1',pumpkin,.4))
     hatch(-7,-5,8,1.53,1.84)
    })
   }
   row(7,i=>lid(i%2?4:-5,4+i*15,.8,(i%2?1:-1)*.69,i%2?iris:pumpkin))
   lid(0,47,1.18,-.24,sun)
  })
  art('Melt Down','#497fd8',()=>{
   flecks(rice)
   // Glossy frozen pop, including the stick and a separate puddle.
   o(0,91,11.9,4,plum)
   p('M-3 64H3V89Q0 95 -3 89Z',maple,.8)
   l('M-1 68V88M1 76V85','#af6635',.51)
   p('M-11 25C-11 7 11 5 11 25V69Q8 74 7 67Q6 65 5 72Q4 94 1 73Q0 68 -3 74Q-6 81 -7 69Q-12 78 -11 64Z',rice,1)
   p('M-11 22Q-10 7 0 9Q11 9 11 23V33Q8 32 7 38T4 33Q0 27 -1 34Q-2 43 -5 32Q-7 27 -11 35Z',pumpkin,.84)
   l('M-8 25Q-9 17 -4 14M-8 29V28M7 18L8 23',rice,1.15)
   both(()=>l('M2 42L7 48M2 48L7 42',K,1.5));smile(0,53,1.57)
   o(-8,79,1.36,3,rice,.63);o(9,86,1,1.52,pumpkin,.52)
  })
  art('Bandage',plum,()=>{
   // A tiny bandaged wanderer trailing a loose end beneath a crescent.
   flecks(rice);o(0,13,6,6,sun);o(3,11,5.27,5.3,plum)
   o(0,48,16,25,'#733965')
   l('M-14 32Q-6 19 2 29T17 29M-14 75Q-3 66 2 71T16 72',rose,.61)
   const strip=d=>{ribbon(d,3.8,rice);l(d,maple,.33)}
   strip('M6 58C21 64 -2 66 6 75S-13 80 -5 88L6 92')
   at(0,46,1,-.16,()=>{
    strip('M-2 13L-5 21L-8 20');strip('M2 13L5 21L8 20')
    strip('M-4 8Q-11 13 -11 6');strip('M4 10Q12 12 11 4')
    p('M-5 3L4 2L6 16Q0 19 -6 16Z',rice,.8)
    l('M-5 10L5 13M-5 15L5 12M-5 13L5 9M-4 7L4 10',plum,.54)
    p('M-11 -5C-11 -20 11 -21 11 -5Q12 7 0 7Q-11 7 -11 -5Z',rice,.91)
    p('M-11 -7Q-2 -5 11 -8L11 -1L-10 1Z',K,.63)
    both(()=>{o(4,-3.5,2.36,2.95,sun);o(4.6,-3.6,1.34,1.73,K);o(4.92,-4.35,.53,.62,rice)})
    l('M-10 -10L8 -13M-6 -15L10 -8M-8 -11L4 -7M-9 2L6 5M-8 5L10 0M-6 1L3 3',K,.59)
    hatch(-8,-7.3,4,.87,2,plum)
    hatch(4,3,4,.77,1.55,plum,-.27)
   })
   shine(9,32,.71);shine(-9,62,.75,sun);shine(-10,28,.52,rose)
  })
  art('Haunted House','#785593',()=>{
   flecks(rice,85);o(-3,32,15,15,sun)
   for(const [x,y] of [[-3,14],[5,22],[-7,9],[-2,25],[6,13]])at(x,y,.88,.23,()=>p('M-4 -1Q-2 -2 0 0Q3 -3 4 -1Q1 -1 0 2Q-1 0 -4 -1Z',K,0))
   for(const y of [29,33,51,55])at(-3,y,.9,-.12,()=>p('M-13 0Q-6 -5 -3 -1Q0 -6 4 -3L14 0Z',plum,.41))
   p('M-15 102V71L-9 67L-8 43L-12 44L-5 26L2 42L7 37L6 28L10 27V39L15 49L10 47L11 68L15 72V102Z',K,.75)
   p('M-11 43L-5 27L1 41M-3 46L6 37L14 48M-13 58L-1 51L12 56',null,.68,F)
   l('M-8 59L-8 66M-6 58L-6 67M6 57L7 68M9 57L10 67M-12 70L13 68',F,.57)
   for(const [x,y] of [[-5,39],[-5,48],[5,46],[5,52]]){
    at(x,y,.91,-.17,()=>{r(-1.76,-3,3.52,6,sun);l('M0 -3V4M-2 -1H2',K,.5)})
   }
   p('M-3 68V60Q0 54 3 60V68Z',pumpkin,.49)
   o(1.91,64,.47,.51,rice)
   row(6,i=>at(0,69+i*3.3,1+.28*i,0,()=>l('M-3 0Q0 -.4 3 0',F,.62)))
   both(()=>l('M13 75L11 59L9 56M12 61L15 52L12 47',plum,1.17))
   ghost(-3,90,.61,-.32,rice);ghost(6,87,.37,.46,foam)
  })
  art('Sweet Tooth',foam,()=>{
   const candy=(x,y,s,a,col)=>at(x,y,s,a,()=>{
    both(()=>p('M2 0L6 -3L6 3Z',rice,.63))
    o(0,0,3.6,3.6,col,.52)
    l('M-3 1Q-2 -3 1 -2Q3 0 1 1Q-.5 2 -.7 0',rice,.68)
   })
   row(12,i=>candy((i%2?6:-6),7+8*i,1.15,i*.62,i%3?R:rose))
   o(0,47,16,19,rose,.82)
   at(0,49,1,-.18,()=>{
    p('M-10 1Q-17 -23 -1 -16Q16 -23 10 -2L8 10Q6 22 2 11Q0 1 -2 11Q-6 24 -9 10Z',rice,.97)
    p('M-4 -16L-2 -12L-4 -10L0 -7L-1 -10L1 -12L-1 -16Z',K,.15)
    both(()=>{eye(4.6,-5,1.03,.71);o(7.54,-.46,1.72,.93,rose)})
    p('M-6 -1Q0 1 5 -2Q2 9 -6 -1Z',K,.76)
    p('M-3 2Q1 0 3 1Q2 6 -3 2Z',pumpkin,.45)
    hatch(-8,9,4,.68,2.52)
    shine(5,-13,.69,sun)
   })
   at(6,60,.92,.43,()=>{
    ribbon('M0 0V12',1.05,rice);o(0,0,5.12,5.1,R,.73)
    l('M-4 1C-5 -6 5 -5 3 1C2 4 -3 3 -1 0Q0 -2 1 0',rice,1.12)
   })
   candy(1,87,1.7,-.33,pumpkin)
  })
  art('Cave Bat',pumpkin,()=>{
   wheel(0,41,47,8,32,plum,.43);o(0,44,13.3,14.8,sun)
   o(0,51,3.5,10,K)
   both(()=>{
    p('M0 42L5 33L4 46Q6 41 10 27Q15 32 17 48V63Q11 52 9 67Q5 59 0 73Z',K,.6)
    l('M3 51L11 34M4 52L9 62M11 34L10 58M11 34L15 53',plum,.93)
    p('M.5 46L4 44Q3 48 .5 46',sun,0)
    p('M1 50H2L1.6 54Z',rice,0)
    hatch(8,84,6,1,6)
   })
   p('M-15 0H16L9 32L7 15L5 18L1 7L-6 26L-9 16L-14 38Z',K,0)
   p('M-14 100L-10 72L-6 91L-3 86L2 94L8 84L14 91V101Z',K,0)
   skull(0,90,.78,.12,rice)
   shine(-4,32,.98,rice);shine(1,29,.41,rice)
  })
  art('Hot Sauce','#311933',()=>{
   const cayenne='#ed3221',fire='#ff6616'
   p('M-16 80V25Q-9 30 -11 39Q-5 26 -8 18Q-3 21 -3 28Q4 11 0 3Q10 12 6 27Q12 24 10 17Q17 38 9 44L15 40V86H-16Z',cayenne,0)
   p('M-14 84V42Q-7 47 -9 33Q-5 39 -4 32L1 16Q5 24 2 37Q10 32 10 28Q11 37 8 44L16 39V89Z',fire,0)
   p('M-15 75L-9 46Q-8 53 -5 51Q-2 45 -3 37L4 30Q7 41 4 44L13 39V70Q0 90 -15 75Z',Y,0)
   at(0,49,1,.22,()=>{
    p('M-8 19V-4Q-8 -8 -4 -10L-3 -19H3L4 -10Q8 -8 8 -4V19Q7 21 0 21Q-7 21 -8 19Z','#ad1026',1.35,C)
    p('M-7.4 18V-3Q-6 -10 -2 -9H3Q7 -7 7 -3V18Z',cayenne,.75)
    p('M-4 -22H4V-17H-4Z',T,.9);row(4,i=>r(-3+i*1.7,-21,.5,3,M))
    l('M-5 -4Q-5 -6 -2 -7M-5 14V16',C,.91)
    p('M-7.5 -1Q0 -4 7.5 -1V12Q0 15 -7.5 12Z',K,.7)
    p('M-3.2 10V8C-9 4 -3 -2 0 1Q6 0 5 6L3 8V10Z',C,.39)
    both(()=>{o(2.1,5,1.45,1.6,K);l('M1.1 9V10',K,.54)})
    p('M0 6L-1 8H1Z',K,0)
   })
   at(0,89,1,-.48,()=>{
    p('M5 -4C4 -11 -4 -5 -3 -2Q-3 3 -8 3Q1 7 5 -4Z',R,.62,C)
    l('M-1 -2Q0 0 -2 2',C,.45);l('M3 -5Q7 -5 8 -9',L,1.46)
   })
   shine(-8,32,.69);shine(9,61,.63)
  })
 }
 // Lunch counter. Deli paper, soda labels and cutaway still lifes.
 {
  const leaf='#206347',mustard='#df9737',toast='#992e19',paper='#ffebbd',bubble='#f47883'
  function trim(y,paint,alt){
   at(0,y,1,0,()=>row(2,j=>row(12,i=>r(-15+i*2.5,j*2.5,2.52,2.52,(i+j)%2?paint:alt))))
  }
  function sprinkles(y,scale){
   row(18,i=>at(i*7%21-10+Math.sin(i)*3,y+Math.sin(i*5)*scale,1,i*1.85,()=>{
    l('M-.65 0H.65',[C,Y,T,K,O][i%5],.64)
   }))
  }
  art('Big Slice','#f6e6bf',()=>{
   const sauce='#b62d22',pie='#f5af30',pep='#f34829'
   row(2,j=>row(9,i=>r(-16+4*i,16+j*66,4,4,(i+j)%2?sauce:C)))
   r(-14,21,28,60,sauce);r(-14,22,28,58,'#144d46')
   for(const [x,y] of [[-8,26],[7,37],[9,62],[-9,69],[5,73]])shine(x,y,.6,C)
   at(0,46,1,-.21,()=>{
    p('M-12 -10L-1 17Q1 20 2 14L12 -10Z',O,1.3)
    p('M-12 -11L-7 1Q-6 2 -6 6V11Q-4 13 -4 9V7L-1 14V26Q1 28 1 25L2 13L5 6Q6 5 6 10Q7 12 8 9V0L12 -11Z',Y,.77)
    for(const [x,y,s] of [[-6,-6,3.35],[4,-6,3.88],[1,3,3.1],[-1,10,1.6]]){
     o(x,y,s,s,pep,.53);o(x-.4*s,y-.25*s,s*.24,s*.17,sauce);o(x+.42*s,y+.17*s,.14*s,.18*s,sauce)
    }
    p('M-12 -8Q0 -13 12 -8Q17 -10 12 -15Q0 -21 -12 -15Q-16 -12 -12 -8Z',pie,.99)
    l('M-10 -13Q-6 -15 -2 -15M3 -15Q8 -14 10 -13',C,1)
    for(const [x,y] of [[-4,0],[1,-5],[5,-1],[-1,7]])at(x,y,1,.41,()=>p('M0 0Q-4 -1 -3 -3Q0 -3 0 0',G,.33))
   })
   for(const y of [9,92]){o(0,y,3.45,3.45,pep,.48);p('M0 '+y+'l-3 -2h2l1 -2l1 2h2Z','#144d46',0)}
  })
  art('Soft Serve','#55d2ca',()=>{
   const milk='#fff8e5',jam='#db235e',wafer='#f29d41'
   checks(milk,'#ffa1bc',4.4)
   p('M-16 15Q0 8 16 15V85Q0 92 -16 85Z','#56d5c2',1,milk)
   for(const z of [0,1])at(0,z?92:7,.54,.14,()=>{o(0,0,5,5,jam,.8);l('M-1 -2Q-4 -9 4 -10',K,1);o(-2,0,1,1,C)})
   o(0,49,12,21,'#159fa3',.8,milk)
   p('M-9 52L0 76L9 52Z',wafer,.94)
   both(()=>{row(4,i=>l('M'+(-7+i*1.5)+' '+(56+i*4)+'l'+(6-i*1.5)+' '+(7-i*1.75),W,.51))})
   p('M-9 52L-8 56Q0 59 8 56L9 52Z',Y,.68)
   p('M-10 51Q-11 47 -7 45Q-9 41 -5 39Q-6 35 0 34Q4 33 3 29Q9 34 6 39Q9 41 8 45Q14 51 9 53Q7 53 7 59Q5 63 4 59V54Q-6 57 -10 51Z',milk,.94)
   p('M-9 50Q-1 51 8 45C8 52 -6 55 -9 50ZM-7 45Q1 46 6 39Q9 44 -7 45ZM-5 39Q3 38 4 33Q6 38 -5 39Z',P,.4,jam)
   o(-2,30,3.5,3.3,jam,.67);l('M-2 29Q-3 24 3 22',K,.63);o(-3,29,1,.7,milk)
   for(const [x,y] of [[-6,49],[-2,41],[4,47],[1,37],[0,53],[-5,43],[7,51]])l('M'+x+' '+y+'l1.2 .7',x%2?Y:B,.79)
   shine(-8,32,.72,milk);shine(9,64,.83,milk);shine(-6,72,.57,milk)
  })
  art('Egg Drop',K,()=>{
   row(3,i=>at(i===1?1:-3,13+37*i,1,i*2,()=>{
    p('M-7 12C-14 9 -10 1 -13 -5C-14 -11 -8 -16 -3 -13Q6 -10 9 -13C14 -12 10 -3 14 4C17 13 10 13 7 10Q2 9 -1 13Q-5 17 -7 12Z',C,.6)
    o(0,0,7.1,7.3,O);o(-.74,-.82,6.45,6.55,Y)
    l('M-5 -2Q-4 -5 -1 -5',C,1.25);o(-5,.22,.52,.53,C)
    row(8,j=>o(Math.sin(j)*8.61,Math.cos(j)*9.57,j%2?.32:.49,.25,K))
   }))
   row(30,i=>r(Math.sin(i*4)*12,i*3.7,.51,.81,i%3?K:R))
  })
  art('Dill Pickle','#e6db97',()=>{
   for(const y of [9,85])trim(y,leaf,C)
   o(0,50,13,27,leaf,1,leaf);o(0,50,11.9,25.8,null,.5,C)
   at(0,50,1,.28,()=>{
    p('M-4 -17C1 -21 8 -18 6 -8C4 0 7 8 4 16Q-1 21 -5 16C-14 3 -5 -4 -7 -11Z','#a4bc40',.8,K)
    p('M1 -18C8 -16 3 -13 4 0Q6 19 -3 17C1 11 -5 -12 1 -18Z','#557e2a',0)
    l('M-4 -12Q-2 -16 0 -15M-4 -9Q-2 -5 -5 3',C,.68)
    row(18,i=>o(-1+Math.sin(i*6.87)*4,i*1.72-15,.55,.77,i%2?leaf:L))
   })
   both(()=>{l('M6 26Q9 20 7 15M8 20L3 16M8 21L11 17',leaf,.62);o(6,16,1,1,leaf)})
   star(0,89,1.22,Y)
  })
  art('Fizzy Pop','#143652',()=>{
   const peel='#d0ee3d',lime='#66be39',soda='#fa405c'
   rays(0,48,17,'#21727c')
   function slice(x,y,s,a){
    at(x,y,s,a,()=>{
     o(0,0,9.6,9.6,lime,.73);o(0,0,8.4,8.4,peel,.57,C)
     row(8,i=>at(0,0,1,i*Math.PI/4,()=>{l('M0 -8.4V0',C,.55);o(1.7,-4.1,.4,.86,C)}))
     o(0,0,1.2,1.2,C)
    })
   }
   slice(-1,9,.86,.14);slice(5,71,1.18,-.4)
   for(const [x,y,s] of [[-6,25,2],[3,27,1],[9,21,3],[-10,36,1],[10,40,2],[-9,77,3],[0,88,2],[6,92,1],[-5,93,1]]){
    o(x,y,s,s,T,.5,M);o(x-s*.3,y-.4*s,s*.28,s*.28,C)
   }
   p('M2 39Q0 28 -4 17Q1 18 4 31Q6 24 13 26Q8 28 6 36M0 38Q-11 33 -10 27Q-5 27 0 38Z',M,.48,C)
   at(0,51,1,.31,()=>{
    p('M-6 -17H6L8 -13V13L6 17H-6L-8 13V-13Z',soda,.85)
    o(0,-16.7,6.6,2.45,A,.78);o(-.6,-17,3,1.2,K)
    l('M-6 16Q0 18 6 16',C,1.1);l('M-6 -12V10',P,1.3)
    l('M-7 -10Q0 -7 7 -11M-7 9Q0 14 7 10',Y,.87)
    at(0,0,.92,-.55,()=>{
     p('M-13 -8L-6 -6L-5 -12L0 -7L4 -11L6 -6L13 -8L10 -1L14 4L6 5L5 10L0 6L-4 10L-6 6H-13L-10 0Z',peel,.87)
     for(const x of [-8,5])at(x,0,1,0,()=>l('M-1 4V-4Q6 -5 2 0L-1 1',K,1.95))
     o(0,0,2.46,4,null,1.99)
    })
   })
   shine(-9,66,.69);shine(7,86,.66)
  })
  art('Night Coffee','#17182f',()=>{
   const dark='#291939',milk='#ffe1ac',teal='#37c8ae'
   dots('#36335c',3,.27);stars()
   p('M-16 76V23L-7 17L-5 19L1 13L12 14L16 19V77Z','#343069',0)
   o(-3,30,8.6,8.6,Y);o(.5,26.3,8,8,'#343069')
   for(const [x,y,s] of [[7,18,.79],[-7,11,.65],[4,30,.66],[-10,41,.56],[10,35,.38]])shine(x,y,s)
   row(7,i=>at(i*4-12,76+(i*11%7)-6,1,0,()=>{
    r(-2,0,4,28,i%2?dark:'#121329')
    row(5,j=>r(-.6,1.7+j*3.25,1.3,1.4,(i+j*2)%3?Y:V))
   }))
   l('M-7 70V63H-4V70M-5.5 63V60M7 79V66H10V79M8.5 66V63',dark,.75)
   o(-1,62,12,3.4,teal,.87);o(-1,62,9,1.8,T)
   l('M5 49C15 44 14 58 3 57',K,4.7);l('M5 49C15 44 14 58 3 57',teal,2.75)
   p('M-11 46H7Q7 62 1 62H-5Q-11 61 -11 46Z',teal,.95)
   o(-2,46,9,3.75,milk,.83);o(-2,46.5,7.75,2.48,W)
   p('M-2 48Q-9 45 -4 45Q-3 45 -2 46Q0 44 2 45Q4 46 -2 48Z',milk,0)
   o(-5.4,54.5,.65,1.23,dark);o(1.4,54.5,.65,1.23,dark)
   l('M-4 56Q-2 60 0 56',dark,.72)
   p('M-5 44C-8 38 7 42 -1 33Q7 37 1 41Q-4 43 -5 44ZM1 44Q11 40 6 35Q14 41 1 44Z',milk,0)
   at(0,92,1,.6,()=>{o(0,0,3.4,5.1,'#ae563b',.56,milk);l('M0 -5C4 0 -4 1 0 5',milk,.66)})
  })
  art('Sushi Train','#f0dcb6',()=>{
   // Printed like a vertical menu with three salmon cuts and a red seal.
   r(7,-1,1,104,R);r(9,-1,.45,104,R)
   row(3,i=>at(-1.7,20+i*29,1,i%2?.41:-.25,()=>{
    o(0,2,8,12,C,.69);row(12,j=>o(5*Math.sin(j),j*1.5-6,.56,1.4,null,.27,'#c9b07d'))
    p('M-7 8Q-11 0 -4 -13L5 -12Q10 -5 6 10Q-1 7 -7 8Z',i===1?R:O,.86)
    row(5,j=>at(0,j*4-10,1,0,()=>l('M-6 3L0 -1L6 2',paper,.83)))
    if(i!==1)r(-9,-2,18,5,K)
   }))
   p('M4 86H10V92H4Z',R,0);l('M7 87V91M5 88H9M6 90H9',paper,.52)
  })
  art('Tin Fish','#20458c',()=>{
   const surf='#6ccaba',paper='#fff3cd',tomato='#ef4841'
   row(9,i=>r(-15+i*3.8,0,1.78,100,paper))
   r(-13,17,26,66,tomato)
   p('M-11 32Q-11 29 -7 29H7Q11 29 11 32V70Q11 74 7 74H-7Q-11 74 -11 70Z',Y,1)
   r(-9,31,18,41,K)
   for(const j of [-1,0,1])at(j*5.7,52,.94,j?0:Math.PI,()=>{
    p('M0 -14Q-5 -9 0 11L-2.8 15L0 14L2.8 15L.55 10Q6 -10 0 -14Z',paper,.57)
    p('M0 -14Q-5 -9 0 11Q-1 -4 0 -14Z',surf,.4)
    o(.65,-10,.79,.79,K)
    l('M-2 -8Q0 -6 2 -8M-1 -6L1 -4M-1 -3L1 -1M-1 0L1 2',K,.54)
   })
   p('M-10 31H10V36H-10Z',surf,.73);l('M-9 32H9',paper,.67)
   o(0,28,3.14,5.1,null,2.5,K);o(0,28,3.14,5.1,null,1.28,Y)
   for(const y of [10,88]){o(0,y,6,6,tomato,.8);star(0,y,.8,paper)}
  })
  art('Sesame Stack','#f2ab34',()=>{
   const sauce='#bb2d2b',bun='#f28c39',leaf='#8fc653',patty='#66302a'
   rays(0,50,14,'#ffd46a')
   for(const y of [18,78])row(9,j=>row(2,i=>r(-16+3.5*j,y+i*3.5,3.55,3.55,(i+j)%2?C:sauce)))
   l('M0 25L.54 53',K,.96)
   at(-.5,29,1,.4,()=>{o(0,0,3.56,2.45,T,.7);o(-1.6,.16,1.05,1.67,R,.37)})
   p('M-11 41C-12 29 12 29 11 41Q1 43 -11 41Z',bun,1)
   row(12,i=>at(7.5*Math.sin(i*5),35+i%3*1.8+Math.sin(i)*.48,1,i*3.7,()=>o(0,0,.33,.8,C)))
   for(const off of [0,12])at(0,44+off,1,off?.055:-.051,()=>{
    p('M-11 -2Q-4 -3 11 -2Q14 0 11 2Q9 4 7 2T3 2T-1 2T-5 2T-9 2Q-13 2 -11 -2Z',leaf,.75)
    p('M-9 3H9Q12 4 10 6L10 9H-10Q-13 4 -9 3Z',patty,.89)
    p('M-10 3L-3 8L1 4L4 5Q5 9 6 9Q8 9 8 5L11 3Z',Y,.61)
    p('M-10 10L-7 8L8 9L10 12H-10Z',R,.7)
   })
   p('M-10 67Q0 68 10 67Q12 73 7 73H-7Q-11 73 -10 67Z',bun,.9)
   l('M-6 70L0 71M6 36L8 38',C,.68)
   star(0,10,.85,sauce);star(0,90,.83,sauce)
  })
  art('Donut Orbit','#201746',()=>{
   // An orrery of iced rings, with the foreground arc crossing each glaze.
   for(const [x,y,s] of [[-10,6,.69],[-4,27,.73],[8,31,1.07],[-8,70,.78],[9,71,.43],[7,94,.96]])shine(x,y,s,paper)
   row(35,i=>o(11.7*Math.sin(i*3.3),i*2.94,.21+i%3*.11,.21+i%3*.11,i%2?A:C))
   for(const [x,y,s,a,glaze,light] of [[5,13,.82,.64,'#29bcb0',L],[-4,86,.88,.46,O,C],[0,50,1,-.64,'#fd6995',C]]){
    at(x,y,s,a,()=>{
     o(0,0,21,6,null,.82,light)
     o(0,.5,12.38,12.97,'#e17b37',1.05)
     o(0,-.46,11.94,11.92,'#ffb54c')
     p('M-12 -2Q-10 -15 1 -13Q11 -13 12 -4Q14 1 10 3C9 8 7 3 6 7Q4 11 0 8Q-1 12 -4 10Q-6 9 -6 6Q-10 5 -10 2Q-14 1 -12 -2Z',glaze,.74)
     o(0,-1,4.95,4.87,toast,.84);o(0,-.18,4.16,3.48,'#201746',.52)
     l('M-9 -5Q-6 -10 0 -10M3 -10L5 -9',paper,1.24)
     row(13,i=>at(0,-1,1,.46*i,()=>at(7.64,0,1,i*2.59,()=>l('M-1 0H1',[Y,K,C,B,leaf][i%5],.92))))
     l('M-21 0C-21 8 21 8 21 0',K,2.29)
     l('M-21 0C-21 8 21 8 21 0',light,1.38)
     o(-8,5.51,2.33,2.31,A,.64);o(-8.4,4.94,.66,.65,paper)
    })
   }
   at(1,31,.58,.77,()=>{
    p('M-1 -3L-5 14L2 6L4 -2Z',O,.67)
    o(1,-2,3.92,3.92,Y,.7);o(1,-2,2.18,2.18,paper)
   })
  })
 }
 // A walk down the block
 function towers(y,color,lights){
  row(6,i=>{
   const x=i*5-15,h=y+[8,3,14,26,12,19][i]
   r(x,h-20,5,105-h+20,color)
   row(10,j=>{if((i+j)%3)r(x+1,h-18+j*5,1.8,2.35,lights)})
  })
 }
 // Torn strips and dry strokes printed sideways like a pasted-up street poster.
 function pasteUp(style){
  const palettes=[
   ['#f8eaca','#fb4a7a','#caff19','#186feb'],
   ['#ff79b9','#14c5f4','#ffeb00','#1d1e29'],
   ['#5ee2fb','#e64eb5','#c4fb35','#fff6d7'],
   ['#fff4d8','#f24431','#ffa8c3','#0f54ca']
  ]
  const inks=palettes[style]
  function brush(x,y,s,a,col){
   at(x,y,s,a,()=>{
    p('M-19 -14L18 -11L16 12L-20 14Z',col,0)
    row(34,i=>{
     const xx=i-17,h=2.62*Math.sin(i*3.6+y)
     r(xx,-13+h,1.12+i%2,26+Math.sin(i*5.7)*4,col)
     if(i%3)r(xx,13+.86*h,.22,1.5+i%4,col)
    })
   })
  }
  r(-15,0,30,100,inks[0])
  brush(0,19,1.2,.32,inks[1]);brush(1,43,1.4,-.2,inks[2])
  brush(-6,73,1.16,-.34,inks[3]);brush(7,94,1,.18,inks[1])
  row(62,i=>{
   const x=13*Math.sin(2.4*i),y=2+(i*8.91)%97
   o(x,y,.11+i%4*.059,.15+i%5*.044,i%3?K:C)
  })
 }
 function tagPrint(style){
  const black='#17151d',pink='#ff4698',acid='#ddff3a',white='#fff7e1'
  // Each stamp has a slightly misregistered second color.
  function tag(x,y,d,scale,ang,ink){
   at(x,y,scale,ang,()=>{
    at(1,1.1,1,0,()=>l(d,black,2.75))
    l(d,black,2.3);l(d,ink,1.58)
   })
  }
  const zig='M-10 2L-7 -4L-6 3L-2 -3L0 2L3 -3L5 3L9 -4'
  const starMark='M-7 5L1 -7L3 7L-7 -1L8 -3L-7 5'
  if(style===0){
   tag(0,89,'M-4 -3C-8 -8 -13 -1 -11 3Q-9 7 -5 3L-4 0H-7M3 -5C-3 -4 -4 6 0 5S8 -6 3 -5M10 -6L9 1M8 5L8 5.2',.82,-.72,acid)
   tag(0,10,'M-5 -4L6 4M4 -6L-4 6',.92,.23,pink)
  }else if(style===1){
   const eight='M-4 0C-12 -6 -2 -8 -4 -3C-6 1 -2 0 -4 4C-7 9 -10 2 -4 0M1 -5C-3 -3 -3 7 0 5C3 5 4 -7 1 -5M8 0C3 -4 9 -8 10 -4C10 0 4 1 5 4C7 8 13 2 8 0'
   tag(0,10,eight,.89,-.32,white);tag(-5,67,starMark,.75,.16,pink)
  }else if(style===2){
   tag(.3,89,'M-12 -5L-11 5L-8 -1L-7 5L-4 -6M2 -5L-2 -5L-3 5H1M-2 0H1M4 -5H10M7 -5L6 5M13 -6L12 1M11 5L11 5.1',.77,-.43,white)
   tag(-3,10,starMark,.72,.32,pink)
  }else{
   tag(-1,90,zig,.89,-.16,acid);tag(0,12,'M-8 -1L5 0L1 -5M6 0L0 5',1,-1.09,white)
  }
 }
 // City poster series. Run the horizon through the truck plates and
 // reserve the 26–74 band for the illustration's main silhouette.
 const dusk='#4c2259',flame='#ff6143',saffron='#ffbc35',lagoon='#147489',pool='#76ecdc'
 function gull(x,y,s=1,color=K){
  at(x,y,s,-.19,()=>p('M-5 0Q-2 -1 0 1Q2 -2 5 -1Q2 0 0 3Q-2 .5 -5 0Z',color,0))
 }
 function ripple(y,tint,light){
  row(15,i=>{
   const x=i*11%24-12
   r(x,y+2.12*i,1+i%5*1.4,.44+i%3*.22,i%3?tint:light)
  })
 }
 art('Last Train','#ffc277',()=>{
  // Approach the elevated station at dusk. The front car breaks the skyline.
  const claret='#782948',silver='#dbd5bc'
  o(4,22,11,11,'#ff6940')
  row(9,i=>r(-14,15+i*1.74,28,.17+i*.04,'#ffe0a1'))
  towers(40,claret,O);towers(53,K,'#ed8560')
  p('M-14 62L15 47V105H-14Z',K,0)
  row(9,i=>l('M-17 '+(61+i*5.3)+'l34 -8',claret,1.45+i*.17))
  l('M-11 60L-23 98M3 60L15 97M4 60L18 91',silver,1.04)
  p('M3 35L16 28V53L4 65Z','#62768a',.9)
  for(const x of [6,10,13]){
   const y=38-x*.55
   p('M'+x+' '+y+'l2 -1.2v10l-2 1.4Z',saffron,.57)
  }
  l('M5 56L16 48M5 58L16 50M5 61L16 53',silver,.55)
  at(-3,49,.94,-.08,()=>{
   p('M-10 -11Q-10 -17 -6 -17H6Q10 -17 10 -11V16H-10Z',silver,1.35)
   p('M-9 -10Q0 -13 9 -10V4H-9Z',K,.69)
   r(-10,5,20,3,R)
   both(()=>{r(4,-8,4,10,'#50778d');l('M4 -2L8 -6',A,.5)
    o(6.4,10.6,2.55,2.55,K);o(6.4,10.6,1.69,1.69,Y)
    r(4.5,14,3.9,.66,K)
   })
   p('M-3 -10H3V15H-3Z',silver,.76)
   r(-2,-8,4,10,K);r(-1.4,-7,2.8,7,claret)
   o(0,-13,3.8,3.8,R,.85);l('M-1.1 -11V-15H1.5M-1 -13H.7',C,1.1)
   shine(-6,10.7,.91);shine(6.4,10.5,.55)
   r(-7,17,14,2,K);r(-3,17,6,3.5,silver)
  })
  l('M-14 23L11 1M-14 27L16 2M8 29L14 22',K,.51)
  gull(-1,20,.53);gull(6,15,.41)
  o(-1,89,6.7,6.7,R,.46,C);l('M-3 92V85H1.9M-3 88H1',C,1.86)
 })
 art('Golden Hour',saffron,()=>{
  row(25,i=>r(-16,i*1.74,32,.16+i*.046,flame))
  o(1,39,11.7,11.7,C)
  gull(-5,29,.61);gull(-1,25,.43);gull(7,34,.68)
  towers(56,flame,saffron);towers(69,dusk,O)
  // Water tank, ladder, and the slanted fire escape in silhouette.
  p('M-13 46L-6 40L1 46L-1 46V58H-11V46Z',K,.65)
  l('M-10 57L-12 75M-2 57L0 72M-10 59L-1 66M-2 59L-11 67',K,1.09)
  l('M-10 47V55M-8 48V53M-11 57H-1',dusk,.65)
  p('M-16 77L16 66V104H-16Z',K,0)
  row(4,i=>{const y=73+i*5;l('M-14 '+y+'l28 -9',K,1.4)})
  row(7,i=>r(-12+4*i,72-i*1.2,.74,13,K))
  both(()=>{r(1.5,80,6,15,flame);r(1.5,86,6,1,K);r(4,80,1,15,K)})
 })
 art('Bridge Club','#fedba2',()=>{
  const brick='#da6040',ink='#193143',mist='#87b9ae',surf='#347682'
  // Two spans in perspective, the river and broken reflections below.
  o(6,30,9.8,9.8,'#ef7850')
  row(10,i=>r(-16,8+i*3.25,18+8*Math.cos(i*3),.54,'#fff2c1'))
  gull(1,9,.69,ink);gull(-5,14,.45,ink);gull(5,34,.61,ink)
  towers(61,mist,'#f5cc9c');r(-15,65,30,36,surf)
  function pier(x,y,s){
   at(x,y,s,0,()=>{
    p('M-8 0H-5V1H-1V0H1V1H5V0H8V36H-8Z',brick,.76,ink)
    p('M8 0L11 2V34L8 36Z','#773e38',.55,ink)
    row(17,i=>r(-7.5,2.2+i*1.9,15,.25,'#f6a063'))
    both(()=>{
     p('M1.35 29V12Q1.35 8 4 6Q6.7 8 6.7 12V29Z',ink,.4)
     p('M2.6 22V12L4.4 8L6.2 12V22Z','#ffddac',0)
    })
    r(-9,31,18,1,ink);r(-8.5,35,17,1.6,ink);r(-8,3,16,1,ink)
   })
  }
  pier(10,46,.51);pier(-5,29,1.08)
  p('M-16 59L16 54V56L-16 64Z',ink,0)
  l('M-16 59L16 53',C,.68)
  for(const x of [-12,-4,3]){
   l('M'+x+' 30Q8 55 14 46M'+x+' 30L-15 55M'+x+' 30L13 54',ink,.48)
  }
  row(9,i=>l('M'+(4+i*1.28)+' '+(33+i*2.91)+'V54',ink,.32))
  r(-10.5,67,13,20,ink);r(-9,68,9,14,brick)
  row(13,i=>r(-16,69+i*1.39,32,.3+.1*i,surf))
  ripple(65,mist,C)
  at(4,88,.94,.05,()=>{
   p('M-8 0H8L4 3H-4Z',ink,0)
   p('M0 -10L-6 -1H0ZM1 -8V-1H5Z',C,0)
   l('M-5 5H4M-2 7H3',mist,.54)
  })
 })
 // Street furniture and architecture, printed as seven different posters.
 art('Walk Signal','#ffb12d',()=>{
  pasteUp(0)
  // A strolling pedestrian steps off the signal and onto the stripes.
  const night='#212330',green='#a8f7ac'
  row(14,i=>at(0,4*i,1,-.27,()=>row(9,j=>o(j*3.4-13,0,.24+i*.048,.24+i*.048,'#ff8534'))))
  r(-2,2,4,96,night)
  p('M-11 8H11V57H-11Z',night,1)
  r(-9,10,18,18,'#46232b');r(-9,32,18,22,'#103333')
  l('M-11 30H11M-9 56H9',C,.52)
  const hand=['00101000','10101010','10101010','11111110','11111110','11111111','01111111','01111110','00111100']
  hand.forEach((s,j)=>row(8,i=>{if(+s[i])o(-6+1.71*i,12+j*1.67,.72,.72,'#ff5736')}))
  p('M-16 72L16 62V104H-16Z',night,0)
  row(6,i=>at(0,72+i*5.8,1,-.31,()=>r(-9-i*1.22,-2,18+i*2.44,2.63,C)))
  // Swinging arms, white sneakers and a striped sock.
  at(-1,48,1,-.12,()=>{
   o(2,-9,3.56,3.56,green)
   p('M-1 -5L2 -5L5 0L9 2L8 4L3 2L1 0L2 5L7 10L6 18L2 18L3 11L-1 8L-6 15L-11 13L-10 10L-7 11L-3 4L-4 -1L-7 1L-8 6L-11 5L-10 -1Z',green,.75,night)
   l('M3 15H6M3 13.5H6',R,.76)
   p('M1 17H6Q12 18 10 21H1Z',C,.82)
   p('M-10 9L-8 12Q-9 18 -12 17L-13 10Z',C,.83)
   l('M1 20H10M-12 11L-11 16',night,.48)
  })
  shine(10,43,.57,C);shine(-7,54,.36,C);tagPrint(0)
 })
 art('Brownstone','#f3dbb4',()=>{
  // Offset rooflines and two ink values per facade suggest cut paper.
  function block(x,y,w,height,light,dark){
   at(x,y,1,0,()=>{
    p('M0 0l'+w+' -3v'+height+'l-'+w+' 3Z',light,0)
    p('M0 0L-4 -2L-4 75L0 79Z',dark,0)
    p('M0 0L-4 -2L'+(w-4)+' -5L'+w+' -3Z',C,0)
    row(3,i=>row(13,j=>{
     const a=(i+.5)*w/3,b=2+j*4.18-3*a/w
     r(a-.69,b,1.24,2.55,dark)
     r(a-.65,b+1.4,1.24,.23,light)
    }))
   })
  }
  o(4,17,6.32,6.32,'#e67345')
  block(-11,38,14,67,'#ba9a6b','#564134');block(6,29,10,80,lagoon,K)
  block(-5,50,10,55,flame,'#753e30');block(12,63,9,50,saffron,K)
  block(-10,74,10,38,'#765343',K);block(3,85,10,21,'#a5b5a1','#4c6b66')
  gull(-6,24,.72);gull(-2,29,.46)
 })
 art('Tank Top','#ff9c65',()=>{
  o(0,45,12,24,'#ffde8e')
  for(let y=30;y<=78;y+=3)r(-13,y,26,(y-28)*.037,'#db6041')
  towers(89,'#67434d',O)
  both(()=>{l('M6 47L9 84M8 54L-8 70M7 71L-7 83',K,1.25);r(7,18,.56,37,K)})
  p('M-10 32H10L9 55H-9Z','#ad4b36')
  row(12,i=>r(-9+i*1.54,32,.44,22,i%2?K:'#dd804c'))
  p('M-13 32L0 21L13 32Z',K)
  l('M-10 34H10M-10 52H10M-11 57H11M-9 70H9',K,1.32)
  l('M-5 29L0 24L8 30',C,.43)
  o(0,43,6,6,K);o(0,43,5,5,saffron);both(()=>o(1.7,42,.63,1,K));smile(0,44,.49)
  gull(-2,11,.83);gull(6,8,.58)
 })
 art('Boom Box','#232036',()=>{
  const pink='#f23a79',sky='#4cd9f5',milk='#ffedbf',black='#100e22'
  for(const [x,col] of [[-13,pink],[-8,O],[-3,Y],[2,M],[7,sky]])at(x,0,1,0,()=>{
   p('M0 0H4V23L10 35V69L4 85V105H0V85L6 69V35L0 23Z',col,0)
  })
  at(0,50,1,Math.PI*.5,()=>{
   p('M-11 -6V-11H11V-6H9V-9H-9V-6Z',black,.67,milk)
   p('M-19 -7H18L20 -5V9H-19Z',milk,.92,black)
   r(-18,-6,36,3,black);row(28,i=>r(-17+i*1.24,-5.7,.49,i%3?1:2,sky))
   r(-1,-6,1,3,pink)
   r(-18,-2,36,10,pink);r(-5.7,-2.4,11.4,11,black)
   both(()=>{
    for(const [radius,col] of [[5.72,black],[4.7,sky],[4,black],[3.15,pink],[2.52,black],[1.65,Y]])o(12,3,radius,radius,col)
    o(3,-.15,1.15,1.15,milk)
   })
   p('M-4 2H4V6H-4Z',sky,0);r(-3,3,6,1.58,black)
   row(6,i=>r(-4.2+i*1.44,7,1,.62,i===0?pink:milk))
  })
  for(const y of [12,89])at(0,y,1,y===12?.32:-.25,()=>{
   o(0,0,6,6,black,.6,milk)
   p('M-1 -4L3 -5L0 0L3 -1L-3 5L-1 1H-3Z',Y,0)
  })
 })
 art('Wet Paint','#191532',()=>{
  const acid='#d1f337',sky='#2adaee',hot='#ff5382'
  maple('#eab980','#d8a270')
  p('M-16 -4H16V52Q13 57 11 49V39Q9 34 8 43V56H-16Z',hot,0)
  for(let i=0;i<27;i++){
   const x=12*Math.sin(i*4),y=5+i*1.24
   o(x,y,.3+i%4*.26,.4+i%4*.21,i%2?K:C)
  }
  pasteUp(2)
  // Nested paint trails from the tilted can.
  for(const [w,col] of [[13,K],[11,sky],[7,acid],[3.6,K],[1.3,C]])
   l('M-16 16Q-2 4 7 14T-4 22Q-14 26 -7 33Q-4 35 4 29',col,w)
  p('M-16 48Q-9 55 -5 57Q4 60 10 49L16 47V100H-16Z',K,0)
  row(9,i=>{let x=-13+3.2*i,y=81+6*Math.sin(i*5);r(x,y,3.3,26,hot);o(x+1.65,y,1.65,3,hot)})
  at(-1,54,1,.32,()=>{
   p('M-8 -12Q-8 -17 -3 -18V-21H2V-18Q7 -17 8 -12V16Q0 20 -8 16Z',C,.98)
   l('M-8 -12Q0 -9 8 -12M-8 15Q0 18 8 15',K,.82)
   o(-1,-19,.85,.85,K)
   p('M-8 -9Q0 -6 8 -9V13Q0 16 -8 13Z',acid,.62)
   both(()=>{o(3,-2,1.32,2.54,K);o(2.62,-3,.41,.52,C)})
   p('M-6 2Q0 6 6 2Q5 11 0 11Q-5 10 -6 2Z',K,.7)
   p('M-4 8Q-2 5 0 7Q3 6 3 9Q-1 13 -4 8Z',hot,.34)
   l('M-6 -5V1M-6 5V10',C,.66)
  })
  shine(7,42,.94);shine(-10,67,.68,acid);shine(1,90,.72);tagPrint(2)
 })
 art('Checkers','#fae6b5',()=>{
  const board='#167375',red='#f54131',berry='#952132',coal='#191629',gold='#ffcf43'
  // Tilt the board so the jumping king can follow the open diagonal.
  at(0,50,1,.53,()=>row(12,i=>row(18,j=>r(i*7-42,j*7-63,7.07,7.07,(i+j)%2?board:C))))
  function piece(x,y,s,a,king,light){
   at(x,y,s,a,()=>{
    const top=light?red:coal,wall=light?berry:'#433c5e',rim=light?gold:C
    const chip=dy=>at(0,dy,1,0,()=>{
     p('M-10 0H10V3C10 12 -10 12 -10 3Z',wall,.87,coal)
     row(17,i=>{
      const t=i*.178+.14
      l('M'+(9.47*Math.cos(t))+' '+(6.11*Math.sin(t))+'v2.58',i%2?top:coal,.54)
     })
     o(0,0,10,6.58,top,.97,coal)
     o(0,0,8.35,5.26,null,.52,rim)
     o(0,0,7.15,4.17,null,.49,wall)
     l('M-8 -3Q-3 -7 2 -5.8',C,.47)
    })
    if(king)chip(4.1)
    chip(0)
    if(king){
     p('M-5 -2L-2 -.4L0 -3L2 -.4L5 -2L3 1.43H-3Z',gold,.38,coal)
     l('M-3 2.4H3',gold,.67)
    }else star(0,0,.65,red,.1)
   })
  }
  piece(3,10,.73,.26,false,false)
  piece(-6,26,.56,.19,false,true)
  piece(-4,59,.81,.45,false,false)
  piece(1,41,1.07,-.34,true,true)
  piece(6,78,.56,.33,false,false)
  piece(-2,88,.73,.02,true,false)
  for(const [x,y,s] of [[-7,34,.9],[8,50,.95],[-7,68,.45],[8,84,.66]])shine(x,y,s,gold)
  for(const [x,y] of [[3,54],[6,53],[9,52]])at(x,y,1,.13,()=>{
   l('M0 0Q6 11 -3 18',coal,1.64)
   l('M0 0Q6 11 -3 18',gold,.8)
  })
 })
 art('Rooftop Radio','#19222d',()=>{
  const etch='#edcfa2'
  row(12,i=>o(0,34,i*2+1,i*2+1,null,.31,i%3?etch:O))
  o(0,34,3.1,3.1,O,.52,etch)
  p('M0 37L11 84H-11Z',K,.64,etch)
  row(8,i=>at(0,40+i*5,1,0,()=>both(()=>l('M-'+(1+i)+' 0L'+(2+i)+' 5',etch,.46))))
  both(()=>l('M2 50L12 62M4 60L14 73',etch,.36))
  towers(88,'#0e111e',etch)
  row(3,i=>shine(-6+i*7,11-i*3,.58,etch))
 })
 // Night sky • small editions on warm stock. Angles are in radians.
 {
  const paper='#fae9c6',night='#12131f',foil='#daae67',jade='#17433e',rust='#ce4028',ice='#b7d5c3'
  const turn=(n,f)=>row(n,i=>at(0,0,1,i*2*Math.PI/n,()=>f(i)))
  function dust(col,n=54){
   row(n,i=>{const s=.10+.09*(i%3);o(i*7.9%27-13,2+i*i*1.27%96,s,s,col)})
  }
  function halo(x,y,s,col){
   at(x,y,s,0,()=>{
    turn(36,i=>l(i%3?'M0 -11.7V-9.4':'M0 -14V-9.4',col,.3))
    o(0,0,8.6,8.6,null,.35,col)
   })
  }
  art('Orbit',paper,()=>{
   const blue='#164280'
   at(0,49,1,-.33,()=>{
    row(6,i=>o(0,0,6+i*2.4,23+i*5,null,.27,blue))
    o(-6,6,8.4,8.4,rust)
    row(11,i=>{const w=Math.sqrt(68-(i*.76-3)**2);r(-6-w,3+i*.76,w*2,.15+i*.03,paper)})
    o(4,-19,4.8,4.8,blue)
    o(-7,-1,1.5,1.5,blue)
    o(8,23,2.8,2.8,rust)
   })
   at(1,49,1,-.88,()=>{o(0,0,17,3.9,null,.7,blue);o(12,-2.8,2,2,blue)})
   row(2,i=>at(0,9+82*i,.32,0,()=>{halo(0,0,1,blue);o(0,0,6,6,rust)}))
   shine(8,35,.71,rust);shine(-8,70,.62,blue)
  })
  art('Moon Pie','#163966',()=>{
   dust(ice);halo(0,48,1.15,foil)
   p('M4 35C-13 33 -16 63 5 60 Q0 59 .2 55 Q2 53 1 52 L2 51 L1 49 Q6 50 2 46 Q-2 40 4 35Z',paper,.65,night)
   p('M-4 37Q-15 52 0 60 Q-9 50 -4 37',foil,0)
   l('M-5 43Q-3 40 -1 42 M-5 44Q-2 46 -1 43M-4 45l-.7 1M-3 45v1.5M1 52Q-1 53 -3 51 M-5 50Q-4 49 -3 50',night,.48)
   o(-4,48,1.4,.9,'#ed884d')
   shine(7,44,1.18,foil);shine(-6,29,.72,paper);shine(4,9,.8,paper)
   row(4,i=>at(0,66+i*8,1,0,()=>{
    if(i%2)c.scale(-1,1)
    p('M-16 -11Q-9 -12 -7 -4Q-3 -7 0 -1C14 -5 12 4 5 2Q6 7 18 4V12H-16Z',[ice,paper,'#396286',night][i],.45,night)
    l('M-8 -3Q-10 -8 -14 -5 M-3 1Q-5 -3 -8 0M3 1Q4 -1 7 0',foil,.38)
   }))
  })
  art('Safety Pin','#303e63',()=>{
   const denim='#456193',milk='#fff4d5',edge='#192943'
   row(132,i=>at(0,i,1,-.54,()=>r(-16,-.2,32,.22,denim)))
   at(0,46,1,-.32,()=>{
    p('M-15 -9H10V23H-15Z','#9cb9d2',.4,edge)
    for(let i=0;i<14;i++){r(8,-8+i*2.2,.33,1.38,edge);r(-14+i*1.62,21,1,.33,edge)}
    o(-1,10,10,10,Y,.93,edge);o(-1,10,8.91,8.91,null,.38,W)
    for(let i=0;i<24;i++)at(-1,10,1,i*Math.PI/12,()=>r(-.12,-9.92,.32,1.55,edge))
    for(const x of [-4,1])o(x,8,1,1.98,edge)
    l('M-6 12Q-1 19 4 12',edge,.93)
   })
   at(.5,32,1,.7,()=>{
    const path='M-2 -9L-2 10C-2 16 4 14 2 10Q.8 8 -1 10M2 10V4M2 -10V-3'
    l(path,edge,2.08);l(path,milk,1.04)
    p('M-3 -8Q-5 -14 2 -13Q5 -13 3 -6L-.5 -8Z','#c0dbe2',.7,edge);l('M-2 -11H1',milk,.58)
   })
   for(const y of [11,86]){star(0,y,1.5,O,.23);star(0,y,.88,milk,.23)}
   both(()=>row(41,i=>r(11.7,10+i*2,.31,1.2,Y)))
  })
  art('Abduction','#342457',()=>{
   dust(F);o(4,24,10,10,'#ea7076')
   row(3,i=>at(i%2?-6:1,56+8*i,1,0,()=>p('M-23 0L-12 -11L-7 -5L-3 -7L3 0L12 -13L22 -2V40H-22Z',['#93507c','#633970',night][i],0)))
   p('M-5 37L-12 80Q0 84 12 80L5 37Z','#51bfac',0)
   p('M-3 36L-6 81Q0 84 6 81L3 36Z',L,0)
   o(0,35,6.2,7.7,M,.7,night)
   o(0,33,3.6,4.1,night);both(()=>o(1.5,33,.7,1.2,L))
   o(0,37,11.8,3.8,'#a888ff',.72,night)
   row(7,i=>o((i-3)*3.05,38-i*(6-i)*.085,.77,.77,L,.34,night))
   at(-.3,57,1.12,-.42,()=>{
    p('M-4 6V-1C-4 -8 4 -8 4 -1V6L1 4L-1 6L-2 4Z',paper,.76,night)
    both(()=>o(1.5,-1.8,.7,1.35,night))
    o(0,.8,.58,.8,night)
   })
   both(()=>row(4,i=>at(6+i*2.6,86,1+i*.32,0,()=>p('M0 -16L-2 -11H-1L-3 -7H-2L-4 -3H4L2 -7H3L1 -11H2Z',night,0))))
   shine(-5,12,.72,F);shine(0,91,.82,M)
  })
  art('Lunar Landing',night,()=>{
   const teal='#579294',orange='#f86736'
   dust(paper,82);o(5,34,14,14,orange)
   row(5,i=>r(-15,40+i*1.56,30,.38+i*.2,night))
   shine(-3,10,.72,paper);shine(-9,27,.65,paper)
   p('M-15 59L-4 54L2 57L11 52L16 55V103H-16Z',teal,.55,paper)
   p('M-16 60Q-5 57 15 71V104H-16Z',paper,.65,night)
   row(12,i=>at((i*7.2)%24-12,72+i*4.1%25,1+i%3*.55,0,()=>{
    o(0,0,2,.62,night);o(-.25,.3,1.85,.44,teal)
   }))
   p('M-16 70Q-10 66 4 64L-3 70L-16 74Z',teal,0)
   o(-6.6,68.2,3.3,.58,night);o(4,64.96,3,.44,night)
   l('M8 68V31',night,1.28);l('M8 68V31',paper,.46)
   p('M8 32C4 30 2 36 -5 33L-4 40Q0 42 8 39Z',night,.5,paper)
   shine(2,36.4,.57,orange)
   at(-2.8,43,1,0,()=>{
    p('M-6 1H0V12H-7L-8 8Z',teal,.69,night)
    r(-7,5,4,1,orange)
    p('M-4 11H4L7 20Q10 20 9 22H3L0 16L-3 23Q0 23 -1 25H-7Z',paper,.75,night)
    l('M-6.5 24H-2 M3 21H8 M-5 18L-2 19 M3 17L6 16',night,.66)
    l('M-5 20L-3 20.6 M4 18L6 17.6',orange,.87)
    p('M-3 3L3 2L8 5L10 2Q13 1 12 5L8 9L4 7V13H-4L-4 10L-6 15Q-9 16 -8 11L-7 6Z',paper,.72,night)
    l('M5 4L4 7 M-4 6V10M8 4L10 6 M-8 11L-5 12 M-4 11H4',night,.55)
    r(-1.9,6.2,4.4,3.55,night);r(-1,7,2.6,.83,orange)
    o(0,-1,6.6,6.65,paper,.82,night)
    o(1,-1,5.4,4.96,night);o(-5.4,-.5,1.3,2.6,teal,.48,night)
    p('M-4 0L-1 -1L2 1L6 -2Q5 3 1 3Q-2 3 -4 0Z',teal,0)
    shine(2.6,-2,.49,paper);l('M-3.5 -2Q-3 -4 0 -5',paper,.43)
   })
  })
  art('Alien Visit','#cbfd3b',()=>{
   const ink='#1b1331'
   row(16,i=>at(0,50,1,i*Math.PI/8,()=>p('M0 0L0 -61L9 -61Z','#98d632',0)))
   both(()=>l('M3 6L9 12L4 17L11 24L6 29 M4 70L10 76L5 82L9 87L1 95',ink,.7))
   p('M0 68C-5 68 -16 45 -10 36 Q0 23 10 36C16 45 5 68 0 68Z','#b384f9',1.25,ink)
   both(()=>{
    p('M-9 44Q-1 46 -1 56Q-10 56 -9 44Z',ink,.9,ink)
    shine(-5,50,.57,L)
    l('M-9 41Q-3 42 -2 46 M-7 55Q-5 57 -3 57 M-1 63L-2 62M-1 59L-.6 58',ink,.6)
    row(4,i=>o(-7+i*.77,37+i*.66,.45,.45,ink))
   })
   p('M-5 38Q0 32 5 38Q0 45 -5 38Z',paper,.7,ink)
   o(0,38,2.4,2.4,ink);o(.8,37,.69,.69,paper)
   l('M-3 60Q0 63 3 60',ink,.84)
   shine(0,12,1,ink);shine(0,78,1.3,ink)
  })
  art('Eclipse',night,()=>{
   dust(foil);halo(0,49,1.02,foil)
   o(0,49,8,8,foil);o(0,47.6,7.6,7.7,night,.25,foil)
   l('M0 6V31 M0 66V95',foil,.28)
   row(2,i=>at(0,i?98:0,1,i?Math.PI:0,()=>{
    o(0,30,3.1,3.1,foil);o(0,28.5,3.1,3.3,night)
    o(0,8,2.8,2.8,night,.45,foil);o(0,8,1.3,1.3,foil)
    both(()=>{shine(7,29,.57,foil);shine(10,65,.34,paper)})
   }))
   p('M-6 49Q0 42 6 49Q0 56 -6 49Z',paper,.54,foil)
   o(0,49,3.4,3.4,night);o(0,49,1.7,1.7,foil);o(.65,48,.59,.59,paper)
  })
  art('Meteor Shower','#33297b',()=>{
   dust(paper)
   ;[[-6,23],[5,38],[-7,54],[1,68],[-3,88]].forEach(([x,y],i)=>at(x,y,i===2?.76:1,.39,()=>{
    const col=[M,O,'#f883a3',Y,M][i]
    p('M-3.4 0L0 -29L1 -10L3 -15L3.4 0Z',col,.53,night)
    l('M-5 -5V-17M5 -2V-10 M-1 -6L0 -16',paper,.38)
    o(0,0,4.7,4.7,col,.67,night)
    star(0,0,.78,paper)
   }))
   row(6,i=>shine(9-i%2*18,8+i*15,.52,paper))
  })
  art('Crosswalk','#24263a',()=>{
   // Looking down from the corner. A cab waits at the stop bar.
   const butter='#fff5d7',tar='#18192a',paint='#ffbf23',melon='#fa4141',sea='#14c6ae'
   row(120,i=>o((17.31*i)%27-13,8+i%84,.12+i%4*.03,.18,'#47485a'))
   both(()=>{
    r(.55,0,1,17,paint);r(.55,96,1,5,paint)
    l('M7 19L13 17M8 23H13M7 26L13 29',paint,.79)
   })
   p('M-6 5Q0 3 6 5Q8 7 8 22L7 25Q0 27 -7 25L-8 22Q-8 7 -6 5Z',paint,.87,tar)
   p('M-5 6.6Q0 5.3 5 6.6L4.4 9H-4.4ZM-6 19L-4.7 15H4.7L6 19Q0 20 -6 19Z',tar,.49)
   l('M-4 18L-2 16M-1 18L1 16','#749cbc',.54)
   r(-3.5,10.8,7,2.4,butter);row(4,i=>r(i*1.7-3,11.55,.9,.9,tar))
   both(()=>{
    p('M5.8 9L6.9 12V16L5.8 14Z',tar,.38)
    o(8,16.5,1.35,.77,paint,.57)
    o(5.1,22.7,1.7,1.03,butter,.62)
    l('M6 7V8',melon,1.52)
   })
   l('M-2 24H2',tar,.9)
   r(-14,27.5,28,1.18,butter)
   r(-14,74.1,28,1.18,butter)
   row(6,i=>p('M-15 '+(34.5+i*7.05)+'l30 -4.5v3.95l-30 4.5Z',butter,0))
   // Tied, mismatched canvas sneakers mid-stride. Keep the toes clear of both trucks.
   function step(x,y,angle,col){
    at(x,y,1,angle,()=>{
     const sole='M-5 -3C-6 -13 5 -14 5 -5L4 5C4 12 -4 12 -4 5Z'
     at(1,1,1,0,()=>p(sole,tar,1.36,tar))
     p(sole,butter,1,tar)
     p('M-4.2 -2L-4.4 -5Q0 -8 4.2 -5L3.2 5C3.1 10 -3.2 10 -3.2 5Z',col,.6,tar)
     l('M-3.4 -6.5Q0 -8.3 3.4 -6.5',tar,.39)
     o(0,4.8,2.57,3,tar,.58);o(0,5.25,1.63,1.8,paint)
     both(()=>o(.56,4.86,.2,.44,tar))
     l('M-.84 5.52Q0 6.85 .84 5.52',tar,.37)
     for(const a of [-4,-2.3,-.6])at(0,a,1,0,()=>{
      both(()=>o(1.88,0,.64,.62,tar))
      l('M-2 0L2 .26',butter,.82)
     })
     const bow='M-2.8 3L0 1C-5 -2 -7 3 -1 1C4 -2 6 3 0 1L4.5 3.4'
     l(bow,tar,1.44);l(bow,butter,.69)
    })
   }
   step(4.3,41,.18,melon);step(-4.8,59,-.16,sea)
   for(const [x,y] of [[-8,39],[8,63]])at(x,y,1,0,()=>{
    l('M-3 0H3M0 -4V4',tar,1.26);shine(0,0,.68,paint)
   })
   // The same warning gold marks both ends of the crossing.
   p('M-15 79H15V86H-15Z',paint,0)
   row(8,i=>row(2,j=>r(-16+i*4.15+(j?2.08:0),80.3+2.12*j,2.09,2.15,tar)))
   row(2,i=>at(0,88+i*4.6,1,0,()=>p('M-5 3L0 -1L5 3L0 1.8Z',paint,.62,tar)))
  })
  art('Mirror Ball','#251745',()=>{
   const neon=['#f95c94','#ffbd54','#b482f7','#7656bf','#5bc2de','#a7f9e8']
   for(let j=0;j<24;j++)at(0,47,1,Math.PI*j/12,()=>p('M0 0L-1 -64H9Z',j%2?'#482278':'#352559',0))
   l('M0 -2V34',C,.48)
   o(0,47,12,12,K,1.06,C)
   function tile(i,j){
    const a=(i-5)*Math.PI/10,b=j*Math.PI/12
    return [Math.sin(a)*Math.cos(b)*11.7,47+Math.sin(b)*11.7+Math.cos(a)*Math.cos(b)*1.3].map(x=>x.toFixed(2)).join(' ')
   }
   for(let j=-6;j<6;j++)for(let i=0;i<10;i++){
    const d='M'+tile(i,j)+'L'+tile(i+1,j)+'L'+tile(i+1,j+1)+'L'+tile(i,j+1)+'Z'
    p(d,(i*3+j*5)%7===0?C:neon[(i+Math.floor(j/3)+19+i*j%2)%6],.28)
   }
   for(const [x,y,s] of [[-8,42,1.25],[6,55,1.5],[7,19,1],[-5,78,1],[2,87,1.4],[-6,8,.56],[5,68,.53],[-9,61,.62]])shine(x,y,s,'#fffeed')
   row(30,i=>o(Math.sin(9*i)*11,i*3.5,.27,.27,P))
  })

  // Herbarium
  function leaf(x,y,s,a,col=jade,line=paper){
   at(x,y,s,a,()=>{
    p('M0 0Q-8 -7 0 -17Q7 -7 0 0Z',col,.35,line)
    l('M0 0Q-1 -6 0 -14 M-.4 -5L-2.6 -9 M-.3 -8L2 -12',line,.32)
   })
  }
  function daisy(x,y,s,n,col,mid,ink){
   at(x,y,s,0,()=>{
    turn(n,i=>{p('M0 0C-1 -2 -3 -8 0 -8C3 -8 1 -2 0 0Z',col,.31,ink);l('M0 -2V-5',ink,.24)})
    o(0,0,2.5,2.5,mid,.32,ink)
    turn(8,()=>o(0,1.55,.22,.22,ink))
   })
  }
  art('Daisy Chain','#50715c',()=>{
   dust(ice)
   l('M3 99C-20 66 22 50 -6 3',ice,.6)
   row(7,i=>{
    const side=i%2?-1:1,y=i*13.4+10
    leaf(0,y,.85,side*1.19,jade,ice)
    daisy(-side*4,y,.80+i%3*.24,i%2?11:14,paper,'#ffc04a',jade)
   })
  })
  art('Desert Bloom','#f9d59f',()=>{
   const dusk='#d95937',shadow='#4d2d46'
   o(5,34,10.3,10.3,dusk)
   row(5,i=>r(-6,37+1.31*i,23,.19+.13*i,'#f9d59f'))
   p('M-15 31L-11 32L-10 39L-6 42L-5 37H-2L0 45L4 46L9 42L12 36H15V72H-15Z','#e09563',0)
   p('M-15 41L1 50L7 45L8 37L12 36L15 46V77H-15Z','#ae4633',0)
   p('M-16 49Q0 54 14 60V101H-16Z',shadow,0)
   row(8,i=>at(0,64+i*3.8,1,0,()=>{
    l('M-15 0Q-4 6 14 -2',i%2?foil:dusk,i%2?.41:1)
   }))
   ;[[-2,75,1.3,-.15],[0,63,.97,.66],[-5,57,.75,-.36],[-1,56,1.05,-.03],[6,54,.63,.31]].forEach(([x,y,s,a],i)=>at(x,y,s,a,()=>{
    p('M0 0C-5 -2 -8 -14 -1 -15C7 -16 7 -6 0 0Z',i%2?jade:'#25665b',.55,paper)
    p('M-1 -1Q-7 -11 -1 -14Q-5 -11 -1 -1Z',ice,0)
    row(11,j=>at(-2+j%3*2,-4-j*.77,.56,0,()=>l('M-.5 -.7L0 .5L.7 -.7',paper,.58)))
    if(i>1){
     p('M0 -14Q-5 -14 -6 -19L-3 -18L-2 -21L0 -19L2 -22L3 -18L6 -20Q6 -15 0 -14Z','#ed4c48',.45,night)
     p('M0 -14L-3 -17L-1 -16L0 -19L1 -17L3 -18Q3 -15 0 -14Z',Y,.37,night)
    }
   }))
   row(4,i=>at(0,88+i*4,1,0,()=>p('M-16 0Q-3 -8 15 -1V14H-16Z',[dusk,'#d38a57',shadow,night][i],.4,shadow)))
   row(3,i=>at(i*4-7,12-i%2*3,.75,0,()=>l('M-3 -.8Q-1 -1 0 .7Q1 -1 3 -.8',shadow,.69)))
  })
  art('Mushroom Park','#122337',()=>{
   const gold='#ffe371',leaf='#2eb08c',cream='#ffe8b7'
   dots('#364b54',4,.35);stars(gold)
   o(-2,12,6.7,6.7,gold);o(.8,9.6,6.1,6.1,'#122337')
   both(()=>{p('M16 15Q5 24 6 47Q11 30 16 31ZM14 34Q6 42 13 66Z','#216458',0)})
   p('M-16 57Q0 45 16 54V103H-16Z','#186454',.68)
   p('M-15 65Q2 52 15 61V101H-15Z','#113942',.69)
   p('M-1 58C7 62 -19 65 3 73S-7 81 -3 102H12C1 85 28 77 4 69C-10 65 13 63 0 58Z','#f7b343',.52)
   const cap=(x,y,s,a)=>at(x,y,s,a,()=>{
    p('M-4 -3Q-2 7 -6 17Q0 20 6 17Q3 10 4 -3Z',cream,.8)
    p('M-11 0Q0 8 11 0L1 -7Z',O,.67)
    row(5,i=>l('M0 -1L'+(i*4-8)+' 1.6',W,.44))
    p('M-12 1Q-7 -14 0 -14Q7 -14 12 1Q0 -3 -12 1Z','#f34d34',.96)
    for(const [x,y,r] of [[0,-10,2.45],[-6,-4,1.75],[4,-5,2.2],[8,-2,1.2],[-3,-7,1]])o(x,y,r,r,cream)
    o(0,7,2.22,2.22,gold,.55);l('M-2 7H2M0 5V9',K,.45)
    p('M-2.5 18V14C-2.5 10 2.5 10 2.5 14V18Z',W,.59);o(1,15,.42,.49,gold)
   })
   cap(-1,40,1,-.11);cap(-9,57,.47,-.24);cap(9,53,.54,.24)
   both(()=>row(5,i=>at(12-i*2.45,91+i%3*4,.89,.1-i*.23,()=>{
    p('M0 12Q-6 3 0 -8Q6 1 0 12Z',i%2?leaf:'#89ce69',.83);l('M0 -4V9',T,.56)
   })))
   for(const [x,y] of [[-9,21],[4,19],[-9,46],[9,38],[8,64],[-6,77]])shine(x,y,.57,gold)
  })
  art('Banana Leaf','#ebd7a2',()=>{
   const green='#518163',yellow='#ffb629'
   o(5,37,14,14,'#ea7647')
   function frond(x,y,s,a,col){
    at(x,y,s,a,()=>{
     p('M0 0C-12 -4 -7 -18 0 -26C4 -22 7 -16 6 -12L3 -10L6 -11Q7 -3 0 0Z',col,.38,paper)
     l('M0 3Q-1 -9 0 -23',paper,.53)
     row(9,i=>at(0,-3-1.91*i,1,0,()=>both(()=>l(i<2?'M0 0L4 -3':i<6?'M0 0L5 -4':i<8?'M0 0L4 -3':'M0 0L2 -3',paper,.26))))
    })
   }
   frond(-14,26,1.04,.33,jade);frond(12,0,.99,-2.76,green)
   frond(-13,52,1.38,.34,green);frond(16,46,1.22,-.17,jade)
   frond(16,77,1.16,-.26,green);frond(-6,90,1.14,-.28,jade)
   l('M-16 74Q-1 70 16 61',night,2.21)
   l('M-16 74Q-1 70 16 61','#bd7b40',1)
   l('M-3 64L-1 69L0 70M1 62L2 67L4 68',night,.85)
   p('M-6 59L-11 81L-7 76L-6 78L0 63Z',night,.58,paper)
   p('M-7 49C-8 46 -11 39 -5 36C3 32 7 41 6 48C9 59 5 67 -2 65Q-12 63 -7 49Z',night,.56,paper)
   p('M0 44Q7 43 6 55C6 63 1 63 0 58Q-1 53 -4 50Q-3 46 0 44Z',paper,0)
   p('M-1 42C1 35 15 36 11 50Q10 45 0 46Z',yellow,.63,night)
   p('M8 39Q14 42 11 50Q10 47 7 46Z',rust,0)
   l('M0 44Q8 43 11 47',night,.53)
   o(-3,42,2.07,2.07,M);o(-3,42,1.42,1.42,night);o(-2.6,41.5,.48,.48,paper)
   p('M-8 53Q-3 47 -2 55Q-1 62 -8 67Q-6 62 -8 53Z',night,.47,ice)
   l('M-6 55Q-4 58 -6 62M-4.5 54Q-3 56 -4 59',green,.48)
   frond(14,103,1.29,-.39,jade);frond(-12,107,1,.72,green)
  })
  art('Cherry Bomb','#f5d8a7',()=>{
   const scarlet='#e63928',wine='#801634'
   at(-2,33,1,0,()=>{
    turn(21,i=>p(i%3?'M-1 -3L0 -10L1 -3Z':'M-1 -3L0 -19L1 -3Z',i%2?scarlet:night,0))
    star(0,0,1.41,Y,.16)
   })
   l('M-4 51Q-6 44 2 41Q2 49 5 56 M2 41Q6 35 -2 33',night,1.73)
   l('M-4 51Q-6 44 2 41Q2 49 5 56 M2 41Q6 35 -2 33',foil,.65)
   leaf(2,42,.86,-1.23,jade,paper);leaf(1,43,.78,.82,jade,paper)
   ;[[-5,55,1,-.16],[4,63,1.06,.23]].forEach(([x,y,s,a],i)=>at(x,y,s,a,()=>{
    p('M-2 -6V-9H2V-6Z',foil,.68,night)
    o(0,0,7.34,7.34,scarlet,.77,night)
    p('M-7 -1Q-3 6 3 3Q6 1 7 -3Q8 3 3 6Q-5 9 -7 -1Z',wine,0)
    l('M-5 -2Q-4 -5 -2 -5',paper,.86)
    if(i){
     p('M-2 3V1C-6 0 -4 -5 0 -5C5 -5 5 0 2 1V3Z',paper,.5,night)
     both(()=>o(1.52,-1.82,.87,1.07,night))
     l('M-.67 2V3M.67 2V3',night,.4)
    }else shine(.3,-.5,.77,paper)
   }))
   row(5,i=>at(0,79+i*3.52,1,0,()=>{
    p('M-15 -9L0 -2L15 -9V20H-15Z',[scarlet,wine,night,jade,night][i],.5,night)
    l('M-15 -7L0 0L15 -7',paper,.36)
   }))
   shine(1,10,.8,scarlet);shine(-8,66,.64,night)
  })
  art('Wild Rose','#edb0a3',()=>{
   l('M-6 98Q10 61 -1 44Q-9 30 3 -2',night,1.06)
   row(6,i=>at(0,84-i*12,1,0,()=>{
    if(i%2)c.scale(-1,1)
    leaf(1,0,1,.76,jade,paper)
    p('M0 0L-5 -4L0 -2Z',night,0)
   }))
   ;[[2,26,.56],[-1,46,1.12],[4,70,.75]].forEach(([x,y,s])=>at(x,y,s,0,()=>{
    turn(5,()=>p('M0 0C-12 -2 -6 -12 0 -10Q8 -12 5 -4Z',rust,.63,night))
    turn(5,()=>p('M-6 -1Q-3 -9 3 -5Q-2 -4 0 0Q-5 1 -6 -1Z','#ec5a41',.48,night))
    p('M-3 -1Q1 -6 4 -1Q4 4 -2 3Q-5 2 -3 -1Q3 -3 2 0Q1 2 -1 .5',paper,.56,night)
   }))
   shine(5,9,.7,night);shine(-8,64,.65,paper)
  })
  art('Fireflies','#102e38',()=>{
   dust(foil)
   p('M-6 37H6L6 41Q9 43 9 45V68Q9 72 5 72H-5Q-9 72 -9 68V45Q-9 43 -6 41Z','#1a5351',.68,ice)
   row(3,i=>r(-7.4,35+i*1.46,14.8,.59,ice))
   l('M-6 48V60M-6 63V65Q-6 69 -3 69M6 54V45',ice,.74)
   row(9,i=>at([0,-6,4,-2,4,-3,3,-7,3][i],[8,18,28,46,53,59,65,77,86][i],i%2?.79:1,i%2?-.48:.6,()=>{
    halo(0,1,.33,Y)
    o(0,1,1.46,2.3,Y,.47,night);o(0,-1.7,1.23,1.2,night)
    both(()=>o(1.57,-.4,1.15,1.8,ice,.35,night))
    o(0,1.5,.68,.84,paper)
   }))
   row(8,i=>leaf(i*4-14,103,1+i%3*.36,Math.sin(i*5)*.33,jade,ice))
  })
  art('Tree Rings','#e4a96d',()=>{
   const grain='#602820'
   row(29,i=>at(0,47,1,.02*i,()=>{
    c.scale(1+i*.83,1+i*1.92)
    l('M0 -1C1 -1 .9 -.5 1 0C1.2 .85 .2 1.1 -.31 1S-1 .47 -1 .1S-1.1 -.94 0 -1Z',grain,.25/(i+1))
   }))
   p('M-14 77L-3 52L-4 62L6 45L0 62L-7 78L-5 66Z',grain,0)
   at(1,46,.88,.22,()=>{
    p('M-4 9L-10 20L-4 16Q10 9 5 -5L12 -10L5 -9L-5 -15L-3 -10L-9 -11L-4 -5Q-9 0 -4 9Z',night,.9,paper)
    p('M-4 -6L-10 -12L-3 -11L-6 -16L5 -9L2 -7Z',rust,.4,night)
    o(1,-6,1.2,1.2,paper);o(1.25,-6,.62,.62,night)
    p('M3 -4Q0 1 2 10Q6 5 4 -4Z',paper,0)
    row(5,i=>at(-4,0+i*1.7,1,.3,()=>l('M-1.5 0H1',paper,.73)))
   })
  })
  art('Strawberry',paper,()=>{
   l('M6 -3C-17 44 17 47 -7 104',jade,.59)
   row(6,i=>{leaf(0,18+i*14,.91,(i%2?-1:1)*.76,'#597346');daisy(i%2?7:-8,11+i*15,.65,6,'#fffefa',Y,jade)})
   ;[[1,25,.6],[-2,50,1.04],[5,73,.72]].forEach(([x,y,s],i)=>at(x,y,s,i%2?.3:-.32,()=>{
    p('M0 11C-3 11 -18 -11 0 -8C18 -11 3 11 0 11Z',rust,.52,jade)
    row(5,j=>row(6-j,k=>at((k-(5-j)*.5)*2.36,-4+j*3,1,0,()=>o(0,0,.36,.77,paper))))
    p('M0 -8Q-6 -12 -8 -8L-4 -8L-6 -4L-1 -7L0 -4L3 -7L7 -5Q6 -8 3 -9L7 -11Q3 -12 0 -8Z',jade,.36,paper)
   }))
  })
  art('Sunflower','#16202a',()=>{
   dust(paper)
   l('M1 102Q-4 76 1 40',foil,1.2)
   leaf(-1,85,1.55,.49,night,foil);leaf(0,73,1.28,-.63,night,foil)
   halo(0,42,1.66,foil)
   at(0,42,1,0,()=>{
    turn(27,i=>at(0,0,i%2?.9:1,.09,()=>{
     p('M0 -4Q-4 -8 0 -16Q3 -10 0 -4Z',i%2?O:Y,.37,night)
     l('M0 -7Q-1 -11 0 -13',night,.29)
    }))
    o(0,0,6.7,6.7,night,.42,foil)
    row(112,i=>at(0,0,1,i*2.4,()=>o(0,Math.sqrt(i)*.56,.23,.34,i%3?foil:Y)))
   })
   shine(-1,10,.82,foil);shine(5,91,.56,foil)
  })
 }
 // Water and peaks
 function hills(y,color,edge){
  at(0,y,1,0,()=>{
   p('M-15 3L-9 -5L-6 0L1 -13L7 -2L11 -7L17 3V50H-16Z',color,.65,edge)
   p('M1 -13L-1 -5L2 -6L-3 11L7 -2Z',edge,0)
   p('M-5 -2L1 -13L6 -4L2 -7L2 -4L0 -7Z',C,.45,edge)
  })
 }
 function fir(x,y,s,color){
  at(x,y,s,0,()=>p('M0 -16L-3 -7L-1.5 -8L-5 -2L-3 -3L-6 2L-1 1V6H1V1L6 2L3 -3L5 -2L1.5 -8L3 -7Z',color,0))
 }
 art('Snow Cap',C,()=>{
  rays(3,32,14,'#ffd59e')
  o(3,32,10.7,10.7,flame)
  hills(50,A,B)
  p('M-17 50Q1 64 17 47V99H-17Z',C,.8)
  row(9,i=>fir(-12+3*i,57+4*Math.sin(i*.53),.63+i%3*.24,i%2?lagoon:K))
  p('M-17 58C-1 71 9 57 17 62V106H-17Z',K,0)
  p('M14 58C9 64 -10 68 0 73S13 84 -8 101L9 103Q24 80 5 74T15 61Z',pool,0)
  l('M13 64Q-4 70 6 72M3 80Q8 85 -8 94',C,.94)
  fir(-10,79,1.12,lagoon);fir(-5,86,.54,C);shine(-6,69,.6,Y)
 })
 art('Blue Hour','#161c3c',()=>{
  const midnight='#10182e',ice='#8cd5ec',iris='#6663b9',dawn='#f49688'
  // Thin curtains of light above the campsite and its reflection.
  row(37,i=>{
   const x=-14+i*.78,h=16+7*Math.sin(i*.19)
   r(x,h,.85,25,'#30347b');r(x,h+8,.84,23,'#354992');r(x,h+16,.84,18,iris)
  })
  row(58,i=>o(Math.sin(i*9)*12,2+(i*7.34)%31,.13+.09*(i%3),.15+i%3*.07,ice))
  shine(5,11,.87,C);shine(-7,25,.43)
  o(-2,36,8.7,8.7,C);o(.62,33,8.22,8.22,'#354992')
  p('M-15 43L-9 49L4 37L10 45L14 42V60H-15Z',iris,0)
  p('M4 37L-3 44L1 42L0 45L5 40L9 44Z',ice,0)
  p('M-14 42Q-7 51 0 52Q8 53 14 44V60H-14Z','#234675',0)
  row(17,i=>fir(-12+1.58*i,55,.19+.17*Math.cos(i*4)+Math.abs(i-8)*.035,midnight))
  r(-15,55,30,49,'#3b6dae');r(-15,55,30,.6,ice)
  row(19,i=>r(-8+i*.19,56.5+i*1.5,5+4*Math.cos(1.5*i),.27+i*.035,i%2?ice:'#233569'))
  p('M-16 57Q-6 59 4 68L-6 73L-16 72ZM15 58C2 71 2 81 -15 87V103H16Z',midnight,0)
  fir(-10,60,1.1,midnight);fir(12,73,1.18,midnight);fir(8,74,.82,midnight)
  p('M-11 67L-5 58L4 60L8 68H-1Z',dawn,.62,midnight)
  p('M-5 58L0 68H-11Z',saffron,.56,midnight)
  p('M-5 61L-2 68H-8Z',C,0)
  l('M-12 69H7M-7 71H-2M-6 73H0M-6 75H-3',dawn,.58)
  for(const x of [-8,-2,5,11])fir(x,94+.6*x,.91+.05*x,'#253667')
 })
 art('Peak Season','#ffeed4',()=>{
  // Dry vermillion sun, the ridge mirrored in a screen of broken ink.
  const stone='#1e4648',pine='#112d35',mist='#93bfb3',persimmon='#e05032'
  o(-3,37,9.34,9.34,persimmon)
  row(9,i=>r(1-i*1.36,7+i*3.8,14,.31,i%3?'#e7cdac':C))
  gull(4,12,.85,stone);gull(-.3,14,.56,stone)
  const ridge='M-15 53L-9 40L-6 43L3 31L9 42L12 40L15 47V55H-15Z'
  p(ridge,stone,0)
  p('M-3 39L3 31L9 42L4 37L6 42L2 36L1 42L0 37Z',C,0)
  row(15,i=>at(1+i*.94,36+i*1.2,.67,.55,()=>l('M0 0V13',mist,.57)))
  p('M-15 42Q-6 45 0 51L14 45V56H-15Z',mist,0)
  for(let i=0;i<24;i++)fir(i*1.23-14,53,.24+.12*Math.cos(i)+.017*Math.abs(i-11),pine)
  r(-15,53,30,51,mist)
  at(0,106,1,0,()=>{c.scale(1,-1);p(ridge,stone,0)})
  row(18,i=>r(-16,54+1.28*i,32,i*.071+.17,mist))
  ripple(55,C,'#f7c9a2')
  p('M-14 83L14 65V105H-14Z',pine,0)
  for(const [x,y,s] of [[9,72,1.24],[3,82,1],[-7,84,.82],[-11,89,1.66]])fir(x,y,s,pine)
  row(9,i=>l('M-14 '+(88+i*2)+'l33 -21',stone,.34))
 })
 art('Octopus','#092f31',()=>{
  const ink='#092f31',gold='#e7b259',bone='#ffedbf'
  row(57,i=>o(11.4*Math.sin(7*i),2+i*1.7,.19+i%4*.13,.21+i%4*.14,null,.25,gold))
  ticks(0,37,60,10,7,gold)
  o(0,37,10,10,ink,.52,gold)
  // Copperplate tentacles taper into scrolls. Lay the suckers on the outer edge.
  function arm(x,y,s,angle){
   at(x,y,s,angle,()=>{
    p('M-2 0C-11 11 6 17 2 25C-1 31 -6 22 -2 22Q0 22 0 24C1 19 -6 20 -6 24C-5 35 10 29 5 18C2 12 -3 8 3 0Z',gold,.64,ink)
    l('M-2 3C-7 13 9 20 2 27M-2 7Q-1 11 1 13',ink,.43)
    row(12,j=>o(-1.6+3.93*Math.sin(j*.377+3.56),3+j*1.55,.52,.57,bone,.28,ink))
   })
  }
  both(()=>{arm(6,48,.83,-.59);arm(5,49,1.2,-.11);arm(3,48,.87,.69);arm(2,51,1.03,.19)})
  p('M-5 49C-3 46 -12 36 -5 31C3 25 11 34 7 41Q5 44 6 50Q0 56 -5 49Z',gold,.87,ink)
  row(8,i=>at(-2+i*.96,31+i*.39,.9,0,()=>l('M0 0Q4 3 0 10',ink,.31)))
  both(()=>{o(4,46,3.33,3.47,ink);o(4,46,2.43,2.48,bone);o(4,46,2,.79,ink)})
  o(-4.4,35,1.2,2.5,bone)
  scroll(12,gold);at(0,100,1,Math.PI,()=>scroll(11,gold))
 })
 art('Jellyfish','#181443',()=>{
  const mint='#74fff3',plum='#532599',uv='#db76ff'
  row(60,i=>o(Math.sin(i*2.35)*12,i*1.7,.16+i%5*.19,.17+i%5*.19,null,.21,i%3?B:uv))
  for(let i=0;i<11;i++){
   let d='M'+(i*2-10)+' 43'
   row(44,j=>{d+='L'+((i-5)*(2-.016*j)+Math.sin(j*.34+i*1.2)*2+j*.093).toFixed(2)+' '+(45+j*(1.1+.19*Math.cos(i*3))).toFixed(2)})
   l(d,[plum,mint,F,uv][i%4],i%3?.53:2.4)
   if(i%3===0)l(d,'#ffb7fc',.36)
  }
  at(0,45,1,-.19,()=>{
   p('M-12 0C-11 -22 11 -19 12 0Q11 4 8 2T3 2T-3 2T-8 2Q-12 3 -12 0Z',plum,.8,mint)
   both(()=>{
    row(3,i=>at(0,0,.32+i*.27,0,()=>{
     c.scale(1,1/(.32+i*.27));l('M0 -14Q11 -11 11 1',uv,.62)
    }))
    o(6,-5,1.94,2.75,P);o(5.7,-6,1.05,1.3,C)
   })
   l('M-11 0Q-9 -3 -7 0T-2 0T3 0T8 0Q10 -3 12 0',mint,1.05)
   l('M-9 -7Q-6 -14 1 -13',C,1.22)
  })
  shine(7,30,.93);shine(-8,52,.53);shine(4,71,.7,mint)
 })
 art('Shark Bite','#00a9b4',()=>{
  const ink='#102039',shark='#497294',sea='#08748a',coral='#fa5441'
  // A tiny fish noses a hook above the surfacing shark.
  row(12,i=>at(0,6+i*7,1,.28,()=>l('M-20 0Q-10 -4 0 0T20 0',sea,1.18)))
  row(31,i=>o(11*Math.sin(i*7.64),i*3+.2,1.1-i%4*.23,1.1-i%4*.23,null,.29,C))
  l('M-1 -3Q11 10 1 26Q-4 35 -6 29L-4 30',ink,.67)
  at(-3,32,.86,-.2,()=>{
   p('M3 0L9 -4L8 4L3 1Z',saffron,.72,ink);o(-1,0,5,2.9,saffron,.61,ink)
   o(-2.7,-.2,1.53,1.69,C,.44,ink);o(-3.3,0,.79,1.13,ink)
   l('M0 -2L1 0L0 2',coral,1.29)
  })
  p('M15 96L-16 82L-6 65Q-7 52 -11 42Q-13 38 -10 40L-3 44Q2 35 6 33Q11 33 11 53L17 50L14 64Q17 83 15 96Z',shark,1,ink)
  p('M-15 81L-8 67L-10 41L0 49Q4 42 5 36Q12 62 2 70Q-5 78 -15 81Z',C,.66,ink)
  p('M-10 42Q-5 50 0 49L4 40Q6 47 5 57Q3 68 -8 66Z',coral,.7,ink)
  p('M-8 48L1 51L4 45Q7 64 -7 64Z',ink,0)
  p('M-7 58Q-1 54 1 61Q-5 66 -7 63Z','#bc2244',0)
  row(5,i=>at(3.1+.63*Math.sin(i),47+2.96*i,1,i*.21,()=>p('M1 -2L-4 0L1 2Z',C,.36,ink)))
  row(4,i=>at(-8+.38*i,47+4*i,1,0,()=>p('M0 -2L4 0L0 2Z',C,.43,ink)))
  o(7.6,48,2.2,2.54,ink);o(7.2,47.2,.83,.92,C)
  row(3,i=>l('M11 '+(59+i*2.45)+'q-4 0 -6 5',ink,.77))
  p('M2 71Q5 67 13 66Q11 74 -4 85Z',shark,.74,ink)
  p('M-15 72Q-11 80 -8 76T-2 80Q1 87 15 78V104H-15Z',sea,.95,ink)
  row(6,i=>at(0,81+3*i,1,0,()=>l('M-18 -6Q-9 1 -4 0T16 2',i%2?ink:C,.63)))
 })
 art('Lighthouse','#172838',()=>{
  // An etched beacon against a copper moon.
  const ink='#172838',paper='#fce1a9',copper='#dc6b44'
  row(12,i=>l('M-14 '+(6+i*3)+'h28','#314451',.36))
  o(-2,25,10,10,copper)
  gull(1,10,.83,paper);gull(7,13,.51,paper);gull(-8,7,.6,paper)
  both(()=>{
   p('M0 36L17 29V40Z',paper,0)
   row(5,i=>l('M0 36L17 '+(25+i*4),paper,.22))
  })
  p('M-7 65L-3.5 42H3.5L7 65Z',paper,.78,ink)
  p('M-5 49L4 44L5 49L-5.8 54ZM-6 59L5.5 53L6.3 58L-7 64Z',copper,0)
  row(5,i=>l('M'+(1+i*.48)+' 43l'+(1.2+i*.54)+' 22',ink,.24))
  l('M0 26V32M-5 33H5M-6 41H6',paper,.46)
  p('M-5 33L0 28L5 33ZM-6 41H6L3 44H-3Z',ink,.58,paper)
  r(-3.4,33,6.8,7,ink);r(-2,34,4,5,saffron);shine(0,36.5,1,C)
  both(()=>{l('M5 41V38H0M3 38V41',ink,.43);o(3,36,.31,2.7,paper)})
  r(-2,46,1.46,2.6,ink);r(-2.4,55,1.53,2.8,ink);r(-2,61,2.27,4,ink)
  p('M-15 72L-7 63L0 65L5 62L15 66V95H-15Z',ink,.56,paper)
  row(9,i=>l('M'+(i*3.04-10)+' '+(66+Math.cos(i)*2)+'l-6 8',copper,.45))
  row(9,i=>at(0,73+3.46*i,1,-.17,()=>{
   p('M-16 -4Q-10 3 -6 -3T2 -2T16 -2V6H-16Z',i%2?ink:'#356d76',.5,paper)
  }))
 })
 art('Sidewalk Gum','#ff819d',()=>{
  const tar='#242136',cream='#fff7df',pink='#ff388c',shinePink='#ffc7db'
  p('M-15 8L16 15V86L-16 94Z','#cfbda5',1,tar)
  row(135,i=>o((17.3*i)%28-14,15+i*i*2.11%70,.08+i%4*.042,.14,i%2?'#a89782':cream))
  l('M-16 38L14 31M-7 36L-8 32L-13 30M-8 32L-5 27L-5 23M-15 77L14 69M6 71L3 75L5 80L1 85',tar,.58)
  at(-2,39,.89,-.31,()=>{
   p('M-8 -1C-11 -8 -5 -17 1 -17C9 -17 10 -8 8 -1L6 8Q8 19 3 21Q-7 25 -7 15L-6 7Z',cream,.86)
   p('M-6 -1C-10 -8 -4 -15 1 -15C7 -15 8 -9 6.2 0L4 8H-4.5Z',tar,.6)
   row(7,j=>l('M-4 '+(-9+j*2.3)+'l2.4 1.5l2-1.6l2.5 1.6l2.1-1.3',cream,.65))
   o(.4,14.5,5,5.5,tar)
   o(.15,14.5,2.9,3,Y)
   both(()=>o(1,13.9,.3,.68,K));l('M-1.3 15Q0 17.4 1.5 15',tar,.43)
  })
  p('M-4 47Q-10 43 -6 41C-2 39 -1 44 2 40C6 34 10 39 7 43C11 44 10 47 7 48C4 51 4 60 6 61Q13 57 12 62Q11 65 7 65Q12 70 4 69Q.5 73 -3 69Q-11 72 -8 67C-14 67 -13 62 -8 62C-11 58 -5 57 -2 62Q1 55 -4 47Z',pink,.88)
  l('M-3 44Q-1 44 0 47L2 56M5 41L6 40M-5 65Q-2 64 0 65M4 66L5 66',shinePink,1.18)
  for(const [u,v] of [[10,54],[-10,54],[9,36],[-10,75],[7,80],[-4,8]])o(u,v,1.12,1.55,pink,.61)
  both(()=>l('M7 58L10 56M9 60L12 59',K,.62))
  shine(-9,46,.72,cream);shine(8,33,.67,cream)
 })
 art('Pigeon Nest','#74daba',()=>{
  const sky='#5acbc5',paper='#fff5d5',ink='#22203d',dusk='#454772',blue='#979ee6',fir='#0a5750',twig='#be5a30'
  r(-16,0,32,87,sky)
  o(4,34,19,19,'#ffd454')
  p('M-16 27Q-16 21 -11 21Q-9 14 -5 18Q-2 11 4 15Q6 12 9 14Q11 9 16 13V3L-16 1Z',paper,0)
  // A little canopy framing the crowned parent and the nest.
  function sprig(x,y,a,s,col){
   at(x,y,s,a,()=>{
    p('M0 0C-6 -3 -3 -8 -.5 -11Q5 -5 0 0Z',col,.58,ink)
    l('M0 0Q.4 -4 0 -7',ink,.46)
   })
  }
  for(const end of [0,1])at(0,end?100:0,1,end?Math.PI:0,()=>{
   p('M-16 14Q-10 9 -9 14Q-3 12 -4 8Q1 13 6 8Q9 12 16 11V-2H-16Z',fir,.72)
   both(()=>{
    sprig(3,3,2.7,.99,'#b3e45f');sprig(11,7,3.54,.93,'#05a071')
    sprig(13,12,3.04,1.08,fir)
    for(const [x,y] of [[3.5,10],[1.52,11.5],[3.9,13.2]])o(x,y,1.4,1.42,'#ff6562',.45,ink)
   })
  })
  p('M-16 85Q-6 81 -7 68L0 70Q5 80 17 72V77Q1 81 3 92Q0 96 -2 92Q1 76 -16 91Z',W,.83)
  sprig(-4,81,-.85,1.15,'#a1d648');sprig(4,80,1.35,1.19,fir)
  // The back rim is behind the bird. The crossed straw in front cradles its chick.
  o(0,62,12.3,6.5,twig,.85)
  o(0,62,10.5,4.74,W,.6)
  p('M-8 40C-14 25 6 24 5 39L3 43Q5 48 2 59Q-3 64 -10 59Q-13 49 -8 40Z',dusk,.96,ink)
  p('M-8 40Q-6 46 3.4 42L4.5 44L.5 48L-1 46L-3 48L-5 45L-8 46Z','#38ddb1',.58)
  p('M-9 45L-6 45L-3 49L-1 47L.3 49L4 45L5 48L1 54L-2 51L-5 52Z','#ed86cb',.5)
  p('M-7 51Q-2 48 1 54L2 60L-4 63L-11 59Z',blue,.7)
  p('M-11 61Q-13 44 -6 47C1 49 -5 57 -11 61Z','#9dafdc',.77)
  l('M-11 51L-6 54M-11 54L-8 56',dusk,1.33)
  p('M4 37Q8 37 9 41L4 40L2 38Z',O,.75)
  o(-.8,35.75,2.94,3.17,paper,.65);o(.17,36.53,1.66,2,ink);o(.6,35.69,.5,.6,paper)
  at(-3,26,1,-.21,()=>{
   p('M-4 2L-6 -5L-2 -2L0 -7L2 -2L6 -5L4 2Q0 .7 -4 2Z','#ffbb26',.76)
   o(0,-1,1,1,'#ff6849',.46)
  })
  p('M8 34C4 31 4 29 6 29Q7 29 7.9 30C11 27 13 31 8 34Z','#ff4746',.52)
  // Reaching up for a snack.
  p('M.5 57Q.2 49 3 48L2 46L5 46L6 44L7 47Q13 48 10 55Q9 59 5 62Q0 62 .5 57Z','#ffe762',.79)
  p('M2 51L-.6 48L-.2 51.7L-1.5 53L2 54Z',O,.69)
  o(4.7,50.7,1.07,1.41,ink);o(5,50,.35,.39,paper)
  l('M4 54Q8 52 8 56L7 56.7L6 56Q5 58 4 56',O,1)
  p('M-1 56L2 58L4 56L6 58L9 56Q8 64 4 64Q-1 63 -1 56Z',paper,.69)
  o(-4.2,59,2.65,4.43,paper,.61)
  p('M-12 60Q0 65 12 60Q11 76 0 76Q-11 74 -12 60Z',twig,.86)
  for(const [d,col] of [
   ['M-10 68Q0 74 10 67M-7 72Q0 75 8 71','#f6ae55'],
   ['M-12 63Q-5 70 8 72M-8 73Q1 71 13 62','#ffdc80'],
   ['M-13 60Q-4 66 13 60M-13 65Q3 63 10 69','#f5a044'],
   ['M-10 62Q0 72 12 63','#ffdb7b']
  ]){l(d,ink,1.93);l(d,col,1.02)}
  for(const [x,y] of [[8,23],[11.45,57],[-9,19],[-11,34],[-2,82]])shine(x,y,x===-11?.36:.5,paper)
 })
 art('Rain Maker','#6d3360',()=>{
  const plum='#301937',pearl='#ffe4be'
  row(12,i=>at(i*2.7-16,30,1,.16,()=>l('M0 -33V70',plum,.41)))
  ticks(0,41,40,11,9,Y)
  both(()=>{o(8,42,6,7,plum,1,pearl);o(6,35,5,5,plum,.8,pearl)})
  o(0,36,7,8,plum,.97,pearl)
  r(-8,35,16,11,plum)
  p('M-11 42Q-1 29 11 42Q0 54 -11 42Z',pearl,.74,plum)
  o(0,42,5.7,5.7,T,.64,plum);o(0,42,3,3,plum);o(-1,40,1.38,1.38,pearl)
  both(()=>{row(3,i=>l('M'+(5+2*i)+' '+(36+i)+'l1 -3',pearl,.46))
   row(3,i=>at(8+i%2*2,53+i*8,.83,-.12,()=>p('M0 -4Q-4 2 0 2Q4 2 0 -4Z',A,.5,plum)))
  })
  at(0,61,1.1,.05,()=>{bolt(1,1,1,R);bolt(0,0,1,Y)})
  scroll(13,pearl);at(0,100,1,Math.PI,()=>scroll(13,pearl))
 })
 // Geometric prints. Contours and hatch marks are separate flat inks.
 {
 const rice='#fff3da',ebony='#171521',poolBlue='#2460e3',rose='#fa416a'
 const {cos,sin,PI}=Math
 // Round coordinates before caching hand-plotted contour paths.
 const point=(x,y)=>x.toFixed(2)+' '+y.toFixed(2)
 function plot(n,fn,color,width,close=false){
  let d=''
  row(n+1,i=>{d+=(i?'L':'M')+point(...fn(i/n))})
  l(d+(close?'Z':''),color,width)
 }
 art('Warp Speed',ebony,()=>{
  // Fly through the vanishing point of a pinched, off-axis star tunnel.
  row(37,i=>{
   const h=1.1+Math.pow(i/36,1.8)*53
   plot(78,t=>{
    const a=t*2*PI,rho=h*(1+.13*cos(6*a+h*.15))
    return [3-4*sin(i*.14)+rho*.55*cos(a),45+rho*sin(a)]
   },[rice,rice,poolBlue,A,rose][Math.floor(i/3)%5],.16+h*.019,true)
  })
  shine(-6,23,.95);shine(5,45,.85);shine(6,64,.62,Y);shine(-3,89,.5)
 })
 art('Koi Current','#132e3d',()=>{
  // Mirror the movement of the fish, but vary their markings and fins.
  const water='#285765',cream='#ffebc4',tangerine='#fa702d',ink='#121d30'
  row(21,i=>at(0,5*i,1,.09,()=>l('M-14 0Q-9 -3 0 0T14 0',water,.56)))
  for(const [x,y] of [[-5,14],[7,55],[-7,85]])row(4,i=>o(x,y,i*2.61+1,i*1.23+.5,null,.27,'#5399a0'))
  for(const j of [0,1])at(0,100*j,1,j*Math.PI,()=>{
   const base=j?tangerine:cream,spot=j?cream:tangerine
   p('M-4 26Q-14 19 -8 6Q-5 18 0 15Q1 10 7 8Q11 18 -4 26Z',base,.82,ink)
   l('M-8 12Q-6 18 -3 22M5 13Q2 17 -2 20',ink,.43)
   p('M-9 37Q-17 28 -14 46Q-13 50 -8 49M0 42Q7 33 7 44Q4 51 -1 50',spot,.68,ink)
   p('M-4 22C-4 30 -14 34 -10 48Q-8 57 -2 55Q3 54 2 45C1 36 -8 33 -4 22Z',base,.96,ink)
   p('M-9 36Q-7 31 -3 36Q2 42 -4 42Q-9 43 -9 36Z',spot,0)
   o(-5.4,48.5,2.7,3.4,spot);o(-6.7,30,1,1.38,spot)
   for(const [x,y] of [[-8,49],[.5,47]]){o(x,y,1.25,1.68,cream,.43,ink);o(x+.15,y+.4,.78,.88,ink)}
   row(5,i=>at(-8+i*.44,34+i*1.87,1,-.21,()=>l('M0 0Q1 -2 2 0Q3 -2 4 0',ink,.28)))
   l('M-6 54Q-2 57 -6 60M0 54Q4 54 4 58',cream,.4)
   row(6,i=>o(7+3*Math.sin(i*4),28+3*i,.37+i%3*.39,.44+i%3*.42,null,.31,cream))
  })
 })
 art('Bullseye',rose,()=>{
  for(const [x,y] of [[-9,8],[10,92],[0,50]]){
   row(15,i=>o(x,y,26-i*1.78,26-i*1.78,[rose,rice,ebony,rice][i%4]))
  }
  at(0,50,1,-.4,()=>{
   p('M-13 0Q-.5 -16 13 0Q3 14 -13 0Z',rice,1.22)
   o(0,0,5.8,5.8,A,1.15);o(1,.5,3.2,3.7,ebony);o(2.6,-1.6,1.16,1.16,rice)
   row(7,i=>at(0,2,1,(i-3)*.36,()=>l('M0 -10L0 -13',ebony,.82)))
  })
 })
 art('Herringbone','#142f46',()=>{
  // Indigo waves, bleached spines and rising bubbles.
  row(22,i=>row(3,j=>at(j*13-13+6.5*(i%2),4.9*i,1,0,()=>{
   for(const s of [7.5,6,4.5,3])o(0,2,s,s,'#142f46',.36,'#408987')
  })))
  for(const [x,y,a,sc] of [[-3,10,.35,.55],[4,25,-.02,.68],[-2,50,-.44,1.09],[5,76,.25,.59],[-4,89,-.3,.6]]){
   at(x,y,sc,a,()=>{
    p('M0 -14Q7 -9 5 -3H-5Q-6 -11 0 -14ZM0 8L5 14L0 13L-5 14Z',rice,0)
    o(1.5,-8,1.7,1.7,ebony);o(2,-8.7,.52,.52,rice)
    l('M0 -4V9',rice,1)
    both(()=>row(5,j=>at(0,-2+2.4*j,1,0,()=>l('M0 0L'+point(5-.53*j,2.7),rice,1.06))))
   })
  }
  o(8,44,2,2,flame);o(6,39,.91,.91,flame)
 })
 art('Optical Twist','#171619',()=>{
  // Nested islands bend around each other like contour lines in a woodcut.
  row(54,i=>plot(84,t=>{
   const y=t*106-3,x=(i-27)*1.07
   return [x+4.45*sin(y*.23+x*.12)+1.13*cos(x*.37+y*.29)+3.2*sin(.106*y),y]
  },rice,.46))
  for(const [x,y,n] of [[6,18,6],[-3,47,9],[5,77,5]]){
   row(n,i=>at(x,y,1,(i*.047)-.41,()=>o(0,0,(n-i)*.85,(n-i)*1.61,ebony,.49,i===n-1?rose:rice)))
  }
 })
 art('Double Dutch','#f4bc4d',()=>{
  // Two ropes alternate over and under, with walnut jump handles at both ends.
  const rope=(s,y0,dy)=>{
   const line=t=>{const y=y0+t*dy;return [(s?8.78:-8.78)*cos(y*PI/20),y]}
   const steps=Math.ceil(dy*1.4)
   plot(steps,line,ebony,6.42);plot(steps,line,s?poolBlue:rose,5.29);plot(steps,line,rice,.74)
  }
  rope(1,0,100);rope(0,0,100)
  c.save();c.lineCap='butt'
  row(3,i=>rope(1,4+40*i,12))
  c.restore()
  row(4,i=>star(0,20+20*i,.76,rice,.3))
  for(const y of [0,100])at(0,y,1,y?PI:0,()=>{
   both(()=>at(7.6,3,1,.34,()=>{p('M-3 -5H3L2 4H-2Z',W,.8);r(-2.2,2,4.4,1.07,rice)}))
  })
 })
 art('Sound Check','#102032',()=>{
  row(32,i=>{
   const x=1+10*Math.abs(sin(i*.72)*cos(i*.13))
   r(-x,3.27*i,2*x,1.58,[rose,O,Y,rice][Math.floor(i/8)])
  })
  at(-2,48,1,-.27,()=>{
   o(0,0,15,15,ebony,1,rice)
   row(8,i=>o(0,0,6.2+i*1.08,6.2+i*1.08,null,.33,'#8d7283'))
   p('M-12 -6L-8 -10L0 0ZM10 9L12 6L0 0Z',A,0)
   o(0,0,6,6,flame,.62);o(0,0,1.1,1.1,ebony)
   l('M12 -17L11 -4L7 3',ebony,2.85);l('M12 -17L11 -4L7 3',rice,1.47)
   o(12,-17,2.62,2.62,rice,.68)
   p('M7 0L10 2L7 6L4 4Z',Y,.65)
  })
 })
 art('Patchwork','#eed39f',()=>{
  // Misregistered cotton scraps with a visible running stitch.
  const scraps=['#db5838','#324b71','#c5d5b0','#f8da97','#de8b7d','#437568']
  row(8,j=>row(2,i=>at(i*13-6.5,5.5+13*j,1,(i+j%3)*PI/2,()=>{
   const n=j*2+i,fg=scraps[(n+2)%6]
   r(-6.56,-6.56,13.12,13.12,scraps[n%6])
   if(n%3===0)row(6,k=>at(0,0,1,k*PI/3,()=>o(0,-2.8,1.44,2.8,fg,.27)))
   if(n%3===1)both(()=>p('M0 -6L6 6L0 3Z',fg,.45))
   if(n%3===2)row(5,k=>r(k*2.51-5.4,-6.5,1.14,13,fg))
   both(()=>row(6,k=>r(5.31,-5.4+1.99*k,.37,1.18,rice)))
  })))
  row(9,i=>l('M-14 '+(12+i*13)+'h28',ebony,.48))
 })
 art('Ribbon Candy','#191123',()=>{
  const rainbow=['#ffd65b','#ff9138','#ff575e','#e44fc3','#9155ea','#367df1','#24cfc0','#94df4f']
  row(11,j=>row(9,i=>{
   const x=(j%2?7:-7),y=j*9.68
   at(x,y,1,j%2?.29:-.29,()=>{
    if(j%2)c.scale(-1,1)
    const d='M-14 15C-19 -4 -4 -9 1 0S14 11 22 0Q25 -4 37 3'
    l(d,ebony,20-i*2.38);l(d,rainbow[j%8],19.5-i*2.38)
   })
  }))
 })
 art('Night Race','#282050',()=>{
  stars(A);o(0,41,11,11,'#ff5057')
  row(7,i=>r(-14,36+i*2.18,28,.34+i*.16,'#282050'))
  p('M-17 33L-8 41L-6 40L2 47L9 40L16 43V109H-17Z',ebony,.54,P)
  row(13,i=>l('M0 46L'+point((i-6)*12,102),poolBlue,.59))
  row(12,i=>r(-15,47+i*i*.5,30,.43+i*.044,poolBlue))
  p('M-2 47L-16 90V107H17V88L2 47Z',ebony,.9,rose)
  p('M-.2 49H.2L1 85H-1Z',C,0)
  p('M-11 61L-7 54H6L11 60L9 67H-9Z',rose,.94)
  p('M-8 59L-6 55H5L8 59Z',K,.48)
  l('M-10 61H10M-8 65H8',ebony,1.3)
  both(()=>r(3,61,5,1.2,Y))
  r(-2,63,4,1,rice)
  both(()=>r(6,67,2.6,2,ebony))
  r(-13,86,26,11,C);row(3,j=>row(8,i=>{if((i+j)%2)r(-14+i*3.5,86+j*3.58,3.62,3.62,K)}))
 })
 // One hand-painted alphabet, stacked down the board or across the rail.
 const type={
  A:'M0 10L3 0L6 10M1 7H5',B:'M0 10V0H3Q9 2 3 5H0H3Q10 10 0 10',
  C:'M6 1C-1 -3 -2 13 6 9',D:'M0 0V10Q6 10 6 5T0 0',E:'M6 0H0V10H6M0 5H5',F:'M0 10V0H6M0 5H5',
  G:'M6 2C0 -5 -3 11 4 10L6 9V6H4',H:'M0 0V10M6 0V10M0 5H6',
  I:'M0 0H6M3 0V10M0 10H6',K:'M0 0V10M6 0L0 6M2 4L6 10',
  L:'M0 0V10H6',M:'M0 10V0L3 6L6 0V10',N:'M0 10V0L6 10V0',
  O:'M3 0C-1 0 -1 10 3 10S7 0 3 0Z',P:'M0 10V0H3C7 0 7 6 3 6H0',
  R:'M0 10V0H3C7 0 7 6 3 6H0M3 6L6 10',S:'M6 1C0 -3 -3 4 3 5S6 13 0 9',
  T:'M0 0H6M3 0V10',U:'M0 0V7Q3 13 6 7V0',W:'M0 0L1 10L3 5L5 10L6 0',
  Y:'M0 0L3 5L6 0M3 5V10',Z:'M0 0H6L0 10H6'
 }
 function word(text,colors,side=false,lean=0){
  const step=side?10.7:15.2,s=47/(step*text.length)
  at(0,50,s,side?-Math.PI/2:0,()=>row(text.length,i=>{
   let v=step*(i-(text.length-1)/2)
   at(side?v:0,side?0:v,1,(i%2?1:-1)*lean*.49,()=>{
    if(side)c.scale(1,Math.min(1.83,1.46/s))
    else c.scale(Math.min(2.65,1.78/s),1)
    c.translate(-3,-5)
    at(.85,.85,1,0,()=>l(type[text[i]],K,3.3))
    l(type[text[i]],K,3.1);l(type[text[i]],colors[i%colors.length],1.98)
   })
  }))
 }
 art('Gnarly',ebony,()=>{
  // Ooze drips around a third eye at the nose and pointed fangs at the tail.
  for(const y of [0,100])at(0,y,1,y?PI:0,()=>{
   p('M-14 0H14V35Q11 42 10 32V25Q9 21 8 27Q6 32 6 24V21Q1 17 -6 20V30Q-8 36 -9 29Q-10 24 -11 29V40Q-12 47 -14 42Z',L,.58)
   both(()=>{o(9.5,44,.72,1.6,L);o(10,49,.65,.65,L);l('M12 29V33',rice,.67)})
   if(!y){
    p('M-10 12Q0 -1 10 12Q0 24 -10 12Z',rice,1.35)
    o(0,11.7,4,4,rose,1);o(.5,11,1.2,3,K);o(-1,10,.8,.8,rice)
   }else{p('M-10 19Q-5 -2 9 8L10 19Z',K);teeth(12,rice)}
  })
  word('GNARLY',[L,C,L],false,.22)
 })
 // Condensed athletic lettering, with the keyline and shadow drawn as
 // separate passes so adjacent letters interlock on the same ink layer.
 function varsity(text,width,height,fill,shadow,skew=0){
  at(0,50,1,-Math.PI/2,()=>{
   const advance=width/text.length
   for(const [offset,stroke,col] of [[1.2,3.88,shadow],[0,3.54,K],[0,2.46,fill]]){
    row(text.length,i=>at((i+.5)*advance-width/2+offset*.54,offset,1,skew,()=>{
     c.scale(advance/9.75,height/12.5);c.translate(-3,-5)
     l(type[text[i]],col,stroke)
    }))
   }
  })
 }
 art('Coney Sunset','#ff9068',()=>{
  // Coney Island from the boardwalk, just before the wheel lights up.
  o(1,38,14,16,'#ffe7a1')
  for(const [x,y,w] of [[-7,13,1],[9,23,.8],[-11,30,.68],[5,9,.4]]){
   at(x,y,w,0,()=>p('M-13 0Q-7 -3 -4 -1Q-2 -7 4 -4L6 -2L14 0Z',rice,0))
  }
  for(const [x,y,s] of [[-4,17,.64],[2,19,.42],[6,14,.59]])gull(x,y,s,ebony)
  r(-16,45,32,24,'#bc4960')
  row(21,i=>r(-13,46+i*.92,26,.48,'#f67a68'))
  // Thin radial metalwork sits behind the heavier silhouette and gondolas.
  const rail='#272145'
  at(0,46,1,0,()=>{
   for(const radius of [15,13.2,10.9,5.6])o(0,0,radius,radius,null,radius===15?.94:.46,rail)
   row(20,i=>at(0,0,1,i*PI/10,()=>{
    l('M0 0L0 -15M0 -13.2L2.1 -10.8L4 -12.5',rail,.33)
    if(i%2===0)at(0,-15,1,-i*PI/10,()=>{
     l('M0 -.7V1.19',rail,.67)
     p('M-1.68 1H1.68L1.2 3H-1.21Z',i%4===0?rose:A,.59,rail)
    })
    o(0,-13.2,.4,.4,Y)
   }))
   l('M-8 21L0 0L8 21',rail,1.47)
   o(0,0,3.7,3.7,rail);star(0,0,.54,Y)
  })
  p('M-15 66L-11 59L-8 64L-5 62L-3 65L1 60L6 65L10 58L15 65V70H-15Z',rail,0)
  row(15,i=>o(i*1.83-13,66,.55,.67,i%3?Y:rice))
  r(-16,69,32,35,'#24798e')
  row(32,i=>{
   const w=3+3.1*cos(i*1.9)
   r(-w+2*sin(i),69+i,w*2+.42,.54+i%3*.17,i%3?'#f98b72':Y)
   r(i%2?8:-12,70+i*1.14,1.2+i%4,.49,i%2?rice:M)
  })
  p('M-16 84L-6 91L-8 92L11 95L15 89V101H-16Z',rail,0)
 })
 art('Hat Trick','#342248',()=>{
  // The magician's assistant emerges from a velvet-lined top hat.
  const gold='#edaf51',plush='#c22658'
  for(const turn of [0,1])at(0,turn?100:0,1,turn*PI,()=>{
   both(()=>{l('M0 3Q10 3 10 14V40M7 9Q6 15 9 16',gold,.45);o(9,19,.66,.66,gold)})
   star(0,9,.74,gold);both(()=>shine(5,13,.41,rice))
  })
  for(const [x,y] of [[-7,22],[6,25],[9,59],[-8,69],[5,81]])shine(x,y,.67,gold)
  o(0,46,11.64,15,gold);ticks(0,46,42,12.5,4.33,gold)
  at(-.33,1,1,-.01,()=>{
   p('M-8 59L-7 49Q-11 44 -4 40C-12 19 -5 8 -2 23L0 39C6 8 14 23 4 40Q10 43 7 50L9 59Z',rice,1.08)
   p('M-4 37Q-9 17 -5 22L-3 28L-2 37ZM2 37Q6 20 8 25Q8 30 3 38Z','#f69eb3',0)
   both(()=>{
    o(3.5,45,1.12,1.78,K);o(3.2,44.4,.36,.47,rice)
    o(5,48,1.63,.86,'#fda2a7');l('M0 48Q.3 51 2.2 49M7 47L10 46M7 48L10 49',K,.52)
    p('M0 54L4 52V56Z',rose,.74)
   })
   o(0,54,.99,1.1,rose,.71);p('M-1.45 47Q0 46 1.45 47L0 49Z',K,.25)
  })
  at(0,59,1,-.09,()=>{
   p('M-9 0L-7 17Q-2 20 7 17L9 0Z',ebony,1,rice)
   p('M-9 2Q0 4 9 2L8 8Q0 10 -8 8Z',plush,.63)
   o(0,1,12,2.24,ebony,.96,rice)
   both(()=>{o(5,0,2.38,2.49,rice,.76);l('M4.5 1V2M6 1V2',K,.41)})
   star(0,6,.42,Y)
  })
  at(0,81,1,-.34,()=>{l('M-9 0H9',rice,1.57);l('M-6 0H5',K,1.19)})
 })
 art('Good Day','#ffb2b3',()=>{
  for(const s of [0,1])at(0,s?100:0,1,s*PI,()=>{
   row(12,i=>at(0,12,1,PI*i/6,()=>o(0,-9,2.28,4.9,rice,.45)))
   o(0,12,7.73,7.73,Y,.8)
   both(()=>o(2.24,10,.79,1.8,K));smile(0,12,.84)
   for(const x of [-10,10])shine(x,25,.73,rice)
  })
  at(-4.96,0,1,0,()=>varsity('GOOD',41,10,Y,rose,-.04))
  at(5.21,0,1,0,()=>varsity('DAY',35,10,rice,rose,-.04))
 })
 art('Monarch','#151d28',()=>{
  // Two mirrored pairs of stained-glass wings in a drift of milkweed.
  const sienna='#ef5a28'
  for(const turn of [0,1])at(0,turn?100:0,1,turn*PI,()=>{
   l('M0 1Q-8 16 1 34',M,.61)
   for(const [x,y,a,s] of [[-2,7,-.76,.78],[-2.8,12,.64,1],[-2,20,-.91,.86],[-1,24,1.01,.75],[1,32,-.44,.53]]){
    at(x,y,s,a,()=>{
     p('M0 0Q-6 -5 0 -11Q6 -8 0 0Z','#499d78',.46,ebony)
     l('M0 0V-9M0 -5L1.66 -7M0 -3L-2 -5',M,.4)
    })
   }
   for(const [x,y,s] of [[3,11,.49],[-6,16,.52],[5,22,.64],[-4,28,.48]])petal(x,y,s,rice,sienna)
  })
  both(()=>{
   p('M0 50Q3 34 11 30C15 27 14 47 10 50Q15 56 10 65Q7 74 3 66L0 54Z',ebony,.56,rice)
   p('M1 50Q3 39 10 34Q13 42 9 48ZM1 52Q14 48 9 59Q6 70 3 62Z',sienna,.53)
   p('M2 49L10 35L9 42ZM2 53L8 57L6 64Z',Y,0)
   l('M1 50L10 42L12 39M7 45L11 45M2 51L10 57M4 52L9 64M8 55L11 52M4 42L8 44',ebony,.72)
   l('M0 46Q.5 38 4 39Q5 40 3 40',rice,.59)
   for(const [x,y] of [[9,33],[11,32],[12,35],[12,38],[12,42],[12,46],[11,48],[11,52],[11,57],[10,61],[8,65],[6,67],[4,66]])o(x,y,.53,.75,rice)
  })
  o(0,52,1.28,8.21,ebony);o(0,45,1.51,1.68,rice,.47)
  row(6,i=>o(0,48+1.76*i,.61,.32,rice))
 })
 art('Pop',poolBlue,()=>{
  dots(A,2.1,.64)
  p('M-15 25L-6 34L-10 11L0 27L8 4L8 33L16 20L12 45L19 53L10 55L14 74L7 68L11 90L1 74L-6 101L-8 73L-15 86L-11 66L-17 56L-10 45Z',rose,1.42)
  p('M-13 35L-5 38L-6 24L0 31L5 20L7 36L16 30L11 51L16 61L9 61L11 69L5 65L6 79L0 70L-5 81L-6 63L-14 72L-9 53Z',Y,.9)
  star(-4,12,.96,rice,.26);star(5,88,.88,rice,-.36)
  varsity('POP',40,18,rice,ebony,.1)
 })
 art('Funhouse','#ff6a85',()=>{
  // An endless checkerboard buckled by two offset whirlpools.
  const palette=['#275bea','#1a1431','#f44249','#ff945e','#22beac','#2058da']
  const cell=(x,y)=>{
   const u=x*3.9+3.7*sin(y*.94),v=y*4.03+1.73*cos(x*.83)
   const dx=u-3*sin(v*.076),dy=(v<50?v-26:v-74)*.68
   const twist=2.63*Math.exp(-.0071*(dx*dx+dy*dy))*Math.min(1,Math.abs(v-50)/9)
   return point(u+dx*(cos(twist)-1)-dy*sin(twist),v+dy*(cos(twist)-1)+dx*sin(twist))
  }
  row(31,j=>row(12,i=>{
   const x=i-6,y=j-3
   let path='M'+cell(x,y)
   for(const [a,b,u,v] of [[0,0,1,0],[1,0,0,1],[1,1,-1,0],[0,1,0,-1]]){
    row(4,k=>{path+='L'+cell(x+a+u*(k+1)*.25,y+b+v*(k+1)*.25)})
   }
   const ink=(i+j)%2?rice:palette[Math.floor(j*6/31)]
   p(path+'Z',ink,.18,ink)
  }))
 })
 art('Blue Heron','#f4ddab',()=>{
  const indigo='#152f47',blue='#517999',salt='#fff8de',sea='#75a9a0',sun='#e06442'
  row(38,i=>r(-16+i*.92,0,.13,102,'#eac994'))
  o(1,32,10.6,10.6,sun)
  row(5,i=>r(-13,27+i*3.2,18+i*1.1,.21,salt))
  for(const [x,y,s] of [[-5,9,.72],[3,13,.45],[6,8,.4]])gull(x,y,s,indigo)
  r(-15,69,32,33,sea)
  row(16,i=>r(-15+7*Math.sin(i*3.71),70+i*1.96,18+i%4*2,.4,i%3?salt:indigo))
  l('M-2 58L1 65L-3 75L1 76M-5 58L-6 66L-5 79L-1 80',indigo,.92)
  p('M-11 65Q-11 52 0 50C11 46 8 43 1 41C-11 39 -5 24 5 33L8 35L3 36C-1 34 -4 36 3 38C20 42 8 57 1 60Z',salt,.69,indigo)
  p('M-12 66Q-11 45 6 51Q3 58 -12 66Z',blue,.86,indigo)
  p('M-12 66L-9 59L-6 56L-9 61L-1 55L-5 60L5 53Q3 60 -12 66Z',indigo,0)
  p('M5 33L13 36L4 35Z',Y,.53,indigo)
  p('M5 33Q-1 29 -9 36L-6 31L-11 32Q0 26 5 33Z',indigo,0)
  o(2.5,33.12,.87,.87,Y,.42,indigo);o(2.65,33,.44,.44,indigo)
  l('M-3 36Q-4 39 1 39M6 41Q12 44 8 48',blue,.43)
  for(let i=0;i<6;i++)at(9+i*.8,89,1,.17*i-.35,()=>{l('M0 10V-17',indigo,.53);o(0,-20,.82,3.7,indigo)})
  o(-3,91,3.2,3.2,sun,.44,salt);l('M-5 91H-1M-3 89V93',salt,.49)
 })
 art('Red Panda','#184739',()=>{
  const fur='#eb642c',brown='#532336'
  for(const [x,y,a] of [[-10,2,-.27],[-8,49,.18],[10,21,.19],[8,86,-.22],[-4,79,.26]]){
   at(x,y,1,a,()=>{
    l('M0 -37V39','#89ac5e',1.33)
    for(const t of [-21,-5,11,27])at(0,t,1,0,()=>{
     l('M-1 0H1',K,.6)
     p('M0 0Q1 -9 9 -13L0 0Q-8 0 -9 -10Q-4 -9 0 0Z','#8ec764',.5)
    })
   })
  }
  const tail='M4 56C9 64 6 77 -4 78C-8 79 -10 88 1 93'
  l(tail,K,11.49);l(tail,fur,9.68)
  for(const [x,y,a] of [[5.3,64,.19],[3,73,.73],[-4.5,79,.97],[-5,87,-.55],[.3,92.4,-1]]){
   at(x,y,1,a,()=>l('M-4.55 0Q0 2 4.51 0',brown,3.22))
  }
  o(1,53,9,14,fur,1.1);o(-1,57,7,8,brown)
  l('M-15 66L15 56',K,4.75);l('M-15 66L15 56','#986133',3.32)
  at(0,40,1,-.14,()=>{
   both(()=>{
    p('M4 -6Q10 -19 11 -9Q13 0 7 1Z',rice,1.12)
    p('M6 -5Q10 -13 10 -9L9 -4Z',brown,0)
   })
   p('M-12 3L-10 -1Q-9 -9 0 -9Q9 -9 11 -1L13 3L10 4Q2 14 -10 5Z',fur,1.16)
   both(()=>{
    p('M3 0L10 -3L11 3L9 6L8 4L6 7Z',rice,0)
    p('M2 0Q3 -5 7 -2L10 5Z',brown,0)
    o(4,-.54,1.88,2.15,K);o(4.44,-1.33,.72,.71,rice)
    o(3.9,-4.9,1.64,.93,rice)
   })
   o(0,4.51,4.33,3.26,rice)
   p('M-1.69 2Q0 .72 1.69 2Q0 5 -1.69 2Z',K,.63)
   l('M0 3V5Q1 6 2 5M0 5Q-1 6 -2 5',K,.52)
  })
  for(const [x,y] of [[-5,62],[5,58]])at(x,y,1,.11,()=>{
   o(0,-2.75,3,5.6,brown,.8);l('M-1 0V2M1 0V2',rice,.47)
  })
 })
 art('Blue Note','#122045',()=>{
  // A curving brass tenor against a bent ribbon of piano keys.
  for(const flip of [0,1])at(0,flip?100:0,1,flip*PI,()=>{
   row(11,i=>at(-25,8,1,(i-4)*.147,()=>{
    p('M18 0L37 0L37 5.36L18 2.74Z',rice,.47)
    if(![1,4,8].includes(i))p('M18 -1L28 -1.2L28 1.2L18 1Z',ebony,.34)
   }))
  })
  for(const [x,y,s] of [[-9,38,.75],[0,53,.39],[4,30,.79],[9,70,.52],[-8,77,.87]])shine(x,y,s,rose)
  const brass='#ffc24b'
  l('M-9 33L-5 29Q1 25 2 32L-5 57Q-7 68 3 65Q8 64 7 54',K,6.5)
  l('M-9 33L-5 29Q1 25 2 32L-5 57Q-7 68 3 65Q8 64 7 54',brass,4.37)
  l('M-11 35L-7 32',rose,3.01)
  p('M3 63L3 53L0 45L14 39L10 54Q13 67 3 69C-8 72 -10 62 -8 56L-3 57Q-5 65 3 63Z',brass,.84)
  at(7,42,1,-.41,()=>{o(0,0,8,3.61,Y,.99);o(0,0,6.81,2.51,'#793448',.31)})
  row(6,i=>{o(1-i*1.1,34+i*4.4,1.26,1.42,rice,.55)})
  l('M6 48L6 59Q6 66 -1 67M-3 39L-6 51',rice,.76)
  for(const [x,y,a] of [[-10,48,.16],[8,34,-.11],[10,78,.36],[-3,78,.18]])at(x,y,1,a,()=>{
   o(0,0,1.72,1.3,A);l('M1 0V-6L4 -4',A,.97)
  })
 })
 // Finds from the arcade
 art('Pinball','#1b1531',()=>{
  stars(rose)
  both(()=>{
   l('M1 4Q11 5 11 17V51Q11 57 3 61M11 61V70L1 77',A,.82)
   l('M9 32V53L5 56M9 73L2 78',rose,.83)
   p('M10 63Q8 61 7 63L1 70Q0 73 3 72L11 66Z',flame,.49,rice)
   o(9,64.5,1,1,Y)
   row(8,i=>o(9,12+2.3*i,.63,.63,Y))
  })
  for(const [x,y,s] of [[0,15,1.26],[-4,34,1.07],[4.5,42,.94],[-4,49,.76],[0,89,1.63]]){
   at(x,y,s,0,()=>{
    o(0,0,5.8,5.8,rose,.7,rice);o(0,0,4.5,4.5,ebony,.3,Y);star(0,0,.76,Y,.2)
   })
  }
  l('M9 39Q13 53 -2 60',A,1.45);o(-2,60,3.7,3.7,A,1);o(-3,58.9,1.54,1.54,rice)
 })
 art('Power Up','#271740',()=>{
  row(18,i=>r(-13+i*1.5,(i*29)%68,.68,8+(7*i)%38,[V,poolBlue,rose][i%3]))
  for(const y of [11,29,71,89])at(0,y,1,0,()=>{
   const heart=['0110110','1111111','1111111','0111110','0011100','0001000']
   for(const [s,col] of [[3.04,ebony],[2.61,y===29||y===71?rose:P]]){
    heart.forEach((line,j)=>row(7,i=>{if(+line[i])r((i-3.5)*s,(j-3)*s,s+.08,s+.08,col)}))
   }
   r(-6.5,-5.1,2.62,2.62,rice)
  })
  o(0,50,11,11,A,1.1);o(0,50,9.5,9.5,ebony,.77);bolt(0,49,1.3,Y)
 })
 art('Channel Cat','#2a1346',()=>{
  // Ripped color bars show through a layer of lime and pink brush paint.
  const bars=['#ff2377',O,Y,'#beff20',poolBlue,F]
  row(6,i=>{
   const d='M'+(-10+i*4)+' -2v38M'+(-10+i*4)+' 66v36'
   l(d,bars[i],4)
  })
  p('M-16 1L12 -3L6 2L15 2L11 15L-9 20L-5 17L-14 18ZM-15 74L14 68L10 73L16 72L13 91L-15 97Z','#f92d84',0)
  p('M-14 15L9 8L6 11L15 8V18L-11 25L-8 22L-16 25ZM-14 79L14 72L8 76L14 75L14 82L-16 89Z','#bfff23',0)
  for(const y of [4,83])at(0,y,1,0,()=>{
   l('M-12 11C-4 -2 2 0 -5 8Q9 -2 12 3L-8 12L7 8',ebony,1.04)
   row(17,i=>o(11.7*sin(i*3.75),6+5*cos(i),i%4?.28:.75,.44,ebony))
   l('M-8 12L-2 7L0 10L5 4L4 10L13 5',rice,.68)
  })
  at(0,5,1,-.11,()=>{
   l('M0 29L-8 9M0 29L10 14',K,2.76);l('M0 29L-8 9M0 29L10 14',rice,1.12)
   o(-8,9,2,2,rice,.8);o(10,14,2.25,2.25,rice,.95)
  })
  p('M-12 34Q-8 26 10 30Q14 31 12 60L10 66H-10Q-14 60 -12 34Z','#96decc',1.22)
  p('M-10 36Q-1 32 9 35Q12 38 9 56Q-1 59 -10 56Q-12 41 -10 36Z',ebony,.96)
  row(10,i=>r(-9,37.32+i*1.89,18,.47,'#594990'))
  p('M-7 51L-8 39L-3 43Q0 42 3 43L8 38L7 51Q5 56 0 56Q-5 56 -7 51Z',rice,1.08)
  both(()=>{o(3.43,48,1.06,2,K);l('M6 50L10 49M6 52L10 53',K,.67)})
  l('M-1 51H1L0 52ZM0 52Q1 54 2 53M0 52Q-1 54 -2 53',K,.63)
  for(const x of [3,8]){o(x,61,1.85,1.85,rose,.78);l('M'+(x-1)+' 62l2 -2',K,.46)}
  row(6,i=>r(-9+1.61*i,59,.75,4,K))
  l('M-5 66C-17 90 14 70 4 87L0 91',ebony,6.23)
  l('M-5 66C-17 90 14 70 4 87L0 91',rice,4.16)
  for(const [x,y] of [[-6,71],[0,79],[4,86]])o(x,y,1.88,1.88,ebony)
 })
 art('Extra Life',V,()=>{
  row(10,i=>{star(i%2?-6:6,i*11,.92,Y,.26);shine(i%2?6:-6,i*11,.82,A)})
  at(0,50,.98,.09,()=>{
   p('M-11 -19H11V12Q11 20 3 20H-11Z',F,1.34)
   r(-9,-16,18,19,K);r(-7.7,-14,15.4,13.72,L)
   const alien=['00100100','01111110','11011011','11111111','01000010','10100101']
   alien.forEach((line,y)=>row(8,x=>{if(+line[x])r(1.6*x-6.4,1.6*y-12,1.68,1.68,K)}))
   l('M-9 9H-2M-5.5 5.5V12.5',K,2.46)
   for(const i of [0,1]){o(3+i*4,10-i*3,1.87,1.87,rose,.82);l(i?'M0 16L2 15':'M-5 16L-3 15',K,1.04)}
   row(3,i=>l('M'+(4+i*1.44)+' 13l.74 2',K,.5))
  })
 })
 // A reversible card back, with paired casino corners printed in two inks.
 art('Lucky Dice',K,()=>{
  const gilt='#ffd494'
  for(const s of [0,1])at(0,s?100:0,1,s*Math.PI,()=>{
   both(()=>{
    l('M0 3Q11 3 11 14V50M0 5Q9 5 9 14V35L2 39',gilt,.54)
    row(17,i=>o(10,15+i*2,.31,.51,gilt))
    l('M2 10Q9 11 5 16T2 21Q2 24 7 23T6 30Q3 34 4 28',gilt,.78)
    p('M0 25Q6 29 0 35Q-5 29 0 25Z',gilt,0)
    l('M4 36Q10 33 10 40M2 38L7 36',gilt,.54)
   })
   star(0,10,.68,gilt)
   o(0,18,2,2,gilt);o(0,18,1,1,K)
  })
  o(0,50,11.72,13.84,K,.81,gilt);o(0,50,10.3,12.37,null,.32,gilt)
  row(24,i=>at(0,50,1,i*Math.PI/12,()=>o(0,9,.45,1.05,gilt)))
  for(const s of [-1,1])at(2*s,50+4.06*s,1,s*.4,()=>{
   p('M-4 -4H4V4H-4Z',gilt,1.15)
   for(const d of [-2.18,2.18]){o(d,d,.86,.86,K);if(s>0)o(d,-d,.86,.86,K)}
   o(0,0,.92,.92,K)
  })
 })
 art('Claw Machine','#0d334c',()=>{
  // A mechanical pincer just caught the plush by its floppy ear.
  both(()=>{
   r(11,0,.87,100,M);row(18,i=>o(9,5+5.29*i,.61,.74,i%2?Y:P))
  })
  l('M0 0V24',K,4.27);l('M0 0V24',M,1.88)
  row(7,i=>at(0,10+i*2,1,0,()=>l('M-2 -1L2 1',K,.88)))
  at(0,29,1,.12,()=>{
   both(()=>{
    p('M1 -3L9 4L5 14L1 14L6 5L1 2Z',A,1.09);o(7.35,5,.89,.87,rice,.48)
   })
   o(0,-1,5.69,5.69,rose,1.15);star(0,-1,.72,Y)
  })
  for(const [x,y,s,col] of [[-8,74,.84,rose],[7,77,.94,M],[0,84,1.06,F],[-9,92,.88,O],[8,94,.98,rose]]){
   at(x,y,s,x*.035,()=>{
    both(()=>o(4.6,-4.3,2.94,2.93,col,.81))
    o(0,0,7.01,6.66,col,1.01);both(()=>o(2.88,-1.3,.73,1.23,K))
    o(0,2,2.41,1.68,rice);o(0,1,1,.76,K);smile(0,1.72,.34)
   })
  }
  at(1,52,1,-.29,()=>{
   o(0,10,5.77,7.06,Y,1.09);o(0,11,3.62,4.68,rice,.57)
   both(()=>{
    o(5,15,3.15,3.29,Y,1.08);o(5,15,1.64,1.72,rose)
    o(6,8,2.39,3.49,Y,.9)
   })
   p('M-4 -5C-13 -7 -6 -22 -1 -13L1 -6C7 -11 14 -5 9 2L6 -2Z',Y,1.13)
   l('M-4 -12L-3 -7M5 -5Q8 -6 9 -3',rose,1.78)
   o(0,0,8.2,7,Y,1.18)
   both(()=>o(5,1,1.8,1.02,rose))
   o(-3.54,-1,2.19,2.21,K);l('M-4 -2L-3 -.3M-3 -2L-4 -.2',rice,.48)
   l('M2 -2L5 .2M5 -2L2 0',K,1.01)
   p('M-1 1H1L0 2Z',K,.55);l('M0 2Q-1 4 -2 2M0 2Q1 4 2 2',K,.6)
   l('M-5 4L-4 5M-4 3L-3 4',K,.37)
  })
  p('M-4 39L-1 44L2 40L4 41L1 46L-3 46L-6 39Z',A,.83)
  shine(7,40,.59,rice);shine(-9,54,.51,rice)
 })
 art('Milk Carton','#ff86ac',()=>{
  const milk='#fff8df',cherry='#d4394b',sky='#5cb9db'
  row(8,i=>row(22,j=>r(-18+4.55*i,4.55*j,4.56,4.56,(i+j)%2?'#ff99b7':'#ffbdca')))
  at(0,51,.99,-.12,()=>{
   p('M-7 -13L-4 -18H6L10 -11V14L5 17L-8 14V-12Z',milk,.95)
   p('M5 -10L6 -18L10 -11V14L5 17Z',sky,.7)
   p('M-8 -12L-4 -18H6L5 -10Z',P,.72)
   p('M-4 -18V-21H6V-18Z',milk,.71)
   p('M0 -15V-23L7 -28L8 -26L2 -22V-15Z',sky,.58)
   p('M-8 8L5 10V17L-8 14Z',cherry,.68)
   o(-1.5,-1,5.8,7.41,P)
   at(-1.45,-1,.91,.12,()=>{
    both(()=>{o(3.9,-2,1.99,1.49,K);o(3,-3,1.15,1.9,Y,.56)})
    o(0,.41,4.23,4.44,milk,.6);o(2.46,-.79,1.61,2.13,K)
    o(-2,-.84,.57,.79,K);o(2.53,-.81,.46,.61,milk)
    o(0,2.5,3.84,2.35,P,.61);both(()=>o(1.54,2.42,.37,.65,K))
   })
   l('M-5 11L2 12M-5 13L-1 13.6',milk,.55)
   row(8,i=>r(6,-3+i,2,.38,K))
  })
  for(const y of [12,86])at(0,y,.85,y===12?.25:-.33,()=>{
   p('M-6 -3Q0 -7 6 -3Q5 4 0 7Q-5 4 -6 -3Z',cherry,.81)
   p('M-6 -5L-1 -5L0 -9L2 -5L6 -5L2 -2L0 -1L-2 -3Z',G,.62)
   row(6,i=>o(-2.55+1.91*(i%3)+Math.floor(i/3),Math.floor(i/3)*3,.45,.73,milk))
  })
  shine(9,31,.61,milk);shine(-9,65,.7,milk)
 })
 }
 // The portrait run is printed in a single dark ink. The maple shows
 // through the engraved lines and the open areas of each drawing.
 {
  const wood='#f7d9a3',grain='#eac18a',bone='#fff5d8',black='#201d24'
  const cut=(d,col=wood,w=.65)=>p(d,col,w,black)
  const etch=(x,y,n,step,h,angle=0,col=black)=>at(x,y,1,angle,()=>{
   row(n,i=>at(step*i,0,h*(.8+.2*Math.cos(i*2.7)),.08*Math.sin(i),()=>{
    p('M0 0Q.03 -.61 .38 -1Q.22 -.42 0 0',col,0)
   }))
  })
  function block(){
   row(17,i=>at(1.76*i-14,0,1,0,()=>l('M0 0C-2 23 2 26 0 54S1 78 0 100',grain,.22)))
   for(const [x,y] of [[7,16],[-10,74],[3,92],[-4,33]])row(3,i=>o(x,y,.45+.55*i,1.94+1.33*i,null,.2,grain))
  }
  const spurs=(x,y,n,d,h,col=black)=>row(n,i=>at(x,y,1,i*2*Math.PI/n,()=>at(0,d,1,0,()=>p('M-.18 0L0 '+(i%2?h:.6*h)+'L.18 0Z',col,0))))
  const iris=(x,y,s=1)=>at(x,y,s,0,()=>{
   cut('M-2 0Q.1 -2.3 2 -.6Q1 1.3 -2 0Z',bone,.43)
   o(.12,-.35,1,.98,black);o(.5,-.61,.25,.27,bone)
  })
  const orbit=(x,y,s,col)=>at(x,y,s,0,()=>{
   o(0,0,4.67,4.67,col,.56,black);o(0,0,3.96,3.96,null,.24,wood)
   l('M-3 -.1L-.2 -3M-2 1L1 -2',bone,.45)
  })
  const flash=(x,y,s,col=black,a=0)=>at(x,y,s,a,()=>cut('M0 -5L.94 -.97L4.6 0L.93 1L0 5L-.93 1L-4.6 0L-.94 -1Z',col,.29))
  function necktie(y){
   at(0,y,1,0,()=>{both(()=>{
    cut('M0 0L7 -3Q9 .4 7 4Z',black,.7)
    l('M1 0L6 2M1 0L5 -1',wood,.31)
   });o(0,.28,1.48,1.91,wood,.62,black)})
  }
  function collar(y){
   at(0,y,1,0,()=>{
    cut('M-14 13V5Q-12 1 -5 0L5 0Q13 1 14 5V13Q0 18 -14 13Z',black,.7)
    both(()=>{
     cut('M0 16L6 -2L9 3L7 5L11 7Z',wood,.6)
     etch(3,12,8,.55,4,.05)
     l('M10 5L13 12M10 8L8 12M3 13L9 7',wood,.3)
    })
   })
  }
  art('Old Salt','#121d37',()=>{
   // Ship captain in a life ring, printed in four maritime colors.
   const sea='#216381',rope='#f8c879'
   row(12,i=>at(0,4+i*8.5,1,0,()=>l('M-15 0Q-11 4 -7 0T1 0T9 0T17 0',sea,.7)))
   o(0,49,16,16,cream,.9);o(0,49,11,11,sea,.9)
   row(8,i=>at(0,49,1,i*.785,()=>p('M-3 -16Q0 -17 3 -16L2 -10Q0 -11 -2 -10Z',i%2?coral:rope,.58)))
   p('M-14 74Q-13 58 0 58Q13 58 14 74L2 82Z',coral)
   p('M-10 60L0 79L10 60Z',bone)
   both(()=>l('M5 68L0 75M3 66L0 70',sea,.87))
   o(0,49,10,13,'#88493c',.85)
   both(()=>{
    o(4,47,1.36,1.82,black);o(4.4,46.26,.45,.48,bone)
    l('M2 45L6 44',bone,1.05)
    p('M4 54Q5 64 10 69Q10 59 9 54Z',bone,.92)
    o(4.9,54,5.37,5.24,rope,.71)
    etch(2,58,8,.78,3.3,.03)
    row(3,i=>at(6,53+i*1.1,1,i*.21-.14,()=>l('M0 0L7 0',black,.44)))
   })
   p('M-3 50Q0 47 3 50Q0 54 -3 50Z',K)
   p('M-9 42C-23 30 3 20 11 31Q14 35 9 42Z',bone)
   l('M-10 37Q0 33 10 37',sea,1.28)
   p('M-10 38Q-1 35 10 38V41Q0 46 -10 41Z',navy,.8)
   l('M-7 40Q0 42 7 40',rope,.6)
   o(0,34,4,4,sea,.7)
   for(const [y,s] of [[34,.5],[10,1.14],[91,.86]])at(0,y,s,0,()=>{
    o(0,-4,1.24,1.27,null,.88,bone);l('M0 -3V5M-5 0Q0 10 5 0M-3 -1H3M-5 2V0H-3M5 2V0H3',bone,1)
   })
  })
  art('Fox Pilot',wood,()=>{
   block();spurs(0,49,50,12.5,10)
   cut('M-8 60L-12 67L-8 66L-10 72L0 76L9 71L7 67L11 66L7 59Z',black)
   both(()=>{
    cut('M2 39L11 27L10 44L13 51L10 50L12 55L0 63L1 47Z')
    cut('M4 39L10 30L8 44Z',black,.31)
    etch(3,58,9,.69,6,-.54)
    l('M2 63L6 70M4 63L7 66M3 67L0 73',wood,.47)
   })
   cut('M0 61L-5 47L-9 45Q-8 33 0 34Q8 33 9 45L4 47Z')
   etch(-6,44,19,.62,6)
   l('M-10 47Q0 41 10 47',black,2.46)
   both(()=>{orbit(5,46,.98,black);etch(1.21,57,5,.52,4,-.35)})
   cut('M-2 58L2 58L0 61Z',black)
   l('M0 61Q2 64 4 60M0 61Q-2 64 -4 60',black,.48)
   for(const y of [12,88])star(0,y,.86,black)
  })
  art('Tree Slalom','#ffd179',()=>{
   // A screen-printed downhill run. The same stripe threads the entire forest.
   const fir='#082f38',cyan='#0f807e',jade='#41b09b',mist='#fff2cb',scarlet='#ff4839'
   o(1,12,7.1,7.1,scarlet)
   l('M-14 7H-5M-12 8H-2M6 13H14M11 11H16',mist,.43)
   p('M-16 19L-7 11L1 18L6 15L10 17L16 14V33H-16Z',jade,0)
   p('M-16 25L-9 18L-6 20L3 12L12 23L15 22V37H-16Z',cyan,0)
   p('M-2 16.5L3 12L8 18L4 15L5 18L2 15L1 17L1 15Z',mist,0)
   p('M-16 18L-6 22Q2 28 16 19V102H-16Z',fir,0)
   const line='M-2 23C-13 29 14 31 1 38S-8 46 2 52C17 61 1 63 -5 68C-17 79 24 82 -6 106'
   for(const [w,col] of [[9,mist],[8,scarlet],[5.5,'#ff932e'],[3,'#ffd454'],[.87,fir]])l(line,col,w)
   function spruce(x,y,s,flip,col,light){
    at(x,y,s,0,()=>{
     if(flip)c.scale(-1,1)
     p('M-1 0L-.6 -5L-6 -4L-2 -9L-5 -8L-1 -14L-3.7 -13L-.1 -23L3 -14L1 -15L5 -9L2 -10L6 -5L.5 -6L1 0Z',col,.7,fir)
     p('M-.1 -22L-.6 -11L-1.7 -11L-1 -13L-3 -13.3ZM-.5 -10L-.5 -6L-4 -5Z',light,0)
     l('M0 -13L-.1 0M-2 -7L0 -6L2 -8',fir,.49)
     l('M1.5 -13L3 -10.6M2 -9L4 -6.5',light,.32)
    })
   }
   for(const [x,y,s] of [[-2,26,.23],[7,31,.47],[-7,35,.64],[11,38,.89],[-12,44,1.03],[10,51,1.09],[-11,65,1.21],[12,73,1.46],[-10,93,1.63],[14,106,1.65]])
    spruce(x,y,s,x>0,x<0?cyan:jade,x<0?jade:'#c1e380')
   // Two race pennants mark the gates on opposite sides of the double bend.
   for(const [x,y,sign] of [[-1.6,56,-1],[2.8,71,1]])at(x,y,.94,sign*.13,()=>{
    if(sign<0)c.scale(-1,1)
    l('M0 0V-10',fir,1.19);l('M0 0V-10',mist,.48)
    p('M0 -10L7 -8L0 -6Z',scarlet,.61,fir)
   })
   for(const [x,y,s] of [[-8,7,.36],[7,42,.59],[-8,68,.48],[8,87,.57]])shine(x,y,s,mist)
   at(0,90,.93,-.16,()=>row(9,i=>row(3,j=>r(i*2.7-12,j*2.7-4.05,2.75,2.75,(i+j)%2?fir:mist))))
  })
  art('Message in a Bottle','#142151',()=>{
   // A letter from Pip. The reply sets sail on the next wave.
   const blue='#243cc2',lagoon='#008fa8',ice='#92ffe2',night='#142151',melon='#ff5137'
   row(48,i=>o(Math.cos(i*1.6)*12,i*11.61%98,.19,.24,bone))
   o(0,16,10,10,melon)
   p('M-11 14H-1L-6 15H-13ZM3 11H14V12H-2Z',bone,0)
   const sail=(x,y,s,a)=>at(x,y,s,a,()=>{
    p('M-10 0L-4 1L0 -5L5 0L10 -2L6 4H-6Z',bone,.72)
    p('M-10 0L6 4H-6ZM0 -5L1 1L5 0Z',Y,.35)
   })
   sail(0,12,.91,-.12)
   for(const y of [21,31,42,55,68,80,92])at(0,y,1,y%2?.08:-.13,()=>{
    p('M-17 1Q-11 -1 -9 -6Q-5 1 0 0Q6 0 9 -6Q11 0 17 0V17H-17Z',blue,.54,ice)
    row(4,i=>at(0,2+i*2.2,1,0,()=>l('M-15 2Q-10 1 -9 -3Q0 4 9 -3Q11 1 16 1',i%2?ice:lagoon,.4)))
   })
   at(0,49,1,-.25,()=>{
    p('M-3 -19L-4 -25H4L3 -19Z',O,.85)
    row(4,i=>o(i*1.25-2.2,-22-i%2,.31,.5,W))
    p('M-3 -19V-14C-3 -10 -9 -11 -9 -5V16Q-9 20 -6 20H6Q9 20 9 16V-5C9 -11 3 -10 3 -14V-19Z',night,1.41,ice)
    p('M5 -9Q8 -8 8 -4V16Q8 19 5 19H-6Q-8 19 -8 15Z',lagoon,0)
    p('M-5 -21H5V-18H-5Z',ice,.68)
    l('M-1 -16V-13Q-1 -10 -5 -8M-7 -5V4M-7 7V9M-4 17H4M7 13V7',bone,.91)
    at(0,4,.94,.12,()=>{
     p('M-6 -9Q-6 -11 -4 -11H5Q8 -11 8 -7H5V10H-6Z',bone,.72)
     p('M-8 7H3Q3 10 6 10H-5Q-8 10 -8 7ZM5 -11Q6 -11 5 -7H8Q8 -11 5 -11Z',Y,.52)
     l('M-4 -8H0M-4 -6H3M-4 5H2',W,.43)
     p('M0 4C-13 -4 -2 -7 0 -3C4 -8 10 -3 0 4Z',melon,.54)
    })
   })
   for(const [x,y,s] of [[7,33,1.2],[10,28,.62],[-8,66,1.25],[-10,61,.6]])shine(x,y,s,bone)
   p('M-16 87Q-5 88 -3 77Q-3 87 5 86Q12 85 16 80V101H-16Z',ice,.58)
   at(0,90,.92,.24,()=>{
    p('M-3 7L-2 5Q-13 -2 -8 -4Q-8 -7 -4 -6Q0 -11 4 -6Q8 -7 8 -4Q13 -2 2 5L3 7Z',melon,.74)
    l('M-1 4L-6 -2M1 4L6 -2M0 4L-2 -4M0 4L2 -4',bone,.6)
   })
  })
  art('Royal Express','#151d34',()=>{
   const gold='#edb450',steel='#a8bfd4',purple='#615398',red='#d73647'
   row(21,i=>at(0,i*5,1,0,()=>both(()=>l('M14 0H9V-2H5',purple,.58))))
   both(()=>{
    l('M11 47V11L5 6H0',gold,.51)
    l('M10 65L13 90M4 69L9 102',steel,.54)
    row(8,i=>r(4+i*.44,68+i*4.1,9,1.2,steel))
   })
   p('M-3 62L-11 103H11L3 62Z',red,.54,gold)
   both(()=>l('M2 67L8 103',gold,.51))
   o(0,42,17,17,purple,.7,gold)
   // Brass crown above the subway car. Red carpet runs from the doors.
   at(0,14,1,0,()=>{
    p('M-8 -4L-4 -1L0 -7L4 -1L8 -4L6 4H-6Z',gold,.78)
    l('M-6 2H6',bone,.62)
    p('M0 -3L1.6 -1L0 1L-1.6 -1Z',red,.3)
    both(()=>o(8,-4,.86,.86,bone))
   })
   p('M-11 60V34Q-11 28 -6 28H6Q11 28 11 34V60L7 65H-7Z',steel,1)
   p('M-10 55V35Q-10 31 -6 31H6Q10 31 10 35V55Z',navy,.51)
   p('M-11 52H11V55H-11Z',red,.48)
   p('M-10 58L-8 64H8L10 58Z',purple,.64)
   both(()=>{
    p('M5 36H9V48H5Z','#4a96b4',.38,cream)
    p('M5 42L9 36V40L5 46Z',bone,0)
    o(7.5,55,2.22,2.16,Y,.68);o(7.3,54.5,1.25,1.3,bone)
    o(8.1,32.5,.77,.77,R)
   })
   p('M-4 35H4V61H-4Z',steel,.7)
   p('M-3 37H3V49H-3Z',purple,.51)
   l('M-3 43L3 37M-3 46L3 40',steel,.43)
   l('M-2 53H2M-2 55H2M-2 57H2',navy,.51)
   o(0,30.5,3.91,3.88,red,.61)
   p('M-1.8 33V28H.4Q3 28 1.4 30.6L2.6 33H1L0 31H-.5V33ZM-.5 29V30H.6V29Z',bone,0)
   for(const [x,y,s] of [[-11,60,3],[11,61,4],[-6,65,3.4],[8,67,3],[12,70,3.5],[-11,66,3]])o(x,y,s,s,'#dac9ec',.5)
   star(0,89,1,gold)
   for(const [x,y,s] of [[-8,27,.53],[9,19,.83],[0,71,.49],[-10,37,.62]])shine(x,y,s,bone)
  })
  art('Neon Noodles','#301340',()=>{
   const acid='#fd4b8c',blue='#63f7e7'
   row(18,i=>at(0,6*i,1,0,()=>l('M-14 0H14','#542361',.32)))
   for(const y of [8,84])row(5,i=>at(-12+5.3*i,y,1,0,()=>l('M0 7V0H5.3V5H2.5V2',acid,.68)))
   l('M-9 28L15 18M-9 29L15 25',blue,.96)
   row(4,i=>at(-6+i*2,-i,1,0,()=>{
    l('M0 27Q-1 30 0 32T0 40T0 48Q0 53 -4 53',Y,.87)
   }))
   for(const [x,y,s] of [[6,36,.85],[-10,39,.49],[8,74,.62],[-9,72,.73]])shine(x,y,s,acid)
   o(0,53,12,4,acid);o(0,53,11,3.13,Y,.49,blue)
   at(5,49,1,.42,()=>{o(0,0,4.67,5.82,bone,.62);o(0,.3,2.76,2.67,orange)})
   row(3,i=>at(-9+2.36*i,52,1,-.8,()=>o(0,0,.67,1.84,jade,.3)))
   p('M-12 53Q0 59 12 53Q10 67 0 67Q-10 67 -12 53Z',navy,.88,acid)
   l('M-10 57Q0 61 10 57M-5 68H5',blue,.74)
   both(()=>o(4,61,1,1.6,acid));l('M-2 62Q0 65 2 62',Y,.78)
   r(-4,70,8,.61,acid)
  })
  art('Cactus Club','#fbc4a4',()=>{
   const agave='#12504d',clay='#dc4736'
   row(9,i=>at(-11+i*3,15,1,i*.09-.36,()=>l('M0 -18V91','#eea68a',.19)))
   o(5,34,14,14,'#ffed9b')
   p('M-16 40L-8 35L3 43L12 37L15 40V101H-16Z','#ef8668',0)
   p('M-14 56Q-4 51 14 46V104H-14Z',clay,0)
   p('M-14 69Q-6 72 14 57V105H-14Z',agave,0)
   p('M-14 77Q0 64 14 71V105H-14Z',navy,0)
   for(const [x,y,s,a] of [[-2,56,1.14,-.08],[-8,45,.7,-.59],[4,42,.96,.5],[-3,35,.89,-.31]]){
    at(x,y,s,a,()=>{
     o(0,0,4.41,8,agave,.61)
     o(-1,-1,2.86,6.15,jade)
     row(3,j=>row(4,i=>at(-2+j*2,-4+i*2.8+j%2,1,0,()=>l('M-1 -.67L0 0L.32 -1',cream,.41))))
    })
   }
   at(1,61,1,.11,()=>{
    p('M-9 -2H9L6 14H-6Z',wood,.75)
    r(-7.1,3.4,14.1,6.17,clay)
    l('M-7 4L-4 9L0 4L4 9L7 4',bone,.82)
    p('M-10 -3H10V1H-10Z',orange,.7)
   })
   for(const [x,y,s] of [[-7,27,.42],[9,34,.34],[-10,39,.28]])petal(x,y,s,pink,Y)
   o(0,89,5.5,5.5,null,.42,wood);flash(0,89,.72,wood)
  })
  art('Bear Tracks',wood,()=>{
   block()
   const pine='#103f46',lake='#6eb8af',berry='#c83237'
   o(0,34,15,15,lake)
   p('M-14 44L-8 29L-5 31L3 24L13 42L16 73H-16Z',pine,.41)
   p('M-6 33L3 24L10 36L4 30L3 32L1 29Z',bone,0)
   for(const [x,y,s] of [[5,10,.65],[-4,17,.74],[6,88,.81],[-4,93,.56]])at(x,y,s,.28,()=>{
    o(0,1,3.8,2.61,black)
    row(4,i=>o(-4.5+i*3,i===1||i===2?-3.54:-2,1,1.56,black))
   })
   both(()=>{o(8,42,4,4.2,black);o(8,42,2.29,2.23,grain)})
   p('M-10 46Q-10 36 0 36Q11 35 10 46L12 57L9 55L10 60L7 59L5 65H-6L-10 60L-9 55L-12 57Z',black,.7)
   both(()=>{
    o(4,50,1.62,2.14,bone);o(4.5,50.3,1,1.38,black)
    etch(1,48,10,.68,2.8,-.11,wood)
    etch(6,58,6,.46,4,-.27,wood)
   })
   o(0,57,5.66,5.31,wood)
   p('M-3 54Q0 52 3 54Q0 60 -3 54Z',black,.71)
   l('M0 57V59M-3 58Q0 61 3 58',black,.53)
   at(-1,39,1,-.18,()=>{
    p('M-8 2Q-10 -10 0 -9Q9 -10 8 2Z',berry)
    etch(-7,1,16,.88,7,0,coral)
    p('M-9 0H9V5H-9Z',berry)
    row(18,i=>l('M'+(i-8.5)+' 1v3',coral,.51))
    o(0,-9,2.62,2.51,berry,.7)
   })
   p('M-16 83Q-14 63 0 63Q14 63 16 83Z',berry,.68)
   for(const x of [-10,-2,6])r(x,69,4,14,'#792032')
   for(const y of [72,80])r(-14,y,28,3,'#792032')
   for(const x of [-10,-2,6])for(const y of [72,80])r(x,y,4,3,black)
   p('M-12 61Q0 66 12 61L9 67Q0 72 -9 67Z',berry,.77)
   l('M-9 65Q0 70 9 65',wood,.75)
  })
  art('Missing Tooth','#1b1746',()=>{
   const gold='#faca5b',ice='#aaeae9',berry='#8e429f'
   stars('#ffdf7c')
   for(const j of [0,1])at(0,j*100,1,j*Math.PI,()=>{
    both(()=>l('M0 3Q11 4 11 17L9 23Q7 27 11 30',berry,.71))
    at(0,13,.91,j?.16:-.22,()=>{
     both(()=>{p('M2 -1L9 -4L8 0L9 4L2 1Z',P,.61);l('M5 0L8 -1',berry,.55)})
     o(0,0,4.45,3.2,coral,.71);l('M-2 -2Q-3 1 -1 2M1 -2Q0 1 2 2',C,.86)
    })
    shine(0,26,.69,gold)
   })
   o(0,50,17,17,berry,.5,gold)
   row(28,i=>at(0,50,1,i*Math.PI/14,()=>p('M0 9L-.82 15L0 19L.82 15Z',i%2?P:gold,0)))
   at(0,49,1,-.17,()=>{
    p('M-10 -9Q0 -15 10 -9Q13 -3 11 4Q10 10 8 13Q5 17 2 13L0 8L-2 13Q-5 17 -8 13Q-10 10 -11 4Q-13 -3 -10 -9Z','#fffae5',1.07)
    p('M-9 5Q-2 11 5 3Q10 -1 10 -7Q12 0 8 11Q6 16 4 13L0 6L-4 13Q-8 15 -9 5Z',ice,0)
    l('M-8 -4Q-7 -7 -3 -8',navy,.9)
    both(()=>{o(4,-.61,.85,1.67,K);o(6,1.48,1.71,.85,P)})
    smile(0,1.38,.44)
   })
   for(const [x,y,s] of [[-9,33,.71],[8,37,1.03],[-9,58,.77],[7,67,.63]])shine(x,y,s,bone)
  })

  // Candy-colored prints. Deep silhouettes, bright spot colors and
  // oversized shapes running all the way out to the rails.
  const navy='#121d37',coral='#ff5748',cream='#ffedcb',jade='#13847f',mint='#9fe3b7',orange='#ff972e',irisBlue='#5056ab',pink='#f77c9b'
  const cord=(d,w,col)=>{l(d,K,w+1.35);l(d,col,w)}
  function fleck(col,n=68){
   row(n,i=>o(12.7*Math.cos(11*i),i*9.41%101,.14+.1*(i%4),.26,col))
  }
  const bubble=(x,y,s,col=cream)=>{o(x,y,s,s,null,.4,col);o(x+.4*s,y-.5*s,.2*s,.2*s,col)}
  const feather=(x,y,s,a,col)=>at(x,y,s,a,()=>{
   p('M0 2Q-7 -5 1 -16Q7 -4 0 2Z',col,.61)
   l('M0 1V-10M0 -3L-2 -5M0 -7L2 -9',K,.43)
  })
  art('Ghost Notes','#1a1729',()=>{
   // A private late set on the roof. The ghost's hem curls back into the staff.
   const plum='#1a1729',brass='#ffb82b',ice='#b5e3dd',bone='#fff0cd',tomato='#f34f39'
   const note=(x,y,s,a)=>at(x,y,s,a,()=>{
    o(-1,0,1.6,1.05,brass)
    l('M.24 0V-6Q.3 -4.7 2 -4T3 -1',brass,.72)
   })
   o(0,38,11.5,11.5,tomato)
   for(const [x,y,s] of [[-7,10,.51],[6,9,.38],[-9,28,.7],[10,36,.4],[-10,69,.58],[9,75,.53]])shine(x,y,s,bone)
   for(const [x,y,s,a] of [[-2,13,1,.31],[6,35,.9,.08],[1,32,.67,-.21],[-9,56,.44,-.4],[-3,82,.82,.22]])note(x,y,s,a)
   row(5,i=>at(0,2*i,1,0,()=>l('M-15 13C-5 30 3 3 15 15M-17 65C-7 83 8 49 18 67',brass,.22)))
   p('M-10 48C-12 36 -4 32 1 37C7 44 -6 52 -3 61Q-1 67 5 64Q3 69 -4 68Q-2 73 3 73C-12 81 -11 65 -10 57Q-14 57 -15 62Q-16 52 -10 48Z',bone,.94,plum)
   p('M-9.5 44Q-8 56 -6 62Q-9 61 -9 57Q-10 69 -3 74Q-11 75 -9.5 62L-11 66Z',ice,0)
   at(-6.5,34,1,-.28,()=>{
    p('M-4 -4L-1 -2L0 -6L2 -2L5 -5L3 1H-3Z',brass,.69,plum)
    l('M-3 -.4H3',plum,.51)
   })
   at(-3.4,40.8,1,.06,()=>{
    l('M-4 -1Q-3 1 -1.7 -.5M.3 -.5Q1.4 1.3 2.5 -.4',plum,.71)
    o(-3.6,1.4,.95,.5,tomato);o(1.1,2.1,.76,.84,plum)
   })
   const crook='M-.4 43.8Q3 43 2 48L.1 56C-1.3 62 8 64 8 56V51'
   l(crook,plum,4.7);l(crook,brass,3.2);l(crook,bone,.51)
   p('M-2.3 43L.9 43Q2 43 1 44.5L-2.3 44.3Z',plum,.45)
   p('M6 56Q7 50 3 46L12 43Q9 47 10 56Z',brass,.8,plum)
   at(7.6,44.6,1,-.34,()=>{o(0,0,5.3,2.25,brass,.72,plum);o(0,0,4,1.25,plum);l('M-2 .5H1',tomato,.6)})
   l('M9 48V53M3 60Q6 60 7 58',bone,.46)
   row(4,i=>o(3.6-i*.46,49+i*2,1,1,brass,.51,plum))
   p('M-7 49Q-5 56 -1 52Q1 49 2 52Q3 55 -2 56Q-6 57 -8 54',bone,.77,plum)
   l('M0 54L2 53M12 40L10 42M9 39L8 40',plum,.55)
   p('M-16 91L-10 86H-7V90H-4V88L1 86V92H4V84L8 81L11 84V91H16V102H-16Z',tomato,0)
   both(()=>row(3,i=>r(7,88+i*2.63,1.7,1.4,plum)))
   shine(-4,86,.46,bone)
  })
  art('Puff Voyage',jade,()=>{
   fleck(mint);o(0,39,16,21,navy)
   for(const [x,y,s] of [[-5,17,2.6],[-8,9,1.55],[2,12,4],[8,29,1.71],[-7,66,2],[6,77,3.4],[3,85,2.44],[3,94,1.22]])bubble(x,y,s)
   at(0,47,1,-.24,()=>{
    row(19,i=>at(0,0,1,i*2*Math.PI/19,()=>p('M-2 -10L0 -16L2 -10Z',orange,.61)))
    o(0,0,11.4,12.72,Y,.93)
    p('M-10 4Q0 0 10 4Q0 20 -10 4Z',cream,0)
    both(()=>{
     eye(4,-3,1.27,-.41)
     row(3,i=>o(8.6+i%2,3-1.5*i,.62,.71,coral))
    })
    o(0,2.54,2.04,2.62,coral,.68);o(0,2.55,.73,1.31,navy)
    row(4,i=>at(-4+i*2.67,7,1,0,()=>l('M-1 0Q0 2 1 0',orange,.54)))
   })
   both(()=>feather(8,95,1.38,.3,mint))
  })
  art('Meter Monster','#27215f',()=>{
   const acid='#cefa44',rose='#ff3973',steel='#61dcca',dark='#28215e'
   row(17,i=>at(0,50,1,i*.3696,()=>p('M0 0L-2 -63H8Z',irisBlue,0)))
   const quarter=(x,y,s,a)=>at(x,y,s,a,()=>{
    o(0,1,7,7,orange,1);o(0,0,7,7,Y,.76);o(0,0,5.64,5.64,null,.64,W)
    l('M-4 -2Q-3 -4 -1 -3Q1 -2 -4 3H-.5M4 -3H1V0Q5 -2 4 2Q3 4 1 3',W,1.03)
    shine(5,-4,.51,cream)
   })
   quarter(-2,11,.91,-.24);quarter(7,25,.69,.33)
   p('M-3 55H3V105H-3Z',steel,1.16);r(-2,57,1.27,48,cream);r(1,57,1.46,48,jade)
   at(0,48,1,-.1,()=>{
    p('M-9 13L-11 -6C-13 -24 12 -24 11 -6L9 13L5 17H-5Z',steel,1.17)
    p('M-8 9Q1 17 10 5L9 13L5 17H-5Z',jade,.52)
    l('M-9 -7Q-9 -13 -4 -15',cream,.89)
    p('M-9 -6Q-8 -15 0 -15Q8 -15 9 -6Z',cream,1)
    p('M0 -14.5Q7 -14.5 8.6 -6.5H0Z',rose,0)
    row(9,i=>at(0,-6,1,(i-4)*.32,()=>r(-.25,-8.11,.52,1.52,K)))
    p('M-2 -6L5 -11L1 -6Z',K,.34)
    o(0,-6,1.1,1.1,Y,.51)
    both(()=>{
     o(4,-1.5,3.9,4.6,cream,.97)
     o(3,-.74,1.88,2.65,K);o(3.4,-1.91,.68,.66,cream)
     p('M.6 -4L8 -8L9 -6L.6 -3Z',K,.55)
    })
    p('M-9 3Q0 6 9 3Q7 14 0 14Q-7 13 -9 3Z',K,.62)
    p('M-7 4L-5 9L-3 5L0 8L2 5L5 10L7 4Q0 6 -7 4Z',cream,.5)
    p('M-6 11Q0 7 6 11Q1 17 -6 11Z',rose,.57)
   })
   quarter(-3,65,.89,.23);quarter(6,75,.52,-.42);quarter(-4,89,1.05,-.23)
   for(const [x,y,s] of [[7,9,.64],[-8,23,.86],[8,63,.74],[-9,77,.58],[6,89,.84]])shine(x,y,s,acid)
   both(()=>p('M9 29L8 21L12 25L15 19L13 29Z',acid,.77))
  })
  art('Jackal Moon',navy,()=>{
   fleck(cream);o(0,33,17,21,orange);spurs(0,33,49,19,11,Y)
   p('M-16 80V57L-9 50L-14 51L-7 44L-8 30L-2 38L2 35L12 26L13 31L6 40L11 39L5 45L0 50L6 65L16 77Z',navy,.46)
   p('M5 42L0 50L8 68L3 64L2 70L-2 56L-5 61L-4 49Z',irisBlue,0)
   l('M-2 43L1 40M-6 35L-5 41M3 41L9 34',cream,.62)
   row(3,i=>at(-8+8*i,83+i%2*7,1,0,()=>p('M-8 3L0 -12L8 3H5L10 9H-10L-6 3Z',i===1?jade:mint,.71)))
   star(-4,9,.67,Y);shine(5,18,.69)
  })
  art('Pocket Wasp',K,()=>{
   spurs(0,49,46,12,16,orange);o(0,49,14,18,coral)
   for(const y of [9,90])row(3,i=>at(-9+9*i,y,1,0,()=>p('M-5 -3L0 -6L5 -3V3L0 6L-5 3Z',null,.56,Y)))
   both(()=>{
    l('M2 41Q8 29 3 24L1 29',K,1.32)
    p('M2 52C17 12 17 57 4 54Q15 53 10 63Q6 60 2 52Z',A,.87)
    l('M4 53L11 40M5 52L11 50M6 49V45M5 54L10 59',navy,.52)
   })
   p('M0 76L-5 57Q-6 43 0 40Q6 42 5 57Z',Y,.91)
   p('M-5 48H5V53H-5ZM-4 57H4L3 62H-3ZM-2 65H2L0 75Z',K,.51)
   o(0,42,6.6,6.4,K);both(()=>p('M1 44Q2 39 6 39Q6 44 1 44Z',Y,0))
  })
  art('Flamingo Bay','#ffd889',()=>{
   const sunset='#fa7456',water='#187588',rose='#eb3763',blush='#ffa09b'
   o(0,38,18,18,sunset)
   for(let i=0;i<7;i++)r(-14,38+2*i,28,.2+.19*i,'#ffd889')
   for(const x of [-3,3])at(x,14+(x>0?2:-2),.62,.08,()=>p('M-5 -1Q-2 -2 0 0Q2 -2 5 -1Q1 0 0 3Q-1 0 -5 -1',navy,0))
   p('M-14 52Q0 51 14 52V104H-14Z',water,0)
   for(let i=0;i<21;i++)r(-13+(i*5)%24,55+i*2.2,2+i%5,.42,i%2?mint:sunset)
   both(()=>{
    cord('M7 59V78M9 58L3 69L8 73',.76,rose)
    o(7,78,5,1,null,.49,cream)
    p('M15 46Q10 49 5 51C-2 53 3 61 8 61Q14 61 15 54Z',blush,.68)
    const neck='M5 55C-4 49 17 39 8 31Q5 29 3 33'
    cord(neck,2.82,blush)
    o(3.55,33,3.08,3.16,blush,.64)
    o(3.44,32.5,.87,1,K);o(3.74,32.18,.3,.32,bone)
    p('M1 34Q-1 36 1 40L4 36Z',bone,.52);p('M.17 37H3L1 40Z',K,.42)
    p('M6 56Q8 51 14 50Q13 56 6 56Z',rose,.53)
    l('M9 54L13 52M6 59L10 58',cream,.39)
    at(16,3,.89,.11,()=>{
     p('M-16 -8Q-9 0 -13 13Q-10 9 -9 6L-10 15L-5 8L-7 18Q-3 14 -2 11L-3 22Q3 17 2 2Z',navy,0)
     l('M-12 -3Q-3 4 0 15',jade,.6)
    })
    for(let i=0;i<4;i++)feather(8+i*1.9,102-i*3,1.23,-.65+i*.28,i%2?mint:jade)
   })
   petal(-6,93,.5,sunset,Y);petal(6,95,.51,bone,Y)
  })
  art('Lucky Paw',R,()=>{
   const coin=(x,y,s)=>at(x,y,s,0,()=>{
    o(0,0,4,4,Y,.84);o(0,0,3.17,3.17,null,.49,orange)
    r(-1.21,-1.21,2.42,2.42,K)
   })
   fleck(cream);spurs(0,43,41,11,40,Y)
   for(const [x,y,s] of [[-4,14,1],[5,8,.82],[-8,32,.81],[4,85,1.3],[-6,90,.78]])coin(x,y,s)
   o(2,62,9.62,13,bone,.8)
   p('M-8 45L-8 31L-2 36L3 35L10 30L11 44Q14 56 2 55Q-10 56 -8 45Z',bone,.95)
   p('M-7 37L-6 34L-4 37ZM6 36L9 33L9 37Z',pink,0)
   p('M-2 35Q1 45 4 35Z',orange,0)
   at(1,44,1,0,()=>both(()=>{
    l('M2 0Q4 -4 6 0M0 3Q1 6 3 3M6 4L10 5M6 2H10',K,.61)
    o(5,2,1.33,.6,pink)
   }))
   cord('M-5 55Q1 58 8 54',1.74,jade)
   o(2,58,2.22,2.26,Y,.64)
   l('M1 59H3',K,.41)
   cord('M-2 64Q-11 66 -10 46',4.69,bone)
   o(-9,43,3.48,4.06,bone,.84);o(-9,44,1.53,1.22,pink)
   row(3,i=>o(-10.6+i*1.6,41.64,.58,.77,pink))
   coin(4,67,1.51)
   shine(-3,26,.95);shine(9,73,.62)
  })
  art('Neon Gecko','#0b1d2b',()=>{
   const acid='#c6fa45',lagoon='#14d6bd',fuchsia='#fc4684'
   for(const [x,y,s,a] of [[-11,28,1.9,.24],[9,95,2.7,.18],[-8,80,1.94,-.11],[11,40,1.7,.6]]){
    at(x,y,s,a,()=>{
     p('M0 2Q-11 -7 0 -19Q9 -9 0 2Z','#123956',.37,lagoon)
     l('M0 2V-16M0 -7L-5 -10M0 -5L4 -8M0 -12L3 -13',lagoon,.27)
    })
   }
   for(const [x,y,s] of [[6,10,1.12],[-9,26,.42],[9,51,.66],[-7,88,.98]])shine(x,y,s,fuchsia)
   p('M-2 53C-16 71 10 67 8 79C5 89 -7 84 -2 77C-2 82 5 81 4 78C2 73 -20 75 -4 50Z',lagoon,.81)
   l('M-4 57Q-10 68 1 70Q7 72 7 77',acid,.95)
   for(const [x,y,xm,ym] of [[-9,31,-10,40],[9,34,6,43],[-10,58,-8,51],[9,58,10,49]]){
    cord('M-1 '+(ym+2)+'L'+xm+' '+ym+'L'+x+' '+y,2.55,lagoon)
    l('M'+xm+' '+ym+'L'+x+' '+y,acid,1.16)
    row(4,i=>at(x,y,1,i*.64-.95+(y>50?Math.PI:0),()=>{
     l('M0 0V-3.16',fuchsia,.93);o(0,-3.16,.84,.98,fuchsia,.28)
    }))
   }
   at(-1,42,1,.14,()=>{
    o(0,2,4.58,13.87,acid,.8)
    p('M-7 -12Q0 -22 7 -12Q7 -5 0 -4Q-7 -5 -7 -12Z',lagoon,.9)
    both(()=>{
     o(4.36,-11,2.85,3.37,orange,.7);o(4.36,-11,.92,2.54,K)
     o(5,-12,.44,.54,bone);o(1.38,-14,.39,.49,K)
     row(4,i=>o(2.82,-1+i*4,.65,.88,jade))
    })
    row(5,i=>o(.72*Math.cos(i*3),-1+3.55*i,1.27,1.33,i%2?fuchsia:lagoon,.39))
    l('M-4 -7Q0 -5 4 -7',navy,.49)
   })
  })
  art('Grand Slam','#122343',()=>{
   const chalk='#fff2d6',blue='#30569a',scarlet='#e73339'
   row(7,i=>l('M'+(i*4-12)+' -2v105',blue,.34))
   for(const y of [10,90])at(0,y,1,y===10?0:Math.PI,()=>{
    p('M-15 -3H15V1H-15Z',scarlet,.45)
    p('M0 -7L7 0L0 7L-7 0Z',blue,.55,chalk)
    star(0,0,.89,chalk)
   })
   p('M-14 42L-4 34L-9 11L2 30L8 17L7 34L15 30L10 45L15 52L1 48L-16 63L-9 44Z',scarlet,.85)
   p('M-14 45L0 35L-2 26L3 37L15 32L9 44L11 49L0 46L-11 55L-6 45Z',Y,0)
   at(0,49,1,.44,()=>{
    p('M-3 -21Q-3 -24 0 -24Q3 -24 3 -21L1.1 7V21Q3 24 0 24Q-3 24 -1.1 21V7Z',wood,.8)
    p('M2 -21L0 6L-2 -16L-1 5V8H1Z',grain,0)
    l('M-1 -21L-1 -11',chalk,.71)
    row(7,i=>l('M-1 '+(9+i*1.74)+'l2 1',navy,.82))
   })
   // The ball rockets out of a curling trail of three spot colors.
   p('M-10 41C-10 63 16 59 0 87C13 81 13 71 12 65L15 69Q15 50 8 44Z',scarlet,.78)
   p('M-6 44C-5 58 15 61 6 78Q11 74 10 61L13 63Q12 55 7 45Z',orange,0)
   p('M-3 46Q9 57 8 66Q11 63 7 52L11 55L7 43Z',Y,0)
   at(-.45,41,1,.42,()=>{
    o(0,0,10.32,10.32,chalk,.89)
    p('M-9 3Q-1 10 9 -4Q11 3 5 8Q-4 13 -9 3Z','#bfd1dc',0)
    both(()=>{
     l('M6 -8Q0 0 6 8',scarlet,.68)
     row(9,i=>at(3+.046875*(2*i-8)**2,2*i-8,1,-.19*(i-4),()=>l('M-.9 -.4L0 .35L.9 -.4',scarlet,.51)))
    })
   })
   for(const [x,y,s] of [[-9,29,.65],[8,23,.58],[-7,56,.45],[-2,66,.36],[7,84,.53]])star(x,y,s,chalk,.4)
   l('M-6 26L-10 17M-10 32L-13 27M6 26L11 15',chalk,.55)
  })
  art('Black Dahlia',navy,()=>{
   fleck(pink,102)
   for(const [x,y,s,a] of [[0,13,1.23,0],[7,23,.71,.21],[0,88,1.47,.22],[-7,70,.71,.54],[9,65,.57,.9]]){
    at(x,y,s,a,()=>{
     row(12,i=>at(0,0,1,i*.5236,()=>p('M0 0Q-6 -4 0 -8Q5 -5 0 0Z',coral,.42)))
     row(8,i=>at(0,0,1,i*.7854,()=>p('M0 0Q-4 -2 0 -5Q4 -2 0 0Z',pink,.41)))
     o(0,0,2,2,Y,.64)
    })
   }
   o(0,44,13.5,16,pink)
   both(()=>{
    p('M1 36L10 25L8 40L12 51L9 50L11 54L0 65L-1 41Z',K,.83)
    p('M2 46Q5 40 9 43Q6 47 2 46Z',mint,0)
    o(5.4,44.13,.85,1.86,K)
    l('M1 52Q3 55 6 51M4 50L12 48M4 51L13 52M4 52L12 56M5 35L9 29L8 36',cream,.41)
   })
   p('M-2 50H2L0 52Z',pink,0);flash(0,40,.68,Y)
   both(()=>feather(3,85,1.12,.51,jade))
  })
  art('Laundromat','#e46e81',()=>{
   const shell='#fef0d2',blue='#366299',water='#46bfc6',aqua='#bdede5',rose='#ed5362'
   checks('#f39098','#d34458',4.4)
   const suds=(x,y,s)=>at(x,y,s,0,()=>{
    o(0,0,3,3,aqua,.4,navy)
    p('M-2.6 .4Q1 2 2.7 -1Q3 2 0 2.8Q-2 3 -2.6 .4Z',water,0)
    l('M-2 0Q-1.8 -1.8 0 -2',shell,.63)
   })
   for(const [x,y,s] of [[0,9,1.35],[-7,16,1.25],[6,13,.68],[-2,19,.6],[8,23,1],[-10,26,.7],[6,89,1.29],[-2,92,.77],[-6,83,1.33]])suds(x,y,s)
   p('M-13 31Q-13 26 -9 26H9Q13 26 13 31V74H-13Z',shell,.95)
   p('M-13 35V30Q-13 26 -9 26H9Q13 26 13 30V35Z',water,.74)
   p('M-10 29H0V32H-10Z',shell,.57)
   l('M-8 30.5H-2',navy,.59)
   o(6,30.5,3.15,3.12,blue,.71);o(6,30.5,2.36,2.35,rose,.49)
   l('M6 31L7 29',shell,.76)
   for(const [s,col] of [[12.19,water],[10.4,shell],[9.4,blue]])o(0,49,s,s,col,.61)
   p('M-8 45C-2 55 5 41 8 49Q8 57 0 57Q-9 57 -8 45Z',water,.48)
   p('M-7 50C0 58 11 43 6 54Q-3 60 -7 50Z',aqua,0)
   at(-1,48,1,.62,()=>{
    p('M-4 -7H3V.5L6 1Q10 3 7 6Q5 8 -2 6Q-4 5 -4 2Z',rose,.83)
    l('M-3.35 -5H2.4M-3.35 -3H2.4',shell,.94)
    p('M5 1Q10 3 7 6L4 6Q3 2 5 1ZM-4 1Q0 0 -1 6Q-4 6 -4 1Z',Y,.51)
   })
   l('M-8 47Q-7 43 -4 42M7 53L6 54',shell,.64)
   row(3,i=>l('M-9 '+(64+i*3)+'h14',blue,.81))
   for(const [x,y,s] of [[8,61,1.06],[0,56,.87],[-8,57,1.06],[-11,63,.58],[7,69,.64],[10,74,1.1],[-4,77,.81],[1,81,1.1]])suds(x,y,s)
   for(const [x,y,s] of [[-7,8,.61],[10,37,.76],[-9,72,.68],[2,87,.81]])shine(x,y,s,shell)
  })
  art('Poppy Seed',wood,()=>{
   block()
   const stem='#23372c',rose='#e03728',rust='#a02b23'
   l('M-7 103C0 76 -12 69 1 51Q6 40 3 25M-4 86Q1 68 6 63M-4 83Q1 69 -8 52M-4 94Q-12 89 -10 72',stem,.76)
   for(const [x,y,s,a] of [[7,60,.7,.61],[-6,42,.8,-.29],[3,22,.92,.39],[-8,68,.35,-.37]]){
    at(x,y,s,a,()=>{
     row(5,i=>at(0,0,i%2?.89:1,1.26*i,()=>{
      p('M0 0C-5 1 -13 -10 -5 -12Q-2 -15 0 -13Q4 -16 6 -11Q10 -8 0 0Z',i%2?coral:rose,.34,rust)
      row(4,j=>at(0,0,1,j*.19-.45,()=>l('M0 -2Q-2 -6 0 -11',rust,.22)))
     }))
     o(0,0,3.69,3.53,black);o(0,0,1.57,1.63,stem,.4,wood)
     row(16,i=>at(0,0,1,i*.393,()=>o(0,2.96,.29,.55,Y)))
    })
   }
   for(const [x,y,s,a] of [[-2,80,.72,1.08],[-4,95,1.31,.81],[-3,69,.71,-.81],[3,41,.77,.54],[-4,31,.9,-.41]]){
    at(x,y,s,a,()=>{
     p('M0 1Q-6 -4 -3 -8L-2 -6L-2 -14L0 -11L1 -16L3 -10L5 -12Q6 -7 2 -4L4 -5Z',stem,0)
     l('M0 -1L1 -13M1 -5L3 -8M0 -4L-2 -6',wood,.28)
    })
   }
  })
  art('Pool Tiles','#ceeff5',()=>{
   const water='#269fd2',sky='#71d1ef',ocean='#16417e'
   row(25,j=>row(7,i=>r(-14+i*4,j*4,3.78,3.78,[water,sky,water,'#4cb9df'][(i+3*j+Math.floor(j/2))%4])))
   for(const y of [10,56,88])at(0,y,1,0,()=>l('M-16 -4L-8 2L-5 -2L3 2L8 -2L16 2M-8 2L-10 5L-3 9L4 7L7 10M4 7L3 2',bone,.39))
   row(7,i=>r(-14+i*4,0,3.78,15.8,i%2?bone:'#fbc7ac'))
   l('M-14 16H14',ocean,.72)
   row(4,i=>r(-5,20+i*4,10,1.29,bone))
   both(()=>{
    l('M7 13V35',ocean,2.29)
    l('M5 12V34',navy,2.42)
    l('M5 12V34',cream,1.45)
   })
   o(1,49.5,8,8,null,5.5,ocean)
   o(-1,47,8,8,null,5.57,navy)
   o(-1,47,8,8,null,4.94,pink)
   row(8,i=>at(-1,47,1,i*.785,()=>p('M-2 -10.21L-1 -5.66H1L2 -10.21Q0 -10.63 -2 -10.21Z',bone,0)))
   at(4,71,1,.74,()=>{
    o(1,1,5.63,5.55,ocean)
    o(0,0,5.5,5.5,bone,.61)
    row(3,i=>at(0,0,1,i*2.095,()=>p('M0 -1Q2 -3 1 -5.36Q4 -5 5.41 -1.2Q3 -2 0 -1Z',[coral,Y,jade][i],0)))
    o(0,-1,1.22,1.17,bone,.3)
   })
   shine(-6,65,.61,bone);shine(8,39,.44,bone);shine(-2,85,.58,bone)
  })
  art('Snail Mail','#fff2d8',()=>{
   const post='#24538d',red='#eb4b3d',pistachio='#a7d174',gold='#ffbd48'
   both(()=>{
    row(23,i=>at(10,i*4.68,1,0,()=>p('M0 0L5 -4V-1L0 3Z',i%2?post:red,0)))
    l('M9 0V100',post,.47)
   })
   const letter=(x,y,s,a)=>at(x,y,s,a,()=>{
    p('M-9 -6H9V6H-9Z',bone,.82)
    l('M-9 6L-2 0M9 6L2 0M-9 -6L0 1L9 -6',post,.58)
    p('M0 3C-6 -1 -2 -4 0 -1C2 -4 6 -1 0 3Z',red,.38)
   })
   letter(0,12,.79,-.19)
   for(const y of [19,72])at(0,y,1,0,()=>row(3,i=>l('M-9 '+(i*2.1)+'q4 -2 9 0t9 0',post,.53)))
   o(0,50,17,17,'#8bcec6',.72)
   o(0,50,15.4,15.4,null,.41,bone)
   l('M-11 44H-2M-10 41H-6M-8 38H-3',bone,.76)
   p('M-13 59Q-5 57 1 51V42Q3 36 9 41Q14 47 8 57Q14 58 9 61Q1 64 -13 59Z',pistachio,.85)
   p('M-12 59Q-4 59 3 60Q5 58 8 57Q13 57 10 60Q3 64 -12 59Z',gold,.42)
   o(-4.5,51,7.65,7.79,gold,.88)
   l('M1 55C6 47 -7 40 -10 50C-12 58 -1 60 0 53C1 46 -7 46 -7 51Q-7 55 -4 53',red,1.28)
   at(5.5,42,.96,.07,()=>{
    both(()=>{o(2.2,0,2.37,3.33,bone,.59);o(2.86,.27,.98,1.58,K)})
    smile(1.25,4,.41)
   })
   at(4,37,1,.08,()=>{
    p('M-4 1L-6 -4Q2 -9 7 -5L5 1Z',post,.79)
    p('M-4 1L5 0Q13 1 6 3H-4Z',K,.57)
    star(1,-3,.53,gold,.3)
   })
   letter(-4,54,.55,-.3)
   at(0,88,1,.16,()=>{
    o(0,0,6.38,6.38,null,.56,red);o(0,0,5.36,5.36,null,.34,red)
    star(0,0,.9,post)
   })
   for(const [x,y,s] of [[-5,30,.64],[-4,66,.61],[6,68,.57],[6,23,.46]])shine(x,y,s,red)
  })
  art('Track Mile','#123f3c',()=>{
   const grass='#167357',rubber='#df3e28',bone='#fffae8'
   const oval=(w,col,stroke=.42)=>p('M-'+w+' 21a'+w+' '+w+' 0 0 1 '+w*2+' 0V79a'+w+' '+w+' 0 0 1 -'+w*2+' 0Z',col,stroke,bone)
   row(22,i=>at(-9+i%2*18,4+i*4.4,.65+i%3*.2,0,()=>o(0,0,4.5,4.6,i%3?grass:'#409456')))
   oval(12.1,rubber,.64)
   oval(9.46,'#f55236');oval(6.82,rubber);oval(4.18,grass,.54)
   row(10,i=>r(-3.91,23+i*5.52,7.82,2.7,'#258760'))
   for(const y of [18,82])at(0,y,1,y===18?0:Math.PI,()=>{
    both(()=>l('M5.5 7V1L4.9 3M5.5 1L6.1 3M8.1 9V3L7.5 5M8.1 3L8.7 5M10.8 11V5L10.2 7M10.8 5L11.4 7',bone,.39))
    l('M-2 -4L-3 -9M0 -4V-9M2 -4L3 -9',bone,.46)
   })
   // Three lanes, with staggered start marks for the run with Mrs. Bloom.
   const nums=['M-.6 -1L.3 -1.6V1.5M-.55 1.5H.8','M-.7 -.92C-.7 -2 .9 -2 .7 -.53L-.7 1.5H.8','M-.71 -1.5H.8L-.13 -.07C1.51 -.07 .54 2.4 -.78 1.29']
   for(const s of [-1,1])at(0,50,1,s>0?0:Math.PI,()=>{
    row(3,i=>at(5.49+i*2.64,-9+i*2,1,0,()=>{l('M-1.28 -3H1.28M-1.28 11H1.28',bone,.45);l(nums[i],bone,.49)}))
   })
   l('M0 32V62',bone,.34)
   p('M0 42Q-4 40 -3 36Q1 38 0 42M0 44Q0 39 3 39Q4 43 0 44',L,.33)
   for(const y of [30,70])petal(0,y,.37,bone,Y)
   o(0,50,6.13,6.14,'#123f3c',.69,bone)
   petal(0,50,.56,bone,Y)
   for(const y of [9,91])at(0,y,1,y===9?0:Math.PI,()=>{
    p('M-5 -1.3H5V1.3H-5Z',bone,.4)
    row(8,i=>r(-5+i*1.25,-1.28+(i%2)*1.28,1.25,1.28,K))
   })
  })
  art('Jump Rope Gold','#341746',()=>{
   const pink='#ff3963',butter='#fff3cf',sun='#ffce24',violet='#7a43ce'
   rays(0,47,15,violet)
   fleck('#ce96f2')
   for(const x of [-8,8]){shine(x,28,.66,butter);shine(x,69,.73,butter)}
   both(()=>{
    p('M1 13L5 -2H10L3 13Z',pink,.65)
    l('M2 12L7 -1',butter,.46)
   })
   o(0,11,5.74,5.84,sun,.78)
   o(0,11,4.27,4.27,null,.45,'#bd551d')
   star(0,11,.68,butter)
   const loop='M-7 74C-13 61 -14 23 -1 22C13 21 14 58 7 73'
   cord(loop,1.5,sun);l(loop,butter,.29)
   both(()=>at(7.6,75,1,.36,()=>{
    p('M-1 -4H1L2 5Q0 7 -2 5Z',pink,.8)
    row(3,i=>l('M-1.36 '+(i*1.56)+'h2.72',K,.51))
    r(-1.18,-4,2.36,1.5,butter)
   }))
   function kick(x,y,s,a,side){
    at(x,y,s,a,()=>{
     c.scale(side,1)
     p('M-6 -7L2 -7L4 -1Q12 0 11 7H-7Z',butter,.94)
     p('M-7 4Q6 5 11 4V7Q6 8 -7 7Z',pink,.7)
     l('M-6 -5Q-2 -4 2 -5M3 4Q3 0 6 0M-6 5.6L10 5.9',K,.42)
     l('M.6 -3L4 -4M1 -1L5 -2M1.6 1L4 0',K,.91)
     l('M2 -7C-8 -12 4 -14 2 -7C9 -16 10 -7 2 -7L8 -4',K,1.39)
     l('M2 -7C-8 -12 4 -14 2 -7C9 -16 10 -7 2 -7L8 -4',butter,.53)
     o(-2.5,-.73,2.7,2.71,sun,.45)
     l('M-3.25 -2V-1M-1.76 -2V-1M-4 -.44Q-2.5 1.99 -1 -.44',K,.47)
    })
   }
   kick(-1.88,39,.95,-.43,1)
   kick(2.42,56,.98,.33,-1)
   l('M-6 47L-5 50M-3 47L-2 49M3 64L2 67M6 64L5 68',butter,.77)
   o(0,89,6.8,1,K)
   at(0,91,.84,0,()=>both(()=>l('M1 3L5 2M2 6L7 5',sun,.84)))
   shine(6,27,.58,sun);shine(-6,65,.62,sun)
  })
 }
 // Field notes • flowers, wildlife and open country
 {
  const coal='#211b20',milk='#fff5dc',heart='#f44b73',peach='#ff967c',pine='#16433e',moss='#63864a',
   mint='#99d3a0',pool='#13a39f',wine='#9d213e',lake='#133452',brass='#e1a349',tan='#dfab78'
  const rotate=(n,draw)=>row(n,i=>at(0,0,1,i*2*Math.PI/n,()=>draw(i)))
  function blade(x,y,s,a,col=pine,ink=milk){
   at(x,y,s,a,()=>{
    p('M0 0C-7 -5 -5 -13 1 -19Q7 -6 0 0Z',col,.34,ink)
    l('M0 1Q-1 -9 1 -17M-.3 -4L-3 -8M-.3 -8L-2 -12M-.4 -6L3 -11',ink,.29)
   })
  }
  function palm(x,y,s,a,col){
   at(x,y,s,a,()=>{
    p('M-1 2Q1 -11 0 -23Q3 -14 1 2Z',col,0)
    both(()=>row(3,i=>at(.5,-22,1,-.67+i*.74,()=>{
     p('M0 0Q8 -8 12 2L9 -.4V1L7 -1L7 0L5 -2L5 -.5L3 -2Z',col,0)
    })))
   })
  }
  function rosettes(col,mid){
   row(17,j=>row(5,i=>at(-15+i*7+(j%2)*3+Math.sin(i+j),2+j*6+Math.cos(i*3+j),.81+(j*3+i)%4*.11,j+i*1.7,()=>{
    p('M-2 0Q-2 -3 1 -2Q4 -1 2 1Q0 3 -2 0Z',mid,0)
    p('M-2 -1Q-1 -4 2 -2Q-2 -1 -1 1Q-3 1 -2 -1M0 2Q2 1 2 -1Q4 -1 3 1Q2 3 0 2',col,.26,col)
    o(-2.5,2,.43,.58,col)
   })))
  }
  function bloom(x,y,s,a,col,center,ink){
   at(x,y,s,a,()=>{
    rotate(5,()=>{
     p('M0 0C-2 -1 -5 -5 -3 -8C-1 -11 4 -9 4 -5Q4 -2 0 0Z',col,.44,ink)
     p('M0 0Q-3 -3 -2 -6Q-1 -3 2 -4Z',center,0)
    })
    o(0,0,1.6,1.6,center)
    rotate(9,()=>o(0,1.17,.24,.33,ink))
   })
  }
  function whiskers(col){
   row(6,i=>at(0,0,.75+i%3*.13,(i-2.5)*.35,()=>{
    l('M0 0Q0 -4 1 -6',col,.31)
    at(1,-6,.95,.47,()=>o(0,0,.39,.83,col))
   }))
  }
  art('Leopard Lilies','#e5be95',()=>{
   rosettes('#39221c','#a06846')
   ;[[-8,10,1.02,.33],[9,24,.85,.9],[-5,40,1.21,-.42],[6,57,1.14,.26],[-8,75,1.06,-1.09],[5,92,.96,.44]].forEach(([x,y,s,a])=>at(x,y,s,a,()=>{
    rotate(6,i=>at(0,0,i%2?.9:1,.04*i,()=>{
     p('M0 1C-4 -3 -5 -10 -1 -11Q1 -12 1 -14C5 -11 4 -3 0 1Z',i%2?'#f58a9a':'#ffadad',.35,wine)
     p('M0 0Q-3 -5 -1 -10Q-1 -6 2 -7Q2 -4 0 0Z','#db3768',0)
     l('M0 0Q1 -5 .1 -10',milk,.41)
     row(5,j=>o(j%2?.99:-1.1,-3-j*.63,.18,.28,wine))
    }))
    o(0,0,1.45,1.45,Y);whiskers(coal)
   }))
  })
  art('Zebra Poppies',milk,()=>{
   row(19,i=>at(0,i*5.4,1,0,()=>{
    if(i%2)c.scale(-1,1)
    p(i%3?'M-16 -4Q-8 -3 -4 0Q3 3 16 -3L16 2Q5 1 1 3C-5 4 -8 -2 -16 1Z':'M-16 -4Q0 3 16 -4L16 0Q9 2 6 0Q1 1 -6 3L-3 1L-16 2Z',coal,0)
   }))
   l('M9 95C-2 67 8 43 -7 23',pine,1.6)
   blade(4,70,.88,-.8,moss);blade(1,41,.72,.89)
   ;[[-6,27,.69],[1,49,1.08],[7,79,.55]].forEach(([x,y,s])=>at(x,y,s,.28,()=>{
    bloom(0,0,1,0,'#fb4529','#b31926',coal)
    o(0,0,3.16,3.16,coal)
    rotate(13,()=>o(0,2.42,.24,.51,Y))
    o(0,0,1.19,1.19,moss)
   }))
  })
  art('Peach Crate','#f7dc9e',()=>{
   const red='#ce3e27',green='#195048',skin='#fc8051'
   r(-15,10,30,80,green)
   for(const y of [6,91])row(3,i=>r(-14,y+i*1.16,28,.57,red))
   o(0,50,16,32,'#ffcb58',.69,milk)
   at(0,50,1,0,()=>rotate(30,()=>p('M0 0L-1 24L2 23Z','#f89f42',0)))
   both(()=>l('M11 17V84',milk,.66))
   for(const [x,y,s,a] of [[5,36,.91,.45],[-6,52,1.09,-.52],[5,65,.86,.83]])at(x,y,s,a,()=>{
    blade(0,-6,.8,-1.32,green,milk);blade(0,-6,.65,1.07,green,milk)
    p('M0 -7C6 -11 12 -5 8 3Q6 7 0 10C-13 5 -12 -11 0 -7Z',skin,.67,green)
    p('M0 10Q11 4 8 -3Q7 3 1 5Q4 0 0 -6Q3 2 0 10Z',red,0)
    l('M-6 -2Q-5 -5 -3 -5M-6 0L-6 .6',milk,.81)
    l('M0 -6L-1 -11',green,1.18)
    row(8,i=>o(-6+i*.71,3+Math.sin(i*7)*1.22,.22,.26,red))
   })
   for(const [x,y] of [[-8,31],[7,49],[-6,68]])bloom(x,y,.48,.12,milk,Y,green)
   for(const y of [18,82])star(0,y,1.02,milk)
  })
  art('Snowcat','#bad7e0',()=>{
   rosettes('#536481',milk)
   at(0,49,1,0,()=>{
    both(()=>{
     p('M2 -10Q5 -18 11 -14Q14 -11 9 -5Z',milk,.62,lake)
     o(8,-10.5,2.24,3,lake)
    })
    p('M0 -12Q12 -11 12 0L14 4L11 3L12 7L9 6Q7 13 0 14Q-7 13 -9 6L-12 7L-11 3L-14 4L-12 0Q-12 -11 0 -12Z',milk,.76,lake)
    both(()=>{
     p('M1 -1Q6 -6 10 -4Q7 3 3 0Z',A,.81,lake)
     o(5,-1.37,.92,1.93,lake)
     p('M2 1L4 5Q7 11 0 9V7Z','#aac7d6',0)
     l('M0 6Q2 10 5 8 M4 6L13 4 M5 7L12 8M2 -6L4 -8M7 -7L8 -6 M8 2L10 1',lake,.54)
     o(2,-9,.6,.83,lake);o(9,4,.55,.64,lake)
    })
    p('M-2 4Q0 3 2 4L0 6Z','#d77e89',.63,lake)
   })
  })
  art('Savanna','#f9c656',()=>{
   const dark='#372331',rust='#a83f30',gold='#f49b37'
   r(-15,28,30,65,'#ef7843')
   o(-1,41,15,15,'#ffe692')
   row(6,i=>r(-10+i*2,23+i*2.4,16-i,1.1,milk))
   gull(-6,9,.88,dark);gull(1,13,1.26,dark);gull(6,7,.73,dark)
   p('M-16 67Q-9 63 2 66Q9 67 16 62V102H-16Z',rust,0)
   p('M-16 76Q-2 80 16 70V103H-16Z',dark,0)
   // The spotted neck sweeps into a close portrait.
   p('M-13 101Q-10 56 -2 43L4 45Q-1 68 6 103Z',gold,.83,dark)
   p('M-14 98Q-11 65 -5 44L-2 40Q-10 78 -10 101Z',dark,0)
   row(7,i=>at(-4.6+Math.sin(i*4)*2,55+i*6.86,1+i*.07,i*.68,()=>{
    p('M-2 -2L1 -2L2.4 -.5L1 2.6L-2 1Z',rust,.23,dark)
   }))
   at(.5,43,.91,.22,()=>{
    both(()=>{
     p('M2 -3Q4 -9 13 -10Q12 -2 4 -1Z',gold,.78,dark)
     p('M5 -4Q7 -7 11 -8Q9 -4 5 -4Z',rust,0)
     l('M2 -4L3 -11',dark,1.52);o(3,-11,1.26,1.53,dark)
    })
    p('M-5 -4Q0 -9 5 -4L4 8H-4Z',gold,.7,dark)
    both(()=>{
     o(3.27,-.34,1.88,2.42,milk,.56,dark);o(3,-.3,1.06,1.69,dark)
     l('M4 -2L5 -3M5 -1L6 -2',dark,.47)
    })
    p('M-2 -5L1 -5L2 -3L-.8 -2Z',rust,0)
    o(0,6.48,5.68,4.03,'#ffcc86',.67,dark)
    both(()=>o(2.86,5.3,.67,.9,dark));l('M-2 7Q0 9 2 7',dark,.55)
   })
   p('M16 75L9 75L10 63L7 59L11 61L14 57L13 62Z',dark,0)
   o(10,58,8,2.11,dark);o(8,56.72,3.89,1.6,dark)
  })
  art('Plumeria',pine,()=>{
   row(12,i=>blade(i%2?9:-8,8+i*9,1.42,i%2?-.8:.8,'#112f2b','#628375'))
   ;[[-6,11,.67],[6,24,.84],[-5,39,1.09],[5,54,1.12],[-7,69,.78],[4,86,.99]].forEach(([x,y,s])=>at(x,y,s,.39*y,()=>{
    rotate(5,()=>{
     p('M0 1C-9 -3 -6 -10 -2 -10Q4 -10 2 -5Q0 -3 0 1Z',milk,.4,pine)
     p('M0 0Q-5 -3 -3 -7Q-3 -4 1 -4Z',Y,0)
     l('M0 -.3Q-2 -2 -2 -4',brass,.44)
    })
    o(0,0,1.44,1.44,'#ff9829')
   }))
  })
  art('Sorbet Swell','#ff88ab',()=>{
   const plum='#3a234f',blue='#167ab6',foam='#fff5d7',surf='#47d5cf'
   rays(6,23,17,'#ffbc8f')
   o(6,23,9,9,'#fff78d',.65,plum)
   gull(-6,10,.82,plum);gull(-2,15,.59,plum)
   p('M-16 29C6 19 15 39 10 49C6 38 -4 42 -4 51Q-4 66 16 56V105H-16Z',blue,.69,plum)
   p('M-16 31Q7 25 8 43Q-7 35 -9 64Q-11 52 -5 42Q-10 43 -17 52Z',surf,.59,plum)
   p('M-15 31C-13 26 -7 28 -5 25Q-2 24 1 27Q6 25 7 30Q13 30 12 37Q16 42 9 50Q9 43 4 46Q6 41 0 42C2 37 -3 35 -8 39Q-6 33 -16 35Z',foam,.69,plum)
   l('M-15 55Q-11 47 -8 46M-9 36Q-1 30 4 36M3 30Q8 31 9 38',plum,.48)
   row(15,i=>o(3+8*Math.sin(i*2),48+i*.78,.35+i%4*.18,.37+i%4*.17,foam))
   for(const [i,col] of [surf,foam,'#ff91b9',plum].entries())at(0,65+i*7,1,0,()=>{
    if(i%2)c.scale(-1,1)
    p('M-16 -3Q-7 -10 2 -4T17 -9V22H-16Z',col,.69,plum)
    l('M-13 0Q-7 -4 1 .2T16 -1',i===1?plum:foam,.53)
   })
   shine(0,94,.73,foam)
  })
  art('Longboard Cove','#fbba83',()=>{
   const plum='#38203a'
   o(-2,43,11,11,'#fa5d47')
   row(4,i=>r(-14,45+i*1.66,24,.43+i*.2,'#fbba83'))
   r(-14,51,28,50,'#c7647a')
   row(14,i=>r(-9+i%3*2,52+i*1.51,12-i%5,.64,'#ffdc8b'))
   palm(11,58,1.77,-.25,plum);palm(-11,63,1.35,.21,plum)
   p('M-16 58Q-6 67 3 64L16 62V103H-16Z',plum,0)
   at(-1,53,1,0,()=>{
    o(1,-5,1.26,1.5,plum)
    p('M-1 -3Q0 -5 2 -4L3 1L2 4L4 10H3L0 5L-2 11H-3L-2 1Z',plum,0)
    at(-2,2,1,-.36,()=>{o(0,0,1.66,9,plum,.38,peach);l('M0 -7V7',peach,.29)})
    l('M1 -3L3 0L1 2',plum,.76)
   })
   ;[[-9,14,.77],[8,6,.71],[-6,73,.98],[7,87,1.08],[-8,97,.82]].forEach(([x,y,s])=>{
    blade(x,y,1,.82,pine,brass)
    bloom(x,y,s,.58,heart,'#b02b4b',plum)
    at(x,y,s,.68,()=>{l('M0 0Q-2 -4 1 -7',Y,.49);o(1,-7,.76,.76,Y)})
   })
  })
  function butterfly(x,y,s,a,col,spots){
   at(x,y,s,a,()=>{
    both(()=>{
     p('M0 0C2 -6 12 -10 9 -3L8 0L6 1Q10 5 5 7Q2 8 0 4Z',col,.73,coal)
     p('M3 -4C10 -10 11 -6 8 0L5 1Q8 5 6 6Q5 3 3 1Q7 -1 7 -4Z',coal,0)
     l('M0 1L7 -4M0 1L6 -1M0 1L5 5M0 -2L2 -5',coal,.33)
     o(3.4,4.3,1,1.27,spots,.3,coal)
     o(8,-4.8,.61,.65,milk);o(7.6,-2.4,.43,.44,milk)
    })
    o(0,1,.8,4,coal)
   })
  }
  art('Fern Fairy','#102f32',()=>{
   const cream='#fff1b1',fern='#51ac7c',dark='#102428',petal='#f57e82'
   o(0,45,12.19,17.33,'#266254',.42,brass)
   o(0,43,9.4,9.4,cream)
   for(const y of [1,68])both(()=>at(13,y+32,1,-.21,()=>{
    l('M0 2Q-1 -15 -7 -31',mint,.57)
    row(7,i=>at(-.35*i-.08*i*i,-i*4.18,1-i*.057,-.22,()=>{
     p('M0 0Q-5 0 -9 -5Q-2 -5 0 0ZM0 0Q4 -2 6 -8Q1 -8 0 0Z',i%2?fern:mint,.43,pine)
    }))
   }))
   at(0,46,1,-.14,()=>{
    both(()=>{
     p('M0 2C1 -9 6 -15 13 -15Q15 -8 7 0Q15 4 8 11Q1 10 0 2Z',fern,.66,dark)
     l('M1 1L12 -13M4 -3L6 -10M5 -4L11 -6M2 1L8 8M5 4L9 4',cream,.47)
     o(9,-10,1.06,1.13,milk);o(7,6,.89,.98,cream)
    })
    l('M-1 5L-4 13L1 16L1 17M2 6L4 15L1 23L2.4 24M-2 1L-6 4L-10 2M2 1L7 -2L10 -6',dark,2.19)
    l('M-1 5L-4 13L1 16L1 17M2 6L4 15L1 23L2.4 24M-2 1L-6 4L-10 2M2 1L7 -2L10 -6',peach,1.19)
    p('M-2 -1L3 -1L2 3L6 8L2 7L0 10L-2 7L-6 9L-1 3Z',petal,.65,dark)
    l('M-2 3L2 3',cream,.7)
    o(0,-5,4.35,4.88,dark);o(-2,-9,2.34,2.5,dark)
    p('M-3 -6Q1 -5 2 -8L3 -5L5 -6Q4 -4 3 -4Q3 1 -2 -2Z',peach,.4,dark)
    both(()=>o(1.13,-4,.37,.56,dark))
    bloom(2,-9,.29,0,heart,Y,dark)
    shine(10,-7,.79,cream)
   })
   butterfly(0,12,.6,-.28,heart,cream);butterfly(0,87,.68,.23,Y,cream)
   for(const [x,y] of [[-8,24],[7,30],[-7,62],[8,73],[2,96]])shine(x,y,.54,cream)
  })
  art('Lotus Tile','#182f54',()=>{
   const cobalt='#255f98',porcelain='#fff4da'
   row(5,i=>at(0,2+i*24,1,0,()=>{
    p('M-13 0L0 -12L13 0L0 12Z',cobalt,.51,porcelain)
    both(()=>{
     p('M0 6Q-1 -5 9 -5Q10 1 0 6Z',porcelain,.62,lake)
     p('M0 6Q3 -1 11 1Q9 6 0 6Z',porcelain,.53,lake)
     l('M1 4L7 -3M2 5L8 2',cobalt,.38)
     l('M4 11Q6 6 11 6Q14 9 10 10Q8 10 9 8',porcelain,.47)
     o(7,-8,.9,.9,brass)
    })
    p('M0 5Q-6 -1 0 -9Q6 -1 0 5Z',i===2?peach:porcelain,.6,lake)
    l('M0 3V-6',lake,.46)
    o(0,6,1.67,1.67,brass,.51,lake)
   }))
  })
  art('Extra Time','#062c37',()=>{
   const lime='#cdff2c',field='#00956c',white='#fcfce4',ink='#082434'
   row(16,i=>at(-13,5.5*i,1,.36,()=>r(-2,0,39,2.67,'#0b4445')))
   row(9,i=>at((i*15.37)%22-11,5+i*6.2,1,.21,()=>r(0,-7,.4,7,i%3?field:white)))
   p('M-8 52L-14 16L-7 30L-11 1L-1 19L2 -4L5 26L13 8L9 34L15 27L9 53Z',field,0)
   p('M-10 51L-11 28L-6 37L-7 11L0 31L3 15L4 39L12 24L8 51Z',lime,0)
   p('M-6 50L-7 32L-2 42L0 29L2 41L8 34L6 52Z',white,0)
   // Bowed net and a ball driving into the pocket.
   p('M-16 59Q0 70 16 59V102H-16Z','#176860',0)
   row(13,i=>at(0,59+i*3.51,1,0,()=>l('M-16 0Q-2 14 16 0',i%4?white:lime,.48)))
   row(11,i=>at(i*3.22-16,0,1,0,()=>l('M0 60Q-3 74 0 103',white,.51)))
   l('M-16 55Q-2 69 16 55',ink,2.96)
   l('M-16 55Q-2 69 16 55',white,1.54)
   at(0,53,1,.29,()=>{
    o(.2,.9,11.76,11.6,ink)
    o(0,0,11.19,11.19,white,.88,ink)
    // A continuous seam from each corner of the center panel to the perimeter.
    p('M0 -4.48L4.26 -1.38L2.64 3.63L-2.64 3.63L-4.26 -1.38Z',ink,0)
    rotate(5,()=>{
     l('M0 -4.4V-7.37M3.48 -9.26L7.73 -6.16',ink,.67)
     p('M0 -7.3L3.48 -9.26L3.21 -10.66Q0 -11.72 -3.21 -10.66L-3.48 -9.26Z',ink,0)
    })
    l('M-8.44 3Q-6 8.35 -.52 9',field,.51)
   })
   for(const [x,y,s] of [[-7,10,.53],[7,32,.5],[-7,65,.66],[7,69,.61]])shine(x,y,s,white)
   for(const x of [-6,0,6])star(x,x?89:92,.51,lime)
  })
  art('Dragonfly Pond','#398d85',()=>{
   row(8,i=>o(3,63,6+i*3,2+i*1.82,null,.33,'#acddbd'))
   row(7,i=>at(i%2?10:-10,[4,16,26,68,81,87,99][i],.97,i+.4,()=>{
    p('M0 0L-5 -5C-14 3 2 12 8 3Q14 -4 3 -6Z','#729d42',.51,pine)
    l('M0 0L6 1M0 0L-6 3M0 0L2 5',pine,.34)
   }))
   at(0,46,1,.26,()=>{
    both(()=>row(2,j=>at(0,j*1.7,1,j?.79:-.5,()=>{
     p('M0 0C15 -7 17 3 8 2Q4 2 0 0Z',milk,.47,lake)
     l('M0 0L11 -1M5 -.4L7 1M7 -.8L9 -2',lake,.31)
    })))
    o(0,-1,1.66,4,lake);both(()=>o(1,-5,1.08,1.31,Y,.4,lake))
    row(10,i=>o(0,3+i*1.46,1.22-i*.08,.88,O,.4,lake))
   })
   bloom(-4,84,.8,0,'#f5aeac',Y,wine);bloom(7,14,.64,.41,'#f5aeac',Y,wine)
  })
  art('Mantis',mint,()=>{
   const lime='#acd846'
   row(7,i=>blade(i%2?7:-13,13+i*14,1.44,i%2?.7:1.05,i%2?moss:pine))
   o(0,49,11.4,22,pine,.53,milk)
   both(()=>{
    l('M2 30L6 14M1 51L10 62L12 73M2 57L7 64L3 79',coal,1.22)
    l('M2 30L6 14M1 51L10 62L12 73M2 57L7 64L3 79',lime,.55)
    p('M1 51L7 45L10 32L6 34L7 35L4 38L6 39L4 41L3 37L1 40L3 46Z',lime,.54,coal)
    l('M6 53L7 48L10 46',lime,.67)
   })
   p('M0 32Q-8 61 2 74Q6 50 0 32Z',moss,.74,coal)
   l('M0 40L2 70M0 57L-2 54M1 51L3 49M1 62L-2 60',lime,.51)
   p('M-6 30Q0 27 6 30Q4 36 0 37Q-4 35 -6 30Z',lime,.57,coal)
   both(()=>{o(4,31,2.58,3.08,Y,.59,coal);o(3.7,31.4,.99,1.43,coal)})
   l('M-1 35H1',coal,.41)
  })
  function grain(col){
   row(12,i=>at(i*2.47-13,0,.96,i%2?.009:-.011,()=>{
    l(i%3?'M0 0Q2 18 .5 26T0 68L.5 107':'M0 0Q-2 30 -.3 50T0 110',col,.16)
   }))
  }
  art('Maidenhair','#e5ae78',()=>{
   grain('#cb975a')
   const ink='#382326'
   l('M-1 101Q0 56 0 0',ink,.68)
   row(12,i=>at(-.4,91-i*7.1,.89,i%2?-.89:.96,()=>{
    l('M0 0Q-2 -7 0 -16',ink,.54)
    both(()=>row(6,j=>at(-.92+j*.13,-2-j*2.27,.92-j*.087,.97-j*.08,()=>{
     p('M0 0Q-1 -4 1 -6Q3 -5 2 -3Q2 -1 0 0Z',ink,0)
     l('M0 0L1 -4',tan,.29)
    })))
   }))
   row(4,i=>shine(i%2?6:-6,12+i*25,.59,milk))
  })
  art('Indigo Iris','#e5e0cd',()=>{
   const cobalt='#284781'
   l('M-7 104Q10 65 -2 43M5 103Q-11 63 5 23',pine,.78)
   p('M0 99Q-10 88 -11 47Q-7 51 0 99M1 98Q3 65 13 52Q6 83 1 98M-1 71Q-4 41 -10 30Q-2 33 -1 71Z','#648266',.54,pine)
   ;[[4,23,.76,.3],[-2,49,1.06,-.26]].forEach(([x,y,s,a])=>at(x,y,s,a,()=>{
    p('M0 0Q-4 -4 -4 -11C-6 -18 5 -17 4 -10Q3 -3 0 0Z',cobalt,.45,milk)
    both(()=>{
     p('M0 1C-4 -4 -1 -10 6 -10Q12 -10 8 -6Q4 -1 0 1Z','#7483bd',.53,milk)
     p('M0 0Q11 -5 11 3C12 11 5 9 5 6Q5 3 0 0Z',cobalt,.46,milk)
     l('M0 -1L6 -7M3 2L7 3M1 0L7 1',milk,.34)
    })
    p('M0 -3Q-5 4 -2 8L0 6L2 8Q6 3 0 -3Z',Y,.51,cobalt)
   }))
   o(-6,13,2.52,2.52,'#ca5e41')
  })
  art('Venus Trap','#feb2d6',()=>{
   const acid='#cef237',dark='#221c37',green='#32a971',hot='#ed3956'
   rays(-3,42,19,'#ff7e96')
   p('M-15 70Q-7 57 6 73Q12 60 15 62V104H-15Z',dark,0)
   l('M-6 49C-10 60 8 57 4 69L0 79',dark,4.13)
   l('M-6 49C-10 60 8 57 4 69L0 79',green,2.28)
   for(const [x,y,a] of [[4,73,-1.02],[0,59,.96],[-6,54,-.39],[0,78,.54]])at(x,y,1,a,()=>{
    p('M0 0Q-5 -3 -4 -8L-2 -7L-2 -11L0 -10L2 -16L4 -8L3 -9Q6 -3 0 0Z',acid,.68,dark)
    l('M0 0L2 -12M.5 -4L-2 -6M1 -6L3 -7',green,.81)
   })
   at(-1,42,1.12,-.33,()=>{
    p('M-9 1Q-13 -13 2 -12Q10 -11 11 -3Q6 -4 1 -2Q7 2 10 3Q7 13 -3 11Q-10 10 -9 1Z',green,.85,dark)
    p('M-8 3Q-6 -6 10 -4Q4 -2 -2 0Q3 4 10 3Q1 13 -5 10Q-9 8 -8 3Z',hot,.77,dark)
    p('M-6 2L-4 -1L-3 2L-1 -3L1 0L4 -3L5 -1L8 -4L7 -6L4 -9L4 -7L0 -11L0 -8L-5 -11L-4 -8L-9 -9L-8 -6L-11 -4L-9 3Z',acid,.72,dark)
    p('M-7 6L-5 3L-3 6L0 2L1 5L5 1L5 4L9 2L9 7Q0 16 -8 9Z',acid,.8,dark)
    l('M-4 8Q2 11 7 6',green,1.04)
    o(-5,-5,1.06,1.16,dark);o(-1,-6,.67,.71,dark);o(3,-5,.59,.64,dark)
   })
   at(4,22,1,.44,()=>{
    both(()=>o(1.76,-1.21,1.74,2.36,milk,.53,dark))
    o(0,1,1.24,2.37,dark)
    l('M-2 2L2 1',Y,.59)
   })
   l('M-12 9Q3 3 0 12Q-4 15 -4 11Q-3 8 0 17L2 19',dark,.52)
   for(const [x,y,s] of [[-6,22,.7],[9,13,.38],[-7,89,.46],[3,93,.68]])shine(x,y,s,milk)
   bloom(2,83,.66,.6,hot,Y,dark)
  })
  art('Ginkgo','#23211f',()=>{
   grain('#654738')
   l('M0 102V0',brass,.59)
   row(7,i=>at((i%2?1:-1)*(.79+i%3*.19)*4.5,16+i*12,.79+i%3*.19,i%2?.68:-.66,()=>{
    p('M0 1L-10 -7Q-9 -11 -5 -10Q-3 -13 -1 -11L0 -6L1 -12Q4 -13 6 -10Q11 -10 10 -7Z',i%3?brass:'#e5a26d',.42,milk)
    row(11,j=>at(0,0,1,(j-5)*.16,()=>l('M0 0V-10',coal,.22)))
    l('M0 0L0 8',brass,.54)
   }))
  })
  function sequoia(x,y,s,col){
   at(x,y,s,0,()=>{
    p('M0 -27L-2 -20L-1 -21L-4 -15L-2 -16L-5 -11L-2 -12L-6 -5L-1 -6L-1 0H1V-6L6 -5L3 -12L5 -11L2 -16L4 -15L1 -21L2 -20Z',col,0)
   })
  }
  art('Sequoia','#ffcb83',()=>{
   o(-2,34,8,8,'#ef7844')
   row(3,i=>at(0,56+i*6,1,0,()=>{
    if(i%2)c.scale(-1,1)
    p('M-17 -15L-6 -8L-3 -9L4 -4L17 -11V50H-17Z',['#cd7055','#8e4d46',pine][i],0)
   }))
   row(9,i=>sequoia(i*3.5-14,68+Math.sin(i)*4,.54+i%3*.12,'#38604c'))
   p('M0 61C15 69 -8 71 2 76Q17 84 -8 104H-22Q12 87 -5 80Q-12 72 2 69Z',mint,0)
   both(()=>{
    sequoia(10,72,1.12,pine)
    sequoia(14,79,2.15,coal)
    l('M12 68V45M12 54L10 50M12 60L8 57M12 66L6 64',moss,.44)
   })
   row(3,i=>at((i-1)*5,14-i*3,.81,.05,()=>l('M-3 -.7Q-1 -1 0 .8Q1 -1 3 -.7',pine,.62)))
  })
  art('Lake House','#f9c796',()=>{
   const dark='#142f38',green='#2b625f',red='#cf493c',glow='#ffeaaf'
   o(-2,16,8,8,glow)
   gull(-5,8,.59,dark);gull(6,11,.91,dark)
   p('M-15 43V24L-7 28L1 17L7 24L11 21L16 28V42Z','#94667c',0)
   p('M1 17L6 23L3 22L4 25L0 22L-3 25Z',milk,0)
   p('M-15 24Q-2 43 16 27V52H-15Z',green,0)
   row(13,i=>sequoia(i*2.45-14,47,.6+.12*Math.sin(i*4),pine))
   r(-15,50,30,51,'#58b4ad')
   p('M-15 41Q3 55 16 43L16 52Q-3 57 -16 51Z',dark,0)
   for(const [x,y,s] of [[-11,50,.97],[-8,51,.72],[8,50,1.12],[12,53,.92]])sequoia(x,y,s,dark)
   l('M2 38Q7 36 3 32Q0 30 5 29',milk,.96)
   r(2,37,2,10,dark)
   p('M-7 50L-1 35L6 50Z',red,.69,dark)
   l('M-9 50L-1 34L7 50',glow,1.28)
   p('M-4 50V46L-1 40L2 46V50Z',glow,.49,dark)
   l('M-1 40V50M-4 46H2',dark,.48)
   for(const [x,y,len] of [[-11,56,8],[4,58,12],[-9,66,13],[2,78,7],[-7,83,9]])r(x,y,len,.47,milk)
   row(8,i=>r(-4.63+i*.36+Math.sin(i*4),54+i*1.31,7.55-i*.75,.93,i%2?glow:red))
   at(2,71,1,-.18,()=>{
    o(0,3,9,.8,green)
    p('M-10 -2Q0 1 10 -2L7 2Q0 4 -7 2Z',red,.62,dark)
    l('M-7 -.5Q0 .7 7 -.5',glow,.54)
    l('M-2 -4L2 3',dark,.68)
    p('M1 3L2 2L5 4L3 6Z',glow,.47,dark)
   })
   p('M-15 69Q0 99 16 74V101H-15Z',dark,0)
   row(7,i=>blade(i*4-12,105,.98+i%3*.24,(i-3)*.21,green,'#8ac7ac'))
  })
  art('Jo Takes Flight','#203b7b',()=>{
   const night='#162038',cream='#fff6de',gold='#ffc52f',red='#fa542a'
   // The ball leads the foreshortened figure straight out of the poster.
   rays(2,33,14,'#355abe')
   p('M-15 96L-4 30L8 28L3 94Z',red,0)
   l('M-11 89L-6 61M5 83L9 43M12 69L13 52',cream,.45)
   for(const [x,y,s] of [[-8,28,.69],[10,7,.41],[10,42,.57],[-9,64,.46],[5,72,.47]])shine(x,y,s,gold)
   p('M-14 4H13V16H-14Z',cream,.95,night)
   l('M-6 13V7H6V13',red,.8)
   row(6,i=>at(-10+3.4*i,14,1,0,()=>l('M0 0L3 7L0 10M3 0L0 7L3 10',cream,.46)))
   o(0,13,10.6,2.1,null,1.85,night);o(0,13,10.6,2.1,null,.99,red)
   row(8,i=>{
    const x=-14+i*3.8,h=81+i*7%11
    r(x,h,4,30,night);r(x+.75,h-1,1,2,night)
    row(5,j=>{if((j+i)%3)r(x+.64,h+1.1+j*2,.94,.8,j%2?gold:cream)})
   })
   at(-1,91,.81,-.17,()=>star(0,0,1.09,gold))
   // Tucked trailing leg and big leading shoe.
   function limb(d,w=2){l(d,night,w+1.75);l(d,cream,w)}
   limb('M-5 68L-10 73L-8 79M.7 67L6 69L8 77')
   function shoe(x,y,s,a){at(x,y,s,a,()=>{
    p('M-4 -5H2L3 -.7Q8 0 8 4L7 5H-5Z',cream,1,night)
    l('M-5 3H7M1 -2L3 -3M2 0L4 -1',night,.57);o(-1.4,-.4,1.2,1.2,gold,.4,night)
   })}
   shoe(-8,78,.65,.72);shoe(6,76,1,-.38)
   limb('M-7 56L-10 45L-6 37M2 56L9 60L11 54')
   o(11,54,1.67,1.9,cream,.8,night)
   p('M-8 63L2 64L5 69L-1 71L-3 68L-5 71L-10 68Z',night,.57,night)
   p('M-8 54L.5 52L4 65Q-2 67 -9 65Z',gold,.93,night)
   l('M-7 64Q-3 65 3 64M.5 56L2 62',cream,.52)
   l('M-6 60C-6 57 -2 58 -4 60.5L-6 62.6H-3M-1.7 59.4L-.3 58.2V62.6M-1.7 62.6H1',night,.95)
   at(-1,49,1,-.17,()=>{
    p('M-7 -3Q-10 -6 -6 -7Q-5 -11 -2 -9Q1 -12 3 -9Q7 -10 7 -7Q11 -6 8 -2V1H-7Z',night,1,night)
    p('M-7 -2Q-10 -1 -9 1Q-8 2 -7 2C-5 9 5 9 7 2Q11 1 8 -2L5 -4L1 -3L-3 -4Z',cream,1,night)
    p('M-8 -5Q0 -6 8 -5V-2Q0 -3 -8 -2Z',cream,.7,night)
    r(3,-5,2.6,2.6,gold);l('M3.4 -4L4 -3.4L5 -4.6',night,.43)
    both(()=>{o(2,.25,.71,1.09,night);o(4,2,.24,.24,night);o(5,1.5,.24,.24,night);o(5,2.6,.24,.24,night)})
    l('M-3.4 -1.6L-1 -1M1 -1L3 -1.9M-1 3Q.4 3.6 2 2.4',night,.53)
   })
   at(.5,31,1,-.48,()=>{
    o(0,0,10,10,red,1,night)
    l('M0 -10V10M-10 0H10M-6 -8Q-1 0 -6 8M6 -8Q1 0 6 8',night,.78)
    l('M-8 -3Q-6 -7 -2 -8',cream,.69)
   })
   p('M-10 39Q-12 34 -10 34L-9 36Q-10 32 -8 33L-7 35Q-7 32 -6 34L-5 36Q-2 34 -3 37L-6 40Z',cream,.8,night)
  })
  art('Polar Night','#162538',()=>{
   row(5,i=>at(0,14+i*4,1,0,()=>{
    p('M-15 17Q-8 -15 1 -4Q9 5 15 -18L15 0Q8 15 -1 4Q-8 -3 -15 22Z',['#2c496a','#197c84','#39ad8b',M,'#caf1b2'][i],0)
    row(9,j=>r(-12+j*3,-5,.28,j%3*5,'#badbc9'))
   }))
   row(24,i=>o(i*9.5%26-13,5+i*5.3%47,.21,.22,milk))
   shine(-6,10,.8,milk);shine(4,37,.54,milk)
   row(6,i=>sequoia(i*4.9-12,67,.92+i%3*.18,'#366373'))
   p('M-16 58Q0 63 16 57V105H-16Z',milk,0)
   p('M-15 67Q-4 59 15 68V105H-15Z','#9bc4ce',0)
   at(-2,55,1,0,()=>{
    p('M-8 3Q-6 -6 4 -3L7 2Q16 2 13 9Q11 4 -1 7Q-11 8 -8 3Z','#dc5535',.53,lake)
    p('M-8 1Q-9 8 0 6Q10 3 11 7Q3 3 -3 4Z',milk,0)
    p('M-7 -3L-8 -12L-3 -8L2 -11L1 -4L-3 1Z',O,.64,lake)
    p('M-7 -5L-4 -3L1 -6L-3 1Z',milk,0)
    l('M-6 -5L-5 -4L-4 -5M-2 -5L-1 -4L0 -5',lake,.4)
    o(-3,0,.82,.66,lake)
   })
   both(()=>{sequoia(11,88,1.28,lake);sequoia(6,101,.9,lake)})
   p('M-16 79Q0 99 16 82V104H-16Z',lake,0)
  })
  art('River Crane','#ffeaca',()=>{
   const black='#26262a'
   o(1,37,11,11,'#dc503b')
   row(7,i=>r(-11,39+i*1.55,25,.35+i*.08,'#ffeaca'))
   row(21,i=>at(0,62+i*1.84,1,0,()=>{
    if(i%2)c.scale(-1,1)
    l('M-15 0Q-4 -1 1 0T16 0',i%3?pool:lake,.32)
   }))
   l('M-3 56L-1 75M0 58L5 64L-1 68',black,.65)
   p('M-12 55C-4 45 8 56 1 45S4 26 7 34C3 33 0 36 6 44Q15 60 -3 59Z',milk,.64,black)
   p('M-12 55Q-7 46 1 52L-4 53L0 55L-7 55L-4 58Z',black,0)
   p('M6 32L14 36L6 34Z',black,0)
   o(4,31.5,1.42,.7,R);o(5,33,.55,.54,black)
   l('M-6 51Q-4 50 -2 51M-8 54L-5 53',milk,.38)
   both(()=>row(4,i=>blade(14,107,.82+i*.44,-.56+i*.16,black,tan)))
   row(3,i=>at(i*6-7,15-i*3,.86,.06,()=>l('M-3 -1Q-1 -1 0 1Q1 -1 3 -1',black,.58)))
  })
  art('Citrus Grove','#fdefc6',()=>{
   l('M-9 0C18 40 -13 46 1 72Q9 87 4 101',pine,1.1)
   row(9,i=>blade(i%2?4:-5,12+i*10,1.03,i%2?-1.19:1.01,i%2?pine:moss))
   ;[[-5,16,6],[6,32,7],[-3,51,9],[7,70,6],[-6,89,7]].forEach(([x,y,d],i)=>at(x,y,d/9,.14*i,()=>{
    o(0,0,9,9,'#ff8c1a',.57,pine)
    if(i%2) {
     row(16,j=>o(j*5.8%8-6,Math.sin(j*.71)*5.7,.21,.32,peach))
     blade(-.3,-8,.6,.98,pine)
     l('M-6 -2Q-6 -5 -3 -6',milk,.64)
    }else{
     o(0,0,7.88,7.88,milk)
     rotate(10,()=>{
      p('M0 -1L-2 -6.5Q0 -7.5 2 -6.5Z','#f46923',0)
      l('M0 -3L1 -5.7',Y,.48)
     })
    }
   }))
   row(4,i=>bloom(i%2?5:-8,8+i*24,.49,i,milk,Y,pine))
  })
  art('Peacock Silk','#123934',()=>{
   const gold='#ebc267',blue='#243974',teal='#008384',night='#10233f'
   for(let j=6;j>=0;j--)row(3,i=>at((i-1)*15+(j%2?7.5:0),j*16+1,1,.13,()=>{
    p('M0 16C-1 9 -8 5 -8 -1Q-8 -12 0 -15Q8 -12 8 -1C8 5 1 9 0 16Z',teal,.56,gold)
    both(()=>row(6,k=>at(0,k*2.3,1-k*.075,0,()=>l('M0 0Q5 -5 7 -9',mint,.52))))
    p('M0 9Q-14 -3 0 -13Q14 -3 0 9Z',gold,.52,pine)
    o(0,-3,4.4,6.3,j===3?pine:blue,.52,night)
    o(0,-1,3,3.67,night)
    o(-.5,-3,1.5,1.86,j===3?'#afd886':'#5dd6c9')
    o(1.24,-5,.56,.82,milk)
    l('M0 7V15',gold,.49)
   }))
  })
  art('Harbor Graffiti','#102239',()=>{
   // A two-letter throw-up, a handful of sprinkles, and a patina-green comic.
   const ink='#102239',sky='#3377ff',mint='#8df3d1',patina='#13ab9d',chili='#ff4734',milk='#fff5d8'
   o(3,42,14,14,chili)
   at(-1,10,1,-.24,()=>{
    const tag='M-8 -4Q1 -6 -2 -.5Q3 4 -8 5ZM-5 -1L-4 -2M-5 2L-4 1M1 -4H4V-1L8 -5L10 -3L6 0L10 4L6 5L4 2V5H1Z'
    at(.66,1,1,0,()=>p(tag,chili,1.2,chili));p(tag,milk,.58,ink)
    l('M-9 7L10 6L1 8',chili,.68)
   })
   p('M-16 35L-2 23Q6 15 15 12V26L3 27Z','#2f3177',0)
   for(const [i,col] of [chili,milk,sky].entries())row(9,j=>at(-8+j*2.45,29.6-j*(2.1-.56*i)+j*j*.054+.4*Math.sin(i+j*2),.63+j*.07,-.59+j*.76,()=>l('M-.84 0H.84',col,1.23)))
   p('M-16 66L-9 63V59H-5V64L8 61V56L10 53L12 56V61H16V88H-16Z',sky,0)
   both(()=>row(4,i=>r(9,62+i*3,.92,1.4,milk)))
   // Raised sleeve and the can.
   p('M-3 59L-11 46L-10 44L-12 37L-6 36L-5 41L1 48Z',mint,.94,ink)
   p('M-12 45Q-10 40 -5 41L2 51L-3 59Z',patina,.9,ink)
   at(-9,34,1,-.25,()=>{
    p('M-3 4V-4L-1 -5V-6H1V-5L3 -4V4Z',Y,.73,ink)
    p('M-3 -4L-1 -5H1L3 -4Z',chili,.4,ink)
    l('M-3 3H3',ink,.59)
    row(3,i=>o(-2.8,1+i*1.4,1.74,.78,mint,.41,ink))
    p('M0 -3L-1 0H.2L-.3 2L2 -1H.6L1 -3Z',chili,0)
   })
   p('M-11 81L-5 54Q-4 48 2 48L8 54L12 81Z',patina,.97,ink)
   p('M-10 79L-5 55L5 49L0 60L-5 75L-1 55L-8 79Z',mint,0)
   l('M-2 77L1 64M6 68L8 76',ink,.64)
   at(3,43,1,.14,()=>{
    o(0,0,8.2,8.8,patina,.7,ink)
    p('M-6 -4Q-8 4 0 7Q7 5 6 -3L-1 -5Z',mint,.8,ink)
    both(()=>o(2.4,.6,.74,1.1,ink))
    l('M-1.6 3.4H1.6',ink,.68)
    row(7,i=>at(0,0,1,(i-3)*.42,()=>p('M-1.6 -7L0 -15L1.7 -7Z',mint,.77,ink)))
    p('M-9 -6Q0 -13 9 -6L8 -1Q0 -7 -8 -1Z',patina,.83,ink)
    row(7,i=>at(0,6,1,(i-3)*.194,()=>l('M0 -11.8V-13.4',ink,.96)))
   })
   at(4.9,59,1,.26,()=>{
    p('M-5 -7H5V7H-5Z',patina,.9,ink)
    r(-3.6,-5.7,7.2,9.6,mint)
    p('M-1 -5L-3 0H-.8L-1 3L2.9 -2H1L2.4 -5Z',patina,.42,ink)
    l('M-3.6 5.3H.8',ink,.55)
    row(3,i=>o(4.8,i*1.46-1,1.73,.85,mint,.46,ink))
   })
   for(const [x,y,s] of [[10,30,.55],[-10,54,.62],[-8,17,.34],[10,72,.36]])shine(x,y,s,milk)
   row(6,i=>at(0,i*3.8,1,0,()=>l('M-15 81Q-9 86 -3 81T9 81T21 81',[mint,sky,milk,patina][i%4],1.26)))
   star(0,91,1.13,chili,.1)
  })
 }
 // Handbills and paste-ups. The sharp edges use flat screenprint inks.
 {
  const {sin,cos,PI}=Math,tar='#15131a',stock='#fff7db',gum='#fa2376',zest='#bff51f',
   lemon='#ffdc1d',surf='#18dadd',fire='#ff4729',ultra='#2341cc'
  const pt=(x,y)=>x.toFixed(2)+' '+y.toFixed(2)
  function scuff(x,y,s,a,col){
   at(x,y,s,a,()=>{
    p('M-19 0L-8 -2L-16 -3L13 -6L10 -4L17 -5L14 -1L20 -2L11 2L18 2L-14 6L-10 4L-18 5Z',col,0)
    row(8,i=>r(-14+4*i,5.8-i*.56,2+i%3*3,.28+i%4*.11,col))
   })
  }
  function mist(x,y,s,col){
   at(x,y,s,.22,()=>row(26,i=>{
    const v=i*2.4
    o(sin(v)*i*.34,cos(v)*i*.37,[1.34,.38,.51,.27][i%4],i%4?.45:1.29,col)
   }))
  }
  function tag(x,y,s,a,col){
   at(x,y,s,a,()=>{
    l('M-9 0Q-1 -7 3 -5L-7 4Q6 -4 8 -4L1 3L11 -2M-7 7Q-1 3 9 2',col,1.15)
    o(9,5,.76,.77,col)
   })
  }
  function leaks(x,y,s,col){
   at(x,y,s,0,()=>p('M-8 -3H8V0Q6 -2 6 3C6 9 3 9 4 5Q4 -1 2 0Q0 1 1 13C1 17 -3 17 -2 12Q-1 -1 -4 -1Q-5 -1 -5 5Q-7 8 -7 2Z',col,0))
  }

  art('Thunder Cut',tar,()=>{
   maple('#e3ac67','#c99050')
   // A waving finish flag is printed first and cut through with three bolts.
   const node=(u,v)=>pt(4*u+2*sin(v*.83),5*v+3.3*cos(u*.82+v*.38))
   row(17,j=>row(10,i=>{
    const x=i-5,y=j+2
    const d='M'+node(x,y)+'L'+node(x+1,y)+'L'+node(x+1,y+1)+'L'+node(x,y+1)+'Z'
    p(d,(i+j)%2?tar:stock,.26,tar)
   }))
   scuff(1,13,.81,-.24,gum);scuff(0,87,1,.38,surf)
   mist(8,29,1,lemon);mist(-8,71,1,gum)
   const strike='M0 21L10 19L0 42L9 39L-8 77L-3 53L-11 56Z'
   for(const [x,y,col] of [[3,2,surf],[-3,3,gum],[0,0,lemon]])at(x,y,1,0,()=>p(strike,col,1.03,tar))
   l('M-7 50L3 25M4 44L-3 59',stock,.86)
   for(const turn of [0,1])at(0,turn?89:11,1,-.26,()=>{
    both(()=>l('M2 -3L7 3M7 -3L2 3',tar,1.54))
   })
  })
  art('Nine Lives',gum,()=>{
   scuff(0,19,1.4,-.68,lemon);scuff(0,80,1.7,-.78,lemon)
   at(-1,11,1,-.31,()=>{
    p('M-7 3L-9 -4L-3 -1L0 -6L3 -1L8 -5L6 4Z',lemon,1.17,tar)
    l('M-7 6L6 6M-1 1L1 1',tar,.99)
   })
   mist(6,19,.97,tar)
   leaks(0,66,1.41,tar);leaks(-9,58,1.14,tar);leaks(9,59,1.4,tar)
   p('M-15 60L-14 16L-3 33H4L13 15L15 58L9 55Q4 76 -6 73L-10 56Z',tar,0)
   both(()=>{
    p('M7 33L12 23L11 35Z',gum,0)
    p('M.64 45Q4 36 12 41Q10 49 .64 45Z',lemon,0)
    o(6.36,43,1.29,3.62,tar);o(5.55,42.26,.64,.64,stock)
    l('M3 35L8 34M8 48L14 45M8 50L14 49M8 52L14 54',gum,.61)
   })
   p('M-2 47H2L0 50Z',gum,0)
   // Skull reflected in the cat's grin.
   p('M-10 52Q0 56 10 52Q7 57 7 61L4 62L4 66L-4 66L-5 62L-8 60Z',stock,.65,tar)
   both(()=>{o(3.19,58.24,2.4,2.3,tar);l('M1.5 64V67',tar,.7)})
   p('M0 60L1.3 62L-1.5 62Z',tar,0)
   both(()=>l('M3 90L8 85M8 90L3 85',tar,1.46));smile(0,91,.79,tar)
  })
  art('Paddle Clash','#006957',()=>{
   const brick='#ed4739',indigo='#163363'
   both(()=>r(10.6,0,.58,101,stock));r(-.22,0,.44,101,stock)
   r(-14,46.7,28,6.65,indigo)
   row(8,i=>r(-14,46.8+i*.91,28,.15,stock));row(31,i=>r(-14+i*.95,47,.14,6.4,stock))
   r(-14,46.3,28,.92,stock)
   for(const [y,a,col] of [[30,.39,brick],[70,3.61,tar]])at(0,y,1,a,()=>{
    p('M-2 -8L-2.8 -20H3L2 -9Q9 -6 9 1A9 10 0 1 1 -9 1Q-9 -6 -2 -8Z','#ecae6a',.68)
    p('M-2 -6H2Q9 -5 9 1A9 9.4 0 1 1 -9 1Q-9 -5 -2 -6Z',col,.51)
    r(-.75,-19.9,1.5,13,indigo)
    for(let j=0;j<6;j++)row(7,i=>o(-4.6+i*1.5,-2.9+j*1.7,.27,.27,'#ffffff55'))
   })
   for(const [x,y,s] of [[-6,42,1],[6,58,-1]])at(x,y,s,.66,()=>{
    l('M-1 1V9M.26 1V12M1.63 0V8',lemon,.6)
    o(0,0,2.57,2.57,lemon,.49);o(-.55,-.85,1,.76,stock)
   })
   shine(-6,8,.63);shine(6,92,.63)
  })
  art('Block Party',lemon,()=>{
   // Found paper, fat marker and a misregistered borough number.
   scuff(0,17,2,.69,surf);scuff(3,47,2.4,-.6,gum);scuff(-1,81,2,.61,ultra)
   p('M-15 23L-10 29L-7 28L-5 31L1 30L5 34L15 32V41L12 38L7 40L2 38L0 42L-3 40L-8 42L-14 40Z',stock,0)
   row(12,i=>at(-11+i*2,30+i*.31,1,.21,()=>r(0,0,.36+.33*(i%3),7,tar)))
   mist(-8,66,1.1,tar);mist(6,13,1.2,gum);tag(0,17,1.03,-.3,tar)
   at(0,51,1,-.19,()=>{
    for(const [x,y,col] of [[2,2,tar],[0,0,zest]])at(x,y,1,0,()=>{
     p('M-10 -17L2 -20L6 -9L0 -3L10 -4L6 15L-5 20L-12 9L-1 8L1 2L-8 4L-7 -4L-1 -10L-10 -7Z',col,1.21,tar)
    })
    l('M-8 -14L1 -17L2 -14M7 0L4 12L0 14',stock,.96)
   })
   l('M-12 74L11 67M-7 75L10 70',tar,1.18)
   tag(-1,85,1.06,.49,gum);tag(-1,86,1.06,.49,stock)
  })
  art('Panic Pack',tar,()=>{
   // A stack of shouting mouths, teeth and pupils.
   for(const [i,x,col] of [[0,-4,gum],[1,4,zest],[2,-3,surf],[3,4,fire],[4,-3,stock]]){
    at(x,10+20*i,1,x*.15,()=>{
     p('M-14 10L-13 -7L-10 -16L-6 -10L-4 -16L0 -11L6 -15L8 -8L13 -12L12 10Q11 18 0 19Q-16 18 -14 10Z',col,1.3,tar)
     if(i%2){
      o(0,-3,7.28,6.64,stock,1.2,tar);o(1,-2,3.85,4.33,tar);o(.22,-4,1.07,1.08,stock)
      l('M-8 1L-11 -1M8 0L11 -3M-7 4L-11 4',tar,.75)
     }else{
      both(()=>{o(4.9,-3,4.89,5.65,stock,.95,tar);o(4,-1,2,2.84,tar);o(4,-2,.7,.73,stock)})
     }
     p('M-10 6Q-1 2 10 5Q10 19 1 18Q-11 18 -10 6Z',tar,.55)
     at(0,5,.84,-.04,()=>teeth(0,stock))
     p('M-7 15Q0 10 6 16Q0 19 -7 15Z',i===0?surf:gum,0)
    })
   }
  })
  art('Rush Hour',tar,()=>{
   // A silver subway car crossing the river below the evening skyline.
   r(-15,0,30,39,'#f65546');o(-1,21,10.21,10.21,lemon)
   row(8,i=>{
    const x=-16+i*4,y=[8,16,21,24,27,29,16,14][i]
    r(x,y,4.1,43,tar);row(6,j=>r(x+.56,y+1.42+j*2.7,2,.83,i%2?stock:gum))
   })
   at(0,52,1,-.21,()=>{
    p('M-30 -19H30V17H-30Z','#b7cdd4',1.2,tar)
    row(4,i=>r(-30,9+1.86*i,60,.72,'#5b5c69'))
    for(const x of [-13.58,0,13.58]){
     at(x,0,1,0,()=>{
      p('M-6 -16H6V15H-6Z','#82a0b1',.69,tar)
      p('M-4 -13Q-4 -14 -3 -14H3Q4 -14 4 -13V-3Q4 -2 3 -2H-3Q-4 -2 -4 -3Z',tar,.76,tar)
      p('M-4 -9L2 -14H4V-9L-4 -4Z',ultra,0);l('M0 -6L4 -9',surf,.45)
     })
    }
    r(-30,-2,60,1.74,ultra)
    // Handpainted throw-up across the doors.
    p('M-13 10Q-14 -1 -8 1Q-8 -5 -4 -2Q0 -6 1 -2Q6 -6 8 -2Q13 -3 12 4Q17 10 11 12Q9 17 5 12Q0 18 -2 12Q-9 16 -13 10Z',gum,1.17,tar)
    l('M-11 6Q-5 -5 -5 5L-9 8Q-6 15 -2 6L-1 0L0 9L4 1L5 9Q7 -4 10 3L8 11',tar,1.5)
    l('M-11 3L-9 2M-3 0L-1 -1M5 0L7 -1',stock,.84)
   })
   p('M-17 79L16 68V76L-17 87Z',lemon,0)
   row(8,i=>at(i*5-17,84-i*1.71,1,.52,()=>r(-1,-7,1.3,12,tar)))
   for(const x of [-6,3,8])at(x,91-x*.36,1,0,()=>l('M-2 0L4 -2M-6 4L8 0',surf,.73))
  })
  art('High Wire','#fff0ce',()=>{
   // Two hand-inked high tops tied over a telephone line.
   const ink='#1d2844'
   o(6,26,14,13,'#ff7041')
   l('M-16 20L16 13M-15 25L16 18M-11 17L15 11',ink,.64)
   for(const [x,y,s] of [[-5,9,.5],[1,6,.59],[8,35,.66]])gull(x,y,s,ink)
   row(7,i=>{
    const x=i*5-16,y=86+[2,-5,4,1,-4,-7,1][i]
    r(x,y,5.2,28,ink);row(3,j=>r(x+.77,y+1.34+j*3,1.58,1.29,lemon))
   })
   l('M-9 37Q-8 23 1 16C6 11 -3 15 0 22C6 30 13 49 4 61',ink,.87)
   for(const [x,y,a,d,fill] of [[-7,41,-.57,1,ultra],[6,59,.56,-1,fire]]){
    at(x,y,1.16,a,()=>{
     c.scale(d,1)
     p('M-2 -4L3 -4L4 4Q4 6 10 7C16 7 17 13 13 14H-3L-5 12L-5 0Z',fill,.9,ink)
     p('M-5 11L5 10Q10 4 15 10L15 13Q13 15 -5 14Z',stock,.79,ink)
     l('M-4 12.5L15 12M-4 -1L3 -2',ink,.48)
     o(-1,5,2.83,2.81,lemon,.65,ink)
     star(-1,5,.36,stock,.02)
     row(4,j=>at(3+j*.78,j*2,1,.2,()=>l('M-1 1L1 -1',stock,.92)))
     l('M2 -3Q6 -8 8 -6Q9 -3 3 -3Q6 1 9 -2Q10 -5 3 -3',ink,.65)
    })
   }
  })
  art('Fresh Paint','#ef65a9',()=>{
   checks('#f798bf','#ef65a9',5)
   scuff(-1,20,1.64,.1,lemon);scuff(2,79,1.71,-.32,lemon)
   mist(9,67,1.5,tar);mist(-6,33,1.8,tar)
   const plume='M6.2 31.9C18 29 -6 28 1 20S10 22 5 11Q17 8 3 0'
   l(plume,tar,10);l(plume,surf,8);l(plume,stock,1.3);leaks(0,10,1,surf)
   at(-.5,53,1,.21,()=>{
    p('M-3 -19V-24H3V-19Z',stock,.87)
    o(1.5,-22,1.23,1.2,tar);o(1.7,-22,.45,.5,stock)
    p('M-8 -14Q-7 -20 -1 -20Q7 -20 8 -14V16Q0 19 -8 16Z',stock,1.12)
    p('M-8 -13Q0 -11 8 -13V14Q0 17 -8 14Z',tar,.8)
    leaks(0,-11,.96,surf)
    p('M-8 -1L-1 -6L-2 -4L8 -9V10L-3 15L-2 12L-8 15Z',gum,0)
    p('M-7 4Q0 -6 7 4Q-1 13 -7 4Z',stock,.72)
    o(0,3.83,3.33,3.6,lemon,.57);o(.38,3.92,1.75,2.3,tar);o(1,3,.7,.7,stock)
    row(5,i=>at(0,4,1,(i-2)*.49,()=>l('M0 -5.3V-6.9',tar,.67)))
    both(()=>l('M5 -16L6 -15M6 -10V-7',tar,.58))
   })
   tag(0,83,1,-.13,tar);mist(-3,98,.91,surf)
  })
  art('Checkmate','#fcdf99',()=>{
   const rust='#c65341',coal='#201a22'
   checks('#f9e1ae',rust,6.4)
   at(0,50,1,.17,()=>{o(0,0,13,24,coal,.85,stock);o(0,0,11.8,22.7,null,.4,'#e7ac5e')})
   p('M-8 62Q2 54 1 46Q-2 50 -6 50Q-10 53 -11 48L-6 39L-6 33L-2 36L1 32L2 37Q10 38 9 53L7 62Z',stock,.83,coal)
   p('M1 37Q11 35 11 52L8 58Q8 42 1 37Z',rust,.75,coal)
   l('M3 39Q11 46 4 60M1 49Q-2 57 -6 60M-10 49Q-9 51 -5 48M-6 39L-4 38',coal,.58)
   o(-4,41,.89,.89,coal);o(-8.6,47,.48,.52,coal)
   p('M-7.5 61H7.5L9.4 65H-9.4Z','#eab754',.78,coal);r(-7,62,14,.67,stock)
   for(const y of [14,86])at(0,y,1,0,()=>{
    o(0,0,6.8,6.8,coal,.64,stock)
    p('M-4 -3L-2 -1L0 -4L2 -1L4 -3L3 2H-3Z','#e7ac5e',0)
    r(-3,3,6,.65,stock)
   })
  })
  art('Paper Tears','#181626',()=>{
   // A giant eye pasted between the ripped edges of two print runs.
   const violet='#7046df'
   row(48,i=>{r(-15,i*2.14,30,.86,violet)})
   for(const y of [18,77])at(0,y,1,.12,()=>row(12,i=>r(-16+i*2.68,-15,.66+i%3*.39,32,gum)))
   p('M-17 30L-12 33L-10 29L-8 32L-4 27L1 30L6 29L7 34L16 32L17 55L9 58L6 56L5 61L2 59L-1 62L-8 61L-13 66L-16 62Z',stock,0)
   for(const [x,y,d] of [[-6,71,.83],[5,66,.52],[-1,85,.6]])at(x,y,d,.04,()=>{
    p('M0 -11Q-11 5 0 7Q10 5 0 -11Z',surf,.95,tar)
    l('M-2 0L-2 3',stock,.97)
   })
   at(0,45,1,-.19,()=>{
    row(12,i=>at(0,3,1,(i-5.5)*.225,()=>l('M0 -10L0 -15',tar,.97)))
    p('M-15 0Q-1 -17 15 0Q0 17 -15 0Z',stock,1.45,tar)
    o(0,0,8.29,8.31,surf,.87,tar)
    ticks(0,0,34,4,3.47,tar)
    o(0,0,4.89,5.1,tar);o(-2,-2,1.37,1.56,stock);shine(2,2,.67)
    l('M-13 4Q-1 15 12 4M-10 9L-12 12M-8 10L-9 13',tar,.58)
   })
   scuff(0,14,1,-.23,lemon);mist(6,12,1.12,tar)
   l('M-13 19L-9 12L-8 16L-2 6L-2 14L4 10L2 17L11 10',tar,1.22)
   l('M-13 20L9 16M-11 22L5 19',tar,.52)
  })
  // Five bills from the basement show.
  art('Five Walls',tar,()=>{
   // Five different walls along the same line. A single tag, top to bottom.
   const chalk='#fff6d9',black='#18182c',hot='#ff5b42',aqua='#35ddc6',berry='#e13779'
   const glyphs=[
    'M-5 -6H.6L-1 1L6 .5L5 6L-6 5Z',
    'M-8 5L-2 -7L4 -6L7 5L2 6L1 3H-2L-3 6ZM-.2 -2L-1.3 .4H.6Z',
    'M6 -5L4 -.5C-3 -6 -4 5 5 0L6 5C-10 13 -11 -13 6 -5Z',
    'M-6 -6L6 -7L5 -3L-1 -2V-1L4 -1L3 2L-1 2V3L6 2L6 6H-6Z',
    'M6 -5L4 -2Q0 -4 -1 -2Q8 -1 5 4Q2 8 -6 5L-5 1Q0 4 1 2Q-8 1 -5 -4Q-3 -8 6 -5Z'
   ]
   row(5,i=>at(0,i*20+10,1,i%2?.09:-.09,()=>{
    r(-17,-12,34,23,[aqua,'#403499',berry,'#fa8823','#2785ae'][i])
    row(6,j=>{
     r(-17,-12+j*4,34,.32,black)
     row(5,k=>r(-16+k*8+j%2*4,-12+j*4,.36,4,black))
    })
    r(-17,-11,34,1.15,black)
    const col=[Y,hot,chalk,aqua,Y][i]
    for(let j=0;j<10;j++)o((j%2?1:-1)*(7+j*7%6),j*7%17-9,.25+j%3*.17,.25+j%3*.17,black)
    at(i%2?1:-1,i===1?1.27:i===3?-1.33:0,i===0||i===4?.86:i===2?1.08:.99,i%2?.03:-.05,()=>{
     const d=glyphs[i]
     at(.69,1,1,0,()=>p(d,black,2.76,black))
     p(d,black,2.7,black);p(d,col,1.22,chalk);p(d,col,.65,black)
     if(i!==2)l(i===4?'M-4 -2Q-4 -5 2 -5':i===1?'M-5 3L-2 -4':'M-4 -4L-4 1',chalk,.55)
    })
    shine(i%2?-9:8,-5,.61,chalk)
    shine(i%2?9:-9,4,.39,chalk)
   }))
  })
  art('Needle Drop','#df4728',()=>{
   // Oversized, cropped record labels against a torn blue sleeve.
   p('M-14 11L-6 14L-3 10L0 14L4 10L7 16L16 14V81L8 87L6 83L-6 88L-15 85Z',ultra,0)
   row(11,i=>at(0,i*9,1,.5,()=>l('M-18 0H18','#ff9970',.62)))
   for(const [x,y,s,fill,a] of [[-10,8,.77,stock,.15],[9,92,.83,lemon,1.32],[-3,49,1,gum,-.46]]){
    at(x,y,s,a,()=>{
     o(0,0,21.34,21.34,tar,.68,stock)
     row(13,i=>o(0,0,8.31+i*.95,8.31+i*.95,null,i%3?.17:.39,'#7b7593'))
     p('M-20 -6L-17 -12L-.5 0L19 7L17 12Z','#7b739b',0)
     o(0,0,8,8,fill,.69,tar)
     star(0,0,1.25,tar,.27);o(0,0,1.25,1.25,stock)
    })
   }
   const arm='M8 23L10 48L5 58'
   l(arm,tar,3.95);l(arm,stock,2.24);o(8,23,4,4,lemon,.96,tar);o(8,23,1.68,1.68,tar)
   p('M5 54L9 57L5 63L1 60Z',lemon,.88,tar)
   l('M-2 61L-7 62M1 63L-4 68M4 65L2 71',stock,.79)
  })
  art('Side B','#ffe6a4',()=>{
   const navy='#16274a',clay='#ef4c3d',syrup='#eea638',aqua='#238e9f'
   row(9,i=>r(-13+i*3,-1,.22,102,'#eab269'))
   for(const end of [0,100])at(0,end,1,end?PI:0,()=>{
    const band='M-5 -4C-5 12 12 3 8 14S-10 11 -7 21S8 17 7 32L6 42'
    for(const [x,col] of [[-3,aqua],[0,syrup],[3,clay]])at(x,0,1,-.057,()=>l(band,col,3.2))
   })
   at(0,50,1.02,-PI/2,()=>{
    p('M-17 -11H17Q19 -11 19 -9V10Q19 12 17 12H-17Q-19 12 -19 10V-9Q-19 -11 -17 -11Z',navy,.61,navy)
    r(-17,-9,34,14,stock)
    for(const [i,col] of [clay,syrup,aqua].entries())r(-17,i*2-1.24,34,2.12,col)
    l('M-9 -6.7H16M-9 -4.8H14',navy,.37)
    p('M-16 -8H-13Q-10 -7.1 -12.46 -5.7Q-9.5 -3.1 -13 -2.5H-16Z',navy,0)
    l('M-14.6 -6.6h1.5M-14.6 -4.6h2',stock,.67)
    r(-9,-2.43,18,6.52,navy)
    both(()=>{
     o(8,.84,3.27,3.29,navy,.28,stock);o(8,.84,2.63,2.67,stock)
     row(6,i=>at(8,.84,1,i*PI/3,()=>r(-.42,1.62,.84,1.15,navy)))
     o(8,.84,1,1,navy)
     for(const y of [-10,10])o(17.38,y,.66,.66,stock)
    })
    r(-4.2,-1.24,8.4,3.94,'#b8c8b9');r(-4,1.47,8,.49,navy)
    p('M-13 11L-11 6.38H11L13 11Z','#37546b',.35,stock)
    both(()=>{o(8,9,1,1,navy);o(4,8.25,.55,.6,navy)})
   })
  })
  art('Bass Face','#13122d',()=>{
   const orchid='#975add',bone='#f9ecd1',red='#ee275e'
   for(const y of [0,100])at(0,y,1,y?PI:0,()=>{
    row(15,i=>{
     const x=i*1.8-12.6,h=5+7*Math.abs(cos(i*.96))+3*(i%4)
     row(h,j=>r(x,j*1.44,1.4,1.03,j>15?red:j>9?orchid:surf))
    })
   })
   o(0,49,15.77,19.9,orchid)
   l('M-11 48V40Q-11 28 0 28T11 40V48',tar,3.6);l('M-11 48V40Q-11 28 0 28T11 40V48',surf,1.48)
   p('M0 32C-7 32 -10 37 -8 46Q-10 53 -6 53L-5 59Q0 63 5 59L6 53Q10 53 8 46C10 37 7 32 0 32Z',bone,.8,tar)
   both(()=>{
    p('M1 46Q3 41 7 42Q8 51 2 49Z',tar,.57,tar)
    o(4.49,46.13,1.77,1.77,red);o(4.49,46.13,.68,.73,tar)
    l('M1.21 60V55M3.88 59V55M0 54Q6 55 7 51M6 36L4 38L6 38L4 40',tar,.57)
    p('M8 43Q13 40 13 46V51Q11 54 8 52Z',red,.87,tar)
    l('M9.5 44V51',bone,.59)
   })
   p('M0 48L2 52L0 51L-2 52Z',tar,0)
   at(0,30,.89,0,()=>bolt(0,0,.75,lemon))
   for(const [i,col] of [tar,red,surf,stock].entries())l('M-15 '+(65+i*2.5)+'l8 -1l4 3l5 -6l7 4l8 -2',col,1.22)
   star(-8,26,.47,red);shine(8,29,.65,stock)
  })
  art('Feedback Loop','#eee0bb',()=>{
   const ink='#1c1a26',apple='#eb332f',gold='#fbb531',teal='#128c88'
   maple('#f2deaf','#e7c48b')
   at(-1,48,1,.12,()=>{
    row(4,i=>r(-5+i*2.5,-54,2.65,109,[ink,apple,gold,teal][i]))
   })
   const cable='M4 72C22 88 -6 79 -7 88C-9 99 20 90 3 83C-7 80 -12 96 -4 108'
   l(cable,ink,1.94);l(cable,stock,.35)
   at(0,50,1,-.059,()=>{
    p('M-3 -39L1 -46L5 -44L2 -31H-2Z',gold,.84,ink)
    o(1,-42,1.1,1.1,apple)
    row(6,i=>o(-3.24+.15*i,-39.9+i*1.5,.91,.58,stock,.31))
    p('M-10 -14C-5 -8 1 -4 8 -17C14 -19 11 -7 8 -4Q5 1 10 10C18 28 -10 31 -12 18C-13 12 -7 4 -8 2Q-16 -10 -10 -14Z',apple,.93,ink)
    p('M9 -14Q8 -4 1 -1L-3 13L3 15Q7 14 8 20Q13 13 7 8Q2 1 8 -8Z',stock,.52,ink)
    p('M-2 -32H2L2.7 1H-2.7Z',ink,.7,ink)
    row(16,i=>r(-2.15,-30+i*2,.27*i/2+4.3,.24,stock))
    row(5,i=>o(0,-27+i*6,.47,.47,gold))
    for(const y of [2,6,12]){r(-3.77,y,7.54,2,ink);r(-3.24,y+.65,6.48,.46,stock)}
    row(6,i=>r(-1.53+i*.6,-39,.154,52,stock))
    o(6,16,1.03,1.03,gold,.36);o(4.53,19,1.03,1.03,gold,.36)
    l('M-9 10Q-14 20 -5 22M-6 23Q-5 23.4 -4 23.4',stock,.67)
    star(-6,5,.6,gold,.2)
   })
   both(()=>{shine(8,18,.68,ink);l('M6 23L10 15L8 23L12 20L7 30',ink,.87)})
  })
  art('Knockout',surf,()=>{
   // Halftone boxing poster with a bright knockout burst.
   row(42,j=>row(9,i=>o(-14+3.46*i+1.73*(j%2),2.55*j,.48,.59,ultra)))
   p('M-14 20L-9 29L-7 11L-2 27L6 8L6 27L13 15L10 31L16 33L8 56L15 72L7 66L10 86L0 68L-8 81L-7 68L-14 73L-10 62L-15 61L-9 47L-16 33Z',stock,1.06,tar)
   p('M-10 28L-4 34L-4 18L0 32L5 19L6 33L13 29L9 49L12 63L4 61L5 71L-4 62L-10 69L-10 46Z',lemon,0)
   at(.68,50,1,-.16,()=>{
    p('M-7 10C-14 -3 -13 -20 -3 -20C5 -22 12 -18 10 -10L9 -4L5 3L7 10Z','#fc4032',1.38,tar)
    p('M-7 10L-10 -4Q-8 2 -3 4Q-8 -7 9 -6L6 4L7 9Z','#b61f49',0)
    p('M8 2C17 -8 8 -16 4 -9L3 -5L-2 -4Q-6 -2 -2 4L1 7',fire,1.07,tar)
    l('M-7 -9Q-10 -16 -3 -17M-6 -5L-6 -4M5 -7L6 -9',stock,1.13)
    p('M-8 8H9V20H-8Z',fire,1.09,tar)
    p('M-6 10H7V18H-6Z',stock,.69,tar)
    star(0,14,.73,ultra)
   })
   for(const [x,y,s] of [[-4,87,.71],[6,84,.91],[-7,15,.72],[1,7,.56]])star(x,y,s,lemon,.45)
   l('M-8 77L-6 84M8 64L11 76M-2 74L0 81',tar,.63)
  })
  art('Loop King','#1735ab',()=>{
   const sky='#40bce7',peach='#f24a37'
   rays(0,52,13,sky)
   l('M3 -5C-2 7 -14 14 0 19S11 6 2 15Q-7 23 0 43',tar,2.05)
   l('M3 -5C-2 7 -14 14 0 19S11 6 2 15Q-7 23 0 43',stock,1.21)
   at(0,50,1,.33,()=>{
    o(2,-2,10,12.4,peach,.86)
    o(-.22,-.1,10,12.4,tar,.52)
    o(-2,2,10,12.4,peach,.9)
    o(-2,2,8.2,10,null,.35,stock)
    o(-2,2,6.83,8,lemon,.73)
    p('M-7 -1L-4 1L-2 -3L0 1L3 -1L1 4H-5Z',tar,0)
    l('M-5 5.3H1M-5 -9Q-9 -7 -10 -3',stock,.84)
   })
   both(()=>{l('M1 68Q10 66 11 60M5 69Q8 68 11 65',tar,.86)})
   star(4,30,.79,stock);star(-6,73,.8,lemon,.23);star(4,85,1.47,peach,.17);shine(9,72,.71)
  })
  art('Screen Siren','#ffe26c',()=>{
   // Two-tone pop-art profile with a single teardrop earring.
   row(40,j=>row(8,i=>o(-15+4*i,2.65*j,.29+(i+j)%3*.24,.35+(i+j)%3*.24,fire)))
   p('M-15 84Q-8 67 -12 51C-18 25 -4 17 8 28C12 33 14 38 11 53L15 76L8 73L13 80L-15 96Z',tar,0)
   p('M-8 42Q1 40 5 32L8 47L13 52L9 54Q10 66 4 65L2 75L-8 71L-3 59L-9 54C-13 50 -11 46 -8 47Z',stock,.82,tar)
   p('M-7 42Q-2 42 4 34L-1 49L-5 50L-3 58L1 63L3 65L1 75L-9 69L-5 59L-9 54Z',gum,0)
   p('M-1 46Q4 41 8 46L4 49L0 48L-4 45Z',tar,0)
   p('M1 46Q3 44 7 46L4 48Z',stock,0);o(4.51,46.31,1.16,1.36,tar)
   l('M0 42Q4 39 7 42M-7 50L-7 52M4 53L7 53',tar,.82)
   p('M1 56Q6 54 7 56L10 55Q7 63 1 56Z',fire,.58,tar)
   l('M3 57H8',tar,.51)
   for(const x of [-2,0,2])at(x,0,1,0,()=>l('M-9 39Q-5 25 3 29',ultra,.71))
   o(-7,55,1.22,1.55,surf,.47,tar)
   p('M-7 56Q-15 69 -7 69Q-1 68 -7 56Z',surf,1.15,tar)
   scuff(0,81,1.31,-.33,ultra);star(4,80,1.33,lemon,.4)
   for(const [x,y,s] of [[2,18,1.12],[-7,20,.51],[-8,12,.84],[6,9,.51]])shine(x,y,s,tar)
  })
  art('Peace Out','#53234b',()=>{
   const ink='#491931',milk='#fff0cc',orange='#ff7543'
   for(const [x,y,s,col,mid] of [[-5,5,1.32,P,Y],[9,16,1.1,orange,milk],[-10,27,1,Y,ink],[0,35,1.35,'#ee4668',Y],[12,44,.9,P,ink],[-8,57,1.24,orange,Y],[9,67,1.25,Y,orange],[-7,79,1.1,P,ink],[9,88,1.2,'#eb5067',Y],[-4,99,1.2,orange,milk]])petal(x,y,s,col,mid)
   o(0,50,12.7,21,'#30a89a',.86,ink)
   at(0,49,1,.08,()=>{
    p('M-5 21L-5 15Q-10 11 -10 4Q-10 -1 -6 -1L-11 -18C-12 -24 -7 -25 -5 -20L.2 -5L5 -21C7 -26 12 -24 11 -19L6 -2Q10 -2 10 3L8 10Q7 14 5 15V21Z',milk,1.1,ink)
    p('M4 -2Q1 -5 -1 -2L-4 3Q-4 6 -1 7Q1 8 3 5L5 0Z',milk,.87,ink)
    p('M10 2Q7 -3 5 0L2 5Q1 9 5 9L8 7',milk,.9,ink)
    p('M-9 8Q-12 -2 -5 -1L1 2Q4 4 2 6Q0 8 -5 5Q-1 9 -2 12',milk,.96,ink)
    l('M-8 -13L-6 -14M6 -14L9 -13M-3 16L3 16',ink,.44)
    l('M-7 -7L-2 -9M3 -10L8 -8','#fa6748',1.9)
    petal(5,-9,.34,Y,ink)
    p('M-6 17H6V21H-6Z',T,.75,ink);row(5,i=>o(-4.5+i*2.24,19,.69,.69,Y))
   })
   o(0,88,6.7,6.7,Y,.91,ink);o(0,88,5,5,null,.85,ink)
   l('M0 83V93M-4 91L0 87L4 91',ink,.93)
   shine(-3,18,.57);shine(10,59,.6)
  })

  // Optical prints. Coordinates are rounded before the paths enter the cache.
  function curve(n,fn,ink,width,closed=false){
   let d=''
   row(n+1,i=>{d+=(i?'L':'M')+pt(...fn(i/n))})
   l(d+(closed?'Z':''),ink,width)
  }
  art('Thumbprint',stock,()=>{
   // The whorls overlap like impressions from five fingertips.
   for(const [x,y,a,ink] of [[-3,11,.44,tar],[4,30,-.33,fire],[-2,51,.28,tar],[5,74,.59,ultra],[-4,92,-.42,tar]]){
    at(x,y,1,a,()=>{
     row(15,j=>{
      const k=.65+j*.86
      curve(58,t=>{
       const u=t*PI*2.01
       return [.86*k*cos(u)+.04*k*k*sin(u)*sin(u),k*1.29*sin(u)+.77*cos(u*2)]
      },ink,j%3?.48:.69,true)
     })
    })
   }
  })
  art('Phase Shift',tar,()=>{
   // A wireframe wave folds in on itself in three offset inks.
   const mesh=(u,v,dx)=>{
    const radius=2+Math.pow(cos(.13*v+.12*u),2)*4.6
    return [u+radius*sin(v*.16+u*.09)+dx,v+3.27*cos(v*.12+.21*u)+dx*.59]
   }
   for(const [dx,ink] of [[-.61,gum],[.61,surf]]){
    row(21,i=>curve(88,t=>mesh((i-10)*2.12,t*112-5,dx),ink,.32))
    row(45,i=>curve(34,t=>mesh(t*46-23,i*2.54-5,dx),ink,.32))
   }
   for(const [x,y,s] of [[-8,21,.67],[7,38,.38],[-3,54,1.08],[9,83,.76]])shine(x,y,s,stock)
  })
  art('Shoes on the Wire','#161630',()=>{
   const sky='#161630',cloud='#474096',rose='#f6646c',paper='#fff9df',shade='#c7cae7',ink='#141425'
   // Two lengths of cotton lace cross the cable before dropping into the top eyelets.
   const lace=(d,w=.77)=>{l(d,ink,w+1.05);l(d,paper,w)}
   o(0,51,22,26,cloud)
   o(1,51,17,21,rose)
   row(7,i=>r(-15,57+2.3*i,30,.48+i*.17,cloud))
   o(-2,10,5.6,5.6,Y);o(.1,8.25,5.59,5.56,sky)
   for(const [x,y,s] of [[6,10,.44],[-9,16,.57],[3,6,.23],[-7,5,.16],[8,15,.18],[-10,32,.35],[7,39,.7],[-8,59,.63],[-4,72,.46]])shine(x,y,s,paper)
   l('M-16 18L16 14M-16 20L16 16',cloud,.7)
   const wire='M-16 26L0 29L16 31'
   l(wire,ink,2.38);l(wire,'#888acc',1.01)
   lace('M-1.83 37L-.5 29Q.1 27 1 30L1.65 56',.98)
   lace('M-.4 29C-7 20 -10 30 0 30C9 30 7 22 0 30',1.29)
   lace('M-.6 30L-5 34M.2 30L4 36',.93)
   o(0,30,2.19,1.82,paper,.82,ink);l('M-1 31L.4 28.5',ink,.5)
   // Copper roof tank and lit brownstone windows below the pair.
   for(const [x,y,w] of [[-14,75,7],[-7,83,5],[-2,80,8],[6,76,9]]){
    r(x,y,w,26,ink);r(x,y,w,.72,rose)
    row(5,j=>row(2,i=>r(x+1.4+i*2.1,y+2.33+j*3.55,1.08,1.96,[Y,cloud,rose,cloud][(j+i)%4])))
   }
   p('M5 69L9 66L13 69ZM5.6 69H12.4V74H5.6Z',rose,.56,ink)
   row(4,i=>r(6.65+i*1.53,69.3,.48,4.4,ink))
   l('M7 74L11 77M11 74L7 77M6 74V77M12 74V77',ink,.79)
   function highTop(x,y,scale,angle,d){
    at(x,y,scale,angle,()=>{
     c.scale(d,1)
     p('M-8 -1Q-4 0 -1 -2L.4 -2Q1 -2 1 1L2 6Q3 8 7 9Q10 9 10 13L9 14H-8Q-10 12 -8 7Z',paper,.95,ink)
     p('M-7.6 9Q-3 11 2 9L6 8L9 10L6 12H-8Z',shade,0)
     p('M-8 -1Q-4 -3 -2 -2L-1 -.6Q-4 .7 -8 -1Z',ink,.45,ink)
     l('M-7 .5Q-7 7 -8 10M-2 .2Q-2 6 3 9',ink,.39)
     p('M5 11Q5 8 7 8Q10 8 10 11Z',paper,.58,ink)
     p('M-8.5 10Q-2 11 4 10Q7 10 10 10L10 13Q9 14 4 14H-8Q-9 13 -8.5 10Z',paper,.83,ink)
     l('M-8 12Q-3 13 4 12L10 11.7',ink,.67)
     l('M-6 1V1.8M-6 2.5V3.3M-6 7.7V8.6M-6 9V9.5M7 9V10M8 9V10',ink,.32)
     o(-4.28,5.38,3.19,3.19,Y,.5,ink)
     for(const x of [-5.22,-3.38])o(x,4.62,.37,.76,ink)
     l('M-6 5.9Q-4.5 8.7 -2.58 5.8',ink,.58)
     for(const [u,v] of [[0,0],[.45,1.95],[.98,3.94],[1.53,5.9],[2.87,7.48]]){
      at(u,v,1,-.28,()=>{
       o(-.54,0,.88,.88,ink);lace('M-.4 0L1.77 -.34',.54)
      })
     }
    })
   }
   highTop(-1.83,36,.88,.26,1)
   highTop(1.65,55,.8,-.52,-1)
  })
  art('Hot Streak','#f33b24',()=>{
   const black='#111324',cream='#fff2cc',red='#d52033',sky='#61c4c1'
   maple(cream,'#e8bd86')
   both(()=>{
    r(10.5,-2,2.7,104,black)
    r(8.54,-2,.86,104,red)
   })
   p('M-7 57Q-15 50 -9 39C-8 45 -6 44 -7 38Q-12 29 -6 19C-8 30 2 29 1 36C7 26 -1 22 4 7C3 19 14 20 8 37Q6 43 10 37Q16 48 8 58Z',red,.94,black)
   p('M-5 55C-12 46 -3 42 -6 31Q0 36 -1 43Q7 36 5 24Q11 32 6 42Q4 47 10 43L6 55Z',O,0)
   p('M-5 55Q-6 46 1 40Q-2 48 7 46L6 54Z',lemon,0)
   at(0,57,1,-.41,()=>{
    o(0,0,12.5,12.5,black,.41,black)
    o(.12,.3,11.24,11.17,null,.36,cream)
    o(.35,-1.49,7.28,7.33,cream)
    o(.35,-3.74,2.44,2.31,null,1.62,black)
    o(.35,.96,3.08,2.54,null,1.66,black)
    l('M-9 -2Q-9 -6 -5 -8M4.5 8Q7.5 6.5 8.8 3.75',cream,.81)
   })
   p('M-10 68Q0 74 10 68L7 76L11 78Q0 84 -11 78L-7 76Z',sky,.88,black)
   star(0,76,.67,lemon,-.1)
   both(()=>{o(6,75,.77,.77,black);l('M2 83L4 90L6 84',black,.8)})
   shine(0,92,.63,red);shine(-6,12,.99,black)
  })
  art('Fanfare','#12182b',()=>{
   // Concentric crescent fans are screen printed in warm and cool pairs.
   const shades=['#ffc656','#f87446','#d94e65','#953572','#6865b6','#429bbf','#68d7af','#f4db90']
   row(14,i=>{
    const x=i%2?7:-7
    at(x,8.5*i-4,1,i%2?-.22:.25,()=>{
     for(let j=8;j>=0;j--){
      const s=2.37+j*1.53
      p('M'+pt(-s,1)+'Q'+pt(-.36*s,-s*1.61)+' '+pt(s,1)+'Q'+pt(.62*s,s*1.42)+' '+pt(-s,1)+'Z',shades[(j+i)%8],.48,tar)
     }
     o(0,0,1.47,1.58,tar);o(-.6,-.58,.45,.49,stock)
    })
   })
  })
  art('Butter Club','#eb6a34',()=>{
   const berry='#b32e21',honey='#ee9235',toast='#ab4622',milk='#fff4cd',edge='#512320'
   checks('#f9c967','#f7ae43',5.1)
   r(-15,24,30,52,milk)
   for(const y of [24,74]){r(-15,y,30,2,berry);r(-15,y===24?27:72.6,30,.45,berry)}
   for(const [x,y,s,a] of [[-.77,39,.87,-.35],[1,51,.92,.39],[-1,63,.82,-.27]])at(x,y,s,a,()=>{
    const whole='M-11 6Q-14 -7 -4 -6Q0 -10 5 -6Q14 -6 11 6Q4 2 3 3Q0 5 -3 3Q-8 4 -11 6Z'
    at(.96,.98,1,0,()=>p(whole,berry,1,berry))
    p(whole,honey,.8,edge)
    both(()=>{
     p('M4 -6Q10 -7 10 -3L6 3Q4 2 2 2Z',toast,.72,edge)
     p('M3 -6Q8 -6 9 -4Q7 -2 6 2H2Z',honey,.4,edge)
     l('M6 -4Q7 -5 8 -3M10 -1L9 2',milk,.67)
     p('M11 2L11 5L8 4Z',toast,0)
    })
    p('M-5 -6Q0 -10 5 -6L3 3Q0 5 -3 3Z',honey,.64,edge)
    p('M-4 -2Q0 -4 4 -2L3 3Q0 5 -3 3Z',toast,0)
    l('M-3 -5Q-1 -7 2 -6M-2 -3Q-.5 -4 2 -3.5',milk,.96)
    l('M-2 2Q0 1 2 2',honey,.65)
   })
   for(const [x,y] of [[-7,11],[7,16],[5,8],[-7,84],[7,89],[-4,94]])shine(x,y,.55,milk)
   for(const y of [15,87])at(0,y,1,0,()=>{
    o(0,0,5,5,berry,.6,milk)
    p('M-2 2Q-6 -3 -2 -3Q0 -3 0 -2Q3 -5 4 -2Q5 0 0 4Z',milk,0)
   })
  })
 }
 // Cloth, corner stores and carnival prizes.
 {
 const milk='#fff5da',coal='#181728',denim='#22436d',chili='#d8202c'
 const stitch=(x,y,length,angle,ink)=>at(x,y,1,angle,()=>row(length,i=>r(-.115,i*1.45,.23,.88,ink)))
 function tartan(base,shade,check,thread){
  r(-17,-2,34,105,base)
  for(let i=-2;i<=1;i++){
   const x=i*14+4
   r(x,-1,6,103,shade);r(x-1.4,-1,.44,103,shade);r(x+7,-1,.44,103,shade)
  }
  for(let i=-1;i<=7;i++){
   const y=i*14+6
   r(-16,y,32,6,shade);r(-16,y-1.4,32,.44,shade);r(-16,y+7,32,.44,shade)
   for(let j=-2;j<=1;j++)r(4+j*14,y,6,6,check)
   r(-16,y-4,32,.46,thread);r(-16,y+3,32,.24,base)
  }
  for(let i=-1;i<2;i++){r(i*14-.18,-1,.46,103,thread);r(i*14+7,-1,.24,103,base)}
  row(87,i=>at(-8,-10+i*1.5,1,.37,()=>r(-16,0,48,.13,'#ffffff22')))
 }
 art('Red Flannel',milk,()=>{
  tartan('#da172c','#770f22','#1d1622','#f6e6d1')
  r(-16,81,32,21,milk);stitch(-13,82,18,-1.57,W);r(-12,83,24,.26,coal)
  at(0,90,.7,.12,()=>{
   p('M-3 -5Q2 -4 2 0L8 2Q9 5 4 5H-7L-6 -6Z',chili,.76)
   l('M-6 3H8M-3 -2H1M-2 0H2M0 2H4',C,.73)
  })
  both(()=>o(7,89,.57,.57,coal))
 })
 art('Ace of Hearts','#fff0d2',()=>{
  const rose='#d72f33',gilt='#bc9545',ivory='#fff0d2'
  maple(ivory,'#f3deb1')
  function heart(x,y,s,fill){at(x,y,s,0,()=>p('M0 9C-19 -4 -6 -14 0 -6C6 -14 19 -4 0 9Z',fill,0))}
  for(const [y,a] of [[0,0],[100,Math.PI]])at(0,y,1,a,()=>{
   both(()=>{
    l('M0 3Q10 3 10 14V47M0 5Q8 5 8 13V20Q8 23 5 24Q2 24 4 21',gilt,.4)
    row(15,i=>o(11.44,13+i*2.58,.26,.52,rose))
    l('M7 38Q8 28 2 28Q3 32 6 33Q3 32 2 35Q6 35 7 38Z',denim,.53)
   })
   p('M-5 18H-3.8L-.8 8H1L4 18H5V19H.5V18H1.7L1.2 16H-2L-2.6 18H-1.5V19H-5Z',rose,0)
   p('M-1.6 14.9L-.31 10.6L.85 14.9Z',ivory,0)
   heart(0,24,.38,rose);shine(0,34,.69,gilt)
  })
  ticks(0,50,46,7.92,4.6,gilt)
  heart(0,51,1.13,coal)
  heart(0,50,1.05,rose)
  l('M-6 49Q-7 43 -3 44',ivory,.93)
  shine(5,49,.59,ivory)
 })
 art('Tailor Made',milk,()=>{
  at(0,50,1,.18,()=>row(17,j=>row(8,i=>at(-28+8*i,-63+8*j,1,0,()=>{
   p('M0 0H4L6 -2V0L8 -2V4H4L2 6V4L0 6Z',j===8?chili:coal,0)
  }))))
  at(0,74,1,-.32,()=>{
   r(-17,-2,34,5,chili);stitch(-16,1.7,23,-1.57,milk)
  })
 })
 art('Double Denim',denim,()=>{
  row(88,i=>l('M-15 '+(i*1.4)+'l30 -17','#36587d',.27))
  p('M-16 4L16 21V35L-16 18Z','#688bb1',.54)
  stitch(-14,8,24,-1.08,saffron);stitch(-14,17,24,-1.08,milk)
  at(0,51,1,.11,()=>{
   p('M-11 -12H11V10L0 16L-11 10Z','#345d8b',.97,coal)
   stitch(-10,-10,14,0,saffron);stitch(10,-10,14,0,saffron)
   both(()=>{o(9,-10,1.04,1.04,O,.4);l('M0 14L9 9',Y,.29)})
   l('M-10 3Q-4 2 0 8Q5 2 10 3',saffron,.57)
   r(9,-6,3,6,chili);r(10,-5,1,2,milk)
   star(-1,-4,1.25,Y,-.24)
  })
  p('M-15 93L15 82V105H-15Z','#5279a1',.73)
  stitch(-14,94,21,-1.92,Y)
 })
 art('Picnic Raid','#ffe8bc',()=>{
  const pop='#ef453a',pith='#fff5c5',rind='#256948',grass='#8dbf31'
  row(18,j=>{
   const y=j*6-2
   if(!(j%2))r(-15,y,30,6,'#f8ada1')
   for(const x of [-10,2])r(x,y,6,6,j%2?'#f8ada1':'#ee655b')
  })
  for(const [x,y,a] of [[0,36,.31],[-1,57,-.34]])at(x,y,1,a,()=>{
   p('M-12 0H12A12 12 0 0 1 -12 0Z',rind,.9,coal)
   p('M-11 0H11A11 11 0 0 1 -11 0Z',grass,0)
   p('M-10.1 0H10.1A10.1 10.1 0 0 1 -10.1 0Z',pith,0)
   p('M-9.35 0H9.35A9.35 9.35 0 0 1 -9.35 0Z',pop,0)
   for(const [a,b] of [[-6,2],[-3,4],[.3,6],[3,4],[6,2],[0,1.7]])at(a,b,1,-a*.2,()=>p('M0 -1.1Q1.3 1.3 0 1.3Q-1.3 1.3 0 -1.1Z',coal,0))
   l('M-9 0H9',coal,.48)
  })
  for(const [x,y,a] of [[-2,8,2.64],[4,19,-2.96],[1,29,3.87],[-7,50,1.25],[6,50,1.92],[0,75,.46],[4,85,.04],[2,95,-.75]])at(x,y,.79,a,()=>{
   o(0,2.65,1.62,2.2,coal);o(0,-.26,1.25,1.2,coal);o(0,-2.6,1.89,1.72,coal)
   both(()=>{
    l('M1 -3L2 -5L3 -5M1 -1L3 -2L3 -3M1 0H3L4 1M1 1L3 2L3 4',coal,.44)
    o(.71,-2.94,.48,.47,pith)
   })
   l('M-1 3Q0 3.62 1 3',pith,.36)
  })
 })
 art('Window Seat','#aad6cb',()=>{
  o(7,31,9.2,9.2,milk);towers(56,'#56847d','#e8e8b0')
  p('M-16 43L0 35V90H-16Z',W,0)
  row(12,i=>r(-12,45+i*3,10,.65,O))
  r(-15,71,33,32,coal);both(()=>{r(10,-1,3,102,coal);r(9,2,.44,70,milk)})
  r(-14,24,28,2,coal);r(-1,0,2,25,coal)
  // A cat looking through the glass, with its tail over the sill.
  p('M-8 72Q-7 62 -4 58Q-9 54 -7 45L-3 49L2 48L6 43L6 53Q5 57 2 58Q7 63 7 72Z',coal,0)
  l('M1 58L-4 59',R,1.42);l('M-15 73H15',C,.68)
  l('M4 70C18 79 -10 83 -4 90T3 88',coal,3.21)
  r(-15,75,30,27,'#9f5d47');l('M4 70C18 79 -10 83 -4 90T3 88',coal,3.21)
  gull(2,33,.61);gull(-3,31,.43)
 })
 art('Night Fare','#17152c',()=>{
  const neon='#f15b98'
  o(-3,23,11,11,neon);towers(34,denim,A);towers(51,coal,Y)
  both(()=>row(9,i=>l('M13 '+(54+i*6)+'l-3 4',i%3?A:neon,.56)))
  p('M-12 60V47L-9 45L-6 36H6L9 45L12 47V60Z',Y,.84)
  p('M-7 45L-5 38H5L7 45Z',denim,.7)
  r(-3,33,6,3,Y);r(-5,52,10,5,coal)
  row(3,i=>r(-4,53+i*1.2,8,.38,C))
  both(()=>{o(8.6,54,2.79,2.79,milk,1);shine(9,54,1);r(7,60,4,4,coal)})
  row(6,i=>row(2,j=>r(-12+i*4+j*2,47+2*j,2,2,coal)))
  row(16,i=>r(-8+7*Math.sin(i*7),65+i*2,4+i%4,.6+i%3*.3,[Y,neon,A][i%3]))
  l('M-6 69L-12 99M5 69L10 100',neon,.42)
 })
 art('Manhole Club','#d6bc91',()=>{
  maple('#dab983','#c8a671')
  for(const k of [0,1])at(0,100*k,1,k*Math.PI,()=>{
   row(8,i=>l('M-10 '+(5+2.23*i)+'q7 -4 10 0t10 0',coal,.44))
   both(()=>{r(10,22,.57,25,coal);r(8,23,.29,17,coal)})
   star(0,30,.83,coal)
  })
  o(0,50,12.2,12.2,coal,.74)
  ticks(0,50,44,10,2,milk)
  for(const size of [9,8.3,6])o(0,50,size,size,null,.29,milk)
  row(10,i=>at(0,50,1,i*.628,()=>r(-.31,6,.62,2,milk)))
  for(const s of [-1,1])o(2.3*s,48,.69,1.26,milk)
  smile(0,51,.65,milk)
 })
 art('Bodega Bloom','#efe3bc',()=>{
  const coral='#e04836'
  row(6,i=>r(-15+i*5,0,5,29,i%2?milk:coral))
  row(6,i=>o(-12.5+i*5,29,2.5,3.3,i%2?milk:coral,.46))
  at(0,55,1,-.14,()=>{
   p('M-8 5H9L5 28H-5Z',T,.81)
   l('M0 5L-8 -9M1 4L7 -14M0 5L-2 -15',G,.91)
   for(const [x,y,s,f] of [[-6,-8,.78,O],[6,-12,.85,Y],[-2,-16,.83,R],[3,-4,.72,P]])petal(x,y,s,f,K)
   p('M-9 -5L7 10L1 17ZM8 -6L-5 13L0 21Z',milk,.68)
   o(0,11,2.3,2.3,coral,.53);l('M-3 11H3',K,.6)
  })
  row(5,i=>r(-15,86+i*2.14,30,.77,coral))
 })
 art('Fire Escape','#ff7544',()=>{
  row(32,i=>r(-14,3*i,28,.28,'#c74d38'))
  for(const x of [-7,6])for(const y of [12,40,70]){
   r(x-4,y,8,18,coal);r(x-3,y+2,6,15,y===40&&x<0?Y:'#714371');r(x-4,y+7,8,1,coal)
   r(x-5,y+18,10,1.5,milk)
  }
  for(let i=0;i<3;i++)at(0,29+i*30,1,0,()=>{
   if(i%2)c.scale(-1,1)
   row(14,j=>r(-13+2*j,-8,.45,10,coal));r(-15,-8,30,.84,coal);r(-15,0,30,2,coal)
   l('M-12 1L11 30M-12 -8L11 21',coal,1.2)
   row(13,j=>r(-12+1.85*j,-8+j*2.3,.57,9,coal))
  })
  o(4,6,3.51,3.51,C);gull(-4,9,.84)
 })
 art('Train Token','#1c675d',()=>{
  const gold='#ecc566'
  for(let i=0;i<4;i++){
   const x=-10+i*6
   l('M'+x+' 0v22l14 14v26l-13 13v26',[flame,C,Y,A][i],1.77)
   row(5,j=>o(x,4+j*4,.8,.8,milk,.39))
   row(4,j=>o(x+1,81+j*4,.8,.8,milk,.39))
  }
  o(0,50,12,12,gold,.83);o(0,50,10,10,null,.66,W)
  ticks(0,50,40,8.3,1,W)
  p('M-6 45H-3L0 49L3 45H6L1.6 51V56H-1.6V51Z',coal,.34)
 })
 art('Salt Twist','#113b56',()=>{
  for(let j=0;j<3;j++)at(0,16+34*j,.95,j===1?-.34:.25,()=>{
   const loop='M-7 6C15 -6 5 -15 1 -7S-5 10 -10 3S-7 -13 -3 -8S1 5 8 6C18 8 -1 14 -7 6Z'
   l(loop,coal,5.43);l(loop,'#b95925',4.1);l(loop,O,2.93)
   row(14,i=>o(9*Math.sin(i*4),i%2?7:-5+.82*i,.38,.58,milk))
  })
  both(()=>row(6,i=>shine(10,31+i*7,.29,Y)))
 })
 art('Bagel Day','#ef642d',()=>{
  row(9,i=>at(0,4+i*12,1,-.17,()=>row(6,j=>r(-16+j*6,0,3,3,milk))))
  at(0,52,1,-.32,()=>{
   o(0,7,12,7,W,.87);o(0,5,12,6,O,.68)
   p('M-12 5L-9 -1L-5 2L0 -5L7 -2L14 1L8 6L1 4L-6 9Z',G,.76)
   o(0,0,12,6,R,.73);o(0,-2,11,5,milk,.62)
   o(0,-7,12,8,'#ea9541',.78);o(-1,-9,3,1.79,W,.59)
   row(18,i=>at(7.7*Math.sin(i*7),-7+4.72*Math.cos(i*7),1,i,()=>o(0,0,.38,.89,i%2?C:K)))
  })
  both(()=>star(8,69,.54,milk))
 })
 art('Dumpling Steam','#c93526',()=>{
  row(8,i=>l('M'+(-17+4*i)+' 0q8 9 0 21t0 20',C,.51))
  o(0,52,12.6,16.4,Y,1)
  for(const [x,y,a] of [[-5,46,-.31],[6,48,.32],[-1,57,-.18]])at(x,y,.86,a,()=>{
   p('M-7 3Q-9 0 -6 -2Q-7 -5 -3 -5Q-1 -8 1 -5Q6 -6 6 -2Q11 3 4 5Q-5 7 -7 3Z',milk,.84)
   l('M-5 -3L-2 -1M-2 -5L0 -2M3 -4L2 -2',W,.57)
   both(()=>o(2,1,.64,.91,coal));smile(0,2,.32)
  })
  both(()=>l('M-3 70L6 104',Y,1.5));star(0,88,.8,Y)
 })
 art('Soda Fountain','#ff588c',()=>{
  // A fizzy soda jerk. The cherry sits above the sundae, below the front trucks.
  const cream='#fff2ca',blue='#66ebd8',pink='#ff588c',red='#e8233f',cola='#5d2636',ink='#241932'
  checks(ink,cream,4.5)
  p('M-16 7Q0 22 16 7V93Q0 78 -16 93Z',blue,1.1,ink)
  p('M-16 14Q0 28 16 14V86Q0 72 -16 86Z',pink,.85,ink)
  for(const [x,y,s] of [[-9,24,1.6],[10,26,1.1],[-10,35,2],[7,42,.9],[-10,66,1.7],[9,71,2.3],[-7,74,.83],[2,20,1]]){
   o(x,y,s,s,null,.37,cream);o(x-s*.31,y-s*.38,s*.19,s*.19,cream)
  }
  for(const [x,y,s] of [[6,31,.64],[-6,29,.53],[11,58,.54],[-11,57,.61],[-8,70,.33]])shine(x,y,s,cream)
  for(const y of [8,92])star(0,y,1.05,red,-.18)
  const straw='M3 47L7 33L14 30'
  l(straw,ink,3.65);l(straw,cream,2.26)
  row(5,i=>at(6.9-i*.84,34+i*3,1,.31,()=>l('M-.7 .5L.7 -.5',red,1.01)))
  l('M9 31V33M12 30V31',red,1.12)
  p('M-3 64L-2 70Q-1 73 -7 74L-8 76H8L7 74Q1 73 2 70L3 64Z',blue,.91,ink)
  l('M-.4 69V72M-5 74H2',cream,.56)
  p('M-11 48Q-9 66 0 68Q9 66 11 48Z',cream,1,ink)
  p('M-8.7 48Q-7 64 0 65Q7 64 8.7 48Z',red,0)
  both(()=>l('M6.7 54Q6 59 4 61',pink,.74))
  at(.2,56,1,-.11,()=>{
   both(()=>{o(3,-.5,1.18,2.37,ink);o(2.8,-1.3,.37,.63,cream)})
   p('M-3.3 3Q0 4 3.3 2Q2 7 0 6.7Q-2 6.4 -3.3 3Z',ink,.65,ink)
   p('M-1.1 5.6Q0 4.3 1.7 5Q.4 7 -1.1 5.6Z',pink,0)
  })
  p('M-11 47H11Q14 47 11 51H-11Q-14 47 -11 47Z',blue,.83,ink)
  p('M-10 44Q-11 37 -4 38Q-5 34 -1 33Q5 33 5 39Q11 38 10 46Z',cream,.84,ink)
  p('M-11 45Q-7 40 -2 42Q3 44 7 40Q12 40 11 46V49Q8 53 7 48Q6 45 3 48Q0 50 -3 48Q-5 45 -6 51Q-7 55 -10 52V48Q-13 47 -11 45Z',cola,.85,ink)
  l('M-9 45L-7 44M-8 49V51M7 43L9 44',cream,.55)
  l('M-4 45L-2 46M2 45L4 44',pink,.77)
  l('M-3 38Q1 40 4 37',pink,.6)
  o(-2,33,3.75,3.65,red,.78,ink);o(-3.6,32,.88,1,cream)
  l('M-2 32Q0 26 5 27',ink,.77)
  p('M0 28Q-5 29 -5 25Q-1 24 0 28Z',blue,.6,ink)
 })
 art('Lucky Strike',chili,()=>{
  rays(0,60,13,O)
  both(()=>{l('M3 0L5 43M10 0L9 43',milk,.6)})
  for(const j of [-1,1,0])at(6.65*j,39+Math.abs(j)*1.4,1,.49*j,()=>{
   p('M-2 14C-5 10 -4 6 -2 2S-3 -8 -2 -10Q0 -13 2 -10C3 -8 0 -3 2 2S5 11 2 14Z',milk,.79)
   l('M-1.12 -5H1.11M-1 -3H1',R,1.22)
  })
  o(0,57,10.4,10.4,B,1);o(-1.1,55.9,8.46,8.3,'#548ce5')
  l('M-7 59Q-9 54 -5 51',milk,.74)
  for(const [a,b] of [[1,51],[4.5,53],[.3,56]])o(a,b,1.52,1.46,K)
  both(()=>{star(9,68,.61,milk);l('M2 105L5 69L9 101Z',milk,.55)})
 })
 art('Instant Summer',T,()=>{
  bands([T,'#056365'],5,.35)
  at(0,56,1,.18,()=>{
   p('M-10 -8H10V14H-10Z',milk,.67);r(-8,-7,16,17,O)
   o(2,1,5,5,Y);p('M-8 2H8V10H-8Z',B,0)
   row(4,i=>r(-2+i*.78,3+i*1.47,9-i, .5,milk))
   l('M-6 10Q-3 5 -4 0Q-7 0 -8 3M-4 0Q-4 -3 0 -3M-4 0Q-6 -3 -8 -2M-4 0Q-1 -1 -1 2',K,.76)
  })
  at(0,39,1,-.13,()=>{
   p('M-11 9V-7H-7L-6 -10H5L7 -7H11V9Z',milk,1.17)
   r(-10.45,-1,20.9,7,K);r(-9,-5,4,2,R);r(6,-5,3,2,K)
   for(const [size,col] of [[6.8,K],[5.9,A],[5.2,K],[3.9,T],[2.7,K]])o(0,0,size,size,col)
   o(-2,-1,1.63,1.63,milk)
  })
  shine(-8,27,.83);shine(7,72,.66);star(0,89,.88,Y)
 })
 art('Diner Special','#f3dbaf',()=>{
  const amber='#eb8f32',crust='#702b1d',mapleRed='#ba331f',duck='#489393'
  checks(duck,'#89cbba',5)
  o(0,49,15,24,coal);o(0,48,14.62,23.8,milk)
  o(0,48,13.58,22.7,null,.46,duck)
  o(0,48,12.68,21.92,null,.36,duck)
  o(0,60,11.64,4.12,crust,.66)
  for(const k of [4,3,2,1,0]){
   const y=40+4.4*k,x=[-.5,.33,.8,-.52,0][k]
   at(x,y,1,0,()=>{
    p('M-10 0C-10 -5 10 -5 10 0V2C10 7 -10 7 -10 2Z','#ffbd57',.56,crust)
    o(0,0,10,3.64,amber,.56,crust)
    l('M-8 3.1Q-6 4 -4 4M5 4L7 3.5',milk,.65)
   })
  }
  p('M-9 41Q-8 39 -4 39L6 38Q9 38 8 42C6 42 8 48 6 48C3 48 7 41 2 43C-1 44 2 54 -1 54C-4 54 -1 44 -4 43Q-5 43 -5 47Q-8 47 -7 43Z',mapleRed,.45,crust)
  p('M-4 37L-1 35L4 37V39L1 41L-4 39Z',Y,.54,crust)
  p('M-4 37L-1 35L4 37L1 39Z',milk,.38,crust)
  for(const [x,y] of [[-5,34],[4,33],[0,31],[3,65],[-1,64.5],[-6,64]]){
   o(x,y,1.94,1.83,denim,.45,coal);o(x-.48,y-.5,.76,.61,A);o(x+.5,y+.45,.52,.54,coal)
  }
  for(const y of [12,87])at(0,y,1,-.23,()=>{
   o(0,0,7.2,7.2,mapleRed,.68,milk)
   both(()=>l('M4 -4L-4 4',milk,.83))
   l('M-5 -2L-3 -4M-6 -3L-4 -5M-7 -4L-5 -6',milk,.63)
   o(4,-4,1.32,1.56,milk)
  })
 })
 art('Double Luck','#122e30',()=>{
  const brass='#f5b951',bright='#ffe9ae',pine='#174436',leaf='#81b54a'
  row(3,i=>o(0,49,11-i*1.6,42-i*2.8,null,.22,brass))
  const clover=(x,y,s)=>at(x,y,s,.17,()=>{
   row(4,i=>at(0,0,1,i*Math.PI/2,()=>{
    p('M0 0Q-8 -5 -4 -8Q-2 -10 0 -7Q2 -10 4 -8Q8 -5 0 0Z',leaf,.52)
    l('M0 -1L0 -6',pine,.46)
   }))
   o(0,0,1,1,brass)
  })
  clover(0,13,.85);clover(0,87,.85)
  const horseshoe=(x,y,ang)=>at(x,y,1,ang,()=>{
   p('M-11 -12H-5V-8C-10 6 -2 8 0 8C5 8 8 3 5 -8V-12H11V-8C15 8 7 13 0 13C-8 13 -14 7 -11 -8Z',brass,1)
   l('M-9 -8C-13 8 -5 11 0 11C5 11 13 8 9 -8',W,.52)
   both(()=>{
    p('M5 -12H11V-9H5Z',bright,.64)
    l('M6 -7Q9 5 4 8',bright,.62)
    for(const [x,y] of [[8.4,-5],[8.9,0],[8.1,5],[5,9]])o(x,y,.92,.92,K,.21,bright)
   })
  })
  horseshoe(-1,40,-.27);horseshoe(1,60,Math.PI-.23)
  both(()=>p('M0 50Q5 44 12 45Q9 49 4 50Q9 49 11 54Q4 55 0 50Z',leaf,.57))
  petal(0,50,.61,R,brass)
  for(const [x,y] of [[-10,20],[10,26],[1,34],[-1,66],[10,77],[-9,72]])shine(x,y,.67,bright)
 })
 art('Borrowed Time',coal,()=>{
  stars('#b98568');ticks(0,49,72,11,3.55,'#c19962')
  for(const k of [0,1])at(0,k*100,1,Math.PI*k,()=>{
   p('M-8 33C-8 47 -1 45 -1 50H1C1 45 8 46 8 33Z','#9fdacd',.8)
   p('M-5 39H5L0 49Z','#eb9855',.39)
   p('M-9 30H9V34H-9Z',Y,.8)
   l('M-8 32H7M-6 34Q-5 44 -2 44',milk,.58)
   both(()=>{l('M9 34V50',C,.43);l('M8 30L2 26',Y,.4)})
   scroll(11,C)
  })
  p('M-7 66L0 59L7 66Z',O,.45);l('M0 47V60',O,.47);shine(4,36,.51)
 })
 art('Rink Angel','#162e4b',()=>{
  const red='#e74647',rose='#ff8b9d',cream='#fff3c4',gray='#7793b5',blue='#23354b'
  for(const [i,col] of [rose,red,Y,A,T].entries()){
   const x=i*2.34
   l('M'+(x-7)+' -1V25Q'+(x-7)+' 29 '+(x-3)+' 35L'+(x+1)+' 42V58Q'+(x+1)+' 64 '+(x-5)+' 69L'+(x-11)+' 75V107',col,2.55)
  }
  ticks(0,49,48,15.3,6.5,cream)
  o(0,49,15.35,15.29,rose,.73,cream)
  at(.53,50,.981,-.24,()=>{
   p('M-7 -13H0Q0 -4 7 -2Q12 -.2 10 5H-7Z',cream,.83,coal)
   p('M-7 -12H-4L-4 -2L-7 -.4Z',A,0)
   p('M-7 -2Q-14 -6 -12 -14L-9 -12Q-8 -16 -4 -18Q-3 -9 -1 -8Q-2 -3 -7 -2Z',Y,.64,coal)
   l('M-9 -12Q-10 -9 -6 -7M-7 -13Q-7 -10 -4 -9',coal,.49)
   l('M-2 -11L1 -11M-2 -9L1.7 -9M-1 -7L2 -7M0 -5L3.6 -5',red,.93)
   p('M-7 3H10V5H-7Z',red,.51,coal)
   l('M-4 5H7V7H-4Z',coal,1)
   star(-3,-2,.57,red,-.21)
   for(const x of [-4,6]){
    o(x,8,3.1,3.19,Y,.76);o(x,8,1.61,1.61,red,.51);o(x,8,.61,.61,cream)
   }
   o(9.5,5.8,1.35,1.28,gray,.5)
  })
  at(-2,29,1,-.24,()=>{o(0,0,8,2.34,null,1.45,coal);o(0,0,7.97,2.28,null,.98,Y)})
  for(const [x,y,s] of [[8,11,.83],[-9,17,.49],[8,33,.72],[-10,63,.52],[7,79,.67],[8,93,.65],[-4,87,.65]])shine(x,y,s,cream)
 })
 art('Paper Flight','#ffdfbc',()=>{
  o(3,39,12,12,'#e44337');ripple(69,'#9c6a47',milk)
  p('M-12 43L-9 36L-10 33L-6 41L0 47L11 43L2 53L-7 49L-10 39Z',milk,.55)
  p('M-8 46L9 26L2 51Z',milk,.57)
  p('M-8 46L11 64L2 50Z',milk,.56)
  p('M-4 46L4 35L0 49Z',T,.36)
  l('M-5 48L4 56M-8 46L2 50M-9 37L-7 39',coal,.28)
  both(()=>row(5,i=>at(9,12+1.1*i,1,0,()=>l('M-5 0H7',W,.4))))
  gull(-5,26,.74);gull(4,69,.53)
 })
 art('Rat King','#30234c',()=>{
  const fur='#ad6949',pink='#ff9c90',shirt='#86b4e8'
  rays(0,47,16,'#5d397a')
  for(const y of [11,90]){
   o(0,y,6.7,6.7,K,.53,Y)
   for(const rad of [4.9,5.7])o(0,y,rad,rad,null,.19,F)
   o(0,y,2.5,2.5,Y);o(0,y,.64,.64,K)
  }
  o(0,49,15,19,'#f45545',.75,Y)
  p('M-14 72Q-9 54 0 54Q12 53 14 71Q2 79 -14 72Z',shirt,1)
  p('M-4 54L-8 59L-4 59L-6 61L-2 64L6 59L4 58L8 57L5 53Z',shirt,.74)
  for(const col of [K,Y])l('M-6 58Q-6 67 0 68Q6 67 7 57',col,col===K?1.9:1)
  o(0,68,2.8,2.8,Y,.68);l('M-.9 69.5V66.5H.2Q2.5 67.3 .1 68L1.1 69.5M-.8 68H.2',K,.7)
  p('M-10 44Q-9 46 -6 43C-2 31 9 37 8 47Q7 53 2 54L-2 57L-3 54Q-8 53 -7 49Z',fur,.88)
  p('M5 44C6 35 14 38 13 45Q12 51 6 48',pink,.84)
  l('M7 45Q8 42 10 43M-11 46Q-13 45 -15 46M-10 48L-14 50M-4 43Q-3 45 -2 43M1 42Q2 44 3 42M-6 49Q-5 51 -2 50',K,.5)
  o(-10,44,1.52,1.4,K);o(-10.5,43.45,.37,.37,C)
  p('M-6 49L-3.3 50L-4 52L-6.7 51Z',C,.46)
  at(2,36,1,.18,()=>{
   p('M-5 1L-6 -6L-2 -3L0 -9L2 -3L6 -6L5 1Q0 -1 -5 1Z',Y,.9)
   for(const x of [-6,0,6])o(x,x?-6:-9,1,1,Y,.5)
   o(0,-2.2,1.3,1.3,R,.47)
  })
  at(-10,55,1,-.4,()=>{
   p('M-2 1H2L1 16H-1Z',K,.46)
   o(0,0,3.2,3.7,'#77748e',.8)
   row(4,i=>l('M-2 '+(i-1.6)+'h4',K,.32));l('M-3 0H3M-1 5H1',C,.55)
   o(0,9,2.65,2,fur,.75)
  })
  shine(-8,35,.9);shine(9,54,.6);shine(6,66,.4)
 })
 art('Dominoes','#054e46',()=>{
  const red='#f3503e',jade='#0fa184'
  row(2,j=>row(5,k=>at(0,j?87+k*4:13-k*4,1,-.34,()=>{
   row(9,i=>r(i*4-17,0,4.07,4.07,(k+i)%2?K:C))
  })))
  rays(0,49,11,'#117960')
  o(0,48,13,16,red,.68,C)
  const bone=(x,y,angle,a,b,col,ink)=>at(x,y,1,angle,()=>{
   const d='M-5 -14H5Q7 -14 7 -12V12Q7 14 5 14H-5Q-7 14 -7 12V-12Q-7 -14 -5 -14Z'
   at(.8,1.6,1,0,()=>p(d,jade,.86))
   p(d,col,.8);l('M-6 0H6',ink,.59)
   o(0,0,.74,.74,Y,.32)
   for(const [y,n] of [[-7,a],[7,b]]){
    if(n%2)o(0,y,1.5,1.5,ink)
    if(n>=2)both(()=>{o(3.4,y-3.7,1.5,1.5,ink);if(n>=4)o(3.4,y+3.7,1.5,1.5,ink);if(n===6)o(3.4,y,1.5,1.5,ink)})
   }
  })
  bone(-3,39,.34,5,6,C,K);bone(3,60,-.33,6,1,K,C)
  star(8,30,.8,Y,.4);star(-8,68,.86,Y,-.1)
  shine(-9,57,.56);shine(9,40,.57);shine(1,79,.8)
 })
 art('Claw Club',milk,()=>{
  for(const y of [0,79])row(5,i=>r(-16,y+5*i,32,2.4,'#266170'))
  o(0,50,15,21,'#99dad1',.8)
  both(()=>{
   l('M1 44C4 38 0 26 8 29M3 51Q11 51 9 42',K,.75)
   l('M4 50Q10 50 9 43',chili,1.34)
   p('M9 45C4 45 4 35 8 34L9 39L12 35Q15 40 9 45Z',R,.78)
   l('M7 38L7 41',C,.61)
   for(let i=0;i<3;i++)at(4,52+i*3,1,.2,()=>l('M0 0L5 0L6 2',K,.87))
   o(2.32,66,2.67,3.7,R,.85)
  })
  p('M-3 64C-4 58 -9 43 0 43S4 59 3 64Z',R,.91)
  both(()=>o(2,48,.7,1.17,K));smile(0,50,.46)
  for(let i=0;i<3;i++)at(0,55+3*i,1-.1*i,0,()=>l('M-4 0Q0 2 4 0',K,.61))
  star(0,75,.75,Y);shine(-8,62,.52,milk);shine(-8,32,.49,milk)
 })
 }
 function paint(ctx,i){
  const prior=c
  c=ctx
  c.lineJoin=c.lineCap='round'
  c.save()
  try{prints[i]()}finally{c.restore();c=prior}
 }
 // Slot numbers are stable across ride saves. Bump the edition only
 // when that print changes so a review always refers to the art seen.
 const editions=names.map(()=>1)
 for(const slot of [6,7,9,10,15,19,20,21,23,24,25,28,29,31,32,33,34,36,37,40,41,42,46,48,52,53,55,56,57,58,65,69,70,71,72,75,85,86,88,90,91,92,93,96,99,100])editions[slot-1]=2
 for(const slot of [7,23,24,25,28,29,31,32,40,42,46,52,53,56,71,72,91,100,101,103,104,105,106,107,108,109,110,112,115,117,118,120,121,122,123,124,125,128,130,132,134,135,136,141,144,145,149,150,153,158,159,161,163,164,165,167,169,172,173,175,177,180,190,193,194,196,198,199])editions[slot-1]++
 for(const slot of [23,25,28,29,42,52,56,71,72,103,104,105,109,110,112,118,120,123,124,125,136,145,150,161,169,172,190,194,198,199])editions[slot-1]++
 for(const slot of [42,52,72,103,104,110,112,145,150,161,172])editions[slot-1]++
 for(const slot of [103,110,150,190])editions[slot-1]++
 return {names,paint,editions}
})()
