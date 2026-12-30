// Game IDs are also dialogue and mission keys. The template supplies the joints,
// clothes and shoes. Character-specific drawings stay in local joint coordinates.
const residents=(()=>{
 const names=['Rabbit','Curly Girl','Windy Hat','Stoop Cat','Striped Kid','Ghost','Star Glasses','Robot','Hoodie Kid','Princess','Dog','Mushroom','Duck','Astronaut','Star Head','Flower Dress','Skeleton','Cowboy','Alien','Bear','Flower Cloud Girl','TV','Cap Boy','Flower Face','One Eye','Rain Cloud','Fish Head','Broccoli','Horned Monster','Planet Head','House Head','High Five','Dinosaur',
 'Overalls','Flower','Bookworm','Hoodie','King','Chef','Musician','Explorer','Basketball','DJ','Student','Teacher','Doctor','Nurse','Officer','Firefighter','Builder','Shopkeeper','Barista','Librarian','Artist','Skater','Scientist','Gardener','Mail Carrier','Band Leader','Pastry Chef','Ranger','Space Mouse','Ghost Mouse']
 const original={5:1,20:7,21:4,22:6,29:9,30:8}
 const template=i=>i>=33?3:original[i]??([1,9,15,23,25].includes(i)?7:[2,4,6,13,16,17,19,28,32].includes(i)?5:6)
 const role=i=>[1,4,6].includes(i)?'Skateboard':[8,20,22].includes(i)?'Scooter':i>=10&&i<=19&&i!==15?'Bicycle':'Walk'
 const mouseColors=['#58879a','#d9614d','#779468','#da8a41','#9668a2','#c35939','#488c83','#b28446','#f36428','#7063ab','#b36748','#577784','#539fa9','#d96970','#476482','#db4e32','#eaa63e','#779755','#986046','#609e99','#e07843','#718ea6','#50928b','#779337','#4c86ae','#bd555e','#df9480','#577d59','#6586a9','#957bb1']
 function mouse(i,v,royalCrew){
  const n=i-33,back=v>2,pr=v===2,x=v===1?12:pr?24:0,c=mouseColors[n]
  const path=(d,f=white,w=3)=>P(d,w,f),stroke=d=>P(d,2.6),dot=(x,y,r,f=white)=>E(x,y,r,r,f,2.6)
  const band=path('M-23 -27Q0 -33 22 -27L24 -19Q3 -24 -23 -19Z',c)
  const cap=path('M-22 -25Q-20 -47 1 -46Q21 -46 22 -25Z',c)+band
  const peak=pr?'M4 -23Q41 -27 40 -20Q33 -17 4 -19Z':'M-18 -23Q-3 -15 21 -21L18 -25Z'
  const brim=path(peak,white,2.8)
  const spec=pr?dot(22,1,8,'none'):G(dot(-7,1,7,'none')+dot(9,1,7,'none')+stroke('M0 0h2'),x,0)
  const flower=G([0,72,144,216,288].map(r=>G(E(0,-6,4,6,c,2.2),0,0,r)).join('')+dot(0,0,3),-20,-25)
  const headphones=stroke('M-31 -8Q-32 -43 0 -38T32 -7')+E(-30,-4,7,12,c,3)+(pr?'':E(31,-4,7,12,c,3))
  const pin=s=>G(s,0,-33)
  // Doctor's white chest emblem shares its shape with Nurse's colored cap pin.
  const cross=path('M-2 -7H2V-2H7V2H2V7H-2V2H-7V-2H-2Z',n===12?'#fff':c,1.4)
  const toque=path('M-17 -22L-18 -33C-36 -38 -22 -56 -12 -49Q0 -65 11 -49C26 -57 34 -36 19 -33L17 -22Z')+stroke('M-16 -30H17M-6 -31L-8 -39M6 -31L8 -39')
  if(royalCrew){
   // One uniform, two silhouettes. Leave the shared mouse face and limbs intact.
   const blue='#91abd2',navy='#35425b',yellow='#ffca32',red='#ac393b'
   const crown=path('M-10 -6L-5 -2L0 -9L5 -2L10 -6L8 5Q0 7 -8 5Z',yellow,2)
   const patch=G(crown,back?0:pr?12:v===1?6:0,-25,0,pr?.55:1,1)
   const shirt=P('M-23 -13Q0 -9 23 -13',3,'none',yellow)+patch+
    P('M-15 -42Q0 -28 15 -42',3.5,'none',yellow)
   if(royalCrew===1){
    const dome=path('M-25 -21Q-29 -47 -3 -48Q22 -50 25 -23Z',navy)
    const visor=back?'':path(pr?'M-5 -25Q46 -29 42 -21Q19 -16 -5 -19Z':'M-25 -24Q0 -28 32 -24Q40 -15 8 -18L-24 -18Z',red)
    const badge=back?'':G(crown,pr?12:1,-34,0,.68,.68)
    return {hat:G(dome+visor+badge,pr?4:0,0,-10),shirt,color:blue}
   }
   const cup=E(0,0,9,14,navy,3)+E(0,0,5,10,yellow,2)+E(0,0,2,5,red,1.5)
   const arc=pr?'M-17 -6Q-12 -40 14 -27':v===1?'M-30 -6C-31 -57 37 -57 36 -6':'M-31 -6C-36 -61 34 -60 31 -7'
   const band=P(arc,8,'none',navy)+P(arc,3,'none',yellow)
   return {hat:band+G(cup,pr?-17:-30,-4,-9)+(pr?'':G(cup,v===1?36:30,-4,9)),shirt,color:navy}
  }
  let hat='',face='',shirt=''
  switch(n){
   case 0:shirt=stroke('M-12 -48L-9 -26H9L13 -48M-10 -26L-13 -9M10 -26L14 -9')+dot(-9,-27,2)+dot(9,-27,2);break
   case 1:hat=flower;shirt=G(flower,13,-10,0,.68);break
   case 2:face=pr?spec:G(E(-8,1,7,9,'none',2.3)+E(8,1,7,9,'none',2.3)+P('M-1 0Q0 -1 1 0M-15 -2L-29 -7M15 -2L29 -7',2.3),v===1?10:0,0,0,v===1?.82:1,1);shirt=path('M-11 -33L0 -29L11 -33V-19L0 -15L-11 -19Z')+stroke('M0 -29V-15');break
   case 3:hat=E(0,-3,35,36,c,4)+E(3,2,29,28,white,3);shirt=stroke('M-5 -46V-29M6 -46V-32');break
   case 4:hat=path('M-19 -21L-23 -43L-9 -34L0 -49L9 -34L22 -43L18 -21Z',gold)+dot(0,-32,3,c);break
   case 5:case 26:hat=toque;shirt=n===5?dot(0,-24,3)+dot(0,-14,3):path('M-9 -27H9L6 -15H-6Z')+E(0,-29,10,5,white,2);break
   case 6:shirt=stroke('M-3 -23V-34L9 -37V-25')+dot(-6,-22,3)+dot(6,-24,3);break
   case 7:hat=G(path('M-23 -20L-20 -39Q-18 -45 -11 -42Q-1 -39 11 -43Q19 -45 20 -38L24 -21Z','#dba85b',2.6)+path('M-22 -30Q0 -27 22 -30L23 -23Q0 -19 -23 -23Z','#315f53',1.7)+path('M-36 -22Q-19 -27 18 -25Q37 -26 37 -21Q22 -15 -2 -17Q-32 -16 -36 -22Z','#e9be72',2.7)+P('M-14 -38l-2 5',1.3),0,0,-5);break
   case 27:hat=path('M-20 -26L-13 -43L12 -44L21 -26Z',c)+E(0,-24,34,5,white,3)+(n===27?pin(dot(0,0,4,gold)):stroke('M-12 -34H14'));break
   case 8:break
   case 9:{
   const arc=pr?'M-22 -5C-29 -52 16 -54 25 -21':'M-31 -5C-37 -63 37 -63 31 -5'
   const pad=path('M-7 -13V13C12 14 12 -14 -7 -13Z',c,3)
   hat=P(arc,5.6,'none','#141312')+G(pad,pr?-22:-30,-4,180)+(pr?'':G(pad,30,-4,0))
   }shirt=dot(0,-25,9,black)+dot(0,-25,3);break
   case 10:{
    const pine='#235342'
    hat=G(path('M-23 -17C-25 -47 22 -52 24 -19Z',white,2.8)+P('M-4 -40Q-13 -35 -12 -19',1.5)+path('M-23 -19Q15 -25 34 -19Q43 -12 16 -14L-22 -15Z',pine,2.4)+P('M1 -34L-2 -25H9M7 -34L6 -29H12',2.5,'none',pine),-1,0,-4)
    shirt=P('M-19 -15H19M-18 -27H18',3,'none',white)+G(path('M-9 -8H9V4Q1 14 -9 4Z',black,1.6)+P('M-5 3L0 -5L5 3Z',1,white,white),1,-24)
    break}
   case 11:face=spec;shirt=path('M-11 -37L0 -32L11 -37V-24L0 -30L-11 -24Z',black);break
   case 12:hat=band+dot(4,-26,9)+dot(4,-26,2,black);shirt=cross;shirt=G(shirt,0,-25);break
   case 13:hat=path('M-15 -22L-21 -39Q0 -47 20 -39L15 -22Z')+pin(cross);break
   case 14:hat=path('M-21 -24L-28 -36L0 -47L27 -36L22 -24Z',c)+brim+pin(dot(0,0,5,gold));break
   case 15:case 16:hat=cap+E(0,-22,29,4,c,3)+stroke('M-6 -44L-7 -27M6 -44L7 -27')+(n===15?pin(dot(0,0,7,gold)):'');break
   case 17:shirt=path('M-16 -11L-12 -35H12L16 -11Z')+stroke('M-6 -27H6');break
   case 18:hat=cap+brim;shirt=path('M-8 -31H7L5 -17H-6Z')+stroke('M-9 -34H8');break
   case 19:face=spec;hat=flower;break
   case 20:hat=E(-5,-29,21,10,black,2)+stroke('M-6 -37l4 -7');shirt=dot(-6,-20,3,gold)+dot(6,-30,3,blue);break
   case 21:hat=cap+G(brim,0,0,0,-1,1);break
   case 22:face=spec;hat=path('M-15 -22L-24 -44L-11 -37L-4 -51L2 -38L16 -47L12 -27Z');break
   case 23:hat=cap+E(0,-21,34,5,gold,3)+flower;break
   case 24:hat=band+brim;shirt=path('M-13 -32H13V-17H-13Z')+stroke('M-13 -32L0 -23L13 -32');break
   case 25:hat=path('M-17 -23V-49H17V-23Z',c)+band+E(0,-54,5,9,gold,2.8);break
   case 28:
    hat=E(0,-30,61,59,'none',4)+P('M-50 -54Q-43 -70 -26 -78M-20 -80L-16 -81',3.5,'none','#80bad5')+
      path('M-25 24Q0 32 25 24L28 33Q0 41 -28 33Z',white,3.5)+P('M-20 29Q-12 32 0 32',1.8)+E(17,30,2.4,2.4,c)
    break
   case 29:hat=path('M-34 12Q-45 -39 -4 -40Q36 -43 33 6L29 21L21 15L14 24L7 18L1 26L-8 20L-18 25L-25 18L-33 22Z');break
  }
  // Keep glasses on the face even when a crown or flower comes off.
  const pivot=n===28?[0,28]:n===1||n===19?[pr?-12:-20,-25]:[pr?5:0,-22]
  return {hat:hat?G(hat,pr?5:0,0,0,pr?.88:1,1):'',pivot,face:back?'':face,shirt:back?'':G(shirt,pr?10:v===1?5:0,0,0,pr?.48:1,1),color:c,jersey:n===8}
 }
 // Draw in head coordinates so the strap and shell follow the same joint at every cadence.
 function helmet(i,v){
  const colors=['#e1a845','#6ca5a2','#db7650','#e3b74c','#70a096','#8096b6','#d97851','#edb84c','#84a389','#c17869']
  const profile=v===2,back=v>2,side=v===1||v===3,offset=profile?14:side?8:0
  const size=i===13?1.17:i===11?.87:i===10?.96:1
  const brow=i===14?-24:i===10?-22:i===13?-26:i===11?-18:-16
  const strap=back?'':profile?P('M-31 -6L-9 40L13 -4M-9 40Q-2 56 13 56',4)+E(-8,39,4,4):
   P('M-40 -3Q-36 40 -12 54M40 -3Q39 35 18 52',3.7)+E(-29,31,4,4)
  const shell=P('M-49 4C-50 -24 -35 -38 -8 -39C20 -41 43 -33 50 -8L53 1Q10 -3 -22 7L-43 12Q-49 12 -49 4Z',4.6,colors[i-10]||gold)
  const vents=P('M-31 -11l7 -11M-14 -14l6 -11M4 -16l5 -10',5.3)
  const rim=P('M-46 5Q-2 -10 49 -6',3.8)
  const visor=back?P('M-11 0H11',4.5,'none',white):P('M-22 -2Q7 -7 23 -6L28 0Q3 -1 -21 4Z',3.3,white)
  return '<g data-helmet="bike">'+G(strap+shell+G(vents,offset,0)+rim+G(visor,offset*2,0),0,brow,0,profile?size*1.12:size,size)+'</g>'
 }
 function head(i,v,blink,look,bike=false,sodaKid=0){
  const back=v>2,pr=v===2,human=[1,2,4,6,8,9,13,15,17].includes(i)
  const x=pr?27:v===1?14:0,eyesY=5
  const fill=(d,f=white,w=4.7)=>P(d,w,f),line=(d,w=3)=>P(d,w)
  const round=(rx=44,ry=42,x=0,y=0,f=white)=>E(x,y,rx,ry,f,4.7)
  const pair=f=>[-1,1].map(s=>G(f,0,0,0,s,1)).join('')
  const lid=max(.08,1-blink)
  const eyes=(gap=10,rx=3.6,ry=6)=>G((pr?[0]:[-gap,gap]).map((a,j)=>E(a,j*.5,rx,ry*lid)).join(''),x+look*.36,eyesY)
  let detail='',face=human?eyes(11,3.8,4.1):eyes(),base=round(),under='',top=''
  const nose=G(E(0,0,5,3.8),pr?44:x,13)
  const sun=(count,fn)=>Array.from({length:count},(_,j)=>G(fn,0,0,j*360/count)).join('')
  const curls=fill('M-39 14Q-60 5 -49 -16Q-61 -34 -38 -41Q-33 -63 -14 -55Q1 -72 16 -55Q36 -61 42 -42Q65 -36 53 -15Q65 8 44 17L32 -10Q16 -2 6 -16Q-9 -6 -21 -15L-27 10Z',black)+P('M-33 -27q1 -10 11 -7m6 -5q5 -12 12 -4t15 -1m17 11q9 -2 8 6',2.8,'none',white)
  switch(i){
   case 0:under=pair(fill('M8 -22C4 -96 47 -107 30 -21Z')+line('M18 -48Q19 -62 24 -68',2.6));face+=nose+G(line('M0 1V9M-6 5H6'),x,14);break
   case 1:case 6:under=round(56,49,-4,0,black);top=G(curls,pr?-18:0,pr?-20:-5,0,pr?.87:1,pr?.81:1)
    if(i===1)top+=G(fill('M0 0Q-29 -19 -19 9L-1 4Q23 14 19 -9Z')+round(5,5),-25,-45,-18)
    else face+=G(pair(fill('M14 -11L19 -3L29 -2L21 4L23 13L14 8L5 13L7 3L0 -2L10 -3Z','none',3)),pr?13:x,5)
    break
   case 2:case 17:top=fill(i===2?'M-34 -25L-27 -61Q-4 -69 27 -58L34 -25Z':'M-36 -27Q-39 -66 -29 -62Q0 -44 29 -62Q40 -66 35 -27Z')+fill('M-33 -34Q0 -30 35 -34L36 -24H-35Z',black)+fill(i===2?'M-51 -23Q-5 -28 52 -22Q4 -13 -51 -23Z':'M-61 -39Q-44 -14 -23 -21H24Q43 -16 62 -39Q53 -4 22 -12H-25Q-55 -8 -61 -39Z')
    if(i===2)face+=G(fill('M0 0Q-15 -1 -18 11Q-7 13 0 6Q12 13 18 11Q10 -2 0 0Z',black,2),x,13)
    break
   case 3:base=fill('M-42 -8L-41 -48L-18 -35Q1 -41 18 -34L41 -47L43 -6Q54 36 1 39Q-51 38 -42 -8Z');face+=nose+pair(line('M30 14l22 -6M33 20l19 3',2.3));break
   case 4:case 15:top=fill('M-43 9Q-52 -46 -9 -44Q43 -55 44 0Q16 -6 3 -25Q-14 -8 -43 9Z',black)+P('M-29 -17q4 -8 9 -9m5 -3l5 -3',2.5,'none',white)
    if(i===15)top+=G(sun(5,E(0,-9,5,8,white,2.7))+E(0,0,5,5),-29,-24)
    break
   case 7:base=fill('M-44 -29Q-44 -38 -33 -38H34Q44 -37 44 -28V25Q44 35 34 35H-34Q-44 35 -44 26Z');under=pair(round(9,14,43,0))+line('M0 -39V-55',4)+round(6,6,0,-57);face=G(fill('M-34 -14H34V17H-34Z',black)+pair(E(14,2,4,7*lid,white)),pr?16:x,0,0,pr?.6:.83,1);detail=line('M-10 26H10');break
   case 8:base=round(51,51);detail=back?'':round(38,38,pr?12:x*.6,4,black);face=G(pair(E(11,6,3.6,5*lid,white)),pr?13:x*.6,0);break
   case 9:under=round(49,55,0,5,black);top=fill('M-42 -12Q-20 -54 42 -12Q31 -57 -1 -44Q-35 -47 -42 -12Z',black)+fill('M-25 -35L-31 -66L-12 -53L0 -74L12 -52L29 -64L24 -35Z')+round(4,4,0,-51,black);break
   case 10:under=pair(fill('M23 -26Q59 -57 60 4Q56 41 32 18Z',black));base=round(41,43);face=G(eyes(12),0,-13)+round(19,14,pr?39:x,17)+G(E(0,0,8,5),pr?49:x,10);break
   case 11:base=round(35,41);top=fill('M-59 -12C-62 -73 53 -91 61 -14Q3 -6 -59 -12Z')+round(9,7,-28,-32,black)+round(8,9,7,-49,black)+round(7,6,36,-28,black);break
   case 12:base=round(42,40);face+=G(fill('M-21 0Q-4 -12 19 -1L27 4Q10 16 -21 7Z')+line('M-18 5L19 4',2),pr?40:x,15);top=line('M-8 -40Q-17 -55 -6 -52L0 -41Q7 -55 14 -52L10 -41');break
   case 13:base=round(51,51);under=pair(round(10,17,49,1));face=G(round(40,34,0,0,black)+pair(E(11,6,3.7,4*lid,white))+P('M-27 -12l9 -10m1 8l5 -6',3,'none',white),pr?15:x*.5,0,0,pr?.75:1,1);break
   case 14:base=fill('M0 -60L19 -23L64 -16L32 16L39 57L0 39L-37 55L-31 14L-61 -20L-19 -25Z');break
   case 16:base=fill('M-23 34L-23 23C-75 -8 -36 -48 0 -46C42 -48 63 1 24 24V34Z');face=eyes(14,8,11)+G(line('M-12 26H11M-6 21v10M2 21v10M9 21v10',2.5),x*.5,0);break
   case 18:base=fill('M0 43Q-50 18 -46 -13Q-42 -46 1 -46Q46 -46 47 -11Q42 19 0 43Z');face=eyes(14,8,12);top=pair(line('M20 -39L28 -56')+round(5,5,28,-56,black));break
   case 19:under=pair(round(15,16,33,-32));face+=round(15,12,pr?35:x,15)+G(E(0,0,5,4),pr?40:x,12);break
   case 23:under=sun(9,E(0,-43,14,18,white,4.2));base=round(36,36);break
   case 24:face=G(round(17,20)+E(3,0,8,11*lid),x*.7,0);top=line('M-6 -42L-9 -52M1 -42L1 -51M8 -41L13 -50');break
   case 25:base=fill('M-42 23Q-66 19 -56 -5Q-58 -20 -39 -22Q-37 -48 -17 -40Q-1 -63 19 -41Q43 -45 42 -22Q64 -19 58 0Q65 22 39 24Q26 44 5 34Q-18 48 -26 29Q-39 36 -42 23Z');face+=G(fill('M0 0Q-16 23 0 23Q14 22 0 0Z',blue,2.7),pr?28:x+10,14);break
   case 26:under=fill('M-33 -9L-65 -28Q-60 -5 -66 23L-32 10Z')+line('M-9 -39L7 -53L19 -38');base=round(51,38);detail=line('M-26 -15Q-14 0 -27 16');face=G(eyes(9),10,0)+G(line('M-7 0Q0 6 7 0'),pr?46:x+14,15);break
   case 27:under=fill('M-19 41L-32 -15H30L19 41Z');base=fill('M-38 1Q-62 -3 -47 -22Q-53 -42 -28 -40Q-24 -56 -5 -49Q16 -64 28 -45Q53 -49 49 -27Q72 -9 45 0Q26 5 18 -4Q4 4 -6 -3Q-24 8 -38 1Z');face=G(eyes(6,3,5),pr?-17:-x*.35,9);break
   case 28:under=pair(fill('M23 -30Q53 -38 48 -62Q70 -25 39 -9Z'));base=round(46,42);face+=G(fill('M-13 0L-6 12L0 1L8 12L14 0Z',white,2.5),x,17);break
   case 31:base=fill('M-32 29Q-49 15 -57 -5Q-57 -21 -46 -13L-33 0L-35 -36Q-33 -54 -21 -41L-16 -15V-61Q-12 -74 -3 -62L1 -21L4 -65Q13 -77 17 -62L16 -20L24 -52Q37 -62 37 -45L34 11Q30 37 12 39L-12 39Z');face=G(eyes(8,3,5),pr?-11:0,7);break
   case 32:under=pair(fill('M15 -37L20 -55L31 -34Z'));base=fill('M-41 -20Q-17 -51 14 -33L44 -27Q64 -11 49 15Q45 39 4 39Q-56 41 -41 -20Z');face+=G(line('M-7 0l3 2M5 0l3 1',2.6),pr?43:x,20);break
  }
  if(back&&[1,2,4,6,9,15,17].includes(i))base=round(44,42,0,0,black)
  if(sodaKid){
   if(sodaKid===1){
    const blond='#dda661'
    under=pair(fill('M29 -23Q68 -50 60 12Q57 24 51 24L49 16L44 21Z',blond)+round(6,6,41,-23,'#6dbdb3'))
    top=fill('M-43 4Q-53 -44 -7 -45Q42 -52 44 6L32 -8L26 -20L23 -9L6 -10L3 -19L-1 -10L-33 -8Z',blond)
    if(back)base=round(44,42,0,0,blond)
   }
   face+=G(line('M-5 14q4 7 11 0',2.8),pr?37:x,0)
  }
  if(bike){
   if(i===12||i===17||i===18)top=''
   top+=helmet(i,v)
  }
  return G(under+base+detail+(back?'':face)+top,pr?5:0,-34,0,pr?.87:1,1)
 }
 return {names,template,role,head,mouse,original}
})()
