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
 // Neighbors
 art('Pigeon Patrol',Y,()=>{
  rays(-3,36,14,O)
  p('M-13 83Q-17 54 -10 43C-13 16 11 15 8 40Q5 46 18 65V86Z',F)
  p('M-11 42Q-1 55 8 46L12 54Q1 65 -13 52Z',T)
  l('M-10 49Q0 59 7 52',M,2)
  eye(3,33,1.27);p('M5 41L8 36L16 43L8 45Z',O)
  p('M-12 56Q4 54 8 76L-7 82L-16 77Z',B)
  l('M-8 63L-5 71M-3 62L1 70',K,2.4)
  r(-14,81,28,4,K);star(0,92,.85,C)
 })
 art('Alley Cat',P,()=>{
  dots(R,7,1.6);l('M3 80C18 97 -14 105 -5 84',K,4)
  p('M-9 41L-12 23L-4 30L4 29L11 20L10 44Q6 51 4 51L9 82H-9L-5 51Q-10 47 -9 41Z',K)
  both(()=>{o(5,38,4,4.6,L);o(5,38,1,3.8,K);l('M7 45L14 43M7 47L14 49',C,.8)})
  p('M-2 44H2L0 47Z',P,0);l('M-6 54Q0 56 6 54',Y,2);o(0,57,2,2,Y);shine(-4,12,1)
 })
 art('Hot Dog Run',A,()=>{
  bands([A,C,A,B],4,.52)
  p('M-3 76L-5 58L-10 47Q-16 26 -3 28Q3 22 6 35L14 39Q17 51 3 49L9 73Z',O)
  p('M-8 28Q-2 32 -8 50Q-14 55 -13 33Z',W)
  eye(3,35,.85);o(11,39,3,2.6,K)
  p('M4 45Q11 51 8 58Q4 62 2 51Z',R)
  p('M-5 53L6 54L8 61L-12 69L-4 60Z',R);star(0,61,.54,C)
  l('M-12 78L11 74',K,3);both(()=>o(7,80,2,2,K))
 })
 art('Goldfish Taxi',B,()=>{
  row(14,i=>o(8*Math.sin(4*i),7*i,1+i%3,1+i%3,null,.8,A))
  p('M-4 66Q-17 47 -9 36C3 17 18 42 5 64L12 78L1 76L-10 83Z',O)
  p('M-10 40Q-4 23 6 28L10 38Q4 32 -10 40Z',R)
  eye(2,42,1.75);l('M-7 51Q-4 48 -3 54')
  p('M-4 56L-12 65L-8 51Z',Y)
  l('M2 55Q6 59 8 54M-1 60Q2 64 5 59M-4 72L-7 78M4 69L8 75',C)
 })
 art('Panda Nap',M,()=>{
  both(()=>{l('M9 0L6 22L10 43L8 65L12 98',G,3);p('M9 18Q-5 19 -4 3Q4 4 9 18Z',G)})
  o(0,60,11,21,K);o(0,62,8,13,C)
  both(()=>o(8,32,5,6,K))
  o(0,43,12,14,C,1.3)
  both(()=>{o(5,43,4,6,K);l('M3 43Q5 45 7 42',C,.85);o(8,70,4,6,K)})
  o(0,49,2,1,K);l('M-3 51Q0 54 3 51')
 })
 art('Snake Charmer',K,()=>{
  dots(T,5,.75);c.translate(0,16);c.scale(1,.82)
  const body='M-3 96C22 78 -24 74 0 61S-12 44 -5 34Q-2 28 4 31'
  l(body,L,9);l(body,T,4)
  row(8,i=>o(6*Math.cos(i*1.15),42+i*6,1,1,Y))
  p('M-4 32Q-14 14 -3 11Q11 11 10 23L6 33Z',L)
  eyes(19);l('M-3 28L-4 36L-7 39M-4 36L-3 40',R,1.7)
 })
 art('Big Beak',G,()=>{
  bands([G,M,T],9,-.48)
  p('M-13 89Q-8 56 -13 36Q-9 22 1 29Q9 41 3 54L10 84Z',K)
  p('M-5 32Q9 30 1 60Q-6 59 -8 41Z',C)
  p('M-2 23Q17 18 12 57Q11 42 1 40Z',Y)
  p('M9 30L14 33V56L9 45Z',R);l('M1 36Q10 34 13 43')
  eye(-5,33,.95);l('M-8 62L-9 78M-4 66L-4 77',A,1.5);star(0,92,.85)
 })
 art('Street Raccoon',O,()=>{
  r(-16,14,32,68,F);dots(C,7)
  p('M-13 47L-10 38L-11 26Q-6 22 -3 32L4 31Q12 21 11 31L10 40L14 47L1 56Z',C)
  p('M-12 41Q-8 34 0 41Q8 34 12 41Q8 49 1 45Q-7 49 -12 41Z',K)
  both(()=>o(6,41,1.65,2,Y));o(0,50,2.6,1.7,K)
  p('M-12 54H12L9 87H-9Z',T);r(-13,54,26,3,K)
  both(()=>{o(7,55,3,3,K);l('M7 62L5 82',M,1.7)})
  l('M-5 12L4 19L-5 21',K,2)
 })
 art('Moth Radio',V,()=>{
  o(0,47,23,37,K)
  both(()=>{
   p('M0 43L12 18Q18 34 7 50Q17 58 8 78L0 59Z',P)
   o(8,37,4,8,Y,1);o(8,37,2,4,K);o(7,62,2.3,6,F,1)
   l('M0 39Q2 24 6 23',C,1.1)
  })
  o(0,49,2.7,14,L,1);row(4,i=>r(-2.4,43+i*4,4.8,1,K))
  shine(0,13,1.6);shine(0,87,1.4)
 })
 art('Ribbit',L,()=>{
  checks(G,L,7)
  p('M-13 80V39C-12 24 -4 22 0 31Q10 17 13 37V81Z',M)
  eyes(36,1.77)
  p('M-11 47Q0 51 11 46Q7 68 0 63Q-9 64 -11 47Z',K)
  p('M5 57Q-12 56 -5 77T-6 95Q6 91 0 72Q-3 63 7 63Z',P)
  l('M-2 63Q-7 70 -3 77',R,.8)
 })
 // After dark
 function ghost(x,y,s,a,col){
  at(x,y,s,a,()=>{
   p('M-9 13V-4C-9 -18 9 -18 9 -4V13L4 9L0 14L-5 8Z',col)
   eyes(-4,.8);o(0,3,2,3,K)
  })
 }
 art('Boo Crew',K,()=>{stars(Y);ghost(-3,32,.74,-.4,P);ghost(1,52,1.03,.13,C);ghost(-2,70,.68,.3,M)})
 art('Vampire',R,()=>{
  rays(2,50,12,W);o(0,47,15,25,K)
  eyes(30,1.22);teeth(40);both(()=>p('M6 40H11L8 55Z',C))
  o(0,64,9,5,R);l('M0 61V66',K,1.3);both(()=>o(7,79,2,4,K))
 })
 art('X Ray',K,()=>{
  c.translate(0,15);c.scale(1,.84)
  l('M0 25V91',C,2)
  row(6,i=>at(0,40+7*i,1,.1,()=>l('M-9 4Q-8 -4 0 0Q8 -4 9 4',C,2.3)))
  p('M-6 32L-6 26C-20 10 18 2 10 24L5 27V34Z',C)
  both(()=>{o(4,21,3,4,K);r(2,29,1,6,K)})
  p('M0 51C-17 38 -4 32 0 40C7 30 14 40 0 51Z',R)
 })
 art('Cyclops',V,()=>{
  row(8,i=>o(0,50,29-i*3,53-i*5,i%2?V:P))
  eye(0,46,3.46,-.3);smile(0,62,1.25);shine(1,19,1.5)
 })
 art('Melt Down',B,()=>{
  stars(A);p('M-17 36Q0 20 17 31V66Q10 85 8 59T3 76Q1 97 -2 69T-8 65Q-11 81 -17 61Z',Y)
  both(()=>l('M2 39L8 46M2 46L8 39',K,2));smile(-1,51,1.56);o(-8,87,2,4,Y)
 })
 art('Bandage',T,()=>{
  row(13,i=>at(0,14+i*6,1,Math.sin(i*3)*.28,()=>p('M-12 -4H12V5H-12Z',i%3?C:Y)))
  p('M-13 42L14 35V49L-13 54Z',K);eyes(45,1.28)
 })
 art('Haunted House',F,()=>{
  o(-4,26,12,12,O)
  p('M-16 91V70H-10L-7 41L-14 42L-2 18L6 39L3 39L13 56L9 55L14 98Z',K)
  r(-5,45,3,10,Y);r(0,44,3,10,Y);ghost(4,66,.59,.2,C)
 })
 art('Sweet Tooth',P,()=>{
  dots(C);p('M-8 61C-20 17 -6 26 0 30C12 25 16 27 8 61Q3 84 0 58Q-4 83 -8 61Z',C)
  eyes(40);smile(0,47);shine(-5,20,1.1,K);bolt(4,80,.74)
 })
 art('Cave Bat',Y,()=>{
  bands([Y,O],14,.48)
  p('M0 39L5 30V42L15 25V61Q8 55 6 69Q3 61 0 81Q-3 61 -6 69Q-8 55 -15 61V25L-5 42V30Z',K)
  both(()=>p('M1 47L7 44Q5 51 1 47Z',Y,0));shine(0,13,1,K)
 })
 art('Swamp Thing',M,()=>{
  wave(33,T);wave(54,G);wave(77,K)
  p('M-8 71Q-2 52 -11 26Q-4 18 1 39Q11 31 11 45L6 74Z',L)
  eye(-6,26,1.3);eye(7,40);smile(0,54,1.3);wave(72,T);wave(88,K)
 })
 // Lunch counter
 art('Big Slice',R,()=>{
  checks(C,R);p('M-13 28H13L-2 82Z',Y,1.4)
  o(0,29,13,5,O,1.2);row(5,i=>o((i%2?1:-1)*(6-i),39+i*6,2.9,3,R,.65))
 })
 art('Soft Serve',A,()=>{
  stars(C);p('M-10 48H10L0 90Z',O)
  l('M-7 57L7 52M-6 62L6 58M-5 67L5 63M-4 72L4 69M-2 77L2 76',Y)
  p('M-11 52Q-15 43 -8 39Q-11 33 -5 28Q2 23 0 13Q11 23 7 32Q13 35 9 41Q17 48 10 54Z',P)
  eyes(40);smile(0,46);o(0,15,4,4,R,1)
 })
 art('Egg Drop',Y,()=>{
  bands([Y,O],5,-.6)
  p('M-9 23C6 10 14 28 10 42C7 57 18 68 5 81S-13 70 -11 59Q-6 44 -9 23Z',C)
  o(0,49,10,12,Y,1);eyes(46,.9);smile(0,53,.7)
 })
 art('Dill Pickle',T,()=>{
  dots(M);at(0,48,1,.18,()=>{o(0,0,10,31,L,1.2);eyes(-10,1.2);smile(0,0)
   row(9,i=>o(Math.sin(i*7)*5,7+i*2,1,1.6,G))});star(0,89,1)
 })
 art('Fizzy Pop',R,()=>{
  rays(0,42,15,Y)
  p('M-10 30H10V77H-10Z',R)
  both(()=>l('M-10 30H10M-10 76H10',C,3))
  bolt(0,52,1.4,C);row(7,i=>o(6*Math.sin(i*4),6+i*3,2,2,C,.7))
 })
 art('Night Coffee',W,()=>{
  l('M-3 30C12 20 -8 17 1 5M4 30Q10 26 7 20',C,2)
  o(7,51,6,8,null,3,Y);p('M-12 36H7L5 66H-10Z',Y);o(-2,36,10,3,K);smile(-3,52)
  o(0,71,13,4,C,1);star(0,86,1.2)
 })
 art('Sushi Train',C,()=>{
  r(-4,0,8,100,R)
  row(5,i=>at(0,14+i*18,1,i*.5,()=>{
   o(0,0,10,8,K);o(0,0,8,6,C);o(0,0,5,4,i%2?O:R);r(-3,-2,4,3,M)
  }))
 })
 art('Split Peel',B,()=>{
  stars(C)
  p('M-4 14L1 13Q22 59 -6 82L-13 77Q6 55 -4 14Z',Y,1.45)
  l('M2 24Q10 50 -7 73',O,1.6);eye(3,40);smile(4,46,.7);r(-5,11,7,5,K)
 })
 art('Sesame Stack',M,()=>{
  dots(G);o(0,39,13,13,O,1);row(8,i=>o(i*7%17-8,35-i%4,1,.65,C))
  r(-13,43,26,6,G);r(-13,49,26,5,R);o(0,60,13,7,W,1)
  p('M-13 53L13 51L7 60L-8 56Z',Y);o(0,69,12,5,O,1);star(0,14,1)
 })
 art('Donut Orbit',F,()=>{
  row(3,i=>at(0,20+30*i,1,i,()=>{
   o(0,0,12,12,O,1);o(0,-1,11,10,[R,P,T][i]);o(0,0,4,4,F,1)
   row(9,j=>at(0,0,1,j*.7,()=>l('M0 6L1 9',j%2?Y:C,1.1)))
  }))
 })
 // A walk down the block
 function towers(y,color,lights){
  row(6,i=>{
   const x=i*5-15,h=y+[8,3,14,26,12,19][i]
   r(x,h-20,5,105-h+20,color)
   row(10,j=>{if((i+j)%3)r(x+1,h-18+j*5,1.8,2.35,lights)})
  })
 }
 art('Last Train',K,()=>{
  both(()=>{l('M4 0L11 100',F,2);row(10,i=>r(7,10*i,7,2,C))})
  p('M-11 28Q0 19 11 28V71H-11Z',C)
  r(-10,34,20,18,B);r(-1,33,2,36,K);r(-10,55,20,5,O)
  both(()=>o(6,65,2,2,R,1));o(0,29,4,4,Y,1)
 })
 art('Golden Hour',P,()=>{
  o(-1,37,16,16,Y);towers(51,V,P);towers(74,K,Y)
  l('M-10 18L-6 21L-3 17M2 24L5 27L10 23')
 })
 art('Bridge Club',A,()=>{
  r(-15,63,30,44,B);o(2,27,8,8,C)
  both(()=>{p('M3 82V35L9 27L11 85Z',W);l('M10 28Q0 43 -13 16M10 29L16 50',K,1.6)})
  r(-15,58,30,4,K);l('M-10 90H3M-2 95H10',C,1.5)
 })
 art('Walk Signal',Y,()=>{
  p('M-10 21H10V80H-10Z',K)
  row(3,i=>o(0,32+i*18,8,8,[R,Y,M][i]))
  eyes(66,.84);smile(0,71,.6);l('M-12 85L14 93',K,4)
 })
 art('Brownstone',R,()=>{
  row(14,i=>{r(-15,i*7,30,.7,W);r(i%2?-7:5,i*7,.7,7,W)})
  row(3,i=>{let y=13+24*i;r(-8,y,16,18,K);r(-6,y+2,12,13,i===1?Y:A);r(-1,y,2,16,K);r(-9,y+8,18,1.6,K);r(-10,y+17,20,3,C)})
  l('M-11 89L11 27M-12 65L7 13',K,1.6)
 })
 art('Tank Top',O,()=>{
  stars(Y);towers(82,W,O)
  both(()=>l('M6 47L9 78M8 54L-8 70',K,2))
  p('M-10 28H10L9 56H-9Z',R);p('M-13 28L0 15L13 28Z',K)
  l('M-10 32H10M-9 52H9',K,2);eyes(39);smile(0,45)
 })
 art('Boom Box',V,()=>{
  bands([P,Y,V],8,.78)
  p('M-11 19H11V81H-11Z',K);row(2,i=>{let y=32+i*36;o(0,y,9,9,F);o(0,y,7,7,K);o(0,y,3,3,M)})
  r(-8,44,16,11,C);r(-6,46,12,6,K);both(()=>o(3,49,1.6,1.6,C))
 })
 art('Wet Paint',K,()=>{
  row(7,i=>{let x=i*4-12;r(x,0,4.5,17+i*13%25,i%2?M:L);o(x+2,17+i*13%25,2.2,4,i%2?M:L)})
  p('M-9 49L-5 41H5L9 49V86H-9Z',F)
  r(-3,36,6,6,P);r(-9,49,18,3,K);bolt(0,66,1.24,R)
 })
 art('Fire Plug',C,()=>{
  bands([Y,C],11,.68)
  o(0,35,9,9,R,1);p('M-9 35H9L8 73H-8Z',R)
  both(()=>{o(9,55,5,6,W,1);r(9,51,2,7,C)})
  r(-11,35,22,3,K);r(-12,71,24,5,K);eye(0,49,1.7);l('M-3 61H4',K,2)
 })
 art('Rooftop Radio',B,()=>{
  stars();o(0,33,9,9,null,1.8,P);o(0,33,14,14,null,1.4,M)
  p('M0 34L11 87H-11Z',K);l('M-3 57L6 68H-6L8 76',M,1.1)
  o(0,33,4,4,R,1);towers(94,K,C)
 })
 // Night sky
 function ring(y,s,tilt,a,b){
  at(0,y,s,tilt,()=>{
   o(0,0,8,8,a,.9);l('M-6 0Q0 5 8 2',b,1.7)
   l('M-7 -3C-31 6 30 7 7 -3',b,2.2)
  })
 }
 art('Orbit',K,()=>{stars();ring(25,.63,.4,O,C);ring(52,1.05,-.56,F,Y);ring(81,.68,.2,M,B)})
 art('Moon Pie',B,()=>{
  stars(Y);p('M9 22Q-3 50 12 71C-19 82 -20 28 9 22Z',C)
  l('M-10 46Q-8 49 -6 46M-8 55Q-5 59 -3 55');star(7,46,1.05)
 })
 art('Rocket Pop',K,()=>{
  stars(A);p('M-6 55L0 91L6 55Z',R);p('M-3 54L1 76L3 54Z',Y,0)
  p('M-7 45L-12 66L0 56L12 66L7 45Z',R)
  p('M-6 57Q-11 25 0 13Q11 25 6 57Z',C);p('M-6 26L0 13L6 26Z',R)
  o(0,38,5,5,B,1);shine(1,37,.7)
 })
 art('Abduction',V,()=>{
  c.translate(0,14);c.scale(1,.86)
  stars();shine(0,-6,1);p('M-4 30L-15 90H15L4 30Z',L,0)
  o(0,24,8,10,A,1);eyes(21,.8);o(0,30,13,5,T,1)
  row(5,i=>o(-8+4*i,30,1.1,1.1,Y));ghost(0,57,.71,-.46,C);wave(89,K)
 })
 art('Lunar Landing',K,()=>{
  stars(P);o(-6,55,14,34,C)
  row(8,i=>o(8*Math.cos(i*4)-5,31+i*6,i%3+2,4,F,.6))
  l('M4 49L7 21',R,1.5);p('M6 21L13 24L12 33L5 32Z',R);shine(8,28,.58)
 })
 art('Alien Visit',L,()=>{
  dots(T);p('M-12 45C-18 10 19 10 12 45Q11 59 0 70Q-10 59 -12 45Z',G)
  both(()=>{p('M2 52Q1 39 11 36Q10 52 2 52Z',K);shine(7,44,.64)})
  l('M-3 58Q0 60 3 58');ring(82,.74,-.4,B,Y)
 })
 art('Eclipse',R,()=>{
  rays(0,50,18,Y);o(0,50,12,21,C,1.2);o(1,47,11,18,K);shine(-5,57,.79);shine(4,41,1.27)
 })
 art('Meteor Shower',B,()=>{
  stars(A)
  row(3,i=>at(i===1?-5:4,i*28+27,.86,.25,()=>{
   p('M-6 0L-2 -25L1 -13L6 -22L5 4Z',R);star(0,2,1.52,Y,-.52)
  }))
 })
 art('Deep Space',T,()=>{
  row(19,i=>at(7*Math.sin(i*.57),50+22*Math.cos(i*.57),1,i*.15,()=>o(0,0,13-i*.49,28-i*1.2,i%2?K:A)))
  stars(C);eye(0,50,1.75)
 })
 art('Sun King',Y,()=>{
  rays(0,50,10,R);o(0,50,12,16,O,1.4)
  both(()=>{o(6,47,5,4,K);l('M3 48L7 44',C,1.1)})
  smile(0,54,1.4);star(0,15,1.1,C);star(0,86,1.1,C)
 })
 // Gardens
 art('Daisy Chain',G,()=>{
  l('M0 0Q-8 40 2 60T0 100',L,3)
  row(4,i=>petal(i%2?2:-2,15+i*23,1.1,[C,P,O,C][i],Y))
 })
 art('Desert Bloom',O,()=>{
  o(8,21,11,11,Y);wave(78,R)
  l('M0 78V25M0 57Q-11 58 -10 43M0 46Q10 47 10 33',K,7)
  l('M0 78V25M0 57Q-11 58 -10 43M0 46Q10 47 10 33',G,5)
  petal(-2,22,.76,P,C);wave(83,W)
 })
 art('Mushroom Park',K,()=>{
  stars(M);p('M-5 39Q-4 61 -11 78Q-1 86 10 80Q4 63 6 39Z',C)
  p('M-15 44Q-1 -7 15 44Q0 52 -15 44Z',R)
  o(1,27,4,5,C);both(()=>o(7,39,3,4,C));eyes(56,.8);smile(0,63,.72)
 })
 art('Banana Leaf',M,()=>{
  p('M0 87Q-13 76 -12 61L-6 63L-13 54L-14 28L-5 36L-11 18L0 6L11 22L6 32L14 29L10 58L4 62L12 62Z',G)
  l('M1 96L0 15M0 46L8 36M0 55L-9 42M0 72L7 65',L,1.8)
 })
 art('Cherry Bomb',C,()=>{
  dots(P);l('M-6 56Q-11 32 4 15Q-3 28 7 69',G,2.5)
  p('M3 21Q16 19 10 36Q1 34 3 21Z',G)
  o(-5,59,8,9,R,1);o(5,76,8,9,R,1);shine(-7,56,.75);shine(2,73,.74)
 })
 art('Wild Rose',P,()=>{
  r(-4,0,8,100,K);l('M3 94L-2 36',G,3)
  p('M0 72L-10 71L-14 53L0 64L11 47Q15 65 0 72Z',G)
  row(6,i=>at(0,37,1,i*.9,()=>o(0,-4,7-i*.62,12-i,R,1)))
  o(0,36,3,4,Y,1)
 })
 art('Fireflies',T,()=>{
  row(18,i=>o(14*Math.cos(i*7),i*6,3,10,G))
  row(4,i=>at(i%2?-3:3,17+22*i,.9,i-.76,()=>{
   o(0,2,9,9,L);both(()=>o(4,-1,4,7,C,.8));o(0,0,3,7,K);o(0,5,3,4,Y,.9)
  }))
 })
 art('Tree Rings',W,()=>{
  row(12,i=>o(Math.sin(i*.7)*4,44+Math.cos(i)*3,26-2*i,57-4.5*i,i%2?O:W,.66))
  l('M-12 73L1 54L-5 69L-1 67L-8 85',K,1.6)
 })
 art('Strawberry',A,()=>{
  dots(C);p('M0 77Q-12 61 -13 38Q-8 25 0 33Q14 25 13 43Z',R)
  row(6,i=>row(3,j=>o((j-1)*(8-i*1.38),41+i*5+j%2*2,.78,1.6,Y)))
  p('M-12 37L-5 30L-10 19L-1 27L2 14L5 27L13 23L8 31L11 37L1 32L-2 39L-6 33Z',G)
 })
 art('Sunflower',B,()=>{
  stars(A);l('M0 100V32',G,4)
  both(()=>p('M0 76Q12 68 11 56Q-2 57 0 76Z',M))
  row(13,i=>at(0,32,1,i*.483,()=>o(0,-11,3,8,Y,.7)))
  o(0,32,10,10,W,1);eyes(29,.9);smile(0,36,.7,C)
 })
 // Water and peaks
 art('Snow Cap',A,()=>{
  o(6,21,12,12,C)
  p('M-16 78L-1 16L18 79Z',B);p('M-9 49L-1 16L9 48L1 41L-1 48L-5 43Z',C)
  eyes(54);smile(0,61,.8);wave(73,T);wave(87,M)
 })
 art('Blue Hour',K,()=>{
  stars();o(-3,40,13,15,P)
  p('M-16 56L-8 39L-2 51L10 29L17 68H-16Z',V)
  r(-15,57,30,45,B);row(8,i=>r(-12+i,59+4*i,18-i*1.8,1.6,P))
 })
 art('Peak Season',C,()=>{
  both(()=>{l('M6 0V100',P,3);l('M10 0V100',R,2)})
  row(5,i=>at(0,18+16*i,1,0,()=>p('M-15 10L0 -11L15 10Z',[Y,O,R,W,K][i])))
 })
 art('Octopus',T,()=>{
  dots(A)
  row(5,i=>at(-10+5*i,53,.72,0,()=>{const d='M0 -10C-12 11 14 24 0 40';l(d,K,8);l(d,P,6)}))
  o(0,39,12,15,P,1);eyes(39,1.44);o(0,49,3,3,K)
 })
 art('Jellyfish',K,()=>{
  dots(B);row(5,i=>at(-9+4*i,44,.88,i*.03,()=>l('M0 0Q-7 10 0 20T0 43',i%2?M:F,1.8)))
  p('M-13 44C-10 8 14 12 13 44Q10 49 6 44Q1 52 -4 44Q-10 50 -13 44Z',A)
  l('M-9 38Q-7 29 -3 28',C,2)
 })
 art('Shark Bite',A,()=>{
  wave(35,B);p('M-13 74Q0 -36 14 74Z',T);both(()=>o(7,41,2,3,K))
  o(0,59,11,12,K);teeth(53);at(0,67,.8,Math.PI,()=>teeth(0));wave(79,C);wave(85,T)
 })
 art('Lighthouse',B,()=>{
  stars();p('M1 28L-16 17V39Z',Y,0)
  p('M-4 26H4L9 82H-9Z',C);p('M-5 45L5 37L6 50L-6 59ZM-7 70L7 58L8 70L-8 81Z',R)
  r(-5,23,10,9,Y);p('M-8 23L0 14L8 23Z',K);wave(84,A);wave(91,K)
 })
 art('High Tide',M,()=>{
  row(9,i=>wave(12*i,[K,T,A,C,B][i%5]));o(0,47,10,10,Y,1.4)
  both(()=>l('M3 46Q5 43 7 46'));smile(0,49,.84)
 })
 art('Paper Boat',O,()=>{
  rays(-2,58,12,Y);wave(66,B)
  p('M-4 24L10 57H-4Z',C);p('M-6 37L-6 57H-13Z',P)
  p('M-12 60H12L6 72H-4Z',R);wave(73,T);wave(84,A);wave(94,C)
 })
 art('Rain Maker',B,()=>{
  row(17,i=>at(i*7%22-11,36+3*i,1,.3,()=>l('M0 0V7',A,1.5)))
  both(()=>o(8,33,7,8,C));o(0,27,9,13,C);eyes(29);o(0,35,1.8,2,K);bolt(0,59,1.7)
 })
 // Geometric prints
 art('Warp Speed',K,()=>{
  row(12,i=>at(0,50,1-i*.079,i*.12,()=>{
   l('M-12 -49H12V49H-12Z',i%2?F:C,2)
  }))
 })
 art('Crosswalk',C,()=>{
  checks(K,C,5)
  at(0,50,1,-.25,()=>{r(-7,-70,14,140,R);r(-3,-70,6,140,Y)})
 })
 art('Bullseye',O,()=>{
  row(4,j=>row(5,i=>o(j%2?-6:6,8+28*j,15-3*i,15-3*i,[K,C,R,C,K][i])))
 })
 art('Herringbone',K,()=>{
  row(15,i=>at(0,7*i,1,0,()=>p('M-14 -6L0 3L14 -6V1L0 10L-14 1Z',[C,K,Y,R,P][i%5],.6)))
 })
 art('Optical Twist',K,()=>{
  row(12,i=>at(0,i*9,1,i*.41,()=>o(0,0,15,5.5,null,1.55,i%4?C:L)))
 })
 art('Double Dutch',V,()=>{
  row(11,i=>at(0,9*i,1,0,()=>both(()=>p('M0 -6L10 0L0 6L6 0Z',i%2?Y:M,.75))))
 })
 art('Sound Check',K,()=>{
  row(32,i=>{let k=2+Math.abs(Math.sin(i*.37)*Math.cos(i*.72))*13;r(-k,2+i*3,2*k,2.15,i<10?R:i<18?Y:M)})
 })
 art('Patchwork',F,()=>{
  row(8,i=>both(()=>at(6.5,6+i*13,1,i*Math.PI/2,()=>{
   r(-6.6,-6.6,13.2,13.2,[O,A,C,P][i%4]);o(-6,-6,10,10,[B,R,G,K][i%4],.58)
  })))
 })
 art('Ribbon Candy',C,()=>{
  row(13,i=>at(i*2.7-17,0,1,0,()=>l('M0 -10Q17 5 0 20T0 50T0 80T0 110',[K,C,T,P][i%4],2.78)))
 })
 art('Night Race',R,()=>{
  checks(K,C,7);r(-15,25,30,50,K);bolt(0,47,2.2,Y)
  l('M-14 25H14M-14 75H14',R,3)
 })
 // One hand-painted alphabet, stacked down the board or across the rail.
 const type={
  A:'M0 10L3 0L6 10M1 7H5',B:'M0 10V0H3Q9 2 3 5H0H3Q10 10 0 10',
  D:'M0 0V10Q6 10 6 5T0 0',E:'M6 0H0V10H6M0 5H5',F:'M0 10V0H6M0 5H5',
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
 art('Gnarly',Y,()=>{rays(0,48,11,O);star(0,9,1.1);star(0,91,1.1);word('GNARLY',[C],false,.13)})
 art('Brooklyn',B,()=>{r(-15,39,30,22,R);stars();word('BROOKLYN',[C,Y],true)})
 art('Push',M,()=>{dots(T);bolt(0,10,.66,R);bolt(0,89,.66,R);word('PUSH',[C,P],true,.08)})
 art('Good Day',C,()=>{bands([P,O,Y,L,A,F],11,.35);word('GOODDAY',[C],false,.15)})
 art('Roll',K,()=>{checks(K,C,5);r(-10,11,20,78,B);shine(0,9,.96);shine(0,91,.96);word('ROLL',[Y])})
 art('Pop',P,()=>{rays(-6,47,14,R);star(0,16,1.8,C);star(0,84,1.8,C);word('POP',[Y,C],true,.19)})
 art('Kickflip',V,()=>{bands([F,V],5,-.44);word('KICKFLIP',[L],true,.12)})
 art('Slow Down',O,()=>{r(-6,0,12,100,K);row(9,i=>r(-1,i*12,2,5,C));word('SLOW',[R,Y],false,.18)})
 art('Wild',G,()=>{row(9,i=>petal(i%2?10:-11,12*i,.9,P,Y));word('WILD',[L,C],true)})
 art('Zoom',A,()=>{bands([B,A,C],4,.1);word('ZOOM',[R,Y],false,.13)})
 // Finds from the arcade
 art('Pinball',K,()=>{
  stars(A);row(6,i=>{const x=i%2?6:-6;o(x,17+i*11,6,6,R);star(x,17+i*11,.74)})
  o(2,39,4,4,C,.8);both(()=>l('M11 78L3 85',M,3.6))
 })
 art('Power Up',B,()=>{
  row(2,j=>at(0,26+48*j,1,0,()=>{
   const heart=['0110110','1111111','1111111','0111110','0011100','0001000']
   heart.forEach((s,y)=>row(7,x=>{if(+s[x])r(3*x-10.5,3*y-9,3.1,3.1,j?P:R)}))
   r(-7,-5,3,3,C)
  }));bolt(0,49,.9)
 })
 art('Tin Friend',Y,()=>{
  dots(O);l('M0 34V14',K,2);o(0,14,3,3,R,1)
  r(-13,32,26,23,K);r(-11,28,22,25,A);r(-10,55,20,23,K)
  both(()=>{o(5,37,4,4,C,1);o(5,37,2,2,K);r(3,76,4,11,K)})
  l('M-6 46H7',K,1.8);bolt(0,65,.84,R)
 })
 art('Extra Life',K,()=>{
  checks(B,K);p('M-11 21H11V71L5 78H-11Z',F)
  r(-9,25,18,22,K);star(0,36,1.4);o(6,58,3,3,R,1)
  l('M-9 58H-2M-6 54V62M-2 69L4 68',K,2)
 })
 art('Lucky Dice',R,()=>{
  stars(Y)
  row(3,i=>at(0,22+28*i,1,i*.52-.48,()=>{
   p('M-9 -9H9V9H-9Z',C)
   o(0,0,2,2,i?K:R)
   if(i){o(-5,-5,2,2,K);o(5,5,2,2,K)}
   if(i===2){o(5,-5,2,2,K);o(-5,5,2,2,K)}
  }))
 })
 art('Claw Machine',T,()=>{
  bands([T,G],8,.34);l('M0 0V27M0 27L-11 44L-6 57M0 27L11 44L6 57',K,3)
  o(0,29,5,5,Y,1);both(()=>o(6,52,4,4,O,1));o(0,60,9,10,O,1)
  eyes(58);o(0,64,3,2,K);wave(74,F);wave(85,P);wave(93,Y)
 })
 art('Prize Ticket',C,()=>{
  both(()=>row(15,i=>o(13,7*i,2,2,K)))
  row(3,i=>{let y=17+i*33;r(-10,y-13,20,26,[R,T,B][i]);star(0,y,1.77,Y,.15)})
 })
 function paint(ctx,i){
  const prior=c
  c=ctx
  c.lineJoin=c.lineCap='round'
  c.save()
  try{prints[i]()}finally{c.restore();c=prior}
 }
 return {names,paint}
})()
