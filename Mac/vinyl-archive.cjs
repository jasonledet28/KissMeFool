// Independent square artwork, no recorded audio.
const fs=require('fs'),path=require('path'),out=process.argv[2],records=[]
function sleeve(artist,name,theme,art){
 const src='lp-'+(artist+'-'+name).toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.svg'
 if(records.some(a=>a.src===src))throw Error(src)
 records.push({artist,name,theme,src})
 fs.writeFileSync(path.join(out,src),'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 300 300"><title>'+(artist+' / '+name).replaceAll('&','&amp;')+'</title>'+art+'</svg>')
}
const each=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('')
const box=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const spin=(a,s)=>'<g transform="rotate('+a+' 150 150)">'+s+'</g>'
const pathD=(d,f,s='none',w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const txt=(t,y,h,c,w=260,font='Arial')=>'<text x="150" y="'+y+'" font-size="'+h+'" textLength="'+w+'" lengthAdjust="spacingAndGlyphs" font-weight="900" text-anchor="middle" font-family="'+font+'" fill="'+c+'">'+t+'</text>'
const colors=[['#10122d','#ffa27b','#adadff','#f9f1dd'],['#ffecb3','#21213d','#f63457','#008e88'],['#223cd1','#ccff4a','#fd50b6','#fff6eb'],['#261638','#feb232','#ef512c','#66dfc3'],['#174040','#ffdc81','#efa6cf','#fff1db']]
function set(theme,artists,titles,offset){
 const names=titles.split('|')
 artists.split('|').forEach((artist,i)=>{
  const name=names[i],[a,b,c,d]=colors[(i+offset)%5],k=i%5,m=Math.floor(i/5),r=17+i*2
  let s=box(0,0,300,300,a)
  switch(m+offset){
  case 0:s+=each(28,j=>spin(j*(k+3),'<ellipse cx="150" cy="'+(75+j*2)+'" rx="'+(24+k*9)+'" ry="67" fill="none" stroke="'+(j%3?b:c)+'" stroke-width="1.6"/>'))+dot(150,150,r,d)+dot(150,150,8,a);break
  case 1:s+=each(31,j=>pathD('M-5 '+(64+j*6)+'C75 '+(30+Math.sin(j*.2)*r)+' 175 '+(100+5*j)+' 305 '+(162+Math.cos(j*.26+k)*87),'none',j%5?b:c,j%5?2:6));break
  case 2:s+=each(11,j=>spin(j*9+k*5,box(40+j*8,40+j*8,220-j*16,220-j*16,[a,c,b][j%3])))+dot(150,150,r,b)+dot(150,150,r/2,a);break
  case 3:s+=each(14,j=>spin(360*j/14,box(146-j,53-j*2,5+j,61+k*10,j%2?b:c)))+dot(150,150,71,a)+each(12,j=>spin(30*j,box(144,89,12,12+r/3,d)))+dot(150,150,18,c);break
  case 4:s+=each(12,j=>each(12,l=>dot(29+22*j,49+18*l,1+8*Math.abs(Math.sin(j*.6+k)*Math.cos(l*.32)),(j+l+k)%4?b:c)));break
  case 5:s+=dot(71+k*33,122,85,c)+each(5,j=>pathD('M0 '+(188+j*17)+'Q'+(100+k*22)+' '+(48+j*40)+' 300 '+(140+j*11)+'V300H0Z',[b,a,d,c,a][j]));break
  case 6:s+=each(18,j=>pathD('M'+j*19+' 267L'+(150+k*10)+' '+(46+k*7)+'L'+(j*19+9)+' 267Z',j%2?b:c))+dot(150,110,49,d)+dot(163+k*5,96,40,a);break
  case 7:s+=each(5,j=>pathD('M-4 '+(220+j*11)+'Q62 '+(60+j*11)+' 151 '+(138+j*12)+'T302 '+(44+j*16),'none',[b,d,c,b,d][j],12))+dot(62+k*33,96,29,c);break
  case 8:s+=dot(150,150,110,c)+each(7,j=>pathD('M0 '+(162+j*17)+'L'+(48+12*j)+' '+(91+j*19)+'L210 '+(175+j*6)+'L300 '+(99+k*10+j*15)+'V300H0Z',j%2?b:a));break
  case 9:s+=each(7,j=>box(40+j*33,144-Math.sin(k+j*.72)*64,23,166,j%2?b:c))+dot(150,145,56,d)+pathD('M118 164L150 107L182 164Z',a);break
  }
  // Five different sleeve formats within each label series.
  const panel=(x,y,w,h,rot=0)=>'<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice" overflow="hidden">'+spin(rot,s)+'</svg>'
  if(k===1)s=box(0,0,300,300,b)+each(4,j=>panel(12+(j%2)*140,42+Math.floor(j/2)*110,136,106,j*90))
  if(k===2)s=box(0,0,300,300,d)+panel(0,0,300,300,45)+spin(-22,box(0,132,300,36,a)+txt(name.toUpperCase(),158,22,b,222))
  if(k===3)s=box(0,0,300,300,a)+each(3,j=>panel(4+j*99,41,94,218,90*j+30*m))
  if(k===4)s=box(0,0,300,300,a)+dot(150,150,109,d)+'<clipPath id="label"><circle cx="150" cy="150" r="99"/></clipPath><g clip-path="url(#label)">'+panel(0,0,300,300,90+m*18)+'</g>'+dot(150,150,29,a)+dot(150,150,8,b)
  const cap=artist.toUpperCase()
  s+=box(0,0,300,41,a)+box(0,261,300,39,a)+txt(cap,33,30,b,268,k%2?'Georgia':'Arial')+txt(name,287,20,b,195,k%2?'Courier':'Georgia')
  sleeve(artist,name,theme,s)
 })
}
set('Electronic','Delay Park|Soft Packet|Twelve Volt|Bass Fabric|Side B Society|Data Fern|Field Moth|Laser Laces|Signal Aunt|Copper Sleep|Track Lamp|Downsample Kids|Club Azimuth|Relay Eyes|Byte Birds|Voltage Hill|Wave Arcade|Ghost Bus|Flora Disk|Metro Loom|Yellow Cable|Arc Twins|Tunnel Maps|Type Pool|North Shift','Spare Frequencies|Lint Trap|Glass Current|Sun Fader|Inner Ring|Local Memory|Violet Hour|Hover Mode|Repeat After Me|Darkroom|Left Turn|Low Battery|Arcade Rain|Full Beam|Second Light|Measure Zero|Manual Override|Underground|Stem Cells|Rush Hour|Line Test|Drum Machine|Exit Signs|Gridlock|Window Seat',0)
set('Dream pop','Pale Sails|New Orchard|Atlas Picnic|Holly Bow|Juniper Steps|Muted Cinema|Garden Motel|Water Glass|Daylight Dept|Anna Tides|Paper Meadow|Sad Satellites|Ocean Bell|Moon Tomato|Hi June|Glass Sweater|Harbor Kites|Little Tunnels|The Meltaways|Quiet Tourist|Telegraph Club|Kindred Buildings|Rain Lobby|Satin Bike|Cedar County','Every Shore|Bloom Delay|Borrowed Sun|Warm Windows|Fruit Season|Still Life|Early Checkout|Sundial|Trip Home|Ten Summers|Between Waves|Pink River|Deep End|Slow Parade|Lost Week|High Country|Northwind|Fogbank|Sweet Teeth|Cloud Atlas|Long Distance|Roofline|Hello Again|Moving Day|Sunday Morning',5)
{
const k='#201b26',w='#fff1ce',r='#dd392d',a='#f67a26',y='#f8c52c',b='#1857a1',c='#63cee5',g='#139680',v='#613c97',p='#ef85a3',d='#142d48',m='#732d3c',h='#b7d636',u='#984527',j='#3d2954'
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join(''),tf=(x,s)=>'<g transform="'+x+'">'+s+'</g>',rot=(deg,s,x=150,y=150)=>tf('rotate('+deg+' '+x+' '+y+')',s),rect=(x,y,l,h,f)=>'<rect x="'+x+'" y="'+y+'" width="'+l+'" height="'+h+'" fill="'+f+'"/>',base=f=>rect(0,0,300,300,f),path=(f,x,s='none',sw=4)=>'<path fill="'+f+'" d="'+x+'" stroke="'+s+'" stroke-width="'+sw+'" stroke-linejoin="round" stroke-linecap="round"/>',line=(s,x,sw=4)=>path('none',x,s,sw),dot=(x,y,z,f,ry=z,s='none',sw=4)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+z+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'"/>'
const ser='Georgia,serif',sans='Arial Black,Arial,sans-serif',mono='Courier New,monospace'
const text=(str,y,size,width,f,x=150,font=sans,stroke='none',sw=3)=>'<text x="'+x+'" y="'+y+'" font-family="'+font+'" font-weight="900" fill="'+f+'" stroke="'+stroke+'" stroke-width="'+sw+'" paint-order="stroke" text-anchor="middle" lengthAdjust="spacingAndGlyphs" textLength="'+width+'" font-size="'+size+'">'+str+'</text>'
const star=(x,y,f,s=1)=>tf('translate('+x+' '+y+') scale('+s+')',path(f,'M0 -29Q1 -2 19 0Q2 2 0 26Q-3 2 -21 0Q-1 -3 0 -29Z'))
const beats=(x,y,f,v,n=11)=>seq(n,i=>rot(i*360/n,path(f,'M'+x+' '+(y-10)+'l-8 -'+v+'h16Z'),x,y))
const jazz=(name,title,art)=>sleeve(name,title,'Jazz',art),soul=(name,title,art)=>sleeve(name,title,'Soul',art),funk=(name,title,art)=>sleeve(name,title,'Funk',art)
jazz('Mara Bellhorn Trio','Third Rail',base(w)+rect(95,0,205,300,b)+seq(8,i=>tf('translate('+(-23+i*41)+' '+(134-i*9)+') skewY(-13)',rect(0,0,38,123,w)+rect(0,0,38,122,'none')+line(k,'M0 0V123H38V0Z',3)+(![2,6].includes(i)?rect(-8,0,19,77,k):'')))+rot(-13,text('THIRD RAIL',125,53,264,r,150,sans,w,4))+text('MARA BELLHORN TRIO',283,18,183,w,197,mono)+dot(52,47,25,k)+dot(52,47,12,r)+dot(52,47,3,w))
jazz('Nico Tin and the Six','Blue Steam',base(d)+dot(152,149,111,b)+path(w,'M60 148H217Q215 229 139 226Q66 224 60 148Z')+line(w,'M211 158C272 136 257 203 208 199',13)+dot(138,149,79,w,17)+dot(138,149,67,k,11)+line(c,'M107 146C17 91 213 79 100 6M138 146C48 100 251 62 146 -8M165 143C117 115 237 78 199 28',7)+line(w,'M52 222Q126 247 234 221',5)+text('Blue Steam',277,49,250,c,150,ser)+tf('translate(24 147) rotate(-90)',text('NICO TIN AND THE SIX',0,13,217,w,0,mono)))
jazz('The Clove Street Four','Short Fuse',base(y)+path(k,'M0 0H114L78 300H0Z')+seq(4,i=>tf('translate('+(22+i*47)+' '+(215-i*25)+') rotate(-11)',dot(0,0,21,i%2?r:w,14,k)+line(k,'M19 0L19 -84',8)+line(r,'M19 -84L41 -74',6)))+beats(235,62,r,50,14)+dot(235,62,17,k)+text('SHORT FUSE',272,49,275,w,148,sans,k,6)+text('THE CLOVE STREET FOUR',292,12,190,k,187,mono))
jazz('Juniper Brass Unit','Window Seat',base(c)+dot(221,84,60,w)+seq(11,i=>{const x=i*28,y=74+i*37%100;return rect(x,y,28,231,i%2?g:d)+seq(5,j=>rect(x+6,y+12+16*j,9,8,i%3?w:c))})+rect(0,0,300,27,d)+rect(0,196,300,104,d)+line(k,'M12 20V196M125 20V196M283 20V196M5 96H292',11)+path(r,'M45 196L66 149L60 128H92L86 150L108 196Z')+line(y,'M73 138L72 87M73 124L48 99M76 122L96 76',4)+dot(72,85,10,r)+dot(46,98,11,r)+dot(96,72,9,r)+text('JUNIPER BRASS UNIT',19,13,214,w,150,mono)+text('Window Seat',268,46,265,w,150,ser))
jazz('Sammy Reedless','Side B',base(r)+rot(-19,rect(-30,88,380,133,k)+seq(5,i=>rect(-30,111+i*20,380,3,w))+dot(137,160,38,y,26,k)+line(y,'M172 155V39Q183 64 210 68',12))+text('SAMMY REEDLESS',32,20,218,k,123,mono)+text('SIDE',279,58,143,w,84)+text('B',284,136,107,y,230,sans,k,6))
jazz('Velma Bluefin','Low Tide',base('#eadfbc')+path(b,'M0 77Q70 150 154 90T310 93V300H0Z')+seq(5,i=>tf('translate(0 '+i*30+')',line(c,'M-5 127Q68 184 151 125T306 125',5)))+rot(-16,path(k,'M35 159Q111 70 214 146L261 109L251 155L269 184L213 166Q135 227 35 159Z')+dot(84,144,11,w)+dot(82,144,5,k)+line(w,'M110 120Q132 142 111 186M132 131L180 146L131 165',5))+dot(51,111,8,r)+dot(71,87,5,r)+text('LOW TIDE',59,56,257,b)+text('VELMA BLUEFIN',286,19,198,w,150,mono,b,5))
jazz('The Late Cabs','Red Eye',base(k)+seq(3,i=>dot(150,156,132-i*17,[d,r,k][i],106-i*13))+path(w,'M25 156Q155 19 275 156Q143 291 25 156Z')+dot(148,155,65,r)+dot(148,155,43,k)+star(136,144,w)+line(w,'M42 126L21 105M77 96L63 72M217 95L230 76M257 123L276 105',4)+text('T H E   L A T E   C A B S',26,16,217,w,150,mono)+text('RED EYE',285,45,225,r))
jazz('Duke Fennel Quintet','Horn Plenty',base('#d6e2b8')+rect(15,14,270,272,d)+rot(35,path(y,'M78 47L101 47L104 177C108 234 181 241 177 159L203 160C212 282 74 279 79 179Z',k)+path(y,'M190 157Q183 108 131 102L234 90Q210 115 207 158Z',k)+dot(182,95,57,w,11,k)+dot(182,95,42,k,6)+line(w,'M88 63L91 180Q92 215 116 229',4)+seq(4,i=>dot(102,107+i*20,7,r,7,k,3)))+text('HORN',67,50,132,y,87,sans,k,4)+text('PLENTY',258,45,173,y,188,sans,k,4)+text('DUKE FENNEL QUINTET',279,13,221,w,150,mono))
jazz('Lois and the Loops','Half Past',base(w)+seq(4,i=>dot(111,167,131-i*23,[g,y,r,w][i]))+seq(12,i=>rot(i*30,line(k,'M110 51V62',5),110,167))+line(k,'M110 166L110 260M111 167L166 123',9)+dot(110,167,13,k)+text('LOIS AND THE LOOPS',24,16,207,k,120,mono)+tf('translate(280 154) rotate(-90)',text('HALF PAST',0,47,263,k,0)))
soul('June Marigold','Sun Honey',base(m)+dot(150,148,123,a)+beats(150,140,y,102,29)+dot(150,140,60,w)+path(m,'M150 82Q139 120 121 142C91 207 218 211 178 141Z')+line(w,'M126 157Q123 171 137 175',5)+star(224,84,w,.73)+text('JUNE MARIGOLD',27,17,208,w,150,mono)+text('Sun Honey',275,62,267,w,150,ser,m,6))
soul('The Orchard Ends','Sweet Pair',base('#f9bb9f')+path(g,'M148 164Q88 90 154 29Q139 98 159 147Q163 47 239 54Q216 113 159 116L171 179Z')+path(k,'M105 174Q130 99 154 87L207 160L189 165L154 99L115 178Z')+dot(94,175,52,r,51,m)+dot(206,175,52,r,51,m)+line(w,'M60 170Q64 150 82 145M173 171Q176 151 194 145',7)+text('The Orchard Ends',28,24,230,m,150,ser)+text('SWEET PAIR',277,47,260,m))
soul('Ruby Pin and the Needles','Seam to Seam',base('#f9d65a')+rot(-10,path(m,'M151 234Q-30 102 65 63Q116 42 151 95Q199 39 246 76Q312 133 151 234Z')+seq(10,i=>line(w,'M'+(135+i*2)+' '+(90+13*i)+'l23 -5',3))+line(w,'M46 121Q81 186 136 211M248 104Q250 135 228 151',3))+text('RUBY PIN AND THE NEEDLES',29,16,270,m,150,mono)+text('Seam to Seam',279,43,267,m,150,ser))
soul('Velvet Turnstiles','Last Train',base(j)+dot(150,150,120,p)+dot(150,159,91,a)+path(k,'M54 207L68 98Q74 54 150 54Q220 52 232 97L247 207Z')+path(c,'M87 103H214L223 157H79Z')+line(k,'M150 100V160',9)+dot(102,183,14,y)+dot(196,183,14,y)+dot(150,78,15,r)+text('7',86,21,13,w)+path(y,'M88 205H107L58 300H0ZM195 205H211L300 300H243Z')+text('VELVET TURNSTILES',29,16,209,w,150,mono)+text('Last Train',269,50,246,w,150,ser,k,7))
soul('Nellie Nightjar','Songbird',base(c)+path(w,'M0 217Q107 182 300 206V300H0Z')+path(g,'M72 215Q67 134 124 106Q164 88 208 106L225 134Q235 221 154 232Z')+path(d,'M35 216L85 167Q96 77 157 64Q214 55 220 116Q168 88 148 149Q148 198 35 216Z')+path(y,'M215 91L264 87L219 114Z')+dot(188,84,8,w)+dot(190,85,4,k)+line(c,'M121 123Q120 158 83 182M100 140L95 156',5)+line(d,'M240 65L241 29L271 24L267 58',4)+dot(233,65,9,d,6)+dot(260,58,9,d,6)+text('NELLIE NIGHTJAR',26,16,185,d,109,mono)+text('Songbird',279,58,229,d,150,ser))
soul('Lola Letterbox','Signed Twice',base(r)+seq(14,i=>rot(9,rect(-40+30*i,63,14,156,i%2?d:w)))+rot(-12,rect(29,79,242,141,w)+line(m,'M30 80L151 162L269 80M35 216L115 141M262 216L184 141',4)+dot(150,155,29,r)+text('LL',164,27,40,w,150,ser))+text('LOLA LETTERBOX',32,22,223,w,150,mono)+text('Signed Twice',281,45,253,w,150,ser))
soul('Miss Clementine Row','Peel Slowly',base('#173b31')+dot(154,143,95,y)+dot(154,143,84,w)+seq(9,i=>rot(i*40,path(a,'M154 136L130 74Q154 60 178 74Z'),154,143))+path(g,'M146 72Q89 78 45 33Q109 23 146 72ZM158 68Q187 4 262 36Q217 79 158 68Z')+line(w,'M154 59Q170 25 170 16',4)+text('Peel Slowly',262,47,259,w,150,ser,'#173b31',6)+text('MISS CLEMENTINE ROW',288,15,213,y,150,mono))
soul('The Sugar Bows','Golden Hour',base(m)+dot(141,162,142,y)+seq(8,i=>rect(0,146+i*16,300,i+2,m))+path(m,'M0 208Q21 164 48 193Q73 141 116 200Q168 191 172 207Q222 153 257 193Q267 176 300 197V300H0Z')+line(m,'M97 149Q112 139 125 151Q134 139 151 146M175 173Q191 163 198 176Q210 166 226 171',4)+text('Golden',89,48,163,m,141,ser)+text('Hour',131,45,140,m,141,ser)+text('THE SUGAR BOWS',274,23,245,w,150,mono))
funk('The Squeak Machine','Rubber Sole',base(v)+seq(15,i=>rot(i*24,path(p,'M150 150L100 -111L185 -111Z')))+rot(-20,path(y,'M33 80L122 80L151 146L242 166Q268 171 273 206L24 203Z',k,7)+path(w,'M27 196L272 203L275 223L22 218Z',k,7)+line(k,'M90 103L131 98M100 121L139 114M113 140L149 132M129 153L160 145M215 160L208 197',6)+dot(68,145,20,r,20,k)+star(68,145,w,.56))+text('THE SQUEAK MACHINE',27,19,236,w,150,mono,k,5)+text('RUBBER SOLE',281,45,274,h,150,sans,k,7))
funk('Perry Pickle Band','In a Jam',base(h)+rect(0,220,300,80,g)+rot(9,path(w,'M91 58L82 87L60 113V224Q60 247 87 247H211Q238 247 238 224V113L215 87L207 58Z',k,7)+path(p,'M71 127Q131 110 164 125Q194 139 228 123V226Q228 237 204 237H91Q70 237 71 221Z')+rect(79,49,143,39,k)+seq(12,i=>rect(84+11*i,57,5,22,a))+text('IN A',169,38,92,k)+text('JAM',217,60,147,k))+text('PERRY PICKLE BAND',28,18,242,k,150,mono)+star(36,146,w)+star(255,64,w,.8))
funk('Drumstick Disco','Flip Side',base(k)+seq(11,i=>dot(183,149,141-i*12,i%2?k:[r,r,a,a,y,y,h,h,g,g,c][i]))+rect(0,0,79,300,k)+dot(183,149,43,p,43,k)+dot(183,149,9,k)+tf('translate(64 151) rotate(-90)',text('FLIP SIDE',0,63,268,w,0))+text('DRUMSTICK DISCO',281,17,192,w,190,mono,k,4))
funk('The Turnip Tops','Root Down',base('#f3c94a')+path(g,'M131 115Q49 85 70 36Q130 51 145 107Q117 51 162 13Q179 48 158 101Q194 40 244 57Q244 94 166 118Z',k,4)+path(w,'M147 98Q228 83 232 150Q232 186 183 198L154 234L112 203Q49 180 68 131Q83 90 147 98Z',k,6)+path(v,'M72 149Q65 93 144 106Q219 91 227 146Q198 130 177 145Q136 159 108 146Q88 139 72 149Z')+line(k,'M98 163L119 168M124 190H156M180 170L210 161',4)+text('ROOT DOWN',272,48,259,k)+text('THE TURNIP TOPS',292,14,178,k,150,mono))
funk('Bodega Bump Unit','Hot Change',base(r)+rot(12,rect(35,44,230,203,k)+dot(148,145,91,a,91,w,4)+dot(148,145,77,y,77,k)+text('25¢',174,88,135,k,150,ser)+line(k,'M100 188Q151 215 198 188',4))+star(65,116,w,1.4)+star(236,215,w,.85)+text('BODEGA BUMP UNIT',32,21,245,w,150,mono,k,4)+text('HOT CHANGE',276,44,261,y,150,sans,k,6))
funk('Sixth Ave Shuffle','Crosswalk',base(g)+path(k,'M96 0H219L278 300H24Z')+seq(8,i=>path(w,'M'+(104-8*i)+' '+(30+28*i)+'h'+(104+14*i)+'l5 16h-'+(114+14*i)+'Z'))+rot(19,dot(102,125,28,r,50,k)+dot(110,195,22,r,25,k)+dot(192,76,28,y,50,k)+dot(197,148,22,y,25,k))+text('CROSSWALK',263,46,274,y,150,sans,k,7)+text('SIXTH AVE SHUFFLE',288,14,187,w,150,mono))
funk('The Pepper Clicks','Red Alert',base('#222243')+beats(150,145,y,113,17)+rot(24,path(r,'M95 80Q167 27 203 109Q247 215 65 243Q146 178 108 139Q76 104 95 80Z',k,6)+path(g,'M76 99Q101 60 133 60Q149 42 122 17L144 8Q167 34 151 62Q190 62 198 87L152 81L140 108L116 81Z',k)+line(w,'M186 115Q205 160 157 198',7))+text('THE PEPPER CLICKS',20,15,196,w,150,mono,k,4)+text('RED ALERT',281,55,259,r,150,sans,w,4))
funk('Funky Fax Club','Call Back',base('#fc9dbf')+rect(0,36,300,186,m)+rot(-9,path(a,'M88 96L213 96L251 182V209H48V181Z',k,6)+dot(150,153,49,w,49,k)+seq(10,i=>rot(i*36,dot(150,119,9,m),150,153))+dot(150,153,17,k)+path(y,'M40 77Q152 1 260 76L266 118H198L191 90Q150 78 108 90L100 118H33Z',k,7))+line(w,'M13 59L36 68M22 42L42 57M261 44L269 32M271 59L288 55',4)+text('FUNKY FAX CLUB',26,20,217,m,150,mono)+text('CALL BACK',282,62,263,m))
}
{
const k='#191728',w='#ffeed2',r='#fc4231',y='#ffe024',g='#37c697',b='#244ed1',p='#ff84bb',a='#73deed',v='#9957dc',n=(count,f)=>Array.from({length:count},(_,i)=>f(i)).join(''),
line=(d,c='none',s=k,z=5)=>'<path d="'+d+'" stroke-linecap="round" stroke-linejoin="round" stroke="'+s+'" stroke-width="'+z+'" fill="'+c+'"/>',
rect=(x,j,W,H,c,s='none',z=4)=>'<rect x="'+x+'" y="'+j+'" width="'+W+'" height="'+H+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+z+'"/>',
o=(x,j,R,c,h=R,s='none',z=4)=>'<ellipse cx="'+x+'" cy="'+j+'" rx="'+R+'" ry="'+h+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+z+'"/>',
spin=(ang,z,x=150,h=150)=>'<g transform="rotate('+ang+' '+x+' '+h+')">'+z+'</g>',
txt=(t,j,W,h,c,font='Arial',s='none')=>'<text x="150" y="'+j+'" fill="'+c+'" font-family="'+font+'" text-anchor="middle" textLength="'+W+'" font-size="'+h+'" stroke="'+s+'" stroke-width="5" paint-order="stroke" font-weight="900" lengthAdjust="spacingAndGlyphs">'+t.toUpperCase()+'</text>',
star=(x,j,R,c)=>'<g transform="translate('+x+' '+j+') scale('+R/10+')">'+line('M0 -15Q1 -1 10 0Q1 1 0 15Q-1 1 -10 0Q-1 -1 0 -15',c,'none')+'</g>',
burst=c=>n(16,i=>spin(i*22.5,line('M150 150L127 -100H173Z',c,'none'))),
check=(c,C)=>n(100,i=>rect(i%10*30,Math.floor(i/10)*30,30,30,(i+Math.floor(i/10))%2?c:C)),
add=(band,album,genre,base,col,art,style=0)=>{
const u=base===k?w:k;
const letters=[
 txt(band,44,266,41,col,'Georgia')+txt(album,281,202,20,col,'Georgia'),
 spin(-6,rect(-8,19,318,40,k)+txt(band,52,267,38,col))+spin(4,rect(-6,248,316,32,w)+txt(album,274,232,27,k)),
 txt(band,34,228,24,col,'Courier New')+txt(album,278,274,39,col),
 rect(12,13,276,50,col)+txt(band,54,255,44,base)+rect(12,242,276,44,col)+txt(album,276,230,34,base,'Georgia'),
 spin(4,txt(band,47,259,47,col,'Arial',u))+spin(-5,txt(album,276,248,36,col,'Arial',u))
 ][style];
 sleeve(band,album,genre,rect(0,0,300,300,base)+art+letters)
};
add('Stoop Atlas','A Soft Landing','Indie Rock',w,b,o(150,154,96,p)+line('M48 230H248V86H211V116H169V146H129V176H88V203H48Z',b,k)+line('M64 171L216 66M87 157V201M167 100V140','none',k,5)+o(102,107,23,y,23,k));
add('Sink Teeth','No Loose Change','Punk',r,w,burst(k)+spin(14,o(150,151,105,w,79,k)+line('M52 145Q91 98 150 132Q211 104 250 145Q141 277 52 145Z',k)+n(7,i=>line('M'+(72+22*i)+' 142l10 28 13 -28Z',w,w,2))+line('M133 192Q176 152 217 192L176 239Z',p)),1);
add('Parcel Parade','Open Late','Indie Pop',b,w,n(6,i=>spin(i*60,o(150,91,32,y,49,k)))+o(150,150,51,r,51,k)+line('M119 139h61v35h-61Z',w)+line('M119 139l31 20 30 -20'),2);
add('Pocket Weather','Static Spring','Indie Pop',p,k,burst(r)+line('M64 164C26 141 64 96 96 115C113 50 196 65 202 115C270 88 273 175 220 164Z',a)+line('M142 135l-44 58h43l-17 47 86 -80h-49l14 -25Z',y),3);
add('Kettle Riot','Boil Over','Punk',y,w,spin(-13,line('M83 125L25 94 44 143 97 183Z',r)+o(209,151,54,k)+o(209,151,34,y)+line('M95 102H188Q275 222 154 230Q30 222 95 102Z',r)+rect(88,93,110,17,w,k)+o(146,83,14,k)+line('M92 136l28 22M181 136l-26 22M121 195q16 -39 36 0Z',w)+line('M45 88l-28 -23M54 80V60')),4);
add('Slant Union','Crate Expectations','Indie Rock',k,y,n(6,i=>spin(30*i,rect(94,92,112,112,[r,b,g][i%3],w)))+spin(-12,rect(91,95,116,112,y,k)+line('M91 95l116 112M207 95L91 207')+rect(118,128,66,47,w,k)+txt('FRAGILE',158,55,15,k)));
add('The Unplugs','Pull Hard','Punk',g,p,check(g,k)+spin(-21,line('M-18 165Q95 121 94 226T184 330','none',w,15)+rect(68,107,115,99,r,k)+rect(160,116,85,24,w,k)+rect(160,172,85,24,w,k)+rect(157,101,28,111,y,k)+line('M112 116l-26 40 31 1 -16 42 46 -56h-28Z',y)),1);
add('Wax Junction','Sideways Sun','Indie Pop',a,k,n(13,i=>o(151,145,98-i*7,[k,v,b,p][i%4]))+o(151,145,42,y)+o(151,145,9,k)+spin(27,line('M47 150Q150 285 255 150','none',w,9)+o(206,191,16,r,16,k)),2);
add('April Spokes','Slow Roads','Indie Rock',w,k,rect(12,65,276,174,g)+o(163,125,52,y)+line('M12 182Q115 111 288 201V240H12Z',b,'none')+line('M72 237Q89 196 193 190T148 148Q260 190 196 198T133 237Z',w,'none')+n(3,i=>line('M'+(41+i*30)+' '+(98+i*14)+'q9 -12 18 0q9 -12 18 0','none',k,3)),3);
add('Crosswalk Club','Skip The Beat','Punk',r,y,n(6,i=>line('M'+(-48+i*59)+' 238l94 -169h30L'+(-18+i*59)+' 238Z',w,'none'))+spin(-9,line('M85 85h128l-15 77q60 0 58 47H81Z',k)+line('M88 198H250M139 111h64M137 127h64M135 143h62','none',y,8)),4);
add('Paper Echoes','Tin Roof Quiet','Indie Rock',b,w,o(150,152,93,a)+spin(13,line('M28 102L268 127 99 218 89 146Z',w)+line('M90 146L268 127 110 169 99 218Z',p))+star(64,208,17,y)+star(227,79,12,w));
add('Feral Staple','Office Hours','Punk',p,y,n(16,i=>spin(i*19,rect(106,54,88,186,w,k,2)))+spin(-16,line('M69 193L225 89 236 112 120 195H235V222H69Z',r)+o(96,202,9,w,9,k)+line('M183 129l35 -22','none',w,6)),1);
add('Velvet Celsius','Sugar Crash','Indie Pop',y,k,n(4,i=>o(150,149,101-i*12,[p,b,w,k][i]))+spin(24,rect(137,139,26,97,w,k)+line('M91 140V107C91 27 211 27 211 107V154Q210 173 189 168V196Q174 225 158 198V166H109Q91 163 91 140Z',r)+line('M111 124v-21q0 -26 21 -26','none',w,8)),2);
add('Ladder Lane','Window Seats','Indie Rock',r,w,rect(12,66,276,173,k)+n(12,i=>rect(34+i%4*61,79+Math.floor(i/4)*56,43,41,[y,a,p,k][i%5%4]))+spin(14,line('M136 62v178M176 62v178','none',w,6)+n(7,i=>line('M136 '+(75+i*25)+'h40','none',w,5))),3);
add('Rotten Racket','Love All','Punk',g,p,o(150,161,121,y)+spin(-39,rect(138,155,24,116,r,k)+o(150,117,61,k,75)+o(150,117,52,g,65)+n(6,i=>line('M113 '+(83+i*14)+'h74M'+(115+i*14)+' 76v82','none',w,3)))+o(91,176,30,p,30,k)+line('M86 146q-23 24 10 59','none',w,5),4);
add('Mint Motel','Do Not Disturb','Indie Pop',k,g,spin(12,rect(52,104,196,108,p,w)+n(5,i=>rect(68+i*35,131,25,58,k))+rect(48,98,204,16,g,k)+line('M103 99V68H193V99',w)+txt('Z Z Z',91,68,21,b))+star(54,203,17,y)+star(254,88,12,y));
add('Day Old News','Fold Here','Punk',b,w,burst(a)+spin(16,rect(67,64,169,164,w,k)+txt('EXTRA!',110,139,44,k)+rect(81,121,64,80,k)+line('M83 178l22 -32 17 12 19 -30','none',y,6)+n(7,i=>rect(155,124+i*12,65,6,k))),1);
add('Static Limes','Slice Of Summer','Indie Pop',r,w,o(150,145,97,g,97,k)+o(150,145,84,w)+n(8,i=>spin(i*45,line('M150 134L124 74Q150 62 176 74Z',y,'none'),150,145))+star(81,80,16,w)+star(221,211,20,w),2);
add('Platform Nine B','Last Local','Indie Rock',k,y,n(5,i=>rect(8,72+i*33,284,26,[r,v,b,a,p][i]))+o(150,151,81,k)+rect(98,91,104,117,w,k)+rect(107,108,86,51,b,k)+line('M150 108v51M115 206l-22 31M184 206l22 31')+o(119,183,10,r)+o(181,183,10,r),3);
add('Safety Orange','Under Repair','Punk',v,y,check(v,b)+spin(-14,rect(40,208,220,27,w,k)+line('M65 206L126 68H169L228 206Z',r)+line('M114 100H181L196 134H99Z',w)+line('M92 160H206L222 192H72Z',w)),4);
add('Sunday Plume','High Fidelity Fog','Indie Rock',p,k,o(150,143,94,r)+n(5,i=>line('M0 '+(153+18*i)+'Q55 '+(103+30*i)+' 150 '+(146+18*i)+'T308 '+(121+19*i)+'V248H0Z',[b,g,a,v,w][i],'none'))+n(3,i=>line('M'+(101+39*i)+' '+(90+i*17)+'q10 -12 20 0q10 -12 20 0','none',k,3)));
add('Knuckle Duster','Empty Pockets','Punk',r,y,spin(9,line('M52 84L243 80 214 192 153 236 75 201Z',b)+line('M67 109l19 81 66 32 49 -38 24 -75Z','none',w,3)+line('M90 136l54 34 65 -41','none',y,5)+o(152,108,14,w,14,k))+star(45,152,23,w)+star(250,199,17,w),1);
add('Lunar Laundromat','Rinse Repeat','Indie Pop',b,w,rect(70,50,160,184,a,k)+o(150,154,65,w,65,k)+o(150,154,52,k)+line('M99 151q21 -29 51 0t51 0q-13 94 -102 0Z',p,'none')+n(4,i=>o(93+i*25,72,8,[r,y,g,v][i],8,k,2))+n(6,i=>o(164+i*22,169-i*22,5+i*2,'none',5+i*2,w,3)),2);
add('Cable Bloom','Garden State Of Mind','Indie Rock',a,k,n(3,i=>line('M'+(80+i*70)+' 123Q85 209 265 234','none',k,7))+n(3,i=>n(7,j=>spin(j*360/7,o(78+i*72,93+i*18,14,[r,p,y][i],25,k,2),78+i*72,123+i*18))+o(78+i*72,123+i*18,20,k)),3);
add('Gutter Glitter','Spare Parts','Punk',p,y,burst(v)+spin(-21,line('M130 76Q142 48 163 70Q177 80 163 117C182 178 210 191 176 221H124C91 181 130 149 132 118Z',w)+line('M132 103h31M131 117h30','none',r,8))+o(197,185,56,b,56,k)+o(180,163,7,k)+o(202,158,7,k)+o(197,180,7,k)+star(57,139,23,w),4);
}
if(records.length!==100)throw Error('Expected 100 sleeves')
// Retained for saved walls only. No catalog entries.
