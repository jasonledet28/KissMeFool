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
  art('Hot Dog Run',sun,()=>{
   // A racing pennant with a runaway dachshund down the long axis.
   row(12,i=>at(i*2.5-15,0,1,.058,()=>{r(0,3+i*7%17,.44,90-i%3*5,pumpkin)}))
   for(const y of [9,87])row(3,j=>row(6,i=>r(-13+i*5+j%2*2.5,y+2.5*j,2.54,2.54,K)))
   at(0,49,1,-1.38,()=>{
    ribbon('M-12 -4Q-18 -7 -18 -10Q-20 -11 -21 -6',1.7,rice)
    const fur='#ad5228'
    p('M-14 0Q-15 -5 -9 -5H6L10 -11L17 -6L21 -5Q23 2 14 0L12 3L18 6L22 5Q26 6 23 9L16 10L8 6L-7 5L-16 9L-22 6Q-25 3 -21 3L-16 5Z',fur,1)
    p('M12 -10Q-1 -13 -4 -9Q-5 -4 7 -6Z',K,.7)
    p('M16 0L19 0Q20 5 18 4Q16 2 16 0Z',pumpkin,.5)
    o(15,-6,2,2,rice,.58);o(15.4,-6,1,1,K);o(21,-4,2,2,K)
    ribbon('M8 -6L12 2',2,teal)
    l('M-8 -2L3 -2',sun,.6);hatch(-10,4,8,.95,1.8)
   })
   l('M-9 62L-11 76M-4 69L-5 84M5 73L3 86M9 67L10 76',K,1)
   star(5,22,.83,rice,.4)
  })
  art('Goldfish Taxi',night,()=>{
   flecks(foam);o(-3,44,17,23,teal)
   for(const y of [11,84])row(3,j=>row(6,i=>r(-15+5*i+j%2*2.5,y+2.5*j,2.58,2.54,sun)))
   p('M-5 54Q-16 40 -16 25Q-4 26 -3 38L6 51Q9 65 15 67Q8 76 2 63Q1 75 -13 84Q-4 68 -12 64Z',pumpkin,.8)
   row(4,i=>at(-i,0,1,0,()=>l('M3 54Q8 66 12 68M2 58Q0 68 -7 76',sun,.53)))
   p('M-7 52Q-14 36 4 30Q13 28 11 41Q9 44 12 44Q8 55 -3 59Z',sun,.95)
   o(5,37,4.47,5.13,rice,.83);o(5.8,37,2.64,3.38,K);o(7,36,1,.8,rice)
   l('M3 44Q6 47 10 44M0 42Q-5 43 -4 37',K,.73)
   row(3,j=>row(3,i=>at(-2+i*3,47+j*3,1,-.45,()=>l('M-1 0Q0 2 1 0',pumpkin,.6))))
   p('M-3 49Q-10 44 -14 57Q-8 53 -5 57Z',pumpkin,.74)
   for(const [x,y,d] of [[6,27,2],[10,22,1],[9,62,1.3],[2,76,2.4],[-4,26,2.8]])o(x,y,d,d,null,.47,rice)
   shine(0,94,.59,sun)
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
   flecks(maple,26);wheel(0,14,25,6,4,maple)
   o(0,14,5,5,rice);o(2,12,4,4,K)
   const path='M-5 87C34 62 -26 59 -4 44S11 19 -4 30'
   l(path,maple,7.5);l(path,K,6.61)
   row(5,i=>at(0,0,1,0,()=>{c.translate(i*.86-1.72,0);l(path,maple,.33)}))
   row(7,i=>at(6,60+i*1.2,1,.67,()=>l('M-6 0H1',rice,.4)))
   p('M-1 26Q-10 25 -10 37L-6 41L1 36L1 32Z',rice,.72)
   o(-6.3,32,1,1,K);l('M-7 39Q-4 42 -9 46L-7 48M-9 46L-12 47',pumpkin,.78)
   at(4,52,.66,0,()=>petal(0,0,1,pumpkin,rice))
   stalk(-4,79,.85,-.27,maple)
   slit(0,92,1.18,pumpkin,maple);shine(8,40,.95,maple)
  })
  art('Big Beak',foam,()=>{
   o(2,32,15,15,sun)
   both(()=>{stalk(10,36,1.42,-.2,pine);stalk(12,78,1.62,.3,pine)})
   p('M-14 47Q-13 32 -5 31Q6 30 4 52Q10 63 9 88L-14 85Z',night,0)
   p('M-8 39Q0 31 2 42L4 62Q-6 58 -8 39Z',rice,0)
   p('M-2 32Q17 25 12 62Q10 48 0 46Q-4 44 -2 32Z',sun,.8)
   p('M6 32Q9 36 7 49L4 47L1 32Z',pumpkin,0)
   p('M8 49Q11 46 12 41L13 63Z',night,.65);l('M0 42Q10 40 12 54',K,.82)
   o(-6,38,3,3,teal);o(-6,38,1.93,1.93,K);o(-5.3,37,.62,.62,rice)
   hatch(-8,73,6,1.42,5,foam,.1)
   stalk(-5,101,1.56,.76,pine);petal(-6,83,.96,pumpkin,rice)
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
  art('Vampire','#bd2429',()=>{
   const blush='#ffc296'
   o(0,37,17,23,blush)
   p('M-13 70Q0 38 13 58L18 102H-16Z',K,.51)
   p('M-12 35Q-12 21 0 26Q11 22 11 37L7 52L0 59L-8 52Z',rice,.93)
   both(()=>{
    p('M0 38Q5 29 10 34L8 44L16 21H6L5 18L0 24Z',K,0)
    p('M2 43L10 38Q7 46 2 43Z',K,.59)
    o(5,42,.82,1.4,pumpkin)
    p('M3 53L16 43L12 62L1 85L9 56Z',K,.54)
    l('M12 51L9 54L10 59L3 69M12 58L4 71',R,.65)
    hatch(5,49,4,.68,1.56,K,-.44)
   })
   p('M-6 50L6 48L0 54Z',R,.58)
   both(()=>p('M2 50L4 49L3 56Z',rice,.44))
   o(3,58,.68,1.27,pumpkin)
   shine(0,87,1.43,pumpkin)
   wheel(0,11,18,3,4,K);slit(0,11,1,rice)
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
  art('Bandage',pine,()=>{
   o(0,49,14,34,K)
   function wrap(y,a,width=9){
    at(0,y,1,a,()=>{
     const h=width*.5
     p('M-14 '+(-h)+'H13V'+h+'Q-1 '+(h-1)+' -14 '+h+'Z',rice,.73)
     hatch(-12,h-.82,7,.8,2.31,plum)
     l('M-3 -1Q4 1 11 0M5 2L12 1',maple,.43)
    })
   }
   for(let i=0;i<6;i++)wrap(4+i*6.55,i%2?.19:-.16)
   row(7,i=>wrap(57+i*6.79,i%2?-.29:.32))
   both(()=>{o(5.6,45.4,4.1,4.4,sun);o(4.6,45.6,2.44,3.24,K);o(4,44,.72,.84,rice)})
   wrap(36,-.16);wrap(54,-.13)
   ribbon('M-13 69Q6 57 12 76Q14 92 -10 88',4,pumpkin)
   l('M-14 69Q6 57 12 76Q14 92 -10 88',rice,.44)
   slit(0,12,1.35,sun)
  })
  art('Haunted House','#9775bd',()=>{
   o(-2,31,15,15,sun);flecks(rice)
   for(const y of [2,7,13,57,61])at(-3,y,.9,-.12,()=>l('M-13 0Q-6 -5 -3 -1Q0 -6 4 -3L14 0Z',plum,.81))
   p('M-15 96V70L-9 65L-8 42L-12 44L-4 20L4 43L1 42L2 49L7 35L6 25L10 24V41L15 55L11 53L15 90Z',K,.72)
   for(const [x,y] of [[-5,35],[-5,47],[-5,56],[6,50],[7,58]]){
    at(x,y,1,-.17,()=>{r(-1.76,-3,3.52,6,sun);l('M0 -3V4M-2 -1H2',K,.58)})
   }
   p('M-3 72V65Q0 59 3 64V71Z',pumpkin,.49)
   row(5,i=>at(0,71+4*i,1+.29*i,0,()=>l('M-3 0Q0 -.4 3 0',F,.68)))
   both(()=>l('M11 77L9 60L5 55M10 65L14 54L12 48',plum,1.17))
   for(const [x,y] of [[-3,14],[5,18],[-7,10]])at(x,y,.86,.1,()=>p('M-4 -1Q-2 -1 0 0Q3 -2 4 -1Q1 0 0 2Q-1 0 -4 -1',K,0))
   ghost(-2,89,.64,-.31,rice)
  })
  art('Sweet Tooth','#ec95aa',()=>{
   const candy=(x,y,s,a,col)=>at(x,y,s,a,()=>{
    both(()=>p('M2 0L6 -3L6 3Z',rice,.63))
    o(0,0,3.6,3.6,col,.52)
    l('M-3 1Q-2 -3 1 -2Q3 0 1 1Q-.5 2 -.7 0',rice,.68)
   })
   row(12,i=>candy((i%2?6:-6),7+8*i,.98,i*.62,i%3?pumpkin:teal))
   wheel(0,48,37,11,7,K)
   p('M-10 50Q-16 23 -1 33Q15 26 10 46L8 63Q5 83 1 61Q0 55 -2 63Q-6 78 -8 66Z',rice,1)
   p('M-2 33L-4 39L0 38L-2 43L4 37L1 37L4 32Z',K,0)
   both(()=>{o(5,46,2.44,3,K);l('M2 52L5 56L7 51',K,1)})
   hatch(-7,63,4,.8,2);shine(-5,37,.68,sun)
   candy(1,85,1.56,-.32,pumpkin)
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
  art('Swamp Thing',pine,()=>{
   o(-4,23,12,12,sun);flecks(foam)
   both(()=>{
    ribbon('M4 42Q2 32 10 29L8 16L11 9',2.24,maple)
    ribbon('M9 21L4 18L5 11',1.43,maple)
    stalk(11,59,1,-.22,teal)
   })
   p('M-11 76L-9 53L-14 46L-7 47L-10 38L-5 40L-4 27L0 34L6 26L4 39L12 36L8 44L15 46L9 54L14 74Z',L,.9)
   both(()=>{
    o(5,44,4.84,4.94,rice,.76)
    o(4,44,2.63,3.27,K);o(3,43,.84,.78,rice)
    hatch(4,54,5,.78,1.61,pine)
   })
   p('M-9 57Q0 54 9 57Q5 70 -4 65Z',K,.58)
   at(0,56,.74,0,()=>teeth(0))
   both(()=>{stalk(11,85,.8,-.24,pine);stalk(2,108,1.18,-.5,foam)})
   row(4,i=>at(i%2?-6:3,72+i*7,1,0,()=>l('M-9 0Q-4 -3 1 0T13 0',foam,1.2)))
   slit(0,88,1.22,sun)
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
  art('Big Slice',toast,()=>{
   r(-16,11,32,70,paper);trim(10,leaf,paper);trim(79,leaf,paper)
   row(5,i=>r(-12+i*6,16,2,62,'#ffc19a'))
   p('M-13 32Q0 18 15 30L5 67L1 69L-3 78L-4 66Z',mustard,1.2)
   p('M-12 33L-3 66Q-4 80 -2 77L1 72Q3 89 4 77L4 64Q7 72 7 62L8 50L14 29Z',Y,.64)
   for(const [x,y,s] of [[-5,39,4.5],[6,37,4.2],[0,47,4.4],[1,58,2.4]]){
    o(x,y,s,s,toast,.48);o(x+.28,y-.7,s*.84,s*.82,R)
    row(6,i=>o(x+s*.59*Math.sin(i),y+s*.57*Math.cos(i),.38,.41,toast))
   }
   p('M-15 34Q-15 26 -4 26T14 27L13 32Q-4 30 -10 37Z',mustard,.92)
   l('M-10 31Q-4 26 8 28M-2 62L-4 53M4 45L8 42',paper,.76)
   star(0,91,1,paper)
  })
  art('Soft Serve',paper,()=>{
   maple('#e6b880','#cf9456')
   p('M-16 -2H16V73H10Q8 73 9 82C9 87 5 87 6 81Q8 72 1 74Q-8 71 -16 75Z','#fff8dc',0)
   p('M-15 -3H16V31Q10 26 8 35C8 42 5 41 5 36Q6 29 2 31Q-1 31 -2 47C-2 54 -7 53 -6 47Q-4 31 -9 32Q-13 36 -15 30Z','#d11735',0)
   p('M-9 9Q-8 3 2 4Q-5 5 -9 9ZM-5 46Q-6 49 -4 50Q-5 49 -5 46Z',C,0)
   l('M-10 12V15M7 81V84',C,.76);o(-4,55,1.4,1.94,R)
   sprinkles(65,5)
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
  art('Fizzy Pop','#cf2c2c',()=>{
   at(0,50,1,.28,()=>{r(-7,-60,13,120,C);r(7,-60,1,120,C)})
   row(26,i=>o(11*Math.sin(i*4.3),i*4,.5+i%3*.8,.5+i%3*.8,null,.38,C))
   at(0,50,1,-.12,()=>{
    p('M-4 -25H4L5 -14Q9 -10 7 -2Q5 5 7 11L6 19Q1 22 -7 19L-7 7Q-5 1 -7 -2Q-9 -11 -4 -14Z',leaf,.72)
    l('M-2 -21V-14L-5 -9M-4 8V16M-1 9V17',M,1.07)
    p('M-8 -6L7 -9V5L-7 8Z',R,.74)
    bolt(0,-1,.83,C);r(-5,-25,10,2,K)
   })
   row(7,i=>o(-6+1.62*i,7+i*1.9,.8+i%2,.82+i%2,leaf,.41,C))
  })
  art('Night Coffee','#263047',()=>{
   ticks(-1,50,35,6,14,'#647196')
   o(0,11,6,6,C);o(-2,9,6,6,'#263047')
   for(const [x,y] of [[7,15],[-6,30],[8,79],[-3,87]])shine(x,y,.77,Y)
   l('M-3 38C9 25 -12 26 1 15M3 37C7 34 6 30 4 28',C,.6)
   o(6,53,6,8,null,2.36,C);o(-1,67,13,3.5,C)
   p('M-11 40Q-11 68 -1 67Q8 68 8 40Z',bubble,.65)
   l('M-8 47Q-8 59 -5 61',C,.64)
   o(-1.5,41,9.3,3.88,K,1.4,C);o(-1.5,41,6.8,2.1,null,.43,O)
   star(-1,55,1.17,C)
   at(2,84,1,.45,()=>{o(0,0,2.36,4.16,W,.6,C);l('M0 -4C2 0 -2 1 0 4',C,.5)})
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
  art('Split Peel',Y,()=>{
   dots('#f8ac21',3,.64)
   at(0,50,1,.22,()=>{
    p('M-5 -20L-1 -21C10 -4 16 16 -8 26L-10 23Q6 6 -5 -20Z',K,1)
    l('M-3 -17Q17 10 -8 24M2 -9Q8 -3 7 8',Y,.79)
    p('M-4 -18L-9 -23L-4 -26L-1 -20Z',K,.47)
    o(3,4,5,7.18,B,.7,C);star(3,4,.73,Y)
   })
   trim(83,K,Y);trim(10,K,Y)
  })
  art('Sesame Stack',C,()=>{
   both(()=>{r(9,0,1,100,toast);r(11,0,2,100,toast)})
   o(0,32,11,8,mustard,1)
   row(14,i=>at(Math.sin(i*4)*7.85,27+i%5,1,i*.77,()=>o(0,0,1,.42,C)))
   p('M-14 36H14L11 42H-11Z',mustard,.75)
   o(0,61,12,4,toast,.87);o(0,48,11,2.7,R,.6)
   p('M-14 53L12 52L8 57L0 55L-5 58Z',Y,.7)
   l('M-11 44Q-9 41 -6 44T0 44T6 44T12 44M-13 66Q-9 62 -5 65T3 66T12 65',leaf,2.35)
   p('M-12 69H12Q14 77 1 77Q-12 77 -12 69Z',mustard,.73)
   row(4,i=>r(-8+4*i,87,2,5,toast))
  })
  art('Donut Orbit','#3c254f',()=>{
   stars('#f3c8bc')
   o(-6,8,12,12,O)
   at(1,51,1,-.79,()=>{
    o(0,0,23,6,null,.7,C);o(0,0,19,4.86,null,.45,P)
    o(0,0,12.6,13.5,mustard,1.05)
    o(0,-2.16,12,11.23,bubble,.75)
    o(0,-1,4.65,4.24,toast,.8);o(0,.52,3.8,2.87,'#3c254f')
    sprinkles(-3.1,7.3)
    l('M-21 2Q-3 11 22 2',C,1.02)
   })
   o(8,87,7.3,7.3,P);o(4,86,2,2,V)
   shine(-4,73,.92);shine(6,31,.6)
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
 art('Last Train',K,()=>{
  both(()=>{
   p('M0 43L9 -2H17V32Z',B,0)
   row(7,i=>r(1,4+i*5,12,.66,K))
   p('M1 54L18 85V97L2 59Z',R,.58)
   l('M1 53L12 104',C,1.3)
   row(7,i=>r(0,72+4.9*i,3+i*1.25,1.1,W))
   l('M12 23L10 28M9 18L8 23M12 77L14 83',Y,.8)
  })
  p('M-11 35Q0 26 11 35L12 61Q12 66 7 66H-7Q-12 66 -12 61Z',C,1.4)
  both(()=>{
   r(4.2,40,5.6,10,lagoon);l('M5 46L9 42M6 49L9 46',pool,.65)
   r(3,52,8,4,flame)
   o(7,60,2.51,2.51,K);o(7,60,1.45,1.45,Y)
  })
  p('M-3 39H3V65H-3Z',A,.8);r(-2,41,4,10,K)
  o(0,34.7,3.53,3.53,O,.77)
  l('M-1.4 33H1.4L-.8 36.6',K,1.16)
  shine(8.6,58,.73);shine(-7.6,61,.43)
  row(3,i=>l('M-4 '+(68+i*2)+'h8',T,1.04))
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
 art('Bridge Club',pool,()=>{
  const brick='#ad432f'
  rays(1,28,18,'#34c4c0');o(3,31,9,9,saffron,.65)
  gull(-5,12,.6);gull(1,10,.4)
  towers(66,lagoon,pool)
  r(-15,66,30,36,K);r(-14,69,28,32,lagoon);r(-14,70,28,2,pool)
  ripple(71,pool,C)
  both(()=>{
   row(6,i=>l('M'+(3+i*2)+' 65L'+(9+i*1.34)+' 95',K,.57))
   p('M2 59L16 73V77L2 63Z',flame,.57)
  })
  p('M-11 35H-6V37H-2V35H2V37H6V35H11V68H-11Z',brick,1)
  row(11,i=>r(-10,38+i*2.57,20,.42,flame))
  both(()=>{
   p('M1.6 65V49Q1.6 45 5 42Q8.4 45 8.4 49V65Z',K,.7)
   p('M3 59V49Q3 46 5 44Q7 46 7 49V59Z',pool,0)
   l('M10 36Q11 48 16 55M9 36L14 66M8 36L3 61M1 36L-8 61',K,.62)
   r(6,34,5,1.67,C);r(1.8,58,6.5,1,Y)
  })
  r(-14,61,28,3,K);r(-12,66,24,2.5,saffron);r(-13,68,26,1.5,brick)
  l('M-1 34V25',K,.65);p('M-1 25L7 26L-1 29Z',flame,.55)
 })
 // Street furniture and architecture, printed as seven different posters.
 art('Walk Signal','#ffb835',()=>{
  both(()=>{r(9,-1,2,103,K);r(12,-1,.53,103,K)})
  p('M-11 25H11V75H-11Z',K,.86)
  for(const y of [38,62]){
   o(0,y,10.4,10.4,'#322e2b',.55,C)
   row(13,i=>o(Math.sin(i*6.7)*9+y%3,y+Math.cos(i*6.7)*9,.29,.29,'#8a774d'))
  }
  // Stops and strides, down to the individual signal lamps.
  const lamps=[
   ['001001000','001011010','011011010','011111010','011111110','011111110','111111110','011111110','001111100','000111100'],
   ['000011000','000011000','000100000','001110000','010101000','010110110','000110000','001001000','001000100','010000100','010000110']]
  lamps.forEach((a,j)=>a.forEach((s,y)=>row(9,x=>{if(+s[x])o((x-4)*1.51,38+24*j+(y-4.5)*1.52,.72,.72,j?pool:flame)})))
  for(const i of [0,1])at(0,100*i,1,i*Math.PI,()=>row(5,j=>at(-13+j*5,11,1,.45,()=>r(0,-13,2.5,26,K))))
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
 art('Boom Box','#252333',()=>{
  for(const s of [0,1])at(0,100*s,1,Math.PI*s,()=>{
   row(10,j=>r(-13,4+j*1.2,26,.62,[P,O,Y,M,F][Math.floor(j/2)]))
   o(0,30,12.5,12.5,K,1,A)
   for(const radius of [10,9.2,7.8,5,3.6])o(0,30,radius,radius,null,.42,F)
   o(0,30,3.64,3.64,P);o(-.6,29.4,2.1,2.1,C)
   ticks(0,30,34,5,3,O)
   row(9,j=>r(-10+j*2.3,43,1.6,1,j<7?M:R))
  })
  p('M-10 45H10V55H-10Z',F,.58)
  r(-9,46,18,5,K);both(()=>{o(5,48.5,2.12,2.12,C);ticks(5,48.5,6,1,1,K)})
  l('M-6 54H6',V,.82);r(-2,48,4,1,Y)
 })
 art('Wet Paint','#dbb382',()=>{
  maple()
  const drip=(y,color)=>{
   r(-16,0,32,y,color)
   row(9,i=>{
    const d=y+4+9*Math.sin(i*7.27),x=-13+i*3.19
    r(x,y,3.25,Math.max(.2,d-y),color);o(x+1.62,Math.max(d,y),1.6,2.32,color)
   })
  }
  drip(24,K);drip(14,'#148e92')
  at(-1,54,1,-.26,()=>{
   p('M-7 -10Q-6 -16 -2 -16V-19H2V-16Q7 -16 7 -10V17H-7Z',C,1)
   r(-7,-10,14,3,flame);r(-7,12,14,5,K)
   l('M-6 -14H6M-6 -11H6M-5 14H5',K,.56)
   bolt(0,1,.94,flame)
   row(14,i=>o(Math.sin(i*4)*(2+i*.49),-20-i*.7,.46+i%3*.22,.57,i%2?R:K))
  })
  at(0,100,1,Math.PI,()=>{drip(12,K);drip(5,flame)})
 })
 art('Fire Plug','#80233b',()=>{
  rays(1,50,26,'#bf3340');o(0,50,11,29,Y)
  row(6,i=>l('M-13 '+(16-i*1.57)+'Q-4 6 0 18T15 16',C,.6))
  o(0,35,8,7,R,1);p('M-8 35H8L7 67H-7Z',flame)
  r(-2,26,4,4,K);r(-10,36,20,3,K);r(-10,65,20,3,K)
  both(()=>{
   r(5,40,1,23,K);r(7,43,6,11,K);r(10,44,2,9,R)
   l('M2 31Q4 31 5 34',C,.69)
  })
  o(0,50,6,6,K);o(0,50,4.66,4.66,O)
  p('M-3 50L-1.5 47H1.5L3 50L1.5 53H-1.5Z',R,.61)
  row(11,i=>o(-11+i*2,55+15*Math.sin(i*.26),1.1,1.26,null,.56,K))
  row(4,i=>at(0,85+3*i,1,0,()=>l('M-15 0Q-9 -6 -4 0T8 0T18 0',A,1.1)))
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
  art('Rocket Pop','#eb4331',()=>{
   const cola='#222744'
   row(10,i=>r(-15+i*3,0,.28,106,'#ff8269'))
   p('M-11 34Q-11 22 0 18Q11 22 11 34V112H-11Z',paper,.8,cola)
   r(-8,37,16,70,'#42a4bd');r(-5,36,10,70,cola)
   p('M-2 58V84Q0 90 2 84V58Z','#d6974f',.7,cola)
   p('M0 24Q9 33 5 54L11 67L3 63L0 75L-3 63L-11 67L-5 54Q-9 33 0 24Z',rust,.85,cola)
   p('M-5.7 36H5.7L5 54L0 64L-5 54Z',paper,.6,cola)
   o(0,44,4.4,4.4,cola,.4,cola);shine(0,44,.64,paper)
   row(3,i=>r(-5+i,53+1.8*i,10-i*2,1,cola))
   l('M-2 30L-3 33 M-9 68V76 M6 11V16 M4 6V12',paper,.78)
   shine(-2,9,.85,paper);shine(8,50,.54,paper)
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
   dust(paper);o(5,36,12,12,rust)
   p('M-15 76 Q-10 62 9 65L15 69V102H-15Z',paper,0)
   row(14,i=>o((i*7.2)%24-12,71+i*4.1%25,1+i%3,.45+i%3*.3,null,.4,night))
   at(-1,48,1,-.24,()=>{
    p('M-14 22Q-14 10 0 9Q13 10 13 22Z',paper,.87,night)
    o(0,10,9.5,4.4,night,.51,paper)
    o(0,0,10.8,12.5,paper,.8,night)
    both(()=>{o(10,.5,1.8,4.7,paper,.68,night);l('M8 15L6 20M5 15L4 19',night,.4)})
    o(0,-.8,8.95,8.7,night)
    p('M-8 1L-4 -1L-1 1L3 -3L8 1Q0 13 -8 1Z',ice,0)
    l('M-4 3Q1 5 6 1M-1.5 2V-5 M-7 -1Q-6 -5 -4 -5.4',paper,.6)
    p('M-1.6 -5L4 -6V-3L-1.6 -2Z',R,.3)
    l('M-3 9.2H3 M-2 10.6H2M-6 16H-1',night,.56)
   })
   shine(-6,28,.65,paper);shine(2,11,.55,rust)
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
  art('Deep Space','#101831',()=>{
   at(0,49,1,-.38,()=>{
    turn(11,i=>{p('M4 0Q7 -12 51 -4Q13 -11 5 2Z',i%2?A:'#9779e7',0);l('M5 0Q13 -10 44 -2',paper,.3)})
    o(0,0,5.9,5.9,night,.43,paper)
    o(0,0,4.6,4.6,null,.8,rust)
    o(0,0,10.4,1.3,null,.64,O)
   })
   dust(paper);shine(-3,30,.8,paper);shine(8,65,.56,O)
  })
  art('Sun King',rust,()=>{
   at(0,48,1,0,()=>{
    turn(20,i=>{p('M-1 7L1 7L0 16Z',paper,.37,night);l('M0 18V52',paper,.39)})
    o(0,0,8.8,8.8,Y,.75,night)
    both(()=>{
     l('M1 -2Q3 -4 6 -2 M1.4 -.6Q3 1 5 -.7 M2 .1L1.7 1M4 0L4.6 .8 M.2 0L1 2',night,.52)
     o(5,2,1.2,1.05,rust)
    })
    l('M-3 3.5Q0 6 3 3.5 M-1 5.6H1',night,.5)
    p('M-5 -6L-7 -14L-3 -11L0 -17L3 -11L7 -14L5 -6Q0 -8 -5 -6Z',night,.5,paper)
    shine(0,-11,.52,Y)
   })
   o(0,73,3,3,night,.45,paper);shine(0,73,.44,Y)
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
  art('Desert Bloom','#f9d1a4',()=>{
   o(4,36,8,8,'#e65f40')
   row(4,i=>r(i-7,39+i*1.5,22,.6,'#f9d1a4'))
   p('M-15 33L-12 33L-9 49L-6 51L-5 45H-2L2 56L10 52L14 48V100H-15Z','#dd8b5c',0)
   p('M14 39L9 48L7 58L-14 70V100H14Z','#ad4831',0)
   p('M-15 65Q-5 58 15 74V104H-15Z','#4b3444',0)
   ;[[0,74,1.4,.12],[-4,66,1,-.48],[5,58,.94,.32],[-2,56,.94,-.11],[-3,47,.82,-.48]].forEach(([x,y,s,a],i)=>at(x,y,s,a,()=>{
    p('M0 0C-16 -21 15 -20 0 0Z',i%2?jade:'#396d59',.44,paper)
    row(10,j=>o((j%3-1)*2,-4-j*.86,.26,.26,paper))
    if(i>1)daisy(0,-14,.5,6,'#e74643',Y,night)
   }))
   row(4,i=>at(0,i*1.45,1,0,()=>l('M-13 81Q0 73 15 81',foil,.33)))
   shine(-4,14,.55,rust);shine(2,90,.7,paper)
  })
  art('Mushroom Park','#101f22',()=>{
   dust(foil)
   leaf(1,76,1.7,-.32);leaf(-1,72,1.55,.52)
   ;[[-4,70,1.13,.14],[4,76,.69,-.18],[-8,78,.6,.11]].forEach(([x,y,s,a])=>at(x,y,s,a,()=>{
    p('M-4 0Q1 -9 -2 -24H2Q1 -11 4 0Z',paper,.58,night)
    l('M-2 -1Q1 -8 -.3 -18M0 -3L1 -8',night,.38)
    p('M-4 -15Q0 -22 4 -15Q0 -12 -4 -15Z',paper,.47,night)
    o(0,-24,10.5,4.6,paper,.57,night)
    row(17,i=>at(0,-24,1,0,()=>{c.scale(2.29,1);at(0,0,1,(i-8)*.18,()=>l('M0 0V4.5',night,.21))}))
    p('M-10.5 -24Q0 -44 10.5 -24Q0 -21 -10.5 -24Z',rust,.55,paper)
    row(8,i=>o(i*2.12-7.5,-24.7-i%3*.94,.75-i%2*.27,.6,paper))
    o(0,-30,1.7,1.05,paper)
   }))
   shine(-8,26,.61,foil);shine(6,20,.78,paper);shine(1,88,.85,foil)
  })
  art('Banana Leaf','#eee5bc',()=>{
   row(8,i=>at(i%2?15:-15,16+i*14,1.41,i%2?-1.1:1.04,()=>{
    const col=[jade,'#a6b674','#457f72'][i%3]
    p('M0 0Q-7 -2 -4 -10L-2 -8L-4 -12Q-3 -17 0 -22Q4 -15 4 -12L1 -8L4 -10Q7 0 0 0',col,.32,paper)
    l('M0 4V-20',paper,.35)
    row(9,j=>at(0,-2-j*1.52,1,0,()=>both(()=>l('M0 0L3 -2.4',paper,.21))))
   }))
   at(-1,49,1,-.11,()=>{
    p('M-2 7L-10 17L-6 15L-6 17L1 8Q10 4 5 -3C3 -13 -11 -5 -2 7Z',night,.6,paper)
    p('M4 -3Q9 -1 4 5Q1 6 -2 -1Z',paper,0)
    p('M1 -5C6 -9 14 -6 11 1Q10 -2 1 -1Z',Y,.42,night)
    p('M8 -6Q13 -5 11 1L8 -2Z',rust,0)
    o(-1,-4,.98,.98,paper);o(-.75,-4,.55,.55,night)
    l('M-5 4Q0 5 0 1M-6 6Q-3 6 -2 5',ice,.47)
   })
  })
  art('Cherry Bomb',night,()=>{
   dust(paper)
   row(15,i=>at(0,34,1,i*Math.PI*2/15,()=>p(i%2?'M-1 -4L0 -22L1 -4Z':'M-1 -3L0 -12L1 -3Z',i%3?Y:rust,0)))
   leaf(3,38,.95,-1.53,M,night)
   l('M-6 59C-6 46 7 41 0 34 M4 39Q10 53 5 65',paper,1.03)
   ;[[-6,58],[5,65]].forEach(([x,y],i)=>at(x,y,1,i?.2:-.3,()=>{
    p('M0 -6C-10 -10 -10 7 0 7C10 7 10 -10 0 -6Z',R,.85,night)
    p('M-7 0Q-1 8 7 -2Q5 6 0 6Q-6 5 -7 0Z','#8f1226',0)
    l('M-5 0Q-5 -3 -3 -4 M0 -9L.2 -4M-2 -4Q0 -3 2 -4',night,.68)
    shine(-3,-2,.54,paper)
   }))
   shine(0,34,1,paper);shine(-4,88,.86,R);shine(3,8,.6,R)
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
 art('Blue Hour',K,()=>{
  stars(F);o(-3,33,12,12,P)
  row(7,i=>r(-16,35+i*1.57,32,.24+i*.16,K))
  hills(52,V,dusk);r(-14,57,28,45,'#433fc2')
  ripple(57,F,P)
  p('M-16 61Q5 83 17 65V105H-16Z',K,0)
  fir(10,68,1.42,K);fir(5,68,.74,K);fir(-11,65,1.83,K)
  p('M-9 93L0 82L10 93Z',O,.77);p('M-3 93L0 85L4 93Z',Y,.7)
  l('M-7 95H7M-3 97H1',F,.64);shine(5,10,.54)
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
 art('Shark Bite','#fe5537',()=>{
  rays(0,52,24,'#d3223a')
  // Snout runs past the rails. A second ring of teeth shows inside the jaw.
  p('M-15 64L-14 39Q-11 28 1 24Q12 30 15 43V72L5 87H-5Z',T,1)
  p('M-15 50Q0 24 15 50V63Q0 95 -15 63Z',C,.75)
  both(()=>{
   o(10,36,2.47,2.04,K);o(9.4,35.6,.71,.72,C)
   l('M4 34L7 33M6 38L13 33',K,1.1)
  })
  p('M-13 49Q0 27 13 49V62Q0 86 -13 62Z',R,1.16)
  o(0,55,11.35,14.3,K)
  p('M-8 63Q-4 55 0 61Q6 56 9 63Q1 73 -8 63Z','#be233f',0)
  for(const end of [0,1])at(0,55,1,Math.PI*end,()=>{
   row(9,i=>at(0,0,1,(i-4)*.348,()=>{
    p('M-2.4 -12Q0 -14 2.4 -12L.5 -5Z',C,.56)
    l('M-1.5 -12L0 -8',P,.43)
   }))
  })
  both(()=>row(4,i=>l('M3 '+(78+3*i)+'l11 -6',K,.76)))
  row(5,i=>at(-9+4*i,14-i*.84,1,-.4,()=>r(0,0,1,8,C)))
 })
 // A curling breaker with a narrow foam lip and engraved current lines.
 function breaker(y,sea,shade,foam){
  at(0,y,1,0,()=>{
   p('M-18 0Q-6 -23 6 -16Q12 -12 9 -5Q4 -9 1 -4C-1 2 8 6 18 -3V49H-18Z',sea,.83)
   p('M-17 1Q-9 -14 2 -14C-4 -12 -13 -2 -8 7Q-5 14 15 7L17 22H-17Z',shade,0)
   row(5,i=>at(-1.22*i,i*1.56,1,0,()=>l('M2 -12C-8 -8 -6 9 13 4',foam,.46)))
   p('M-18 0Q-14 -9 -10 -11Q-11 -16 -6 -15Q-5 -19 -2 -17Q2 -22 5 -18Q10 -19 11 -14Q15 -11 10 -5L7 -8Q4 -6 2 -9L6 -12Q1 -16 -6 -11Z',foam,.68)
   row(8,i=>o(-12+i*3,-19-(i*5)%6,.36+i%3*.23,.49+i%3*.27,foam,.37))
  })
 }
 art('Lighthouse',K,()=>{
  stars();p('M0 35L-17 22V38ZM0 35L17 23V38Z',Y,0)
  p('M-3 36H3L8 72H-8Z',C)
  p('M-4 45L4 41L5 48L-5 53ZM-5.8 59L6 53L7 60L-6.7 67Z',flame,.6)
  r(-4,31,8,6,flame);r(-2,32,4,5,C);r(-6,37,12,1.7,K)
  p('M-6 31L0 25L6 31Z',R,.8)
  for(const y of [46,55,64])o(0,y,1.1,1.6,K)
  gull(-6,12,.8,C);gull(2,9,.6)
  breaker(85,lagoon,B,pool)
 })
 art('High Tide',saffron,()=>{
  rays(0,32,13,flame);o(0,32,10,10,Y,.8)
  gull(-4,12,.6);gull(4,9,.51)
  breaker(62,lagoon,K,C)
  both(()=>l('M2 31Q4 28 6 31',K,.95));smile(0,33,.82)
  at(0,82,1,0,()=>{c.scale(-1,1);breaker(0,B,K,pool)})
  row(4,i=>l('M-15 '+(96+i*2)+'q9 -9 18 -7t14 -7',i%2?C:pool,.8))
 })
 art('Paper Boat','#fbf2de',()=>{
  const sea='#14485a',ochre='#ce8933',foam='#f8e8c6'
  o(3,31,6.3,6.3,null,.41,ochre)
  r(-14,33,23,.57,foam)
  gull(-6,25,.66,sea);gull(-2,22,.42,sea)
  for(let i=0;i<19;i++){
   at(0,57+i*2.6,1,0,()=>{
    p('M-16 1Q-10 -4 -4 0T9 0T22 -2V9H-16Z',sea,.45,i%5?foam:ochre)
   })
  }
  at(0,54,1,-.11,()=>{
   p('M-11 -5L-6 -3L0 -13L6 -3L11 -5L6 3H-6Z',foam,.63,sea)
   p('M-11 -5L6 3H-6Z',ochre,.48,sea)
   p('M0 -13L6 -3L0 0Z',sea,0)
   l('M0 0L11 -5M0 -12V-17',sea,.54)
   p('M0 -17L5 -16L0 -14Z',R,0)
  })
  shine(-7,72,.61);shine(7,87,.32);shine(2,64,.39)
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
 art('Crosswalk',rice,()=>{
  // Overhead street print. A long shadow crosses the diagonally laid stripes.
  r(-16,5,32,90,'#27383d')
  at(0,49,1,-.46,()=>row(12,i=>r(-23,i*6-34,46,3.7,rice)))
  both(()=>{l('M-7 2V10M-4 2V10M-7 90V98M-4 90V98',saffron,.9)})
  p('M5 50L-6 82L-11 84L-6 64L-1 47L-12 49L0 42Z','#4d6166',0)
  l('M0 48L-5 54L-4 61M1 48L6 54L3 58',ebony,3.5)
  l('M-6 61L-3 60M2 59L5 57',rose,2)
  l('M-3 43L-9 48L-8 52M1 46L8 43L9 38',ebony,3)
  p('M-5 39Q2 34 5 42L4 50Q0 54 -5 49Z',flame,1)
  l('M-3 47Q-.5 49 3 48',rice,.74)
  o(0,38,4.2,4,rice,1.1);p('M-4 38Q-6 31 0 32Q5 32 4 38L-3 38L-7 40Z',saffron,.89)
  both(()=>o(1.52,39.51,.57,.92,ebony));l('M-1 38L-4 38',rose,.75)
  both(()=>row(4,i=>r(-10+i*2.85,86,1.09,2.4,saffron)))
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
 art('Brooklyn',saffron,()=>{
  for(const s of [-1,1])at(0,s===1?0:100,1,s===1?0:Math.PI,()=>{
   r(-16,0,32,10,K)
   for(const y of [10.7,12.5])r(-16,y,32,.94,K)
   star(0,5.2,.76,C);both(()=>star(6,6,.35,C))
   both(()=>{r(10,14,1.3,36,K);r(8.4,14,.52,36,K)})
  })
  varsity('BROOKLYN',46,13.3,C,flame)
 })
 art('Push',K,()=>{
  both(()=>row(12,i=>{
   const x=3+i*.77
   r(x,3+7*i%17,.54,42+i*2.56,i%2?flame:O)
  }))
  p('M-16 90L-6 70L-6 80L7 61L2 79L14 71V104H-16Z',flame,.84)
  l('M-10 101L-2 83L-3 92L5 82L-1 100',Y,2.4)
  varsity('PUSH',45,16.6,C,O,.085)
  bolt(0,10,.82,Y)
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
 art('Roll','#183068',()=>{
  for(const s of [0,1])at(0,s?100:0,1,s*PI,()=>{
   both(()=>row(3,i=>r(7.6+i*2,13,1.45,37,[flame,Y,rice][i])))
   o(0,14,11.42,11.42,rice,1);o(0,14,7.84,7.84,flame,.6)
   row(12,i=>at(0,14,1,PI*i/6,()=>o(0,-6,.66,.66,rice)))
   o(0,14,4.67,4.67,K,.65);o(0,14,3.5,3.5,null,.71,rice)
  })
  word('ROLL',[rice,Y,rice,Y],false,.075)
 })
 art('Pop',poolBlue,()=>{
  dots(A,2.1,.64)
  p('M-15 25L-6 34L-10 11L0 27L8 4L8 33L16 20L12 45L19 53L10 55L14 74L7 68L11 90L1 74L-6 101L-8 73L-15 86L-11 66L-17 56L-10 45Z',rose,1.42)
  p('M-13 35L-5 38L-6 24L0 31L5 20L7 36L16 30L11 51L16 61L9 61L11 69L5 65L6 79L0 70L-5 81L-6 63L-14 72L-9 53Z',Y,.9)
  star(-4,12,.96,rice,.26);star(5,88,.88,rice,-.36)
  varsity('POP',40,18,rice,ebony,.1)
 })
 art('Kickflip',V,()=>{
  bands([V,'#6b399c'],9,-.35)
  r(-9,0,18,100,K)
  both(()=>{r(10,0,.96,100,F);r(11.9,0,.56,100,K)})
  varsity('KICKFLIP',46,13.7,L,B,-.064)
  for(const [y,s] of [[10,1],[90,-1]])at(0,y,1,s<0?Math.PI:0,()=>{
   p('M-7 1L0 -5L7 1V4L0 -1L-7 4Z',L,.5)
   l('M-6 7L0 3L6 7',C,1.5)
  })
 })
 art('Slow Down',ebony,()=>{
  for(const i of [0,1])at(0,i?100:0,1,i*PI,()=>{
   row(4,j=>at(0,4+j*5,1,0,()=>p('M-14 -6L0 0L14 -6V-3L0 3L-14 -3Z',Y,0)))
   r(-16,23,32,2,rice)
  })
  r(-15,26,30,48,flame)
  both(()=>row(11,i=>o(11.46,29+4.2*i,.63,.63,Y)))
  at(-5.05,0,1,0,()=>varsity('SLOW',40,9.52,rice,ebony))
  at(5.05,0,1,0,()=>varsity('DOWN',40,9.52,Y,ebony))
 })
 art('Wild','#fb7430',()=>{
  both(()=>row(12,i=>at(13,i*9-1,1,0,()=>{
   c.scale(i%3===0?1.17:.87,i%2?.78:1)
   p('M0 0Q-7 5 -11 -1Q-9 4 -4 5L-8 6L-3 6Q-2 6 1 4Z',ebony,0)
  })))
  for(const y of [0,100])at(0,y,1,y?PI:0,()=>{
   both(()=>{p('M1 19Q1 9 11 8Q11 16 1 19Z',L,1.4);o(6,13.5,.95,3.69,ebony);o(5,12,.69,.69,rice)})
  })
  varsity('WILD',43,16.4,rice,L,-.094)
 })
 art('Zoom',rice,()=>{
  const speed=[flame,O,Y,poolBlue]
  row(4,i=>r(-9.1+i*4.6,18,4.72,84,speed[i]))
  p('M0 2Q4 6 5 13L10 25L5 22L4 25H-4L-5 22L-10 25L-5 13Q-4 6 0 2Z',rice,1.25)
  o(0,13,2.8,3.3,poolBlue,1);o(-1,12,.68,.69,C)
  p('M-5 77L-2 94L0 86L3 98L6 76Z',Y,.86)
  varsity('ZOOM',44,17.28,rice,poolBlue,.21)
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
 art('Tin Friend','#f2b349',()=>{
  dots('#d58932',2.42,.52)
  l('M0 31V11',K,2.26);o(0,11,4.11,4.11,flame,1);o(-1,10,1.34,1.34,rice)
  both(()=>{r(3,66,4,21,K);row(7,i=>r(3,68+2.42*i,4,.77,rice));p('M2 83H7Q12 84 12 91H2Z',flame,.88)})
  p('M-7 49H7L10 67L5 72H-5L-10 67Z',T,1.3)
  r(-6,53,12,14,ebony);bolt(0,59,.68,Y)
  p('M-11 30L-7 26H7L11 30V47L8 50H-8L-11 47Z',M,1.27)
  r(-6,42,12,5,K);row(5,i=>r(-5+i*2.11,43,1.55,3,rice))
  both(()=>{
   o(4.95,35,4.03,4.03,rice,.89);o(4.95,35,2.17,2.17,flame,.77);o(4.29,34,.75,.75,rice)
   r(11,33,3,8,flame);o(9,57,2.79,3.95,flame,.98)
  })
  l('M-7 29H3',rice,.87)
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
 art('Claw Machine','#212455',()=>{
  row(10,i=>r(-13+2.78*i,0,1,100,'#333374'))
  stars(A)
  l('M0 0V32',K,3);l('M0 0V32',rice,1.2)
  both(()=>{
   const d='M0 31L10 41L6 54'
   l(d,ebony,4.3);l(d,A,2.59);l(d,rice,.72)
   row(8,i=>o(10,8+i*2.69,.77,.77,i%2?Y:rose))
  })
  o(0,31,5,5,rose,1.1);star(0,31,.65)
  // Suspended bear and a second tier of plush prizes.
  for(const [x,y,a,s,col] of [[0,54,.16,1,rose],[-7,88,-.36,.88,M],[6,91,.36,.76,Y]]){
   at(x,y,s,a,()=>{
    o(0,9,5.6,7,col,1);o(0,10,3.35,4.15,rice)
    both(()=>{
     o(5,-6,3.65,3.65,col,1);o(5,-6,1.88,1.88,P)
     o(5,14,3.25,3.25,col,1);o(6,7,2.26,3.01,col,1)
    })
    o(0,0,8.1,7.22,col,1);both(()=>o(3.37,-1,1.04,1.37,K))
    o(0,2.15,3.73,3,rice);o(0,1,1.56,1.04,K);smile(0,2,.45)
   })
  }
 })
 art('Prize Ticket',R,()=>{
  both(()=>{r(10,0,.72,100,K);row(19,i=>o(13,5.6*i,1.7,1.7,K))})
  for(const s of [0,1])at(0,s?100:0,1,Math.PI*s,()=>{
   row(10,i=>r(-8+i*1.67,6,.4+i%2*.51,5,K))
   row(9,i=>r(-9+i*2.3,15,1.3,.66,C))
   star(0,24,1.32,C);both(()=>star(6,21,.42,Y))
  })
  r(-10,34,20,32,K)
  both(()=>row(12,i=>o(8,36+i*2.5,.56,.56,Y)))
  o(0,50,7.2,12,R,.53,C)
  p('M-5.3 46L0 40L3 40V56H5V60H-5V56H-2V47L-5 50Z',Y,.85)
  l('M-3 46L0 43M0 44V56',C,.73)
  for(const y of [32,68])r(-10,y,20,.7,K)
 })
 }
 function paint(ctx,i){
  const prior=c
  c=ctx
  c.lineJoin=c.lineCap='round'
  c.save()
  try{prints[i]()}finally{c.restore();c=prior}
 }
 return {names,paint}
})()
