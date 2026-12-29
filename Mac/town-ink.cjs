// Vector motifs and head drawings from the approved Cast Review sheets.
const window={},castArt={}
const K='#241d17',W='#fff9ea'
const line=(d,f='none',s=3,c=K)=>'<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+s+'"/>'
const tr=(x,y,a,s,t,art)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+' '+t+')">'+art+'</g>'
const oval=(x,y,r,h=r,f=K,s=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="'+f+'" stroke="'+K+'" stroke-width="'+s+'"/>'
const armLine=d=>line(d,'none',12)+line(d,'none',5.8,W)

// Prints are centered on a 60 x 46 unit chest. Flat spot inks for small sizes.
function chest(id){
 const blue='#214eaa',ink='#202633',red='#df4d30',sun='#ffbf26',pine='#145750',pink='#eb839b'
 const path=(d,f,s=0,c=ink)=>line(d,f,s,c)
 const pen=(d,c=ink,s=1.7)=>line(d,'none',s,c)
 const dot=(x,y,r,c=ink)=>oval(x,y,r,r,c)
 const group=(x,y,a,z,v)=>tr(x,y,a,z,z,v)
 const word=(txt,y,size,width,c)=>'<text fill="'+c+'" y="'+y+'" font-family="Arial Black,Helvetica,sans-serif" font-weight="900" text-anchor="middle" font-size="'+size+'" textLength="'+width+'" lengthAdjust="spacingAndGlyphs" stroke="'+c+'" stroke-width=".5">'+txt+'</text>'
 const glint=(x,y,c)=>group(x,y,0,.75,path('M-5 0Q0 0 0 -7Q0 0 5 0Q0 0 0 7Q0 0 -5 0Z',c))
 let art=''
 if(id==='r11'){
  // A two-ink flower courier, caught mid-stride.
  art=pen('M-6 7Q-7 16 -19 12M5 7L12 18M-9 0Q-20 7 -20 -2M9 -1Q18 7 21 -7',blue,2.4)+path('M-19 10Q-29 5 -24 16L-19 15ZM10 17L13 21L24 19Q24 13 14 15Z',blue)+path('M-9 -8Q-16 12 -3 10L6 10Q14 10 9 -8Z',W,2.2,blue)+path('M-18 -6C-15 -26 13 -26 17 -8Q4 -4 -18 -6Z',red)+dot(-9,-12,2.6,W)+dot(0,-16,2,W)+dot(9,-11,3,W)+dot(-3,-2,1.6,blue)+dot(4,-2,1.6,blue)+pen('M-3 3Q2 8 6 2M20 -3L23 -13M22 -9L27 -11',blue)+path('M19 -18L22 -16L24 -20L26 -17L29 -18Q27 -9 20 -13Z',red)+pen('M-27 4h8m-7 3h4',red,1.4)
 }else if(id==='r0'){
  art=group(-1,0,-9,1,path('M-16 4C-23 -23 14 -24 17 -7L18 3Q24 -1 20 6L16 8Q13 23 -2 21Q-14 22 -16 9Q-26 2 -16 4Z',ink)+path('M-14 -6H14V5Q6 12 0 6Q-8 14 -14 4Z',W)+path('M-19 -6Q-18 -23 0 -21Q16 -21 17 -9L27 -6L24 -3H-19Z',red)+path('M-11 -8V-13H-5V-8Z',W)+pen('M-12 0L-5 -1M5 -1L11 0M0 1L-1 4H2',ink,1.5)+pen('M-6 12Q-1 17 6 12',W,2.1)+dot(-18,8,2,sun))+glint(23,8,sun)
 }else if(id==='r6'){
  art=group(0,0,6,1,path('M-16 -7Q-21 7 -2 22Q10 21 17 1V-14Z',blue)+path('M-14 -5L-10 10L-3 18L2 18L13 8L15 -10Z',W)+path('M-16 5C-25 2 -24 -11 -18 -14C-17 -21 -9 -24 -3 -21C4 -26 13 -23 15 -18C26 -16 24 -1 15 3Q16 -9 10 -8Q-3 -4 -11 -11Q-16 -10 -16 5Z',red)+path('M3 -15H16L7 -4H14L-4 17L1 3H-6Z',sun)+pen('M-11 0L-5 1M5 1L11 0M-3 11L3 10',blue,2))+glint(-23,4,red)+glint(22,11,blue)
 }else if(id==='curly'){
  // Diving bird and splash, screen printed in two inks.
  art=group(-2,-7,-12,1,path('M-4 6Q-16 5 -22 -6L-13 -4Q-17 -10 -14 -15Q-8 -7 0 -7C9 -17 19 -9 15 1Q10 10 -4 6Z',blue)+path('M14 -5L24 0L14 2Z',sun)+dot(9,-5,1.8,W)+pen('M-8 -2Q-4 3 1 0',W,2))+path('M-19 17Q-16 13 -8 14Q-3 13 1 4Q5 9 4 14Q18 13 19 18Q0 22 -19 17Z',blue)+dot(-12,9,2.1,blue)+dot(10,10,1.7,blue)+glint(22,6,sun)
 }else if(id==='r9'){
  art=group(0,0,19,1,pen('M-6 -13L-13 -6L-18 -11M6 -13L12 -4L19 -8M-5 5L-7 18H-12M4 6L10 15L14 14',blue,3)+path('M-9 -14L-3 -15V-19H2V-15L9 -14L4 -5L14 6Q1 11 -13 6L-4 -5Z',pink,1.8,blue)+pen('M-4 -5H4',blue,2)+dot(0,2,2,W))+glint(20,-10,pink)+glint(-17,7,pink)
 }else if(id==='r12'){
  // Three hand-cut letters with a wet paint edge.
  art=group(0,-3,-6,.95,path('M-29 -11Q-27 -17 -19 -16Q-10 -16 -10 -9L-10 6Q-10 12 -15 13V18Q-17 22 -19 18V14Q-29 15 -29 8Z','#529cda')+path('M-22 -8Q-19 -11 -17 -8L-17 6Q-19 10 -22 6Z',W)+path('M-6 -15H10V-8H1V-4L8 -5V2H1V12H-2V22Q-4 25 -5 22V12H-7ZM13 -16L30 -15V-9H20V-4H28V2H20V12H17V16Q15 19 14 16Z','#529cda')+dot(-26,17,1.8,'#529cda')+dot(27,7,1.6,'#529cda'))
 }else if(id==='r19'){
  art=group(0,0,-4,1,word('WHEN',-3,16,54,pine)+word('NAP?',18,23,57,pine)+path('M-18 -1H15L21 1H-23Z',red))
 }
 return '<g stroke-linejoin="round" stroke-linecap="round">'+art+'</g>'
}
function tee(id){return tr(0,-114,0,1,1,chest(id))}
function plaid(){
 const base='#bc5242',navy='#363949',cream='#f3ce96'
 const cut='M-30 -141L-42 -68Q-22 -61 0 -66Q24 -61 42 -68L30 -141Z'
 const stripe=(d,c,w)=>line(d,'none',w,c)
 let pattern=''
 for(let x=-32;x<=32;x+=16)pattern+=stripe('M'+x+' -150v100',navy,6)
 for(let y=-132;y<=-68;y+=16)pattern+=stripe('M-46 '+y+'h92',navy,6)
 for(let x=-24;x<=24;x+=16)pattern+=stripe('M'+x+' -150v100',cream,1.4)
 for(let y=-124;y<=-68;y+=16)pattern+=stripe('M-46 '+y+'h92',cream,1.4)
 return '<clipPath id="plaid"><path d="'+cut+'"/></clipPath>'+line(cut,base,0)+'<g clip-path="url(#plaid)">'+pattern+'</g>'+line('M-30 -131L-42 -68Q-22 -61 0 -66Q24 -61 42 -68L30 -131','none',3.7)+line('M-4 -137H4V-67H-4Z',navy,1.6)+line('M-21 -145L-12 -125L0 -137L12 -125L21 -145',base,2.8)+[-120,-106,-92,-78].map(y=>oval(0,y,1.9,1.9,W)).join('')
}

// A sliver of cream bridges the cheek seam. The open ear carries it
// away when moved, exposing the intact head contour underneath.
function openEar(curve,inside,width=4){
 return line(curve+inside+'Z',W,0)+line(curve,'none',width)
}
function townA(i,talk){
 const k='#241d17',w='#fff9ea',g='#ffca39',m='#72ada4',r='#d66047',b='#455968',p='#ee9896'
 const path=(d,f=w,s=4,c=k)=>'<path d="'+d+'" fill="'+f+'" stroke="'+(s?c:'none')+'" stroke-width="'+s+'"/>'
 const l=(d,s=2,c=k)=>path(d,'none',s,c)
 const e=(x,y,a,h=a,f=k,s=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+h+'" fill="'+f+'" stroke="'+(s?k:'none')+'" stroke-width="'+s+'"/>'
 const move=(x,y,s,a=0)=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+s+'</g>'
 const eyes=(y=3,d=13,c=k)=>e(-d,y,4.6,6.6,c)+e(d,y,4.6,6.6,c)
 const lip=talk?path('M-9 23Q1 26 11 20Q6 34 -5 30Z',k,2):l('M-8 23L8 22',3)
 const face=path('M-51 -5C-49 -66 46 -68 51 -5Q52 4 49 15C36 61 -35 61 -49 15Q-52 5 -51 -5Z')
 // Curly Girl and Striped Kid use exactly the same cheek clusters.
 const freckles=e(-29,14,1.6)+e(-35,11,1.6)+e(-34,18,1.6)+e(29,14,1.6)+e(35,11,1.6)
 const star=(c)=>path('M0 -16L5 -6L17 -5L9 3L11 15L0 9L-11 15L-9 3L-17 -5L-5 -6Z',c,0)
 const flower=path('M-6 -7C-7 -21 8 -21 6 -7C21 -14 21 3 9 3C21 14 4 21 0 10C-6 22 -21 11 -10 3C-24 2 -17 -15 -6 -7Z',w,2.6)+e(0,0,5,5,g,2)
 const curls=path('M-52 4Q-72 -7 -58 -25Q-65 -43 -45 -47Q-41 -65 -22 -60Q-6 -79 11 -64Q30 -72 39 -53Q59 -54 58 -34Q74 -22 55 3L45 -18Q33 -11 22 -21Q11 -10 -3 -20Q-22 -9 -29 -22Q-38 -16 -44 -21Z',k)+l('M-40 -38Q-36 -46 -27 -42M-16 -49Q-8 -58 0 -51T17 -50M33 -39Q42 -42 44 -34',2,'#74665a')
 const lines=(c)=>l('M-29 -126H29M-31 -113H31M-34 -100H34',5,c)
 const graphic=(x,y,z,a)=>'<g transform="translate('+x+' '+y+') scale('+z+')">'+a+'</g>'
 // Screen prints on the four shirts are neighborhood characters in concert garb.
 const printFace=(head,extras='')=>move(0,-113,e(0,0,22,19,g)+e(0,0,16,15,w,2.3)+head+extras)
 const daisy=flower.replace('fill="'+w+'"','fill="'+k+'"').replace('fill="'+g+'"','fill="'+w+'"')
 let back='',dress=false,front='',body='',skirt=''
 let ears,glasses,h='',detail='',shirt=w,trim=k,shorts=k,pose='hip',angle=0
 switch(i){
 case 0:
 ears=[
  [-24,-30,talk?path('M-27 -27C-35 -57 -84 -81 -63 -96C-43 -111 -25 -61 -20 -27')+path('M-27 -44C-39 -66 -65 -81 -58 -86C-49 -93 -33 -65 -27 -44Z',p,0)
    :path('M-27 -27C-26 -51 -64 -99 -35 -106C-7 -113 -24 -57 -20 -27')+path('M-24 -44C-26 -59 -43 -90 -34 -94C-23 -98 -25 -62 -24 -44Z',p,0)],
  [21,-30,path('M17 -29C16 -59 21 -101 48 -87C68 -78 73 -42 55 -43C41 -44 49 -66 39 -66Q26 -63 24 -25')]
 ]
 h=path('M-43 -18Q-18 -45 17 -33Q50 -28 49 9C48 60 -51 65 -50 7Q-49 -9 -43 -18Z')
 +eyes(7)+e(0,17,5,3.5)+l('M0 19V25M-7 25Q0 29 8 24',2.5)+(talk?e(0,29,4,3):'')+l('M-31 18L-54 15M-30 22L-51 26',1.8)+l('M30 17L54 13M30 22L52 25',1.8)
 pose='wave';detail=tee('r0');angle=-4;break
 case 1:
 back=move(0,-191,path('M-54 -4Q-64 -22 -44 -34H40Q63 -12 54 12Q67 25 58 39Q71 53 59 66Q69 92 50 93Q38 108 20 93H-35Q-58 109 -62 87Q-74 77 -62 61Q-75 42 -61 31Q-72 11 -54 -4Z',k)+l('M-51 27Q-56 34 -49 39M50 52Q61 58 50 67',2,'#78685b'))
 h=face+curls+eyes()+freckles+lip+move(-42,-43,flower,-18)+l('M-20 -8L-8 -9',2.6)+l('M8 -8L18 -11',2.6)
 {
 const mud='#99623f'
 const splash=path('M-10 -3C-8 -8 -5 -4 -3 -8Q0 -15 3 -7Q5 -5 10 -6Q15 -4 10 -1C6 2 13 5 9 7Q5 9 2 5Q-1 2 -4 6C-8 10 -12 8 -10 4Q-9 1 -14 0Q-17 -4 -10 -3Z',mud,0)+e(-10,-10,1.9,1.9,mud)+e(9,9,1.8,1.8,mud)+e(15,2,1.6,1.6,mud)
 const blot=(x,y,z,a)=>move(x,y,graphic(0,0,z,splash),a)
 h+=blot(-29,15,.53,14)+e(34,9,2.8,3,mud)
 skirt=blot(-18,-87,1.02,-22)+blot(20,-81,.89,17)+blot(5,-100,.61,6)+blot(18,-119,.45,-22)+blot(-9,-73,.42,4)+e(-18,-110,3,3,mud)
 front=move(0,37,blot(-26,-12,.65,8)+blot(-18,-19,.45,20)+blot(17,-13,.54,-19)+blot(28,-12,.61,12)+e(25,-20,2.9,3,mud))
 }
 dress=true;pose='wave';angle=4;break
 case 2:
 h=face+eyes(2)+path('M0 13C-11 8 -14 23 -26 18Q-20 32 0 22Q17 30 25 17C17 24 12 8 0 13Z',k,2)+(talk?e(0,29,6,3):l('M-4 28H4'))
 // Both rims, the reflection and the cord travel with the monocle.
 glasses={x:-16,y:1,art:l('M-31 4C-54 30 -25 57 -8 51',2)+e(-16,1,15,15,'none',3)+e(-16,1,12.1,12.1,'none',1.3).replace('stroke="'+k+'"','stroke="'+g+'"')+l('M-26 -2L-21 -7',2,'#89afa9')}
 front=move(49,-133,path('M11 -15L30 12L19 8L21 16L4 -4Z',m,3)+path('M-8 -17C-15 -37 14 -43 16 -23Q23 1 3 -2Q-10 -2 -8 -17Z',r,3)+e(0,-22,7,8,w)+e(-2,-22,2.5)+path('M-5 -19Q-20 -22 -14 -9Q-13 -14 -5 -14Z',g,2.3)+path('M6 -16Q17 -21 19 -5Q7 -5 6 -16Z',m,2)+l('M-3 -3L-6 3M2 -2L-1 6',3),talk?7:-3)
 detail=lines(m);shorts=b;break
 case 3:
 ears=[
  [-39,-32,openEar('M-51 -4L-53 -53L-24 -39','L-24 -29L-45 -5')],
  [36,-31,openEar('M19 -41L48 -58L54 -2','L45 -2L19 -33')]
 ]
 h=path('M-51 -4Q-50 -31 -24 -39Q-5 -46 19 -41Q50 -35 54 -2Q63 48 0 49Q-59 48 -51 -4Z')+eyes(8)+e(0,18,6,4)+l('M-40 19L-64 14M-40 25L-65 29',2)+l('M40 19L64 14M40 25L65 29',2)+(talk?l('M-6 25Q0 32 6 25',2.5):'')
 detail=path('M-25 -145H25L5 -112Z',r,3)+move(-5,-9,path('M-19 -138Q-48 -151 -42 -132L-23 -133Q-38 -118 -28 -116L-14 -134Z',r,2.5)+e(-20,-135,7,6,r,2.5))+e(5,-124,2,2,w)+linesBot();angle=-3;break
 case 4:
 h=face+path('M-52 2C-73 -67 -13 -68 3 -61Q15 -73 36 -56Q62 -49 51 -5Q22 -12 5 -32Q-13 -13 -52 2Z',k)+l('M-36 -29L-27 -36M-22 -38Q-13 -46 -5 -44',2,w)+eyes(5)+lip+freckles
 h+=l('M3 -57Q-1 -76 -14 -76M6 -60Q6 -81 12 -82M10 -59Q18 -75 27 -70',4)
 detail=lines(r);shorts=m;angle=-3
 {
  const frog='#9fbd55'
  // Keep the cradle fixed while the opposite hand waves.

  const palm=tr(29,-99,105,-1,1,castArt.svg('Hands/Open'))
  const pet=e(-12,0,8,6,frog,2.6)+e(12,0,8,6,frog,2.6)+path('M-14 -7C-21 -23 20 -25 14 -7Q14 6 1 5Q-11 6 -14 -7Z',frog,2.8)
   +e(-10,-15,6,7,w,2.5)+e(10,-15,6,7,w,2.5)+e(-9,-14,2.5)+e(11,-14,2.5)+l('M-8 -6Q0 -2 8 -6M-6 0L-7 5L-10 6M6 0L7 5L10 6',2)
  front=move(52,-104,pet)
 }
 break
 case 6:
 h=face+curls+eyes(0,25)+move(0,6,lip)
 glasses={x:0,y:-1,lens:star(g),arms:['M-53 -6L-39 -1M39 -1L53 -6','M-37 -6L-21 -1M47 -1L53 -6','M-11 -6L13 -1'].map(d=>l(d,4,g))}
 detail=tee('r6');pose='wave'

 break
 case 7:
 {
 const t=window.castTime,blink=Number.isFinite(t)?(t%4.8)>3.9:talk
 const cycle=Number.isFinite(t)?t%1.6:talk?1:.2
 const dot=j=>{
  const bright=.5+.5*Math.cos((cycle-.2-j*.4)*Math.PI*5)
  const alpha=.24+(cycle>=j*.4&&cycle<(j+1)*.4?.76*bright:0)
  return '<g opacity="'+alpha+'">'+e(j*12-12,-117,3.6,3.6,'#64696d')+'</g>'
 }
 ears=[-49,49].map(x=>[x,1,e(x,1,12,17,w,4)])
 h=l('M0 -43V-66',5)+e(0,-69,8,8,r,4)+path('M-53 -32Q-53 -44 -42 -44H43Q54 -44 54 -33V35Q54 46 42 46H-42Q-53 46 -53 35Z')+path('M-39 -20H39V20H-39Z',k,2)+(blink?l('M-27 4L-17 -6L-8 4M8 4L17 -6L27 4',5,g):eyes(0,16,w))+l(talk?'M-10 29Q0 37 10 29':'M-10 31H10',3)+e(-43,36,2)+e(43,36,2)
 shirt=m;angle=-4;detail=path('M-14 -130H14C32 -130 32 -105 14 -105H-3L-15 -98L-13 -105C-31 -105 -32 -130 -14 -130Z',w,2.7)+[0,1,2].map(dot).join('')
 };break
 case 8:
 h=path('M-34 44C-75 15 -56 -56 -20 -60Q2 -67 22 -60C60 -49 69 15 35 44Q3 56 -34 44Z',m)+path('M-32 6C-33 -27 30 -31 32 5Q35 32 0 34Q-32 33 -32 6Z',k)+eyes(talk?4:8,12,w)+l('M-33 -38Q-23 -50 -8 -51M-40 -30L-38 -33',2)
 const cord=(d,x,y)=>l(d,6)+l(d,2.6,w)+e(x,y,3)
 h+=cord('M-10 32Q-14 52 -12 71',-12,72)+cord('M10 32Q8 58 16 78',16,79)
 shirt=trim=m;detail=path('M-15 -108H15Q16 -100 26 -98V-93H-26V-98Q-16 -100 -15 -108Z',m,2);break
 case 9:
 back=move(0,-191,path('M-42 -30Q-82 -23 -85 -51Q-91 -13 -67 -5Q-113 10 -71 24Q-80 47 -93 43Q-68 63 -50 43Q-36 77 -13 42L17 42Q38 75 48 42Q64 63 86 38Q67 39 68 16Q110 -2 68 -16Q91 -19 77 -54Q76 -28 40 -38Z',k)+l('M-71 33Q-60 33 -61 20M59 -26Q68 -20 74 -27',2,'#78685b'))
 h=face+path('M-53 -3Q-62 -54 -8 -57Q47 -66 53 -1Q25 0 13 -22Q11 -9 -8 -7L-3 -27Q-12 -4 -53 -3Z',k)+eyes(5)+lip+
 move(-9,-45,path('M-26 1L-33 -23L-13 -12L0 -32L13 -12L32 -24L25 1Z',g,3)+path('M-20 -15L-10 -18L-5 3L-15 4ZM9 -11L18 -14L22 2L13 3Z','#e5c89c',1.7),-11)
 dress=true;pose='wave';break
 case 10:
 ears=[
  [-35,-34,path('M-31 -39C-46 -52 -52 -36 -63 -23C-77 -6 -79 13 -64 23C-47 34 -41 17 -41 0Q-41 -24 -31 -39Z',k)],
  [35,-34,path('M31 -39C46 -50 53 -36 58 -23C65 -7 78 1 68 20C61 34 44 31 42 9Q41 -20 31 -39Z',k)]
 ]
 h=e(0,-1,51,50,w,4)+path('M-32 -6C-30 -25 -10 -29 -2 -15C5 -2 -4 12 -18 12Q-34 11 -32 -6Z',k,0)+e(-14,-5,5.5,5.5,w)+e(14,-5,5.5)+e(0,21,24,17,w,3)+e(0,13,10,6)+l('M0 14V25M-7 24Q0 28 7 24',2.6)+(talk?path('M0 26Q2 44 11 38Q16 36 10 23Z',p,2):'')
 {
  shorts='#7998a1';pose='wave';angle=5
  const pair=art=>art+tr(0,0,0,-1,1,art)
  const cloth=(id,d)=>{
   const check='<path d="M-40 -120v90M-24 -120v90M-8 -120v90M8 -120v90M24 -120v90M40 -120v90M-54 -95h108M-54 -79h108M-54 -63h108M-54 -47h108" stroke="#db9f32" stroke-width="5" fill="none"/>'
   return '<clipPath id="'+id+'"><path d="'+d+'"/></clipPath>'+path(d,'#ffce39',0)+'<g clip-path="url(#'+id+')">'+check+move(8,8,check.replace('#db9f32','#fff6cd').replace('width="5"','width="1.4"'))+'</g>'+l(d,3.3)
  }
  front=pair(path('M5 -74L35 -76L36 4Q20 7 6 4Q8 -38 5 -74Z',shorts,0)+l('M5 -66Q8 -38 6 4Q20 7 36 4L36 -62',3.7)+l('M7 -2Q19 1 35 -2M31 -33L31 -7',1.7))
   +cloth('tails','M-37 -100Q-46 -88 -47 -52L-34 -49Q-24 -68 0 -80Q24 -68 34 -49L47 -52Q46 -88 37 -100Z')
   +cloth('wrap','M-39 -103Q0 -96 39 -103L42 -85Q0 -78 -42 -85Z')
   +cloth('sleeves','M-6 -92Q-24 -81 -29 -57L-15 -52Q-9 -71 1 -77L12 -47L28 -52Q21 -76 7 -92Z')
   +l('M-26 -65L-12 -60M10 -55L25 -60',2.7)
   +path('M-10 -95Q4 -104 11 -96L7 -81Q-3 -77 -11 -86Z','#ffce39',3.5)+l('M-7 -88L5 -96',4,'#db9f32')
 }
 break
 case 11:
 h=e(0,4,43,45,w,4)+eyes(9)+freckles.replaceAll(k,r).replaceAll(1.6,2.2)+(talk?lip:"")+move(0,-11,path('M-67 6C-63 -76 59 -81 68 4Q11 10 -67 6Z',r)+e(-38,-14,10,8,w)+e(-4,-33,12,11,w)+e(36,-20,9,8,w),-5)
 detail=tee('r11');shorts=m;break
 case 12:
 h=l('M-6 -40Q-15 -66 -23 -60M0 -42Q-2 -71 6 -68M7 -41Q16 -64 24 -60',4)+e(0,0,50,49,w,4)+eyes(0)+e(0,talk?23:19,20,talk?12:8,'#f19a37',3)+(talk?e(0,22,17,9):'')+path('M-25 16C-25 9 -14 12 -9 8C-5 5 5 5 10 8C16 12 25 8 25 16C25 25 -25 26 -25 16Z',g,3)+e(-5,12,1.5)+e(5,12,1.5)
 detail=tee('r12');pose='down';angle=-3;break
 default:return ''
 }
 function linesBot(){return l('M-34 -102H34M-34 -96H34',3,b)}
 if(h.startsWith(face))ears=[
  [-50,5,openEar('M-51 -5C-66 -7 -66 17 -49 15','L-45 14L-47 -4')],
  [50,5,openEar('M51 -5C65 -7 66 16 49 15','L45 14L47 -4')+(i===4?e(54,18,4.6,5,g,2.6):'')]
 ]
 return {head:h,ears,glasses,back,front,shirt,shorts,detail:i===9?graphic(0,-103,1.28,chest('r9')):skirt||detail,angle:angle+(talk?({0:6,3:-9,7:8,8:7,12:-6}[i]||0):0)}
}
function townB(i,talk){
 const k='#241d17',w='#fff9ea',y='#ffca43',blue='#457973',red='#d3583e'
 const p=(d,f=w,s=4,c=k)=>'<path d="'+d+'" stroke="'+c+'" fill="'+f+'" stroke-width="'+s+'"/>'
 const l=(d,s=2.5,c=k)=>p(d,'none',s,c)
 const e=(a,b,r,h=r,f=k,s=0)=>'<ellipse cx="'+a+'" cy="'+b+'" rx="'+r+'" ry="'+h+'" fill="'+f+'" stroke="'+k+'" stroke-width="'+s+'"/>'
 const g=(a,b,d,r=0,z=1)=>'<g transform="translate('+a+' '+b+') rotate('+r+') scale('+z+')">'+d+'</g>'
 const pair=fn=>[-1,1].map(fn).join('')
 const flower=(x,h,z,c,stroke=2,center=y)=>g(x,h,[0,72,144,216,288].map(r=>g(0,0,e(0,-10,7,10,c,stroke),r)).join('')+e(0,0,5,5,center,stroke),-12,z)
 const eyes=(gap=13,b=6,a=4.4,h=7,c=k)=>pair(s=>e(s*gap,b+s*.45,a,h,c))
 const mouth=(b=26)=>g(1,b,talk?p('M-9 -2Q0 1 10 -3Q3 11 -6 5Z',k,2):l('M-7 0Q1 2 9 -2',3.2))
 const star='M0 -14L4 -5L14 -4L7 3L9 13L0 8L-9 13L-7 3L-14 -4L-4 -5Z'
 let head='',pose='down',shirt=w,trim=k,detail='',front='',cy=-191,tilt=talk?-4:0
 const time=Number.isFinite(window.castTime)?window.castTime:(talk?1.35:0)
 const denim='#7998a1',plum='#9559ae'
 const mirror=(side,art)=>tr(0,0,0,side,1,art)
 let ears,under='',over='',saucer='',rim=''
 switch(i){
 case 13:
  trim=red;shirt=w
  detail=p('M-16 -122H-1V-106H-16Z',k,1)+e(12,-119,4,4,red,2)+l('M7 -108h9')
  head=pair(s=>e(59*s,3,11,20,w,4))+e(0,-2,60,60,w,4.6)+e(0,-4,48,41,k)+eyes(13,0,5.6,5.6,w)+l('M-33 -15l12 -12m-1 11l6 -6',3,w)+(talk?l('M-6 15q7 5 13 -1',3,w):'')

  break
 case 14:
  pose='hip'
  // Purple Rain riff with a crowned cloud wearing shades.
  detail=g(0,-112,p('M-13 6C-23 4 -20 -8 -12 -8C-10 -17 3 -15 6 -10Q15 -12 15 -5C24 -4 19 7 12 7Z',plum,2)+p('M-10 -12L-14 -20L-7 -17L-5 -23L0 -17L6 -21L4 -12Z',y,1.7)+p('M-14 -4H12L9 1H3L0 -3L-5 1H-11Z',k,1)+l('M-13 10l-3 5M-4 10l-3 6M5 10l-3 5',2.6,plum),-9,1.12)
  for(let n=0;n<4;n++){
   const a=n*1.57+time*Math.PI*.5+.33,x=45*Math.cos(a),z=10*Math.sin(a)
   const spark=g(x+3,cy-54+z-.08*x,p(star,y,0),n*13,.58+z*.012)
   if(z<0)under+=spark;else over+=spark
  }
  head=p('M-6 -65Q-2 -74 4 -65L23 -26L66 -20Q77 -18 69 -10L38 20L46 60Q48 71 37 65L0 45L-37 64Q-47 68 -45 56L-39 17L-70 -13Q-77 -22 -65 -23L-24 -27Z',w,4.6)+eyes()+mouth()+l('M-33 9l4 -4m-1 8l4 -4M31 10l3 -4',1.7)
  tilt+=5
  break
 case 15:
  pose='hip'
  head=e(0,1,56,55,w,4.6)+p('M-56 8Q-65 -57 -6 -60Q58 -66 56 2Q25 -3 4 -32Q-11 -10 -56 8Z',k,4.4)+l('M13 -43Q26 -39 32 -31',2.5,'#77675b')+flower(-37,-35,1.03,w)+eyes(14,9)+mouth(28)+pair(s=>e(s*26,20,2.6,2.6,y)+e(s*33,17,2.6,2.6,y)+e(s*34,24,2,2,y))
  break
 case 16:
  shirt=k;trim=w;cy=-214
  front=p('M-9 -174L-8 -149Q0 -142 8 -149L9 -174Z',w,3.7)+p('M-35 -87Q0 -82 35 -87L39 -57L29 -58L25 -53L21 -57L14 -55L11 -60L5 -56L0 -73L-5 -55L-11 -57L-15 -53L-19 -57L-29 -55L-32 -59L-40 -56Z',denim,3.8)+l('M-32 -81Q-30 -73 -20 -74M21 -74Q29 -73 32 -81',2.2)+l('M-32 -58q-4 4 -2 10M33 -58q-4 6 1 10',1.8)
  detail=p('M14 -104C8 -110 -1 -118 2 -127Q6 -138 14 -129C21 -140 32 -131 27 -121Q24 -114 14 -104Z','#ff779c',0)+l('M0 -137V-99M-24 -124Q-14 -129 0 -124Q14 -129 24 -124M-22 -113Q-12 -118 0 -113Q12 -118 22 -113M-16 -102Q-8 -106 0 -102Q8 -106 16 -102',4.6,w)
  head=p('M-31 29C-81 7 -59 -61 -2 -60C57 -61 81 6 32 29L31 45Q31 53 21 54Q0 56 -23 54Q-32 54 -31 45Z',w,4.6)+eyes(20,1,10,14)+p('M-4 20L0 14L4 20Z',k,2)+l('M-20 35Q0 39 20 35M-12 30V43M0 31V44M12 30V43',3)+(talk?l('M-19 37Q0 47 19 37',3):'')+l('M-15 -58l8 10 -6 4 8 7',2)
  break
 case 17:
  pose='hip';cy=-192
  detail=pair(s=>'<g transform="scale('+s+' 1)">'+p('M17 -141L30 -135L37 -93L14 -90L6 -98Z',k,2)+'</g>')+e(22,-111,6,6,y,1.7)+p('M-29 -146L2 -115L32 -145Z',red,3)+l('M-10 -131l11 9 8 -8',2,w)
  // Ears join the face behind a row of stiff cowlicks.
  ears=[
   [-50,9,openEar('M-52 1C-75 -6 -68 25 -49 18','L-44 17L-47 2',4.6)],
   [50,9,openEar('M52 0C75 -6 68 25 49 18','L44 17L47 1',4.6)]
  ]
  head=p('M-52 1Q-56 -53 0 -51Q52 -53 52 0Q52 10 49 18Q37 51 0 51Q-37 51 -49 18Q-52 10 -52 1Z',w,4.6)+p('M-50 3L-55 -42L-74 -64L-50 -55L-44 -90L-27 -69L-21 -103L-4 -76L8 -111L18 -73L39 -103L42 -69L56 -91L54 -54L65 -64L51 1L39 -24L34 -10L20 -17L11 -10L5 -29L-10 -9L-17 -19L-29 -6L-36 -26Z',k,3)+p('M2 10C2 -2 20 -6 26 5C34 19 17 27 7 21Q2 18 2 10Z','#cececa',0)+eyes(14,9)+l('M-23 -4l15 2',3)+l('M10 -4l12 -4',3)+mouth(28)
  // Felt pony over the raised hand, cream cuff open at the arm.
  front=g(-85,-124,p('M-17 -6L-22 -17L-38 -9C-54 -5 -64 -26 -50 -34L-29 -49L-34 -64Q-25 -65 -19 -57L-6 -68L-4 -50C12 -41 8 -21 14 -7L15 3L-14 10Z','#c68a56',3.8)
   +p('M-3 -51Q16 -43 15 -31L9 -33L15 -20L9 -21L13 -12Q-3 -22 -3 -51Z',k,2)+p('M-48 -33L-37 -11C-55 -4 -63 -27 -48 -33Z','#f5d095',2.6)
   +p('M-16 -3L15 -10L18 2L-13 10Z',red,3)+l('M-10 0L11 -5',1.8,w)+e(-25,-36,3.2)+l('M-30 -44l8 -1',2.3)+e(-49,-23,2.3)+l('M-41 -10Q-27 -12 -29 -21',2.3),talk?13:-3,1)
  break
 case 18:
  trim=blue
  detail=g(0,-117,e(0,0,15,15,y),-24)
  head=l('M-21 -40L-36 -79M22 -43L36 -76',4)+e(-36,-79,6)+e(36,-76,6)+p('M-4 53C-31 38 -61 11 -57 -17C-52 -66 50 -68 57 -18Q60 15 6 53Q1 56 -4 53Z',w,4.5)+pair(s=>g(20*s,0,e(0,0,10,16),s*22))+mouth(26)
  tilt-=5
  const lift=-13+6*Math.sin(time*Math.PI)
  under=e(0,1,40,4,'#dfd9c8')+l('M-61 -34l-7 10M-54 -32l-3 6M56 -35l6 9',2)
  saucer=p('M-62 -75C-55 -46 52 -46 62 -75Z','#afd4c9',4)+p('M-81 -82C-73 -113 71 -116 81 -82L0 -68Z','#afd4c9',4)
  rim=p('M-82 -83Q-81 -90 -71 -91C-48 -82 46 -81 72 -92Q82 -91 82 -83C82 -54 -79 -51 -82 -83Z',blue,4)+[-46,-25,0,25,46].map(x=>e(x,-72-x*x*.002,x===0?6:4.5,4.5,y)).join('')+l('M-17 -76L-13 -76M13 -76L17 -76',2,'#afd4c9')
  cy+=lift
  break
 case 19:
  shirt=w;trim=k;detail=tee('r19')
  head=e(-43,-42,20,21,w,4.5)+e(-43,-42,10)+p('M25 -39C23 -67 51 -69 59 -54L50 -48L63 -45Q67 -22 42 -23Z',w,4.5)+e(42,-42,9)+e(0,0,58,56,w,4.5)+e(-18,0,4.4,7)+l('M-45 -34Q-8 -24 53 21',3.6)+g(20,-1,p('M-16 -7H16Q16 13 1 14Q-15 14 -16 -7Z',y,0),34)+e(0,21,21,17,w,3)+e(0,14,8,5)+l('M0 17V25m-8 -1q4 6 8 1q4 5 9 -1',talk?4:2.6)+l('M-18 -53l7 -8 3 7 9 -8',3.5)
  break
 case 20:
  pose='wave';cy=-195
  head=g(0,205,p('M-47 -181C-79 -187 -64 -219 -47 -220 Q-42 -244 -21 -236 C-12 -262 20 -254 22 -236 Q49 -243 49 -219 C71 -217 73 -179 46 -180 Q34 -156 12 -168 Q-10 -157 -25 -169 Q-41 -161 -47 -181Z',w,4)+eyes(10,-205,3.5,7)+l('M-49 -198l4 -5M-45 -196l2 -2 M45 -193l3 -4 M-24 -177l4 -2',1.6))
  head=g(0,0,head,0,1.25)
  break
 }
 let top,pants
 if(i===15){
  top=p('M-20 -152Q-32 -140 -48 -60Q0 -52 48 -60Q31 -140 20 -152Z',shirt,4)+l('M-45 -69Q0 -62 45 -69',2)+l('M-33 -75l3 -7m2 7l2 -4',1.6)
  detail=flower(0,-102,1.05,'#ebaaa6',0);pants=''
 }
 if(i===20){
  top=g(0,-23,p('M-20 -152Q-35 -130 -51 -33C-16 -22 14 -41 51 -33Q35 -130 20 -152Z',shirt,4)+l('M-46 -42C-15 -31 14 -50 46 -42',2)+l('M-36 -49l3 -7m2 7l2 -4',1.6))
  detail=flower(0,-118,1.05,k,2,w);pants=''
 }
 return {head,ears,shirt,detail,angle:tilt,front,over,saucer,rim,top,pants,under,trim}
}
function lateHead(i,talk){
 const gold='#efb842',red='#cf5942',green='#8cb669',navy='#354e79',blue='#b3def2'
 const p=(d,f=W,s=i===27?3.1:4.4)=>line(d,f,s),l=(d,s=2.3)=>line(d,'none',s)
 const pair=f=>[-1,1].map(f).join('')
 const eyes=(x,y,g=10,h=6)=>pair(a=>oval(x+a*g,y+a*.4,h*.62,h))
 const say=(x,y,idle='',s=1)=>tr(x,y,-4,s,s,talk?p('M-8 -2Q0 0 9 -3C7 7 -5 10 -8 -2Z',K,2):idle)
 const cap='M-40 -18C-46 -79 22 -93 39 -33Q-1 -28 -40 -18Z'
 switch(i){
 case 22:return p('M-33 -2C-36 -46 34 -53 36 0C38 54 -31 58 -33 -2Z')+
 eyes(4,9,11,5)+say(6,24)+tr(0,7,-6,1,1,oval(-9,-70,5,4,W,3)+p(cap,W)+l('M-10 -68Q-28 -54 -25 -23')+
 l('M-15 -37C-17 -54 12 -61 15 -50C18 -39 -8 -36 -7 -46C-6 -52 2 -47 9 -41Q15 -36 21 -45',4).replace('#241d17','#205947')+
 p('M-40 -18Q25 -37 65 -33Q75 -30 59 -25Q6 -22 -39 -14Z','#205947',3))
 case 23:return tr(0,-17,0,1,1,Array.from({length:9},(_,a)=>tr(0,0,a*40-5,1,1,
 p('M-11 -26C-31 -71 24 -77 16 -40L11 -22Z',W,3.6)+l('M0 -31L1 -44',1.8))).join('')+
 p('M-36 -2C-35 -48 32 -52 36 -4C41 46 -35 52 -36 -2Z')+eyes(1,4))
 case 24:return l('M-9 -42L-14 -56M0 -44L-1 -58M9 -43L14 -55',3)+
 p('M-48 1C-50 -60 46 -62 48 -2C51 56 -44 62 -48 1Z')+
 oval(1,-2,20,23,W,3.7)+oval(talk?2:6,-3,10,14)
 case 25:{
  const basin='C-64 12 -54 23 -39 20C-35 35 -21 40 -9 33C4 47 26 41 32 25C51 30 65 15 62 -5'
  const cloud='M-61 -5'+basin+'C60 -17 51 -24 39 -23C36 -48 12 -58 -6 -45C-16 -53 -30 -48 -34 -38C-48 -39 -57 -29 -54 -16C-58 -14 -60 -11 -61 -5Z'
  const ripple=talk?'M62 -5C46 10 30 -20 10 -6S-12 2 -28 -5S-53 -14 -61 -5':'M62 -5C43 -14 31 1 11 -5S-13 -9 -26 -5S-48 -10 -61 -5'
  return line(cloud,W,0)+line(ripple+basin+'Z',blue,0)+l(cloud,4.4)+
   eyes(-1,7)
 }
 case 26:return p('M-33 -10L-66 -29Q-60 -3 -65 26L-29 10Z',gold,3.7)+l('M-55 -12l11 7M-55 10l10 -6')+
 p('M-10 -34L13 -58Q24 -52 31 -31Z',gold,3.7)+l('M10 -43l3 -5')+
 p('M-47 5C-49 -46 53 -58 59 -3C64 49 -42 59 -47 5Z')+
 l('M-22 -15Q-10 1 -23 18M-33 -3q5 4 0 8',2.8)+eyes(19,3)+say(25,18,l('M-8 -1Q-1 6 8 -1',3))
 case 27:return p('M-21 61C-17 11 -26 4 -46 -11L-30 -26L-12 -14L-11 -39L12 -41L13 -14L32 -29L46 -14C21 3 18 14 21 61Q2 63 -21 61Z','#c2d996')+
 l('M-28 -9Q-20 -6 -16 1M25 -11Q19 -8 16 -3',2)+
 p('M-25 -43C-36 -52 -54 -46 -54 -34C-72 -25 -64 -3 -48 -5C-40 3 -23 -4 -24 -17L-14 -27Z',green)+
 p('M23 -42C34 -54 51 -49 52 -37C67 -35 69 -15 56 -11C52 2 28 -2 26 -15L15 -28Z',green)+
 p('M-32 -42C-37 -52 -29 -61 -19 -60Q-16 -68 -7 -66C0 -79 19 -71 18 -61C29 -64 39 -54 35 -44Q42 -38 32 -31C32 -20 19 -14 10 -20Q4 -12 -4 -17C-12 -11 -20 -16 -21 -24C-33 -23 -39 -34 -32 -42Z',green)+
 l('M-53 -23q0 -6 7 -7M-45 -35l2 -1M-19 -46q1 -6 8 -6M9 -32q6 2 10 -4M41 -32q6 -2 8 4M50 -23l-1 2',2.5)+
 eyes(0,12,8,5.6)+say(0,28,'',.82)
 case 28:return pair(a=>tr(0,0,0,a,1,p('M19 -31Q47 -38 44 -64Q63 -27 34 -11Z',W,3.8)+l('M38 -30l10 6M42 -36l8 4')))+
 p('M-40 -1C-41 -55 39 -59 40 -3C42 54 -39 59 -40 -1Z')+line('M12 -13L27 -28M14 -21l5 5M19 -26l6 6','none',3,'#ed8978')+eyes(0,4)+
 (talk?p('M-16 15Q0 19 16 14Q0 44 -16 15Z',K,2):'')+p('M-14 15L-7 27L0 16L8 27L14 15Q1 17 -14 15Z',W,2.6)
 case 29:return tr(0,5,talk?-35:-20,1,1,oval(0,0,79,14,gold,0)+oval(0,0,64,7,W,0))+
 p('M-52 -1C-52 -66 50 -71 52 -1C54 66 -50 66 -52 -1Z')+
 l('M-36 -24l4 -5M-31 -23l3 -4M25 34l5 -5M-42 1l-2 6M34 -24l3 5',1.8)+eyes(0,-8,10,6)+
 tr(0,5,talk?-35:-20,1,1,p('M-79 0C-79 19 79 19 79 0L64 0C64 9 -64 9 -64 0Z',gold,0))
 case 30:return p('M18 -34V-66H32V-25M14 -65V-72H36V-65Z',W,3.3)+
 [0,1,2].map(j=>{
  const u=((Number(window.castTime)||0)/4+(j+.43)/3)%1
  const scale=.48+.63*u
  const opacity=Math.min(1,u*10,(1-u)*5)
  return '<g opacity="'+opacity+'">'+tr(25+39*u*u,-78-34*u,-13+16*u,scale,scale,
   p('M-8 5C-16 4 -14 -6 -7 -6C-4 -14 8 -13 9 -5C19 -3 14 8 7 6C4 11 -5 10 -8 5Z',W,2.8/scale))+'</g>'
 }).join('')+
 p('M-44 42L-45 -13L-1 -56L45 -13L44 42Z')+
 p('M-55 -14L-1 -64L55 -14L51 -9L-1 -55L-51 -9Z',red,4)+
 pair(a=>tr(20*a,6,-2,1,1,p('M-10 -11H10V11H-10Z',W,3)+l('M0 -11V11M-10 0H10')))+l('M-34 32l4 -5M27 32l4 -4',1.6)
 case 31:return p(('M-19 39C-36 31 -63 -3 -49 -10Q-43 -14 -26 4L-31 -36C-33 -52 -19 -52 -16 -37L-10 -14L-14 -61C-15 -76 -1 -78 1 -63L6 -21L8 -69C10 -84 24 -81 23 -66L22 -22L30 -58C34 -71 47 -69 45 -52L43 10Q41 45 13 43Q-8 45 -19 39Z').replace('L30 -58C34 -71 47 -69 45 -52',talk?'Q35 -48 47 -37C58 -27 48 -17 43 -17':'L30 -58C34 -71 47 -69 45 -52'))+
 eyes(9,14,9,5.8)
 case 32:return p('M-40 -23L-27 -54L-16 -29Z',green,3.5)+p('M3 -32L10 -58L26 -30Z',green,3.5)+
 p('M-51 0C-49 -36 -26 -42 -5 -36C12 -30 49 -39 51 -10Q57 43 5 42C-33 45 -53 34 -51 0Z')+
 eyes(-8,4,10,5.8)+l('M-13 18l2 2M-2 18l3 1')+say(15,23,'',.85)
 }
}

function late(i,talk){
 const gold='#ffca43',sea='#78b7b0',denim='#7496a1',navy='#294f71'
 const tank=i===28||i===32,dress=[23,25,29].includes(i),sweater=i===30
 const shirt=({23:W,25:W,27:W,28:K,30:W,32:'#efa16c'})[i]||W
 const fine=d=>line(d,'none',1.9)
 const pair=f=>[-1,1].map(s=>tr(0,0,0,s,1,f(s))).join('')
 const pants=sweater?line('M-27 -94L-31 -64Q-18 -61 -5 -63L0 -73L5 -63Q20 -61 31 -64L27 -94Z',K,4):i===28?line('M-26 -94L-31 -64Q-17 -61 -4 -63L0 -73L4 -63Q19 -60 31 -64L26 -94Z',denim,4):i===24?line('M-35 -95L-40 -61L-34 -64L-31 -58L-22 -62L-15 -58L-10 -63L-5 -60L0 -72L5 -61L12 -64L18 -59L25 -62L31 -57L36 -63L40 -61L35 -95Z',K,3)+fine('M-33 -62q-5 7 -1 12M-16 -60l-2 5M30 -60q7 8 0 13M36 -62l3 7'):i===32?line('M-34 -96Q-44 -77 -39 -54L-43 -30L-39 -23Q-23 -19 -5 -23L0 -64L5 -23Q25 -19 41 -24L39 -32Q46 -65 34 -96Z',denim,4)+fine('M-40 -30Q-22 -26 -6 -29M6 -29Q23 -26 39 -31M-21 -83Q-24 -70 -39 -70M23 -83Q26 -71 38 -71M0 -66V-82M-38 -48l9 5M40 -39l-7 3'):line('M-35 -95L-39 -64Q-23 -61 -5 -63L0 -73L5 -63Q26 -60 39 -64L35 -95Z',i===28?denim:K,4)
 const top=i===24?line('M-30 -151L-39 -87Q0 -82 39 -87L30 -151L25 -171Q0 -179 -25 -171Z',W,0)+line('M-30 -151L-39 -87Q0 -82 39 -87L30 -151M-24 -170Q0 -179 24 -170','none',3.7):i===27?line('M-30 -128L-39 -87Q0 -82 39 -87L30 -128L25 -150Q0 -123 -25 -150Z',W,0)+line('M-30 -130L-39 -87Q0 -82 39 -87L30 -130M-26 -148Q0 -121 26 -148','none',3.7):i===22?line('M-30 -130L-38 -75Q0 -69 38 -75L30 -130L25 -149Q0 -158 -25 -149Z',W,0)+line('M-30 -130L-38 -75Q0 -69 38 -75L30 -130M-26 -148Q0 -159 26 -148','none',3.7):sweater?line('M-21 -148Q-29 -121 -29 -91Q0 -86 29 -91Q29 -121 21 -148Z',W,0)+line('M-25 -121Q-29 -110 -30 -91M25 -121Q29 -110 30 -91','none',3.5):i===29?line('M-20 -150Q-38 -135 -39 -77Q0 -71 39 -77Q38 -135 20 -150Z',W,4)+fine('M-38 -84Q0 -78 38 -84M-29 -92l2 -6M27 -96l2 4'):tank?line(i===28?'M-25 -143Q-21 -149 -16 -148Q0 -141 16 -148Q22 -149 25 -143Q21 -134 25 -123L30 -87Q1 -83 -30 -87L-25 -123Q-21 -134 -25 -143Z':'M-24 -151Q0 -134 24 -151Q20 -130 31 -124L39 -87Q0 -82 -39 -87L-31 -124Q-20 -130 -24 -151Z',shirt,3.7):dress?line('M-20 -151Q-32 -133 -48 -61Q0 -52 48 -61Q32 -133 20 -151Z',shirt,4)+fine('M-44 -69Q0 -61 44 -69'):
 line('M-30 -128L-39 -87Q-4 -82 39 -87L30 -128L25 -150Q0 -158 -25 -150Z',shirt,0)+line('M-30 -130L-39 -87Q-4 -82 39 -87L30 -130M-26 -148Q0 -159 26 -148','none',3.7)
 const star='M0 -17L5 -6L18 -5L7 3L11 17L0 11L-12 17L-9 4L-18 -5L-5 -7Z';let print=''
 if(i===22)print=tr(0,-110,-8,1,1,oval(0,0,22,22,'#ef9849',0)+line('M-25 5L-7 -14L1 -5L8 -12L25 5Z','#205947',0)+line('M-12 -9L-7 -14L-1 -7L-6 -9L-8 -6Z',W,0)+fine('M-17 10H8M-6 15H12'))
 if(i===25)print=tr(0,-102,20,2.1,2.1,line('M0 -8C-1 -4 -5 0 -5 3C-5 9 5 9 5 3Q5 0 0 -8Z','#76b9dc',0))
 if(i===23)print=tr(0,-103,6,1,1,line('M-6 -9C-13 -28 14 -29 7 -9C24 -22 31 3 11 3C31 13 9 30 1 10C-7 31 -29 14 -11 3C-32 3 -24 -22 -6 -9Z','#37786a',0)+oval(0,0,5,5,gold))
 if(i===24)print=tr(0,-125,-7,1,1,oval(0,0,18,18,'#eb7842')+line('M-24 0Q0 -22 24 0Q0 22 -24 0Z',W,2.6,navy)+oval(0,0,9,9,navy)+oval(3,-3,2,2,W)+line('M-8 -12L-12 -17M0 -14V-21M9 -12L13 -17','none',2.8,navy))
 if(i===27)print=pair(()=>line('M1 -115Q2 -128 16 -127Q16 -112 1 -115Z','#54895f',2))+line('M-15 -116H15V-104Q0 -93 -15 -104Z',W,2.6)+fine('M-14 -111H14')
 if(i===28)print=tr(-1,-112,-9,.84,.84,line('M-20 -8L-8 -16L-5 -11L-10 -5L-7 6L-12 14L-15 3ZM-5 -4L6 -16L10 -11L5 -4L9 6L3 16L0 4ZM10 -5L19 -14L23 -9L17 -3L21 4L15 14Z',gold,0))
 if(i===29)print=tr(0,-114,0,1,1,line(star,K,1))
 if(sweater)print=line('M-30 -94Q0 -90 30 -94V-81Q0 -77 -30 -81Z',shirt,3)+Array.from({length:7},(_,j)=>tr(j*8-24,0,0,1,1,fine('M0 -92V-81'))).join('')+line('M-25 -151Q0 -155 25 -151Q19 -126 0 -127Q-19 -127 -25 -151Z',W,3)+fine('M-18 -136l5 -12M-10 -130l3 -18M0 -128v-20M10 -130l-3 -18M18 -136l-5 -12')
 const seam=i===28?"":i===24?fine('M-34 -92Q0 -88 34 -92M-16 -169Q0 -152 16 -169'):i===27?fine('M-34 -92Q0 -88 34 -92'):i===22?fine('M-36 -81Q0 -75 36 -81M-16 -148Q0 -131 16 -148'):i===31?'<g stroke-dasharray="3 4">'+fine('M-34 -92Q0 -88 34 -92M-16 -148Q0 -131 16 -148')+'</g>':dress||sweater?'':line(i===28?'M-34 -92Q0 -88 34 -92M-17 -135Q0 -125 17 -135M-20 -139Q-20 -125 -27 -120M20 -139Q20 -125 27 -120':'M-34 -92Q0 -88 34 -92M-16 -148Q0 -131 16 -148'+(tank?'M-19 -147Q-14 -128 -27 -120M19 -147Q14 -128 27 -120':''),'none',1.9,i===28?W:K)
 const neck=i===28?line('M-10 -181V-151Q-18 -151 -22 -145L-18 -123H18L22 -145Q18 -151 10 -151V-181Z',W,3.8):''
 return {top:neck+top+seam+(sweater?print:''),pants:dress?'':pants,head:lateHead(i,talk),shirt,detail:sweater?'':print,angle:talk?(sweater?0:i===26?10:i===28?-11:i===31?5:-4):0}
}
function curly(id,talk){
 const gold='#ffc43b',red='#de6544',sea='#73b7ab',dark='#314852'
 const mouth=talk?line('M-8 21Q0 25 12 20Q6 36 -8 21Z',K,2):line('M-4 22Q4 23 10 20')
 const face=line('M-48 -20Q-60 -10 -48 7V17C-40 60 38 60 49 16V5L42 -32Q0 -61 -48 -20Z',W,4.1)
 const ears=[
  [-48,12,openEar('M-48 7C-69 -5 -70 23 -48 17','L-44 16L-44 8',4.1)],
  [49,11,openEar('M49 5C67 -5 68 21 49 16','L45 15L45 6',4.1)]
 ]
 const eyes=oval(-13,3,4.2,6.2)+oval(13,3,4.2,6.2)
 if(id==='curly'){
  const tuft=line('M-54 -5Q-82 -16 -64 -37Q-73 -66 -43 -65Q-37 -93 -10 -77Q-4 -99 20 -81Q45 -96 56 -66Q86 -60 69 -34Q84 -13 54 -3Z',K)
  const bird=tr(18,-67,talk?19:7,1,1,line('M-14 18Q-22 -19 -6 -25Q12 -33 17 -15L17 18Z',W,3.2)+oval(-7,-13,2.4,3.3)+oval(5,-14,2.4,3.3)+line(talk?'M-9 -6L5 -8L0 4Z':'M-9 -6L5 -8L0 -1Z',gold,2)+line('M-7 -26L-13 -32M-4 -26L-4 -34','none',2))
  const hair=line('M-48 7Q-73 -5 -57 -26Q-72 -47 -47 -50Q-31 -75 -9 -51Q10 -66 26 -49Q44 -66 56 -39Q79 -25 48 7L43 -15Q23 -5 15 -24Q-4 -5 -19 -21Q-25 -8 -45 -15Z',K,4)+line('M-43 -38Q-37 -51 -23 -45M-11 -36Q-3 -49 8 -37M25 -32Q40 -43 45 -32','none',2,'#77685d')
  return {ears,head:tuft+face+bird+hair+eyes+mouth+oval(-32,13,1.7)+oval(-27,16,1.6)+oval(-33,19,1.4),shirt:W,shorts:dark,detail:tee('curly'),angle:talk?-5:3}
 }
}
module.exports=(i,talk,palm)=>{
 if(i===-1)return curly('curly',talk)
 castArt.svg=k=>k==='Hands/Open'?palm:''
 return i<13?townA(i,talk):i<22?townB(i,talk):late(i,talk)
}
