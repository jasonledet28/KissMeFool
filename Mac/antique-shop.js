// Corner antiques. Turned pieces, paintings, textiles and postcards share a
// palette. All scenes are originals painted when the room is first visited.
;(()=>{
 const T=THREE,pi=Math.PI,turn=pi*2
 const ink='#30272a',black='#242528',ivory='#fff0cc',chalk='#fffae3',brass='#db9d42',gold='#ffe091',
       cherry='#8e4736',walnut='#59332a',oak='#be7348',wax='#f5ba74',red='#ad3c39',wine='#772c32',
       sage='#7a9062',fir='#30564b',aqua='#89b6a0',blue='#4e7b85',navy='#35495c',pink='#df8774'
 const enamel=[ivory,pink,fir,blue,brass,red,aqua,wine]
 function pen(g){
  g.lineCap=g.lineJoin='round'
  const paint=(f,b,k)=>{
   if(f){g.fillStyle=f;g.fill()}
   if(b){g.lineWidth=b;g.strokeStyle=k;g.stroke()}
  }
  function box(x,y,w,h,f,b=0,r=0,k=ink){
   g.beginPath()
   if(r)g.roundRect(x,y,w,h,r)
   else g.rect(x,y,w,h)
   paint(f,b,k)
  }
  function oval(x,y,w,h,f,b=0,k=ink,angle=0){
   g.beginPath();g.ellipse(x,y,w,h,angle,0,turn);paint(f,b,k)
  }
  function path(pts,f,b=0,k=ink){
   g.beginPath();g.moveTo(pts[0],pts[1])
   for(let j=2;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1])
   if(f)g.closePath()
   paint(f,b,k)
  }
  const stroke=(col,w,...p)=>path(p,null,w,col)
  const text=(s,x,y,size,w,col)=>{
   g.font='bold '+size+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y,w)
  }
  function place(x,y,s,t,draw){
   g.save();g.translate(x,y);g.rotate(t);g.scale(s,s);draw();g.restore()
  }
  function bloom(x,y,r,c,k){
   for(let j=0;j<6;j++){const a=j*pi/3;oval(x+Math.sin(a)*r*.63,y+Math.cos(a)*r*.63,r*.39,r*.39,c)}
   oval(x,y,r*.37,r*.37,k)
  }
  // Horizontal and vertical formats use the same 100-unit drawing area.
  function picture(x,y,w,h,n){
   g.save();g.translate(x,y);g.scale(w/100,h/100);box(0,0,100,100,ivory);g.clip()
   switch(n%6){
    case 0: // East River ferry
     box(0,0,100,100,'#e8b36d');oval(28,32,13,16,gold)
     for(let j=0;j<11;j++)box(j*10,55-j%4*6,10,24,j%2?'#916051':'#ad7357')
     box(0,62,100,38,blue);stroke(navy,5,0,49,100,49)
     for(let i=0;i<2;i++){
      const a=i*55+22
      box(a-4,14,8,55,walnut)
      stroke(walnut,2,a-31,44,a-19,39,a,15,a+17,39,a+31,44)
      for(let k=-3;k<4;k++)stroke(walnut,.77,a+k*5,19+Math.abs(k)*7,a+k*5,48)
     }
     path([15,74,42,74,35,81,19,81],ink);box(21,69,12,5,ivory)
     for(let j=0;j<9;j++)box(j*11,84+j%3*5,8,1.4,aqua)
     break
    case 1:
     box(0,0,100,100,'#edd9ae');stroke(fir,2,51,89,48,43,52,14)
     for(let j=0;j<4;j++)for(let s of [-1,1]){
      const y=82-16*j+(s===1?4:0)
      stroke(fir,1,49,y,24*s+50,y-12);oval(17*s+50,y-9,15,5,j%2?sage:fir,1,fir,-s*.53)
     }
     bloom(52,16,14,red,brass);bloom(24,48,9,pink,wine);bloom(70,62,10,wine,gold)
     box(33,93,34,1.6,oak);break
    case 2:
     box(0,0,100,100,'#acc8c3');oval(73,21,12,15,ivory)
     path([0,56,33,9,70,50,84,24,103,50,103,100,0,100],blue)
     path([22,25,33,9,46,24,35,20,31,27],chalk)
     path([0,49,67,66,100,55,100,100,0,100],sage)
     path([0,80,39,79,100,61,100,100,0,100],fir)
     for(let k=0;k<3;k++){const x=7+10*k;path([x-9,79,x,31+k*8,x+8,79],ink)}
     path([47,70,54,60,64,70],red);box(49,70,13,11,ivory);box(52,74,5,7,cherry);break
    case 3:
     box(0,0,100,100,blue);oval(48,75,44,60,'#739da1')
     oval(50,92,30,44,ink);path([24,43,25,12,41,26,61,26,78,12,74,46],ink)
     oval(49,44,27,22,ink)
     for(let x of [38,62]){oval(x,42,6,6,gold);oval(x,42,2,6,ink)}
     path([46,49,55,49,50,54],pink);path([23,64,49,71,77,64,49,82],red)
     oval(50,80,5,5,brass);for(let j=0;j<3;j++)stroke(ivory,1,14,48+j*4,37,49+j*2)
     break
    case 4:
     box(0,0,100,100,'#e7b789');oval(70,36,18,21,ivory)
     box(0,61,100,39,navy);stroke(ink,2,42,13,42,67)
     path([11,59,40,18,40,59],ivory);path([46,25,46,60,68,60],red)
     path([13,64,77,64,68,75,27,75],walnut)
     for(let j=0;j<8;j++)box(13*j,82+(j%2)*6,11,2,aqua);break
    case 5:
     box(0,0,100,100,'#4a6753');box(0,84,100,16,cherry)
     for(let j=0;j<8;j++){
      const a=j*4.3,x=50+27*Math.cos(a),y=30+18*Math.sin(a)
      stroke(sage,2,50,64,x,y);bloom(x,y,11,[pink,gold,ivory,red][j%4],brass)
     }
     oval(50,70,19,19,blue,1);box(34,48,32,8,aqua,1);oval(41,67,2,6,ivory)
   }
   g.restore()
  }
  function frame(x,y,w,h,n){
   box(x+4,y+5,w,h,'#5f433450',0,2)
   box(x,y,w,h,n%2?walnut:oak,2,2)
   box(x+3,y+3,w-6,h-6,brass,2,2,gold)
   box(x+8,y+8,w-16,h-16,ivory,2,0,walnut)
   for(let u of [5,w-5])for(let v of [5,h-5])oval(x+u,y+v,2.7,2.7,gold,1,walnut)
   for(let i=13;i<w-10;i+=8)for(let v of [5,h-5])oval(x+i,y+v,1,1,walnut)
   picture(x+12,y+12,w-24,h-24,n)
  }
  function clock(x,y,r){
   oval(x+3,y+4,r,r,'#5f43345f')
   oval(x,y,r,r,walnut,2);oval(x,y,r-4,r-4,brass,1.5);oval(x,y,r-8,r-8,ivory,2)
   place(x,y,1,0,()=>{
    for(let j=0;j<12;j++){
     if(j%3===0)text(['XII','III','VI','IX'][j/3],Math.sin(j*pi/6)*(r-16),-Math.cos(j*pi/6)*(r-16),11,19,ink)
     else place(0,0,1,j*pi/6,()=>stroke(ink,2,0,12-r,0,17-r))
    }
    stroke(ink,3,-r*.4,-r*.23,0,0,r*.29,-r*.57);oval(0,0,3,3,brass,1)
   })
  }
  return {box,oval,path,stroke,text,place,bloom,picture,frame,clock}
 }
 function walls(o){
  const {g,W,H,rr}=o,{box,bloom}=pen(g)
  box(0,0,W,H,'#cfaf7c')
  for(let x=0;x<W;x+=24){
   box(x,0,1.5,H,'#af915c66')
   for(let y=18+(x%48?15:0);y<H;y+=30)bloom(x+12,y,5,'#eddaac59','#976a475e')
  }
  box(0,0,W,16,ivory,2);box(0,16,W,6,walnut,1)
  box(0,H-100,W,100,'#724133',2)
  for(let x=0;x<W;x+=52)box(x+4,H-85,44,70,cherry,2,2,walnut)
  box(0,H-101,W,8,oak,2);box(0,H-11,W,12,walnut,2)
  for(let n=0;n<1900;n++)box(rr()*W,rr()*H,rr()*4,1,'#63372513')
 }
 function streetWindow(g,x,y,w,h){
  const {box,path,stroke}=pen(g)
  g.save();g.translate(x,y)
  box(-7,-8,w+14,h+19,black,3,3);box(-1,-1,w+2,h+2,'#b0ccc9');g.clip()
  for(let j=-1;j*111<w;j++){
   const u=111*j+16,top=15+(j%3)*14
   box(u,top,111,h,j%2?'#c98257':'#aa6044',2,0,walnut)
   box(u,top,111,9,'#f6cd96',2)
   for(let r=0;r<4;r++)for(let b=0;b<2;b++){
    const v=top+22+r*52,l=u+b*46+17
    box(l,v,28,37,'#4c5252',4,2,'#ebba8a');box(l,v+13,28,3,'#dfb380')
    stroke('#c0d9cd73',3,l+4,v+10,l+9,v+6)
   }
  }
  box(0,h-51,w,51,'#d4bb91');box(0,h-27,w,19,'#83847d')
  box(0,0,w,h,'#ffeece56')
  for(let j=0;j<w;j+=168)path([j+49,0,j+108,0,j+11,h,j-21,h],'#fff6dc45')
  for(let j=1;j<w/97;j++)box(j*97,0,6,h,black)
  box(0,42,w,6,black);box(0,h-9,w,9,black)
  g.restore()
  box(x-12,y+h+8,w+24,9,cherry,2)
 }
 function floor({g,W,H,rr}){
  const {box,oval,path,stroke,bloom}=pen(g)
  for(let y=-6;y<H;y+=27)for(let x=-194*rr();x<W;x+=194){
   box(x,y,194,27,['#af6844','#b66d48','#c47c4d','#b86c42'][Math.floor(rr()*4)],1.5,0,'#7c472c')
   for(let j=0;j<7;j++)box(x+rr()*128,y+3+19*rr(),10+rr()*45,.74,j%2?'#813e265f':'#f4b17e55')
   for(let v of [5,22])oval(x+5,y+v,1,1,walnut)
  }
  path([0,331,0,705,536,817,638,659],'#ffe7a72e')
  for(let i=0;i<4;i++)path([0,349+i*84,0,419+i*84,395,578+i*62,402,531+i*62],'#fff6df25')
  box(0,0,W,121,'#48292b48');box(0,152,115,301,'#44262756');box(W-127,97,130,480,'#44262756')
  // Traditional medallion rug. Its long axis leads from the glass door to the counter.
  g.save();g.translate(W/2-122,H/2+12)
  for(let x=-150;x<=150;x+=5){stroke(ivory,2.7,x,-233,x+2,-218);stroke(ivory,2.7,x,233,x+2,219)}
  box(-155,-222,310,444,wine,3);box(-146,-213,292,426,brass,2)
  box(-142,-209,284,418,fir,1);box(-122,-189,244,378,gold,2)
  box(-117,-184,234,368,'#a34336',2)
  for(let j=-6;j<=6;j++)for(let d of [-1,1])bloom(d*132,j*30,7,ivory,oak)
  for(let j=-4;j<=4;j++)for(let d of [-1,1])bloom(j*30,d*199,7,brass,wine)
  for(let j=0;j<3;j++){
   const l=[105,96,78][j]
   path([0,-l*1.57,l,0,0,l*1.57,-l,0],[gold,fir,aqua][j],2,walnut)
  }
  for(let x of [-1,1])for(let y of [-1,1]){
   path([x*108,y*175,x*108,y*73,x*26,y*175],fir,2,ivory)
   bloom(x*83,y*144,15,brass,wine);bloom(x*54,y*72,6,ivory,walnut)
  }
  for(let y of [-80,80])bloom(0,y,17,wine,brass)
  bloom(0,0,48,ivory,wine);bloom(0,0,24,red,brass)
  for(let j=0;j<2700;j++)box(rr()*300-150,rr()*440-220,4,1,'#f7daac24')
  g.restore()
  oval(594,415,68,50,'#39282840')
  box(252,H-95,221,95,fir,3);box(260,H-86,205,76,null,2,1,brass)
  for(let x=269;x<465;x+=9)box(x,H-80,2,65,'#243c33')
 }
 function tin({g,W,H}){
  const {box,bloom,path}=pen(g)
  box(0,0,W,H,'#f1dfbb')
  for(let x=-9;x<W;x+=64)for(let y=-12;y<H;y+=64){
   box(x,y,64,64,'#eee2c8',2,3,'#ad9d86')
   path([x+3,y+32,x+32,y+3,x+61,y+32,x+32,y+61],null,2,'#b8ab93')
   bloom(x+32,y+32,15,'#cdbfa4','#f6edce')
   for(let u of [8,56])for(let v of [8,56])box(x+u-3,y+v-3,6,6,'#cdbfa4',0,2)
  }
 }
 function lamps(group,h){
  roomPart(group,'Milk glass and enamel pendants',0,0,0,(box,disk,add)=>{
   for(const [x,z,y,k] of [[-3,-1.73,2.58,fir],[.38,-1.87,2.66,ivory],[3.24,-1.7,2.63,wine],[-1.65,.59,2.53,ivory],[1.7,.79,2.58,fir]]){
    const bell=(a,b,r,v,c)=>add(new T.CylinderGeometry(a,b,r,20).translate(x,y+v,z),c)
    box(x,(h+y)/2,z,.018,h-y,.018,ink)
    bell(.16,.115,.08,h-y-.04,ink);bell(.078,.078,.13,.29,brass)
    bell(.078,.2,.1,.21,k);bell(.2,.37,.17,.076,k)
    bell(.385,.385,.049,0,ink);bell(.368,.36,.024,-.034,gold)
    add(new T.SphereGeometry(.114,12,8).translate(x,y-.04,z),chalk)
   }
  })
 }
 // Low polygon turned wood and porcelain profiles all batch into roomPart.
 function turner(add){
  return (x,y,z,profile,k,n=12)=>{
   const pts=[]
   for(let j=0;j<profile.length;j+=2)pts.push(new T.Vector2(profile[j],profile[j+1]))
   add(new T.LatheGeometry(pts,n).translate(x,y,z),k)
  }
 }
 function pots(add,x,y,z,n){
  const lathe=turner(add),k=enamel[n%8],trim=n%8===0?blue:ivory
  switch(n%4){
   case 0:
    lathe(x,y,z,[0,0,.09,0,.15,.08,.135,.18,.06,.24,.07,.32,.086,.34,0,.34],k)
    lathe(x,y,z,[.15,.09,.147,.125],trim);break
   case 1:
    lathe(x,y,z,[0,0,.065,0,.11,.06,.085,.22,.045,.29,.044,.4,.067,.43,0,.43],k)
    lathe(x,y,z,[.049,.35,.049,.38],gold);break
   case 2:
    for(let j=0;j<3;j++){
     lathe(x,y+j*.056,z,[.05,0,.145,.086,.162,.133,0,.133],j%2?ivory:k)
     lathe(x,y+j*.056,z,[.162,.11,.168,.126],brass)
    }break
   case 3:
    lathe(x,y,z,[.065,0,.105,.04,.118,.175,0,.178],k)
    add(new T.TorusGeometry(.057,.016,5,10).translate(x+.12,y+.097,z),k)
    lathe(x,y,z,[.117,.149,.121,.169],trim)
  }
 }
 function crockery(group){
  roomPart(group,'Tall cabinet of porcelain, café cups and glazed bowls',3.32,0,-3.37,(box,disk,add)=>{
   box(0,1.36,-.329,1.97,2.72,.065,'#422d26')
   for(let s of [-1,1])box(s*.954,1.36,0,.076,2.72,.65,walnut)
   for(let j=0;j<=5;j++){
    const y=.12+.512*j
    box(0,y,0,1.97,.069,.69,oak)
    box(0,y-.037,.346,1.97,.035,.015,walnut)
    if(j===5)break
    for(let i=0;i<5;i++)pots(add,(i-2)*.36,y+.035,.13,3*j+i)
   }
   box(0,2.75,0,2.04,.088,.75,walnut);box(0,2.806,0,2.08,.036,.77,brass)
   for(let i=0;i<4;i++){
    disk((i-1.5)*.47,3,-.13,.223,.069,ivory)
    disk((i-1.5)*.47,3,-.093,.169,.012,blue)
    disk((i-1.5)*.47,3,-.082,.14,.012,ivory)
   }
  })
 }
 function games({g,W,H}){
  const {box,picture,text}=pen(g)
  g.scale(W/394,H/510);box(0,0,394,510,wine)
  const titles=['DOMINOES','UFO','CHESS','LADDERS','CHECKERS','BLOCKS','JIGSAW','BINGO']
  for(let j=0;j<4;j++){
   let y=j*128
   box(3,y+4,388,118,'#492729')
   for(let l=0;l<2;l++){
    const x=10+l*188
    if((j+l)%3===0){
     for(let i=0;i<2;i++){
      const q=x+90*i
      box(q,y+19,83,100,ivory,2);picture(q+5,y+42,73,67,j+2*i)
      text(i?'LOCAL':'DAILY',q+41,y+32,19,75,i?red:ink)
     }
    }else{
     for(let i=0;i<4;i++){
      const n=(i+j+l*3)%8,t=x+5*Math.sin(i+j),v=y+14+i*27
      box(t,v,178,26,[red,brass,blue,wax,fir,ivory,navy,pink][n],2,3)
      text(titles[n],t+89,v+14,19,111,n%2?ink:ivory)
      for(let a of [t+14,t+164])box(a-5,v+8,10,10,n%2?wine:gold,1,5)
     }
    }
   }
  }
 }
 function hutch(group,fixture){
  roomPart(group,'Red board game shelf, magazines and hatboxes',-3.31,0,-3.36,(box,disk,add)=>{
   box(0,1.23,-.04,1.94,2.42,.59,wine)
   for(let s of [-1,1])box(s*.932,1.23,0,.093,2.46,.72,red)
   for(let j=0;j<=4;j++)box(0,.118+j*.574,0,j===4?2.04:1.9,.069,.74,red)
   const lathe=turner(add)
   for(let i=0;i<3;i++){
    const x=(i-1)*.61
    lathe(x,2.45,.02,[.28,0,.28,.34,0,.34],[aqua,brass,pink][i])
    lathe(x,2.45,.02,[.29,.26,.29,.32,0,.32],ivory)
   }
   box(0,2.93,0,.72,.27,.47,oak);box(0,3.08,0,.745,.06,.48,walnut)
   box(0,2.94,.245,.16,.095,.025,brass)
  })
  fixture(group,1.77,2.295,3.54,4.59,games,[-3.31,1.268,-3.064])
 }
 function sideboard(group){
  roomPart(group,'Cherry sideboard and brass drawer pulls',-.58,0,-3.03,(box,disk,add)=>{
   for(let x of [-1.42,1.42])for(let z of [-.34,.34])box(x,.15,z,.125,.3,.125,walnut)
   box(0,.548,0,3.07,.762,.848,walnut);box(0,.978,0,3.21,.13,.94,cherry)
   box(0,1.045,0,3.23,.033,.964,oak)
   for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
    const x=i*.99,y=.39+j*.348
    box(x,y,.43,.956,.312,.063,cherry);box(x,y,.466,.856,.222,.028,oak)
    disk(x,y,.49,.066,.059,walnut);disk(x,y,.521,.053,.031,brass);disk(x-.012,y+.012,.539,.018,.014,gold)
   }
   // Wireless radio, slatted speaker and cream tuning window.
   box(-.03,1.32,0,.83,.515,.475,walnut);box(-.03,1.33,.24,.79,.43,.022,brass)
   box(-.135,1.33,.26,.523,.38,.025,ink)
   for(let l=0;l<8;l++)box(-.36+l*.065,1.33,.28,.034,.362,.02,oak)
   box(.253,1.39,.27,.178,.193,.027,ivory)
   box(.252,1.39,.295,.013,.161,.017,red,.32)
   for(let x of [.204,.31])disk(x,1.2,.295,.041,.051,walnut)
   // Fan, wire cage and stand.
   const lathe=turner(add)
   lathe(.95,1.062,0,[0,0,.229,0,.213,.056,.059,.123,.034,.47,0,.47],fir)
   disk(.95,1.588,0,.32,.178,fir);disk(.95,1.588,.1,.287,.038,ink)
   for(let j=0;j<4;j++){
    let a=j*pi/2+.53
    add(new T.CylinderGeometry(.085,.085,.016,12).rotateX(pi/2).scale(1.54,.75,1).translate(.14,0,0).rotateZ(a).translate(.95,1.588,.144),aqua)
   }
   for(let r of [.19,.28,.315])add(new T.TorusGeometry(r,.008,5,24).translate(.95,1.588,.179),brass)
   for(let j=0;j<6;j++)box(.95,1.588,.18,.625,.013,.012,brass,pi*j/6)
   disk(.95,1.588,.185,.066,.05,brass)
   // Record player with a curved brass throat and flared, dark-lined horn.
   box(-1.019,1.185,0,.818,.236,.645,walnut)
   box(-1.019,1.29,0,.861,.053,.678,brass)
   box(-1.019,1.179,.324,.59,.126,.017,oak)
   lathe(-1.001,1.319,.037,[0,0,.27,0,.27,.024,0,.024],black,24)
   lathe(-1.001,1.345,.037,[0,0,.079,0,.079,.013,0,.013],red)
   const tube=new T.CatmullRomCurve3([[-1.27,1.32,-.145],[-1.28,1.54,-.263],[-1.16,1.835,-.22],[-1.062,1.862,-.171]].map(p=>new T.Vector3(...p)))
   add(new T.TubeGeometry(tube,10,.049,8,false),brass)
   const horn=(a,b,len,y,k)=>add(new T.CylinderGeometry(a,b,len,14).translate(0,y,0).rotateX(1.14).rotateY(.53).translate(-1.062,1.862,-.171),k)
   horn(.19,.043,.246,.123,brass);horn(.432,.19,.225,.354,brass)
   horn(.453,.453,.035,.479,gold);horn(.404,.404,.01,.5,'#b16c33')
   horn(.273,.273,.01,.509,'#83462b');horn(.129,.129,.012,.521,walnut)
  })
 }
 function lamp(add,x,y,z,s,k){
  const lathe=turner(add),shape=(profile,c)=>lathe(x,y,z,profile.map(a=>a*s),c,18)
  shape([0,0,.22,0,.2,.044,.075,.115,.031,.16,.031,1.38,0,1.38],brass)
  shape([.047,.92,.083,.97,.078,1.057,.05,1.086],walnut)
  shape([0,1.15,.347,1.15,.215,1.58,0,1.58],k)
  shape([.36,1.145,.36,1.18],walnut);shape([.234,1.553,.234,1.58],gold)
  shape([.32,1.139,0,1.139],chalk);shape([.05,1.58,.05,1.64,0,1.64],brass)
  add(new T.SphereGeometry(.091*s,10,7).translate(x,y+1.132*s,z),chalk)
 }
 function windowSeat(group){
  roomPart(group,'Window display of reading lamps, books and soup bowls',-3.78,0,-.59,(box,disk,add)=>{
   for(let x of [-.32,.32])for(let z of [-1.15,1.15])box(x,.44,z,.085,.88,.085,walnut)
   box(0,.879,0,.834,.087,2.621,cherry);box(0,.937,0,.86,.038,2.67,oak)
   box(0,.185,0,.792,.063,2.516,walnut)
   for(let j=0;j<5;j++){
    const z=(j-2)*.44
    for(let i=0;i<3+j%3;i++){
     box(.055,.258+i*.09,z,.474,.075,.37,enamel[(i+j)%8])
     box(.295,.258+i*.09,z,.014,.05,.335,ivory)
    }
   }
   lamp(add,0,.956,-.904,.73,fir);lamp(add,.012,.956,.845,.63,ivory)
   for(let j=0;j<3;j++)pots(add,.063,.956,(j-1)*.367,[2,5,4][j])
  })
 }
 function wardrobe(group){
  roomPart(group,'Rolling garment rail and vintage coats',3.78,0,-1.04,(box,disk,add)=>{
   for(let z of [-1.436,1.436]){
    box(0,.979,z,.041,1.828,.046,brass);box(0,.09,z,.74,.069,.082,walnut)
    for(let s of [-.29,.29])disk(s,.068,z,.075,.05,ink)
   }
   box(0,1.905,0,.059,.052,2.95,brass)
   const coat=new T.Shape()
   coat.moveTo(-.35,1.445);coat.lineTo(-.24,1.715);coat.lineTo(-.08,1.758)
   coat.lineTo(0,1.625);coat.lineTo(.083,1.76);coat.lineTo(.24,1.707)
   coat.lineTo(.351,1.447);coat.lineTo(.217,1.38);coat.lineTo(.168,1.464)
   coat.lineTo(.239,.57);coat.lineTo(-.215,.57);coat.lineTo(-.18,1.479)
   coat.lineTo(-.243,1.386);coat.closePath()
   for(let j=0;j<12;j++){
    const z=-1.3+.229*j,k=[fir,wax,wine,aqua,oak,navy,ivory,red][j%8]
    add(new T.TorusGeometry(.054,.011,5,12).translate(0,1.9,z),brass)
    box(0,1.798,z,.017,.113,.014,brass)
    for(let x of [-.124,.124])box(x,1.735,z,.28,.028,.052,oak,-x*2)
    const cloth=new T.ExtrudeGeometry(coat,{depth:.075,bevelEnabled:false})
    cloth.translate(0,-1.68,0).scale(1,.74+(j%4)*.104,1).translate(0,1.68,0)
    add(cloth.rotateY(-.37).translate(0,0,z),k)
    const trim=[oak,red,wax,ivory,walnut,blue,navy,wine][j%8]
    box(-.245,1.21,z-.071,.13,.625,.114,k,-.087)
    box(-.269,.915,z-.071,.136,.074,.121,trim,-.087)
    if(j%3===0)box(-.312,1.247,z-.071,.015,.1,.067,trim,.06)
    box(-.266,1.615,z-.056,.059,.034,.104,trim,-.08)
   }
  })
  roomPart(group,'Dress form with a sash and felt hat',3.47,0,1.322,(box,disk,add)=>{
   const body=turner(add)
   body(0,0,0,[.31,0,.27,.067,.036,.137,.036,1.928,.076,1.965,0,1.965],walnut)
   body(0,0,0,[.34,.659,.19,1.026,.129,1.193,.243,1.485,.287,1.59,.1,1.693,.08,1.816,0,1.816],ivory)
   body(0,0,0,[.146,1.139,.149,1.224],wine)
   body(0,0,0,[0,1.864,.321,1.864,.324,1.906,.166,1.921,.147,2.043,.101,2.079,0,2.079],fir)
   body(0,0,0,[.169,1.925,.162,1.978],brass)
   body(0,0,0,[.101,1.708,.095,1.768],wine)
  }).rotation.y=-pi*.4
 }
 function rackArt(j){
  return ({g,W,H})=>{
   const {box,text,picture}=pen(g)
   g.scale(W/180,H/430)
   box(2,2,176,49,wine,3,6);box(7,7,166,39,null,2,4,gold)
   text('POSTCARDS',90,27,24,155,ivory)
   for(let row=0;row<5;row++){
    const y=row*73+61
    for(let k=0;k<2;k++){
     const x=k*86+8
     box(x,y-4,78,63,ivory,2);picture(x+5,y,68,49,2*row+k+j)
     box(x+4,y+52,38,2,oak)
     for(let m=0;m<2;m++)box(x+m*73,y+42,4,21,brass,1)
    }
    box(1,y+42,178,4,brass,1);box(1,y+60,178,6,ink,1)
   }
  }
 }
 function carousel(group,fixture){
  const rack=roomPart(group,'Spinning four-sided postcard stand',.99,0,-.034,(box,disk,add)=>{
   const lathe=turner(add)
   lathe(0,0,0,[.357,0,.328,.06,.096,.113,.038,.226,.038,1.966,.073,2.053,0,2.09],brass)
   box(0,.996,0,.56,1.274,.56,'#4e3c2d')
   for(let x of [-.28,.28])for(let z of [-.28,.28])box(x,.998,z,.031,1.33,.031,ink)
   for(let y of [.352,1.657])box(0,y,0,.689,.033,.689,walnut)
   for(let i=0;i<5;i++)box(0,.407+.249*i,0,.672,.029,.672,brass)
  })
  for(let j=0;j<4;j++){
   const a=j*pi/2
   fixture(rack,.608,1.471,1.636,3.91,rackArt(j),[.329*Math.sin(a),1.118,.329*Math.cos(a)],a)
  }
  rack.rotation.y=-.275
  return rack
 }
 const groupOf=(group,name)=>{
  const part=new T.Group();part.name=name;group.add(part);return part
 }
 ROOM_DEFS.antiqueShop={
  w:8.8,d:7.6,h:3.55,door:{side:'+z',c:-1.1,hw:.71},spawn:[-1.1,1.95,0],
  build(R,{group,plane,tex}){
   const {w,d,h}=R
   const fixture=(parent,width,height,tw,th,draw,pos,rot)=>{
    const face=plane(width,height,tex(tw,th,draw),pos,rot)
    face.material.alphaTest=.33;face.material.transparent=false;parent.add(face)
    return face
   }
   plane(w,d,tex(w,d,floor),[0,0,0],0,-pi/2).material.transparent=false
   plane(w,d,tex(w,d,tin),[0,h,0],0,pi/2)
   lamps(group,h)
   plane(w,h,tex(w,h,o=>{
    walls(o)
    const {frame,clock}=pen(o.g)
    frame(242,38,83,117,1);frame(239,166,90,88,3)
    frame(340,36,176,116,0);frame(339,163,111,77,4)
    frame(463,161,72,94,5);clock(581,87,49)
    frame(546,149,85,94,2);frame(647,33,73,131,1);frame(641,178,85,70,4)
    frame(25,37,81,75,0);frame(124,37,85,78,1)
   }),[0,h/2,-d/2])
   plane(d,h,tex(d,h,o=>{
    walls(o)
    const {frame}=pen(o.g)
    frame(29,39,149,121,2);frame(33,169,118,89,0)
    streetWindow(o.g,207,64,574,246)
   }),[-w/2,h/2,0],pi/2)
   plane(d,h,tex(d,h,o=>{
    walls(o)
    const {frame,clock}=pen(o.g)
    frame(19,51,147,142,3);frame(33,207,131,75,4);frame(175,38,97,119,5)
    clock(345,91,47);frame(418,41,164,107,2);frame(595,35,78,127,1);frame(694,40,119,107,0)
   }),[w/2,h/2,0],-pi/2)
   plane(w,h,tex(w,h,o=>{
    walls(o)
    const {frame}=pen(o.g)
    streetWindow(o.g,42,78,421,236);streetWindow(o.g,740,78,194,236)
    frame(474,99,36,73,1);frame(474,183,36,87,5)
   }),[0,h/2,d/2],pi)
   R.doorMesh=plane(1.6,2.8,tex(1.6,2.8,({box,ink:line,g})=>{
    box(0,0,1.6,2.8,black);box(.09,2.39,1.51,2.73,wine)
    const p=pen(g)
    p.box(15,12,146,29,null,1.5,3,gold);p.text('ANTIQUES',88,27,23,119,ivory)
    box(.09,.02,1.51,2.34,'#363938');box(.18,.12,1.42,.58,wine)
    box(.17,.7,1.43,2.24,'#b2d2ca');box(.213,.74,1.387,2.195,'#d2e1d1')
    line([[.346,1.68],[.744,2.054]],2);line([[.572,1.605],[.78,1.825]],2)
    box(.12,.87,.21,1.34,brass)
   }),[R.door.c,1.4,d/2-.02],pi)
   const back=groupOf(group,'Gallery wall furniture')
   hutch(back,fixture);crockery(back);sideboard(back)
   roomPart(back,'Tall floor lamp',1.692,0,-2.907,(box,disk,add)=>lamp(add,0,0,0,1.385,ivory))
   const left=groupOf(group,'Corner display'),right=groupOf(group,'Clothes')
   windowSeat(left);wardrobe(right)
   const rack=carousel(group,fixture)
   // Furniture footprints include the shoes' clearance. Both sides of the
   // freestanding postcard rack are accessible from the front and back.
   R.blocks.push([-4.41,-3.81,4.41,-2.185],[-4.41,-3.81,-3.039,1.05],[2.884,-3.81,4.41,1.96],[.285,-.752,1.706,.677])
   R.cutaway=(dt=0)=>{
    const {O}=INTERIOR,x=cam.position.x-O.x,z=cam.position.z-O.z
    back.visible=z>-2.41;left.visible=x>-3.20;right.visible=x<3.01
    rack.rotation.y=(rack.rotation.y+dt*.147)%turn
    // Clear the stand only while directly between the shoes and the lens.
    const dx=P.x-cam.position.x,dz=P.z-cam.position.z
    const t=Math.max(0,Math.min(1,((rack.position.x-x)*dx+(rack.position.z-z)*dz)/(dx*dx+dz*dz||1)))
    rack.visible=Math.hypot(x+t*dx-rack.position.x,z+t*dz-rack.position.z)>.58
   }
  }
 }
})();
