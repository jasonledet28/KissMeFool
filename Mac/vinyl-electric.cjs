// The electric crate. Each scene is composed directly on its 300-unit sleeve.
module.exports=rows=>{
 const K='#111128',C='#fff0cc',Y='#ffd500',P='#ff69a8',F='#f21c67',W='#fffaf0',B='#1624c4',A='#52e4fc',L='#c6ff14',O='#ff4818',T='#0b414b',G='#00b987',V='#9e73ff',M='#512390'
 const each=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const rect=(x,y,w,h,c,q=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}"/>`
 const bg=c=>rect(0,0,300,300,c)
 const oval=(x,y,a,b,c,s='none',w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
 const dot=(x,y,a,c,s,w)=>oval(x,y,a,a,c,s,w)
 const p=(d,f,s='none',w=3)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
 const pen=(d,s=K,w=3)=>p(d,'none',s,w)
 const g=(t,s)=>'<g transform="'+t+'">'+s+'</g>'
 const spin=(a,x,y,s)=>g('rotate('+a+' '+x+' '+y+')',s)
 const at=(x,y,s,z=1)=>g('translate('+x+' '+y+') scale('+z+')',s)
 const star=(x,y,c,z=1)=>at(x,y,p('M0 -20Q1 -1 16 0Q1 1 0 20Q-1 1 -16 0Q-1 -1 0 -20',c),z)
 const stars=(n,c)=>each(n,i=>star((i*79+26)%300,(i*i*37+21)%204+51,c,(i%5+1)/11))
 const txt=(v,x,y,h,w,c,f='Helvetica Neue',extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${h}" font-family="${f}" font-weight="900" textLength="${w}" lengthAdjust="spacingAndGlyphs" fill="${c}" ${extra}>${v}</text>`
 const seal=(x,y,r,c,b)=>dot(x,y,r,c,K,4)+dot(x,y,r*.65,b)+dot(x,y,r*.23,c)
 const sky=(...cols)=>cols.map((c,i)=>rect(0,i*300/cols.length,300,301/cols.length,c)).join('')
 const skyline=(y,c)=>each(16,i=>{const h=10+(i*39)%68;return rect(i*20-3,y-h,21,h+1,c)+each(i%3,j=>rect(i*20+1+j*5,y-h+6,3,6,Y))})
 const scene=[
 // Pirate transmissions from the listening post.
 (a,t)=>bg(K)+stars(35,C)+dot(180,156,105,F)+skyline(262,M)+skyline(292,K)+
 spin(-26,145,171,pen('M41 160L145 84L253 160M145 83V191',C,3)+dot(145,84,11,Y)+p('M36 153Q140 320 260 153Z',K,C,5)+each(4,i=>pen('M'+(57+i*17)+' 165q32 45 80 53',V,3)))+
 p('M142 215L87 300H205L157 215Z',K)+pen('M133 245L170 272H116L159 244Z',C,4)+each(3,i=>pen('M'+(69-i*15)+' 85q-12 14 -7 30',A,5))+
 a(149,47,53,267,C)+rect(57,270,237,22,K)+t(176,286,17,216,A,'Courier'),
 // A soft contraband parcel in the washer.
 (a,t)=>bg('#d6dfef')+rect(10,10,280,280,W,12)+rect(17,17,266,43,K,7)+a(109,47,28,162,L,'Courier')+each(3,i=>dot(213+26*i,38,9,[F,A,Y][i]))+
 dot(150,171,109,'#acaeba')+dot(150,171,98,K)+dot(150,171,84,B)+each(16,i=>spin(22.5*i,150,171,dot(150,112,9+i%5*3,i%2?C:P)))+
 each(17,i=>spin(21*i,150,171,oval(150,132,19,28,P)))+dot(150,171,50,P)+each(2,i=>oval(132+i*34,153,16,23,W,K,3)+dot(136+i*34,159,9,K))+pen('M130 190q21 24 41 -4',K,6)+
 spin(8,204,244,rect(117,219,173,48,Y)+t(203,255,40,153,K)),
 // Current sealed in a laboratory bottle.
 (a,t)=>bg('#02283f')+each(15,i=>pen('M0 '+(16+i*20)+'h300','#125369',1))+dot(150,146,119,B)+
 spin(19,150,149,p('M118 52H182V98L218 129V248H82V129L118 98Z',T,A,5)+rect(111,45,78,23,A,4)+each(6,i=>rect(117+12*i,49,5,14,B))+
 p('M89 151Q117 116 159 151T211 151V241H89Z',G)+pen('M104 126V227M196 145V193',C,5)+p('M175 77L115 166H148L123 230L191 142H160Z',Y,K,4))+
 star(64,107,W)+star(238,216,A)+a(73,24,18,120,W,'Courier')+t(150,288,38,265,A),
 // Sunset trapped in mixer sliders.
 (a,t)=>sky('#ff827c','#ec406c',M)+dot(150,150,119,Y)+each(7,i=>rect(0,169+i*13,300,2+i*1.6,M))+
 p('M0 193L53 156L99 188L191 219L268 177L300 205V300H0Z',K)+each(5,i=>{const x=23+i*56,y=[159,108,177,85,133][i];return rect(x,66,19,167,K,7)+rect(x+7,73,4,146,P)+rect(x-13,y,45,37,K,4)+rect(x-10,y+4,39,23,C)+rect(x-10,y+14,39,4,O)})+
 a(150,34,25,142,K)+t(150,286,54,272,Y),
 // Saturn on the turntable.
 (a,t)=>bg('#210f33')+stars(42,W)+spin(-21,145,156,oval(146,164,154,48,'none',P,9)+dot(146,164,90,O)+
 each(7,i=>pen('M'+(65-i%2*4)+' '+(126+i*11)+'q77 28 164 0',i%2?F:Y,6))+
 p('M-8 164C-8 231 300 231 300 164Q292 265 146 256Q-6 254 -8 164',K,P,6)+pen('M15 192Q151 263 279 194',V,4)+star(80,92,C))+
 a(150,28,21,199,P,'Courier')+rect(17,247,266,50,'#210f33')+t(150,286,42,244,C,'Georgia'),
 // Floppy propagation.
 (a,t)=>bg('#c9ffdb')+each(15,i=>pen('M0 '+i*20+'h300M'+i*20+' 0v300','#85cca4',1))+
 p('M54 112H227L247 132V282H54Z',T,K,5)+rect(96,115,112,59,W)+rect(164,123,23,43,K)+
 each(3,i=>spin((i-1)*46,150,116,pen('M150 118Q130 60 160 14',T,4)+each(6,j=>{let x=143+(j-2)**2*.62,y=100-j*13;return at(x,y,p('M0 0Q-25 4 -27 -17Q-3 -15 0 0M0 0Q26 5 29 -17Q9 -17 0 0',j%2?G:L,T,2),1-j*.085)})))+
 rect(73,186,155,94,C,5)+rect(73,192,155,13,O)+t(150,240,30,139,T,'Courier')+a(150,267,19,116,T,'Courier'),
 // Night pollinator.
 (a,t)=>bg('#281147')+stars(24,P)+dot(150,131,94,M)+each(2,i=>g(i?'translate(300 0) scale(-1 1)':'',p('M149 132Q71 44 8 70Q25 147 79 148Q31 165 68 202Q83 211 61 249Q129 233 150 155',V,K,4)+
 p('M133 132Q67 70 29 83Q54 150 133 132M131 143Q62 151 86 201Q114 198 131 143',K)+seal(67,109,18,P,Y)+star(101,171,P,.9)+pen('M149 124Q133 77 104 70',C,3)))+
 oval(150,153,12,50,Y,K,4)+dot(150,116,14,K)+a(150,30,21,165,P,'Georgia')+t(150,286,44,271,C,'Georgia'),
 // Magnetic levitation.
 (a,t)=>bg(L)+each(14,i=>pen('M0 '+(92+i*11)+'h300',G,1))+oval(151,239,106,10,K)+
 spin(-17,150,150,p('M51 72H124L153 129Q208 166 242 166Q276 169 267 212H29L35 117Z',C,K,6)+p('M52 76H122L133 98H84V166H36Z',V,K,4)+
 p('M33 166H89L133 140L162 165L118 185H31Z',F,K,4)+rect(28,192,238,24,K,9)+each(4,i=>rect(40+i*55,198,41,9,A,4)+pen('M'+(112+i*17)+' '+(116+i*13)+'l18 -15',K,7))+seal(62,121,15,K,Y))+
 star(39,118,W)+star(248,86,W)+a(153,39,41,261,K)+t(150,286,32,245,K,'Courier'),
 // Squawking parrot and its ghost waveform.
 (a,t)=>bg(Y)+each(3,i=>at(44-i*19,0,p('M84 211Q56 154 70 89Q87 24 156 50Q214 70 204 119L168 152L200 241H84Z',[F,B,G][2-i],K,4)))+
 p('M188 86Q195 83 215 106L187 165Q119 158 139 103Q148 81 188 86',C,K,4)+dot(177,109,16,K)+dot(181,104,5,W)+p('M209 101Q281 110 242 185Q229 153 185 156Z',O,K,5)+
 each(3,i=>pen('M'+(244+i*16)+' '+(90-9*i)+'l12 -16',K,5))+a(134,30,25,237,K)+ribbon(t,'#112038',C),
 // Darkroom safelight, negatives pegged up to dry.
 (a,t)=>bg('#240f17')+dot(150,140,124,'#8b1325')+dot(150,140,93,O)+pen('M-10 60Q152 142 310 56',K,5)+each(3,i=>spin([15,-6,-17][i],52+i*99,99,at(52+i*99,[83,101,84][i],rect(-42,0,84,119,C)+rect(-36,6,72,91,K)+dot(-6,48,29,[O,P,O][i])+p('M-36 96V75L-11 54L1 66L14 48L36 72V96',i===1?F:'#701821')+rect(-5,-15,11,36,Y))))+
 a(149,29,21,168,C,'Courier')+t(150,284,57,278,O),
 // Wrong way round the junction.
 (a,t)=>bg('#f43321')+each(5,i=>pen('M'+(130+32*i)+' 320V168Q'+(130+32*i)+' '+(144-i*23)+' 66 '+(144-i*23),i%2?C:K,31))+
 p('M101 19L5 95L101 204Z',K)+pen('M72 80L47 97L72 118',Y,10)+a(213,23,17,141,K)+spin(-90,50,232,t(50,232,45,125,C)),
 // Twelve spent battery emojis.
 (a,t)=>bg(W)+each(12,i=>at(40+i%4*64,38+Math.floor(i/4)*76,
 rect(10,0,21,8,K)+rect(0,7,40,49,K)+rect(4,11,32,41,[P,Y,G,V,O,A,L,C,A,L,P,O][i])+
 rect(8,43,24,6,K)+rect(10,45,4+i%3*3,2,O)+each(2,j=>at(8+j*16,20,i%4?rect(0,0,8,3,K)+rect(4,1,4,i%3*3+2,K):rect(0,0,6,7,K)+rect(2,7,4,9,B)))+
 [rect(16,29,8,9,K),rect(14,32,13,3,K),rect(13,34,4,4,K)+rect(17,31,7,4,K)+rect(24,34,4,4,K),rect(17,32,8,4,K)+rect(19,35,5,5,F)][i%4]))+
 a(150,23,17,166,K,'Courier')+t(150,286,38,208,K,'Courier'),
 // Midnight crane arcade.
 (a,t)=>bg(M)+each(45,i=>pen('M'+(i*73%300)+' '+(i*43%300)+'l-10 27',V,2))+dot(160,135,90,P)+skyline(217,B)+
 p('M24 62H232L198 142L215 246H44L57 151Z',K,A,4)+p('M49 82H206L178 143H76Z',B,P,3)+rect(116,80,8,31,C)+pen('M100 120L120 102L140 120',C,6)+dot(109,133,10,Y)+
 p('M69 152H206L187 180H56Z',P)+rect(86,129,7,35,K)+dot(89,131,11,O)+oval(146,167,12,6,K)+oval(177,161,12,6,K)+a(140,28,22,218,A)+t(150,282,41,257,C),
 // The headlight.
 (a,t)=>bg(K)+p('M132 134L300 23V268L125 164',L)+p('M11 49Q103 37 148 113L131 189Q93 234 32 235L64 160Z',B,A,3)+
 oval(130,146,69,86,A,K,8)+oval(148,146,50,73,W)+oval(156,146,31,52,K)+dot(172,123,14,C)+each(6,i=>rect(0,83+i*24,35+i*3,5,K))+
 a(90,31,26,146,C)+t(150,288,46,260,L),
 // Two pixel magpies on the last wire.
 (a,t)=>sky('#172641','#475294','#ba77aa','#fa936b','#feb780')+dot(169,150,91,Y)+pen('M-5 159Q100 243 316 170',K,4)+
 each(2,i=>g(i?'translate(332 6) scale(-1 1)':'translate(-15 -2)',rect(127,109,35,57,K)+rect(109,128,39,51,K)+rect(119,144,22,29,W)+rect(101,138,17,61,K)+rect(94,161,13,58,K)+rect(146,117,7,7,Y)+rect(161,125,16,5,K)+rect(127,172,5,23,K)))+
 a(150,32,26,142,A,'Courier')+t(150,278,42,244,K,'Georgia'),
 // Needle on zero.
 (a,t)=>bg('#fdcc3f')+rect(16,43,268,199,K,22)+rect(27,54,246,159,C,18)+
 each(33,i=>spin(-59+i*3.7,150,229,rect(148,67,4,i%4?11:24,i>23?O:K)))+pen('M150 220L55 140',O,5)+dot(150,220,33,K)+dot(150,220,19,T)+
 txt('0',78,161,25,20,K)+txt('∞',227,159,36,31,O)+a(150,32,23,184,K)+t(150,284,39,266,K),
 // Lightning joystick.
 (a,t)=>bg(B)+stars(35,A)+p('M117 0L15 151H85L57 212L185 91H124L221 0Z',L)+
 p('M18 189L149 146L286 180V231L162 264L18 236Z',V,K,6)+p('M18 189L160 224L286 180V231L162 264L18 236Z',K)+oval(122,179,45,16,K)+
 pen('M122 177L173 85',K,24)+pen('M120 172L168 85',C,7)+dot(176,77,46,F,K,6)+dot(162,62,13,C)+oval(210,183,21,10,Y,K,4)+rect(0,0,140,40,L)+a(70,28,21,120,K)+ribbon(t,K,L),
 // The last local haunts the mountain pass.
 (a,t)=>sky('#fc8f5b','#f55480','#823098','#4554a4',B)+dot(150,82,67,Y)+p('M0 207L88 112L121 157L192 55L300 185V300H0Z',M)+
 p('M134 141L192 55L244 116L193 95L177 119L173 104Z',P)+p('M0 140L85 229L193 167L213 192L300 112V300H0Z',T)+stars(22,C)+
 at(34,110,rect(0,34,71,27,W)+rect(30,18,138,49,W)+rect(67,0,147,90,W)+rect(54,16,172,58,W)+each(4,i=>rect(70+36*i,21,24,26,K)+rect(75+36*i,25,6,8,A)+rect(79+36*i,78,21,23,W))+rect(62,52,153,7,F)+rect(170,64,8,11,K)+rect(195,64,8,11,K))+
 a(90,32,24,146,K,'Courier')+t(150,282,41,263,A,'Courier'),
 // Culture dish.
 (a,t)=>bg('#033347')+dot(150,149,135,G)+dot(150,149,126,K)+each(17,i=>spin(i*137,150,149,at(150,149-25*Math.sqrt(i),oval(0,0,23,30,[L,P,V,A][i%4],K,3)+oval(0,0,14,21,T)+dot(1,-8,9,[L,P,V,A][i%4])+dot(-5,9,4,C))))+
 rect(0,0,160,36,L)+a(80,26,20,135,K,'Courier')+rect(86,253,214,47,C)+t(194,290,38,189,T),
 // Overhead taxi crush.
 (a,t)=>bg('#484961')+each(6,i=>rect(18+i*52,0,3,300,W))+each(18,i=>at(i%6*52-24,Math.floor(i/6)*114-46+i%6*13,rect(0,0,39,98,K,9)+rect(3,2,33,90,i===9?A:Y,7)+rect(6,20,27,49,K,3)+rect(5,32,29,26,O)+rect(10,40,19,6,C)+rect(6,82,9,5,F)+rect(23,82,9,5,F)))+
 spin(-8,150,150,rect(10,95,280,106,K)+a(150,124,24,156,C)+t(150,185,66,249,Y)),
 // Flung power lead.
 (a,t)=>bg('#f3e5bb')+pen('M-6 246Q129 227 100 151C61 44 203 34 155 158S252 232 236 125',K,35)+
 pen('M-6 246Q129 227 100 151C61 44 203 34 155 158S252 232 236 125',Y,24)+rect(204,72,64,66,K,10)+rect(213,43,11,35,K)+rect(248,43,11,35,K)+each(4,i=>rect(214,85+i*11,44,4,C))+
 a(106,32,28,184,K)+t(199,280,41,173,O),
 // Robot sampler.
 (a,t)=>bg('#fe542f')+rect(23,60,254,188,K,21)+rect(34,71,232,164,'#e9dbac',17)+each(2,i=>seal(98+i*104,116,39,K,A))+
 rect(55,166,190,57,K,7)+each(16,i=>rect(62+i%8*22,173+Math.floor(i/8)*22,18,18,[Y,F,C,O,A][i%5],2))+a(150,42,40,200,K)+t(150,286,39,259,K,'Courier'),
 // Infinite passageway.
 (a,t)=>bg(K)+each(9,i=>{const x=11+i*13;return pen('M'+x+' 277V'+x+'H'+(300-x)+'V277',i%2?G:T,8)})+
 p('M0 300L140 152H165L300 300',L)+rect(44,50,212,81,K)+rect(50,56,200,69,G)+t(150,101,40,174,W)+p('M156 142L104 180H143V221H170V180H205Z',K)+a(150,280,25,154,K),
 // Frozen typewriter.
 (a,t)=>bg('#922cc1')+each(25,i=>at((i%5)*62-5,Math.floor(i/5)*62-6,rect(0,0,60,60,K,10)+rect(2,0,51,48,i%3?V:C,8)+txt('QWERTASDFGZXCVBYUIOPHJKLN'[i],28,36,30,23,K,'Courier')))+spin(11,150,150,rect(-10,112,320,84,Y)+a(147,134,19,136,K,'Courier')+t(150,188,61,226,K)),
 // A toaster jet on its final approach.
 (a,t)=>bg('#8acaff')+each(9,i=>rect(i*49%260-15,i*71%290,105,7,W))+
 p('M123 167L217 39H272L246 181',C,K,5)+p('M195 70L215 40H272L266 70',O)+txt('TOAST',225,103,14,57,K,'Courier')+
 p('M241 154L300 129L272 164L300 185L230 194',Y)+p('M0 129H231V212H0',C,K,6)+rect(0,179,229,10,O)+each(4,i=>rect(14+i*36,142,21,25,K,8))+
 p('M159 181L233 162L293 148L247 179Z',K)+p('M56 203L119 251H198L150 203',C,K,4)+txt('CRUMB-1',174,201,12,74,K,'Courier')+a(86,36,31,143,K)+rect(0,256,300,44,"#8acaff")+t(150,291,41,261,K)
 ]
 function ribbon(t,b,c){return rect(0,258,300,42,b)+t(150,291,36,265,c)}
 return rows.map(({artist,name},i)=>scene[i](... [artist,name].map(v=>(...params)=>txt(v.toUpperCase(),...params))))
}
