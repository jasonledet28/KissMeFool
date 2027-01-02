// The short side of the tubing gives each 5-unit sprite pixel roughly
// two screen pixels in the large view. Keep key silhouettes unbroken.
const bikeArcade=[
 ['Extra Heart','heart','79206e ff648a ffe69e fff8de','pulse','chips'],
 ['Lunar Lander','ship','161f49 5c56b5 ff6b46 9ff4ed','jets','stars'],
 ['Token City','coin','0b6266 123745 ffba1b fff0a7','steps','dots'],
 ['Bug Report','beetle','b5f141 17263e ed4766 fff9ed','tracks','pins'],
 ['Party Potion','brew','392366 e866bf 69fdcc fff1ca','bubbles','steps'],
 ['Solar Rings','planet','311c46 2775be f8ab38 ffe9a6','orbit','stars'],
 ['Laser Visor','visor','ff433f 211836 66dce6 fff6bf','jets','prism'],
 ['Game Pad','pad','1750ce 0c234a f7bf33 fff5bc','pins','chips'],
 ['Cloud Save','cloud','519afc 435ab2 ffb6cc fff5de','rain','jets'],
 ['Bomb Squad','bomb','ffc62c 17233c f33726 fff3c8','fuse','pins'],
 ['Solar Farm','sun','ed483f 8a2276 ffd333 fff9d7','prism','orbit'],
 ['Jelly Bytes','jelly','162a50 6745e7 ff80b0 87ffeb','bubbles','rain'],
 ['Subwoofer','pulse','041e21 098375 b6ff29 fdf6c9','tracks','dots'],
 ['Motherboard','tracks','ffead1 392957 00b8ae ff604c','chips','pulse'],
 ['Scan Lines','jets','171437 ed2972 ff6f30 ffd041','prism','steps'],
 ['Stack Attack','chips','30348a 377fda ff9b56 aaffb7','steps','pins'],
 ['Thermal Rise','steps','151526 cc324c ff8024 ffde94','fuse','jets'],
 ['Radio Halo','orbit','006eb5 123152 f77286 fff1d2','dots','tracks'],
 ['Warp Prism','prism','411b7f 0c1433 ac8eff 33ffea','stars','pulse'],
 ['Signal Fade','dots','faffcd 206959 171d39 f57061','pins','prism']
].map(([name,id,colors,down,detail])=>{
 const [frame,rear,accent,trim]=colors.split(' ').map(x=>'#'+x)
 return {name,pattern:'arc-'+id,frame,rear,accent,trim,down,detail,
  fork:accent,seat:rear,pedal:accent,grip:accent,rim:trim}
})

