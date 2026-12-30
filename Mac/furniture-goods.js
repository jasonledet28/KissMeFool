// Working objects with a second life as tiny pedestals.
// Keep the object key independent of its catalog position and sales channel.
;(()=>{
 const rows=[]
 function series(title,designs){
  for(const [key,name,height,note] of designs)rows.push(['goods-'+key,name,title,height/100,note])
 }
 series('On the air',[
  ['transistor','Shortwave',61,'A coral radio with a brass speaker grille and a sliding tuner.'],
  ['boombox','Park jam',64,'Twin woofers flank a blue cassette in this sidewalk stereo.'],
  ['reels','Open reel',78,'Two silver reels with a ribbon of tape running between them.'],
  ['radio','Sunday broadcast',94,'An arched walnut radio with amber glass and fluted sides.'],
  ['woofer','Bass cabinet',93,'A stack of cones behind a saffron baffle.'],
  ['jukebox','One more song',99,'Candy stripes and a row of little titles on the jukebox.'],
  ['clock','Five more minutes',49,'A plum bedside radio with a split-flap clock.'],
  ['cassette','Dub club',58,'A double tape deck with matching banks of piano keys.']
 ])
 series('Picture house',[
  ['bellows','Long exposure',78,'A brass portrait lens on a bed of folded black bellows.'],
  ['projector','Saturday matinee',91,'A pair of film reels and a turquoise projector on a rolling stand.'],
  ['scope','Sine of life',76,'A single green wave on a round oscilloscope screen.'],
  ['floppy','Save as',92,'A cream computer with a smiling screen and a floppy disk.'],
  ['instant','Photo finish',67,'A little instant camera with a rainbow down its face.'],
  ['switcher','Control room',75,'A bank of four monitors, each showing a different feed.'],
  ['film','Final cut',63,'Three film tins with strips of colored labeling tape.'],
  ['slate','Take two',70,'A slate-black equipment box with a striped clapper lid.']
 ])
 series('Sound check',[
  ['kick','Foot pedal',85,'A red bass drum with its felt beater still attached.'],
  ['tom','Marching orders',71,'A snare on three feet, laced with golden tension cords.'],
  ['piano','House keys',94,'An upright piano with brass pedals and a worn keyboard.'],
  ['amp','Sound wall',78,'A seafoam guitar amp with a woven speaker grille.'],
  ['accordion','Squeeze box',81,'Cherry buttons and folded bellows on an accordion case.'],
  ['mixer','Fader crew',60,'A console of sliders, candy buttons and two little meters.'],
  ['organ','Choir loft',97,'A fan of graduated brass organ pipes in a dark frame.'],
  ['conga','Night rhythm',96,'A warm wooden conga with a hide top and steel bands.']
 ])
 series('Kitchenette',[
  ['icebox','Midnight snack',98,'A rounded seafoam fridge with bright chrome handles.'],
  ['stove','Pilot light',87,'An enamel range with a pie cooling behind the oven door.'],
  ['microwave','Leftovers',61,'A turntable, smoked window and a column of keys.'],
  ['espresso','Double shot',88,'A brass coffee machine with two spouts and a demitasse.'],
  ['cooler','Ice run',59,'A cherry picnic cooler with a thick ivory lid.'],
  ['rice','Keep warm',67,'A plump rice cooker and its orange pilot light.'],
  ['toaster','Golden brown',62,'An egg-yolk yellow toaster with a chrome lever.'],
  ['waffles','Sunday brunch',53,'A hinged waffle press with a wrapped handle.']
 ])
 series('Left luggage',[
  ['trunk','Ocean liner',73,'An evergreen steamer trunk with brass corners and oak runners.'],
  ['cases','Three transfers',84,'Three battered cases stacked after a long train ride.'],
  ['hatbox','Sunday best',60,'A rose hatbox tied with a striped ribbon.'],
  ['suitcase','Eastbound',88,'A ridged hard-shell suitcase on four swivel wheels.'],
  ['post','Air parcel',63,'Parcel string and airmail stripes on a sky-blue mail case.'],
  ['roller','Carry-on',98,'Two zip pockets on a soft navy roller bag.'],
  ['duffel','Sleepover',57,'A canvas duffel with orange webbing and a broad shoulder pad.'],
  ['doctor','House call',66,'A leather doctor’s bag with a snap frame and a red cross.']
 ])
 series('Back workshop',[
  ['oil','Motor oil',88,'A steel drum with a wide enamel band and a drop emblem.'],
  ['safe','Heavy duty',90,'A banker’s safe with a large combination wheel and locking bars.'],
  ['vise','Tight grip',82,'A blue bench vise on a low carpentry stand.'],
  ['panel','Main power',92,'A red throw switch, ceramic fuses and a brass voltage dial.'],
  ['generator','Power cut',69,'A little engine in a bright orange tube frame.'],
  ['bench','Sawdust',79,'A split-leg workbench with a saw and carpenter’s square.'],
  ['press','Letterpress',97,'A cast iron press with a spoked handwheel and green screw housing.'],
  ['welder','Blue spark',79,'A wheeled welding unit with a loop of cable and a pressure gauge.']
 ])
 series('Wash and wear',[
  ['wash','Spin cycle',91,'A front loader with suds caught against the glass.'],
  ['dryer','Tumble dry',85,'A pumpkin-orange dryer with a striped sock in the window.'],
  ['spools','Three threads',72,'Ribbon spools in three colors on a maple spindle rack.'],
  ['notions','Buttons and pins',62,'A tiered sewing box with scissor braces and a spare button.'],
  ['hamper','Sunday laundry',88,'A tall wicker basket with a folded cotton liner.'],
  ['sewing','Pattern keeper',68,'A quilted carrying case with a patchwork front and a tiny clasp.'],
  ['treadle','Running stitch',96,'A black and brass sewing machine above a treadle pedal.'],
  ['cart','Last load',79,'A blue wire laundry cart with towels piled inside.']
 ])
 series('Office hours',[
  ['dial','Party line',63,'A cherry-red telephone with a brass rotary dial.'],
  ['type','First draft',78,'A blue typewriter with round ivory keys and a fresh sheet.'],
  ['till','Small change',89,'A brass register with a green price window and cash drawer.'],
  ['index','Pocket archive',68,'Index drawers with colored tabs and little brass pulls.'],
  ['time','Punch in',86,'A factory time clock with a slot for a paper card.'],
  ['printer','Carbon copy',74,'A boxy copier with a blue glass slit and a sheet in the tray.'],
  ['fan','Breezy desk',86,'A four-bladed fan in a rounded ivory housing.'],
  ['scale','By the pound',79,'An enamel parcel scale with a red pointer and brass weighing tray.']
 ])

 function draw(item,{box,round,disk,rod,plate,face,tau,ink,oak,wood,walnut,cream,gold,jade,mint,red,steel,blue}){
  // Coordinates in hundredths of one room unit. Front faces point toward +Z.
  const h=Math.round(item.height*100),sides=[-1,1]
  const plum='#693856',sun='#eb913d',pool='#53b9b9',rose='#e48d91',slate='#394355',paper='#fff8e6',leaf='#638462',brown='#924532'
  const B=(x,y,z,w,t,d,c,a=0)=>box(x/100,y/100,z/100,w/100,t/100,d/100,c,a)
  const P=(x,y,z,w,t,d,r,c)=>plate(x/100,y/100,z/100,w/100,t/100,d/100,r/100,c)
  const F=(x,y,z,w,t,d,r,c)=>face(x/100,y/100,z/100,w/100,t/100,d/100,r/100,c)
  const D=(x,y,z,r,c,d=2,n=16)=>disk(x/100,y/100,z/100,r/100,d/100,c,n)
  const C=(y,r,t,c,top=r,x=0,z=0,n=20)=>round(y/100,r/100,t/100,c,top/100,x/100,z/100,n)
  const R=(a,b,r,c,t=r)=>rod(a.map(i=>i/100),b.map(i=>i/100),r/100,c,t/100)
  const many=(n,f)=>{for(let i=0;i<n;i++)f(i)}
  function feet(x,z,y,c=ink,r=4){for(const a of sides)for(const b of sides)C(y/2,r,y,c,r,x*a,z*b,8)}
  function base(w,d,y,c,r=3){P(0,y/2,0,w,y,d,r,c)}
  function lid(w,d,t,c,r=3){P(0,h-t/2,0,w,t,d,r,c)}
  function ring(x,y,z,r,c,inner,ratio=.8){
   D(x,y,z,r,c);D(x,y,z+1,r*ratio,inner)
  }
  function spokes(x,y,z,r,n,c,t){
   many(n,i=>{let a=i*tau/n;B(x+Math.cos(a)*r/2,y+Math.sin(a)*r/2,z,r,t,2,c,a)})
  }
  function dial(x,y,z,r){
   ring(x,y,z,r,ink,cream)
   for(let i=-2;i<=2;i++)D(x+Math.sin(i*.68)*r*.62,y+Math.cos(i*.68)*r*.62,z+2,r*.064,ink,1,8)
   B(x+r*.15,y+r*.2,z+2,r*.81,r*.13,1,red,.96);D(x,y,z+3,r*.12,ink)
  }
  function wheel(x,y,z,r,c){
   ring(x,y,z,r,c,slate,.84)
   spokes(x,y,z+2,r*.89,6,c,r*.13);ring(x,y,z+3,r*.27,c,ink,.5)
  }
  function grip(x,y,z,w,c,brackets=ink){
   for(const s of sides)B(x+s*(w/2-1),y,z,3,5,6,brackets)
   F(x,y,z+3,w,4,3,1.8,c)
  }
  function grille(x,y,z,w,t,n,c,vertical=false){
   many(n,i=>{
    let off=(i+.5)/n-.5
    if(vertical)B(x+off*w,y,z,w*.48/n,t,1,c)
    else B(x,y+off*t,z,w,t*.48/n,1,c)
   })
  }
  function buttons(x,y,z,w,n,c){
   many(n,i=>B(x+w*((i+.5)/n-.5),y,z,w*.82/n,5,3,Array.isArray(c)?c[i%c.length]:c))
  }
  function record(x,y,z,r){
   ring(x,y,z,r,ink,steel,.87)
   ring(x,y,z+2,r*.76,slate,ink,.55);D(x,y,z+4,r*.2,cream)
  }
  function reel(x,y,z,r,c){
   ring(x,y,z,r,ink,c,.88)
   many(5,i=>D(x+Math.sin(i*tau/5)*r*.55,y+Math.cos(i*tau/5)*r*.55,z+2,r*.21,slate,1))
   D(x,y,z+2,r*.12,gold)
  }
  function keys(y,z,n){
   const width=74/n
   B(0,y,z,77,15,3,ink)
   many(n,i=>{
    const x=width*(i+.5)-37
    B(x,y,z+2,width-.6,13,2,cream)
    if(i<n-1&&![2,6].includes(i%7))B(x+width/2,y+2.5,z+4,width*.55,8,2,ink)
   })
  }
  function brace(y,z,w,c,t=2){B(0,y,z,w,t,2,c)}
  switch(item.id.slice(6)){
   case 'transistor':
    feet(32,20,6)
    F(0,32,0,91,55,54,9,red)
    lid(70,50,3,red)
    ring(-15,32,28,22,cream,oak)
    for(let i=-4;i<=4;i++)B(-15,32+i*4,30,Math.sqrt(18**2-(i*4)**2)*2,2,2,gold)
    F(23,42,28,28,12,3,3,ink)
    grille(23,43,30,23,5,8,cream,true);B(19,42,31,2,10,2,red)
    for(const x of [15,31])ring(x,23,28,7,walnut,cream)
    break
   case 'boombox':
    base(91,51,6,ink)
    F(0,32,0,98,56,53,5,slate);lid(92,52,5,ink)
    for(const s of sides)record(31*s,28,27,16)
    F(0,26,28,27,20,3,2,blue)
    F(0,28,30,22,9,2,3,ink);for(const s of sides)D(6*s,28,32,2,cream)
    buttons(0,13,28,26,6,[red,steel,cream,steel,steel,steel])
    B(0,51,27,64,8,3.5,cream);grille(0,52,29,58,4,19,ink,true);B(-20,51,30,2,7,1,red)
    for(const s of sides)ring(40*s,51,27,5,ink,steel)
    break
   case 'reels':
    feet(32,21,6)
    B(0,40,0,88,69,54,oak);lid(90,56,5,walnut)
    B(0,40,27,80,67,3.2,cream)
    B(0,32,30,37,15,3,blue);B(0,25,33,34,2,2,walnut)
    for(const s of sides){
     reel(20*s,52,29.5,19,steel)
     R([37*s,45,31],[15*s,25,31],1.4,ink)
     D(16*s,26,33,4,steel);ring(30*s,15,29,6,ink,blue)
    }
    buttons(0,15,29,36,5,[red,slate,slate,steel,slate]);break
   case 'radio':
    base(79,59,8,walnut)
    P(0,49,0,70,84,53,10,oak);lid(73,56,5,wood)
    D(0,55,27,29,walnut);B(0,34,27,58,44,2,walnut)
    D(0,55,29,24,gold);B(0,43,29,48,25,2,gold)
    for(let i=-3;i<=3;i++){
     let l=24+Math.sqrt(24**2-(i*7)**2)
     B(i*7,31+l/2,31,3,l,2,oak)
    }
    for(const s of sides){D(20*s,21,29,6,ink);D(20*s,21,30,4,wood)}
    dial(0,27,32,12);break
   case 'woofer':
    base(64,52,6,ink)
    B(0,48,0,69,85,54,walnut);lid(70,55,4,oak)
    B(0,48,27,62,79,3,gold)
    record(0,36,29,26)
    for(const s of sides)record(15*s,74,29,11)
    break
   case 'jukebox':
    base(79,56,7,ink)
    F(0,51,0,77,90,54,15,brown);lid(59,53,5,walnut)
    for(const [w,c,i] of [[71,gold,0],[64,red,1],[58,cream,2],[52,jade,3]]){
     F(0,48-i*2,28+i,w,81-i*5,2,16-i*2,c)
    }
    for(let i=-2;i<=2;i++)B(i*8,31,32,4,36,2,gold)
    F(0,59,33,60,22,3,4,walnut)
    for(const y of [55,63])buttons(0,y,35,54,5,cream)
    ring(0,29,34,10,red,gold);D(0,29,36,4,ink)
    D(0,76,32,6,gold);break
   case 'clock':
    base(75,45,5,ink)
    F(0,25,0,91,43,52,8,plum);lid(71,47,4,rose)
    F(-9,25,27,61,31,3,4,ink)
    ;['abcdef','bc','abdeg','abcdefg'].forEach((mask,i)=>{
     const x=-31+i*14+(i>1?2:0)
     ;[[0,9],[4,5],[4,-5],[0,-9],[-4,-5],[-4,5],[0,0]].forEach(([a,b],j)=>{
      if(mask.includes('abcdefg'[j]))B(x+a,25+b,28.8,a?2:9,a?8:2,1,sun)
     })
    })
    for(const y of [22,28])D(-9,y,29,1.3,sun)
    grille(32,25,26.3,12,25,6,rose);break
   case 'cassette':
    feet(36,19,5)
    B(0,30,0,97,51,54,steel);lid(96,54,4,slate)
    for(const s of sides){
     const x=s*23
     F(x,32,28,42,28,4,3,ink);F(x,33,31,34,19,3,2,s<0?red:pool)
     F(x,34,33,28,10,3,4,walnut)
     for(const k of sides)D(x+8*k,34,35,3,cream)
     buttons(x,12,28,40,6,[ink,cream,cream,cream,cream,red]);grille(x,50,27.3,39,4,14,ink,true)
    }
    break
   case 'bellows':
    base(86,66,7,walnut)
    for(const s of sides)B(s*29,9,0,5,6,65,gold)
    B(0,42,-11,71,64,34,oak);lid(77,64,5,wood)
    for(let i=0;i<5;i++)F(0,42,6+i*4,62-i*4,59-i*4,6,3,i%2?slate:ink)
    F(0,42,25,46,44,5,4,wood)
    for(const x of [-18,18])for(const y of [25,59])D(x,y,28,2,walnut)
    D(0,42,31,17,walnut,7);ring(0,42,35,18,gold,ink)
    D(0,42,38,10,blue);D(-4,46,39,3,pool,1)
    break
   case 'projector':
    for(const x of [-31,31])for(const z of [-19,19]){
     D(x,6,z,6,ink,6);D(x,6,z+3,3,steel)
     B(x,14,z,5,10,3,steel)
     B(x,48,z,4,74,4,blue)
    }
    P(0,21,0,85,6,53,3,jade);lid(85,52,7,pool)
    F(-6,40,0,61,34,43,5,pool)
    grille(-18,40,22,24,20,5,blue);D(8,40,22,7,ink);D(8,40,24,3,red)
    R([24,43,1],[38,43,1],9,slate)
    R([37,43,1],[43,43,1],8,ink,12)
    for(const s of sides){
     R([0,49,16],[s*19,66,16],4,slate)
     reel(s*19,66,20,17,cream)
    }
    break
   case 'scope':
    feet(36,24,7)
    F(0,39,0,92,65,57,7,steel);lid(86,56,5,leaf)
    ring(-13,39,29,29,ink,'#194644',.84)
    for(let i=-2;i<=2;i++){
     const len=2*Math.sqrt(23**2-(i*8)**2)
     B(-13+8*i,39,31,len,.55,1,jade,Math.PI/2)
     B(-13,39+i*8,31,len,.55,1,jade)
    }
    const wave=i=>[i*2-33,39+Math.sin(i*.51)*11,32]
    many(20,i=>R(wave(i),wave(i+1),1.3,'#c3ed89'))
    for(const y of [21,39,57]){
     ring(30,y,29,8,ink,y===39?sun:cream)
     B(30,y+2,31,2,6,2,slate,.4)
    }
    break
   case 'floppy':
    base(61,50,6,walnut)
    F(0,45,0,72,80,58,7,'#d4b789')
    F(0,47,26,69,81,12,7,cream);lid(65,56,7,cream)
    F(0,57,33,56,45,4,7,slate)
    F(0,57,35,48,38,3,7,pool)
    for(const x of [-9,9])F(x,61,37,4,9,1,2,ink)
    for(const s of sides)R([0,48,37],[s*8,51,37],1.6,ink)
    B(12,22,32,30,4,2,ink)
    B(12,22,35,23,2,8,blue);B(11,22,39,11,2,1,cream)
    B(-22,22,32,8,7,2,red);grille(0,42,-29.3,52,19,12,walnut,true)
    break
   case 'instant':
    base(83,61,12,walnut)
    F(0,26,0,86,30,62,4,ink)
    F(0,48,-4,86,33,55,6,cream);lid(78,51,4,cream)
    for(let i=0;i<4;i++)B(4+i*4,48,24,4,31,1,[red,sun,gold,pool][i])
    ring(-15,47,24,16,slate,ink)
    D(-15,47,26,10,blue);D(-19,51,28,3,mint)
    ring(30,52,24,7,ink,red)
    B(0,24,32,69,5,3,steel);B(0,24,34,65,3,1,ink)
    B(0,18,35,37,14,2,paper);B(0,20,36,31,9,1,pool)
    break
   case 'switcher':
    base(89,52,6,ink)
    B(0,41,0,96,64,53,slate);lid(96,55,4,ink)
    for(const [x,y,c] of [[-23,56,blue],[23,56,red],[-23,26,pool],[23,26,leaf]]){
     F(x,y,27,44,30,3,4,ink);F(x,y,29,36,24,3,6,c)
     if(x<0&&y>30)for(let j=0;j<6;j++)B(x-12.5+5*j,y,31,5,19,1,[cream,gold,pool,leaf,red,plum][j])
     else if(y<30&&x>0)grille(x,y,31,28,18,6,mint)
     else{D(x,y,31,8,cream);D(x,y,32,5,c);B(x,y,33,25,1.5,1,cream);B(x,y,33,1.5,19,1,cream)}
    }
    B(0,8,0,95,7,54,ink);buttons(0,8,28,48,7,[red,steel,steel,mint,steel,steel,gold])
    break
   case 'film':
    for(let i=0;i<3;i++){
     const y=i*21,c=[blue,red,jade][i]
     C(y+9,35,18,i===1?slate:steel)
     C(y+18,37,i===2?5.6:6,i===1?ink:blue)
     C(y+19,37.5,2,steel)
     F(0,y+9,35,31,11,2,2,c)
     B(-4,y+9,36,18,4,1,cream)
     for(const x of [9,12])B(x,y+9,36,1.5,7,1,ink)
    }
    C(62.8,30,.4,steel);for(let i=0;i<8;i++)C(62.5,3,1,ink,3,33*Math.sin(i*tau/8),33*Math.cos(i*tau/8),12)
    break
   case 'slate':
    base(91,53,6,ink)
    B(0,35,0,89,58,52,slate)
    for(const y of [23,39,52])brace(y,26,74,cream,1.2)
    for(const x of [-14,12])B(x,31,26,1.2,16,2,cream)
    for(const x of [-26,0,26])B(x,31,26.3,11,4,1,cream,-.22)
    grip(0,14,27,27,steel)
    lid(93,56,13,ink)
    for(let i=-3;i<=3;i++)B(i*12,63.5,28,6,11,1,paper,-.43)
    F(-39,58,29,9,20,3,3,steel);for(const y of [52,63])D(-39,y,31,2,ink)
    break
   case 'kick':
    D(0,40,0,39.85,red,53,32)
    for(const s of sides){
     D(0,40,s*26,40,ink,4,32);D(0,40,s*28,36,cream,2,32)
     R([s*24,21,-5],[s*40,2,5],2,steel);C(2,4,4,ink,4,40*s,5)
     B(s*20,78,0,6,6,45,walnut)
    }
    lid(60,54,5,oak)
    many(10,i=>D(37*Math.sin(i*tau/10),40+37*Math.cos(i*tau/10),29,2,steel))
    D(0,42,29,12,ink);D(0,42,30,9,gold)
    B(0,23,31,3,38,2,slate);D(0,41,33,6,cream,6);P(0,2,32,11,4,15,3,ink)
    break
   case 'tom':
    for(let i=0;i<3;i++){
     const x=Math.sin(i*tau/3),z=-Math.cos(i*tau/3)
     C(2,3,4,ink,3,x*34,z*34)
     R([x*34,3,z*34],[0,23,0],2,steel)
    }
    C(24,8,9,ink,19);C(49,31,42,blue)
    for(const y of [31,67])C(y,35,6,red)
    C(69,34,4,cream)
    for(let i=0;i<12;i++){
     const a=i*tau/12,b=(i+1)*tau/12
     R([34*Math.sin(a),i%2?32:66,34*Math.cos(a)],[34*Math.sin(b),i%2?66:32,34*Math.cos(b)],1.6,gold)
    }
    break
   case 'piano':
    base(97,57,7,walnut)
    B(0,48,-8,92,85,39,oak)
    B(0,31,12,75,42,3,walnut)
    for(const s of sides)B(43*s,32,18,7,52,14,oak)
    P(0,50,19,97,8,37,3,walnut);keys(49,37,17)
    B(0,72,13,88,33,6,walnut);B(0,72,16,78,25,3,wood)
    B(0,65,18,20,3,2,gold)
    for(const x of [-7,0,7])B(x,9,20,4,4,13,gold)
    lid(98,58,6,walnut)
    break
   case 'amp':
    feet(36,20,8)
    F(0,40,0,92,68,54,8,jade);lid(83,50,5,mint)
    F(0,36,27,81,48,3,5,cream)
    grille(0,36,29,75,43,16,oak,true)
    grille(0,36,29.6,74,42,9,wood)
    F(0,64,27,79,9,2,2,ink)
    for(let i=-3;i<=3;i++)D(i*10,64,29,3,i===3?red:cream)
    F(0,43,31,25,11,3,4,red);B(0,43,33,16,3,1,cream,.2)
    break
   case 'accordion':
    base(86,55,7,walnut)
    B(0,41,0,49,65,43,ink)
    for(let i=-4;i<=4;i++)B(i*5,41,0,3,68-i%2*2,50,i%2?brown:rose)
    for(const s of sides)F(34*s,41,0,22,68,55,6,red)
    for(let i=0;i<10;i++){
     B(-34,15+5.7*i,28,16,5,2,cream)
     if(![2,6,9].includes(i))B(-30,18+5.7*i,30,9,3.5,3,ink)
    }
    for(let i=0;i<7;i++)for(const j of sides)D(34+j*4,15+i*8+(j+1)*2,28,2,cream)
    lid(85,56,7,brown)
    break
   case 'mixer':
    base(93,56,5,walnut)
    B(0,31,0,95,52,54,slate);lid(96,57,5,oak)
    for(const s of sides){
     B(s*44,31,27,6,52,5,wood)
     F(s*20,47,28,30,12,3,2,cream)
     B(20*s,46,30,1.6,9,2,ink,-s*.47)
    }
    for(let i=-4;i<=4;i++){
     B(i*9,24,28,3,22,2,ink)
     B(i*9,17+Math.round(12*Math.abs(Math.cos(i*2))),30,7,5,3,i%3?steel:red)
    }
    buttons(0,10,28,75,9,[red,steel,cream,pool]);break
   case 'organ':
    base(92,59,9,walnut)
    B(0,48,-8,87,83,34,oak)
    for(let i=-4;i<=4;i++){
     const l=30+Math.abs(i)*9
     C(25+l/2,4.5,l,gold,4.5,i*9,13,10)
     C(24+l,4.9,4,wood,4.9,i*9,13,10)
     B(i*9,18+l,17,5,5,2,ink)
    }
    B(0,18,16,90,20,16,walnut);keys(18,24,14)
    for(const s of sides)B(s*44,51,0,6,85,51,walnut)
    lid(96,60,7,wood)
    break
   case 'conga':
    C(4,22,8,ink)
    C(22,21,28,oak,28);C(54,28,36,wood,34);C(80,34,16,oak,31)
    C(87,34,6,slate);C(92,33,8,cream)
    for(let i=0;i<10;i++){
     const x=Math.sin(i*tau/10),z=Math.cos(i*tau/10)
     R([x*31,61,z*31],[x*33,85,z*33],1.6,steel)
     C(61,3,5,slate,3,x*31,z*31)
    }
    break
   case 'icebox':
    feet(24,23,7,walnut)
    F(0,51,-4,68,89,53,7,jade)
    for(const [y,t] of [[34,54],[78,32]]){
     F(0,y,25,67,t,17,6,mint)
     grip(-17,y+6,35,19,paper,steel)
    }
    F(17,82,34,18,7,2,3,jade);B(17,82,35,12,2,1,cream,.16)
    lid(55,51,5,mint)
    break
   case 'stove':
    feet(34,22,9,slate)
    F(0,45,0,83,76,57,5,cream)
    F(0,38,29,73,49,4,5,blue)
    F(0,37,31,63,31,3,6,ink)
    grip(0,58,33,53,steel)
    for(let i=0;i<4;i++)ring(-27+18*i,73,29,6,slate,red)
    B(0,29,33,57,1,1,steel)
    F(0,35,33,38,11,2,5,sun)
    B(0,32,34,39,5,2,steel)
    for(const x of [-8,0,8])B(x,39,34,2,4,1,brown,-.3)
    lid(86,61,5,slate)
    break
   case 'microwave':
    feet(39,21,7)
    F(0,31,0,96,50,56,6,steel);lid(89,56,6,steel)
    F(-11,31,28,68,43,3,5,ink)
    F(-15,31,30,53,32,2,6,slate)
    F(-15,23,31,43,5,1,2,steel)
    F(-15,27,32,23,8,1,3,red)
    for(const x of [-30,2])B(x,34,31.2,2,17,1,blue,-.47)
    F(17,31,31,4,30,6,2,cream)
    B(34,31,29,19,41,3,ink)
    B(34,43,31,15,7,1,jade)
    for(let i=0;i<3;i++)buttons(34,18+i*7,31,15,3,i===0?[red,cream,mint]:steel)
    break
   case 'espresso':
    base(85,69,8,walnut)
    grille(0,8,35,65,7,17,gold,true)
    B(0,33,-14,78,51,31,red)
    for(const s of sides){
     C(31,6,48,gold,6,s*34,20)
     C(45,7,11,ink,7,s*14,16)
     C(37,2,7,gold,2,s*14,16)
     R([s*14,44,18],[s*23,44,36],2.7,walnut)
    }
    C(15,8,14,paper,10,14,16);C(22,7,1,walnut,7,14,16)
    R([22,19,16],[27,17,16],1.5,cream);R([21,12,16],[27,17,16],1.5,cream)
    F(0,65,0,87,31,57,8,gold)
    dial(0,65,29,14)
    for(const x of [-28,28])ring(x,65,29,8,walnut,red)
    lid(86,61,8,brown)
    break
   case 'cooler':
    P(0,23,0,84,46,57,8,red)
    lid(91,61,15,paper,8)
    for(const s of sides){
     B(s*44,37,0,7,6,24,ink)
     B(s*47,33,0,4,4,22,steel)
    }
    F(0,26,29,34,15,3,7,cream)
    for(let i=-1;i<=1;i++)B(0,26,31,12,2,1,jade,i*Math.PI/3)
    B(0,43,31,13,12,2,slate);B(0,43,32,8,6,1,steel)
    break
   case 'rice':
    C(4,28,8,slate)
    C(12,28,9,cream,33)
    C(30,33,28,cream,35);C(46,35,5,jade)
    C(55,37,13,mint,34);C(64,34,6,mint,30)
    F(0,29,33,28,21,5,6,jade)
    F(0,26,36,16,8,3,4,cream);D(0,35,36,3,sun)
    for(const s of sides)P(s*37,45,0,17,6,20,3,slate)
    break
   case 'toaster':
    base(89,59,9,walnut)
    F(-3,33,0,80,49,56,10,gold)
    lid(55,51,6,gold)
    for(const s of sides){
     B(s*16,59,24,20,2,6,steel)
     B(s*16,59,26,17,2,4,ink)
    }
    F(27,34,29,6,33,2,3,walnut)
    F(28,42,32,19,7,5,2,red)
    ring(-24,25,29,10,walnut,cream)
    B(-23,28,31,2,8,1,red,-.4)
    for(let i=0;i<4;i++)B(-4+i*5,24,28,2,10,1,wood)
    break
   case 'waffles':
    feet(26,22,9)
    C(17,33,18,red,36)
    C(28,36,6,ink);C(37,36,13,red,35)
    C(47,35,7,brown,31);C(51,31,4,red,30)
    for(const x of [-20,20])R([x,37,22],[x,37,38],2.5,steel)
    R([-22,37,38],[22,37,38],4,ink)
    for(let x=-4;x<=4;x++)B(x*4,37,38,2,9,8,walnut)
    D(0,18,34,4,gold,4);B(0,28,-33,34,14,7,slate)
    break
   case 'trunk':
    B(0,36,0,92,70,61,leaf)
    for(const y of [4,51,69])B(0,y,0,96,8,64,walnut)
    for(const s of sides){
     B(32*s,36,0,7,71,66,wood)
     for(const y of [6,51,67]){
      F(42*s,y,33,10,10,2,2,gold);D(42*s,y,35,1.4,walnut)
     }
     for(let i=0;i<4;i++)D(32*s,12+i*16,34,1.4,walnut)
    }
    B(0,51,33,17,16,3,gold);ring(0,51,35,5,wood,ink,.45)
    grip(0,29,33,28,walnut,gold)
    break
   case 'cases':
    for(const [i,c,x,w] of [[0,oak,0,97],[1,pool,-5,82],[2,brown,4,72]]){
     const y=i*28+14
     F(x,y,0,w,28,59-i*3,6,c)
     B(x,y,30-i*1.5,w-1,2,1,walnut)
     for(const s of sides){
      B(x+s*(w/2-12),y,0,6,27,62-i*3,i===1?cream:walnut)
      B(x+s*(w/2-12),y,32-i*1.5,7,6,2,gold)
     }
     grip(x,y,31-i*1.5,24,ink,gold)
    }
    break
   case 'hatbox':
    C(26,35,52,rose);C(53,36.8,12,plum);C(58.5,37,3,rose)
    for(const s of sides){
     B(s*4,30,0,8,59.4,74,paper)
     B(s*5,30,0,2,59.6,75,red)
     F(7*s,46,37,13,8,2,4,gold)
     B(s*6,37,37,5,14,1,gold,.4*s)
    }
    D(0,46,38,4,sun)
    break
   case 'suitcase':
    for(const x of [-26,26])for(const z of [-21,21]){
     D(x,5,z,5,ink,6);D(x,5,z+3,2,steel);B(x,11,z,5,9,6,ink)
    }
    F(0,49,0,72,70,53,10,pool);lid(56,50,5,pool)
    for(let i=-3;i<=3;i++)F(i*8,49,27,4,53,4,2,jade)
    for(const s of sides)B(36*s,49,0,2,51,5,ink)
    F(-12,52,30,18,15,3,4,cream)
    D(-12,52,32,5,red);F(19,32,30,16,8,3,2,gold)
    break
   case 'post':
    base(86,61,63,pool)
    for(const y of [8,54]){
     brace(y,31,79,paper,8)
     for(let i=-4;i<=4;i++)B(i*8,y,32,4,8,1,i%2?blue:red,-.44)
    }
    for(const y of [29,35,41])B(11,y,31,24,2,2,ink)
    F(-23,33,31,21,21,2,2,paper);D(-23,33,33,8,red)
    B(0,30,0,88,2,63,cream);B(-7,31.5,0,2,62.6,65,cream)
    break
   case 'roller':
    for(const x of [-23,23])for(const z of [-18,18]){
     D(x,6,z,6,ink,6);B(x,13,z,5,12,5,slate)
    }
    F(0,55,-5,66,82,48,10,slate)
    for(const [y,t] of [[33,29],[70,35]]){
     F(0,y,22,55,t,14,6,blue)
     B(0,y+t/2-7,29,49,2,2,ink)
     B(y===33?-18:15,y+t/2-11,30,3,9,2,gold,-.23)
    }
    for(const s of sides)B(31*s,54,19,3,66,2,sun)
    F(0,69,30,16,8,2,3,cream);lid(56,50,6,slate)
    break
   case 'duffel':
    F(0,27,0,93,54,43,21,leaf)
    P(0,27,0,92,39,59,18,leaf)
    for(const s of sides){
     B(23*s,29,0,7,50,60,sun)
     R([23*s,50,28],[9*s,37,33],2.5,sun)
    }
    R([-11,37,33],[11,37,33],3.5,walnut)
    F(0,19,30,28,12,2,3,cream)
    B(0,19,31,18,4,1,jade)
    lid(64,51,6,walnut,7)
    break
   case 'doctor':
    F(0,24,0,91,48,57,10,walnut)
    F(0,45,0,75,36,50.5,12,oak)
    lid(68,51,6,gold)
    F(0,31,29,33,30,4,6,cream)
    B(0,31,32,22,7,2,red);B(0,31,32,7,22,2,red)
    F(0,56,26,15,10,3,3,gold);D(0,56,28,3,walnut)
    for(const s of sides)B(s*30,24,29,4,42,2,wood)
    break
   case 'oil':
    C(44,33,84,blue)
    C(44,34,30,cream)
    for(const y of [3,26,62,85])C(y,36,6,slate)
    D(0,42,34,9,red)
    R([0,46,34],[0,56,34],8,red,.5)
    D(-3,40,35,2,paper)
    break
   case 'safe':
    base(74,58,9,slate)
    F(0,47,0,79,77,55,8,ink)
    F(0,47,27,70,68,5,6,steel)
    F(0,47,31,62,60,5,6,slate)
    for(const y of [29,66])F(32,y,32,9,17,4,3,ink)
    ring(-4,50,34,20,gold,ink)
    for(let i=0;i<16;i++)D(-4+13*Math.sin(i*tau/16),50+13*Math.cos(i*tau/16),36,1.1,cream,1,8)
    ring(-4,50,37,10,steel,walnut)
    B(-4,55,39,2,8,1,cream,.42)
    F(-27,44,35,5,23,4,2,gold)
    lid(78,59,6,slate)
    break
   case 'vise':
    feet(31,23,34,walnut,6)
    P(0,31,0,91,10,63,4,wood)
    C(39,27,8,slate,18)
    B(0,51,0,29,20,37,blue)
    F(0,59,0,75,19,43,7,blue)
    for(const s of sides){
     B(26*s,69,0,18,16,49,pool)
     B(26*s,75,0,20,6,51,slate)
    }
    lid(79,54,6,oak)
    D(-24,60,22,9,ink,6);D(-24,60,27,6,steel,6)
    R([-35,43,28],[-14,76,28],1.8,steel)
    D(-35,43,28,4,red,6);D(-14,76,28,4,red,6)
    break
   case 'panel':
    base(70,50,7,slate)
    B(0,47,0,72,83,49,jade)
    B(0,46,25,64,75,3,blue)
    F(0,64,28,57,31,4,5,cream);dial(0,64,31,14)
    for(const s of sides){
     B(s*20,28,28,12,29,4,ink)
     for(const y of [19,37])B(20*s,y,32,11,6,6,gold)
     C(28,4,14,paper,4,s*20,32)
     R([s*7,22,28],[s*7,37,37],2,steel)
    }
    B(0,36,38,21,7,6,red);lid(77,52,5,jade)
    break
   case 'generator':
    for(const s of sides){
     F(0,5,27*s,94,10,7,4,sun)
     for(const k of sides)B(44*k,34,27*s,6,57,6,sun)
    }
    F(-7,30,0,63,42,50,8,slate)
    B(29,31,0,20,43,49,steel);P(0,9,0,86,5,55,2,slate)
    ring(-14,30,26,20,red,ink)
    spokes(-14,30,28,16,9,red,2);ring(-14,30,30,8,cream,slate)
    grille(28,24,24.8,15,21,6,ink)
    D(28,44,26,5,ink)
    F(0,55,0,82,11,49,5,red)
    lid(96,63,9,sun,4)
    break
   case 'bench':
    for(const s of sides)for(const z of [-21,21]){
     const x=s*38
     B(x,3,z,12,6,11,walnut)
     R([x,5,z],[s*25,70,z],5,oak)
    }
    B(0,25,0,78,7,51,wood)
    B(0,57,0,68,28,49,oak)
    B(-12,57,27,35,9,3,steel,.26)
    for(let i=0;i<8;i++)B(-25+i*4,49+i*1.05,27,3,3,2,steel,.7)
    F(9,62,27,15,13,5,3,red)
    F(9,62,30,7,6,1,2,ink)
    B(19,55,27,4,21,2,gold);B(25,46,27,14,4,2,gold)
    lid(98,66,10,wood)
    break
   case 'press':
    base(85,62,9,slate)
    for(const s of sides){
     C(51,6,84,jade,4,s*33,1,10)
     for(const y of [14,87])C(y,8,12,ink,8,s*33,1,10)
    }
    B(0,22,0,72,9,49,walnut)
    B(0,29,0,59,6,41,steel)
    C(67,7,49,ink)
    many(6,i=>C(50+i*6,9,3,steel))
    B(0,47,0,49,8,41,jade)
    R([0,62,0],[0,62,27],5,slate)
    wheel(0,62,28,22,jade)
    D(15,61,33,4,wood,9)
    lid(84,60,8,jade)
    break
   case 'welder':
    for(const s of sides)for(const z of [-21,21]){
     D(27*s,8,z,8,slate,9)
     D(27*s,8,z+5,4,steel)
     B(27*s,15,z,5,11,6,ink)
    }
    F(0,46,0,79,58,49,7,blue)
    F(0,60,25,67,23,5,5,ink)
    dial(-18,60,28,11)
    for(const x of [7,22])ring(x,60,28,6,steel,red)
    grille(14,34,25,34,16,6,slate)
    many(16,i=>{
     const p=a=>[-18+14*Math.sin(a*tau/16),31+14*Math.cos(a*tau/16),30]
     R(p(i),p(i+1),3,ink)
    })
    D(-23,44,27,4,gold,8)
    B(-3,29,32,5,19,6,red,-.15)
    lid(84,56,6,steel)
    break
   case 'wash':
    base(70,58,8,slate)
    F(0,46,0,78,82,59,5,cream)
    F(0,76,29,73,16,4,3,pool)
    ring(20,76,32,7,slate,paper)
    B(-16,76,32,28,7,2,blue)
    ring(0,36,30,29,steel,ink)
    D(0,36,33,21,blue)
    for(const [x,y,r] of [[-12,31,7],[-7,25,7],[3,26,10],[12,31,7],[-5,36,5],[10,46,4],[-10,48,3],[1,42,2]])D(x,y,34,r,paper)
    F(25,36,32,5,14,4,2,paper)
    lid(80,61,5,steel)
    break
   case 'dryer':
    base(77,57,7,ink)
    F(0,42,0,82,78,59,7,sun)
    F(0,68,30,74,15,3,3,walnut)
    for(const x of [-25,25])ring(x,68,32,6,steel,paper)
    B(0,68,32,25,6,1,gold)
    F(0,34,30,66,48,4,8,cream)
    D(0,34,32,21,slate)
    B(-3,36,34,13,25,2,red,.38)
    B(-6,44,35,13,4,1,cream,.38)
    F(4,25,34,19,9,2,4,red)
    D(10,25,35,4,paper);F(27,34,33,4,12,3,2,walnut)
    lid(79,61,6,cream)
    break
   case 'spools':
    base(98,53,7,oak)
    for(const [x,y,t,c] of [[-31,7,54,jade],[0,7,32,red],[0,39,25,plum],[31,7,57,gold]]){
     for(const k of [y+2,y+t-2])C(k,15,4,wood,15,x,3)
     C(y+t/2,12,t-6,c,12,x,3)
     many(6,i=>C(y+6+(t-12)*i/5,12.8,1.5,c,12,x,3))
     for(const s of sides)R([x+7*s,y+4,13],[x-7*s,y+t-4,13],.65,cream)
    }
    for(const s of sides)B(s*43,36,-18,5,62,6,oak)
    lid(98,54,8,wood)
    break
   case 'notions':
    for(let i=0;i<3;i++){
     const w=91-i*9
     F(0,10+20*i,0,w,20,56,3,i%2?wood:oak)
     B(0,17+20*i,28,w-3,3,2,walnut)
     for(const s of sides)D(34*s,9+i*20,32,2,gold)
    }
    for(const s of sides)for(const k of sides)B(k*30,30,30,45,4,2,walnut,s*1.22)
    ring(0,33,30,13,red,rose)
    for(const s of sides)for(const k of sides)D(s*3,33+k*3,32,1.5,ink)
    lid(80,60,4,wood)
    break
   case 'hamper':
    C(37,27,74,oak,34)
    many(18,i=>{
     const a=i*tau/18,x=Math.sin(a),z=Math.cos(a)
     R([x*27,2,z*27],[x*34,70,z*34],1.5,wood)
    })
    many(10,i=>C(4+7*i,29+i*.69,4,i%3?wood:cream,29+i*.69))
    C(72,37,14,paper,36)
    C(70,37.3,4,red,37)
    C(83,37,10,wood)
    break
   case 'sewing':
    F(0,32,0,88,64,53,10,plum)
    F(0,30,27,80,48,4,5,rose)
    for(let i=0;i<7;i++)for(let j=0;j<4;j++){
     const x=-32+i*10.7,y=14+j*10.5,c=[paper,red,gold,pool,plum][(i*2+j)%5]
     B(x,y,29,7,7,1,c,Math.PI/4)
    }
    B(0,50,30,78,3,2.5,cream)
    F(0,51,32,13,11,3,3,gold);D(0,51,34,2,walnut)
    lid(78,54,6,plum,6)
    break
   case 'treadle':
    for(const s of sides)for(const z of [-20,20]){
     C(2,4,4,ink,4,s*35,z)
     R([s*35,3,z],[s*27,44,z],2.5,slate)
    }
    wheel(23,24,24,16,slate);R([23,24,20],[23,24,-20],2,slate)
    B(0,13,0,70,3,5,ink);for(const s of sides)B(s*33,13,0,4,3,43,ink)
    B(-7,14,2,23,4,29,steel)
    P(0,43,0,94,7,55,3,oak)
    for(const s of sides)B(s*40,67,-19,4,47,4,walnut)
    F(17,64,0,19,35,20,6,ink)
    F(-3,73,0,58,14,21,6,ink)
    B(-1,73,11,44,3,1,gold)
    B(-24,66,0,11,17,20,ink);B(-24,54,0,2,12,3,steel)
    B(0,48,0,65,4,27,ink)
    R([26,72,0],[33,72,0],14,gold)
    lid(94,54,7,wood)
    break
   case 'cart':
    for(const x of [-32,32])for(const z of [-21,21]){
     D(x,7,z,7,ink,6);D(x,7,z+3,4,steel)
     B(x,18,z,4,20,4,steel)
    }
    P(0,23,0,81,6,56,3,blue)
    for(let i=0;i<4;i++)F(i%2?3:-3,32+11*i,0,64+i*3,11,45,5,[rose,cream,gold,pool][i])
    for(const s of sides){
     for(let i=-4;i<=4;i++)R([i*9,24,s*26],[i*10.5,73,s*30],1.5,blue)
     for(let i=-2;i<=2;i++)R([36*s,24,i*10],[42*s,73,i*12],1.5,blue)
     B(0,49,s*28,81,3,3,blue)
     B(s*39,49,0,3,3,59,blue)
    }
    lid(93,65,7,pool)
    break
   case 'dial':
    base(83,59,8,ink,7)
    F(0,29,0,76,45,57,10,red)
    F(0,45,2,57,19,41,7,red)
    F(0,55,0,92,11,46,5,brown)
    for(const s of sides)F(36*s,48,0,21,21,53,8,brown)
    ring(0,29,30,21,ink,gold,.91)
    for(let i=0;i<10;i++)D(15*Math.sin(i*.565+1.3),29+15*Math.cos(i*.565+1.3),32,3,ink)
    ring(0,29,32,9,walnut,cream)
    lid(64,49,5,brown)
    break
   case 'type':
    base(92,61,10,slate)
    F(0,28,0,85,38,55,6,blue)
    B(0,51,-13,61,43,5,paper)
    for(let i=0;i<3;i++)B(-7,54+i*5,-10,30+i*5,1,1,slate)
    for(const s of sides)B(40*s,58,-20,5,33,7,wood)
    R([-46,44,-4],[46,44,-4],6,ink)
    F(0,40,25,76,13,9,4,pool)
    B(0,40,30,26,4,1,gold)
    for(let i=0;i<9;i++)for(const j of [0,1])D(-34+i*8+j*4,20+j*8,29,3.5,cream,5)
    B(0,12,31,39,4,4,cream)
    lid(93,58,6,oak)
    break
   case 'till':
    F(0,14,0,88,28,59,3,walnut)
    B(0,14,30,78,17,3,oak)
    grip(0,14,33,23,gold)
    F(0,40,0,82,31,53,7,wood)
    F(0,67,-8,72,37,41,7,gold)
    F(0,66,13,58,21,3,4,jade)
    for(let i=-2;i<=2;i++){
     F(i*10,66,15,7,14,2,2,cream)
     B(i*10,66,16,7,2,1,ink)
    }
    for(let i=-4;i<=4;i++)for(const y of [34,44])D(i*8,y,28,3.5,i%3?cream:ink,5)
    lid(72,53,6,gold)
    break
   case 'index':
    base(91,56,6,walnut)
    B(0,34,0,88,58,55,blue)
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
     const x=i*28,y=16+j*18
     F(x,y,28,26,16,3,2,slate)
     B(x,y+2,30,18,7,2,[paper,gold,rose,mint][(i+j+1)%4])
     grip(x,y-4,32,11,gold)
    }
    lid(94,59,6,blue)
    break
   case 'time':
    base(68,54,6,slate)
    F(0,44,0,65,77,50,10,jade)
    ring(0,51,26,27,ink,paper,.89)
    for(let i=0;i<12;i++)B(20*Math.sin(i*tau/12),51+20*Math.cos(i*tau/12),28,2,4,1,slate,-i*tau/12)
    R([0,51,29],[-9,58,29],2,ink)
    R([0,51,29],[14,60,29],1.4,ink)
    D(0,51,31,3,red)
    B(0,17,26,43,6,4,ink)
    B(4,13,28,22,10,1,gold)
    lid(60,51,6,steel)
    break
   case 'printer':
    base(88,53,8,slate)
    F(0,28,0,94,43,52,7,steel)
    F(0,26,26,80,23,4,4,ink)
    B(0,17,30,69,4,18,slate)
    B(-2,20,29,45,2,21,paper)
    B(0,47,0,91,11,51,blue)
    buttons(19,47,27,37,6,[cream,cream,cream,gold,jade,red])
    F(0,59,0,93,14,57,4,cream)
    B(0,66,0,86,3,52,pool)
    lid(93,57,7,cream)
    break
   case 'fan':
    base(75,52,8,blue)
    F(0,44,0,78,74,49,13,cream)
    ring(0,44,25,34,slate,blue,.9)
    for(let i=0;i<4;i++){
     const a=i*tau/4
     B(13*Math.cos(a),44+13*Math.sin(a),27,24,14,2,mint,a+.3)
     D(20*Math.cos(a),44+20*Math.sin(a),27,10,mint)
    }
    spokes(0,44,29,32,11,cream,1.2)
    ring(0,44,31,8,ink,gold)
    lid(68,50,7,pool)
    break
   case 'scale':
    base(75,57,9,walnut)
    F(0,37,0,61,59,49,7,red)
    dial(0,37,26,27)
    C(68,20,8,walnut,32)
    lid(96,65,8,gold,7)
    break
   default:throw Error('Unknown find '+item.id)
  }
 }
 globalThis.ScribbleFurniture.addSeries(rows,draw)
})()
