// Gnarly Skates. The three original streetModel3 prints precede this collection.
// Save data uses the order below. Draw on the clipped deck in board coordinates.
const gripPrints=(()=>{
 const names=[
  'Fresh Sheet','Tail Tell','Split Rail','Ripped Denim','Lightning Cut','Saw Teeth','Two Tones','Fault Line',
  'Piano Keys','Bamboo','Last Match','Grip Patch','Slalom','Ladder','Honeycomb','Three Claws',
  'Taxi Check','Finish Line','Twisted Tiles','Pinwheels','Optical','Echo Chamber','Halfpipe','Topographic',
  'Vertigo','Corkscrew','Paper Maze','Crosswalk','Sound Check','Blackout','Speed Tunnel','Broken Glass',
  'Hibiscus','Sprouts','Wild Daisies','Vines','Strawberry Jam','Citrus','Cactus Club','Palm Reader',
  'Cow Spots','Tabby','Leopard','Wild Eyes','Fish Scales','Butterfly','Ladybugs','Squid Ink',
  'Coney Sunset','Night Train','Snow Day','High Tide','Green Room','Sail Away','Forest Floor','Lava Flow',
  'Solar System','Moon Phases','Shooting Star','Black Hole','Blast Off','Abduction','Orbit','Meteor Shower',
  'Street Slice','Egg Drop','Bodega Cup','Cherries','Melting Pop','Donut Run','Candy Corn','Watermelon',
  'Pigeon Post','Lucky Cat','Bunny Hop','Rat Race','Night Flight','Bones','Little Spook','Venom',
  'Grip Graffiti','Stitch Up','Spray Test','Paint Spill','Press Pass','Stacked Stickers','Hard Eight','On Fire',
  'Mixed Tape','Big Apple','Street Hoops','Ace High','Roll the Dice','Plug In','Push Play','Love Letter',
  'Gnarly Special'
 ]
 const pi=Math.PI,tau=2*pi
 const ink='#232329',coal='#16171b',white='#fff4d8',wood='#e7a367',red='#f94b43',orange='#ff8937',gold='#ffcc34',
       rose='#ff82a7',mint='#48dcb4',cyan='#79e2ed',blue='#4086ee',navy='#233862',leaf='#4a975c',lime='#c5e854',lilac='#b79aee',plum='#583e78'
 function paint(c,i){
  let seed=(i+23)*7949
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const rect=(k,x,y,w,h)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}
  const bg=k=>rect(k,-16,-2,32,104)
  const end=(k,w)=>{if(w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}else{c.fillStyle=k;c.fill()}}
  const path=(k,w,...p)=>{
   c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);end(k,w)
  }
  const poly=(k,...p)=>path(k,0,...p)
  const oval=(k,x,y,a,b=a,r=0,w=0)=>{c.beginPath();c.ellipse(x,y,a,b,r,0,tau);end(k,w)}
  const ring=(k,x,y,r,w)=>oval(k,x,y,r,r,0,w)
  const arc=(k,w,x,y,r,a,b)=>{c.beginPath();c.arc(x,y,r,a,b);end(k,w)}
  const at=(x,y,s,r,draw)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);draw();c.restore()}
  const row=(h,draw)=>{for(let j=0;j*h<=100;j++)draw(j*h,j)}
  const both=draw=>{draw();at(0,100,1,pi,draw)}
  const band=(k,y,h,tilt=0)=>at(0,y,1,tilt,()=>rect(k,-24,-h/2,48,h))
  const star=(k,x,y,r,n=5,ratio=.46,a=-1.57)=>{
   const p=[]
   for(let j=0;j<2*n;j++,a+=pi/n){let l=j%2?r*ratio:r;p.push(x+Math.cos(a)*l,y+Math.sin(a)*l)}
   poly(k,...p)
  }
  const checks=(k,x,y,n,m,d)=>{
   for(let j=0;j<m;j++)for(let l=j%2;l<n;l+=2)rect(k,x+d*l,y+d*j,d+.06,d+.06)
  }
  const scatter=(n,draw)=>{for(let j=0;j<n;j++)draw(rnd()*28-14,rnd()*102-1,j)}
  const confetti=(n,colors)=>scatter(n,(x,y)=>oval(pick(colors),x,y,rnd()*.75+.3))
  const sparkle=(k,x,y,r)=>star(k,x,y,r,4,.27)
  const sky=()=>{scatter(36,(x,y)=>sparkle(white,x,y,.45+rnd()*1.35));confetti(35,[gold,white])}
  const bolt=k=>poly(k,-2,-12,8,-12,1,-2,8,-3,-6,13,-2,2,-8,3)
  const heart=k=>{
   c.beginPath();c.moveTo(0,10);c.bezierCurveTo(-21,-5,-6,-14,0,-6);c.bezierCurveTo(6,-15,20,-5,0,10);end(k)
  }
  const face=(k=ink)=>{oval(k,-2.6,-1.1,.85,1.7);oval(k,2.6,-1.1,.85,1.7);arc(k,1.1,0,.3,3.3,.44,2.7)}
  const flower=(k,center,x,y,r,n=7)=>{
   for(let j=0;j<n;j++){let a=tau*j/n;oval(k,x+Math.cos(a)*r*.58,y+Math.sin(a)*r*.58,r*.5,r*.26,a)}
   oval(center,x,y,r*.36)
  }
  const raw=()=>{
   bg(wood)
   for(let j=-14;j<=14;j+=2){
    const x=j+rnd()
    path('#c47f48',.32,x,-2,x-1,20,x+.3,40,x+.4,60,x-1,78,x,105)
    path('#f5c78a',.29,x+.65,10,x+.6,27,x+1,39)
   }
  }
  const torn=(k,y,slope)=>{
   const p=[-16,104,-16,y]
   for(let j=-16;j<=16;j+=1.6)p.push(j,y+slope*j+rnd()*2.2)
   poly(k,...p,16,104)
  }
  c.save();c.lineCap=c.lineJoin='round';bg(ink)
  switch(i){
   // Hand cut black grip over maple
   case 0:
    bg(coal);break
   case 1:
    raw();rect(ink,-16,-2,32,66);rect(ink,-16,67,32,37);break
   case 2:
    raw();rect(coal,-16,-1,19,102);rect(ink,5,-1,12,102)
    rect(gold,6,-1,.7,102);break
   case 3:
    bg(navy);torn(white,32,.44);torn(ink,33.5,.44);torn(white,63,-.48);torn(navy,65,-.48);break
   case 4:
    raw();poly(ink,-16,-1,16,-1,16,30,-3,49,5,47,-16,65)
    poly(ink,16,34,4,45,12,44,-16,70,-16,102,16,102);break
   case 5:
    raw();both(()=>{const p=[-16,-2,16,-2];for(let j=16;j>=-16;j-=4)p.push(j,47+(j%8?4:-4));poly(ink,...p)});break
   case 6:
    poly('#393c45',-16,53,16,32,16,102,-16,102);band(wood,42,1.2,-.58);band(wood,46,1.2,-.58);break
   case 7:{
    raw()
    const p=[];row(4,(y,j)=>p.push((j%2?2:-3)+rnd()*4,y-1));p.push(0,103)
    poly(ink,-20,-2,...p,-20,104)
    at(2,0,1,0,()=>poly(ink,18,-2,...p,18,104));break
   }
   case 8:
    raw();rect(ink,-16,-1,9,102)
    row(7,(y,j)=>{rect(ink,-8,y,24,.7);if(j%7!==3&&j%7!==6)rect(ink,-8,y-1.4,12,3.5)});break
   case 9:
    raw();for(let j=0;j<7;j++)rect(ink,-16+j*5,-2,3.94,104)
    both(()=>{band(ink,24,13);band(wood,14,.88)});break
   case 10:
    both(()=>{band(wood,12,1.3,.3);band(wood,16,.8,.3)})
    at(0,50,1,.32,()=>{rect(wood,-1,0,2,17);oval(red,0,-1,2,4);for(let a=-1;a<1.5;a+=.5)path(gold,.93,4*Math.sin(a),-4-4*Math.cos(a),8*Math.sin(a),-4-8*Math.cos(a))});break
   case 11:
    raw();rect(ink,-16,-2,32,35);rect(ink,-16,66,32,38)
    for(let j=0;j<3;j++)rect(ink,-13+9*j,35,8,29)
    rect(red,-4,35,8,29);break
   case 12:
    for(let j=0;j<9;j++)arc(j===3?red:wood,1.5,0,6+j*12,6,j%2?-pi/2:pi/2,j%2?pi/2:1.5*pi);break
   case 13:
    raw();row(8,y=>rect(ink,-16,y-2,32,6));for(const x of [-14,5])rect(ink,x,-2,9,104);break
   case 14:
    raw();row(6,(y,j)=>{for(let x=-24+j%2*3.5;x<=18;x+=7)star(ink,x,y,3.52,3,1,pi/2)});break
   case 15:
    for(let j=-1;j<=1;j++)at(j*4,50,1,.38,()=>poly(wood,-.5,-13,1,-22,1.55,-3,-1.3,18,-1.4,-2))
    both(()=>band(red,11,2,.3));break

   // Optical patterns, tiled grip and linework
   case 16:
    bg(gold);checks(ink,-15,-1,6,21,5);break
   case 17:
    at(0,50,1,-.23,()=>{checks(white,-5,-64,3,40,3.5);rect(red,7,-60,1.7,120)});break
   case 18:{
    const grid=(x,y)=>[x+Math.sin(y*.09)*4,y+.018*x*x+2*Math.sin(y*.12)]
    for(let y=-10;y<110;y+=5)for(let x=-25;x<24;x+=5)if((x+y)%10===0)poly(white,...grid(x,y),...grid(x+5,y),...grid(x+5,y+5),...grid(x,y+5))
    break
   }
   case 19:
    bg('#d7d7c0');row(9,y=>{for(let x=-18;x<=14;x+=9)at(x,y,1,0,()=>poly(coal,-4,-4,0,-1,3,-4,2,0,5,3,1,2,-2,5,-1,1,-5,2,-2,0))});break
   case 20:
    for(let j=0;j<80;j++)for(let x=-16;x<16;x+=1.1)rect(white,x,j*1.35+1.5*Math.sin(x*.24+j*.2),1.15,.59)
    oval(red,0,50,7);oval(ink,0,50,3);break
   case 21:
    for(let j=0;j<18;j++)ring(j%4===0?lime:white,0,50,2.95*j+1,1.1);break
   case 22:
    both(()=>{for(let j=0;j<16;j++)arc(cyan,1.17,0,j*3-8,10,0,pi)});break
   case 23:
    for(let j=-6;j<6;j++)for(let l=1;l<8;l++){
     const x=j%2?-8:8,y=j*12+50,p=[]
     for(let a=0;a<tau+.2;a+=.16){const r=(1+.1*Math.sin(4*a+j)+.18*Math.cos(a*3))*l;p.push(x+r*Math.cos(a),y+r*1.05*Math.sin(a))}
     path(l===3?gold:'#a2c6b4',.41,...p)
    }break
   case 24:
    for(let j=28;j>0;j--)at(0,50,1,j*.09,()=>rect(j%2?white:ink,-j,-j*1.95,2*j,j*3.9));break
   case 25:{
    const p=[];for(let a=0;a<83;a+=.1)p.push(Math.cos(a)*a*.36,50+Math.sin(a)*a*.63)
    path(rose,1.03,...p);break
   }
   case 26:
    bg(white);row(5,y=>{for(let x=-15;x<=15;x+=5)path(ink,1.52,x,y,x+5*(rnd()>.5?1:-1),y+5)});break
   case 27:
    row(7,y=>band(white,y,3.7,-.61));band(gold,50,5,-.61);break
   case 28:
    row(2,(y,j)=>{const w=j%15===0?13:1+rnd()*10;rect(j%15===0?red:cyan,-w,y,w*2,1.09)});break
   case 29:
    bg(white);row(2,y=>rect(ink,-16,y,32,rnd()*3.5));rect(red,-16,51,32,1.5);break
   case 30:
    for(let j=0;j<26;j++){const a=j*tau/26;path(white,.83,0,50,30*Math.cos(a),50+60*Math.sin(a))}
    star(red,0,50,9,7,.68);break
   case 31:
    raw();row(10,(y,j)=>{for(let x=-18;x<15;x+=9){
     let b=j%2?3:0
     poly(ink,x+.6+b,y+.5,x+8.4+b,y+.5,x+8.4+3-b,y+8.9)
     poly(j===5&&x===0?mint:coal,x+.6+b,y+1.8,x+7.8+3-b,y+9.5,x+.5+3-b,y+9.5)
    }});break

   // Botanical, animal and insect prints
   case 32:
    bg('#113634')
    row(14,(y,j)=>{const x=j%2?6:-6;oval(leaf,-x,y,3,9,j%2?.66:-.66);flower(red,gold,x,y,8,5);star(white,x,y,2.9,5,.33)})
    break
   case 33:
    row(11,(y,j)=>at(j%2?6:-6,y,1,j%2?.25:-.25,()=>{
     path(lime,.74,0,4,0,-1);oval(lime,2,-2,3,1.5,-.8);oval(mint,-2,-1,3.7,1.9,.68);oval(wood,0,4,2,.83)
    }));break
   case 34:
    confetti(30,[leaf,gold]);row(12.5,(y,j)=>{flower(white,gold,Math.sin(j*pi*.62)*7,y,6.2,9);flower(rose,gold,j%2?-12:12,y+6,3.5)})
    break
   case 35:
    bg('#172c21')
    for(let j=-1;j<=1;j++){
     const x=j*10;path(leaf,1,x,-5,x,102)
     row(7,(y,l)=>{const sign=l%2?1:-1;oval((l+j)%3===0?lime:mint,x+sign*2.7,y,1.9,4.3,sign*.7)})
    }
    break
   case 36:
    bg(rose);checks('#ffacc0',-15,0,8,26,4)
    row(14.4,(y,j)=>at(j%2?4:-4,y,1,j%2?-.46:.46,()=>{
     oval(red,0,0,5,4.9);poly(red,-5,0,5,0,1,7,-1,7)
     star(leaf,0,-4,4,5,.43);for(let a=-1;a<2;a++)oval(white,a*2.6,0,.46,.89)
     oval(white,-1.3,3,.46,.82);oval(white,1.3,3,.46,.82)
    }));break
   case 37:
    bg('#174343')
    row(16.5,(y,j)=>{const x=j%2?-5:5;oval(j%3?orange:lime,x,y,8.5);ring(white,x,y,6.8,.83)
     for(let a=0;a<tau;a+=pi/4)path(white,.8,x,y,x+7*Math.cos(a),y+7*Math.sin(a))
     oval(leaf,-x,y-4,2.6,5,j%2?.56:-.56)
    });break
   case 38:
    bg('#f5bc79');confetti(30,[white,wood]);oval(orange,4,49,11)
    row(34,(y,j)=>at(j%2?-3:2,y+17,1,.07,()=>{
     path(leaf,5,0,8,0,-10);path(leaf,4,-7,-5,-7,-1,-2,2,1,3,6,0,6,-1)
     path(lime,.87,-1,-9,-1,6);flower(red,white,0,-10,3.2,5)
     poly('#ae4d34',-6,6,6,6,4,12,-4,12);rect(red,-7,6,14,2)
    }));break
   case 39:
    bg('#113135')
    row(18,(y,j)=>at(j%2?8:-8,y,1,j%2?.65:-.65,()=>{
     oval(mint,0,0,6.4,12);path(leaf,.8,0,-11,0,13)
     for(let k=-4;k<=7;k+=5)for(const d of [-1,1])poly('#113135',d,k,d*8,k-7,d*8,k-3)
    }));break
   case 40:
    bg('#f7f0e2')
    row(13,(y,j)=>at(j%2?-6:6,y,1,rnd()*tau,()=>{
     oval(coal,0,0,6,8);oval(coal,5,0,4,4.2);oval(coal,-4,4,4,3)
     oval(ink,-3,-9,1.9)
    }));break
   case 41:
    bg(orange);row(7,(y,j)=>{
     const x=j%2?-16:16;poly(ink,x,y-3,x,y+4,-x*.3,y+2,-x*.46,y-2,0,y+1)
    });break
   case 42:
    bg('#c4854a');row(7,(y,j)=>{for(let x=-13+4*(j%2);x<15;x+=8)at(x,y,.7+rnd()*.45,rnd()*tau,()=>{
     oval('#815237',0,0,2.6,2.8);arc(ink,1.3,0,0,2.5,.3,3.8);oval(ink,-1,-2,1);oval(ink,2,-1,1.5,1.1)
    })});break
   case 43:
    row(14,(y,j)=>at(Math.sin(j*2)*6,y,1,j*.3,()=>{
     oval(white,0,0,7.6,4.4);oval(j%2?mint:gold,0,0,4.4);oval(ink,0,0,1.2,4.1);oval(white,1,-2,.94)
     for(let x=-1;x<=1;x++)path(white,.86,3.2*x,-3.9,4.4*x,-6.3)
    }));break
   case 44:
    bg(navy);row(4,(y,j)=>{for(let x=-16+4*(j%2);x<18;x+=8){
     arc(j%4===0?gold:cyan,.9,x,y-2,4,0,pi);arc(mint,.61,x,y-2,2,0,pi)
    }});break
   case 45:
    bg('#1a1831');scatter(22,(x,y)=>sparkle(lilac,x,y,1))
    row(33,(y,j)=>at(0,y+16,1,j%2?.15:-.28,()=>{
     for(const d of [-1,1]){
      oval(lilac,d*6,-3,4.2,7.6,d*.71);oval(blue,d*5,4,4.2,4.8)
      oval(ink,d*7,-4,2.3,3.3,d*.64);oval(white,d*7,-4,1.2)
      oval(mint,d*5,4,2);path(white,.7,0,-5,d*2.4,-9)
     }
     oval(white,0,0,.9,6)
    }));break
   case 46:
    bg('#88b65f');confetti(36,[white,lime])
    row(15,(y,j)=>at(j%2?-5:5,y,1,j*1.8,()=>{
     oval(ink,0,-4,3.6);oval(red,0,0,5.2,6);path(ink,.88,0,-5,0,6)
     for(const s of [-1,1]){oval(white,s*1.5,-6,1);oval(ink,s*2,-2,1.3);oval(ink,s*2.8,1,1);oval(ink,s*1.4,3.3,.74)}
    }));break
   case 47:
    bg(navy);confetti(20,[cyan,white])
    both(()=>{for(let d=0;d<4;d++){
     const points=[]
     for(let y=0;y<=52;y++)points.push((d-1.5)*5.4+3*Math.sin(y*.18+d*.5),y)
     path(d%2?rose:lilac,3.8,...points)
     for(let y=1;y<39;y+=4)oval(white,points[y*2],y,.58)
    }})
    oval(lilac,0,50,10,12);at(0,50,1.25,0,()=>face());break

   // Neighborhood, water, wilderness and sky
   case 48:
    bg('#ed7266');oval(gold,0,51,13)
    for(let y=50;y<64;y+=3)rect('#ed7266',-15,y,30,1.1)
    rect(plum,-16,62,32,42);row(4,(y,j)=>{if(y>63)rect(rose,-7+rnd()*2,y,5+12*rnd(),.77)})
    for(const d of [-1,1])at(d*8,d<0?40:48,d<0?1:.7,-d*.2,()=>{
     path(ink,1.87,0,0,2,9,3,29);for(let j=0;j<6;j++)at(0,0,1,j*1.05,()=>poly(ink,0,0,7,-3,13,-1,7,0,5,2))
    });break
   case 49:
    bg(navy);sky();oval(white,3,35,6)
    for(let x=-15;x<15;x+=5){let h=39+Math.floor(9*rnd());rect(ink,x,h,5.1,68);for(let y=h+2;y<101;y+=4)if(rnd()>.38)rect(gold,x+1,y,2,2)}
    band(white,54,8,-.2);band(red,56,1.5,-.2)
    for(let x=-16;x<16;x+=5)rect(ink,x,50-.2*x,3.2,3)
    band(coal,60,2,-.2);break
   case 50:
    bg(blue);confetti(50,[white,cyan]);oval(white,5,34,5);poly(navy,-16,62,2,31,16,60,16,104,-16,104)
    poly(white,-9,50,2,31,11,50,4,44,1,48,-2,42)
    poly(cyan,-16,72,16,54,16,104,-16,104)
    for(let x=-13;x<14;x+=5){let y=59+10*rnd();poly(ink,x-4,y+9,x,y-4,x+4,y+9)}
    break
   case 51:
    bg(cyan);oval(red,3,38,8)
    for(let y=43;y<106;y+=6){
     const p=[-19,109];for(let x=-19;x<20;x++)p.push(x,y+3*Math.sin(x*.32+.21*y))
     poly([navy,blue,white][(y-43)/6%3],...p,20,109)
    }break
   case 52:
    bg('#153e3a');both(()=>{for(let s=-1;s<2;s+=2)for(let j=0;j<24;j++)
     oval([leaf,'#74b467',lime][j%3],s*(8+rnd()*9),j*2.2,2.4,7,s*.66)})
    flower(red,gold,0,50,7.7,6);break
   case 53:
    bg('#85d6e3');oval(gold,-5,41,5.7)
    poly(white,-10,54,2,34,2,54);poly(orange,4,39,11,54,4,54)
    poly(ink,-12,55,12,55,8,60,-6,60);rect(blue,-16,59,32,45);row(5,y=>{if(y>=60)for(let x=-15;x<16;x+=8)arc(white,.75,x,y,4,0,pi)})
    break
   case 54:
    bg('#f9d395')
    for(let y=33;y<=109;y+=12)for(let x=-18;x<=18;x+=7){
     const k=['#73a580',leaf,'#296454','#124a38','#10332c',ink,coal][(y-33)/12]
     const s=y+rnd()*6
     poly(k,x-6,s+15,x-3,s+7,x-4,s+7,x-1.5,s,x-2.7,s,x,s-8,x+5.8,s+15);rect(k,x-5,s+14,11,22)
    }break
   case 55:
    bg('#391527');for(let j=0;j<6;j++){
     const p=[];for(let y=-2;y<105;y++)p.push(-16+j*6.4+3*Math.cos(y*.23+j*.3)+1.2*Math.sin(y*.45),y)
     path(red,3.45,...p);path(orange,1.6,...p);path(gold,.62,...p)
    }break
   case 56:
    bg('#161928');sky()
    for(let j=0;j<8;j++){
     const x=5*Math.sin(j*1.6),y=8+j*12
     oval([white,wood,mint,red,orange,gold,cyan,blue][j],x,y,[2,3,4,2.7,7,6,4,3.5][j])
     if(j===5)oval(lilac,x,y,10,2.7,-.42,1.35)
     if(j===4){path(white,1.44,x-6,y-1,x+6,y-2);path(red,1,x-5,y+3,x+5,y+2)}
    }break
   case 57:
    bg(coal);scatter(35,(x,y)=>sparkle(gold,x,y,.91))
    row(14,(y,j)=>{oval(white,0,y+8,5.56);if(j!==3)oval(coal,Math.sign(3-j)*(12-Math.abs(j-3)*3.5),y+8,5.54)});break
   case 58:
    bg(navy);sky();for(let j=0;j<5;j++)path([rose,gold,lime,mint,blue][j],2.55,10+j*2-4,-2,-6+j*2,54)
    star(gold,-2,54,11,5,.49,-1.2);at(-2,54,1,.32,()=>face());break
   case 59:
    bg('#161322');sky()
    for(let j=0;j<19;j++)oval([rose,lilac,white][j%3],0,50,10+j*.47,5+j,-1.1+j*.04,.95)
    oval(coal,0,50,9);ring(gold,0,50,9,1.45);break
   case 60:
    bg(navy);sky()
    for(let y=110;y>61;y-=4)oval(y<80?orange:white,Math.sin(y*.25)*2,y,(y-57)*.36)
    poly(red,-9,64,-8,54,0,47,8,54,9,64,0,60)
    oval(white,0,48,5.85,14);poly(red,-5,41,0,31,5,41)
    oval(ink,0,47,4);oval(cyan,0,47,2.7);poly(gold,-4,60,4,60,0,77);break
   case 61:
    bg('#1d1e34');sky();poly(mint,-15,92,-4,46,4,46,15,92)
    oval(lime,0,40,6.75,7.2);oval(ink,-2.4,39,1,2.5,-.4);oval(ink,2.4,39,1,2.5,.4)
    oval(lilac,0,45,11.6,3.6);for(let j=-1;j<=1;j++)oval(white,j*6,45,1.17)
    at(0,61,1,-.18,()=>{oval(ink,0,0,5,3);oval(ink,4,-2,3);for(let x of [-3,3])rect(ink,x,1,1.5,4)})
    break
   case 62:
    bg(plum);sky();oval(rose,0,50,8)
    for(let j=0;j<3;j++)oval(cyan,0,50,6,21,j*1.05,.91)
    oval(white,0,29,2.1);oval(gold,-8,65,1.84);break
   case 63:
    bg('#0d2433');scatter(45,(x,y,j)=>{
     const k=[red,orange,cyan,white][j%4],r=.5+rnd()
     poly(k,x-r,y,x+r,y,x+3.5*r,y-14*r);oval(k,x,y,r);oval(white,x,y,r*.5)
    });break

   // Snack counter
   case 64:
    bg(red);checks('#e03a36',-15,-2,6,21,5)
    both(()=>checks(white,-15,9,6,3,5))
    at(0,51,1,-.1,()=>{
     poly(gold,-11,-14,11,-14,0,17);path('#bf6a30',4.6,-10,-13,-5,-14,6,-14,10,-13)
     path(wood,3,-10,-14,-5,-15,6,-15,10,-14)
     for(let [x,y] of [[-5,-8],[4,-8],[-1,6],[3,-1]])oval(red,x,y,2.29)
     oval(leaf,-3,-1,1,2,.77);rect(gold,-6,-1,2,8);oval(gold,-5,7,1)
    });break
   case 65:
    confetti(50,[orange,gold,white])
    row(24,(y,j)=>at(j%2?3:-3,y+12,1,.86*j,()=>{
     oval(white,0,0,7.5,10);oval(white,4,-1,6,6);oval(white,-2,4,6,6);oval(gold,1,-1,5);oval(white,-1,-3,1,1.6,.52)
    }));break
   case 66:
    bg('#303f72');scatter(28,(x,y)=>sparkle(gold,x,y,1.35))
    both(()=>{band(gold,14,1);band(gold,21,1);for(let x=-15;x<=16;x+=6)path(white,.8,x,19,x,16,x+4,16,x+4,19,x+2,19,x+2,17.5)})
    poly(white,-9,42,9,42,6,64,-6,64);poly(blue,-8,44,8,44,6,61,-6,61)
    rect(white,-10,40,20,3);path(gold,1.4,-3,37,-5,34,-3,31,-4,28);path(gold,1.4,3,37,2,34,4,31)
    for(let x of [-4,4])oval(gold,x,53,1.8,4.3,x/12)
    star(white,0,52,2.7);break
   case 67:
    bg('#611e3a');scatter(35,(x,y)=>sparkle(rose,x,y,.91))
    row(25,(y,j)=>at(0,y+12,1,j%2?-.34:.26,()=>{
     path(lime,1,-5,4,0,-7,6,4);oval(leaf,4,-6,5,2.2,.51)
     oval(red,-4,4,5);oval('#bd1643',5,5,5.1)
     oval(white,-6,2,1.5,.81,-.82);oval(white,3,3,1.5,.81,-.71)
    }));break
   case 68:
    bg(cyan);row(7,(y,j)=>{if(j%2)band('#57c6d9',y,3,-.44)})
    at(0,49,1,.21,()=>{
     path(wood,4,0,0,0,16)
     oval(red,0,-8,7);rect(red,-7,-8,14,17)
     rect(white,-7,-5,14,7);rect(blue,-7,2,14,7)
     path(blue,2.65,-5,8,-5,13);path(blue,1.8,3,8,3,11)
     oval(blue,-5,17,1.22,1.62);path(white,1.25,-4,-8,-4,-10,-2,-12)
    });break
   case 69:
    bg('#21323c');confetti(40,[mint,rose,gold])
    row(22,(y,j)=>at(j%2?4:-4,y+7,1,.3,()=>{
     oval(wood,0,1,9);oval(j%2?rose:'#85462b',0,0,8.5);oval('#21323c',0,0,3)
     for(let k=0;k<12;k++)at(0,0,1,k*pi/6,()=>path(pick([white,lime,gold,cyan,red]),.88,4.5,-.7,6.5,.6))
    }));break
   case 70:
    bg('#291831')
    row(12,(y,j)=>{for(let x=-9;x<=10;x+=9)at(x,y,.8,j*x*.1,()=>{
     poly(gold,-4,5,-.8,-6,.8,-6,4,5);poly(orange,-3,1,-.8,-6,.8,-6,3,1)
     poly(white,-1.7,-3,-.8,-6,.8,-6,1.7,-3)
    })});break
   case 71:
    bg(red)
    both(()=>{band(leaf,4,19);band(lime,14,3);band(white,16,2)})
    row(9,(y,j)=>{if(y>16&&y<84)for(let x=-13+4*(j%2);x<14;x+=8)oval(ink,x,y,1.23,2.3,x/20)})
    break

   // Crumbs, critters and night riders
   case 72:
    bg('#263739');confetti(42,[wood,white])
    both(()=>{band(orange,14,3);band(white,17,1)})
    for(let x of [-3,3])path(orange,1.5,x,57,x,64,x+2,64)
    oval('#9ba9bc',0,52,8.4,11,.12);oval('#59728e',1,43,6.3,10,.21)
    oval(mint,1,46,6.6,3.4,.25);oval('#59728e',3,38,6,5)
    poly(gold,8,37,12,39,8,40);oval(white,5,37,2.3);oval(coal,5.7,37,1.25)
    poly(navy,-5,47,-11,62,4,55);oval('#728ba5',-3,52,7,4,-.58)
    path(ink,1.3,-7,51,-3,56);path(ink,1.3,-10,54,-6,58);break
   case 73:
    bg('#bf3838');scatter(28,(x,y)=>sparkle(gold,x,y,1.64))
    both(()=>{band(gold,14,1.1);band(gold,17,1.1)})
    oval(white,0,51,9.7,8.9)
    for(let d of [-1,1]){
     poly(white,d*9,48,d*8,37,d*2,45);poly(rose,d*7,45,d*7,40,d*4,44)
     arc(ink,1,d*4,50,1.7,pi,tau)
     for(let y of [51,54])path(ink,.83,d*6,y,d*12,y+1)
    }
    arc(ink,.93,-1.5,53,1.5,0,pi);arc(ink,.93,1.5,53,1.5,0,pi)
    oval(rose,0,52.4,1.3,.8);oval(gold,0,61,2.9);oval(ink,0,62,.8);break
   case 74:
    bg('#383142');row(14,(y,j)=>{if(y<32||y>69)star(lilac,j%2?5:-5,y,4)})
    for(let d of [-1,1]){oval(white,4*d,38,3.5,11,.15*d);oval(rose,4*d,38,1.5,8,d*.15)}
    oval(white,0,52,10,9);at(0,52,1,0,()=>face())
    for(let d of [-1,1])oval(rose,6*d,53,1.7,1)
    oval(white,0,66,3);break
   case 75:
    bg(gold);row(13,(y,j)=>{const x=j%2?-8:8;oval(orange,x,y,4);oval(orange,-x,y+3,2)})
    at(0,51,1,.23,()=>{
     path(ink,1.3,-2,7,-7,12,-5,17,0,20,1,24,-5,27)
     oval(ink,0,2,6,9);poly(ink,-6,1,0,-14,6,1)
     for(let d of [-1,1]){oval(ink,d*5,-4,4);oval(rose,d*5,-4,2);oval(white,d*2,-7,1)}
     oval(red,0,-13,1.6)
    });break
   case 76:
    bg(plum);scatter(30,(x,y)=>sparkle(lilac,x,y,1.16));oval('#ed9660',0,50,12)
    row(17,(y,j)=>at(j%2?2:-2,y,j===3?1:.68,j%2?.27:-.38,()=>{
     for(let d of [-1,1])poly(coal,0,-1,d*5,-5,d*12,-4,d*9,-1,d*8,3,d*5,2,d*3,5,0,3)
     oval(coal,0,0,2.75,5.3);poly(coal,-3,-7,0,-4,3,-7,2,0,-2,0)
     for(let d of [-1,1])oval(red,d,-2,.5)
    }));break
   case 77:
    row(33,(y,j)=>at(0,y+16,1,j%2?.21:-.18,()=>{
     for(let sign of [-1,1])at(0,4,1,sign*.9,()=>{
      path(white,2.4,0,-12,0,12)
      for(let x of [-1,1])for(let v of [-12,12])oval(white,x*1.1,v,1.77)
     })
     oval(ink,0,-3,9.5);oval(white,0,-3,8);rect(white,-5,0,10,7)
     for(let x of [-3.2,3.2])oval(ink,x,-3,2.4,2.8)
     poly(ink,0,-1,-1.45,2,1.45,2)
     for(let x=-3;x<=3;x+=3)rect(ink,x-.4,4,.8,4)
    }));break
   case 78:
    bg('#1b1a32');scatter(32,(x,y)=>sparkle(white,x,y,.85))
    row(31,(y,j)=>at(j%2?3:-3,y+17,.87,j%2?.28:-.28,()=>{
     oval(white,0,-3,9);poly(white,-9,-3,9,-3,11,11,6,8,3,12,-1,8,-5,12,-7,8,-11,11)
     for(let x of [-3,3])oval(ink,x,-3,1.6,2.8)
     oval(ink,0,3,1,1.57)
    }));break
   case 79:{
    bg('#27242a');const p=[]
    for(let y=3;y<=70;y++)p.push(Math.sin(y*.23)*8,y)
    path(lime,6,...p);path(leaf,1,...p)
    for(let y=8;y<67;y+=5)oval(ink,Math.sin(y*.23)*8,y,1.3,1.3)
    oval(lime,-2,71,5,6,-.38)
    for(let x of [-4,0])oval(ink,x,72,.85,1.42)
    path(red,.93,-2,76,-2,83,-4,86);path(red,.93,-2,83,0,86);break
   }

   // Hand painted and stickered grip
   case 80:
    bg('#19181c');scatter(32,(x,y)=>oval(pick([lilac,white,rose]),x,y,rnd()*.71))
    for(let j=0;j<5;j++)at(rnd()*14-7,10+21*j,.69,j-2,()=>{
     star(ink,0,0,10);path(j%2?rose:cyan,1.7,-6,7,1,-12,7,7,-8,-2,9,-2,-6,7)
    })
    path(gold,2,-6,63,8,58,-4,64);break
   case 81:
    bg('#3e3832');band(ink,69,112,-.21)
    row(3.5,(y,j)=>{const x=Math.sin(y*.12)*4;path(white,.98,x-3,y-1,x+3,y+1);path(white,.98,x-3,y+1,x+3,y-1)})
    break
   case 82:
    bg('#222027')
    row(16.66,(y,j)=>at(j%2?5:-5,y,1,0,()=>{
     const k=[rose,orange,gold,mint,cyan,lilac,red][j]
     star(k,0,0,9,11,.58,rnd());oval(k,0,0,6)
     for(let m=0;m<24;m++){let a=tau*rnd(),r=7+rnd()*7;oval(k,r*Math.cos(a),r*Math.sin(a),.24+rnd()*.83)}
    }));break
   case 83:
    bg('#16151a')
    for(const [y,k] of [[64,cyan],[51,rose],[36,gold],[8,white],[-3,ink]]){
     rect(k,-16,-3,32,y+4)
     for(let j=-15;j<16;j+=5){let h=rnd()*14;path(k,5.6,j,y,j,y+h);if(h>9)oval(k,j,y+h+5,1,1.52)}
    }break
   case 84:
    bg('#26252b');row(23,(y,j)=>at(0,y+5,1,j%2?.15:-.11,()=>{
     rect([gold,rose,white,mint,blue][j],-11,-7,22,14)
     for(let x=-11;x<=11;x+=22)oval(ink,x,0,1.75)
     path(ink,.8,-6,-6,-6,6)
     for(let x of [-9,-7.9])rect(ink,x,1,.47,4.5)
     star(ink,1,0,5.4,j+4,.51)
    }));break
   case 85:
    for(let j=0;j<7;j++)at(j%2?4:-4,j*14+8,1,.75*j,()=>{
     oval(white,0,0,8.4);oval([red,plum,blue,lime,gold,ink,rose][j],0,0,7.35)
     if(j===3)face();else if(j===4||j===0)at(0,0,.44,0,()=>bolt(ink));else if(j===2)at(0,0,.46,0,()=>heart(rose));else star(white,0,0,6,j+3,.47)
    });break
   case 86:
    bg('#25815a');both(()=>{checks(white,-15,8,6,3,5)})
    oval(coal,0,50,11.7);oval(white,0,50,7.5);ring(ink,0,47.5,2.2,1.8);ring(ink,0,52.3,2.7,1.82)
    arc(white,1.25,0,50,9.25,3.75,4.64);break
   case 87:
    for(let k=0;k<3;k++)at(0,103,1-k*.23,0,()=>{
     const color=[red,orange,gold][k];rect(color,-16,-23,32,25)
     for(let j=-18;j<18;j+=6){
      let h=-42-rnd()*28
      poly(color,j-4,-18,j-4,h+22,j+2,h,j+1,h+13,j+5,h+22,j+5,-17)
     }
    })
    for(let j=0;j<15;j++)oval(j%2?gold:red,rnd()*26-13,rnd()*39,.52,1.7,.22)
    break
   case 88:
    bg('#272631');for(let j=0;j<5;j++)band([rose,orange,gold,mint,blue][j],j*6+37,6.2,-.3)
    at(0,49,1,-.3,()=>{
     rect(ink,-11,-8,22,16);rect(white,-10,-7,20,10)
     rect(rose,-10,-7,20,2);path(ink,1,-6,-3,6,-3)
     for(let x of [-5,5]){oval(ink,x,0,2.65);star(white,x,0,1.9,6,.6)}
     poly('#737380',-6,4,6,4,8,7,-8,7)
    });break
   case 89:
    bg('#222c3c')
    both(()=>{band(white,9,.94);band(white,22,.94);checks(gold,-15,11,9,3,3.3)})
    path(wood,1.6,0,44,-1,37);oval(leaf,4,38,6,2,-.52)
    for(let d of [-1,1])oval(red,3*d,52,7.4,10.8,d*.29)
    path(white,1.26,-7,50,-6,47,-4,46);break
   case 90:
    bg('#30414c')
    both(()=>{arc(white,1,0,0,24,0,pi);rect(white,-.61,0,1.2,16);band(white,16,1)})
    band(white,50,1);oval(orange,-1.5,50,11.3);ring(ink,-1.5,50,11.3,.94)
    at(-1.5,50,1,.4,()=>{
     path(ink,1.2,-11,0,11,0);path(ink,1.2,0,-11,0,11)
     arc(ink,1.24,-16,0,10,-1.04,1.04);arc(ink,1.24,16,0,10,pi-1.04,pi+1.04)
    });break
   case 91:
    bg('#1e523f');both(()=>checks(gold,-15,10,6,2,5))
    for(let j=0;j<3;j++)at(-6+6*j,48+j,1,(j-1)*.38,()=>{
     rect(ink,-9,-13,18,26);rect(white,-8,-12,16,24)
     if(j===2)at(0,0,.67,0,()=>heart(red));else star(j?red:ink,0,0,6,j===1?4:5)
     for(let d of [-1,1])star(j?red:ink,d*5,d*9,1.8,4,.54)
    });break
   case 92:
    bg('#372f49')
    for(let j=1;j<=6;j++)at(j%2?3:-3,16.4*j-7,1,.64*j,()=>{
     rect(j%2?white:red,-6.5,-6.5,13,13)
     const k=j%2?ink:white
     if(j%2)oval(k,0,0,1.24)
     for(let a=0;a<Math.floor(j/2);a++)for(let d of [-1,1])oval(k,d*3.7,d*[3.7,-3.7,0][a],1.24)
    });break
   case 93:
    bg('#16292b')
    for(const sign of [-1,1])for(let j=0;j<4;j++){
     const x=sign*(3+j*3),y=33+j*8
     path(mint,.67,x,-2,x,y-5,x-2*sign,y)
     path(mint,.67,x,104,x,y+16,x+2*sign,y+10)
     for(let d of [0,10])oval(gold,d?x+2*sign:x-2*sign,y+d,1)
    }
    rect(ink,-9,41,18,18);rect(mint,-8,42,16,16);rect(ink,-7,43,14,14);at(0,50,.51,0,()=>bolt(gold));break
   case 94:
    bg('#16202b')
    for(let j=0;j<7;j++)rect([white,gold,cyan,lime,rose,red,blue][j],-14+j*4,0,4,100)
    row(1,y=>rect(ink,-15,y,30,.32))
    oval(ink,0,50,11);poly(white,-4,44,7,50,-4,56);break
   case 95:
    bg('#85283b');both(()=>{for(let j=-1;j<=1;j++)at(j*6,14,.28,0,()=>heart(rose))})
    at(0,50,1,-.13,()=>{
     rect(white,-11,-7.5,22,15);path(wood,1,-11,7,0,-2,11,7);poly(wood,-11,-7,11,-7,0,3)
     poly(white,-11,-7.5,11,-7.5,0,1.5);at(0,1,.45,0,()=>heart(red))
    });break
   case 96:
    both(()=>{checks(white,-15,10,6,3,5);band(mint,26,1.3);band(gold,29,1)})
    at(0,49,1,-.15,()=>{
     oval(lime,0,-1,10.1,10.3);poly(lime,-9,3,0,13,9,3)
     for(let d of [-1,1]){oval(coal,d*4.7,1,2.5,4.2,d*.57);oval(white,d*4,0,.85)}
     path(ink,.9,-1.4,7,1,7,2,6)
     oval(red,-1,-9,9,6)
     path(ink,4,-10,-6,8,-8);path(orange,2.3,-10,-6,8,-8);star(white,-2,-11,2.8)
    })
    break
  }
  // Fine abrasive flecks stay in place across previews and rebuilds.
  scatter(900,(x,y,j)=>{
   const r=.11+rnd()*.31
   rect(j%2?'rgba(255,249,223,.18)':'rgba(14,12,18,.17)',x,y,r,r)
  })
  c.restore()
 }
 return {names,paint}
})();
