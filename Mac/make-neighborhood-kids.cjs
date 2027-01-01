// Optional artwork bake. Run from the checkout with @napi-rs/canvas installed.
// The regular Mac build uses the committed result and needs no npm packages.
const fs=require('node:fs'),cv=require('@napi-rs/canvas'),A=require('./Kids-09/details.json')
const read=f=>fs.readFileSync(f,'utf8'),script=f=>read(f).split('<script>')[1].split('</script>')[0]
const {templates,stock}=Function('window',script('Animation-Lab.html')+script('Character Parts.html')+read('Mac/ink-library.js')+';return {templates,stock}')({})
const base=templates['Bea · Ink'],cap=templates['Cap Boy · Ink']
const cast={},custom={},jobs=[]
const ink='#271e19',w='#fff9ea',red='#e65637',yellow='#ffc63c',green='#20594c',purple='#aca1d3'
const path=(d,f=w,s=3,c=ink)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+s+'" fill="'+f+'"/>'
const line=(d,s=2.35,c=ink)=>path(d,'none',s,c)
const oval=(x,y,rx,ry,f=ink,s=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+ink+'" stroke-width="'+s+'"/>'
const tr=(x,y,a,s=1,t=s,r=0)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+' '+t+')">'+a+'</g>'
const doc=(x,y,a,b,art,z)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+a*z+'" height="'+b*z+'" viewBox="'+[x,y,a,b].join(' ')+'" stroke-linejoin="round" stroke-linecap="round">'+art.replaceAll(/ data-layer="[^"]*"| transform=""/g,'')+'</svg>'
// Measure once in rig space. The SVG stays editable and has exactly the
// registration of the 3x PNG used for preview, animation and scene playback.
async function bake(l,k,svg,talk){
 const c=cv.createCanvas(480,480),ctx=c.getContext('2d')
 ctx.drawImage(await cv.loadImage(Buffer.from(doc(0,0,480,480,svg+(talk||''),1))),0,0)
 const data=new Uint32Array(ctx.getImageData(0,0,480,480).data.buffer)
 let x=480,y=480,u=0,v=0
 for(let i=0;i<data.length;i++)if(data[i]){
  const a=i%480,b=Math.floor(i/480)
  x=Math.min(a,x);y=Math.min(b,y);u=Math.max(a,u);v=Math.max(b,v)
 }
 if(u<=x||v<=y||x===0||u===479||y===0||v===479)throw Error('Bad bounds '+k+' '+[x,y,u,v])
 x-=2;y-=2
 const W=u-x+3,H=v-y+3
 async function raster(s){
  const svg=doc(x,y,W,H,s,3),image=await cv.loadImage(Buffer.from(svg)),canvas=cv.createCanvas(W*3,H*3)
  canvas.getContext('2d').drawImage(image,0,0)
  return {svg,url:'data:image/png;base64,'+canvas.toBuffer('image/png').toString('base64'),w:W,h:H}
 }
 Object.assign(l,{k,w:W,h:H,px:(l.x-x)/W,py:(l.y-y)/H,flip:false,r:0,scale:1})
 const item=custom[k]={name:k.replaceAll('-',' '),kind:l.kind,...await raster(svg)}
 if(talk)item.talk={...await raster(talk),dx:0,dy:0,baseW:W,baseH:H}
}
function build(name,dir,i){
 const L=name==='Lottie',G=name==='Giz',F=name==='Frankie',N=name==='Nell',C=name.startsWith('Cass')
 const key=name.split(' ')[0].toLowerCase(),v=Math.min(i,8-i),sign=i>4?-1:1,f=[0,.71,1,.71,0][v]*sign,d=[1,.71,0,-.71,-1][v],rear=v>2,side=v===2
 const view=[],ref=id=>base[dir].find(a=>a.id===id)
 function add(id,kind,parent,x,y,art,talk){
  const l={id,kind,parent,x,y}
  view.push(l)
  const k='kids09-'+key+'-'+i+'-'+id.replaceAll('_','-')
  jobs.push(()=>bake(l,k,art,talk))
  return l
 }
 function detail(id,parent,x,y,art){return add(id,"accessory",parent,x,y,art)}
 // Coordinate systems of the approved studies. Preserve the ground line.
 const z=C?1.08:N?1.14:L?1.01:G?1.15:1.22,X=x=>240+x*z,Y=y=>395+(y-310)*z
 const put=(id,kind,parent,x,y,art)=>add(id,kind,parent,X(x),Y(y),tr(240,Y(0),art,z))
 const part=(id,x,y,art)=>put(id,ref(id).kind,ref(id).parent,x,y,art)
 const trim=(id,parent,x,y,art)=>put(id,'accessory',parent,x,y,art)
 const garment=L?yellow:F?'#e0653e':N?purple:'#fffef8',sx=side?.72:v%2?.92:1
 const headY=Y(L?144:N?116:F?98:111),hs=z*(L?1.04:1)
 const head=art=>tr(240,headY,art,hs,hs,L?-5:F?-6:N?7:3)
 const coords=[sign>0?'right':'left',sign>0?'left':'right']
 const top=L?181:N?154:F?133:145,hip=L?248:N?235:F?214:222
 function finish(){
  Object.assign(view.find(l=>l.id==='body'),{motionSource:'Bea · Ink',neighborhoodKid:true,sketchFit:true,handOnHip:F})
  for(const l of view)l.kidsPivot=[l.x,l.y]
  return view
 }
 if(C){
  const at=(j,x=0)=>tr(240+z*(x-240),395-z*397,A.cass[j],z/3)
  for(const a of cap[dir]){
   const l={...a,x:X(a.x-240),y:395+z*(a.y-397),w:a.w*z,h:a.h*z,baseDrawing:a.k}
   if(!i&&a.id==='head'){
    for(const side of [-1,1])add(side<0?'ear_left':'ear_right','ear','head',X(44*side),l.y-42,tr(X(44*side),l.y-42,oval(0,0,11,10,w,2.8)+line('M0 -3q6 0 3 5'),side*z,z))
    add('head','head','body',240,l.y,at(1))
    add('hair','hair','head',240,l.y-55,at(3))
   }else if(!i&&a.id==='mouth')add('mouth','mouth','head',l.x,l.y,at(4),oval(l.x,l.y,8,6))
   else if(!i&&a.id.startsWith('eye_')){
    const x=X(a.id==='eye_left'?-12.67:13.67)
    add(a.id,a.kind,a.parent,x,l.y,oval(x,l.y,3.17*z,5.33*z))
   }else if(a.id==='mouth'){
    const smile=tr(l.x,l.y,line('M-7 0Q0 7 7 -2',2.4),sign*(side?.62:1),1)
    add('mouth','mouth','head',l.x,l.y,smile,oval(l.x,l.y,6,5))
   }else view.push(l)
   if(a.id.startsWith('leg_')){
    const right=a.id==='leg_right',x=l.x-240-(right?19:-19)*z
    detail(right?'sock_right':'sock_left',a.id,l.x,l.y+50,at(right?6:5,x/z))
    if(right)detail('knee_strip',a.id,l.x,l.y+38,at(7,x/z))
   }
   if(i&&a.id==='head'){
    const hair=rear?'M-37 -16Q-25 -46 31 -23L37 -5Q34 9 25 4Q20 13 11 6Q2 15 -8 8Q-21 15 -25 6Q-38 10 -37 -16Z':'M-33 -17Q-14 -39 34 -22L36 -11Q30 -5 23 -10Q19 -4 12 -8Q6 -3 0 -6Q-4 1 -13 -3Q-14 6 -22 3Q-35 11 -33 -17Z'
    add('hair','hair','head',240,l.y-49,tr(240+f*5,l.y-45,path(hair,ink,2),sign*(side?.87:1),1))
    const sides=side?[-sign]:v===1?[-sign]:[-1,1]
    for(const s of sides){
     const x=X(side?-sign*12:s*(v===1?32:36)+f*6)
     const ear=add(s<0?'ear_left':'ear_right','ear','head',x,l.y-40,tr(x,l.y-40,oval(0,0,9,10,w,2.7)+line('M0 -3q6 1 2 5'),s*z,z))
     if(rear)view.splice(view.indexOf(l),0,view.pop())
    }
   }
  }
  return finish()
 }
 function limb(a,b,size=10,color=w){
  const str='M'+a.join(' ')+'L'+b.join(' ')
  return line(str,size+5.4)+line(str,size,color)
 }
 function leg(which){
  const s=which==='right'?1:-1,x=s*(L?20:F?26:21)*d,ax=x+s*f*5
  const facing=v%2||side?sign:s*d
  const leg='leg_'+which,shoe='shoe_'+which
  const at=art=>tr(x,hip,tr(0,-hip,art),1,1,-Math.atan2(ax-x,296-hip)*180/Math.PI)
  part(leg,x,hip,G?at(path('M-12 222H12L11 285H-11Z','#527fa1',2.8)+line('M'+s*8+' 245v26',1.3,'#a4bfd0')+path('M-13 276L13 275V284L-13 285Z','#91b3c9',2.4)):limb([x,hip],[ax,N?279:290]))
  if(L)trim('sock_'+which,leg,x,268,at(A.sock))
  if(F)trim(s<0?'knee_strip':'mud',leg,x,259,at(s<0?A.bandage:tr(-26,0,A.mud)))
  part(shoe,ax,296,tr(ax,0,N?A.boot:A.sneaker,facing,1))
 }
 function arm(which){
  const right=which==='right',s=right?1:-1,bent=F&&!right
  const a=[s*d*(N?31:30),top+15],b=[s*d*(bent?53:F?47:N?44:43),L?225:N?202:bent?194:F?189:200]
  const h=[s*d*(N?46:bent?36:F?48:44),L?246:N?238:bent?211:F?218:230]
  const upper='arm_'+which,lower='forearm_'+which,shoulder='shoulder_'+which
  const color=N?garment:w,size=N?17:G?11:10
  part(upper,...a,limb(a,b,size,color))
  part(lower,...b,limb(b,h,size,color)+line('M'+b.join(' ')+'l'+(a[0]-b[0])*.22+' '+(a[1]-b[1])*.22,size-.3,color))
  const hand=N&&right?tr(h[0]-46,0,A.grip):bent?tr(h[0]+36,0,A.hands[2]):tr(h[0],h[1]+(N?4:0),tr(-s*44,-246,A.hands[+right]),rear?-1:1,1)
  part('hand_'+which,...h,hand)
  if(N)trim('cuff_'+which,lower,...h,tr(...h,path('M-10 -9L10 -8V3H-10Z',purple,2.6)))
  else{
   const sleeve=art=>tr(a[0],top,tr(-30,0,art),s*(rear?-1:1),1)
   part(shoulder,...a,sleeve(path('M21 0Q38 1 49 30L34 37L20 21Z',garment,2.8)+(F?line('M32 28L43 22',4,w):'')))
   if(G&&right)trim('gum',shoulder,...a,sleeve(A.gum))
   if(G)trim('rolled_cuff_'+which,shoulder,...a,sleeve(A.tee[4]))
  }
  if(G&&!right||F&&right){
   const stamps=G?[A.star]:A.tattoos
   stamps.forEach((t,j)=>{
    const y=G?204:[178.6,192,206.5][j],x=G?-44.2:[45,47.8,48.5][j]
    trim('transfer_'+j,lower,x*d,y,tr(x*(d-1),0,t))
   })
  }
 }
 function torso(){
  const body=art=>tr(0,0,art,sx,1)
  if(F||G)part('shorts',0,hip,body(G?path('M-30 210H30L33 241L3 243L-3 243L-33 241Z','#527fa1',2.8)+(!rear?A.jeanLine:''):A.shorts))
  const H=L?260:N?252:F?212:217,W=L?39:N?35:33
  const shirt=path('M-22 '+top+'Q-35 '+top+' -31 '+(top+32)+'L-'+W+' '+H+'Q0 '+(H+5)+' '+W+' '+H+'L31 '+(top+32)+'Q35 '+top+' 22 '+top+'Z',garment,2.9)
  part('body',0,hip,body(shirt+(L?A.dress[1]:N?line('M-34 244Q0 249 35 244',2):tr(0,top,F?A.jersey[2]:A.tee[1]))))
  if(L){
   trim('belt','body',0,220,body(rear?path('M-32 216H32V224H-32Z',red,2):A.dress[2]))
   if(v>0)trim('pouch','belt',-f*35,220,tr(-f*35,0,A.waist,rear?1:.65,1))
   if(v<2)trim('pocket','body',f*14,235,tr(f*14,0,A.dress[3]))
  }
  if(v<2){
   if(F)trim('shirt_print','body',f*15,175,tr(f*15,133,A.print,v?.7:1,1))
   if(N)trim('cloud','body',f*15,200,tr(f*15,0,A.cloud))
   if(G){
    trim('slingshot','body',-20+f*14,227,tr(f*14,0,A.sling))
    trim('pocket','body',-20+f*14,233,tr(f*14,0,A.pocket))
   }
  }
 }
 function portrait(){
  const hx=f*(side?42:26),fx=side?.58:v===1?.76:1
  const face=art=>head(tr(hx,0,art,fx,1))
  const cheek=C?'M-57 0Q-57 -42 0 -42Q56 -43 57 3C61 37 36 44 0 44Q-62 44 -57 0Z':'M-51 1Q-50 -45 1 -44C41 -47 54 -24 51 8C50 35 27 48 2 49Q-45 48 -51 9Z'
  function ear(s){
   const x=(side?-sign*9:s*(C?56:49)-f*12)
   add(s<0?'ear_left':'ear_right','ear','head',240+x*hs,headY+12,head(tr(x,12,oval(0,0,L?13:10,12,w,2.8)+line('M-1 -2q8 -3 3 5',2),s,1)))
  }
  if(!side)for(const s of [-1,1])if(!v||s===sign)ear(s)
  const pony=()=>detail('ponytail','head',240-f*49,headY-47,head(tr(-f*19,0,A.pony,(i===0?1:i===4?-1:-sign)*(side?.74:1),1)))
  if(F&&!rear)pony()
  const puff=()=>{for(const s of [-1,1])if(!side||s===-sign)detail('puff_'+(s>0?'right':'left'),'head',240+hs*s*44,headY-42,head(tr(-f*13,side?-9:0,A.puffs[+(s>0)],side?.68:v%2?.84:1,1)))}
  if(L&&!rear)puff()
  add('head','head','body',240,headY+hs*40,head(path(cheek,rear?ink:w)))
  if(!rear){
   let hair=L?A.fringe:G?A.gizHair:F?A.bangs:N?A.nellHair:tr(-309,-232,A.curls,.43)
   if(C)hair=path('M-57 6Q-63 -56 2 -49Q55 -55 58 -4L54 -16Q0 -31 -54 -8Z',ink)+hair
   if(side||v===1)hair+=tr(0,0,side?path('M-49 18Q-66 -48 0 -46L26 -28Q-4 -20 -5 15Q-17 34 -42 34Z',ink):path('M-51 7Q-51 -33 -18 -38L-23 -5Q-33 -9 -39 16Z',ink),sign,1)
   add('hair','hair','head',240,headY-30,head(hair))
  }else{
   add('hair','hair','head',240,headY-30,head(L?A.fringe:G?A.gizHair:F?A.bangs:N?A.nellHair:path(cheek,ink)))
   if(L)puff()
   if(F)pony()
  }
  if(side||v===1)ear(-sign)
  if(C){
   const donor=cap[dir].find(a=>a.id==='hat')
   view.push({...donor,x:240,y:headY-32,scale:1.43,baseDrawing:donor.k})
  }
  if(N){
   if(![1,2,3].includes(i))detail('beads','head',240+d*60,headY+40,head(tr(45*d-5*f,0,tr(-50,-116,A.beads),d<0?-1:1,1)))
   if(i<=2)detail('moon','head',240-40+f*28,headY-31,head(tr(f*19,0,A.moon)))
  }
  if(G)detail('pinwheel','head',240+d*40,headY-40,head(tr(-f*27,0,A.wind,d<0?-1:1,1)))
  if(rear)return
  if(L||G){
   let glasses=G?A.glasses:!v?A.cinema.replaceAll(/<ellipse[^>]*\/>/g,''):A.specs[0]+tr(0,0,A.specs[1],-1,1)+A.specs[2]
   if(side)glasses=L?tr(sign*30,0,A.specs[sign>0?1:2],-sign*1.3,1):oval(0,8,19,19,'none',4)+(sign>0?line('M-16 -1l8 5 -3 5 5 4',2):'')
   if(v===1)glasses=tr(0,0,glasses,.88,1)
   const temple=side?head(line('M0 5L34 5',L?6:3.6).replace('L34','L'+sign*34)):''
   add('glasses','glasses','head',240+hx*hs,headY+8,temple+face(glasses))
  }
  const separation=(L?19:G?20:C?16:12)*(v===1&&(G||L)?.88:1)
  for(const s of side?[0]:[-1,1])add(!s?'eyes':s<0?'eye_left':'eye_right','eyes','head',240+(hx+s*separation*fx)*hs,headY+10,face(oval(s*separation+(G?-2:N?-4:F?3:0),8,side?5:3.7,6)))
  if(F&&!side)detail('freckles','head',240+hx*hs,headY+12,face(A.freckles+A.brows))
  const smile=L?line('M-6 29Q1 34 9 27'):F&&side?tr(-sign*11,-1,A.grin,.75,.85):F?A.grin:G?line('M-5 29l9 -1'):N?line('M-10 23Q-6 27 -1 24'):line('M-7 26Q1 33 9 23')
  add('mouth','mouth','head',240+hx*hs,headY+32,face(side?tr(-sign*6,0,smile):smile),face(oval(side?-sign*8:0,27,8,6)+oval(side?-sign*8:0,30,4,2,'#ed8e76')))
 }
 function longHair(){add('hair_back','hair','head',240,headY,head(tr(0,-116,A.mane)))}
 if(N&&!rear)longHair()
 for(const which of coords)leg(which)
 if(!v||v===4){
  for(const which of coords)arm(which)
  torso()
  if((G||F)&&!v){
   const packet=view.filter(a=>F?a.id==='hand_left':a.id==='gum'||a.id==='rolled_cuff_right')
   for(const a of packet)view.splice(view.indexOf(a),1)
   view.push(...packet)
  }
 }
 else{arm(coords[0]);torso();arm(coords[1])}
 if(N&&rear)longHair()
 portrait()
 if(N){
  // The pull toy rolls on its own wheels. Keep it clear of the stride.
  const side=i===0||i>4?1:-1,x=240+side*145
  const toy=art=>tr(x,359,tr(-32,-275,art),side*1.03,1.03)
  const cart=detail('chameleon','',x,359,toy(A.toy))
  cart.towHand='hand_right'
  // Original homemade passenger with two dark buns and a pink dress.
  detail('rider','chameleon',x+side*19,349,toy(tr(53,260,tr(-53,-260,
   path('M45 261L44 274H52L58 256Z','#e55289',2)+path('M52 272H42L37 277H52Z',red,2)+
   path('M44 258L54 227L65 226L73 260Z','#e55289',2.4)+path('M47 246L36 245L35 241L56 236Z',w,2)+
   oval(57,215,16,15,w,2.5)+oval(50,198,8,8)+oval(69,201,9,9)+path('M40 215Q37 194 60 198Q79 199 73 222L64 217L59 207Q51 214 40 215Z',ink)+oval(48,218,1.7,2.3)+line('M49 223q4 2 6 -1',1.5)),1.32)))
 }
 if(N)view.unshift(...view.splice(-2))
 return finish()
}
;(async()=>{
 for(const name of ['Lottie','Giz','Frankie','Nell','Cass · Kids 09']){
  cast[name]=Object.fromEntries(Object.keys(base).map((dir,i)=>[dir,build(name,dir,i)]))
 }
 for(let i=0;i<jobs.length;i+=6)await Promise.all(jobs.slice(i,i+6).map(fn=>fn()))
 for(const [name,views] of Object.entries(cast))for(const [dir,ls] of Object.entries(views)){
  if(new Set(ls.map(l=>l.id)).size!==ls.length)throw Error('Duplicate layer '+name+' '+dir)
  for(const l of ls)if(!(stock[l.k]||custom[l.k])||l.parent&&!ls.some(a=>a.id===l.parent))throw Error(name+dir+l.id)
 }
 const sorted=Object.fromEntries(Object.keys(custom).sort().map(k=>[k,custom[k]]))
 fs.writeFileSync('Mac/neighborhood-kids.js','// Generated by make-neighborhood-kids.cjs\nwindow.neighborhoodKids='+JSON.stringify({version:2,cast,custom:sorted})+';\n')
})()
