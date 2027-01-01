const k='#141421',w='#fff2d7',y='#f7b52c',o='#ed4720',g='#106253',b='#254692',l='#82c8bc',p='#ff91b0',m='#772348'
const n=(z,f)=>Array.from({length:z},(_,i)=>f(i)).join('')
const box=(x,Y,a,h,c)=>`<rect x="${x}" y="${Y}" width="${a}" height="${h}" fill="${c}"/>`
const bg=c=>box(0,0,300,300,c)
const E=(x,Y,r,h,c,s='none',t=1)=>`<ellipse cx="${x}" cy="${Y}" rx="${r}" ry="${h}" fill="${c}" stroke="${s}" stroke-width="${t}"/>`
const D=(x,Y,r,c)=>E(x,Y,r,r,c)
const P=(d,c,s='none',t=1)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${t}" stroke-linejoin="round" stroke-linecap="round"/>`
const L=(d,c,t=2)=>P(d,'none',c,t)
const G=(tr,a)=>`<g transform="${tr}">${a}</g>`
const R=(a,x,Y,v)=>G('rotate('+a+' '+x+' '+Y+')',v)
const S=(x,Y,r,c)=>G('translate('+x+' '+Y+') scale('+r/20+')',P('M0 -24Q1 -1 20 0Q1 1 0 24Q-1 1 -20 0Q-1 -1 0 -24',c))
const T=(v,x,Y,h,a,c,f='Helvetica Neue')=>`<text x="${x}" y="${Y}" fill="${c}" font-family="${f}" font-size="${h}" font-weight="900" textLength="${a}" lengthAdjust="spacingAndGlyphs">${v}</text>`
const geo='Georgia',jazz='Avenir Next Condensed'
const leaf=(x,Y,a,c)=>R(a,x,Y,P('M'+x+' '+Y+'q-12 -51 62 -54q-12 62 -62 54',c))
const disk=(x,Y,r,c)=>D(x,Y,r,k)+n(6,i=>E(x,Y,r*(.94-i*.08),r*(.94-i*.08),'none','#383440',1))+D(x,Y,r*.35,c)+D(x,Y,3,w)
const texture='<defs><pattern id="grain" width="37" height="41" patternUnits="userSpaceOnUse">'+n(86,i=>D(37*Math.abs(Math.sin(i*175)),41*Math.abs(Math.cos(i*48)),.26+i%5*.14,i%2?k:w))+'</pattern></defs><rect width="300" height="300" opacity=".14" fill="url(#grain)"/>'
module.exports={k,w,y,o,g,b,l,p,m,n,box,bg,E,D,P,L,G,R,S,T,geo,jazz,leaf,disk,texture}
