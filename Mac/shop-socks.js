// Shop sketches use the game's fabric coordinates and trim. They are not
// added to the player's save, game store or wardrobe.
const sockShop=(()=>{
 const ink='#282136',cream='#fff5da',gold='#ffc445',red='#d44c3b',mint='#86f1c3'
 const concepts={
  night:{name:'Night Train',colors:['#1c2648',mint,'#ffc55a'],paint(g){
   g.lineCap='round';g.lineJoin='round'
   for(let j=0;j<3;j++)for(let i=-1;i<3;i++){
    g.save();g.translate(i*128,j*135+48)
    g.strokeStyle=mint;g.lineWidth=3
    g.stroke(new Path2D('M0 65H25L56 34H97V58L105 65H128'))
    for(const [x,y] of [[25,65],[56,34],[97,34],[105,65]]){
     g.fillStyle=cream;g.beginPath();g.arc(x,y,5,0,7);g.fill()
    }
    g.fillStyle=gold;g.fill(new Path2D('M45 106Q37 80 58 77Q44 98 70 102Q57 114 45 106'))
    g.fillStyle=cream
    for(const [x,y] of [[12,21],[91,113],[116,93],[68,64],[24,92]]){
     g.beginPath();g.arc(x,y,2,0,7);g.fill()
    }
    g.restore()
   }
  }},
  pigeon:{name:'Curbside Club',colors:['#74bace',gold,cream,ink],paint:repeat((path,dot)=>{
   path('M-15 12L-36 6L-15 -4Q-6 -6 -5 -20C-2 -39 23 -35 21 -15C19 -4 35 7 18 18Q-2 28 -15 12Z',cream)
   path('M-5 -14Q6 -8 19 -14L19 -8Q6 -1 -6 -9Z','#388e84',0)
   path('M-26 7Q-12 -14 5 1Q3 19 -26 7Z','#7a87a7')
   path('M20 -21L32 -15L20 -13Z',gold)
   dot(12,-23,3,ink)
   path('M-4 21V26H1 M11 21V26H17',null,3)
  })},
  slice:{name:'Last Slice',colors:['#ffb4a2',red,gold,cream],paint:repeat((path,dot)=>{
   path('M-26 -19Q0 -29 26 -19L5 29Q2 35 -1 24L-10 9Q-17 17 -17 3L-16 -2Z',gold)
   path('M-26 -13Q-35 -17 -28 -25Q-2 -37 26 -26Q34 -23 29 -14Q26 -10 20 -14Q0 -22 -26 -13Z','#dc8038')
   dot(-10,-7,6,red);dot(9,-6,7,red);dot(2,10,5,red)
  })},
  court:{name:'Bank Shot',colors:['#29594c','#fc863e',cream],paint:repeat((path,dot)=>{
   dot(0,0,27,'#fc863e')
   path('M0 -27A27 27 0 1 1 -.01 -27M-27 0H27M0 -27V27M-18 -20Q3 0 -18 20M18 -20Q-3 0 18 20',null,3)
   path('M-35 -16Q-31 -27 -19 -32M-36 -27L-32 -32',null,3,cream)
  })},
  ...newPairs()
 }
 // Coordinates span the full knitted wrap. Repeat beyond both edges so
 // artwork crossing the seam meets up on the other side of the leg.
 function newPairs(drop=1){
  const navy='#21395c',blue='#3765bb',pink='#ff99ad',leaf='#28745d',sky='#8fd1ee',orange='#ff782f'
  const pairs={}
  function design(key,name,colors,paint){
   pairs[key]={name,colors,paint(g){
    g.lineCap='round';g.lineJoin='round'
    function path(d,fill,stroke=ink,width=3){
     const p=new Path2D(d)
     if(fill){g.fillStyle=fill;g.fill(p)}
     if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
    }
    function spot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}
    function band(y,h,c){g.fillStyle=c;g.fillRect(0,y,256,h)}
    paint(g,path,spot,band)
   }}
  }
  function print(key,name,colors,draw,cols=3,tilt=.19){
   design(key,name,colors,(g,path,spot)=>{
    const rows=cols===2?4:5,step=376/rows
    for(let j=0;j<rows;j++)for(let i=-1;i<=cols;i++){
     g.save();g.translate((i+.5+(j%2)*.5)*256/cols,48+step*(j+.5))
     g.rotate((j%2?1:-1)*tilt)
     if(cols===2)g.scale(1.28,1.28)
     draw(path,spot,j);g.restore()
    }
   })
  }
  function varsity(key,name,colors,draw){
   design(key,name,colors,(g,path,spot,band)=>{
    for(const y of [58,190,340]){
     band(y,5,colors[2]);band(y+10,14,colors[1]);band(y+29,5,colors[2])
    }
    for(const x of [64,192]){
     g.save();g.translate(x,141);g.scale(1.35,1.35)
     draw(path,spot);g.restore()
    }
    for(const y of [248,298,392])band(y,4,colors[2])
   })
  }
  // Keep the original shop numbers stable when appending a collection.
  if(drop===3){
   print('wildFox','Fox Trot',[navy,orange,cream],(p,d)=>{
    p('M-24 -25L-8 -15H8L24 -25L23 5L0 25L-23 5Z',orange)
    p('M-23 2Q-6 1 0 16Q6 1 23 2L0 24Z',cream,null)
    d(-10,-3,3,ink);d(10,-3,3,ink);d(0,17,5,ink)
   },2)
   print('wildSnail','Slow Lane',[mint,'#ad669a',gold],(p,d)=>{
    p('M16 -4L12 -19M23 -5L28 -18',null)
    d(12,-19,4,ink);d(28,-18,4,ink)
    p('M-32 18Q6 12 11 0C18 -16 35 -5 27 11Q23 23 -32 18Z',gold)
    d(-7,-1,20,ink);d(-7,-1,17,'#ad669a')
    p('M-17 10C-32 -9 -4 -22 3 -6Q7 7 -5 7Q-15 6 -9 -3',null,cream,4)
   },2,.1)
   varsity('wildFrog','Leap Year',[cream,leaf,'#a2d850'],(p,d)=>{
    p('M-25 -4C-32 -20 -13 -28 -6 -15H6C16 -30 32 -16 25 -4Q40 23 0 23Q-40 23 -25 -4Z','#a2d850')
    for(const x of [-16,16]){d(x,-10,8,cream);d(x,-10,4,ink);d(x,6,4,pink)}
    p('M-8 6Q0 14 8 6',null)
   })
   print('wildWhale','Big Splash',[blue,sky,cream],(p,d)=>{
    p('M-9 -16Q-12 -24 -20 -24M-5 -16Q-3 -25 3 -25',null,cream,4)
    p('M-29 4C-29 -21 5 -18 10 0Q18 9 20 -1Q9 -5 12 -16Q22 -16 24 -8Q26 -14 34 -14Q35 -5 27 -1Q23 21 -7 21Q-29 21 -29 4Z',sky)
    p('M-26 10Q-15 17 9 15Q-18 25 -26 10',cream,null)
    d(-16,0,3,ink);d(29,18,3,cream)
   },2,.12)
   print('wildPanda','Bamboo Break',[pink,ink,cream],(p,d)=>{
    for(const x of [-17,17])d(x,-16,10,ink)
    p('M-24 4C-24 -28 24 -28 24 4C24 30 -24 30 -24 4Z',cream)
    for(const x of [-11,11]){d(x,1,7,ink);d(x+1,-1,2,cream)}
    d(0,9,3,ink)
   })
   print('wildCrab','Side Step',[sky,red,cream],(p,d)=>{
    for(const s of [-1,1]){
     const x=23*s
     p('M0 4L'+x+' -6M0 7L'+x+' 9l'+(s*4)+' 6M0 12L'+(x*.7)+' 18v5',null,ink,4)
     p('M'+x+' -5q-13 -5 -7 -17l7 7l6 -7q7 11 -6 17Z',red)
     d(s*8,-6,7,ink);d(s*8,-6,5,cream);d(s*8,-6,2.5,ink)
    }
    p('M-18 8C-18 -6 18 -6 18 8S-18 22 -18 8Z',red)
   },2)
   print('wildBug','Lucky Spots',[cream,red,ink],(p,d)=>{
    d(0,-16,10,ink);d(0,3,20,ink);d(0,3,17,red)
    p('M0 -14V20M0 -17L-11 -27M0 -17L11 -27',null)
    for(const s of [-1,1]){d(s*8,-3,4,ink);d(s*9,9,3,ink)}
   },3,.48)
   varsity('wildOwl','Night Shift',[navy,gold,cream],(p,d)=>{
    p('M-25 -24L-9 -16H9L25 -24L22 9Q20 27 0 28Q-20 27 -22 9Z','#b17452')
    for(const x of [-11,11]){d(x,-2,11,cream);d(x,-2,5,ink)}
    p('M-5 7H5L0 14Z',gold)
    p('M-10 16L-6 19L-2 16M2 16L6 19L10 16',null,cream,2)
   })
   print('wildRabbit','Hopscotch',['#af94df',cream,pink],(p,d)=>{
    p('M-14 -3C-33 -37 -6 -40 -4 -5H4C6 -40 33 -37 14 -3C40 35 -40 35 -14 -3Z',cream)
    p('M-11 -9L-15 -20M11 -9L15 -20',null,pink,4)
    d(-8,7,3,ink);d(8,7,3,ink);d(0,12,3,pink)
   })
   print('wildPenguin','South Pole',[sky,navy,gold],(p,d)=>{
    p('M-8 20L-14 25M8 20L14 25',null,gold,7)
    p('M-17 -5C-18 -32 18 -32 17 -5Q34 15 18 10Q16 24 0 24Q-16 24 -18 10Q-34 15 -17 -5Z',navy)
    d(0,7,13,cream)
    for(const x of [-7,7]){d(x,-7,7,cream);d(x,-8,3,ink)}
    p('M-5 -3H5L0 3Z',gold,null)
   },2,.22)
   print('wildCactus','Dry Heat',['#f3ac75',leaf,pink],(p,d)=>{
    p('M-7 26V9Q-26 9 -24 -9Q-18 -16 -15 -8Q-15 1 -7 0V-17Q0 -30 7 -17V6Q15 6 15 -3Q20 -11 25 -3Q26 16 7 16V26Z',leaf)
    d(-4,-22,6,pink);d(3,-23,5,red)
    p('M-1 -12V17',null,mint,2)
   },3,.08)
   print('wildFern','Fern Gully',[leaf,mint,cream],(p,d,j)=>{
    const c=j%2?cream:mint
    p('M-12 26Q1 5 12 -24',null,c,3)
    for(let i=0;i<3;i++){
     const x=-7+i*6,y=15-i*13
     p('M'+x+' '+y+'q-19 -2 -15 -17q14 2 15 17q10 -13 23 -7q-6 12 -23 7',c,null)
    }
    p('M8 -15Q6 -27 21 -31Q21 -19 8 -15Z',c,null)
   },3,.38)
   varsity('wildAcorn','Oak Club',['#863634',gold,cream],(p,d)=>{
    p('M-17 -5Q-20 16 0 25Q19 16 17 -5Z',gold)
    p('M0 -14Q0 -26 8 -27',null,ink,5)
    p('M-23 -4Q-21 -25 0 -19Q22 -23 23 -4Q0 1 -23 -4Z','#935637')
    p('M-10 3Q-9 11 -5 12',null,cream,4)
   })
   print('wildPine','Evergreen',[navy,mint,cream],(p,d,j)=>{
    p('M0 12V26',null,cream,5)
    p('M0 -28L-17 -8H-10L-21 5H-13L-24 18H24L13 5H21L10 -8H17Z',j%2?leaf:mint)
    p('M-11 -13L0 -27L11 -13',null,cream,4)
    d(-23,-19,3,cream);d(25,-3,2,cream)
   },3,0)
   print('wildBerry','Jam Session',[pink,leaf,red],(p,d)=>{
    p('M0 26C-43 -6 -15 -27 0 -15C16 -27 41 -6 0 26Z',red)
    p('M0 -19L-14 -25L-10 -17L-19 -11L-4 -12L0 -5L5 -12L19 -11L11 -17L14 -25Z',leaf)
    for(const [x,y] of [[-11,-3],[10,-3],[-6,5],[5,5],[0,14]])d(x,y,2,cream)
   })
   print('wildPalm','Island Time',[sky,leaf,orange],(p,d)=>{
    d(-10,0,17,gold)
    p('M-11 22Q3 4 0 -11',null,ink,5)
    p('M0 -10Q-16 -27 -28 -6L-7 -9Q-19 -2 -16 9L1 -8Q15 -5 18 9Q22 -9 9 -11L28 -5Q18 -25 4 -14Q4 -24 16 -26Q0 -31 0 -10Z',leaf)
    p('M-23 22Q-7 17 16 22',null,blue,5)
   },2,.08)
   print('wildSunflower','Golden Hour',['#653f67',gold,orange],(p,d,j)=>{
    for(let a=0;a<10;a++)d(18*Math.cos(a*.6283),18*Math.sin(a*.6283),7,j%2?orange:gold)
    d(0,0,14,ink)
    for(let i=-1;i<=1;i++)for(let k=-1;k<=1;k++)d(i*6,k*6,1.6,gold)
   })
   varsity('wildTent','Camp Out',[leaf,orange,cream],(p,d)=>{
    d(15,-12,12,gold)
    p('M-30 17L-10 -18H9L30 17Z',orange)
    p('M-30 17L-10 -18L12 17Z',cream)
    p('M-21 17L-9 -8L2 17Z',ink)
    p('M-32 20H32',null,ink,4)
   })
   print('wildFire','Embers',[ink,red,gold],(p,d)=>{
    p('M-18 26L18 16M-18 16L18 26',null,cream,5)
    p('M-19 -9L-10 -4Q-14 -15 0 -29Q-1 -15 10 -9L15 -18C35 21 -20 30 -19 -9Z',red,null)
    p('M-9 5L0 -9L8 4Q6 18 -5 13Z',gold,null)
    d(20,-25,3,orange);d(-20,-19,2,gold)
   },2,.13)
   design('wildAurora','Northern Lights',[navy,mint,'#b8a1fa'],(g,p,d,band)=>{
    for(let j=0;j<3;j++){
     const y=78+j*120
     for(let x=0;x<256;x+=4){
      const h=18+11*Math.sin(x*Math.PI/64)+6*Math.sin(x*Math.PI/16)
      g.fillStyle=x%8?mint:'#b8a1fa';g.fillRect(x,y+19+h,4,-h-10+9*Math.cos(x*Math.PI/32))
     }
     for(let i=0;i<8;i++)d(12+32*i,y+(i*13)%19-22,2,cream)
     p('M0 '+(y+73)+'l32 -14 30 9 34 -21 32 26 24 -12 29 7 31 -18 44 23v14H0Z',ink,null)
     band(y+88,4,mint)
    }
   })

   varsity('sportGoal','Extra Time',[leaf,cream,gold],(p,d)=>{
    d(0,0,29,ink);d(0,0,26,cream)
    p('M0 -11L11 -3L7 10H-7L-11 -3Z M-9 -26L0 -21L9 -26 M22 -17L20 -6L27 0 M24 14L14 17L10 26 M-24 14L-14 17L-10 26 M-22 -17L-20 -6L-27 0',ink)
    p('M0 -11V-21M11 -3L20 -6M7 10L14 17M-7 10L-14 17M-11 -3L-20 -6',null)
   })
   print('sportPins','Spare Change',[sky,red,cream],(p,d)=>{
    p('M-16 25C-31 5 -14 2 -17 -13C-25 -36 1 -36 -6 -13C-10 1 6 5 -6 25Z',cream)
    p('M-17 -9H-6M-17 -3H-6',null,red,4)
    d(11,10,18,ink);d(6,3,2.5,sky);d(13,4,2.5,sky);d(8,10,2.5,sky)
   },2)
   print('sportPong','Top Spin',[mint,red,navy],(p,d,j)=>{
    p('M-9 0L-24 23L-15 29L1 5Z',gold)
    d(4,-7,21,ink);d(4,-7,18,j%2?navy:red)
    d(21,19,8,ink);d(21,19,5,cream)
   })
   varsity('sportBox','Southpaw',[navy,red,cream],(p,d)=>{
    p('M-17 12C-32 -2 -19 -11 -14 -9C-22 -35 23 -35 22 -12Q24 4 13 14Z',red)
    p('M-15 -10Q-3 -9 -7 3M-3 -18Q3 -23 10 -19',null,cream)
    p('M-17 11H15V24H-17Z',cream);p('M-7 17H4',null,red,4)
   })
   print('sportGrid','Fourth Down',['#772d40',gold,cream],(p,d)=>{
    p('M-22 22Q-30 -22 22 -23Q28 24 -22 22Z','#c86b3b')
    p('M-21 5L-6 20M6 -21L21 -6M-9 9L9 -9M-9 3L-3 9M-3 -3L3 3M3 -9L9 -3',null,cream,3)
   },2,.37)
   print('sportGolf','Birdie Club',[cream,leaf,red],(p,d)=>{
    p('M-30 15C-30 1 30 3 30 14C30 28 -30 26 -30 15Z',leaf,null)
    d(-9,14,5,ink);p('M-9 14V-25',null)
    p('M-9 -25L18 -17L-9 -8Z',red)
    d(13,11,6,ink);d(13,11,4,cream)
   })
   print('sportDarts','Bullseye',[ink,red,mint],(p,d)=>{
    ;[23,18,13,8,4].forEach((r,i)=>d(-5,4,r,i%2?red:cream))
    p('M-5 4L21 -22',null,ink,5);p('M-5 4L21 -22',null,gold,2)
    p('M12 -13V-23L24 -31V-22L32 -20L22 -11Z',mint)
   },2)
   print('sportKite','Updraft',[sky,gold,red],(p,d,j)=>{
    p('M-3 13Q-3 25 16 21Q26 19 26 28',null)
    p('M-6 -29L15 -11L-3 14L-26 -11Z',j%2?red:gold)
    p('M-6 -29L-3 14L-26 -11H15',cream)
    p('M4 16L16 26V16L4 27Z',red,ink,2)
   })
   print('sportBike','Bike Lane',[gold,blue,cream],(p,d)=>{
    for(const x of [-20,20]){d(x,9,14,ink);d(x,9,10,cream)}
    p('M-20 9L-9 -10H11L0 9H-20M0 9L-13 -17M20 9L8 -19H17',null,blue,4)
    p('M-19 -18H-7',null,ink,5)
   },2,.09)
   varsity('sportBirdie','Shuttle Club',['#553364',mint,cream],(p,d)=>{
    p('M-17 5L-14 -27L-4 -23L4 -28L7 -17L19 -16L15 -5L27 0L-4 17Z',cream)
    p('M-13 5L-4 -23M-9 8L7 -17M-5 12L15 -5',null,ink,2)
    d(-14,14,12,ink);d(-14,14,9,gold);p('M-21 6L-6 22',null,ink,4)
   })
   print('sportGuitar','Six Strings',['#254746',gold,red],(p,d)=>{
    p('M-8 -7L22 -26L27 -20L4 6Z',cream)
    p('M-19 0C-18 -17 3 -12 6 -1Q14 9 4 15C-2 38 -44 20 -19 0Z',gold)
    d(-7,6,6,ink);p('M-19 10L-12 18',null,red,4)
    p('M-3 2L21 -20',null,ink,2)
   },2)
   print('sportDrum','Drum Roll',[cream,red,navy],(p,d)=>{
    p('M-24 -6H24V16Q0 27 -24 16Z',red)
    p('M-21 -1L-13 16L-4 0L5 18L14 0L21 14',null,gold)
    p('M-24 -6C-24 -17 24 -17 24 -6C24 4 -24 4 -24 -6Z',cream)
    p('M-25 -26L-4 -6M24 -24L6 -7',null,ink,4)
    d(-4,-6,4,ink);d(6,-7,4,ink)
   })
   design('sportKeys','Piano Bar',[red,ink,cream],(g,p,d,band)=>{
    for(const y of [58,176,294]){
     band(y,79,ink);band(y+84,5,cream)
     for(let k=0;k<14;k++){
      const x=256*k/14
      g.fillStyle=cream;g.fillRect(x+1,y+9,16,66)
      if(![0,3].includes(k%7)){g.fillStyle=ink;g.fillRect(x-5,y+8,10,43)}
     }
    }
   })
   print('sportNotes','Swing Set',[navy,pink,gold],(p,d,j)=>{
    const c=j%2?gold:pink
    p('M-14 17V-11L20 -22V7',null,c,5)
    p('M-14 -4L20 -15',null,c,6)
    d(-21,16,10,c);d(13,7,10,c)
    p('M-28 -26V-14M-34 -20H-22',null,cream)
   })
   print('sportPhones','Over Ear',[pink,ink,mint],(p,d)=>{
    p('M-23 5C-26 -31 26 -31 23 5',null,ink,8)
    for(const x of [-19,19]){
     d(x,8,12,ink);d(x,8,8,mint)
     p('M'+(x*.63)+' -3v23',null,ink,7)
    }
   },2)
   print('sportHorn','Brass Band',['#643047',gold,cream],(p,d)=>{
    p('M-16 3C-33 23 21 27 10 4',null,ink,9)
    p('M-16 3C-33 23 21 27 10 4',null,gold,4)
    p('M-27 -4H7Q17 -5 23 -18V15Q15 5 7 4H-27Z',gold)
    for(const x of [-12,-4,4])p('M'+x+' -10v17',null,ink,4)
    p('M29 -11L34 -16M29 0H35',null,cream)
   },2,.33)
   print('sportCamera','Photo Walk',[mint,navy,orange],(p,d)=>{
    p('M-26 -13H-12L-8 -21H7L12 -13H26V19H-26Z',navy)
    d(0,3,14,cream);d(0,3,10,ink);d(-3,-1,4,sky);d(18,-7,4,orange)
   })
   print('sportPaint','Wet Paint',[blue,cream,gold],(p,d)=>{
    p('M-23 14C-39 -14 -4 -38 19 -18C38 -1 9 -5 12 11C15 32 -15 28 -23 14Z',cream)
    d(-5,10,5,blue);d(-18,4,5,red);d(-12,-9,5,gold);d(1,-15,5,leaf);d(13,-11,5,pink)
   },2)
   print('sportPencil','Rough Draft',[leaf,gold,pink],(p,d)=>{
    p('M-23 23L-18 4L12 -26L26 -12L-4 18Z',gold)
    p('M-23 23L-18 4L-4 18Z',cream);d(-20,20,4,ink)
    p('M5 -19L12 -26L26 -12L19 -5Z',pink)
    p('M-10 10L11 -11',null,orange,4)
   })
   print('sportSnips','Cut It Out',[cream,red,sky],(p,d)=>{
    p('M-11 13L10 -24Q21 -22 -6 14ZM11 13L-10 -24Q-21 -22 6 14Z',sky)
    d(0,1,4,ink)
    for(const x of [-12,12]){d(x,17,11,red);d(x,17,6,cream)}
   },2,.4)

   print('hotdog','Ballpark',[sky,red,gold],(p,d)=>{
    p('M-28 7L7 -26Q28 -34 28 -9L-7 25Q-30 34 -28 7Z',gold)
    p('M-20 20L20 -20',null,ink,19);p('M-20 20L20 -20',null,red,13)
    p('M-16 13q13 4 8 -7t9 -7t8 -8l6 -4',null,gold,4)
   },2)
   varsity('soda','Fountain Pop',[red,cream,navy],(p,d)=>{
    p('M-17 -12H17L13 27H-13Z',cream)
    p('M-15 -5H15L14 15H-14Z',red,null)
    p('M-21 -12H21V-18H-21ZM4 -18L9 -29H21',cream)
    d(0,5,7,gold)
   })
   print('lemon','Lemonade',[leaf,gold,cream],(p,d)=>{
    p('M-25 0Q-6 -34 25 0Q4 35 -25 0Z',gold)
    p('M11 -9Q6 -31 27 -24Q24 -11 11 -9Z',mint)
    p('M-13 -4Q-7 -10 0 -10',null,cream,4)
   })
   print('noodles','Slurp',[navy,red,cream],(p,d)=>{
    p('M-25 -4H25Q20 18 7 20V24H-7V20Q-21 17 -25 -4Z',red)
    p('M-19 3H19M-13 11H13',null,cream,4)
    p('M-12 -6V-19Q-6 -28 0 -19V-6M7 -6V-20',null,gold,4)
    p('M-17 -21L25 -28M-18 -18L26 -17',null,cream,3)
   },2)
   print('avocado','Toast Mate',[pink,leaf,cream],(p,d)=>{
    p('M-13 -14Q0 -38 13 -14L21 6Q22 26 0 26Q-22 26 -21 6Z',mint,leaf,5)
    d(0,8,11,'#934527');d(-3,5,3,gold)
   })
   print('pie','Slice Shop',[cream,red,leaf],(p,d)=>{
    p('M-24 -16Q0 -26 24 -16L1 27Z',gold)
    p('M-24 -16Q0 -26 24 -16',null,ink,11);p('M-24 -16Q0 -26 24 -16',null,orange,6)
    d(-10,-8,6,red);d(9,-6,5,red);d(0,7,5,red)
   },2,.45)
   varsity('popcorn','Matinee',[navy,gold,red],(p,d)=>{
    for(const [x,y] of [[-15,-10],[-6,-19],[6,-19],[15,-10],[0,-8]]){d(x,y,10,ink);d(x,y,7,cream)}
    p('M-21 -7H21L15 25H-15Z',red)
    p('M-11 -5L-8 23M0 -5V23M11 -5L8 23',null,cream,5)
   })
   print('peach','Just Peachy',[mint,orange,leaf],(p,d)=>{
    p('M0 -12C30 -27 32 12 0 25C-32 12 -30 -27 0 -12Z','#fc8764')
    p('M0 -12Q-9 -32 -24 -24Q-18 -11 0 -12Z',leaf)
    p('M0 -12Q9 -5 4 10',null,red,3)
   })
   print('sushi','Roll Call',[ink,mint,orange],(p,d,j)=>{
    p('M-21 -6V9C-21 28 21 28 21 9V-6Z',leaf,cream)
    p('M-21 -6C-21 -27 21 -27 21 -6S-21 15 -21 -6Z',cream)
    d(-5,-7,7,j%2?pink:orange);d(6,-4,5,leaf)
   })
   print('cake','One Hundred',[blue,pink,gold],(p,d)=>{
    p('M-20 -6H20V21H-20Z',cream)
    p('M-20 10H20',null,pink,5)
    p('M-21 -7Q-20 -15 0 -14T21 -7V0Q14 7 7 0T-7 0T-21 0Z',pink)
    p('M0 -15V-22',null,cream,5);d(0,-27,5,gold)
   },2,0)

   return pairs
  }
  if(drop===2){
   const plum='#54385b',aqua='#36c4b8',tangerine='#fc6136',lilac='#cdb4fc',wine='#902e45'
   design('bridge','Eastbound',[sky,navy,cream,gold],(g,p,d,band)=>{
    d(78,101,30,gold);d(207,96,23,cream)
    band(190,230,blue)
    for(const x of [0,128]){
     g.save();g.translate(x,0)
     p('M0 83Q64 215 128 83M0 97Q64 227 128 97',null,navy,4)
     for(let x=16;x<128;x+=16){
      const top=83+264*x*(128-x)/16384
      p('M'+x+' '+top+'V187',null,navy,2)
     }
     p('M0 211V72H15V211H7V125Q5 117 0 115Z M128 211V72H113V211H121V125Q123 117 128 115Z',navy,null)
     for(let j=0;j<6;j++){
      p('M0 '+(233+j*34)+'q16 -13 32 0t32 0t32 0t32 0',null,j%2?navy:cream,6)
     }
     g.restore()
    }
    band(179,13,navy);band(183,3,gold)
   })
   print('cone','Soft Serve',[lilac,cream,pink,gold],(p,d)=>{
    p('M-17 0H18L1 33Z',gold)
    p('M-9 6L5 20M9 6L-5 20',null,'#c46632',2)
    p('M-17 4Q-30 1 -15 -9Q-21 -16 -9 -20Q-1 -22 -2 -34Q14 -28 11 -18Q22 -14 16 -7Q31 3 14 5Z',cream)
    p('M-15 -9Q-3 -6 9 -11M-9 -20Q-2 -16 6 -19',null,wine,2)
    d(-7,-7,3,red);d(12,-3,3,blue)
   },3,.28)
   print('rat','Rat Race',[ink,gold,'#b29ed0',pink],(p,d)=>{
    p('M18 4Q43 -8 29 -19Q23 -24 29 -30',null,pink,3)
    p('M-32 5Q8 -24 22 -3Q35 19 -6 16Z','#b29ed0')
    d(-2,-9,11,ink);d(-2,-9,8,pink);d(-18,2,3,ink);d(-32,5,4,pink)
    p('M-13 -17L-20 -30L-10 -26L-7 -35L-1 -25L7 -32L4 -18Z',gold)
    p('M-25 24H1M8 24H13',null,cream)
   },2,.09)
   varsity('eightball','Corner Pocket',[leaf,cream,gold],(p,d)=>{
    d(0,0,31,ink);d(0,-3,20,cream)
    d(0,-10,8,ink);d(0,3,9,ink);d(0,-10,3,cream);d(0,3,4,cream)
   })
   print('tape','Side B',[pink,navy,cream,tangerine],(p,d,j)=>{
    p('M-33 -22H33V22H-33Z',navy)
    p('M-28 -17H28V10H-28Z',cream,null)
    p('M-27 -12H27',null,j%2?aqua:tangerine,6)
    p('M-16 1H16',null,ink,9)
    for(const x of [-15,15]){d(x,1,7,ink);d(x,1,3,cream)}
    p('M-20 21L-15 14H15L20 21Z','#7585ac')
   },2,.23)
   design('argyle','Sunday Best',[cream,wine,'#659181',gold],(g,p)=>{
    for(let j=0;j<7;j++)for(let i=-1;i<5;i++){
     g.save();g.translate(i*64+j%2*32,50+j*68)
     p('M0 -35L32 0L0 35L-32 0Z',(i+j)%2?wine:'#659181',null)
     g.restore()
    }
    g.setLineDash([5,4])
    for(let j=0;j<4;j++)for(let i=-1;i<3;i++){
     g.save();g.translate(i*128+32,54+j*136)
     p('M0 -68L64 0L0 68L-64 0Z',null,ink,2);g.restore()
    }
   })
   print('coffee','First Pour',['#e5b989',blue,cream,ink],(p,d)=>{
    p('M-19 -16H19L14 27H-14Z',blue)
    p('M-22 -20Q0 -26 22 -20V-14H-22Z',cream)
    p('M-10 -28Q-2 -31 -9 -36M5 -27Q13 -30 6 -36',null,cream,3)
    p('M-16 -7L-10 -2L-5 -7L0 -2L5 -7L10 -2L16 -7M-13 16H13',null,cream,2)
    d(0,7,6,gold)
   },3,.15)
   print('ducks','Pond Patrol',[aqua,orange,cream,navy],(p,d)=>{
    p('M-29 -1Q-15 6 2 -4C-9 -26 20 -37 22 -14L17 -4Q27 16 4 18Q-25 21 -29 -1Z',cream)
    p('M20 -15L32 -11L19 -8Z',orange)
    d(13,-17,2.6,ink)
    p('M-18 4Q-6 -5 6 6Q-5 16 -18 4Z',gold)
    p('M-27 24H18M-9 30H27',null,navy,3)
   },2,0)
   varsity('keys','Latchkey',[plum,lilac,gold],(p,d)=>{
    d(-12,-12,18,gold);d(-12,-12,8,plum)
    p('M-4 4L5 -4L30 21L21 30L15 24L19 20L14 15L10 19L5 14L9 10Z',gold,null)
    p('M18 -24V-12M12 -18H24',null,cream,3)
   })
   print('melon','Summer Fridays',[cream,leaf,'#ff6466',mint],(p,d)=>{
    p('M-31 -15H31Q29 25 0 25Q-29 25 -31 -15Z',leaf,null)
    p('M-26 -15H26Q24 19 0 19Q-24 19 -26 -15Z',mint,null)
    p('M-22 -15H22Q19 13 0 13Q-19 13 -22 -15Z','#ff6466',null)
    for(const x of [-13,0,13])d(x,x?-7:3,2.6,ink)
   },3,.48)
   print('hydrant','Open Streets',['#ffc954',red,cream],(p,d)=>{
    p('M-15 24V-13Q-15 -24 -5 -25V-31H5V-25Q15 -24 15 -13V24Z',red)
    p('M-20 21H20V28H-20Z M-19 -16H19V-9H-19Z M-23 -4H-15V9H-23Z M15 -4H23V9H15Z',red)
    d(0,4,10,ink);d(0,4,7,red);d(0,4,3,cream)
    p('M22 -12L31 -21M26 -6L37 -8M-25 -12L-32 -23',null,cream,4)
   },2,.1)
   design('rain','Cloudburst',['#514fa4',sky,cream,gold],(g,p,d,band)=>{
    for(let j=0;j<3;j++)for(const x of [-64,64,192,320]){
     g.save();g.translate(x+(j%2)*64,93+j*127)
     p('M-41 9Q-54 -14 -26 -17C-19 -49 22 -42 26 -16Q53 -15 42 9Z',cream)
     p('M-6 11L-15 37H-1L-9 65L20 27H5L15 11Z',gold,null)
     for(const i of [-38,-24,28,42])p('M'+i+' 23l-5 12m0 13l-5 12',null,sky,5)
     g.restore()
    }
    band(407,10,cream)
   })
   print('vinyl','Record Shop',['#ef7556',cream,ink,gold],(p,d,j)=>{
    d(0,0,31,ink);d(0,0,14,j%2?mint:gold);d(0,0,4,ink)
    p('M-23 -2Q-22 -17 -8 -22M22 5Q21 18 6 23',null,cream,2)
   })
   print('wasp','Busy Bee',[sky,gold,cream,ink],(p,d)=>{
    p('M0 -5C-41 -28 -6 -41 0 -14C15 -45 34 -18 0 -5Z',cream)
    p('M-34 5L-25 1C-14 -19 17 -13 25 0Q36 19 1 21Q-16 21 -25 10Z',gold)
    p('M-11 -5L-11 15M1 -7V17',null,ink,6);d(17,2,3,ink)
   },3,.29)
   varsity('allstar','Home Run',[navy,red,cream],(p,d)=>{
    d(0,0,30,cream)
    for(const s of [-1,1]){
     p('M'+(s*17)+' -23q'+(-s*23)+' 23 0 46',null,red,3)
     for(let i=-2;i<=2;i++){
      const x=s*(6+i*i*2)
      p('M'+(x-4)+' '+(i*8-2)+'l8 4',null,red,2)
     }
    }
   })
   print('bow','Double Knot',[cream,blue,red],(p,d,j)=>{
    const c=j%2?red:blue
    p('M0 0C-51 8 -28 -48 0 0C33 -46 49 8 0 0Q-7 19 -23 24M0 0Q3 23 23 25',null,c,7)
    d(0,0,6,ink);d(0,0,3,cream)
   },2,.2)
   design('circuit','Finish Line',[ink,orange,cream],(g,p,d,band)=>{
    for(const y of [58,186,314]){
     for(let j=0;j<3;j++)for(let i=0;i<8;i++){
      g.fillStyle=cream;g.fillRect(i*32+(j%2)*16,y+16*j,16,16)
     }
     band(y+55,5,cream);band(y+66,19,orange);band(y+91,5,cream)
    }
   })
   print('bodega','Corner Store',[leaf,'#faab42',cream,red],(p,d)=>{
    p('M-25 -5H25V24H-25Z',cream)
    p('M-20 2H-4V15H-20ZM4 2H18V24H4Z',sky)
    p('M-30 -7L-23 -23H23L30 -7Z',red)
    for(let i=-2;i<=2;i++){
     const x=i*12,c=i%2?cream:red
     p('M'+(x-6)+' -7q6 13 12 0Z',c)
     if(i%2)p('M'+(x-6)+' -7l'+(-i*3)+' -14h10L'+(x+6)+' -7Z',cream,null)
    }
    d(8,14,2,ink)
   },2,0)
   print('butterfly','Flutter By',[plum,pink,gold,cream],(p,d)=>{
    p('M0 0C-38 -52 -40 -3 -21 4C-37 26 -7 36 0 9C9 36 38 26 21 4C40 -3 38 -52 0 0Z',pink)
    for(const x of [-17,17]){d(x,-8,6,gold);d(x*.8,13,4,cream)}
    p('M0 13V-5M-7 -16L0 -5L7 -16',null,ink,4)
   },3,.3)
   print('racket','Match Point',['#4973a1','#d6f061',cream],(p,d)=>{
    d(0,0,29,'#d6f061')
    p('M-26 -12Q0 4 26 -12M-26 12Q0 -4 26 12',null,cream,4)
    p('M-31 0H-40M-34 8H-39',null,cream,2)
   },3,.65)
   return pairs
  }
  design('skyline','Rooftop Radio',[pink,navy,gold,cream],(g,p,d,band)=>{
   d(62,119,40,gold);d(195,77,4,cream)
   for(const x of [0,128]){
    g.save();g.translate(x,0)
    p('M0 175V145H24V164H57V133H86V111H114V175Z','#b05662',null)
    p('M0 200V169H29V148H66V183H99V159H128V224H0Z',navy,null)
    p('M36 109L48 99L60 109V135H36Z M38 136V149M58 136V149M38 136L58 148M58 136L38 148',navy,navy)
    for(let i=0;i<8;i++)for(let j=0;j<2;j++)if((i+j)%3){g.fillStyle=gold;g.fillRect(6+16*i,188+13*j,6,7)}
    g.restore()
   }
   band(220,200,navy)
   for(let i=0;i<7;i++)for(let j=-1;j<4;j++){
    g.fillStyle=i%2?pink:gold;g.fillRect(64*j+17*i%64,235+i*28,36,5)
   }
  })
  print('ghosts','Boo Crew',['#554083',mint,cream,gold],(p,d)=>{
   p('M-24 23Q-18 11 -19 -7C-20 -38 20 -39 20 -7Q21 11 27 24L13 19L5 28L-5 18L-15 27Z',cream)
   d(-6,-7,3.5,ink);d(6,-7,3.5,ink)
   p('M27 -30L30 -21L38 -18L30 -15L27 -6L24 -15L16 -18L24 -21Z',gold,null)
  },2)
  varsity('smile','Good Sport',[cream,red,navy,gold],(p,d)=>{
   d(0,0,31,ink);d(0,0,27,gold);d(-9,-7,3.8,ink);d(9,-7,3.8,ink)
   p('M-16 5Q-1 26 16 5',null,ink,4)
  })
  print('bagel','Everything Bagel',[leaf,'#ffcb7e',cream],(p,d)=>{
   d(0,0,30,ink);d(0,0,27,'#ec9a46');d(0,-2,10,ink);d(0,-2,7,leaf)
   p('M-16 -12L-12 -15M-22 1L-19 4M4 -20L7 -18M14 12L18 8M-6 16L-3 19',null,cream,4)
   for(const x of [-13,1,17])d(x,x===1?14:-8,2,ink)
  })
  print('skate','Kick Push',[navy,orange,cream,mint],(p,d,j)=>{
   p('M-34 -10Q-34 -19 -21 -19H23Q35 -19 35 -7Q35 4 24 4H-22Q-35 4 -34 -10Z',j%2?mint:orange)
   p('M-12 -8H12M-32 19H12M-18 26H-1',null,cream,3)
   for(const x of [-19,19]){d(x,7,8,ink);d(x,7,4,cream)}
  },2,.45)
  print('tulips','Stoop Garden',['#fae2bd',leaf,red],(p,d,j)=>{
   p('M0 0V31',null,leaf,4)
   p('M0 25Q-21 24 -25 5Q-6 7 0 25M0 30Q9 9 26 12Q20 28 0 30',leaf,null)
   p('M-20 -28L-7 -19L0 -34L9 -20L21 -28Q23 4 0 5Q-22 4 -20 -28Z',j%2?orange:red,null)
  },3,0)
  print('paws','Off Leash',['#c68656',ink,cream],(p,d,j)=>{
   const c=j%2?cream:ink
   p('M-18 8Q-4 -13 6 -4C13 -2 35 24 13 23Q0 19 -12 24Q-30 24 -18 8Z',c,null)
   for(const x of [-23,-8,8,23])d(x,Math.abs(x)>10?-6:-20,6.8,c)
  },3,.42)
  varsity('thunder','Flash Warnings',[ink,gold,cream],p=>{
   p('M-4 -32H24L5 -5H23L-18 34L-7 6H-25Z',gold,cream,3)
  })
  print('cherries','Double Dip',['#fed1dc',red,leaf,cream],(p,d)=>{
   p('M-17 12Q1 1 6 -24Q16 -6 16 14',null,leaf,4)
   p('M6 -21Q-12 -13 -22 -28Q1 -35 6 -21',leaf,null)
   for(const x of [-16,15]){d(x,13,15,red);d(x-5,8,3.5,cream)}
  })
  print('saucer','Out of Orbit',['#32265d','#caaff9',mint,gold],(p,d)=>{
   p('M-14 -5Q-13 -31 0 -31Q15 -31 15 -5Z',mint)
   d(-4,-19,2,ink);d(4,-19,2,ink)
   p('M-10 5L-24 28H24L10 5Z',gold,null)
   p('M-34 0C-34 -15 34 -15 34 0C34 14 -34 14 -34 0Z','#caaff9')
   for(const x of [-20,0,20])d(x,0,3.4,cream)
   d(-28,-22,3,gold);d(30,20,2,cream)
  },2)
  print('breakfast','Sunny Side',[sky,cream,gold],(p,d)=>{
   p('M-28 -4Q-32 -26 -10 -24Q7 -33 14 -17C39 -15 32 17 15 16Q-4 34 -17 18Q-36 16 -28 -4',cream,navy,2)
   d(0,-2,13,gold);d(4,-6,3,cream)
  })
  print('mushrooms','After Rain',['#275d54','#ef6551',cream],(p,d)=>{
   p('M-10 -5H11L17 21Q0 29 -16 22Z',cream)
   p('M-30 0C-29 -40 26 -42 30 -4Z','#ef6551')
   d(-14,-11,5,cream);d(2,-21,5,cream);d(15,-12,4,cream)
   d(-4,8,2,ink);d(5,8,2,ink)
  },3,.1)
  design('mountain','Peak Hour',[sky,'#167069',cream,gold],(g,p,d,band)=>{
   for(const x of [0,128]){
    g.save();g.translate(x,0);d(95,95,22,gold)
    p('M-1 178L56 64L129 178V233H-1Z',cream)
    p('M0 178L27 126L44 151L57 130L77 150L92 122L128 178V235H0Z','#4778a6',null)
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
     const x=i*32,y=181+j*45
     p('M'+x+' '+y+'l16 -34l16 34Z',j%2?leaf:navy,null)
    }
    g.restore()
   }
   band(317,110,navy);band(378,8,cream);band(396,4,cream)
  })
  print('cabs','Hail Yeah',[blue,gold,cream],(p,d)=>{
   p('M-33 13V-4L-20 -8L-12 -23H11L20 -9L34 -5V13Z',gold)
   p('M-14 -9L-9 -18H-3V-9ZM3 -18H9L14 -9H3Z',navy,null)
   for(const x of [-20,21]){d(x,13,8,ink);d(x,13,3,cream)}
   for(const x of [-8,0,8])d(x,0,3,ink)
   p('M-29 26H29',null,cream,3)
  },2,0)
  varsity('crown','Royal Flush',['#793553',gold,pink],(p,d)=>{
   p('M-30 -19L-12 -6L1 -29L13 -5L30 -20L22 22H-22Z',gold)
   p('M-23 12H23M0 -6L6 1L0 8L-6 1Z',pink)
   for(const x of [-30,0,30])d(x,x?-20:-29,4,cream)
  })
  print('cats','Window Seat',['#dca1b9',ink,'#bbe574'],(p,d)=>{
   p('M-26 -25L-9 -15Q0 -18 9 -15L27 -26L24 5Q21 26 0 26Q-24 25 -25 6Z',ink)
   for(const x of [-11,11]){d(x,0,7,'#bbe574');d(x,0,3,ink)}
   p('M-5 10H5L0 15Z',pink,null)
  },3,.08)
  print('pretzel','Twist Ties',['#942e34','#ffc979',cream],(p,d)=>{
   const twist='M-18 20C-18 5 17 -37 29 -10C43 24 -43 24 -29 -10C-17 -37 18 5 18 20'
   p(twist,null,ink,15);p(twist,null,'#ffc979',10)
   for(const x of [-25,-9,8,26])d(x,x%2?-8:7,2,cream)
  },2)
  print('bloom','Bloom Time',['#6559a1',gold,cream],(p,d,j)=>{
   for(let i=0;i<7;i++)d(19*Math.cos(i*2*Math.PI/7),19*Math.sin(i*2*Math.PI/7),10,j%2?pink:cream)
   d(0,0,13,ink);d(0,0,10,gold)
  })
  print('fish','East River',[mint,blue,orange],(p,d,j)=>{
   p('M-34 -18L-19 -5Q3 -31 34 0Q9 29 -19 6L-34 18Z',j%2?orange:blue)
   d(17,-3,6,cream);d(18,-3,3,ink)
   p('M1 -11Q-7 0 1 12M-8 -8Q-15 0 -8 8',null,cream)
   d(27,-21,4,blue);d(34,-29,2,blue)
  },3,.1)
  varsity('heart','Heart & Sole',[red,cream,pink],p=>{
   p('M0 28Q-42 -3 -28 -19Q-14 -34 0 -15Q18 -35 29 -16Q39 -2 0 28',cream)
   p('M-8 -6L-8 0M8 -6V0',null,ink,5)
  })
  design('waves','Coney Island',[cream,blue,orange,sky],(g,p,d,band)=>{
   d(64,113,36,orange);d(192,113,36,orange)
   for(let j=0;j<13;j++){
    const y=124+j*25,c=[sky,blue,navy,cream][j%4]
    for(let i=-1;i<4;i++){
     const x=i*64+(j%2)*32
     p('M'+x+' '+y+'q26 -32 44 -13q-16 0 -9 12q15 8 29 1v37h-64Z',c,null)
    }
   }
   band(402,8,orange)
  })
  return pairs
 }
 function repeat(draw){
  return g=>{
   g.lineCap='round';g.lineJoin='round'
   function path(d,fill,width=3,color=ink){
    const p=new Path2D(d)
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(width){g.lineWidth=width;g.strokeStyle=color;g.stroke(p)}
   }
   function dot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}
   for(let j=0;j<5;j++)for(let i=-1;i<4;i++){
    g.save();g.translate((i+.5+j%2*.5)*256/3,91+j*76)
    dot(42,-31,4,cream);dot(34,-37,2,gold)
    g.rotate(j%2?.35:-.32);draw(path,dot);g.restore()
   }
  }
 }
 const stock=Object.entries(sockKit.designs).filter(([k])=>k!=='none')
 const previous=newPairs(2),latest=newPairs(3)
 Object.assign(sockKit.designs,concepts,previous,latest)
 const entries=[...Object.entries(concepts),...stock,...Object.entries(previous),...Object.entries(latest)]
 const section=document.querySelector('section'),footer=document.querySelector('footer')
 const rotate=document.getElementById('rotate'),flat=document.getElementById('flat')
 const recent=document.getElementById('recent')
 const fit=document.getElementById('fit')
 let onlyNew=false,fitting=false,studio
 function closeStudio(){
  studio?.hide()
  fit.setAttribute('aria-pressed',false)
  recent.hidden=false;flat.hidden=false
 }
 fit.onclick=()=>{
  fitting=!fitting
  if(!fitting)closeStudio()
  show()
 }
 let renderer,camera,scene,pair,raf,last=0,drag,angle=-.45,visible=false,wardrobe=false
 let spinning=!matchMedia('(prefers-reduced-motion: reduce)').matches
 const cards=entries.map(([key,{name,colors,price}],i)=>{
  const card=document.createElement('article')
  card.innerHTML='<div><small>'+String(i+1).padStart(2,'0')+'</small><span>'+colors.map(c=>'<em style="background:'+c+'"></em>').join('')+'</span></div><div class="sockArt"></div><div><h2>'+name+'</h2><b>'+(price?'$'+price:'Concept')+'</b></div>'
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=480
  canvas.setAttribute('aria-label',name+' rotating pair');canvas.setAttribute('role','img')
  const preview=sockKit.preview(key)
  preview.setAttribute('aria-label',name+' wardrobe preview');preview.setAttribute('role','img')
  canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,angle}
   spinning=false;controls()
  }
  canvas.onpointermove=e=>{
   if(!drag||!canvas.hasPointerCapture(e.pointerId))return
   angle=drag.angle+(e.clientX-drag.x)*Math.PI*2/canvas.clientWidth;draw()
  }
  canvas.onlostpointercapture=()=>drag=null
  return {card,key,canvas,preview,ctx:canvas.getContext('2d')}
 })
 // Share one WebGL context and one pair of meshes across all tiles.
 function init(){
  if(renderer)return
  renderer=new THREE.WebGLRenderer({alpha:true,antialias:true})
  renderer.setSize(480,480)
  scene=new THREE.Scene()
  camera=new THREE.OrthographicCamera(-.51,.51,.51,-.51,.1,10)
  camera.position.set(0,.87,3);camera.lookAt(0,.38,0)
  pair=sockKit.pair(entries[0][0]);scene.add(pair)
 }
 function draw(){
  pair.rotation.y=angle+.45
  for(const {card,ctx,key} of cards){
   if(!card.isConnected)continue
   const rect=card.getBoundingClientRect()
   if(rect.bottom<0||rect.top>innerHeight)continue
   sockKit.setDesign(pair,key)
   renderer.render(scene,camera)
   ctx.clearRect(0,0,480,480);ctx.drawImage(renderer.domElement,0,0)
  }
 }
 function tick(now){
  if(!visible||!spinning||wardrobe||document.hidden)return
  if(now-last>=50){
   angle+=Math.min(now-last,100)*.00085
   last=now;draw()
  }
  raf=requestAnimationFrame(tick)
 }
 function controls(){
  cancelAnimationFrame(raf)
  rotate.hidden=wardrobe
  rotate.textContent=spinning?'Pause spin':'Spin'
  flat.setAttribute('aria-pressed',wardrobe)
  footer.textContent=wardrobe?'Wardrobe previews only. Your saved socks stay unchanged.':'Drag a pair to turn the collection. Concepts are previews only.'
  if(visible&&!wardrobe){
   draw();last=performance.now()
   if(spinning)raf=requestAnimationFrame(tick)
  }
 }
 function show(){
  if(fitting){
   visible=false;cancelAnimationFrame(raf)
   fit.setAttribute('aria-pressed',true)
   recent.hidden=flat.hidden=rotate.hidden=true
   studio??=sockFitting(entries,section,footer)
   studio.show()
   return
  }
  visible=true
  if(!wardrobe)try{init()}catch{wardrobe=true;flat.hidden=true}
  section.replaceChildren(...cards.filter(({key})=>!onlyNew||Object.hasOwn(latest,key)).map(({card,canvas,preview})=>{
   card.querySelector('.sockArt').replaceChildren(wardrobe?preview:canvas);return card
  }))
  controls()
 }
 recent.onclick=()=>{
  onlyNew=!onlyNew
  recent.setAttribute('aria-pressed',onlyNew)
  show()
 }
 // Keep newly visible tiles current when rotation is paused.
 document.addEventListener('scroll',()=>{if(visible&&!wardrobe&&!spinning)draw()},{passive:true})
 window.addEventListener('resize',()=>{if(visible&&!wardrobe&&!spinning)draw()})
 rotate.onclick=()=>{spinning=!spinning;controls()}
 flat.onclick=()=>{wardrobe=!wardrobe;show()}
 document.addEventListener('visibilitychange',()=>{if(visible)controls()})
 return {show,hide(){visible=false;cancelAnimationFrame(raf);if(fitting)closeStudio()}}
})()
