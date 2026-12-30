// A patch drawer and a set of cuts. Coordinates match the six original shop caps.
// A hat is one portable SVG group with no shared defs, font or character artwork.
window.hatCollection = (() => {
 const ink='#241d17',flour='#fff5d9',rust='#c54e2e',gold='#ffbf44'
 const colors={
  w:flour,r:rust,g:gold,n:'#233451',p:'#215443',b:'#77472e',s:'#8ab7c4',
  d:'#476994',o:'#707644',a:'#ed8b37',t:'#d0a16b',v:'#833040',k:'#302c29',
  i:'#445050',m:'#83b89a',l:'#d1b1d8',c:'#d97572',u:'#6875ad',h:'#298583'
 }
 const cutNames={
  mesh:'Mesh trucker',rope:'Rope cap',field:'Field cap',cord:'Corduroy',ball:'Wool cap',
  denim:'Denim cap',camp:'Five-panel',rail:'Hickory stripe',snap:'Snapback',
  ski:'Ski knit',watch:'Watch cap',bucket:'Bucket',sun:'Straw hat',paper:'Newsboy',
  rally:'Racing cap',beret:'Beret',palm:'Ranch hat'
 }
 const p=(d,f='none',s=0,c=ink)=>'<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+s+'"/>'
 const l=(d,c=ink,s=2)=>p(d,'none',s,c)
 const e=(x,y,a,b=a,f=ink,s=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'" stroke="'+ink+'" stroke-width="'+s+'"/>'
 const g=(x,y,a,s,t,art)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+' '+t+')">'+art+'</g>'
 const rep=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
 const dash=(art,a='3 4')=>'<g stroke-dasharray="'+a+'">'+art+'</g>'
 const star='M0 -11L3 -4L11 -3L5 2L7 10L0 6L-8 10L-6 2L-11 -3L-3 -4Z'
 const bolt='M-2 -11L-10 2H-2L-6 12L11 -3H2L8 -11Z'
 const heart='M0 10Q-17 -2 -9 -8Q-4 -12 0 -6Q5 -12 10 -8Q17 -2 0 10Z'
 const leaf=(col)=>p('M0 0Q0 -9 10 -8Q10 -1 0 0Z',col)
 const wheel=(x,y,c)=>e(x,y,4,4,c,1.6)+e(x,y,1.4)
 const wave='M-14 4Q-10 8 -6 4Q-2 8 2 4Q6 8 10 4Q12 6 14 5'
 const cards=[]
 // Each entry specifies its own ink drawing, crown, contrasting cloth and thread.
 // Icons use a 32 x 22 embroidery field. No tiny text or imported logos.
 const add=(name,cut,palette,tilt,draw)=>{
  const [cloth,brim,thread]=Array.from(palette,k=>colors[k])
  cards.push({name,cut,cloth,brim,thread,tilt,art:draw(thread,brim,cloth)})
 }
 const patch=(f,d)=>p('M-15 -11H15Q18 -11 18 -8V8Q18 11 15 11H-15Q-18 11 -18 8V-8Q-18 -11 -15 -11Z',f,1.5)+d
 const oval=(f,d)=>e(0,0,17,12,f,1.5)+d
 // 07–16. Harbor
 add('Jax’s Claws','mesh','wnr',-3,a=>l('M-9 -3Q-9 5 0 3T9 -3',a,3)+p('M-9 -2Q-20 -4 -12 -11L-11 -6L-6 -10Q-3 -5 -9 -2M9 -2Q20 -4 12 -11L11 -6L6 -10Q3 -5 9 -2',a)+e(0,1,4,7,a)+p('M0 6L-6 10H6Z',a)+e(-1.6,-3,1)+e(1.6,-3,1))
 add('Night Ferry','rope','npw',2,a=>p('M-16 -2H15L10 4H-10ZM-9 -3V-7H5L9 -3Z',a)+e(10,-8,3,3,gold)+l(wave,a,1.8)+l('M-2 -7V-10',a,3))
 add('Bridge Crew','denim','dnw',-5,a=>l('M-16 6H16M-9 9V-8M9 9V-8M-16 2L-9 -7Q0 8 9 -7L16 2',a,2.8)+l('M-4 -1V6M1 0V6M5 -1V6',a,1.5))
 add('Lucky Catch','field','otg',4,a=>p('M-17 -7L-9 -1Q2 -14 17 -1Q5 13 -9 2L-17 7Z',a)+l('M6 -6Q1 0 6 6M-7 0H-2',ink,1.8)+e(10,-2,1.5))
 add('Buoy Club','bucket','wrn',-2,a=>e(0,0,10,10,rust,1.8)+l('M0 -9V9M-9 0H9',flour,5)+e(0,0,4,4,a,1.3))
 add('East River','camp','snp',3,a=>p('M-16 5C-6 2 -8 -12 4 -9Q13 -8 11 -2Q3 -6 1 0Q0 5 16 4Q2 11 -16 5Z',a)+e(12,-9,2,2,flour)+e(15,-5,1.4,1.4,flour))
 add('Tugboat','rail','wdv',-4,a=>patch(a,p('M-12 -1H12L8 6H-6ZM-7 -2V-6H3V-2Z',flour)+l('M6 -4V-7',gold,4)))
 add('Pier 9','ball','vng',1,a=>l('M0 -4V9M-10 1Q0 17 10 1M-6 -2H6',a,3)+e(0,-7,3,3,a)+e(0,-7,1.5,1.5,colors.v))
 add('Jetty','ski','nrw',-3,a=>p('M-7 9L-4 -2H4L7 9ZM-7 -4L0 -10L7 -4Z',a)+l('M-14 -3L-9 -4M9 -4L14 -3',gold,2.7)+l('M-3 3L4 1',rust,2.8))
 add('Paper Sail','mesh','wds',3,(a,b)=>oval(b,p('M-13 3H13L7 8H-6ZM-1 1H-10L-1 -9Z',flour)+p('M1 -6L10 1H1Z',gold)))
 // 17–26. Street games
 add('Rat King','snap','kvg',-6,a=>p('M-12 -8L-5 -3L0 -10L6 -3L12 -8L8 1H-8Z',a)+e(-8,4,4,4,flour)+e(8,4,4,4,flour)+e(0,6,7,6,flour)+e(-3,5,1.2)+e(3,5,1.2)+e(0,9,2))
 add('Double Six','paper','ikg',3,a=>g(0,0,-16,1,1,p('M-12 -6H12V6H-12Z',flour,1.6)+l('M0 -6V6',ink,1.3)+rep(12,i=>e([-9,-6,-3,3,6,9][i%6],i<6?-3:3,1.15))))
 add('Gum Stomp','rope','wpv',-4,a=>p('M-8 -9H0L1 -2L12 3Q15 7 11 7H-10Z',a)+l('M-9 4H11',flour,1.6)+e(-9,7,6,3,colors.c)+e(-13,2,2,2,colors.c))
 add('Sidewalk Chalk','denim','dbw',2,a=>l('M-4 -10H4V10H-4ZM-10 -6H10V0H-10ZM-4 5H4',a,2)+e(8,6,2.5,2.5,gold))
 add('Checkmate','watch','vkw',-3,a=>p('M-10 9L-6 4Q2 -1 0 -4L-9 0L-12 -4L-3 -10L3 -8L5 -11Q12 -4 8 9Z',a)+e(-2,-6,1.4)+l('M-6 6H6',ink,1.4))
 add('Track Team','rally','rgb',2,a=>oval(colors.n,g(0,0,0,.81,.81,p('M-14 1L-17 -10Q-7 -7 -4 -3L4 -6L6 -2L16 2Q16 7 9 7H-11Z',flour)+l('M-14 -5L-8 -2M-10 4H12',a,1.9))))
 add('Free Throw','mesh','gpa',-3,()=>e(0,0,11,11,colors.a,2)+l('M0 -10V10M-10 0H10M-8 -7Q-2 0 -8 7M8 -7Q2 0 8 7',ink,1.8))
 add('Zebra Crossing','camp','ikg',3,a=>rep(5,i=>g(i*6-12,1,21,1,1,p('M-2 -7H2V7H-2Z',flour)))+l('M-17 -10H14M-14 11H15',a,1.7))
 add('Kickflip','ball','pnw',-4,a=>g(0,0,-20,1,1,l('M-15 -4Q-13 0 -9 0H10Q13 0 15 -4',a,3.5)+e(-7,5,2.8,2.8,gold)+e(7,5,2.8,2.8,gold))+l('M-14 -7H-5M-10 -11H0',a,1.6))
 add('Blacktop','bucket','tsr',-1,a=>rep(3,i=>rep(5,j=>p('M'+(j*6-15)+' '+(i*6-9)+'h6v6h-6Z',(i+j)%2?ink:flour)))+e(-6,0,3,3,a)+e(6,0,3,3,a))
 // Painted sign alphabet. Each character fits an 8 x 12 unit box.
 const letters={
 A:'M0 12L4 0L8 12M2 8H6',B:'M0 12V0H5Q11 3 5 6H0M5 6Q12 10 5 12Z',C:'M8 2Q7 0 4 0Q0 0 0 6Q0 12 5 12L8 10',
 D:'M0 0V12H4Q8 12 8 6Q8 0 4 0Z',E:'M8 0H0V12H8M0 6H6',F:'M8 0H0V12M0 6H6',G:'M8 2Q0 -4 0 6Q0 14 8 11V6H5',
 H:'M0 0V12M0 6H8M8 0V12',I:'M1 0H7M4 0V12M1 12H7',J:'M1 0H8V8Q8 15 0 10',
 K:'M0 0V12M8 0L0 6L8 12',L:'M0 0V12H8',M:'M0 12V0L4 7L8 0V12',N:'M0 12V0L8 12V0',
 O:'M4 0Q0 0 0 6T4 12T8 6T4 0',P:'M0 12V0H4C10 0 10 7 4 7H0',R:'M0 12V0H4C10 0 10 7 4 7H0M4 7L8 12',
 S:'M8 2C4 -3 -5 3 4 6S6 15 0 10',T:'M0 0H8M4 0V12',U:'M0 0V8C0 14 8 14 8 8V0',V:'M0 0L4 12L8 0',
 W:'M0 0L2 12L4 6L6 12L8 0',X:'M0 0L8 12M8 0L0 12',Y:'M0 0L4 6L8 0M4 6V12',Z:'M0 0H8L0 12H8',
 '1':'M1 3L4 0V12M1 12H7','2':'M0 3C0 -2 10 -2 8 4L0 12H8','3':'M0 1C10 -3 10 6 3 6C11 6 9 15 0 11',
 '4':'M6 12V0L0 8H8','5':'M8 0H0V6Q9 3 8 9Q7 14 0 11','6':'M8 1Q0 -2 0 8C0 14 8 13 8 9Q8 4 0 6',
 '7':'M0 0H8L2 12','8':'M4 6C-2 5 -1 0 4 0C9 0 10 5 4 6C-2 7 -1 12 4 12C9 12 10 7 4 6','9':'M0 11Q8 14 8 4C8 -2 0 -1 0 3Q0 8 8 6',
 '0':'M4 0Q0 0 0 6T4 12T8 6T4 0M1 9L7 3'
 }
 function word(txt,col,w=32,h=12,border='',arch=0){
  const print=(c,s)=>rep(txt.length,i=>{
   const k=i-(txt.length-1)/2
   return g(12*k,-arch*(1-(2*k/txt.length)**2),arch*k*3/txt.length,1,1,g(-4,-6,0,1,1,l(letters[txt[i]],c,s)))
  })
  return g(0,0,0,w/(txt.length*12),h/12,(border?print(border,5.7):'')+print(col,2.7))
 }
 const script=(d,c=flour)=>g(0,0,-8,1,1,l(d,c,2.3)+l('M-15 10Q0 7 16 8',c,1.5))
 const sign=(upper,lower,bg,fg)=>patch(bg,g(0,-4,0,1,1,word(upper,fg,28,7))+g(0,5,0,1,1,word(lower,fg,21,4.5)))
 // 27–38. Workwear window. Move this group to the front of the new rack.
 const windowStart=cards.length
 add('Laces','field','nnw',-4,a=>script('M-16 -3C-17 -11 -6 -12 -10 -5L-16 5Q-13 4 -8 6M-2 -2C-8 -4 -10 8 -5 4L-2 -2Q-5 8 1 2C5 -7 -2 -1 1 4Q4 7 8 1Q10 -4 7 -2C3 3 7 7 11 3L16 -3Q16 0 15 4L11 5',a))
 add('Stoop Supply','cord','obg',2,(a,b)=>sign('STOOP','SUPPLY',flour,b))
 add('Corner Garage','rope','ppw',-2,a=>word('PARK',a,34,12,'',4)+l('M-14 10Q0 6 14 10',gold,2))
 add('Bolt Shop','cord','bbw',-4,a=>g(-5,0,0,1,1,p(bolt,a))+g(7,0,0,.67,.72,p(bolt,a)))
 add('Borough Varsity','ball','cvv',2,a=>g(0,1,-6,1,1,word('BK',a,38,20,gold,1)))
 add('Ink Crew','rally','wnp',-5,a=>l('M-17 8L-8 -8L-15 -4M7 9L16 4L9 3L17 -5L9 -3M-18 2L-12 0',a,2.5)+g(0,-1,-11,1,1,word('G',ink,15,18,flour)))
 add('Park Ranger','field','oow',4,a=>word('NY',a,22,14,ink,1))
 add('Hop Shop','mesh','wpp',-3,a=>e(0,1,14,9,colors.m,1.8)+rep(2,i=>e(i*15-7.5,-6,5,5,colors.m,1.8)+e(i*15-7,-6,2))+l('M-9 1Q1 9 9 0',ink,2.2)+l('M3 6Q7 12 12 8',rust,3))
 add('Space Lane','camp','nvw',2,a=>[rust,gold,colors.m,colors.s].map((c,i)=>l('M-16 '+(i*3-2)+'Q-9 '+(i*3-14)+' 4 '+(i*3-5),c,3)).join('')+e(8,-4,7,7,a,1.3)+g(8,-4,-28,1,1,e(0,0,11,2.5,'none',1.6))+g(4,8,0,.3,.3,p(star,gold)))
 add('The Deli','mesh','gpg',-3,(a,b)=>oval(b,script('M-16 -5C-4 -14 -3 8 -15 5L-11 -7M-7 3Q0 -2 -3 -2Q-7 -2 -5 4Q-2 6 4 -6C5 -12 -1 -8 0 2Q1 7 6 -2Q3 5 8 3M11 -2Q7 5 14 3',flour)+e(6,-6,1.4,1.4,flour)))
 add('Jax’s Service','snap','wvr',3,a=>g(0,-2,-6,1,1,word('JAX',a,34,13))+l('M-15 8H14L5 10',colors.n,2))
 add('Union Made','denim','dng',-2,a=>sign('UNION','MADE',colors.n,a))
 const windowEnd=cards.length
 // 39–48. Lunch break
 add('Slice Shop','rope','wvr',3,a=>p('M-11 -7Q0 -13 11 -7L-1 11Z',gold,1.8)+l('M-11 -7Q0 -13 11 -7',a,4)+e(-4,-3,2,2,a)+e(4,-4,2,2,a)+e(0,3,2,2,a))
 add('Coffee Cop','cord','tbv',-2,a=>p('M-10 -3H7Q7 10 -2 10Q-10 10 -10 -3Z',a)+l('M7 -2Q18 0 5 6M-6 -6L-4 -10M1 -6L3 -10',a,2.5)+g(-2,3,0,.35,.35,p(star,flour)))
 add('Bodega Cat','ball','kbg',-4,a=>p('M-11 2L-11 -10L-4 -5H5L11 -10V2Q9 9 0 9Q-10 9 -11 2Z',a)+e(-5,-1,1.7)+e(5,-1,1.7)+l('M-2 3H2M-15 2L-9 3M-15 6H-8M15 2L9 3M15 6H8',ink,1.8))
 add('Soft Serve','bucket','mwc',2,a=>p('M-6 2H6L0 12Z',gold,1.6)+p('M-7 1Q-12 -3 -6 -5Q-7 -8 2 -11L7 -6Q6 -5 8 -4Q12 2 6 2Z',a,1.7)+l('M-5 -4H3',flour,1.8))
 add('Bagel Run','paper','tnb',-3,a=>e(0,0,12,10,gold,2)+e(0,0,5,4,a)+rep(9,i=>g(0,0,i*40,1,1,l('M0 -7L1 -8',flour,1.8))))
 add('Chalk Waves','field','gbw',3,a=>g(0,0,-9,1,1,oval(colors.b,word('SURF',a,25,9))))
 add('Fruit Cart','mesh','whr',-5,a=>e(-6,5,6,6,a,1.5)+e(7,4,6,6,a,1.5)+l('M-6 1Q-3 -9 4 -10L7 0',colors.p,2)+g(2,-9,-118,.8,.8,leaf(colors.p)))
 add('Fry Guys','rally','vwg',3,a=>rep(5,i=>g(i*4-8,0,i*6-11,1,1,l('M0 2V-'+(8+i%2*3),a,3)))+p('M-11 -2Q0 4 11 -2L8 10H-8Z',flour,1.8)+l('M-4 4Q0 8 4 4',rust))
 add('Soda Fountain','rail','snv',-2,a=>p('M-7 -5H6L4 10H-4Z',a,1.6)+l('M-9 -5H8M2 -7L6 -11H11',ink,2.3)+l('M-4 3L4 0',flour,2.8))
 add('Hot Dog','watch','gbr',4,a=>g(0,0,-20,1,1,e(0,0,14,7,flour,1.7)+l('M-15 0H15',a,7)+l('M-11 0L-8 -2L-4 2L0 -2L5 2L9 -2L12 0',gold,2)))
 // 49–58. Prospect Park
 add('Clover','field','wpw',-3,(a,b)=>rep(4,i=>g(0,0,i*90,.63,.63,g(0,-9,0,1,1,p(heart,b))))+e(0,0,2,2,gold))
 add('After Rain','bucket','dng',3,()=> '')
 add('City Bloom','beret','kkw',-4,()=> '')
 add('Mr. Acorn','cord','otw',4,a=>p('M-7 0Q-7 8 0 11Q8 8 8 0Z',a,1.5)+p('M-10 0Q-7 -10 4 -7Q9 -6 10 0Z',colors.b,2)+l('M1 -7L4 -11',ink,2.6))
 add('Sunset Hill','camp','ngg',-3,a=>e(2,-2,9,9,a)+p('M-17 8L-8 -5L2 4L10 -2L17 8Z',colors.m,1.8)+l('M-15 10H14',flour,1.6))
 add('Firefly','mesh','kpg',2,a=>e(0,5,5,6,a)+e(-6,-2,5,4,flour)+e(6,-2,5,4,flour)+e(0,-4,3,4)+l('M-2 -5L-6 -10M2 -5L6 -10M-13 5L-16 7M13 5L16 7',a,2))
 add('Two Pines','ski','pmw',-3,a=>p('M-14 7L-7 -8L0 7ZM-2 8L6 -11L14 8Z',a)+l('M-7 6V10M6 6V10',a,2.5))
 add('Garden Club','sun','tpr',3,a=>g(-2,-4,0,.7,.7,p(heart,a))+l('M-2 0V10',colors.p)+g(-2,9,0,1,1,leaf(colors.p))+g(-2,8,0,-1,.85,leaf(colors.p)))
 add('Butterfly','denim','nlc',-2,a=>rep(2,i=>g(0,0,0,i?-1:1,1,p('M1 -3Q16 -17 14 -5Q11 2 7 2Q14 7 8 10Q3 12 1 2Z',a,1.3)+e(9,-4,2,2,flour)+l('M0 -4L4 -10',flour)))+e(0,1,2,7))
 add('Red Cap','watch','ior',3,a=>p('M-4 -2H5L7 9Q1 12 -6 9Z',flour,1.5)+p('M-12 0Q-10 -10 0 -10Q10 -10 12 0Z',a,1.6)+e(-5,-4,2,2,flour)+e(3,-6,2,2,flour))
 // 59–68. Soundcheck
 add('Flip Side','snap','sng',-5,a=>e(0,0,11,11)+e(0,0,5,5,a)+e(0,0,1.5)+l('M-7 -2Q-6 -7 -3 -7M7 1L5 5',flour,1.4))
 add('Ghost Notes','ball','kkw',4,a=>p('M-10 10V-2C-10 -14 9 -14 9 -2V10L4 6L0 10L-5 6Z',a)+e(-4,-3,1.6)+e(3,-3,1.6)+e(0,2,1.2,2)+l('M11 -3V-10H16',gold,2.2)+e(10,-2,3,2,gold))
 add('Tape Deck','rope','tkw',-2,a=>patch(ink,p('M-12 -7H12V3H-12Z',a)+e(-6,-2,3)+e(6,-2,3)+l('M-7 7H7',rust,2.5)))
 add('Jazz Club','paper','ndg',3,a=>l('M-8 4V-6L8 -10V2',a,2.8)+l('M-7 -3L7 -7',a)+e(-11,6,5,4,a)+e(5,4,5,4,a))
 add('Volume Up','rally','pwm',-4,a=>patch(ink,rep(9,i=>l('M'+(i*4-16)+' -'+[3,5,9,4,8,11,3,6,2][i]+'V'+[3,5,9,4,8,11,3,6,2][i],i===5?a:flour,2.6))))
 add('Radio 88','rail','wnv',3,a=>oval(a,word('88',flour,21,14)))
 add('B Side','cord','vvg',-2,a=>g(-6,0,-9,1,1,word('B',a,14,16,ink))+l('M4 -5Q9 0 4 5M8 -9Q16 0 8 9',flour,2))
 add('Amp Repair','camp','gnn',4,a=>word('AMP',a,33,13,'',2)+l('M-15 10L14 8',rust,2.6))
 add('Piano Man','bucket','kwr',-2,a=>patch(flour,rep(6,i=>l('M'+(i*5-12.5)+' -8V8',ink,1.2)+(i===2?'':l('M'+(i*5-12.5)+' -8V0',ink,3.5)))))
 add('Plug In','field','hmw',4,a=>g(0,0,23,1,1,l('M-4 -3V-10M4 -3V-10M0 3Q-3 12 10 7',a,2.7)+p('M-8 -4H8Q6 10 -6 4Z',a)))
 // 69–78. The avenue
 add('Tied Up','denim','dsw',-1,a=>l('M-7 9L0 0C-25 -18 -17 9 0 0C21 -18 20 7 0 0L8 9',a,2.8)+e(0,0,3,3,gold))
 add('City Cab','rally','gkk',3,a=>p('M-16 3V0L-10 -2L-6 -7H6L10 -2L16 0V4H-16Z',a)+wheel(-9,5,flour)+wheel(9,5,flour)+l('M-5 -4H5',gold,2.6))
 add('Water Tower','mesh','wbv',-4,a=>p('M-11 -5L0 -12L11 -5ZM-8 -3H8V5H-8Z',a)+l('M-6 5V10L6 5V10L-6 5',ink,1.8))
 add('Last Train','rope','ind',1,a=>e(0,0,12,12,gold)+word('R',ink,13,13))
 add('Hot Dice','snap','kvg',-3,a=>p('M-17 -9L-6 -6L-8 -10Q17 -6 11 7Q3 14 -9 6L-17 1L-8 2Z',rust)+p('M-14 -5L6 -1L2 8Z',a)+g(6,0,14,1,1,p('M-8 -8H8V8H-8Z',flour,1.6)+e(0,0,1.6)+rep(4,i=>g(0,0,90*i,1,1,e(4,4,1.5)))))
 add('Liberty','ski','spw',4,a=>p('M-9 5L-17 -4L-8 0L-11 -10L-4 -3L0 -12L4 -3L11 -10L8 0L17 -4L9 5Z',a)+l('M-8 9Q0 6 8 9',a,3))
 add('School Yard','ball','nsw',-2,a=>word('107',a,32,14,rust,3))
 add('Late Mail','rail','wdr',3,a=>p('M-14 -8H14V8H-14Z',flour,1.9)+l('M-13 -7L0 2L13 -7M-13 7L-5 0M12 7L5 0')+g(0,1,0,.46,.46,p(heart,a)))
 add('Green Light','watch','bpm',-4,a=>patch(ink,e(-10,0,4,4,rust)+e(0,0,4,4,gold)+e(10,0,5.5,5.5,a)))
 add('Paint Crew','camp','cvg',3,a=>g(0,0,-22,1,1,p('M-6 -5H6V10H-6Z',flour,1.5)+l('M-3 -7V-9H2M-5 3H5',ink,2.5)+rep(5,i=>e(5+i*2,i%2?-8:-11,1.4,1.4,a))))
 // 79–88. Corner businesses
 add('Sock Hole','mesh','pwg',-4,a=>sign('SOCK','HOLE',a,ink))
 add('Pool Patrol','bucket','wnh',2,a=>g(0,-4,0,1,1,word('POOL',a,32,10))+l(wave,a)+g(0,4,0,1,1,l(wave,a)))
 add('Brownstone','denim','dww',-3,a=>word('STOOP',a,36,11,'',4)+l('M-14 10H-5V7H4V4H12',gold,1.9))
 add('Lost Soles','cord','tbb',4,a=>g(0,0,-10,1,1,sign('LOST','SOLES',flour,a)))
 add('Fix It','field','vpw',-3,a=>word('FIX',a,33,14)+l('M-16 9H14',gold,2.6))
 add('Bait Shop','palm','tbw',1,a=>oval(colors.p,word('BAIT',a,26,10)))
 add('No Vacancy','ball','kvr',-4,a=>word('NO',a,30,15,flour))
 add('Lucky 13','snap','pwg',3,a=>g(-3,0,-10,1,1,word('13',a,25,17,ink))+g(13,-7,0,.38,.38,p(star,flour)))
 add('Press Club','paper','oow',-3,a=>patch(a,word('PRESS',ink,30,10)))
 add('Lace Works','rope','wng',2,a=>script('M-16 -7L-15 4L-9 -4L-9 4L-3 -9M-2 5L1 -3M4 -7L3 -7M4 4L8 -9L6 1L12 -4L7 1L12 5',ink))
 // 89–100. After hours
 add('Stargazer','beret','nnw',-3,a=>g(-3,0,-14,1,1,p(star,a))+g(10,-6,0,.4,.4,p(star,gold))+g(12,5,0,.24,.24,p(star,a)))
 add('Half Moon','cord','nng',3,a=>p('M3 -11C-13 -2 3 13 11 3C7 16 -14 12 -12 -2Q-10 -13 3 -11Z',a)+g(7,-5,0,.5,.5,p(star,flour)))
 add('All Eyes','bucket','lku',-4,a=>p('M-16 0Q0 -18 16 0Q0 18 -16 0Z',flour,2)+e(0,0,7,7,a)+e(0,0,4)+e(2,-2,1.5,1.5,flour))
 add('UFO Club','mesh','knm',1,a=>g(0,0,-9,1,1,e(0,-3,8,6,a,1.5)+e(0,1,16,4,flour,2)+rep(5,i=>e(i*5-10,1,1.3)))+l('M-4 7L-6 10M2 7V10M7 7L9 10',gold,1.7))
 add('Coyote','palm','bow',-2,a=>p('M-14 -6L-5 -3L0 -10L5 -3L14 -6L9 3L0 11L-10 2Z',a)+l('M-7 -1L-3 1M7 -1L3 1')+e(0,6,3,2))
 add('Campfire','watch','nrg',3,a=>p('M-4 7Q-12 1 -6 -6L-4 -1Q1 -5 0 -12Q13 0 5 7Z',a)+p('M-3 7L1 -1L3 7Z',rust)+l('M-9 10H9',flour,2.8))
 add('Shooting Star','rally','udw',-4,a=>g(6,-1,18,.95,.95,p(star,a))+l('M-15 -6L-6 -4M-16 0H-5M-13 7L-4 4',gold,2.4))
 add('Key Club','paper','bkg',3,a=>g(0,0,-19,1,1,e(-8,0,6,6,a)+e(-8,0,3)+l('M-3 0H13V5M7 0V4',a,3.3)))
 add('Hourglass','field','iow',-1,a=>p('M-9 -9H9L-7 9H8Z',a)+l('M-10 -10H10M-10 10H10',gold,2.5))
 add('Thunder Run','ski','rwn',2,a=>g(-4,2,0,.9,.84,p(bolt,a))+l('M4 5L13 -6H6L10 -10',flour,2.7))
 add('Night Owl','sun','tbn',-2,a=>p('M-13 -10L-3 -6H3L13 -10Q12 11 0 10Q-12 11 -13 -10Z',a)+rep(2,i=>e(i*10-5,-1,4.5,4.5,flour)+e(i*10-5,-1,2))+p('M-2 3H2L0 6Z',gold))
 add('Home Run','ball','wnv',-5,a=>g(0,0,-9,1,1,word('HOME',a,36,12,'',3))+l('M-17 10Q0 7 17 9L7 10',colors.n))
 cards.unshift(...cards.splice(windowStart,windowEnd-windowStart))
 const flower=(x,y,c,s=1)=>g(x,y,0,s,s,rep(6,i=>g(0,0,60*i,1,1,e(0,-4,1.9,3,c)))+e(0,0,2.3,2.3,gold))
 const flowerRows=(col,offset)=>rep(3,i=>rep(5-i,j=>flower((j-(4-i)/2)*15+offset,-20-i*12,col,.75)))
 function fabric(name,v,cloth,thread){
  switch(name){
   case 'Park Ranger':return p('M-39 -24Q-36 -33 -30 -34T-17 -38Q-17 -27 -25 -28T-35 -23ZM-9 -46Q-2 -51 14 -46L20 -39Q5 -42 6 -35L-3 -32L-10 -35L-6 -39ZM18 -16Q16 -24 25 -25L25 -32L33 -34L39 -24L30 -20L31 -15Z',colors.p)+p('M-38 -20Q-30 -17 -29 -23Q-19 -28 -19 -19L-8 -15L-33 -14ZM1 -28Q-1 -35 10 -32L17 -36L26 -31L18 -27L19 -22L7 -21Z',colors.t)
   case 'City Bloom':return flowerRows(flour,0)+flower(-33,-32,flour,.75)+flower(33,-32,flour,.75)+flower(30,-43,flour,.65)
   case 'After Rain':return flowerRows(flour,2)
   case 'Garden Club':return flowerRows(rust,0)
   case 'Chalk Waves':return rep(5,i=>g(0,-19-i*6,0,1-i*.13,1,l('M-38 2Q-29 -5 -19 0T0 0T19 0T38 -1',colors.b,2.6)))
   case 'Volume Up':case 'Track Team':case 'City Cab':
    return p('M-39 -18L-14 -46L-5 -49L-31 -17ZM-20 -16L9 -49L22 -44L-5 -15ZM7 -15L28 -40L34 -35L16 -15Z',name==='City Cab'?colors.a:flour)
   case 'Ink Crew':return l('M-38 -22L-22 -35L-32 -32L-14 -43L-17 -24L-7 -20L-25 -21L-6 -36M19 -40L31 -35L24 -26L36 -23L22 -19',colors.p,3)+l('M-30 -25L-19 -31L-22 -17M-7 -42L0 -46L-4 -39L4 -40',ink,2.2)
   default:return ''
  }
 }
 function draw(c,view){
  const {name,cut,cloth,brim,thread,art}=c
  const v=Math.min(view,8-view),rear=v>2,back=v===4
  const x=[0,11,21,0,0][v],sx=[1,.97,.44,1,1][v]
  const mesh=cut==='mesh'||cut==='rope',soft=cut==='field'||cut==='denim'
  const ski=cut==='ski',knit=ski||cut==='watch',broad=['bucket','palm','sun'].includes(cut)
  const paper=cut==='paper',beret=cut==='beret',felt=beret||paper,flat=cut==='camp'||cut==='rally'
  const pin=(y,s=1)=>rear?'':g(x,y,[0,-3,-8][v],(view>4?-1:1)*sx*s,v===2?s*.8:s,art)
  const seam=(d,w=1.65)=>l(d,ink,w)
  const stitches=d=>dash(l(d,flour,1.15),'2 3')
  let out=''
  if(knit){
   if(ski)out+=rep(8,i=>g(0,-57,45*i,1,1,e(0,-6,5,5,brim,2)))+e(0,-57,8,8,brim)
   out+=p('M-42 -16Q-43 -51 -12 -54Q7 -59 23 -51Q40 -46 42 -17Z',cloth,3.5)
   out+=rep(11,i=>g(0,0,0,1,1,seam('M'+(i-5)*7+' -30L'+(i-5)*5+' '+(-52+Math.abs(i-5)*2.2),1.35)))
   if(ski)out+=l('M-37 -35Q1 -41 37 -36',thread,4.8)+seam('M-36 -32Q0 -38 37 -33',1.5)
   out+=p('M-44 -26Q-45 -31 -40 -31Q0 -35 40 -31Q45 -31 44 -26L45 -11Q44 -6 40 -7Q0 -12 -40 -7Q-45 -6 -45 -11Z',brim,3.5)
   out+=rep(3,i=>seam('M'+(-39+5*i)+' -27v15M'+(39-5*i)+' -27v14',1.3))
   out+=pin(-21,.82)
  }else if(broad){
   const sun=cut==='sun',palm=cut==='palm'
   out+=p(palm?'M-37 -15L-30 -48Q-28 -57 -19 -54Q0 -45 20 -54Q29 -56 31 -47L38 -16Z':'M-42 -13L-34 -43Q-32 -51 -23 -51Q0 -54 26 -50Q34 -47 35 -39L42 -13Z',cloth,3.4)
   if(!palm)out+=seam('M-34 -41Q0 -46 34 -41')
   if(sun)out+=rep(3,i=>g(0,-29-i*5,0,1,1,dash(l('M-33 0Q0 -4 33 0',colors.b,1.55),'3 2')))
   out+=fabric(name,v,cloth,thread)
   out+=p('M-39 -26Q0 -30 39 -26L41 -15H-41Z',brim,2)
   out+=p(palm?'M-49 -25Q-31 -13 0 -18Q35 -14 49 -27Q55 -5 33 -5Q0 -10 -33 -5Q-53 -5 -49 -25Z':'M-40 -19Q0 -23 40 -19L51 -7Q54 -2 47 -2Q0 -8 -47 -2Q-54 -3 -51 -7Z',sun||palm?cloth:brim,3.4)
   if(!palm)out+=stitches('M-46 -6Q0 -12 46 -6')
   if(name==='After Rain')out+=rep(7,i=>flower((i-3)*13,-14+(3-i)**2*.31,flour,.69))
   out+=pin(-32,.78)
  }else{
   const crown=mesh?'M-43 -10Q-46 -31 -33 -46Q-27 -56 -10 -56H26Q39 -56 41 -40L44 -14Z':
    soft?'M-42 -11Q-45 -23 -40 -30Q-40 -37 -26 -43Q-13 -52 3 -50Q31 -50 39 -32L43 -12Z':
    flat?'M-43 -12Q-41 -43 -22 -50Q4 -56 30 -48Q39 -46 43 -13Z':
    beret?'M-40 -12Q-60 -27 -39 -39Q-8 -55 29 -49Q53 -42 46 -28L39 -12Z':
    paper?'M-40 -13Q-55 -26 -42 -37Q-38 -45 -25 -45Q-8 -58 10 -50Q26 -52 35 -41Q51 -40 47 -20L38 -13Z':
    'M-42 -11C-46 -61 40 -71 43 -12Z'
   if(!flat)out+=beret?l('M-5 -46L-9 -56',ink,5):e(-3,mesh?-56:soft?-50:-52,5,3,brim,2.4)
   if(v===3)out+=p('M26 -18Q49 -17 56 -9Q59 -5 31 -7Z',brim,3.4)
   out+=p(crown,cloth,3.6)
   if(mesh){
    if(rear)out+=p(crown,brim,3.6)
    else{
     const j=[-29,-15,16][v]
     out+=p('M-43 -11Q-46 -34 -32 -47Q-27 -55 -10 -56H'+(j+13)+'Q'+j+' -47 '+j+' -14Z',brim,2.5)
     if(!v)out+=p('M30 -16Q31 -51 19 -55Q41 -59 42 -37L44 -15Z',brim,2)
    }
    out+=rep(5,i=>rep(rear?12:v===2?8:v===1?3:1,j=>e(-36+j*6+i*1.8,-21-i*6-(j%2)*2,1.05,1.05,flour)))
   }else if(cut==='cord'||cut==='rail'){
    out+=rep(13,i=>l('M'+(i-6)*6.3+' -14Q'+(i-6)*6+' -34 '+(i-6)*4.9+' '+(-49+(i-6)**2*.36),cut==='rail'?brim:ink,cut==='rail'?1.7:1.05))
   }else if(flat)out+=seam('M-39 -23L-20 -40Q2 -45 32 -40L40 -29')+e(-30,-36,2,2,thread,1.3)
   else if(!beret)out+=seam('M-5 -48Q-28 -38 -25 -14M0 -48Q29 -43 32 -16')+e(-31,-29,1.65)+e(31,-33,1.65)
   out+=fabric(name,v,cloth,thread)
   if(beret)out+=p('M-40 -16Q0 -23 39 -17L37 -10Q-2 -14 -38 -8Z',brim,3)
   else if(rear){
    const dx=back?0:-16
    out+=seam('M-41 -12Q0 -16 42 -12',3.3)
    out+=g(dx,0,0,back?1:.8,1,p('M-15 -12Q-15 -26 0 -26Q15 -26 15 -12Z',ink)+p('M-18 -16H18V-9H-18Z',brim,2.2)+rep(5,i=>e(i*5-10,-12.5,1.1,1.1,flour)))
   }else{
    const edge=v===0?41:paper?52:v===1?65:69
    const bill=v===0?'M-42 -13Q0 -19 42 -13L38 -5Q34 0 23 -3Q0 -9 -24 -3Q-41 1 -42 -13Z':
     'M-42 -11Q-3 -18 41 -16Q'+(edge-6)+' -15 '+edge+' -9Q'+(edge+4)+' -3 '+(edge-12)+' -3Q23 -1 -4 -7L-40 -7Z'
    out+=p(bill,brim,3.6)
    if(name==='Ink Crew')out+=p(v===0?'M-35 -8Q0 -14 35 -8Q28 -4 0 -9Q-27 -4 -35 -8Z':'M4 -7Q33 -11 61 -8Q55 -2 4 -7Z',colors.p)
    else out+=stitches(v?'M4 -11Q30 -7 '+(edge-8)+' -8':'M-34 -8Q0 -15 34 -8')
    if(cut==='rope'||cut==='cord')out+=seam('M-40 -15Q0 -21 41 -19',4.8)+dash(l('M-40 -15Q0 -21 41 -19',thread,2.5),'3 4')
   }
   out+=pin(mesh?-36:cut==='cord'?-34:-32)
  }
  if(rear)out+=g(back?0:-11,knit?-20:broad?-32:-34,back?0:-5,back?1:view>4?-.8:.8,1,word('BK',thread,18,8,ink,2))
  return '<g stroke-linecap="round" stroke-linejoin="round">'+(view>4?g(0,0,0,-1,1,out):out)+'</g>'
 }
 return {
  styles:cards.map(c=>[c.name,cutNames[c.cut],c.cloth,c.brim,c.thread]),
  hat:(index,view=1)=>draw(cards[index],view),
  tilt:index=>cards[index].tilt,
  variant:(cut,cloth,brim,thread,art,view=1)=>draw({cut,cloth,brim,thread,art},view)
 }
})()