function paintArcade(c,s,part){
 const id=s.pattern.slice(4)
 const sprites={
  heart:'..aaa...aaa../.attta.aaaaa./atttaaaaaaaaa/attaaaaaaaaaa/aaaaaaaaaaaaa/.aaaaaaaaaaa./..aaaaaaaaa../....aaaaa..../......a......',
  ship:'.......t...../......ttt..../....tttttt.../..attttrrtt../aaattttrrtttt/..atttttttt../....tttttt.../......ttt..../.......t.....',
  coin:'....aaaaa..../...atttrra.../..attatarra../..ataatarra../..aaaatarra../..aaaatarra../..raaaaaarr../...raaaarr.../....rrrrr....',
  beetle:'...r.....r.../....rrrrr..../.r.rrrarrr.r./..rrtaaatrr../rrraaaraaarrr/..raaaraaarr./.r.raaarr..r./.r..rrrrr..r./...rr...rr...',
  brew:'....ttttt..../.....t.t...../.....trt...../...tt...tt.../..ttaarratt../..ttaaaaaat../..taaaataat../...taaaaat.../....ttttt....',
  planet:'.....aaa...../...aaaaaaa.../..aaattaaa.tt/..aaaatattt../.aaarrrttaar./.aatttrraaa../tttrraaaaaa../...rraaaaa.../.....rrr.....',
  visor:'...rrrrrrr.../..rrtttttrr../.rrtttttttrr./.rraaaaaaaar./.rraatrraaar./.rrrrrrrrrrr./..rrtttttrr../...rrrrrrr.../....rr.rr....',
  pad:'..tttt.tttt../.ttttttttttt./.ttrtttttatt./ttrrrttattttt/ttrrtttttrrtt/ttttttttttttt/tttr.....rttt/ttr.......rtt/rr.........rr',
  cloud:'.....tttt..../....tttttt.../...ttttttttt./.ttttttttttt./ttttttttttttt/ttttttttttttt/.taaaaaaaaat./..aaaaaaaaa../...rrrrrrr...',
  bomb:'.........a.a./......rr..a../....rr..ra.a./..rrrrrrr..../.rrttrrrrr.../.rtrrrrrrr.../.rrrrrrrrr.../..rrrrrrr..../....rrr......',
  sun:'......t....../..t..aaa..t../....aaaaa..../...aaaaaaa.../tt.aaraara.tt/...aaaaaaa.../....aaaaa..../..t..aaa..t../......t......',
  jelly:'....aaaaa..../..aaaaattta../.aaaaaaaaaaa./.attraaattra./.attraaattra./aaaaaaaaaaaaa/..a..aaa..a../.at..ta..at../.t....t...t..'
 }
 const main=part==='top'||part==='down'
 const motif=part==='top'?id:part==='down'?s.down:s.detail
 const [base,a,t,r]=part==='top'?[s.frame,s.accent,s.trim,s.rear]:
  part==='down'?[s.rear,s.accent,s.trim,s.frame]:
  part==='seat'?[s.frame,s.trim,s.accent,s.rear]:
  part==='fork'?[s.fork,s.rear,s.frame,s.trim]:[s.rear,s.accent,s.trim,s.frame]
 const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const disc=(x,y,radius,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,radius,0,Math.PI*2);c.fill()}
 const stroke=(d,width,color)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d))}
 box(0,0,360,120,base)
 for(const face of [30,90]){
  c.save()
  c.translate(0,face)
  if(sprites[motif]){
   const rows=sprites[motif].split('/')
   for(let i=0;i<4;i++){
    c.save();c.translate(45+i*90,0)
    if(face===90&&motif==='ship')c.scale(-1,1)
    rows.forEach((row,y)=>[...row].forEach((key,x)=>{
     if(key!=='.')box(5*x-32,5*y-22,5,5,({a,t,r})[key])
    }))
    box(39,-3,7,7,i%2?t:a)
    if(i%2)box(41,-8,3,17,t)
    c.restore()
   }
  }else for(let i=0;i<6;i++){
   c.save();c.translate(i*60,0)
   const f=i%2?t:a
   switch(motif){
    case 'pulse':
     stroke('M0 0H13L22 -20L33 19L42 -6L48 0H60',7,f)
     break
    case 'tracks':
     stroke('M0 -14H20L34 0H60M0 0H11L25 14H49',5,f)
     disc(47,14,8,t);disc(47,14,3,base);disc(15,-14,5,a)
     break
    case 'jets':
     for(let j=0;j<5;j++)box((4-j)*4,-23+10*j,16+j*6,6,[a,a,t,t,r][j])
     break
    case 'chips':
     for(let j=0;j<3;j++){
      box(3+18*j,-19+12*((j+i)%3),16,14,f)
      box(3+18*j,-19+12*((j+i+1)%3),16,14,r)
     }
     break
    case 'steps':
     for(let j=0;j<5;j++)box(12*j,17-8*j,11,13+8*j,[r,a,a,t,t][j])
     break
    case 'orbit':
     for(const radius of [26,18,10])disc(30,0,radius,radius===26?f:radius===18?base:t)
     break
    case 'prism':
     for(let j=0;j<3;j++){
      c.save();c.translate(17*j,0)
      stroke('M3 -26L20 0L3 26',11,[a,t,r][j]);c.restore()
     }
     break
    case 'dots':
     for(let j=0;j<4;j++)for(let k=-1;k<=1;k++)disc(7+j*15,k*16,2+1.75*j,k?f:a)
     break
    case 'bubbles':
     disc(17,-7,13,f);disc(17,-7,7,base);disc(42,9,8,t);disc(32,-21,4,r)
     break
    case 'pins':
     box(6,-6,31,12,f);box(16,-16,11,32,f);box(44,-9,10,10,t);box(44,6,10,10,r)
     break
    case 'stars':
     stroke('M6 4H32M19 -9V17',7,f);box(39,-17,9,9,t);box(49,10,5,5,a)
     break
    case 'rain':
     box(4,-17,10,26,f);box(23,0,10,21,t);box(43,-23,10,18,a)
     break
    case 'fuse':
     stroke('M-4 26L24 -26M26 26L54 -26',15,f)
     break
   }
   c.restore()
  }
  c.restore()
 }
 if(!main){
  const start=part==='rear'?248:part==='seat'?46:170
  box(start,0,65,120,a);box(start+12,0,8,120,base);box(start+24,0,23,120,t)
 }
}
