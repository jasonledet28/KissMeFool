// The asset turntable can run on its own with only the three original boards.
// In game and in Accessories both faces share the full illustration catalog.
const skateDesigns=(()=>{
 const original=['Crown','Blue wave','Pink web']
 const deckArt=typeof deckPrints==='undefined'?null:deckPrints
 const gripArt=typeof gripPrints==='undefined'?null:gripPrints
 const decks=deckArt?.names||original,grips=original.concat(gripArt?.names||[])
 function paint(ctx,index,under){
  ctx.save()
  ctx.lineCap=ctx.lineJoin='round'
  const prints=under?deckArt:gripArt,offset=under?0:3
  if(prints&&Number.isInteger(index)&&index>=offset&&index<offset+prints.names.length){
   prints.paint(ctx,index-offset)
  }else originalPrint(ctx,index,under)
  ctx.restore()
 }
 function originalPrint(ctx,index,under){
  const pi=Math.PI,sides=[-1,1]
  const chalk='#fff3d5',lemon='#ffcd35',coal='#26252a',fire='#ef6943'
  const mark=(points,c,width=0)=>{
   ctx.beginPath();ctx.moveTo(points[0],points[1])
   for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
   if(width){ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke()}
   else{ctx.closePath();ctx.fillStyle=c;ctx.fill()}
  }
  const spot=(x,y,rx,ry,c)=>{
   ctx.beginPath();ctx.ellipse(x,y,rx,ry,-.09,0,2*pi);ctx.fillStyle=c;ctx.fill()
  }
  const bolt=(x,y,c)=>mark([x,y,x+7,y-1,x+1,y+6,x+6,y+5,x-5,y+16,x-2,y+9,x-7,y+10],c)
  const crown=(y,c)=>{
   mark([-9,y,-4,y+3,-1,y-3,3,y+2,9,y-2,6,y+7,-6,y+8],c)
   mark([-5,y+10,5,y+9],chalk,1.45)
  }
  const grin=(y,c)=>{
   ctx.save();ctx.translate(0,y);ctx.rotate(-.14)
   spot(0,0,10,10.7,c)
   spot(-3,-2.8,1.35,2.3,coal);spot(3,-3.3,1.38,2.25,coal)
   ctx.beginPath();ctx.moveTo(-6,1.5);ctx.bezierCurveTo(-4,8,4,8,6,1)
   ctx.strokeStyle=coal;ctx.lineWidth=1.85;ctx.stroke()
   ctx.restore()
  }
  ctx.fillStyle=under?fire:coal;ctx.fillRect(-16,0,32,100)
  if(+index===1){
   const foam='#91e4f2',surf='#298bda'
   ctx.fillStyle=under?'#144b89':'#1c2e43';ctx.fillRect(-16,0,32,100)
   for(const y of [-5,30,65,100]){
    ctx.beginPath();ctx.moveTo(-16,y+34)
    ctx.bezierCurveTo(1,y+29,-9,y+5,12,y+6)
    ctx.bezierCurveTo(-1,y+12,6,y+23,16,y+15)
    ctx.lineTo(16,y+23);ctx.bezierCurveTo(4,y+28,1,y+38,-16,y+39)
    ctx.fillStyle=surf;ctx.fill()
    ctx.beginPath();ctx.moveTo(-16,y+30);ctx.bezierCurveTo(-2,y+26,-11,y+5,9,y+4)
    ctx.lineWidth=1.45;ctx.strokeStyle=foam;ctx.stroke()
    spot(10,y+12,1.15,1.65,foam);spot(6,y+14,.65,.8,chalk)
   }
   grin(50,chalk)
  }else if(+index===2){
   const silk='#ff89ba'
   ctx.fillStyle=under?'#592745':coal;ctx.fillRect(-16,0,32,100)
   for(const [x,y] of [[-5,14],[5,86]]){
    ctx.save();ctx.translate(x,y)
    for(let i=0;i<9;i++){
     const a=2*pi/9,b=Math.cos(a),d=Math.sin(a)
     mark([0,0,34,0],silk,.82)
     for(const r of [5,11,19,29]){
      ctx.beginPath();ctx.moveTo(r,0);ctx.quadraticCurveTo(r*.74,r*.26,b*r,d*r)
      ctx.strokeStyle=silk;ctx.lineWidth=.94;ctx.stroke()
     }
     ctx.rotate(a)
    }
    ctx.restore()
   }
   grin(50,silk)
  }else if(under){
   // Diagonal checker ribbon flashes across the trucks on a flip.
   for(let row=0;row<18;row++)for(let col=0;col<6;col++){
    if((row+col)%2)continue
    const x=col*4.25-12.75,y=10+row*4.5-col*1.2
    mark([x,y,x+4.25,y-1.2,x+4.25,y+3.3,x,y+4.5],coal)
   }
   spot(0,49,12.5,18.8,coal);crown(34,lemon);grin(54,chalk)
   bolt(0,80,lemon)
  }else{
   bolt(0,4,lemon)
   mark([-9,12,-6,9],chalk,1.7);mark([7,15,9,12],chalk,1.65)
   mark([-12,35,-7,33,-8,29,2,32,9,27],chalk,1.8)
   mark([-10,44,-12,42],lemon,1.4);mark([7,37,10,34],lemon,1.8)
   grin(48,lemon)
   mark([-10,64,-3,61,-4,65,11,59],chalk,1.9)
   crown(86,lemon)
   for(const y of [21,79])for(const s of sides)for(const t of sides)
    spot(5*s,y+2.6*t,.84,.84,chalk)
  }
 }
 const wheels=['Orange','Cream','Mint','Gold'],colors=['#f38347','#fff2ce','#56bcb1','#ffbf24']
 function normalize(style){
  const valid=(n,items)=>Number.isInteger(+n)&&n>=0&&n<items.length?+n:0
  const deck=valid(style?.[0],decks)
  // Legacy styles used the same print on both surfaces.
  return [deck,valid(style?.[1],wheels),valid(style?.[2]??(deck<original.length?deck:0),grips)]
 }
 const edition=(face,index)=>face==='deck'?(deckArt?.editions?.[index]??1):1
 return {decks,grips,paint,wheels,colors,normalize,edition}
})()

function fountainJet(t){return [-21+9*t,54+26*t*(1-t)-5*t,0]}
// Local coordinates in drawing units, Y up and +Z toward the street.
// Bake the pen strokes into a single geometry per material, including the rails.
// The street, review turntable and generated previews all start here.
function streetLook(id,tone=3){
 const style={tone,accent:false,bright:false,weight:.75}
 if(id==='escape')Object.assign(style,{weight:.6,depth:36,ladder:'Off',width:128,floors:3,reverse:false,pitch:(streetKit.defs.flats.h-189)/3})
 return style
}
// Local units are metres. The editor's overhead footprint and the painted
// surface share the same markings and pole spacing.
const lotCourt={w:18.4,d:10.2,pole:8.8}
function paintLotCourt(g,detail=false){
 const {w,d}=lotCourt,cream='#fff2ce',green='#446d67'
 g.save()
 g.fillStyle=green;g.fillRect(-w/2,-d/2,w,d)
 g.fillStyle='#6e9290';g.fillRect(-8.5,-4.55,17,9.1)
 g.strokeStyle=cream;g.lineWidth=.058;g.lineJoin='round'
 function arc(x,y,r,a=0,b=Math.PI*2,fill){
  g.beginPath();g.arc(x,y,r,a,b)
  if(fill){g.fillStyle=fill;g.fill()}
  g.stroke()
 }
 for(const side of [-1,1]){
  g.save();g.scale(side,1)
  g.fillStyle='#c37955';g.fillRect(-8.5,-1.45,3.55,2.9)
  g.strokeRect(-8.5,-1.45,3.55,2.9)
  arc(-4.95,0,1.1,0,Math.PI*2,'#cd8864')
  arc(-7.58,0,.76,-Math.PI/2,Math.PI/2)
  const a=Math.asin(4/4.15)
  g.beginPath();g.moveTo(-8.5,-4);g.arc(-7.58,0,4.15,-a,a);g.lineTo(-8.5,4);g.stroke()
  for(let i=0;i<4;i++)for(const s of [-1,1]){
   g.fillStyle=cream;g.fillRect(-7.63+.63*i,s*1.45,.075,.15*s)
  }
  g.restore()
 }
 g.strokeRect(-8.5,-4.55,17,9.1)
 g.beginPath();g.moveTo(0,-4.55);g.lineTo(0,4.55);g.stroke()
 arc(0,0,1.24,0,Math.PI*2,green)
 arc(0,0,.96,0,Math.PI*2,'#ebbd56')
 g.lineWidth=.11;g.strokeStyle='#373c32';g.lineCap='round'
 for(const x of [-.28,.28]){g.beginPath();g.moveTo(x,-.36);g.lineTo(x,-.18);g.stroke()}
 arc(0,-.04,.56,.39,Math.PI-.39)
 if(detail){
  for(let i=0;i<43000;i++){
   g.fillStyle=i%2?'#fff6d51a':'#27363821'
   g.fillRect(((i*.618034)%1-.5)*w,((i*.75487766)%1-.5)*d,.021,.014)
  }
 }
 g.restore()
}
function lotCourtModel(T,opt){
 const {w,d,pole}=lotCourt,model=new T.Group()
 const canvas=document.createElement('canvas')
 canvas.width=2048;canvas.height=1136
 const g=canvas.getContext('2d')
 g.translate(canvas.width/2,canvas.height/2);g.scale(canvas.width/w,canvas.height/d)
 paintLotCourt(g,true)
 const map=new T.CanvasTexture(canvas);map.anisotropy=8;map.streetCourt=true
 const geo=new T.PlaneGeometry(w*56,d*56,92,51).rotateX(-Math.PI/2)
 const floor=new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide}))
 floor.userData.seeFlat=true;model.add(floor)
 const goals=[-1,1].map(s=>{
  const hoop=streetModel3(T,'tubing',{...opt,postZ:-39})
  hoop.rotation.y=-s*Math.PI/2
  hoop.position.x=s*(pole*56-39)
  model.add(hoop);return hoop
 })
 model.userData.fitCourt=height=>{
  const p=geo.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i)))
  p.needsUpdate=true;geo.computeBoundingBox();geo.computeBoundingSphere()
  goals.forEach((m,i)=>m.position.y=height((i?1:-1)*pole*56,0))
 }
 return model
}
// The same local profile drives the painted mesh and the riding surface.
// X follows travel, Z spans the obstacle. The editor pivots about its centre.
function skateModel(THREE,id,opt){
  const {kind,length,width:w}=streetKit.skateParts[id],TAU=2*Math.PI
  const point=(x,z,y)=>[x,y,z],at=(u,v,y)=>point(u-length/2,v,y)
  const paintKit=streetKit.colors(opt.tone??3)
  const {stone:concrete,pine:slate,denim:steel,blue,umber,clay,paper}=paintKit
  const faces=[],pipes=[]
  const quad=(a,b,c,d,color)=>faces.push([[a,b,c,d],color])
  const pipe=(a,b,r=.032)=>pipes.push([a,b,r])
  // Chipped paint sits on the same graded surface as its host. No decals
  // or extra materials. The edge tapers out like the street pen.
  function swipe(a,b,axis,size,c){
    const at=(p,r)=>p.map((v,i)=>v+(axis===i?r*size:0))
    quad(at(a,-.5),at(a,.5),at(b,.13),at(b,-.13),c)
  }
  let height
  if(kind==='bowl'){
  const bx=0,bz=0,rx=length/2,rz=w/2
  const rings=[[0,.01],[.12,.01],[.24,.01],[.36,.01]];
  for(let i=1;i<=14;i++){
    const a=i*Math.PI/28;rings.push([.36+.33*Math.sin(a),.01+.93*(1-Math.cos(a))]);
  }
  rings.push([.71,.94],[.789,.94],[.815,.94]);
  for(let i=1;i<=12;i++){
    const t=i/12;rings.push([.815+.185*t,.94*(1-t)*(1-t)]);
  }
  const ringPoint=([r,y],a)=>point(bx+rx*r*Math.cos(a),bz+rz*r*Math.sin(a),y);
  const sectors=96;
  for(let j=0;j<sectors;j++){
    const a=j*TAU/sectors,b=(j+1)*TAU/sectors;
    for(let i=1;i<rings.length;i++){
      const prev=rings[i-1],next=rings[i];
      const shade=prev[0]<.69?'#d8c1af':prev[0]<.71?slate:prev[0]<.789?concrete:prev[0]<.815?blue:'#c7856c';
      const light=.93+.07*Math.cos(a)*Math.min(1,Math.abs(next[1]-prev[1])*13);
      const from=ringPoint(prev,a),to=ringPoint(next,a),end=ringPoint(next,b),last=ringPoint(prev,b)
      quad(from,to,end,last,new THREE.Color(shade).multiplyScalar(light))
      // Loose broken coping line and chalk ticks across the level rim.
      if(prev[0]===.71&&j%13!==0){
        const tick=j%17<2,lo=tick?.74:.714,hi=tick?.776:.721+(j%5)*.0008
        const q=(r,t)=>ringPoint([r,.945],t)
        quad(q(lo,a),q(hi,a),q(hi-.002,b),q(lo,b),tick?paper:umber)
      }
    }
  }
  function bowlHeight(x,z){
    const u=(x-bx)/rx,v=(z-bz)/rz,r=Math.hypot(u,v);
    if(r>1)return 0;
    // Match the polygonal lip even at its steepest point.
    const step=TAU/sectors,rad=r*Math.cos(((Math.atan2(v,u)+TAU)%step)-step/2)/Math.cos(step/2);
    for(let i=1;i<rings.length;i++){
      const [a,y]=rings[i-1],[b,h]=rings[i];
      if(rad<=b)return y+(h-y)*(rad-a)/(b-a);
    }
    return 0;
  }
  height=bowlHeight
  }else if(kind==='rail'){
  const railAt=(u,h)=>point(u-4.265,0,h)
  for(const u of [3.08,4.19,5.36]){
    const top=1.23-Math.max(0,u-3.35)/3;
    pipe(railAt(u,0),railAt(u,top),.032);
  }
  for(const h of [1.23,.96]){
    pipe(railAt(2.96,h),railAt(3.35,h),.034);
    pipe(railAt(3.35,h),railAt(5.57,h-.74),.034);
  }
  }else{
  const qpR=1.65,qpProf=[];
  for(let i=0;i<=18;i++){
    const a=i*Math.PI/36;qpProf.push([qpR*Math.sin(a),1.14*(1-Math.cos(a))]);
  }
  qpProf.push([2.16,1.14],[3.18,0]);
  const stairs=[[0,0],[1.9,.7],[3.35,.7]];
  for(let i=0;i<5;i++){
    const u=3.35+i*.42;stairs.push([u,(4-i)*.14],[u+.42,(4-i)*.14]);
  }

    const [profile,paint]={
      qp:[qpProf,'#bf7158'],
      kicker:[[[0,0],[1.95,.54],[1.95,0]],'#d5aa8c'],
      stairs:[stairs,'#c7a994'],
      bank:[[[0,0],[1.9,.7],[3.35,.7],[5.45,0]],'#c18b76'],
      hubba:[[[0,0],[1.9,.92],[3.35,.92],[5.45,.22],[5.45,0]],'#b47d67'],
      ledge:[[[0,0],[0,.32],[1,.32],[2,.32],[3,.32],[4,.32],[5,.32],[5,0]],concrete]
    }[kind]
    const L=profile[profile.length-1][0],n=Math.ceil(w/.42);

    for(let i=1;i<profile.length;i++){
      const [a,y]=profile[i-1],[b,h]=profile[i],rise=b===a;
      const tint=rise?'#9a8172':y===h?concrete:paint;
      const shade=new THREE.Color(tint).multiplyScalar(1-.14*Math.min(1,Math.abs(h-y)/Math.max(.001,b-a)));
      for(let j=0;j<n;j++){
        const l=w*(j/n-.5),r=w*((j+1)/n-.5);
        quad(at(a,l,y),at(b,l,h),at(b,r,h),at(a,r,y),shade);
        if(kind==='qp'&&i===18||kind==='kicker'&&i===1||kind==='stairs'&&rise&&h>0||(kind==='ledge'||kind==='hubba')&&i===1)
          pipe(at(b,l,h+.012),at(b,r,h+.012),kind==='stairs'?.016:.04);
      }
      if(h>.1&&b-a>.28){
        // Edge wear follows each slope; break the longer strokes near the end.
        const top=(u,z)=>at(a+(b-a)*u,z,y+(h-y)*u+.005)
        for(const s of [-1,1]){
          const z=s*(w*.5-.068)
          swipe(top(.09,z),top(.71,z),2,.035,slate)
          swipe(top(.77,z),top(.96,z),2,.019,slate)
        }
      }
      if(!rise)for(const v of [-w/2,w/2]){
        quad(at(a,v,-.012),at(a,v,y),at(b,v,h),at(b,v,-.012),kind==='qp'?'#a65b48':'#ac8a7a');
        // Roll a short bone-colored stripe and two worn flecks onto the
        // painted side, below the coping. Never change the ride profile.
        if(Math.min(y,h)>.2&&b-a>.35){
          const z=v+Math.sign(v)*.004
          const side=(t,d)=>at(a+(b-a)*t,z,y+(h-y)*t-d)
          swipe(side(.03,.085),side(.64,.089),1,.039,umber)
          swipe(side(.71,.09),side(.93,.086),1,.024,umber)
          if(i===1||kind==='qp'||kind==='stairs'||kind==='bank'||kind==='hubba'||(kind==='ledge'&&i===3)){
            swipe(side(.16,.145),side(.31,.147),1,.048,paper)
            swipe(side(.25,.18),side(.35,.178),1,.024,paper)
          }
        }
        if(kind!=='qp'||i>18)pipe(at(a,v,y),at(b,v,h),.023);
      }
    }

    height=x=>{
      const u=x+L/2
      for(let i=1;i<profile.length;i++){
        const [a,h]=profile[i-1],[b,k]=profile[i]
        if(b>a&&u<=b)return h+(k-h)*(u-a)/(b-a)
      }
      return 0
    }
  }
  const metal=[];
  for(const [a,b,r] of pipes){
    const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b),axis=to.clone().sub(from);
    const side=new THREE.Vector3().crossVectors(axis,Math.abs(axis.y)>.99*axis.length()?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0)).normalize();
    const up=new THREE.Vector3().crossVectors(side,axis).normalize();
    const edge=(p,i)=>p.clone().addScaledVector(side,r*Math.cos(i*TAU/8)).addScaledVector(up,r*Math.sin(i*TAU/8)).toArray();
    for(let i=0;i<8;i++){
      const strip=(u,v,c)=>metal.push([[edge(u,i),edge(v,i),edge(v,i+1),edge(u,i+1)],c])
      const tint=i===1?paper:i<4?steel:'#354549'
      // Short enamel collars at the rail uprights.
      if(kind==='rail'&&a[1]===0){
        const low=from.clone().lerp(to,.15),high=from.clone().lerp(to,.23)
        strip(from,low,tint);strip(low,high,i<4?paintKit.yellow:clay);strip(high,to,tint)
      }else strip(from,to,tint)
    }
  }

  const model=new THREE.Group()
  for(const surface of [faces,metal]){
    if(!surface.length)continue
    // Reuse corners on adjoining faces of the same color. The editor
    // still owns the positions for this individual ramp's grade changes.
    const positions=[],colors=[],uv=[],indices=[],corners=new Map()
    for(const [points,color] of surface){
      const c=new THREE.Color(color)
      const face=points.map(([x,y,z])=>{
        const key=[x,y,z,c.r,c.g,c.b].join('/')
        if(corners.has(key))return corners.get(key)
        const index=positions.length/3
        corners.set(key,index)
        positions.push(x*56,y*56,z*56)
        colors.push(Math.round(c.r*255),Math.round(c.g*255),Math.round(c.b*255))
        if(surface===faces)uv.push(x/3,z/3)
        return index
      })
      indices.push(face[0],face[1],face[2])
      if(face[0]!==face[3])indices.push(face[0],face[2],face[3])
    }
    const geo=new THREE.BufferGeometry()
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
    geo.setIndex(indices)
    geo.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(colors),3,true))
    if(uv.length)geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    const material=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,map:surface===faces?opt.skateTexture||null:null})
    const mesh=new THREE.Mesh(geo,material)
    mesh.userData.seeFlat=true;model.add(mesh)
  }
  model.userData.skateHeight=height
  return model
}
// One painted panel for both sides and a separate rear sign. Draw at print
// resolution once so the script and waffle lines stay clean in motion.
function softierSign(T,rear){
 const w=rear?111:136,h=90
 const canvas=document.createElement('canvas')
 canvas.width=w*6;canvas.height=h*6
 const g=canvas.getContext('2d'),milk='#fff5dc',berry='#cc423c',blue='#235e87',sky='#8bc9cf',ink='#352620'
 g.scale(6,6);g.lineCap='round';g.lineJoin='round'
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function path(d,c,b=0,edge=ink){
  const p=new Path2D(d)
  if(c){g.fillStyle=c;g.fill(p)}
  if(b){g.strokeStyle=edge;g.lineWidth=b;g.stroke(p)}
 }
 function dot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
 function star(x,y,s,c){
  g.save();g.translate(x,y);g.scale(s,s)
  path('M0 -5 Q.6 -.8 4 0 Q.6 .6 0 5 Q-.8 .5 -4 0 Q-.5 -.8 0 -5',c)
  g.restore()
 }
 box(0,0,w,h,milk)
 box(0,0,w,2.3,blue);box(0,1.9,w,1.2,sky)
 box(0,84,w,1.6,berry);box(0,87,w,3,blue)
 // Hand-painted brush lettering with a rising baseline.
 g.save();g.translate(w/2,14);g.rotate(-.04);g.transform(1,0,-.19,1,0,0)
 g.scale(rear?.94:1.06,.86);g.translate(-48,-7)
 // Separate the round lower-case s strokes from the lead-in.
 const miss='M0 6Q-1 1 4 1L4 15L11 1L11 14L18 1Q15 23 22 8L22 13Q23 16 27 9 M31 8C26 6 25 10 29 11Q34 14 26 14 M39 8C34 6 33 10 37 11Q42 14 34 14'
 const soft='M54 5C59 -3 40 1 50 7C65 16 41 19 45 11 M65 9C61 4 56 14 61 14C64 14 66 10 63 8Q68 11 70 6C77 -5 66 -1 69 15Q69 23 66 19L69 10 M67 8L80 7 M77 3Q73 20 82 9L82 13Q83 16 86 12Q93 10 89 8C85 7 83 17 92 13L94 8L94 14Q95 7 99 8'
 for(const d of [miss,soft]){
  g.save();g.translate(.3,.8);path(d,null,2.9,'#efb492');g.restore()
  path(d,null,2.35,berry)
 }
 dot(22,4.1,1.55,berry);dot(82,4.1,1.55,berry)
 g.restore()
 // Miss Softier wears a strawberry bow in a soft-serve pompadour.
 g.save();g.translate(rear?w/2:32,54);g.scale(.87,.87)
 for(const s of [-1,1]){
  star(22*s,-9*s,1.15,blue);star(26*s,-9*s+8,.64,berry)
 }
 path('M-12 6L-2 29Q0 32 2 29L12 6Z','#efa950',1.7)
 for(const s of [-1,1]){
  g.save();g.scale(s,1);path('M-8 14L2 24 M-7 10L5 21 M-1 8L8 16',null,.95,'#a95f33');g.restore()
 }
 path('M-14 -8Q-18 -15 -7 -19Q2 -22 -1 -30Q13 -27 10 -20Q19 -17 15 -9C24 -3 20 9 11 10Q4 14 -3 11C-17 15 -26 1 -14 -8Z','#fffbec',2.1)
 path('M-14 -8Q2 -9 10 -16 M-7 -16Q6 -18 8 -23',null,1.6,'#dca457')
 for(const s of [-1,1]){
  dot(s*6,-.7,1.95,ink);dot(s*11,3,2.25,'#ef9480')
  path('M'+s*6+' -1l'+s*2.6+' -2.2',null,1.1)
 }
 path('M-3 4Q0 8 4 3.3',null,1.7)
 path('M-13 -13Q-26 -23 -22 -7L-13 -10Q-4 -3 -5 -10Q-5 -19 -13 -13Z',berry,1.4)
 dot(-13,-11.5,2.9,ink);dot(-13,-11.5,1.85,berry)
 g.restore()
 if(rear){
  for(const x of [6,w-21]){
   for(let j=0;j<4;j++)box(x,64+j*3,15,1.35,blue)
   dot(x+7,34,3.3,berry);dot(x+6,33,1,milk)
  }
 }else{
  // Service hatch, sliding glass, striped shade and a tiny illustrated menu.
  box(62,31,67,36,ink);box(64,33,63,32,'#34464a')
  box(64,33,31,32,sky);box(94,33,2,32,ink)
  path('M66 60L79 34H86L72 60ZM76 60L89 34H92L79 60Z','#cce3da')
  for(let i=0;i<3;i++){
   const x=99+8*i;box(x,57,6,8,milk);box(x-.5,56,7,2,berry)
  }
  for(let i=0;i<9;i++){
   const c=i%2?milk:berry,x=60+8*i
   box(x,29,8,9,c);dot(x+4,38,4,c)
  }
  g.fillStyle=blue;g.font='900 7px Arial, sans-serif';g.textAlign='center'
  g.fillText('CONES   •   SHAKES',96,80,68)
 }
 const map=new T.CanvasTexture(canvas);map.anisotropy=4
 return new T.MeshBasicMaterial({map})
}
function drawBinAssembly(q,p){
 const {iron,ink,pine,stone,paper,pi,sides,drum,board,rounded,bar,tube,hoop,word}=p
 const label=({clean:'KEEP NYC CLEAN',number:'32',recycle:'RECYCLE',landfill:'LANDFILL'})[q.label]
 function liner(y,r){
  if(q.liner==='bag'){
   hoop(0,y,0,r,1.4,ink,true)
   hoop(0,y+.9,0,r-.4,.55,iron,true)
  }
 }
 switch(q.body){
   case 'cart':{
    const color=q.lid==='blue'?'#3862a0':q.lid==='pine'?pine:'#454c47',lip=q.lid==='blue'?'#557fba':q.lid==='pine'?iron:'#606861'
    for(const a of sides)bar([13*a,5,-12],[18*a,5,-12],5,ink,5,.5,14)
    board(0,25,0,31,42,25,color)
    for(const a of sides)board(11*a,23,13,7,41,5,color,0,.45)
    tube([-8,23,14],[8,23,14],1.15,stone,.32)
    board(0,40,13,32,13,6,color,0,.45)
    board(0,47,0,36,3,34,ink,0,0)
    rounded(0,50,0,38,5,35,1.8,lip)
    board(0,53,0,30,2,26,color,0,.5)
    tube([-17,50,-18],[17,50,-18],1.7,color)
    if(q.label==='recycle'){
     const a=[[0,45,16.5],[5,38,16.5],[-5,38,16.5]]
     for(let i=0;i<3;i++){
      const p=a[i],q=a[(i+1)%3],at=t=>p.map((v,j)=>v+(q[j]-v)*t)
      bar(at(.06),at(.64),.53,paper);bar(at(.52),at(.91),1.35,paper,.03)
     }
     word('RECYCLE',0,35,16.6,2.2,paper)
    }else if(label)word(label,0,40,16.5,q.label==='number'?6:Math.min(3,24/label.length),paper)
    break
   }
   case 'steel':{
    const rim=q.lid==='blue'?'#368abe':q.lid==='pine'?pine:'#35393e',metal='#a4b3b8',shadow='#434d54'
    drum(0,0,0,3,16,shadow,17)
    drum(0,0,3,48,16,metal,19,.7,32)
    drum(0,0,51,10,19.3,rim,20,.75,32)
    drum(0,0,61,.35,17,ink,17,0)
    board(0,61.6,-5,33,1.5,8,rim,.16,.35)
    for(let i=0;i<32;i++){
     const a=i*pi/16
     for(let j=0;j<6;j++){
      const pt=y=>[(16.12+(y-3)/16)*Math.sin(a),y,(16.12+(y-3)/16)*Math.cos(a)]
      bar(pt(6+j*6),pt(10+j*6),.44,shadow,.44,0,4)
     }
    }
    liner(61,18)
    board(0,46,18.8,18,6,1,pine,0,.32)
    word('NYC',0,46,19.5,3.7,paper)
    if(label)word(label,0,56,20,label.length>9?2.6:3.6,paper,.8)
    break
   }
   case 'wire':{
    drum(0,0,0,4,16,pine,16)
    drum(0,0,4,1,15,ink)
    const pt=(i,t)=>[(15+5*t)*Math.sin(i*pi/16),4+t*45,(15+5*t)*Math.cos(i*pi/16)]
    for(let i=0;i<32;i++){
     if(i%4===0)bar(pt(i,0),pt(i,1),.98,pine)
     for(const dir of sides)for(let j=0;j<6;j++)
      bar(pt(i+j*dir,j/6),pt(i+(j+1)*dir,(j+1)/6),.28,'#375549',.28,0,3)
    }
    hoop(0,26,0,17.6,.56,pine,true)
    drum(0,0,48,9,20,q.lid==='pine'?pine:q.lid==='blue'?'#368abe':'#35393e',21)
    hoop(0,57,0,21,1.1,iron,true)
    drum(0,0,57,.25,19,'#223932',19,0)
    liner(57,20)
    if(label)word(label,0,52.5,21.2,2.6,paper,.71)
    break
   }
 }
}
function drawSignAssembly(q,p){
 const {T,sides,shape,ivory,opt,board,drum,dot,word,stroke,iron,pine,paper,ink,face,mount}=p
 const faces=q.faces.filter(o=>o.face!=='off')
 const original=streetKit.fixturePresets[q.profile]?.kind==='signs'?streetKit.fixturePresets[q.profile]:null
 const edge='#b9c4af',enamel='#176557'
 const height=Math.max(({standard:145,tall:191,street:172,decorative:177,transit:184})[q.pole]||145,...faces.map(o=>o.y+8))
 const r=q.pole==='standard'?2.5:3
 if(!q.part||q.part==='pole'){
  if(original&&q.pole===original.pole&&height<=(q.pole==='transit'?184:q.profile==='post'?172:177)&&q.pole!=='standard'){
   if(q.pole==='transit'){
    drum(0,0,0,6,9,pine);drum(0,0,6,178,3,iron)
   }else if(q.profile==='streetPair'){
    drum(0,0,0,177,3.2,iron);drum(0,0,0,8,6,iron);drum(0,0,175,4,4,edge)
   }else{
    drum(0,0,0,172,3,iron);drum(0,0,0,9,7,pine);dot(0,172,0,3.3,iron)
   }
  }else{
   drum(0,0,0,height,r,iron)
   drum(0,0,0,6,q.pole==='transit'?9:6,pine)
   if(q.pole==='decorative'){
    drum(0,0,6,23,7,iron,4);drum(0,0,27,4,6,pine);dot(0,height,0,5,pine)
   }else if(q.pole==='street')dot(0,height,0,3.3,iron)
  }
 }
 if(q.part==='pole')return
 for(const o of faces){
  const index=q.faces.indexOf(o)
  if(o.face==='street'&&q.profile==='post'&&index<2){
   const text=(q===original&&(index?opt.avenue:opt.street))||o.text||(index?'7 AV':'UNION ST')
   mount(o.angle,0,0,()=>{
    board(0,o.y,4,index?73:103,index?22:23,4,pine)
    word(text,0,o.y,6.6,Math.min(10,(index?62:83)/text.length),paper)
   })
   continue
  }
  if(o.face==='street'&&q.profile==='streetPair'&&index<2&&o.text===original.faces[index].text){
   const avenue=index===0,y=o.y,len=avenue?63:99,mid=3+len/2
   mount(o.angle-original.faces[index].angle,0,0,()=>{
     const point=(x,y,z)=>avenue?[z,y,x]:[x,y,z]
     const plate=(x,y,w,h,d,color,outline)=>shape(b=>new T.BoxGeometry((avenue?d:w)+2*b,h+2*b,(avenue?w:d)+2*b).translate(...point(x,y,0)),color,outline)
     plate(mid,y,len,24,2.6,edge,1)
     plate(mid,y,len-2.6,21.6,3.1,enamel,0)
     plate(4,y,5,25,7,iron,.6)
     for(const dy of [-8,8])drum(0,0,y+dy,2,4.1,edge)
     for(const side of sides){
      const face=([x,v,z])=>point(mid+x*side*(avenue?-1:1),v,side*z)
      if(avenue){
       word('6',-10,y,2.1,15,ivory,1,.87,face)
       word('AV',10,y+2,2.1,9,ivory,.94,.86,face)
      }else{
       word('PRESIDENT',0,y+3.85,2.1,9.2,ivory,.94,.84,face)
       word('STREET',0,y-6.7,2.1,4.9,ivory,.91,.84,face)
      }
     }
   })
   continue
  }
  // Rotate around the shaft, with a small stand-off for the plate.
  // Transit plates sit directly against the pole, including when a kit
  // swaps the badge onto a thinner standard shaft.
  const offset=o.face==='bus'?(r===2.5?-.35:0):original&&o.face===original.faces[index]?.face?0:1
  mount(o.angle,o.y-(o.face==='bus'?176:135),offset,()=>{
   if(o.face==='street'){
    const name=fixtureText(o.text)||'7 AV'
    const w=Math.max(52,Math.min(128,name.length*9+14))
    const mid=4+w/2
    board(mid,135,-1,w,23,3,pine)
    board(4,135,-1,6,24,7,iron)
    for(const side of [-1,1])word(name,0,135,2,Math.min(10,(w-7)/(1.1*name.length)),paper,1,.69,([x,y,z])=>[mid+x*side,y,-1+z*side])
   }else if(o.face==='arrow'){
    board(0,135,4,60,23,3,paper)
    stroke([[-22,135,6],[20,135,6]],4,ink)
    stroke([[11,143,6],[21,135,6],[11,127,6]],4,ink)
   }else if(o.face==='parking'){
    board(0,135,4,44,45,3,paper)
    word('P',0,144,6,13,pine)
    word(fixtureText(o.text).slice(0,7)||'2 HR',0,127,6,6,pine,.8)
   }else face(o.face)
  })
 }
}
function drawSignalAssembly(q,p){
 const {T,board,bar,drum,disc,word,stroke,tube,shape,rounded,iron,pine,paper,ink,red,yellow,green,stone,pi,opt}=p
 const pole=opt.mast===false&&q.shortPole?q.shortPole:q.pole
 const metal='#788184',shell=q.head==='walk'?'#db942e':'#e39930'
 const offset=pole==='mast'?-289:0,y0=offset?279:195
 if(pole==='crossing'){
  drum(0,0,0,170,4.3,pine);drum(0,0,0,13,7,iron)
  for(const y of [100,154]){
   drum(0,0,y-2,4,5.6,stone)
   tube([5,y,0],[48,y,0],2.4,shell)
  }
 }else{
  drum(0,0,0,8,13,iron);drum(0,0,8,19,11,metal,7)
  drum(0,0,27,offset?346:123,5.4,metal,3.8)
  if(offset){
   const arm=t=>[offset*t,286+94*t-43*t*t,0]
   for(let j=0;j<9;j++)tube(arm(j/9),arm((j+1)/9),3.5-j*.14,metal,.65)
   tube([0,367,0],arm(.96),.84,iron,.3)
   for(const y of [282,361])drum(0,0,y,8,6,iron)
   tube(arm(1),[offset,y0+42,0],3,metal)
   board(0,255,6,55,14,2,pine)
   word(opt.avenue||'8 AVE',0,255,7.5,8,paper)
   board(0,230,6,54,14,2,ink)
   word('ONE WAY',-5,230,7.5,6,paper)
   stroke([[13,230,8],[22,230,8],[18,234,8],[22,230,8],[18,226,8]],1.25,paper)
  }
 }
 if(q.head==='walk'){
  const walk=opt.live?'#fefcef':paper,hand='#ff633b'
  rounded(34,127,0,51,50,16,4,shell)
  rounded(34,127,8,46,45,3,3,'#252a2e',.5)
  for(const x of [14,54])for(const y of [108,146])disc(x,y,10,.65,stone,.6,0)
  if(opt.live||!opt.stop){
   disc(36,140,10,3.5,walk,1,0)
   stroke([[24,128,10],[26,133,10],[34,135,10],[39,129,10],[45,126,10]],2.3,walk)
   bar([34,135,10],[31,124,10],3,walk)
   stroke([[21,112,10],[31,125,10],[37,121,10],[41,112,10]],2.95,walk)
  }
  if(opt.live||opt.stop){
   board(32,124,10,15,12,1,hand,0,0)
   board(32,116,10,11,6,1,hand,0,0)
   for(let i=0;i<4;i++)bar([26+4*i,129,10],[26+4*i,[137,141,143,140][i],10],1.48,hand)
   bar([37,121,10],[46,132,10],2.2,hand)
  }
 }else{
  rounded(offset,y0,0,33,90,24,4,shell)
  board(offset,y0,12,28,84,2,'#34383a')
  for(let i=0;i<3;i++){
   const y=y0+27-27*i
   disc(offset,y,14,12,iron,3);disc(offset,y,16,9,opt.live?['#ee3938','#ffc132','#54cc80'][i]:[red,yellow,green][i])
   shape(a=>new T.CylinderGeometry(12+a,12+a,14+2*a,16,1,true,-pi/2,pi).rotateX(-pi/2).translate(offset,y,21),shell,.7)
  }
 }
}
function drawLightAssembly(q,p){
 const {T,V,arc,pi,dot,drum,shape,tube,board,stroke,word,iron,paper,pine,sun,denim,lightHead,mount}=p
 const h=q.height,profile=q.profile&&streetKit.fixturePresets[q.profile],black='#2a3934'
 const nativePole=profile&&q.pole===profile.pole&&h===profile.height
 if(q.base==='stepped'){
  drum(0,0,0,6,12,pine);drum(0,0,6,30,9,pine,7);drum(0,0,35,4,9,iron)
 }else if(profile&&q.base==='turned'){
  drum(0,0,1,6,13,pine);drum(0,0,7,32,9,iron,6)
 }else if(profile&&q.base==='park'){
  for(const [y,len,r,t] of [[-4,9,10,10],[5,24,7,5],[29,4,7,7]])drum(0,0,y,len,r,black,t,.45,9)
 }else if(q.base==='turned'){
  drum(0,0,0,7,13,pine);drum(0,0,7,32,9,iron,6);drum(0,0,38,4,7,iron)
 }else{
  drum(0,0,0,9,10,iron);drum(0,0,9,26,7,iron,5);drum(0,0,35,4,7,iron)
 }
 const color=q.pole==='green'?pine:iron,r=q.pole==='park'?2.5:q.pole==='green'?4:3.2
 if(nativePole&&q.pole==='green'){
  drum(0,0,39,130,4,pine,3)
  for(const y of [38,46,151,160])drum(0,0,y,4,7,iron)
 }else if(nativePole&&q.pole==='park'){
  drum(0,0,33,147,2.5,black,1.9,.45,9);drum(0,0,180,5,4,black,3,.45,9)
  dot(0,187,0,3.5,black)
 }else if(nativePole)drum(0,0,37,143,3.2,iron)
 else{
  drum(0,0,38,h-36,r,color,Math.min(r,3))
  for(const y of [44,h-9])drum(0,0,y,3,6,iron)
 }
 if(q.banner!=='off'){
  const s=q.banner==='left'?-1:1
  for(const y of [78,137])tube([0,y,0],[44*s,y,0],1.6,iron)
  board(24*s,107.5,0,34,58,2,denim)
  for(const side of [-1,1]){
   const points=Array.from({length:11},(_,i)=>{
    const a=i*Math.PI/5,R=i%2?6:14
    return [24*s+R*Math.sin(a),107+R*Math.cos(a),side*1.4]
   })
   stroke(points,2.5,sun)
  }
 }
 const pendant=q.head==='lamp'||q.head==='parkLight'
 const reach=q.arm==='off'?0:q.arm==='curve'?45:59
 const joint=pendant?h-12:h
 mount(q.angle,0,0,()=>{
  if(profile&&q.arm==='curve'){
   const curve=new T.CubicBezierCurve3(V(0,h,0),V(0,h+41,0),V(42,h+37,0),V(45,h+12,0))
   shape(a=>new T.TubeGeometry(curve,22,3.2+a,9,false),iron,1.2)
  }else if(profile&&q.arm==='straight'&&pendant){
   tube([0,h,0],[62,h,0],1.65,black,.4)
   tube([59,h,0],[59,h-12,0],1.2,black,.3)
   arc(18,h-18,0,17,pi*.5,pi,1.2,black)
  }else if(q.arm==='curve'){
   const path=new T.CubicBezierCurve3(V(0,h,0),V(0,h+40,0),V(reach,h+34,0),V(reach,h+12,0))
   shape(a=>new T.TubeGeometry(path,14,3+a,8,false),iron,1)
  }else if(q.arm==='straight'){
   tube([0,h,0],[reach,h,0],2.6,iron)
   tube([0,h-21,0],[23,h,0],1.55,iron)
   if(pendant)tube([reach,h,0],[reach,joint,0],1.6,iron)
  }
 })
 const y=q.arm==='curve'?h+12:pendant?joint:h
 const [ox,oy]=q.head==='lamp'?[45,191]:q.head==='parkLight'?[59,163]:[0,164]
 mount(q.angle,y-oy,0,()=>lightHead(q.head),reach-ox)
 if(!nativePole||q.profile!==p.id)return {r,height:h-36}
}
function drawFenceAssembly(id,q,p){
 const {T,add,shape,stroke,disc,outline,sides,opt,board,bar,drum,dot,tube,iron,sand,stone,brown,ink}=p
 // Preserve authored panels, marker strokes and ground fittings. Gates use
 // the split-span module below so their posts frame a real central section.
 const stock=streetKit.fixturePresets[id]
 const end=x=>q.ends==='both'||(x<0?q.ends==='left':q.ends==='right')
 if(q.profile===id&&q.gate==='off'&&q.panel===stock.panel&&q.post===stock.post&&q.cap===stock.cap){
  switch(q.panel){
   case 'stone':{
    // Each end has a complete post so removing a neighbor never leaves a raw end.
    const face='#ecd4ab',lit='#fae9c8',shade='#b49366',edge='#664e39'
    const beam=(x,y,z,w,h,d,c)=>board(x,y,z,w,h,d,c,0,0)
    const spindle=new T.LatheGeometry([[.041,.11],[.039,.15],[.056,.20],[.051,.24],[.027,.31],[.025,.368],[.047,.401],[.047,.43]].map(([r,y])=>new T.Vector2(56*r,56*y)),7)
    for(const x of [-36,36]){
     if(!end(x))continue
     const stone=(y,w,h,c)=>beam(x,y*56,0,w*56,h*56,w*56,c)
     stone(.036,.258,.144,face)
     stone(.111,.252,.018,shade)
     stone(.289,.196,.35,face)
     stone(.453,.223,.035,shade)
     stone(.479,.268,.023,edge)
     stone(.524,.272,.068,lit)
     stone(.573,.126,.033,shade)
     add(new T.SphereGeometry(4.704,10,7).translate(x,36.96,0),lit)
     for(const side of [-1,1]){
      beam(x,15.9,side*5.6,7.78,14.78,.5,shade)
      beam(x,15.62,side*5.94,6.72,13.61,.5,face)
      beam(x+side*5.66,15.9,0,.5,14.78,7.78,shade)
      beam(x+side*5.94,15.62,0,.5,13.61,6.72,face)
     }
    }
    const rail=(y,h,d,c)=>beam(0,y*56,0,62,h*56,d*56,c)
    rail(.036,.154,.16,face)
    rail(.117,.014,.165,shade)
    rail(.414,.023,.14,edge)
    rail(.453,.06,.158,face)
    rail(.49,.018,.168,lit)
    for(let i=0;i<6;i++)add(spindle.clone().translate((i-2.5)*10.13,0,0),i%2?face:'#e4c89b')
    spindle.dispose()
    return
   }
   case 'wood':{
    // Offset the boards toward the street so the rear framing fits inside
    // the collision slab. Both sides of every plank are solid geometry.
    const grain='#bc895e',knotInk='#946142'
    for(const [i,{x,top,clip,color,knot,offset}] of streetKit.cedarBoards.entries()){
     shape(edge=>{
      const a=5,b=top,plank=new T.Shape()
      plank.moveTo(-a,-edge);plank.lineTo(-a,b-clip);plank.lineTo(-a+clip,b)
      plank.lineTo(a-clip,b);plank.lineTo(a,b-clip);plank.lineTo(a,-edge);plank.closePath()
      return new T.ExtrudeGeometry(plank,{depth:2.5+2*edge,bevelEnabled:false}).translate(x,0,1.4-edge)
     },color,0)
     // Joined planks, with ink only along the outside silhouette.
     stroke([[x-5,top-clip,2.65],[x-5+clip,top,2.65],[x+5-clip,top,2.65],[x+5,top-clip,2.65]],.82)
     for(const z of [3.94,1.36]){
      const y=8+(i*29)%78
      stroke([[x-3,y,z],[x-2.8,y+9,z],[x-3.1,y+26,z]],.39,grain)
      stroke([[x+2.9,top-5,z],[x+2.7,top-14-i%8,z]],.44,'#f1cf9c')
      if(knot){
       const u=x+offset
       add(new T.CircleGeometry(1,8).scale(1.05,1.72,1).rotateY(z<2?Math.PI:0).translate(u,knot,z),knotInk)
       stroke([[u,knot-6,z],[u-1.8,knot-1,z],[u-1.7,knot+1,z],[u,knot+5,z]],.43,grain)
      }
     }
    }
    for(const x of [-85,85])stroke([[x,0,2.65],[x,125,2.65]],.82)
    for(const y of [12,63,114]){
     board(0,y,-.26,169.6,6.4,3.3,'#c99a68',0,.95)
     board(0,y+2.25,-1.98,169,.7,.16,'#eac28b',0,0)
     for(const x of [-71,-32,13,52])board(x,y-.8,-1.99,12+4*Math.sin(x),.52,.16,grain,0,0)
    }
    for(const x of [-81,81]){
     if(!end(x))continue
     board(x,61,-1.23,7.2,122,5.3,'#d6ab75',0,.97)
     for(const y of [12,63,114])add(new T.CircleGeometry(.83,8).rotateY(Math.PI).translate(x,y,-3.96),iron)
    }
    return
   }
   case 'wire':case 'torn':{
    const zinc='#718985',light='#b5c5b8',band='#485958'
    streetKit.chainGap((a,b,r,c)=>bar(a,b,r,c,r,0,5),q.panel==='torn')
    tube([-108,114,0],[108,114,0],2.1,zinc,1.1)
    tube([-105,115.9,.6],[105,115.9,.6],.42,light,0)
    for(const x of [-84,-36,12,60,96])tube([x-1,114,0],[x+1,114,0],2.55,band,.43)
    for(const s of sides){
     if(!end(s))continue
     const x=s*108
     drum(x,0,0,117,2.78,zinc,2.78,1.1,10)
     drum(x,0,0,7,3.3,band,3.22,.7,10)
     drum(x,0,116,3.5,3.38,light,2.4,.8,10)
     for(const y of [3,30.6,85.8,113.4]){
      drum(x,0,y-1.4,2.8,3.26,band,3.26,.7,10)
      board(x-s*3.1,y,0,3.4,2.5,2.8,zinc,0,.58)
     }
     for(const z of sides){
      tube([x-1,8,z*2.45],[x-1,111,z*2.45],.39,light,0)
      for(const y of [30.6,85.8])disc(x-s*3.6,y,z*1.6,.84,light,.7,.35)
     }
    }
    return
   }
   case 'iron':{
    if(q.ends!=='both')break
    const design=globalThis.castArt?.fence
    // Counter the panel's X stretch around each post. Both sides of the
    // footprint then use depth units, including short perpendicular returns.
    const footScale=opt.footScale??1
    if(design){
     for(const {ball,r,color,pts,fill,width,stroke} of design){
      if(ball){
       const [sx,sy,sz]=opt.capScale||[1,1,1]
       shape(()=>new T.SphereGeometry(r,10,7).scale(sx,sy,sz).translate(...ball),color,0)
       continue
      }
      if(fill!=='none'&&pts.length>=3){
       const xs=[...new Set(pts.map(p=>p[0]))],ys=[...new Set(pts.map(p=>p[1]))]
       if(xs.length===2&&ys.length===2&&Math.min(...ys)<1&&pts.length>=4){
        const size=Math.abs(xs[1]-xs[0])
        board((xs[1]+xs[0])/2,(ys[1]+ys[0])/2,0,size*footScale,Math.abs(ys[1]-ys[0]),size,fill,0,0)
       }else{
        const face=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
        outline(face,0,0,0,Math.min(...ys)<1?17:3,fill,0)
       }
      }
      if(width)for(let i=1;i<pts.length;i++)tube(pts[i-1],pts[i],width/2,stroke,0)
     }

     return
    }
    const finish='#404d46'
    for(let x=-66;x<=66;x+=12){
     tube([x,0,0],[x,63,0],1.15,finish,0)
     dot(x,63,0,3,finish,0)
    }
    for(const y of [4,58])tube([-66,y,0],[66,y,0],1.5,finish,0)
    for(const x of sides)board(x*66,2,0,9*footScale,4,9,finish,0,0)
    return
   }
  }
 }
 const [w,h]=id==='fence'?[132,63]:id==='stoneFence'?[72,42]:[streetKit.defs[id].w,streetKit.defs[id].h]
 const edge=w/2-4,H=h-6,colors={wood:brown,stone:sand,iron,wire:'#718985'}
 const {umber,clay}=streetKit.colors(p.opt.tone??3)
 const post=q.post==='wood'?umber:colors[q.post]||iron,panel=id==='chainGap'?'torn':q.panel
 const paint=colors[panel]||colors.wire
 for(const s of [-1,1]){
  if(q.ends==='left'&&s>0||q.ends==='right'&&s<0)continue
  const x=edge*s
  if(q.post==='wire')drum(x,0,0,H,3,post,3,0,8)
  else board(x,H/2,0,7,H,7,post)
  board(x,3,0,9,6,9,post)
  if(q.cap==='ball')dot(x,H+2,0,4,post)
  if(q.cap==='flat')board(x,H+1,0,9,3,9,post)
  if(q.cap==='tiered'){board(x,H,0,10,3,10,post);board(x,H+3,0,7,3,7,q.post==='wood'?clay:post)}
 }
 if(panel==='torn'){
  streetKit.chainGap((a,b,r,c)=>bar(a,b,r,c,r,0,5),true)
  tube([-edge,H,0],[edge,H,0],2.1,paint)
  return
 }
 const gate=q.gate!=='off',g=Math.min(edge*.48,32)
 function section(l,r){
  const mid=(l+r)/2,span=r-l
  for(const y of [6,H-4])board(mid,y,0,span,panel==='stone'?6:3,4,paint)
  const n=Math.max(2,Math.round(span/(panel==='wood'?13:11)))
  if(panel==='wire'){
   for(const sign of [-1,1])for(let t=-H;t<span;t+=15){
    const x1=Math.max(0,t),x2=Math.min(span,t+H-10)
    if(x2<=x1)continue
    const pt=x=>[l+x,sign===1?6+x-t:H-4-x+t,0]
    bar(pt(x1),pt(x2),.53,paint,.53,0,4)
   }
  }else for(let j=0;j<n;j++){
   const x=l+(j+.5)*span/n
   if(panel==='wood'){
    const width=span/n-1.25
    board(x,H/2,2.4,width,H,3,j%3===1?clay:brown)
    board(x-width/2+.5,H/2,4,1,H,.35,umber)
    if(j%3===0)board(x+1,H*.38,4,1,H*.17,.4,umber)
    for(const y of [6,H-4])board(x,y,4.1,1.2,1.2,.6,ink)
   }else if(panel==='stone'){
    drum(x,0,8,H*.38,4,sand,2.3,0,7)
    drum(x,0,8+H*.38,H*.62-14,2.3,stone,3.6,0,7)
   }else{
    board(x,H/2,0,2,H,2,iron)
    dot(x,H,0,2.3,iron,0)
   }
  }
 }
 if(!gate)section(-edge,edge)
 else{
  section(-edge,-g);section(g,edge)
  for(const s of [-1,1])board(g*s,H/2,0,4,H,6,post)
  const hinge=q.gate==='left'?-1:1
  section(-g+3,g-3)
  tube([hinge*(g-3),7,5],[-hinge*(g-3),H-5,5],1.55,post)
  for(const y of [7,H-6])board(hinge*(g-2),y,4.8,8,3,2,ink)
  board(-hinge*(g-3),H*.62,5,10,4,2,ink)
 }
}
function streetModel3(T,id,opt={}){
 if(streetKit.skateParts[id])return skateModel(T,id,opt)
 if(id==='lotCourt')return lotCourtModel(T,opt)
 opt={...streetLook(id,opt.tone),...opt}
 let anchor=null,mountMatrix=null
 const group=new T.Group(),batches=new Map(),V=(...xyz)=>new T.Vector3(...xyz)
 const k=opt.weight??.75,bright=opt.bright,accent=opt.accent!==false
 const ink='#302d29',ivory='#fff4da',wood=bright?'#ef9854':'#d79b70',iron='#536058'
 const red=bright?'#da543d':id==='hydrant'?streetKit.colors(opt.tone).red:'#b5634c'
 const gold=accent?'#ffbf21':wood,leaf=bright?'#41996a':'#859e69',dark=bright?'#29785a':'#6c885c'
 // Only an explicit asset study can request a second, expanded mesh.
 // Keep the original weight for lettering and hand-drawn details.
 const shell=opt.studyOutlines?k:0
 const add=(geo,color,back=false)=>{
  if(mountMatrix)geo.applyMatrix4(mountMatrix)
  const key=color+back+(anchor?.name||"")
  if(!batches.has(key))batches.set(key,{color,back,p:[],anchor})
  const arr=batches.get(key).p,v=geo.attributes.position
  if(typeof detailControl!=='undefined')detailControl.record(batches.get(key),geo,arr.length/3)
  for(let i=0;i<(geo.index||v).count;i++){
   const j=geo.index?geo.index.getX(i):i
   arr.push(v.getX(j),v.getY(j),v.getZ(j))
  }
  geo.dispose()
 }
 // Use a single opaque draw for leaf paint and its unshaded base.
 function addLeafBand(geo,color,band,highlight=.25,shade=.67){
  add(geo,color)
  const batch=batches.get(color+'false')
  if(!batch.leafPaint){
   const base=new T.Color(color)
   batch.leafPaint=[base.clone().lerp(new T.Color(ivory),highlight),base,base.clone().multiplyScalar(shade)]
   batch.leafBands=[]
  }
  batch.leafBands.push([batch.p.length,band])
 }
 function shape(make,c,b=1){
  add(make(0),c)
  if(b&&shell)add(make(b*shell),ink,true)
 }
 function bar(a,b,r=.7,c=ink,end=r,edge=0,n=7){
  const start=V(...a),finish=V(...b),axis=finish.clone().sub(start),mid=start.clone().lerp(finish,.5)
  const len=axis.length(),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize())
  shape(d=>new T.CylinderGeometry(end+d,r+d,len+2*d,n).applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q)).translate(...mid.toArray()),c,edge)
 }
 function stroke(points,r=.7,c=ink){
  for(let i=1;i<points.length;i++)bar(points[i-1],points[i],r*k,c)
 }
 function board(x,y,z,w,h,d,c,tilt=0,b=1){
  shape(a=>new T.BoxGeometry(w+2*a,h+2*a,d+2*a).rotateX(tilt).translate(x,y,z),c,b)
 }
 function outline(path,x,y,z,d,c,b=1){
  shape(a=>new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:a>0,bevelSize:a,bevelThickness:a,bevelSegments:2,curveSegments:7}).translate(x,y,z-d/2),c,b)
 }
 function rounded(x,y,z,w,h,d,r,c,edge=1.25){
  const path=new T.Shape(),u=w/2,v=h/2
  path.moveTo(-u+r,-v);path.lineTo(u-r,-v);path.quadraticCurveTo(u,-v,u,-v+r)
  path.lineTo(u,v-r);path.quadraticCurveTo(u,v,u-r,v);path.lineTo(-u+r,v)
  path.quadraticCurveTo(-u,v,-u,v-r);path.lineTo(-u,-v+r);path.quadraticCurveTo(-u,-v,-u+r,-v)
  outline(path,x,y,z,d,c,edge)
 }
 function oval(x,y,z,w,h,d,c,b=1){
  shape(a=>new T.SphereGeometry(1,opt.distant?10:24,opt.distant?7:16).scale(w+a,h+a,d+a).translate(x,y,z),c,b)
 }
 if(id==='headstone'||id==='mausoleum'){
  const k=opt.variant??0
  const stone=['#cabfa9','#acb8af','#ded0b5','#acaba1','#d2c7af'][k%5]
  const trim='#e6d9be',cut='#736e60',slate='#606e68'
  // Relief is confined to the face looking toward a walk. The back is plain stone.
  function emblem(y,z,r){
   // Low relief in the same stone batches. Round petals keep the daisy
   // distinct from a pointed star when the face is only a few pixels tall.
   const mark=k%4
   if(mark===0){
    const heart=new T.Shape()
    heart.moveTo(0,-r)
    heart.bezierCurveTo(-.3*r,-.68*r,-r,-.24*r,-r,.38*r)
    heart.bezierCurveTo(-r,r,-.34*r,1.13*r,0,.53*r)
    heart.bezierCurveTo(.4*r,1.18*r,r,.94*r,r,.36*r)
    heart.bezierCurveTo(r,-.2*r,.38*r,-.62*r,0,-r)
    outline(heart,0,y,z,1.5,cut,0)
   }else if(mark===1){
    const disk=(x,h,size,depth,color)=>add(new T.CylinderGeometry(size,size,1.5,12)
     .rotateX(Math.PI/2).translate(x,y+h,z+depth),color)
    for(let j=0;j<6;j++){
     const a=j*Math.PI/3
     disk(Math.sin(a)*r*.62,Math.cos(a)*r*.62,r*.43,0,cut)
    }
    disk(0,0,r*.32,.6,trim)
   }else for(const side of [-1,1]){
    const face=new T.Shape(),w=r*side
    if(mark===2){
     // Two leaves, one just beginning to unfurl.
     const h=side>0?r:.52*r
     face.moveTo(.06*w,-.76*r)
     face.quadraticCurveTo(-.08*w,h,.99*w,h)
     face.quadraticCurveTo(w,-.64*r,.06*w,-.76*r)
    }else{
     // Leave a strip of stone between the pages of the reader's book.
     face.moveTo(.08*w,-.73*r)
     face.quadraticCurveTo(.49*w,-.42*r,1.15*w,-.52*r)
     face.lineTo(1.15*w,.69*r)
     face.quadraticCurveTo(.51*w,.82*r,.08*w,.49*r)
     face.closePath()
    }
    outline(face,0,y,z,1.5,cut,0)
   }
  }
  if(id==='headstone'){
   const top=new T.Shape()
   top.moveTo(-39,9);top.lineTo(-39,65)
   switch(k%5){
    case 0:top.bezierCurveTo(-39,109,39,109,39,65);break
    case 1:top.lineTo(-39,85);top.lineTo(0,99);top.lineTo(39,85);break
    case 2:top.lineTo(-39,79);top.quadraticCurveTo(-22,79,-22,97);top.lineTo(22,97);top.quadraticCurveTo(22,79,39,79);break
    case 3:top.lineTo(-39,96);top.lineTo(39,96);break
    case 4:top.quadraticCurveTo(-9,81,0,100);top.quadraticCurveTo(9,81,39,65);break
   }
   top.lineTo(39,9);top.closePath()
   board(0,3,0,98,16,46,stone)
   if(k>=5)board(0,14,0,87,7,37,trim)
   outline(top,0,0,0,25,stone,1.4)
   emblem(66,13,11)
   for(const [x,y,w] of [[0,44,38],[-1,37,27],[1,30,17]])board(x,y,13,w,2,1.2,cut,0,0)
  }else{
   board(0,2,0,99,14,97,stone)
   board(0,44,-4,86,73,79,stone)
   board(0,34,36,45,55,4,trim)
   board(0,33,39,36,49,3,slate)
   board(0,33,41,1,48,1,ink,0,0)
   for(const side of [-1,1]){
    board(35*side,42,39,9,68,9,trim)
    for(const y of [12,72])board(35*side,y,39,14,6,13,stone)
    board(4*side,30,42,1.6,6,2,wood)
    for(let j=-1;j<=1;j++)board(43*side,48,j*11-4,2,15,4,slate)
   }
   board(0,77,0,99,6,94,trim)
   const crown=new T.Shape()
   crown.moveTo(-48,80)
   if(k%3===0)crown.lineTo(0,99)
   if(k%3===1)crown.quadraticCurveTo(0,118,48,80)
   if(k%3===2){crown.lineTo(-48,91);crown.lineTo(-26,91);crown.lineTo(-26,98);crown.lineTo(26,98);crown.lineTo(26,91);crown.lineTo(48,91)}
   crown.lineTo(48,80);crown.closePath()
   outline(crown,0,0,0,89,k%2?stone:slate)
   emblem(67,37,5)
  }
 }else if(id==='swings'||id==='climber'){
  const teal='#537772',ochre='#d2a05b'
  const pipe=(a,b,c,r=2.6)=>bar(a,b,r,c,r,.72,r>3?8:6)
  const joint=(x,y,z,r,h=r)=>shape(d=>new T.SphereGeometry(1,8,6).scale(r+d,h+d,r+d).translate(x,y,z),ochre)
  function bolt(x,y,z){
   add(new T.CircleGeometry(1.45,6).rotateY(x<0?-Math.PI/2:Math.PI/2).translate(x,y,z),iron)
  }
  if(id==='swings'){
   for(const x of [-132,132]){
    for(const z of [-53,53])pipe([x,-9,z],[x,135,0],teal,3.5)
    pipe([x,56,-29],[x,56,29],teal,2)
    joint(x,135,0,6)
    bolt(Math.sign(x)*139.1,135,0)
   }
   pipe([-139,135,0],[139,135,0],teal,3.7)
   for(const x of [-63,63]){
    for(const side of [-1,1]){
     const u=x+side*19
     bar([u,135,0],[u,27,0],1,iron)
     joint(u,130,0,3,4)
    }
    rounded(x,26,0,43,5,17,2,red)
   }
  }else{
   for(const side of [-68,68]){
    for(const z of [-62,62]){
     pipe([side,-10,z],[side,113,z],teal,3.6)
     joint(side,114,z,4.6)
     for(const y of [16,48,80,112])bolt(side+Math.sign(side)*3.7,y,z)
    }
    for(let y=16;y<=112;y+=16)pipe([side,y,-62],[side,y,62],y===112?teal:ochre,2.2)
    pipe([-68,112,side*.91],[68,112,side*.91],teal,3)
   }
   for(let x=-48;x<=48;x+=16)pipe([x,112,-62],[x,112,62],red,2)
  }
 }else if(id==='hydrant'){
  const [sx,sy]=streetKit.propScale.hydrant
  group.scale.set(sx,sy,sx)
  const ring=(lo,hi,r,c,top=r,n=24)=>bar([0,lo,0],[0,hi,0],r,c,top,.87,n)
  ring(1,5,14,red,13);ring(5,38,10.8,red,11.3)
  // Tuck the cap into the collar. The buried lower hemisphere never shows.
  ring(6,8,11.6,red)
  shape(a=>new T.SphereGeometry(1,20,8,0,Math.PI*2,0,Math.PI/2).scale(12+a,11+a,12+a).translate(0,39,0),red,2)
  ring(47.9,50.2,6.1,red,5.6,12)
  ring(37,40,13.6,red);ring(49,54,4,accent?'#ffb224':red,3.6,6)
  for(const [x,z] of [[1,0],[-1,0],[0,1]]){
   const port=(a,b,r,c,n=18)=>bar([x*a,25,z*a],[x*b,25,z*b],r,c,r,.92,n)
   port(7,15,6+z,red);port(14,18,7+z,red)
   port(17.8,18.6,4.45+z*.4,red,12)
   port(18,20,3,accent?'#ffc42b':iron,6)
  }
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3
   bar([11*Math.cos(a),5,11*Math.sin(a)],[11*Math.cos(a),6,11*Math.sin(a)],1.1,ink)
  }
  stroke([[-6,42,9.8],[-5,45,8.9],[-2,47,7.5]],1,ivory)
  stroke([[-6,11,9.2],[-6,17,9.3]],.92,ivory)
  for(const s of [-1,1])stroke([[s*16,18,1],[s*15,12,4],[s*12,10,7],[s*9,13,8]],.62)
 }else if(id==='bench'){
  group.scale.setScalar(streetKit.defs.bench.w/148)
  const q=opt.fixtureKit?.kind==='benches'?opt.fixtureKit:streetKit.fixturePresets.bench
  const colors=streetKit.colors(bright?0:(opt.tone??3))
  const frame=q.frame==='iron'?iron:colors[q.frame]||iron
  const seat=q.seat==='wood'?wood:colors[q.seat]||wood
  const back=q.back==='wood'?wood:colors[q.back]||wood
  const supports=[-64,64]
  for(const x of supports){
   const tube=pts=>{for(let i=1;i<pts.length;i++)bar([x,...pts[i-1]],[x,...pts[i]],2.2,frame,2.2,1.1)}
   tube([[2,-18],[21,-13],[30,-14],[62,-21]])
   tube([[2,19],[21,14],[24,9],[24,-15]])
   if(q.arms==='both'||q.arms===(x<0?'left':'right'))tube([[26,13],[39,13],[43,9],[43,-16]])
   for(const z of [-18,19])board(x,1.7,z,9,2,7,frame)
  }
  for(let i=0;i<4;i++)board(0,27+Math.sin(i)*.3,-10+i*7.7,144,3.2,7,i===1&&q.seat==='wood'?'#c78c63':seat,0,1.1)
  for(let i=0;i<3;i++){
   const y=36+i*11,z=-11-i*2.3
   board(0,y,z,144,9.8,3.2,back,-.205,1.12)
   for(const x of supports)oval(x,y,z+1.8,1.08,1.08,.6,ink,0)
   for(let j=0;j<3;j++)stroke([[29+3*j,y-3,z+2.7],[31+3*j,y+.5,z+1.8]],.52)
  }
  if(q.plaque!=='off'){
   board(0,58,-12.4,19,6,1,q.plaque==='paper'?colors.paper:gold,-.205,.7)
   stroke([[-6,58,-11.7],[5,58,-11.7]],.7)
  }
 }else if(id==='escape'&&opt.escapePlan){
  drawEscapeKit(opt,board,stroke,iron,ink)
 }else if(id==='escape'){
  const floors=opt.floors||3,w=opt.width||128,d=opt.depth||40,step=opt.pitch||110
  const edge=w/2,rail=30,dir=opt.reverse?-1:1,r=1.22
  for(let i=0;i<floors;i++){
   const y=i*step,s=i%2?-dir:dir
   // A narrow walking strip along the wall leaves clearance for the stair run.
   board(0,y, d*.22+1,w,2,d*.44,iron,0,.7)
   if(!i)board(0,y,d*.72,w,2,d*.56,iron,0,.7)
   else board(-s*(edge-11),y,d*.72,22,2,d*.56,iron,0,.7)
   for(const z of [2,d])stroke([[-edge,y,z],[edge,y,z]],2)
   for(const x of [-edge,edge]){
    stroke([[x,y-23,0],[x,y,d],[x,y+rail,d],[x,y+rail,1],[x,y,1],[x,y,d]],r)
    for(let j=1;j<4;j++)stroke([[x,y,d*j/4],[x,y+rail,d*j/4]],.86)
   }
   for(const h of [rail,rail-5,5])stroke([[-edge,y+h,d],[edge,y+h,d]],h===rail?1.6:.78)
   const count=Math.ceil(w/10)
   for(let j=1;j<count;j++){
    const x=w*j/count-edge
    stroke([[x,y,d],[x+.44*Math.sin(j),y+rail,d]],.84)
    stroke([[x,y+1.19,2],[x,y+1.19,i?d*.43:d]],.58,ink)
   }
   if(i===floors-1)continue
   const run=edge-18
   for(const z of [d*.48,d*.96]){
    stroke([[-run*s,y,z],[run*s,y+step,z]],1.7)
    stroke([[-run*s,y+24,z],[run*s,y+step+24,z]],1.15)
    for(let j=0;j<=4;j++)stroke([[s*run*(j/2-1),y+j*step/4,z],[s*run*(j/2-1),y+j*step/4+24,z]],.87)
   }
   for(let j=1;j<11;j++)board(s*run*(j/11*2-1),y+j*step/11,d*.72,2*run/11+1,1.8,d*.5,ink,0,0)
  }
  if(opt.ladder!=='Off'){
   const x=(opt.ladder==='Right'?1:-1)*(edge-15)
   for(const a of [-10,10])stroke([[x+a,rail,d],[x+a,rail,d+5],[x+a,-68,d+5]],1.4)
   for(let j=0;j<7;j++)stroke([[x-10,-4-j*10,d+5],[x+10,-4-j*10,d+5]],1.1)
   if(accent)stroke([[x-9,-64,d+5],[x+9,-64,d+5]],1.75,gold)
  }
 }else if(id!=='treehouse'&&(['scooter','skate','wagon','newsBox','parkPier','parkLight','parkStone'].includes(id)||streetKit.defs[id].layer==='Props')){
  // Anchors are at pavement level. Details are attached to the relevant
  // face in object space, including the lettering and the wheel spokes.
  const {pine,blue,denim,mint,sand,clay,brown,paper,yellow,stone,green,lime,pink}=streetKit.colors(bright?0:(opt.tone??3))
  const sun=accent?'#ffc437':yellow,pi=Math.PI
  // Sample the neighborhood palette for cut stone and aged copper.
  const stoneMix=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString()
  const sides=[-1,1]
  const tube=(a,b,r=1.6,c=iron,e=.84,end=r)=>bar(a,b,r,c,end,e,10)
  const drum=(x,z,y,h,r,c,top=r,b=1,n=20)=>bar([x,y,z],[x,y+h,z],r,c,top,b,n)
  const disc=(x,y,z,r,c,d=2,b=.8)=>bar([x,y,z-d/2],[x,y,z+d/2],r,c,r,b,20)
  const dot=(x,y,z,r,c,b=.65)=>shape(a=>new T.SphereGeometry(r+a,10,7).translate(x,y,z),c,b)
  const hoop=(x,y,z,r,t,c,flat=false)=>shape(a=>new T.TorusGeometry(r,t+a,8,32).rotateX(flat?pi/2:0).translate(x,y,z),c,.72)
  // Keep wrapped pen strokes on the same facets at every detail setting.
  function sleeve(y,h,r,color,open=false){
   shape(a=>new T.CylinderGeometry(r+a,r+a,h+2*a,16,1,open).translate(0,y+h/2,0).toNonIndexed(),color,.45)
  }
  // Buried ends need no caps. Preserve the contact surfaces of exposed parts.
  function brace(a,b,r,c,n,edge=.84){
   const axis=V(...b).sub(V(...a)),len=axis.length()
   const rot=new T.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize())
   const mid=V(...a).lerp(V(...b),.5)
   shape(d=>new T.CylinderGeometry(r+d,r+d,len+2*d,n,1,true).applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(rot)).translate(...mid.toArray()),c,edge)
  }
  function fastener(x,y,z,r,color){
   add(new T.CircleGeometry(r,6).rotateX(-pi/2).translate(x,y,z),color)
  }
  function arc(x,y,z,r,start,end,width,c){
   const points=[]
   for(let i=0;i<=14;i++){
    const a=start+(end-start)*i/14
    points.push([x+r*Math.cos(a),y+r*Math.sin(a),z])
   }
   stroke(points,width,c)
  }
  // Short signs use actual ink strokes, with the reverse left blank.
  const glyph={'0':['1001051636413010','0531'],'5':['400003334435361605'],'9':['061646403000033343'],K:["0006","400346"],L:["000646"],M:["0600234046"],X:["0046","4006"],Z:["00400646"],J:["0040453606"],Q:["100105163645413010","2346"],"1":["112026","0646"],"2":["001041420646"],"3":["00402343453606"],"8":["100102334546160104033342413010"],C:['401001051646'],P:['06003041423303'],G:['401001051636444323'],'6':['40100105163645443303'],A:['06103046','1333'],B:['060030414230','033344453606'],D:['06003041453606'],E:['40000646','0333'],F:['400006','0333'],H:['0006','4046','0343'],I:['0040','2026','0646'],N:['06004640'],O:['100105163645413010'],R:['06003041423303','2346'],S:['40100102133344453606'],T:['0040','2026'],U:['000516364540'],V:['002640'],W:['0006234640'],Y:['002340','2326'],'7':['004016']}
  function word(str,x,y,z,h,c=ink,aspect=1,weight=.69,project=null){
   const scale=h/6
   Array.from(str).forEach((ch,i)=>{
    for(const path of glyph[ch]||[]){
     const pts=[]
     for(let j=0;j<path.length;j+=2)pts.push([x+((i-(str.length-1)/2)*6.6+Number(path[j])-2)*scale*aspect,y+(3-Number(path[j+1]))*scale,z])
     stroke(project?pts.map(project):pts,weight*scale,c)
    }
   })
  }
  function parasol(x,y,z,r,base=0,stripe=red){
   const peak=y+r*.52
   drum(x,z,base,peak-base,1.8,iron)
   // Sew each edge with one shared four-sided profile
   // instead of capping a new cylinder at every sample. Keep the original hot dog cart intact.
   const patio=id==='parasol'||id==='pretzelCart'||id==='iceCreamCart',thread=[]
   function seam(a,b,start,radius){
    function ring([u,v,w],t){
     const dx=radius*Math.sin(t),dz=radius*Math.cos(t)
     return [[u+dx,v,w+dz],[u,v+radius,w],[u-dx,v,w-dz],[u,v-radius,w]]
    }
    const P=ring(a,start),Q=ring(b,start+pi/48)
    for(let j=0;j<4;j++){
     const n=(j+1)%4
     thread.push(...P[j],...Q[j],...Q[n],...P[j],...Q[n],...P[n])
    }
   }
   // A continuous, two-sided cloth hem between adjacent ribs.
   for(let i=0;i<12;i++){
    const angle=i*pi/6,fill=i%2?paper:stripe,tri=[]
    const rim=(j,low)=>[x+r*Math.sin(angle+j*pi/48),y-(low?3+6*Math.sin(j*pi/8):0),z+r*Math.cos(angle+j*pi/48)]
    const tip=[x,peak,z]
    for(let j=0;j<8;j++){
     const a=rim(j,false),b=rim(j+1,false),p=rim(j,true),q=rim(j+1,true)
     for(const [u,v,w] of [[tip,a,b],[a,p,q],[a,q,b]])tri.push(...u,...v,...w,...w,...v,...u)
     if(patio){
      seam(p,q,angle+j*pi/48,.86)
      seam(a,b,angle+j*pi/48,.51)
     }else{bar(p,q,.86,ink);bar(a,b,.51,ink)}
    }
    add(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(tri,3)),fill)
    if(patio){
     const v=rim(0,false),r=1.23*k
     bar(tip,v,r,ink,r,0,4)
     bar(v,rim(0,true),r,ink,r,0,4)
    }else stroke([tip,rim(0,false),rim(0,true)],1.23)
   }
   if(patio)add(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(thread,3)),ink)
   dot(x,peak+2,z,3,sun)
  }
  function wheel(x,y,z,r,light=false){
   if(light){
    // Preserve both rims and all eight spokes at pavement height.
    shape(a=>new T.TorusGeometry(r,1.7+a,4,20).toNonIndexed().translate(x,y,z),ink,.72)
    shape(a=>new T.TorusGeometry(r-2.5,.7+a,4,20).toNonIndexed().translate(x,y,z),stone,.72)
   }else{
    hoop(x,y,z,r,1.7,ink)
    hoop(x,y,z,r-2.5,.7,stone)
   }
   for(let i=0;i<8;i++)bar([x,y,z],[x+r*Math.cos(i*pi/4),y+r*Math.sin(i*pi/4),z],.44,iron,.44,0,light?4:7)
   bar([x,y,z-3],[x,y,z+3],2.5,iron,2.5,.8,light?8:20)
  }
  function flowers(x,y,z,size){
   for(let i=0;i<7;i++){
    const a=i*2.4+x*.04,dx=Math.sin(a)*size*.67,dz=Math.cos(a)*size*.49
    const tip=[x+dx,y+size*(.69+.22*Math.sin(5*i)),z+dz],base=V(x+dx*.33,y-1,z+dz*.3)
    const [u,v,w]=tip
    tube(base.toArray(),tip,.69,pine,0,.57)
    const leafCenter=base.clone().lerp(V(...tip),.46)
    shape(b=>new T.SphereGeometry(1,12,8).scale(2.7+b,7+b,.62+b).rotateZ(i%2?.64:-.64).rotateY(a*.6).translate(...leafCenter.toArray()),i%2?green:lime,.55)
    if(i%2)continue
    // Tilt the thin cut-paper rosettes individually so the side view stays legible.
    const turn=Math.sin(a)*1.15,tilt=-.36-.26*Math.cos(i)
    for(let j=0;j<5;j++){
     const angle=j*2*pi/5+i
     shape(b=>new T.SphereGeometry(1,12,8).scale(2+b,3.45+b,.36+b).translate(0,3.3,0).rotateZ(angle).rotateX(tilt).rotateY(turn).translate(u,v,w),i===2?pink:i===6?yellow:paper,.74)
    }
    shape(b=>new T.SphereGeometry(1,12,8).scale(2+b,2+b,1+b).rotateX(tilt).rotateY(turn).translate(u,v,w),i===6?brown:sun,.55)
   }
  }
  function crate(x,y,z,w,h){
   // Fit between the slats' inner faces (z ±15). Running the floor or
   // side boards through to the outer corners causes coplanar flicker.
   for(const s of sides){
    board(x+s*(w/2-2),y+h/2,z,4,h,30,wood)
    for(let i=0;i<3;i++)board(x,y+(i+.5)*h/3,z+16*s,w,h/3-1,2,i===1?sand:yellow,0,.65)
   }
   board(x,y+2,z,w-8,3,30,brown)
   for(let i=0;i<4;i++)for(const s of sides){
    const u=x+(i-1.5)*w*.22,v=y+h+2+2*Math.sin(i+s)
    shape(a=>new T.SphereGeometry(w*.105+a,8,6).translate(u,v,z+7*s),s===1?clay:lime,.65)
    bar([u,v+5,z+7*s],[u+2,v+10,z+7*s],1,pine,1,0,5)
   }
  }
  // All road vehicles point down local +X. Each axle turns about its own Z axis.
  const car=streetKit.fleet.find(o=>o.id===id)
  function lightHead(id){
   const black='#2a3934'
   if(id==='lamp'){
    oval(45,176,0,14,16,14,sun,1.2)
    drum(45,0,180,13,21,pine,4);drum(45,0,179,3,21,iron)
   }else if(id==='parkLight'){
    drum(59,0,142,11,4,paper,8,1,8)
    drum(59,0,153,10,10,black,3,.55,8)
   }else{
    if(id==='globe'){
     drum(0,0,164,7,9,pine,13);dot(0,186,0,19,paper,1.6)
     drum(0,0,199,7,14,iron,4);dot(0,208,0,3,iron)
    }else{
     drum(0,0,164,33,10,paper,16,1,6)
     for(let i=0;i<6;i++){
      const a=i*pi/3,x=Math.sin(a),z=Math.cos(a)
      tube([10*x,164,10*z],[16*x,197,16*z],.96,iron,.48)
     }
     drum(0,0,196,12,21,pine,4,1,6);dot(0,211,0,3,iron)
    }
   }
  }
  function flatPen(white,origin=135,depth=5.78,chalk=false,transit=false){
   const marks=new Map()
   // Square-ended paint strokes take just two front-facing triangles each.
   function line(points,width,c=white,z=depth){
    if(!marks.has(c))marks.set(c,[])
    const out=marks.get(c)
    for(let i=1;i<points.length;i++){
     const [x,y]=points[i-1],[u,v]=points[i],r=width/(2*Math.hypot(u-x,v-y))
     const a=(u-x)*r,b=(v-y)*r
     const p=[x-a*.6+b,origin+y-b*.6-a,z],q=[u+a*.6+b,origin+v+b*.6-a,z]
     const s=[x-a*.6-b,origin+y-b*.6+a,z],t=[u+a*.6-b,origin+v+b*.6+a,z]
     out.push(...p,...q,...t,...p,...t,...s)
    }
   }
   function label(text,y,advance,h,width,c=white,x=0){
    const letters={B:transit?['06003041423303','3344453606']:glyph.B,S:['413010010213334445361605'],O:['100105163645413010'],P:['06003041423303'],K:['0006','4004','2246']}
    Array.from(text).forEach((ch,i)=>{
     for(const code of letters[ch]||glyph[ch]||[]){
      const points=[]
      for(let j=0;j<code.length;j+=2)points.push([x+(i-(text.length-1)/2+(+code[j]-2)*.153)*advance,y+(3-code[j+1])*h/6])
      if(chalk)for(const p of points){
       p[0]+=(p[1]-y)*.064
       p[1]+=.28*Math.sin(i*3.87+y+p[0]*.14)
      }
      line(points,width,c)
     }
    })
   }
   function finish(){
    for(const [c,pts] of marks)add(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3)),c)
   }
   return {line,label,finish}
  }
  // Enamel on the front of a single plate. The pen batches the printed
  // lettering and symbols with the pole, including on rotated custom mounts.
  function trafficFace(id){
   const white='#fff9ec',paint='#c34336',green='#23796b'
   const ring=(x,y,r,n,angle=0)=>Array.from({length:n},(_,i)=>{
    const a=angle+2*pi*i/n
    return [x+r*Math.cos(a),y+r*Math.sin(a)]
   })
   const path=points=>new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
   const fill=(points,z,c)=>add(new T.ShapeGeometry(path(points)).translate(0,135,z),c)
   function panel(points,c,cutout){
    // Expose the white backing through the red frame. Overlapping paint
    // layers can compete for depth even at ordinary walking distance.
    outline(path(points),0,135,3.6,2,white,.75)
    const face=path(points.map(([x,y])=>[x*.944,y*.944]))
    if(cutout)face.holes.push(path(cutout))
    add(new T.ShapeGeometry(face).translate(0,135,5.16),c)
   }
   const {line,label,finish}=flatPen(white,135,5.78,false,id==='bus')
   if(id==='bus'){
    // Same mount and 176-high badge center as the transit preset. Keep the
    // front artwork in local coordinates so custom heights and angles follow.
    const badge=ring(0,41,17,28)
    outline(path(badge),0,135,0,9.4,paper,.4)
    const box=(x,y,w,h,z,c)=>fill([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],z,c)
    const bus=[[-7,39],[-6.5,51],[-5,53],[5,53],[6.5,51],[7,39]]
    // Reuse the bus on the approach from behind. Only the front carries
    // the direction arrow and route information.
    const plate=mountMatrix
    for(const rear of [false,true]){
     if(rear)mountMatrix=(plate?.clone()||new T.Matrix4()).multiply(new T.Matrix4().makeRotationY(pi))
     fill(ring(0,41,16,28),5.16,denim)
     if(rear)mountMatrix.multiply(new T.Matrix4().makeTranslation(0,-4,0))
     fill(bus,5.78,paper)
     box(-5.2,45,10.4,4.8,6.4,denim)
     box(-4,50.7,8,.95,6.4,denim)
     for(const s of sides){
      fill(ring(s*4.8,41.6,1.03,8),6.4,denim)
      box(s*4.6-1.35,37.3,2.7,2,5.78,paper)
     }
    }
    mountMatrix=plate
    line([[-6,34.5],[6,34.5]],1.22,paper)
    line([[3.5,36.2],[6.5,34.5],[3.5,32.8]],1.22,paper)
    const ribbon=[]
    for(const r of [16,11])for(let i=-9;i<=9;i++){
     const a=i*.115*(r===16?1:-1)
     ribbon.push([r*Math.sin(a),41-r*Math.cos(a)])
    }
    fill(ribbon,5.78,paint)
    Array.from('NO STANDING').forEach((ch,i)=>{
     for(const code of glyph[ch]||[]){
      const curve=[]
      for(let j=0;j<code.length;j+=2){
       const a=(i-5+(+code[j]-2)*.15)*.173,r=13.5+(code[j+1]-3)*.47
       curve.push([r*Math.sin(a),41-r*Math.cos(a)])
      }
      line(curve,.44,paper,6.4)
     }
    })
    // Three short Brooklyn route strips and a transit plate on a shared back.
    board(0,137,3.6,49,36,2,iron,0,.55)
    for(const [i,route,destination] of [[0,'B67','PARK SLOPE'],[1,'B69','DOWNTOWN'],[2,'B9','BAY RIDGE']]){
     const y=14-i*12
     box(-24,y-5.7,48,11.4,5.16,i===1?paint:denim)
     label(route,y,5.4,7.1,1.06,paper,-14)
     label(destination,y,2.6,4,.66,paper,9)
    }
    board(11,113.5,3.6,26,10,2,paper,0,.55)
    label('BUS',-21.5,5.2,5.8,1,ink,11)
   }else if(id==='stop'){
    panel(ring(0,0,24,8,pi/8),paint)
    label('STOP',0,9.25,12,2.05)
   }else if(id==='yield'){
    const triangle=[[-24,15],[-25.4,14],[-25.4,12.3],[-1.5,-28],[0,-28.9],[1.5,-28],[25.4,12.3],[25.4,14],[24,15]]
    panel(triangle,paint,triangle.map(([x,y])=>[x*.54,y*.54-.4]))
    label('YIELD',2.8,3.65,5,.82,paint)
   }else{
    panel([[-22,-18],[-23.5,-16.5],[-23.5,16.5],[-22,18],[22,18],[23.5,16.5],[23.5,-16.5],[22,-18]],green)
    for(const x of [-11,11]){
     const wheel=ring(x,2,6.65,20)
     line([...wheel,wheel[0]],1.16)
    }
    line([[-11,2],[-6,11],[5,11],[1,1],[-6,11],[-5,14],[-3,14]],1.32)
    line([[1,1],[11,2],[4,13]],1.32)
    line([[2,13],[7,13]],1.46)
    line([[1,1],[2,-2]],1.12)
    label('BIKE ROUTE',-10.75,4.1,5.8,.82)
   }
   if(id!=='bus')for(const y of id==='yield'?[11,-21]:id==='stop'?[17,-17]:[15,-15])fill(ring(0,y,.63,7),5.65,iron)
   if(id!=='bus'&&opt.signSticker){
    const [x,y]=id==='stop'?[8,-13]:id==='yield'?[18,10]:[-18,12]
    fill(ring(x,y,3.1,14),5.61,white)
    fill(ring(x,y,2.6,14),5.76,'#ffc437')
    for(const dx of [-1,.6])line([[x+dx,y+1],[x+dx+.1,y+.4]],.52,ink,5.92)
    line([[x-1.2,y-.5],[x-.5,y-1.2],[x+.6,y-1.1],[x+1.4,y-.2]],.5,ink,5.92)
   }
   finish()
  }
  function signFace(id){
    if(id==='bus'||id==='stop'||id==='yield'||id==='cycle')trafficFace(id)
    else{
     if(id==='oneway'){
      disc(0,135,4,23,red,3)
      board(0,135,6,34,8,1,paper,0,0)
     }else{
      const enamel='#fff9ec',paint='#c34336'
      rounded(0,135,4,36,52,2.4,3.8,enamel,.85)
      rounded(0,135,5.3,33.8,49.8,.32,3,paint,0)
      rounded(0,135,5.53,31.6,47.6,.22,2.3,enamel,0)
      word('NO',0,141,5.77,9,paint,.78,.76)
      word('PARKING',0,130,5.77,8,paint,.49,.61)
      for(const y of [115,155])disc(0,y,5.8,.66,iron,.35,0)
     }
    }
  }
  function mount(angle,y,z,draw,x=0){
   if(!angle&&!y&&!z&&!x)return draw()
   mountMatrix=new T.Matrix4().makeRotationY(angle*pi/180).multiply(new T.Matrix4().makeTranslation(x,y,z))
   draw()
   mountMatrix=null
  }
  // Resolve once per geometry master, never per frame or saved placement.
  const preset=streetKit.fixturePresets?.[id]
  const assembly=preset&&preset.kind!=='signals'&&opt.fixtureKit?.kind===preset.kind?opt.fixtureKit:preset
  if(assembly){
   const pen={T,V,id,hoop,rounded,yellow,green,arc,add,disc,outline,sides,ivory,board,bar,drum,dot,word,stroke,tube,oval,shape,iron,pine,paper,ink,clay,red,denim,stone,sand,brown,sun,pi,face:signFace,lightHead,mount,opt}
   if(assembly.kind==='bins'){
    group.userData.binBody=assembly.body
    drawBinAssembly(assembly,pen)
   }
   if(assembly.kind==='signals')drawSignalAssembly(assembly,pen)
   if(assembly.kind==='signs')drawSignAssembly(assembly,pen)
   if(assembly.kind==='lights'){
    const pole=drawLightAssembly(assembly,pen)
    if(pole)group.userData.lightPole=pole
   }
   if(assembly.kind==='fences')drawFenceAssembly(id,assembly,pen)
  }else if(car){
   const L=car.L*50,W=car.W*50,H=car.H*50,A=L/2,B=W/2
   const color=({compact:'#5b9ea3',jeep:'#91ad64',beetle:'#e39359',pickup:'#bf5845',minibus:mint,taxi:'#f3bf40',convertible:'#81c5b5',delivery:denim,iceCream:'#317db1',police:'#344b5d',fireEngine:'#ca493c',ambulance:paper,sports:'#dc5846',monster:pine,racer:'#efad32',camper:sand,schoolBus:'#e8ad39',tractor:green,garbage:pine,mixer:clay})[id]
   const rig=['delivery','iceCream','fireEngine','ambulance','camper','garbage','mixer'].includes(id)
   const bus=id==='schoolBus',wagon=id==='monster',bug=id==='beetle',tractor=id==='tractor',race=id==='racer'
   const light=id==='police'||id==='ambulance'||id==='fireEngine'
   const van=bus||id==='minibus',open=id==='convertible'||race,sport=id==='sports'
   const glass='#a5c9c9',black='#343533',rim='#90918a',frame='#36494b'
   const sedan=['compact','taxi','police','sports'].includes(id)
   const r=rig||bus?27:18
   const sill=tractor?42:Math.max(r*2.04,H*(rig?.39:sedan?.51:.49))
   const top=H-(light?7:id==='taxi'?7:2)
   const stock=id==='compact'
   // Painted details are flush against the panel. Emit the two outward
   // triangles only, including the reversed winding on the driver side.
   function paint(s,z,points,c){
    const g=new T.BufferGeometry(),p=[]
    for(const i of (s>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]))p.push(...points[i],s*z)
    add(g.setAttribute('position',new T.Float32BufferAttribute(p,3)),c)
   }
   function swipe(s,z,x,y,u,v,w,c){
    const f=w/Math.hypot(u-x,v-y),a=(y-v)*f,b=(u-x)*f
    paint(s,z,[[x-.59*a,y-.59*b],[u-.28*a,v-.28*b],[u+.28*a,v+.28*b],[x+.59*a,y+.59*b]],c)
   }
   // A sign uses the same letter paths on both sides. The square-ended
   // strokes replace the little cylinders used for dimensional lettering.
   function lettering(s,text,x,y,z,h,c,aspect=1,weight=.69){
    const pen=flatPen(c,y,z),scale=h/6
    Array.from(text).forEach((ch,i)=>{
     for(const code of glyph[ch]||[]){
      const line=[]
      for(let j=0;j<code.length;j+=2)line.push([x+((i-(text.length-1)/2)*6.6+Number(code[j])-2)*scale*aspect,(3-Number(code[j+1]))*scale])
      pen.line(line,2*weight*scale*k)
     }
    })
    if(s<0)mountMatrix=new T.Matrix4().makeRotationY(pi).setPosition(2*x,0,0)
    pen.finish()
    mountMatrix=null
   }
   // One tire profile, including a single off-center glint that turns with the hub.
   const axle=(x,R)=>{
    anchor=new T.Group();anchor.name='Axle '+x;anchor.userData.radius=R/70
    anchor.position.set(x,R,0);group.add(anchor)
    for(const s of sides){
     const z=s*(B-5)
     if(stock){
      disc(x,R,z,R,black,12,0)
      disc(x,R,z+s*6.6,R*.52,rim,2,0)
      disc(x,R,z+s*7.8,R*.19,'#656862',.8,0)
      board(x,R*1.32,z+s*7.8,R*.23,R*.09,1,stone,0,0)
     }else{
      // Hold the contact circle round at low detail. Printed hub rings
      // ride on the outward face and turn with the original axle.
      add(new T.CylinderGeometry(R,R,12,16).rotateX(pi/2).translate(x,R,z).toNonIndexed(),black)
      add(new T.CircleGeometry(R*.53,12).rotateY(s>0?0:pi).translate(x,R,z+s*6.35),rim)
      bar([x,R,z+s*6.24],[x,R,z+s*8.3],R*.19,frame,R*.19,0,8)
      swipe(s,B+1.72,x-R*.19,R*1.32,x+R*.11,R*1.35,R*.127,stone)
     }
    }
    anchor=null
   }
   const inset=rig||bus?10:sedan?15:12
   axle(A-r-inset,r)
   axle(-A+(tractor?40:r+inset),tractor?30:r)
   if(['mixer','garbage','fireEngine'].includes(id))axle(-A+3*r+inset+5,r)
   // Flat cut panels. Separate top and side colors keep the volumes legible
   // with the street's unlit paint, even at the high opening camera angle.
   const base=r*.66,width=W-14
   const flat=(pts,z,d,c,edge=0)=>{
    const path=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
    path.closePath()
    outline(path,0,0,z,d,c,edge)
   }
   const deck=new T.Color(color).lerp(new T.Color(ivory),.12)
   const lid='#'+deck.getHexString()
   const nose=sport||race?6:bug?7:2
   const trim='#'+new T.Color(color).multiplyScalar(.62).getHexString()
   flat([[-A+4,base],[A-4,base],[A-4,sill-nose],[A-(sport||race?24:10),sill],[-A+9,sill],[-A+4,sill-4]],0,W-8,color,1.25)
   const front=rig?A-9:bus?A-42:van?A-10:tractor?6:bug?A*.65:id==='police'?A*.58:open?A*.42:sport?A*.48:sedan?A*.52:A*.56
   const rear=rig?A-87:van||wagon||id==='jeep'?-A+9:tractor?-A+12:bug?-A*.87:id==='pickup'?-A*.11:sport?-A*.72:id==='compact'?-A*.81:-A*.61
   const roof=tractor?102:rig?Math.min(top,sill+58):top
   const rise=roof-sill,mid=(front+rear)/2
   const rake=sport?26:race?14:bug?26:sedan?18:open?15:rig||van||tractor?6:10
   const tail=bug?30:sport?29:id==='compact'?8:sedan?16:5
   const backTop=rear+tail,frontTop=front-rake
   const roofPaint=van||wagon||bug||id==='jeep'||id==='iceCream'?ivory:lid
   // A single sloped windscreen replaces seven overlapping curved strips.
   function pane(x0,y0,x1,y1,w,d,c,b=0){
    const angle=-Math.atan2(x1-x0,y1-y0)
    shape(t=>new T.BoxGeometry(d+t*2,Math.hypot(x1-x0,y1-y0)+t*2,w+t*2).rotateZ(angle).translate((x0+x1)/2,(y0+y1)/2,0),c,b)
   }
   if(!stock)for(const s of sides){
    const z=B-3.73,left=-A+(tractor?72:2*r+inset+4),right=A-2*r-inset-4
    // A pressed metal rocker panel with broken enamel along its lower seam.
    if(right>left+8){
     const split=left+(right-left)*.69
     swipe(s,z,left,base+5,split,base+4.75,2.4,trim)
     swipe(s,z,split+4,base+4.73,right,base+5.1,1.68,trim)
     swipe(s,z,left+1,base+7.35,left+Math.min(16,(right-left)*.42),base+7.48,1.24,lid)
    }
    // Preserve door emblems and stripes. Stop the pen at the wheel well.
    if(!bus&&id!=='police'&&id!=='taxi'&&!race){
     const x=rig?rear+4:mid
     const y=x>left&&x<right?base+8:r*2+3
     if(sill-y>5){
      swipe(s,z,x,sill-1.1,x+.27,y,1.53,trim)
      swipe(s,z,x+.4,y,x+6,y+.2,1.22,trim)
     }
    }
    swipe(s,z,front+1,sill-1.55,Math.min(A-5,front+16),sill-1.82,1.28,trim)
   }
   if(!open){
    flat([[rear,sill-1],[front,sill-1],[frontTop,roof-2],[backTop,roof-2]],0,width,color,1.1)
    if(bug){
     // A short, folded crown instead of the van's flat roof.
     flat([[backTop-3,roof-2],[frontTop+3,roof-2],[frontTop-6,roof+2],[backTop+6,roof+2]],0,width+1,roofPaint,.85)
    }else board((frontTop+backTop)/2,roof-1,0,frontTop-backTop+3,3,width+2,roofPaint,0,1)
    const n=bus?7:van||wagon?3:rig||tractor||id==='pickup'?1:2
    for(const s of sides){
     const z=s*(width/2+.55)
     const a=rear+4,b=front-4,t=roof-5
     flat([[a,sill+2],[b,sill+2],[b-rake,t],[a+tail,t]],z,1.5,frame)
     const windowFill=[[a+2,sill+4],[b-2,sill+4],[b-rake-1,t-2],[a+tail+1,t-2]]
     if(stock)flat(windowFill,z+s*.85,1,'#77979c')
     else paint(s,s*z+1.35,windowFill,'#77979c')
     // A single reflected sky shape across the side windows, behind the pillars.
     const cut=t-2-(sill+4),u=a+2+tail*.38,v=b-2-rake*.38
     const sky=[[u,sill+4+cut*.38],[v,sill+4+cut*.38],[b-rake-1,t-2],[a+tail+1,t-2]]
     if(stock)flat(sky,z+s*1.4,.24,'#94b4b8')
     else{
      paint(s,s*z+1.61,sky,'#94b4b8')
      const stripe=(frontTop+backTop)*.5+(frontTop-backTop)*.24
      swipe(s,s*z+1.86,stripe-6,sill+5,stripe+1,t-3,3.8,'#d1e2da')
      swipe(s,s*z+1.86,stripe-.5,sill+6,stripe+2,t-7,1.32,ivory)
     }
     for(let i=1;i<n;i++){
      const x=backTop+i*(frontTop-backTop)/n
      board(x,(t+sill)/2,z+s*1.6,bus?4:3,t-sill,1,frame,0,0)
     }
     if(!rig&&!bus&&!tractor)board(mid+7,sill-5,s*(B-4),8,2,1.6,black,0,0)
    }
   }else{
    board(mid,sill+.2,0,front-rear-4,1,width-7,black,0,0)
    for(const s of sides){
     board(mid-13,sill+5,s*W*.21,9,16,22,iron,0,1)
     board(mid-14,sill+14,s*W*.21,8,6,15,black,0,.65)
    }
   }
   for(const s of sides){
    if(s<0&&(open||rig))continue
    const x=s>0?front:rear,dx=s>0?-rake:tail
    // Offset layers perpendicular to the glass, even on the low race car.
    const slope=dx/(rise-1),normal=Math.hypot(1,slope)
    const end=(y,offset)=>x+slope*(y-sill+1)+s*offset*normal
    const low=sill+2,high=roof-5,span=high-low
    pane(end(sill,1),sill,end(roof-3,1),roof-3,width-4,2.3,frame,.45)
    pane(end(low,2.26),low,end(high,2.26),high,width-9,.42,glass)
    // Simple shapes behind the glass suggest seats and a low dashboard.
    const patch=(points,c,off)=>{
     const g=new T.BufferGeometry(),p=[]
     for(const i of [0,1,2,0,2,3]){
      const [u,v]=points[s>0?i:3-i],y=low+span*v
      p.push(end(y,off),y,u*(width-9))
     }
     g.setAttribute('position',new T.Float32BufferAttribute(p,3));add(g,c)
    }
    for(const t of [-.23,.23])patch([[t-.12,0],[t-.12,.45],[t+.12,.45],[t+.12,0]],'#91b6b7',2.58)
    patch([[-.5,0],[-.5,.19],[.5,.19],[.5,0]],'#7c9fa4',2.7)
    patch([[.14,.52],[.27,.93],[.35,.93],[.22,.52]],'#d1e2da',2.8)
   }
   if(!tractor)for(const s of sides){
    const x=front-4,y=sill+4
    board(x,y-1,s*(B-2),4,3,12,frame,0,0)
    board(x,y+2,s*(B+4),rig||bus?7:5,rig||bus?12:6,9,rig||bus?frame:color,0,.6)
   }
   if(open)pane(front-.6,sill+2,frontTop+.5,roof-4,width-9,.8,'#78959a')
   const hoodEnd=A-(sport||race?24:12)
   if(front<hoodEnd){
    board((front+hoodEnd)/2,sill+.05,0,hoodEnd-front,.6,W-11,lid,0,0)
    if(race)for(const s of sides)board((front+hoodEnd)/2,sill+.55,s*6,hoodEnd-front,.6,7,ivory,0,0)
   }
   for(const s of sides){
    const lamp=rig||bus?12:sport||race?6:8
    board(s*(A-3),base+2,0,6,5,W-6,'#888b82',0,.85)
    board(s*(stock?A:A-.18),base+3,0,1,5,15,paper,0,.4)
    if(!stock){
     // Rubbed bumper corners and a short plate mark, facing both roads.
     mountMatrix=new T.Matrix4().makeRotationY(s*pi/2)
     swipe(1,A+.5,-5,base+3,3.5,base+3.04,1.37,frame)
     swipe(1,A+.14,-B+6,base+3.42,-B+17,base+3.3,1.4,stone)
     swipe(1,A+.14,-B+19,base+3.28,-B+23,base+3.19,.94,stone)
     mountMatrix=null
    }
    for(const t of sides){
     const y=sill-lamp/2-(s>0?nose+2:5),z=t*W*.32
     if(bug||id==='jeep'||tractor){
      bar([s*(A-6),y,z],[s*(A-2),y,z],6,s>0?ivory:'#d24b39',6,1.1,12)
     }else board(s*(A-4),y,z,4,lamp,W*.16,s>0?'#fff9d9':'#932f2d',0,.85)
    }
   }
   const grilleY=sill-nose-(rig||bus?9:6)
   if(id==='jeep'){
    for(let i=-2;i<=2;i++)board(A-3,grilleY,i*5,3,12,2.7,frame,0,0)
   }else if(!bug){
    board(A-3,grilleY,0,3,rig||bus?10:4,W*.32,frame,0,0)
    if(rig||bus)board(A-1.3,grilleY,0,.6,2,W*.28,stone,0,0)
   }
   // Recessed wheel openings sit behind the spinning tire faces.
   for(const wheel of group.children){
    if(!wheel.userData.radius)continue
    const {x,y:R}=wheel.position
    for(const s of sides){
     if(stock){
      const arc=new T.Shape()
      arc.absarc(x,R,R+2,0,pi,false);arc.closePath()
      outline(arc,0,0,s*(B-3.2),1.2,trim,0)
     }else add(new T.CircleGeometry(R+2,10,0,pi).rotateY(s>0?0:pi).translate(x,R,s*(B-2.6)),trim)
    }
   }
   function discRear(x,y,z,r,c){
    bar([x-1,y,z],[x+1,y,z],r,c,r,0,16)
   }
   if(rig){
    const back=-A+6,end=rear-5,len=end-back,cx=(back+end)/2
    if(id==='mixer'){
     const drumGeo=new T.LatheGeometry([[0,-.5],[39,-.46],[57,-.15],[56,.13],[28,.47],[0,.5]].map(([x,y])=>new T.Vector2(x,y*(len-16))),20)
     drumGeo.rotateZ(-1.36).translate(cx,sill+57,0)
     if(shell)add(drumGeo.clone().translate(-cx,-sill-57,0).scale(1.018,1.034,1.034).translate(cx,sill+57,0),ink,true)
     add(drumGeo,stone)
     for(const i of [-1,1])add(new T.TorusGeometry(56,4,5,18).rotateY(pi/2).rotateZ(.21).translate(cx+i*23,sill+57+i*5,0),clay)
    }else{
     const boxTop=id==='fireEngine'?top-32:top
     board(cx,(sill+boxTop)/2-3,0,len,boxTop-sill+6,W-6,id==='delivery'||id==='iceCream'?paper:color,0,1.5)
     const cy=(sill+boxTop)/2
     if(id!=='iceCream')for(const s of sides){
      const z=B-2.69
      const edge=id==='delivery'?brown:trim
      swipe(s,z,back+3,boxTop-3.4,cx+11,boxTop-3.13,2.32,edge)
      swipe(s,z,cx+18,boxTop-3.21,end-3,boxTop-3.5,1.45,edge)
      swipe(s,z,end-3,boxTop-4,end-3.4,sill+3,1.78,edge)
      swipe(s,z,back+3,sill+1,back+3.1,boxTop-4,1.6,edge)
     }
     if(id==='ambulance'){
      for(const s of sides){
       board(back-1,cy,s*W*.211,3,boxTop-sill-8,W*.414,stone,0,.6)
       board(back-3,cy+9,s*W*.211,2,19,W*.29,frame,0,.5)
       board(back-4,cy+9,s*W*.211,1,15,W*.26,glass,0,0)
       board(back-3,cy-9,s*W*.211,2,6,W*.414,red,0,0)
      }
     }else if(id==='camper'){
      board(back-1,cy+7,0,3,34,W*.65,frame)
      board(back-3,cy+7,0,2,29,W*.6,glass,0,0)
      board(back-1,cy-27,0,3,8,W-6,clay,0,0)
     }else if(id==='iceCream'){
      // The offline icon renderer rasterizes flat triangles without a DOM.
      const thumbnail=typeof document==='undefined'
      if(!thumbnail){
       const panelH=boxTop-sill+6
       const rearSign=new T.Mesh(new T.PlaneGeometry(W-6,panelH),softierSign(T,true))
       rearSign.name='Miss Softier · rear';rearSign.rotation.y=-pi/2
       rearSign.position.set(back-.35,cy-3,0);group.add(rearSign)
      }
      const sign=thumbnail?null:softierSign(T,false)
      for(const s of sides){
       if(sign){
        const panel=new T.Mesh(new T.PlaneGeometry(len,boxTop-sill+6),sign)
        panel.name='Miss Softier · service window';panel.rotation.y=s>0?0:pi
        panel.position.set(cx,cy-3,s*(B-2.65));group.add(panel)
       }else{
        const x=cx-36*s,z=s*(B-2)
        flat([[x-12,cy],[x,cy-22],[x+12,cy]],z,2,sand,1)
        disc(x,cy+9,z,15,ivory,2,1)
        disc(x-8,cy+21,z+s*2,6,'#cc423c')
        rounded(cx+28*s,cy-5,z,65,35,2,3,glass)
        for(let j=-4;j<=4;j++)board(cx+28*s+j*8,cy+8,z+s*2,8,9,2,j%2?ivory:'#cc423c',0,0)
       }
       const hatch=cx+s*28
       board(hatch,boxTop-29,s*(B-.4),72,2,8,'#903835',0,.55)
       board(hatch,boxTop-65,s*B,71,2.3,10,iron,0,.55)
       board(hatch,boxTop-64,s*B,71,1,10,ivory,0,0)
       for(const x of [back+6,end-6])board(x,boxTop+1,s*(B-7),6,3,5,'#ed9a41',0,.5)
      }
      board(cx-9,boxTop+3,0,38,6,47,ivory,0,.8)
      for(let i=-3;i<=3;i++)board(cx-9+i*4,boxTop+3,0,2,3,48,iron,0,0)
     }else if(id==='garbage'){
      board(back-1,cy-10,0,3,boxTop-sill-40,W-22,frame)
      board(back-4,sill+11,0,6,14,W-18,iron)
     }else{
      board(back-1,cy,0,3,boxTop-sill-13,W-20,stone)
      for(let j=1;j<=4;j++)board(back-3,sill+j*(boxTop-sill)/5,0,1,1,W-21,iron,0,0)
     }
     for(const s of sides){
      const z=s*(B-2),y=(boxTop+sill)/2
      if(id==='ambulance'){
       board(cx,y,z,40,12,2,red,0,0);board(cx,y,z,12,40,2,red,0,0)
      }else if(id==='fireEngine'){
       for(let i=-1;i<=1;i++)board(cx+i*len*.3,y,z,len*.27,boxTop-sill-15,3,stone)
       bar([back,top-11,s*17],[end,top-11,s*17],4,sand,4,1)
      }else if(id==='iceCream'){
       board(mid,sill-3,z,front-rear-4,3,2,ivory,0,0)
       board(mid-20,sill-9,z,10,2.3,2,frame,0,.3)
      }else if(id==='camper'){
       for(const i of [-1,1])rounded(cx+i*len*.235,y,z,len*.39,39,3,6,glass)
       board(cx,y-27,z,len-8,8,2,clay,0,0)
      }else if(id==='garbage'){
       for(let j=-2;j<=2;j++)tube([cx+j*len*.19-12,sill,z],[cx+j*len*.19+12,top-6,z],3,green)
      }else{
       board(cx,y,z,len-8,11,2,denim,0,0)
       disc(cx,y,z+s*2,24,yellow,3)
       for(let j=0;j<3;j++)board(cx,y+8-8*j,z+s*4,26-j*5,3,2,ink,0,0)
      }
     }
     if(id==='fireEngine'){
      for(let x=back;x<end;x+=18)tube([x,top-11,-17],[x,top-11,17],2,stone)
      for(const x of [back+25,end-25])board(x,top-23,0,8,21,41,iron)
     }
    }
   }
   if(light)for(const s of sides)board(mid,roof+4,s*15,14,7,29,s>0?'#de5548':'#437aa7')
   if(id==='taxi'){
    board(mid,roof+5,0,26,10,29,paper,0,.8)
    for(const s of sides)lettering(s,'TAXI',mid,roof+5,15.5,6,ink,.91,.83)
   }
   if(bus){
    for(const s of sides){
     board(rear-1,roof-12,s*39,4,8,11,red)
     for(let i=0;i<2;i++)board(0,sill-15-i*21,s*(B-4),L-18,3,2,black,0,0)
    }
    lettering(1,'SCHOOL BUS',0,sill-25,B-2,10,black)
   }
   // Keep the old asset ID so saved placements also get the new station wagon.
   if(wagon)for(const s of sides)board(0,sill-3,s*(B-4),L-24,3,1.5,ivory,0,0)
   if(id==='jeep'){
    bar([-A-3,sill,0],[-A+6,sill,0],18,black,18,1.4,18)
    discRear(-A-4,sill,0,9,rim)
   }else if(!rig&&!tractor){
    board(-A+3,sill-8,0,3,4,15,trim,0,0)
    board(-A+1,sill-8,0,1.3,2,10,stone,0,0)
    if(!open&&!bus&&!van&&rear>-A+12)board((-A+7+rear)/2,sill+.04,0,A-7+rear,.6,W-11,lid,0,0)
   }
   if(id==='pickup'){
    board(-A*.54,sill+.5,0,A*.79,2,W-20,frame,0,0)
    board(-A*.54,sill+1.6,0,A*.71,.5,W-28,'#687775',0,0)
    for(const s of sides)board(-A*.54,sill+5,s*(B-8),A*.8,10,6,color)
    board(-A+9,sill+5,0,5,10,W-17,color)
   }
   if(tractor)drum(A*.52,0,sill,42,3,iron)
   if(race||id==='sports'){board(-A+14,sill+9,0,16,4,W,trim);for(const s of sides)board(-A+14,sill+4,s*B*.6,4,10,3,iron)}
   for(const s of sides){
    const z=s*(B-4)
    if(id==='taxi')for(let i=-4;i<=4;i++){
     const x=i*6,y=sill-9+Math.abs(i%2)*5
     paint(s,B-3,[[x-2.5,y-2.5],[x+2.5,y-2.5],[x+2.5,y+2.5],[x-2.5,y+2.5]],ink)
    }
    if(van)board(0,sill-6,z,L-18,5,2,bus?ink:paper,0,0)
    if(id==='police'){
     if(s<0){anchor=new T.Group();anchor.name='Patrol door paint';group.add(anchor)}
     board(21,sill-10,z,56,20,2,ivory,0,0)
     const badge=new T.Shape()
     badge.moveTo(-8,6);badge.lineTo(0,8);badge.lineTo(8,6);badge.quadraticCurveTo(8,-4,0,-9);badge.quadraticCurveTo(-8,-4,-8,6)
     outline(badge,20,sill-10,z+s*2,2,yellow,.7)
     disc(20,sill-10,z+s*3,2,black,1,0)
     anchor=null
    }
    if(race){
     disc(0,sill-9,z+s*2,9,paper)
     lettering(s,'7',0,sill-9,s*z+4,9,ink)
    }
   }
  }else switch(id){

   case 'pay':
    board(0,3,0,38,5,30,iron)
    rounded(0,55,0,32,103,23,5,denim)
    rounded(0,84,12,27,38,3,3,iron)
    word('P',0,93,14,11,paper)
    board(0,77,14,18,8,2,mint)
    board(-1,57,13,17,3,1,ink)
    for(let i=0;i<3;i++)disc(-7+i*7,68,14,2,i===0?red:sun)
    break
   case 'steam':{
    board(0,2.75,0,34,5.5,34,iron)
    for(const x of sides)for(const z of sides)fastener(x*13,5.58,z*13,1.44,ink)
    // Adjacent bands share a circumference. No internal disks at the joins.
    for(let i=0;i<6;i++)sleeve(5+14*i,14,11,i%2?paper:clay,true)
    drum(0,0,88,5,13,iron,13,1,16)
    drum(0,0,93,1,10,ink,10,1,12)
    for(let i=0;i<3;i++){
     const pts=[]
     for(let j=0;j<18;j++)pts.push(V((i-1)*8+Math.sin(j*.43+i)*4,95+2*j+(i%2)*4,4*Math.cos(i*2+j*.25)))
     const path=new T.CatmullRomCurve3(pts)
     shape(a=>{
      const wisp=new T.TubeGeometry(path,14,1,5),p=wisp.attributes.position
      for(let j=0;j<=14;j++){
       const t=j/14,center=path.getPointAt(t)
       const width=(1.62+a)*(.055+.945*Math.pow(Math.sin(pi*t),.62))*(1.25-.75*t)
       for(let k=0;k<=5;k++){
        const idx=6*j+k
        const v=V().fromBufferAttribute(p,idx).sub(center).multiplyScalar(width).add(center)
        p.setXYZ(idx,v.x,v.y,v.z)
       }
      }
      return wisp
     },blue,.45)
    }
    break
   }
   case 'crownBox':
    board(0,22,0,39,42,30,clay);board(0,44,0,43,5,33,red)
    board(0,38,16,28,4,3,ink)
    stroke([[-10,24,16],[-7,12,16],[8,12,16],[10,24,16],[5,18,16],[0,27,16],[-5,18,16],[-10,24,16]],1.9)
    break
   case 'postbox':{
    // The neighborhood's green relay box has a locked service door.
    // Build the rolled roof and side walls as one continuous pressed shell.
    const shade='#34493f',rim='#273a34'
    function arch(r,foot,z,depth,color,edge){
     const path=new T.Shape()
     path.moveTo(-r,foot);path.lineTo(-r,51)
     path.absarc(0,51,r,pi,0,true)
     path.lineTo(r,foot);path.closePath()
     outline(path,0,0,z,depth,color,edge)
    }
    for(const x of [-14.8,14.8])for(const z of [-10,10]){
     board(x,6.6,z,2.5,12,3,shade,0,.46)
     board(x,.57,z,4.5,1.14,4.4,iron,0,.33)
    }
    arch(17,11,-.5,23,pine,.95)
    arch(16.5,12,11,1.2,rim,.3)
    arch(15.4,13,11.7,1,pine,.25)
    arch(12.3,14,12.2,.53,shade,0)
    arch(11.6,14.7,12.5,.47,pine,0)
    for(const y of [21,45])board(13,y,12.6,2.2,5.2,1.7,shade,0,.25)
    board(-13.5,32,12.75,2.6,38,1.46,shade,0,.32)
    board(-11.2,42,13.25,5.2,4.9,1.8,rim,0,.36)
    bar([-10.5,42,14],[-10.5,42,15],1.75,brown,1.75,.25,9)
    board(-10.5,42,15.06,.6,1.6,.26,ink,0,0)
    word('MAIL',0,51,12.93,4.4,shade,.98,.84)
    for(const y of [30,44.5])board(.2,y,12.83,18,.56,.35,shade,0,0)
    board(-3,16.3,12.82,8,.53,.33,iron,0,0)
    board(3.3,16.4,12.82,2.4,.44,.33,iron,0,0)
    break
   }
   case 'parkStone':
    drum(0,0,-4,20,5.8,stoneMix(stone,brown,.29),5.2,.65,10)
    // Only the upper hemisphere clears the collar.
    shape(a=>new T.SphereGeometry(5.2+a,10,3,0,2*pi,0,pi/2).translate(0,16,0),stoneMix(stone,sand,.45),.65)
    break
   case 'parkPier':{
    const cream=stoneMix(sand,paper,.28),buff=stoneMix(stone,brown,.28),shade=stoneMix(brown,stone,.2),jade=pine,dark=stoneMix(pine,ink,.55)
    board(0,1,0,52,11,52,shade,0,.85)
    board(0,17,0,48,23,48,buff,0,.86)
    board(0,30,0,49,5,49,cream,0,.8)
    for(const [y,r,h] of [[33,16,4],[37,14,6],[43,12,3],[46,15,3]])drum(0,0,y,h,r,buff,r,.6,14)
    drum(0,0,49,128,9,cream,7,.85,16)
    for(let i=0;i<6;i++){
     const y=49+i*21,r=9-i/3
     drum(0,0,y,2,r+.8,shade,r+1,.3,14)
     for(let j=0;j<10;j++){
      const a=j*pi/5,x=Math.sin(a),z=Math.cos(a)
      bar([x*r,y+3,z*r],[x*(r-.35),y+18,z*(r-.35)],.54,buff,.4,0,4)
     }
    }
    for(const y of [49,91,133,174]){
     for(let j=0;j<8;j++){
      const a=j*pi/4,x=Math.sin(a),z=Math.cos(a),r=y===174?14:10
      bar([x*7,y,z*7],[x*r,y+9,z*r],2.7,buff,.5,.48,6)
     }
    }
    drum(0,0,175,6,8,cream,14,.7,12)
    drum(0,0,181,3,14,buff,14,.7,12)
    for(const s of sides){
     for(const t of sides)bar([s*5,184,t*5],[s*4,199,t*4],.9,dark,.9,0,5)
     bar([s*5,186,-5],[-s*4,197,-4],.55,jade,.55,0,5)
     // One continuous lantern curl instead of fourteen capped strokes.
     add(new T.TorusGeometry(3,.85*k,4,12).translate(s*8,204,0),dark)
    }
    drum(0,0,198,6,5,jade,10,.85,14)
    drum(0,0,204,2,10,dark,10,.48,14)
    break
   }
   case 'mail':
    for(const x of sides)for(const z of sides)tube([21*x,0,13*z],[20*x,22,13*z],2.2)
    board(0,40,0,51,51,33,denim)
    bar([-25,64,0],[25,64,0],16.5,denim,16.5,1.1,24)
    board(0,60,17,42,7,3,ink);board(0,65,19,45,2,7,denim)
    board(0,38,17,32,18,2,paper)
    stroke([[-15,46,18.5],[0,36,18.5],[15,46,18.5]],1.1)
    for(const s of sides)disc(20*s,21,17,1.4,iron)
    break
   case 'news':{
    // Compact red street dispenser. Keep edition-specific newsBox
    // racks separate so saved sets retain their own painted covers.
    const enamel='#bc4255',lip='#873343',glaze='#344849'
    rounded(0,36.6,0,37,71.2,32,3.5,enamel)
    board(0,1.5,0,37.4,3,32.4,lip,0,.63)
    board(0,7,16.1,31,7.7,1,lip,0,.34)
    board(0,7,16.65,29.4,6.3,.44,enamel,0,0)
    board(0,37.4,16.4,33,51.8,1.3,lip,0,.34)
    board(0,37.4,17.16,30.5,49.6,1.2,enamel,0,.37)
    rounded(0,45.6,17.8,25,27,1.4,1.85,glaze,.25)
    // The paper sits just behind the latch, inside the glazed door.
    board(-.6,43,18.58,20,20,.48,paper,0,0)
    board(-.6,51.1,18.87,18,2.35,.4,denim,0,0)
    board(-5.9,45.4,18.87,7.2,6.4,.4,blue,0,0)
    board(-5.9,43.8,19.1,7.2,3,.22,pine,0,0)
    for(let j=0;j<7;j++)board(j<4?3.3:-.6,48-j*2.13,18.92,j<4?8.4:j===6?13:18,.81,.37,iron,0,0)
    stroke([[-9,50,19.28],[-4.7,55,19.28]],.67,ivory)
    stroke([[-5,51,19.28],[-3,53.4,19.28]],.36,ivory)
    for(const y of [39,50])board(13,y,19.2,2.8,2.3,4,lip,0,.31)
    board(13,44.5,21,3.1,13.5,1.9,enamel,0,.47)
    board(0,67.2,16,34,7.6,1.35,enamel,0,.44)
    word('FREE',0,67.15,16.92,5.7,ivory,1.02,.87)
    board(0,23,17.9,22,14,.68,denim,0,.23)
    word('SUN',0,24.2,18.48,5.95,paper,.95,.97)
    board(-1.4,18.6,18.32,13,.7,.24,sun,0,0)
    board(7.1,18.6,18.32,2,.68,.24,sun,0,0)
    break
   }
   case 'tub':case 'pot':{
    const tub=id==='tub',r=tub?35:25,h=tub?43:33,c=tub?brown:clay
    drum(0,0,1,h-5,r*.76,c,r);drum(0,0,h-6,6,r+2,c)
    if(tub)for(const y of [8,30])hoop(0,y,0,r*.76+y*.24,1.4,iron,true)
    drum(0,0,h,1,r-2,iron);flowers(0,h,0,r)
    break
   }
   case 'planter':
    board(0,16,0,107,30,38,clay);board(0,32,0,112,7,43,sand)
    board(0,36,0,102,1,34,brown)
    for(const x of [-35,0,35])flowers(x,36,0,26)
    break
   case 'chessTable':
   case 'dominoTable':{
    const chess=id==='chessTable',pine='#345b52',cream='#fff6df',slate='#454944'
    // The board paint and pips sit entirely on solid surfaces. Keep the
    // markings with their original idle/move group when play begins.
    function inlay(x,z,color){
     add(new T.PlaneGeometry(7.5,7.5).rotateX(-pi/2).translate(x,49.7,z),color)
    }
    function spot(x,y,z,r,color,n){
     add(new T.CircleGeometry(r,n).rotateX(-pi/2).translate(x,y,z),color)
    }
    // Cast pedestal, stone lip and two short park benches. The board runs along X.
    bar([0,0,0],[0,5,0],17,iron,12,1,12)
    bar([0,5,0],[0,43,0],6,iron,6,1,10)
    bar([0,37,0],[0,44,0],7,iron,16,1,10)
    board(0,46,0,71,5,71,slate)
    board(0,49,0,68,1,68,chess?cream:opt.dominoes?pine:wood,0,0)
    for(const s of [-1,1]){
     for(const z of [-17,17]){
      for(const x of [48,68])bar([s*(x+(x-58)*.23),0,z],[s*x,26,z],1.6,iron,1.6,.7)
      bar([s*68,25,z],[s*74,54,z],1.6,iron,1.6,.7)
      bar([s*46,24,z],[s*70,24,z],1.7,iron)
     }
     // Leave a short rubbed edge on each plank, clear of the seated player.
     for(let j=0;j<3;j++){
      const x=s*(49+j*9)
      board(x,27,0,8,3,47,wood,0,.7)
      for(const z of sides)spot(x,28.57,z*17,.84,iron,6)
      add(new T.PlaneGeometry(.78,14+j*2).rotateX(-pi/2).translate(x-2.9*s,28.57,6-j*5),sand)
     }
     for(let j=0;j<2;j++){
      const x=s*(69+j*2),y=40+j*9
      board(x,y,0,3,8,47,wood,0,.7)
      for(const z of sides)add(new T.CircleGeometry(.92,6).rotateY(s*pi/2).translate(x+1.57*s,y,z*17),iron)
      add(new T.PlaneGeometry(19+j*7,.83).rotateY(s*pi/2).translate(x+1.57*s,y+2.9,j?4:-8),sand)
     }
    }
    function joint(s,x,y,z){
     anchor=new T.Group();anchor.name='Move '+s;anchor.position.set(x,y,z);group.add(anchor)
    }
    if(chess){
     for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)
      inlay((i-3.5)*7.5,(j-3.5)*7.5,pine)
     for(const s of [-1,1]){
      const idle=new T.Group();idle.name='Idle chess '+s;group.add(idle)
      // Echo the warm carved foot and charcoal body of the seated chess art.
      const c=s<0?cream:slate
      for(const [rank,file,type] of [[0,4,'king'],[1,2,'bishop'],[1,6],[2,4],[2,1],[3,5],[1,0],[0,7,'rook']]){
       const x=s*(3.5-rank)*7.5,z=s*(file-3.5)*7.5,h=type?8:5
       if(type==='rook')joint(s,x,49.8,z)
       else anchor=idle
       bar([x,49.8,z],[x,51,z],2.8,s<0?sand:ink,2.5,.35,8)
       bar([x,51,z],[x,49+h,z],2.1,c,1.1,.4,8)
       if(type==='rook')board(x,57,z,5,2,5,c,0,.4)
       else{
        shape(d=>new T.SphereGeometry(1,8,5).scale(1.9+d,2+d,1.9+d).translate(x,49+h,z),c,.35)
        if(type==='king'){board(x,60,z,1,4,1,c,0,.25);board(x,61,z,3.5,1,1,c,0,.25)}
       }
       anchor=null
      }
     }
    }else if(opt.dominoes){
     function tile(x,z,a,b,cross=false){
      board(x,50.6,z,cross?6:12,2, cross?12:6,cream,0,.45)
      board(x,51.65,z,cross?5:.35,.15,cross?.35:5,ink,0,0)
      for(const [n,side] of [[a,-1],[b,1]]){
       for(const [u,v] of [[0,0],[1,1],[-1,-1],[-1,1],[1,-1],[0,1],[0,-1]].slice(n%2?0:1,n%2?n:n+1)){
        const i=3*side+u*1.55,j=v*1.55
        spot(x+(cross?j:i),51.76,z+(cross?i:j),.55,ink,7)
       }
      }
     }
     const idle=new T.Group();idle.name='Idle dominoes';group.add(idle)
     anchor=idle
     tile(0,0,5,5,true);tile(-10,0,2,5);tile(10,0,5,4)
     for(const s of [-1,1]){
      anchor=idle
      for(let j=0;j<3;j++)tile(s*26,(j-1)*9,j+1,5-j)
      joint(s,s*13,50.6,s*19);tile(s*13,s*19,s<0?2:4,3,true);anchor=null
     }
    }else{
     const idle=new T.Group();idle.name='Idle checkers';group.add(idle)
     for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const x=(i-3.5)*7.5,z=(j-3.5)*7.5,s=i<4?-1:1
      anchor=idle
      inlay(x,z,(i+j)%2?cream:pine)
      if((i+j)%2||i===3||i===4)continue
      if(i===2&&j===4||i===5&&j===3)joint(s,x,49.8,z)
      shape(a=>new T.CylinderGeometry(3.08+a,3.08+a,1.37+2*a,12).translate(x,50.485,z).toNonIndexed(),s<0?'#a7352c':'#231f1c',.23)
      spot(x,51.24,z,2.75,s<0?'#eb5c40':'#49474a',12)
      spot(x,51.32,z,1.94,s<0?'#ca4133':'#323236',12)
     }
     anchor=null
    }
    break
   }
   case 'guard':{
    const w=72,h=36
    for(const z of [-34,34]){
     for(let i=0;i<=w*2;i+=12)tube([i-w,0,z],[i-w,h,z],1.15,iron,.54)
     for(const y of [4,h-5])tube([-w,y,z],[w,y,z],1.5,iron,.84)
    }
    for(const x of sides){
     for(const y of [4,h-5])tube([w*x,y,-34],[w*x,y,34],1.5)
     for(let i=1;i<6;i++)tube([w*x,0,-34+i*68/6],[w*x,h,-34+i*68/6],1.15,iron,.54)
    }
    break
   }
   case 'board':{
    // Rotate the frame, inset and lettering together. Both approaches read
    // left to right, with the lettering attached to the slope of the slate.
    const {umber}=streetKit.colors(opt.tone??3)
    const lean=Math.atan2(22,75),height=39*Math.cos(lean)+1.8*Math.sin(lean)
    for(const side of sides){
     mountMatrix=new T.Matrix4().makeRotationY(side<0?pi:0)
      .multiply(new T.Matrix4().makeTranslation(0,height,13))
      .multiply(new T.Matrix4().makeRotationX(-lean))
     for(const x of [-22,22])board(x,0,0,4,78,3.6,brown,0,.74)
     for(const y of [-28,37])board(0,y,0,40,4,3.6,brown,0,.74)
     board(0,4.5,0,40,61,2.6,pine,0,.35)
     const {line,label,finish}=flatPen(paper,0,1.92,true)
     label('CAFE',25,8.35,9.3,1.33)
     line([[-16,17],[-4,17.4],[6,17]],.73,sun)
     line([[8,17.2],[15,17.5]],.56,sun)
     label('COFFEE',10.5,5.6,5.6,.9)
     label('BAGELS',1.8,5.45,5.3,.86)
     line([[-7,-10],[5,-10.3],[4,-15],[2,-17],[-4,-17],[-6,-15],[-7,-10]],1.04)
     line([[5,-11],[8,-11],[8.4,-13],[7,-14.7],[4,-15]],.85)
     line([[-9,-19],[-1,-19.6],[9,-18.8]],.81,sun)
     for(const x of [-3,1])line([[x,-8],[x-.6,-6],[x+.3,-4]],.7)
     for(const x of [-22,22]){
      line([[x,-22],[x+.18,-13]],.72,sand,2.06)
      line([[x,16],[x-.2,27]],.54,umber,2.06)
     }
     finish()
     mountMatrix=null
    }
    for(const x of [-22,22])board(x,30,0,2,1.6,30,umber,0,.34)
    bar([-24.6,75,0],[24.6,75,0],2,umber,2,.55,8)
    break
   }
   case 'crate':crate(0,0,0,65,28);break
   case 'fruit':
    for(const x of sides)for(const z of sides)bar([x*58,0,z*17],[x*58,118-3*z,z*17],2,pine,2,.84,8)
    for(const y of [6,48]){
     board(0,y+.5,0,126,5,43,pine) // Top meets the crates at y + 3.
     for(const s of sides)crate(30*s,y+3,0,57,23)
    }
    for(let i=0;i<6;i++){
     const x=(i-2.5)*22,c=i%2?paper:red
     board(x,118,0,22,4,51,c,.19)
     board(x,107,25,22,12,3,c)
     shape(a=>new T.SphereGeometry(1,12,6).scale(11+a,5+a,2+a).translate(x,102,25),c)
    }
    break
   case 'table':{
    // The pen follows these exact facets. Keep them intact when reducing
    // the pedestal, feet, handle and coffee with the detail slider.
    function inkedDrum(x,z,y,h,r,c,n){
     shape(a=>new T.CylinderGeometry(r+a,r+a,h+2*a,n).translate(x,y+h/2,z).toNonIndexed(),c)
    }
    drum(0,0,9,43,3,iron,3,1,8)
    inkedDrum(0,0,51,7,49,sun,20)
    for(const x of sides)for(const z of sides)tube([0,13,0],[x*23,1,z*19],2.1)
    inkedDrum(17,8,58,17,7,mint,12)
    drum(17,8,74.9,.21,5.45,brown,5.45,0,12)
    shape(a=>new T.TorusGeometry(4,1.2+a,6,12).translate(25,67,8),iron,.72)
    break
   }
   case 'chair':
    for(const x of [-19,19]){
     tube([x,1,17],[x,63,-22]);tube([x,1,-17],[x,30,25])
     dot(x,17.4,6.7,2.6,wood)
    }
    board(0,30,12,44,5,33,mint)
    board(0,54,-15.1,44,23,4,mint,-Math.atan2(39,62))
    break
   case 'parasol':parasol(0,108,0,74);break
   case 'scooter':{
    const frameColor=opt.paint??pine,comet=opt.scooterModel==='comet'
    const wheel=x=>{
     disc(x,10,0,9,iron,6)
     for(const side of sides)disc(x,10,side*3,comet?5.5:4,comet?sun:paper,1,.5)
    }
    // Only the deck and rear wheel swing around the steering tube.
    anchor=new T.Group();anchor.name='whipDeck';anchor.position.set(37,32,0);group.add(anchor)
    wheel(-40)
    board(-5,12,0,68,5,17,frameColor)
    if(comet){
     // The rear mudguard moves with the deck. Keep the soles at y=14.5.
     board(-40,21,0,17,3,10,frameColor)
     board(-32,17,0,3,7,10,frameColor)
     for(const side of sides)board(-5,12,side*8.55,40,1.6,.25,paper,0,.18)
    }
    for(const z of [-4,4])tube([25,12,z],[37,32,z],2.4,frameColor)
    anchor=null
    wheel(40)
    for(const z of [-4,4])tube([40,10,z],[37,32,z],1.9,iron)
    tube([37,31,0],[29,85,0],2.6,frameColor)
    tube([29,85,-19],[29,85,19],1.85,iron)
    for(const side of sides)tube([29,85,side*10],[29,85,side*20],2.65,opt.grip??wood)
    drum(36,0,35,4,3.4,wood)
    if(comet){
     // A sloped leg shield and round headlamp give Comet a vintage profile.
     const shield=new T.Shape()
     shield.moveTo(-6,-18);shield.lineTo(2,-18);shield.lineTo(5,11)
     shield.quadraticCurveTo(5,18,-3,18);shield.lineTo(-6,-18)
     outline(shield,33,44,0,18,frameColor,.72)
     for(const side of sides){
      board(33,50,side*9.1,8,3,.35,paper,0,.22)
      board(32,45,side*9.1,6,2,.35,sun,0,.22)
     }
     tube([30,74,0],[39,74,0],5,frameColor,.65,6.5)
     tube([39,74,0],[41,74,0],5.4,paper,.45,4.8)
    }
    break
   }
   case 'skate':{
    // Length runs along +X. Roll the kicks up past the trucks, keeping the
    // stance flat at y=15. Both prints wrap around the actual kick profile.
    const sections=[]
    for(let i=-10;i<=10;i++){
     const a=Math.abs(i)*pi/20
     if(!i){sections.push([-35,15,13],[35,15,13]);continue}
     const x=Math.sign(i)*(36+14*Math.sin(a))
     const w=13*Math.cos(a),rise=Math.max(0,Math.abs(x)-35)
     sections.push([x,15+rise*rise*.016,w])
    }
    const positions=[],colors=[],uv=[]
    const face=(a,b,c,d,color,print=0)=>{
     const tint=new T.Color(color)
     for(const [x,y,z] of [a,b,c,a,c,d]){
      positions.push(x,y,z);colors.push(tint.r,tint.g,tint.b)
      uv.push(print?(print===1?13+z:55-z)/68:.5,print?.5+x/100:.5)
     }
    }
    const rim=['#30292a','#f2bf71','#ab6033','#ffda90','#30292a']
    const cuts=[0,.58,1.31,1.84,2.76,3.35]
    for(let i=1;i<sections.length;i++){
     const [x,y,w]=sections[i-1],[u,h,r]=sections[i]
     face([x,y,-w],[x,y,w],[u,h,r],[u,h,-r],0xffffff,1)
     face([x,y-3.35,w],[x,y-3.35,-w],[u,h-3.35,-r],[u,h-3.35,r],0xffffff,-1)
     for(const side of sides)for(let j=0;j<rim.length;j++){
      const a=cuts[j],b=cuts[j+1]
      face([x,y-a,w*side],[u,h-a,r*side],[u,h-b,r*side],[x,y-b,w*side],rim[j])
     }
    }
    // One atlas for grip and underside. The middle seam is white so the
    // laminated edge can use vertex colors with the same material.
    const art=document.createElement('canvas')
    art.width=544;art.height=800
    const ctx=art.getContext('2d')
    ctx.scale(8,8);ctx.lineJoin='round';ctx.lineCap='round'
    for(const under of [false,true]){
     ctx.save();ctx.translate(under?55:13,0)
     ctx.beginPath();ctx.rect(-16,0,32,100);ctx.clip()
     skateDesigns.paint(ctx,under?(opt.print??0):(opt.grip??opt.print),under)
     ctx.restore()
    }
    ctx.fillStyle='#fff';ctx.fillRect(29,0,10,100)
    const paint=new T.CanvasTexture(art);paint.anisotropy=8
    const deck=new T.BufferGeometry()
    deck.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    deck.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    deck.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    group.add(new T.Mesh(deck,new T.MeshBasicMaterial({map:paint,vertexColors:true,side:T.DoubleSide})))
    for(const side of sides){
     const x=29*side
     board(x,10.6,0,8,1.45,9,iron,0,.6)
     tube([x-1.6*side,10,0],[x,5.5,0],2.6,'#879b96',.6,1.9)
     disc(x,5.5,0,1.7,'#94aaa7',20,.58)
     for(const t of sides){
      disc(x,5.5,9.8*t,4.9,opt.wheel??'#f38347',5.15,.75)
      disc(x,5.5,12.5*t,3.1,'#fff3d5',.64,.34)
      disc(x,5.5,12.95*t,1.55,'#26252a',.48,0)
     }
    }
    break
   }
   case 'wagon':
    board(0,18,0,73,6,42,red)
    for(const side of sides){
     board(0,27,side*20,75,14,3,red)
     board(0,34,side*20,76,2,4,wood)
     board(36*side,27,0,3,15,38,red)
     for(const x of [-24,24]){
      disc(x,10,side*21,9,iron,6)
      disc(x,10,side*24,4,ivory,2)
     }
    }
    tube([34,18,0],[94,53,0],1.7,iron)
    tube([94,53,-8],[94,53,8],2.5,wood)
    break
   case 'newsBox':{
    const v=opt.edition||0,c=['#bc4255','#dc6943','#298278'][v],low=['#873343','#aa4c37','#215954'][v],y=v===1?91:98
    rounded(0,3,0,49,6,39,2,low)
    rounded(0,26,0,v===1?30:44,46,33,3,c)
    rounded(0,(y+42)/2,0,46,y-42,37,4,c)
    board(0,y,0,47,4,41,c,.09)
    rounded(0,65,19,39,42,2,2,low,.45)
    rounded(0,65,20.2,34,36,1,1,'#273739',0)
    for(let j=0;j<4;j++)board(-1,49+j*1.6,21,27,1.2,1,ivory,0,0)
    if(v!==2){
     board(-2,66,21,21,25,1,ivory,0,0)
     board(-2,75,22,18,3,.4,low,0,0)
     board(-6,67,22,8,8,.5,denim,0,0)
     for(let i=0;i<6;i++)board(i<4?3:-2,70-i*2.5,22,i<4?7:17,.8,.4,iron,0,0)
     stroke([[-14,72,22.5],[-9,80,22.5]],.84,ivory)
     rounded(18,65,22,3,14,4,1,c)
    }
    word('FREE',0,y-7,19.2,6,ivory,1,.96)
    board(0,28,17.1,v===1?26:35,16,1,v===0?denim:low,0,.3)
    word(['POST','SUN','DAILY'][v],0,29,18,7,ivory,.87,.92)
    for(const [x,h] of [[-11,13],[10,40]])board(x,h,17.6,8,4,.7,x>0?ivory:gold,0,0)
    stroke([[-9,9,18],[-6,17,18],[-4,8,18],[0,15,18],[3,9,18],[7,17,18],[6,7,18],[11,12,18]],.83,ivory)
    break
   }
   case 'bike':{
    const skin=opt.bikeSkin, v=skin?0:opt.bikeStyle??0,road=v===1,city=v===3,paint=opt.paint||['#56bcb1','#99bcdc','#ffbf24','#364c50'][v]
    const tyre='#302e2c',steel='#acb6ad',leather='#744634',trim=v===2?'#4dc2c0':'#ed6252'
    const top=[-13,v===0?46:54,0],head=[23,56,0],hub=[0,24,0]
    // A wrapped tube has the same radius, axis, ends and outline as the stock BMX.
    // The five paint regions share one atlas. Circumference repeats at the seam.
    const wraps=[],uv=[]
    function painted(part,a,b,r,edge){
     if(!skin)return tube(a,b,r,paint,edge)
     const start=V(...a),axis=V(...b).sub(start),length=axis.length(),mid=start.addScaledVector(axis,.5)
     const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize())
     // Carry each stay outside the tire until it clears the tread, then taper to the joint.
     const cylinder=d=>{
      const g=new T.CylinderGeometry(r+d,r+d,length+2*d,10,part>=3?12:1).rotateY(-pi/2)
      const pos=g.attributes.position
      if(part>=3)for(let i=0;i<pos.count;i++){
       const t=pos.getY(i)/(length+2*d)+.5
       pos.setZ(i,pos.getZ(i)+a[2]*(t-Math.max(0,4*t-3)))
      }
      return g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q)).translate(...mid.toArray())
     }
     const geo=cylinder(0),pos=geo.attributes.position,tex=geo.attributes.uv
     for(const index of geo.index.array){
      wraps.push(pos.getX(index),pos.getY(index),pos.getZ(index))
      uv.push(tex.getY(index),1-(part+tex.getX(index))/5)
     }
     geo.dispose()
     if(shell)add(cylinder(edge*shell),ink,true)
    }
    for(const x of [-36,36]){
     const t=road?1.8:v===0?3.1:2.35
     shape(a=>new T.TorusGeometry(24-t,t+a,6,20).toNonIndexed().translate(x,24,0),tyre,.72)
     shape(a=>new T.TorusGeometry(24-2*t,.92+a,4,20).toNonIndexed().translate(x,24,0),skin?.rim||ivory,0)
     for(let i=0;i<14;i++)brace([x,24,(i%2?1:-1)*1.7],[x+(24-2*t)*Math.cos(i*pi/7),24+(24-2*t)*Math.sin(i*pi/7),0],.31,iron,4)
     bar([x,24,-5],[x,24,5],2.6,tyre,2.6,.32,8)
     for(const side of sides)add(new T.CircleGeometry(1.14,6).rotateY(side<0?pi:0).translate(x,24,5.1*side),steel)
    }
    for(const s of sides){
     const rear=[-36,24,4*s]
     painted(4,rear,top,1.13,.35);painted(4,rear,hub,1.22,.35)
     painted(3,[36,24,4*s],head,1.39,.38)
     bar([-36,24+3*s,5],[0,24+6*s,5],.48,tyre)
    }
    if(city)stroke([[-5,35,0],[4,36,0],[12,40,0],[19,48,0],head],2.16,paint)
    else painted(0,top,head,1.94,.48)
    painted(1,hub,head,2.1,.51);if(!skin)tube([9.2,36.8,0],[13.8,43.2,0],2.23,trim,0)
    painted(2,hub,top,1.82,.4)
    if(skin){
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(wraps,3))
     geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
     group.add(new T.Mesh(geo,new T.MeshBasicMaterial({map:skin.map})))
    }
    tube(top,[-17,62,0],1.26,steel,.35)
    shape(a=>new T.SphereGeometry(1,12,6).scale(9+a,2.25+a,4.7+a).translate(-17,63,0),city?leather:skin?.seat||tyre,.6)
    tube(head,[20,68,0],1.32,steel,.3)
    for(const s of sides){
     const grip=[city?14:23,road?69:74,s*14]
     tube([20,68,0],grip,1.15,steel,.32)
     stroke([grip,[grip[0]-6,grip[1],s*16]],2.4,city?leather:skin?.grip||tyre)
     if(road)stroke([grip,[27,68,s*14],[28,64,s*14],[25,61,s*14],[20,61,s*14]],2.05,tyre)
     if(opt.ridePedals){
      const arm=new T.Group(),pad=new T.Group()
      arm.name='Crank '+s;pad.name='Pedal '+s
      arm.position.set(0,24,0);pad.position.set(s*7,24+s*6,s*11)
      group.add(arm,pad);(group.userData.pedals??=[]).push({s,arm,pad,grip})
      anchor=arm
      bar([0,24,s*6],[s*7,24+s*6,s*6],1.1,tyre)
      bar([s*7,24+s*6,s*6],[s*7,24+s*6,s*11],1,tyre)
      anchor=pad
      board(s*7,24+s*6,s*11,8,1.8,7,skin?.pedal||tyre,0,.28)
      anchor=null
     }else{
      bar([0,24,s*6],[s*7,24+s*6,s*6],1.1,tyre)
      board(s*7,24+s*6,s*9,6,1.8,6,tyre,0,.28)
     }
    }
    shape(a=>new T.TorusGeometry(5.7,1+a,4,12).translate(0,24,5),iron,.72)
    bar([0,24,-6.5],[0,24,6.5],2.5,steel,2.5,.4,8)
    dot(-29,37,0,2,red);dot(24,62,0,2.25,ivory)
    if(road||v===2){
     tube([-1,34,0],[-5,45,0],3,trim,.43)
     tube([-5,45,0],[-6,48,0],1.5,tyre,.2)
    }
    if(v===2){
     bar([-36,24,-5],[-43,74,-5],.6,tyre)
     const flag=new T.Shape();flag.moveTo(-43,74);flag.lineTo(-61,70);flag.lineTo(-42,65);flag.closePath()
     outline(flag,0,0,-5,1,trim,.35)
    }
    if(city){
     board(37,52,0,25,2,17,iron)
     for(const s of sides){
      for(let i=-2;i<=2;i++)bar([37+i*5,53,s*8],[37+i*6,65,s*10],.54,tyre)
      for(let i=0;i<4;i++)bar([27-i*.66,53+4*i,s*(8+i*.66)],[47+i*.66,53+4*i,s*(8+i*.66)],.58,tyre)
      bar([37+s*12,65,-10],[37+s*12,65,10],.58,tyre)
     }
     for(let i=-1;i<=1;i++){
      const x=37+i*7,y=77-Math.abs(i)*4
      bar([37+i*4,53,0],[x,y,0],.54,pine)
      add(new T.SphereGeometry(1,6,4).scale(2.5,1.3,1).translate(x+2,y-6,0),green)
      for(let j=0;j<5;j++)add(new T.SphereGeometry(1.75,6,4).translate(x+2*Math.cos(j*1.257),y+2*Math.sin(j*1.257),0),i?pink:red)
      add(new T.SphereGeometry(1.8,6,4).translate(x,y,0),gold)
     }
    }
    break
   }
   case 'rack':
    for(const s of sides)tube([23*s,0,0],[23*s,29,0],3,blue)
    shape(a=>new T.TorusGeometry(23,3+a,9,24,pi).translate(0,29,0),blue,1)
    for(const s of sides)drum(s*23,0,0,3,5,iron)
    break
   case 'cone':
   case 'trafficBarrel':{
    // Continuous profile with two reflective bands. Keep the joins open
    // inside so each stripe adds only a ring of side triangles.
    const barrel=id==='trafficBarrel',n=opt.distant?10:16
    const profile=barrel?[[5,21],[26,20],[35,19.5],[48,19],[57,18.5],[62,18],[66,14]]
                        :[[4,15],[17,11.2],[23,9.45],[31,7.1],[37,5.35],[45,3]]
    if(barrel)drum(0,0,0,5,24,iron,23,.85,n)
    else board(0,2,0,38,4,38,red,0,.8)
    for(let i=1;i<profile.length;i++){
     const [y,r]=profile[i-1],[top,t]=profile[i]
     shape(a=>new T.CylinderGeometry(t+a,r+a,top-y,n,1,true).translate(0,(top+y)/2,0),
      i===2||i===4?paper:barrel&&i===1?red:clay,.8)
    }
    if(barrel){
     drum(0,0,66,.7,14,red,14,.6,n)
     for(const x of sides)board(x*7,69,0,3,6,5,red,0,.6)
     board(0,72,0,17,3,5,red,0,.6)
    }else{
     drum(0,0,45,.7,3,clay,3,.55,n)
     drum(0,0,45.7,.15,1.85,ink,1.85,0,10)
    }
    break
   }
   case 'subway':{
    // Long side faces the curb. The open end is local -X.
    const enamel='#315b53',rim='#52766b',dark='#233e39',brass='#c6aa78'
    for(let i=0;i<8;i++)board(-70+20*i,-5-10*i,0,20,9,80,stone,0,0)
    for(const side of sides){
     const z=side*43
     board(0,2,z,172,5,9,dark)
     board(0,10,z,166,12,5,enamel)
     board(0,59,z,166,4,5,rim)
     for(let i=-7;i<=7;i++)tube([i*10,15,z],[i*10,58,z],1.05,enamel,.36)
     for(const x of [-80,0,80]){
      board(x,31,z,5,61,6,enamel)
      board(x,61,z,7,4,8,rim)
      for(const y of [9,55])oval(x,y,z+side*3,1.3,1.3,1.3,brass,.25)
     }
     tube([-79,46,side*36],[67,-27,side*36],1.65,brass)
     tube([-79,46,side*36],[-79,38,side*36],1.65,brass)
     const x=-80
     board(x,10,z,12,17,12,dark)
     drum(x,z,16,97,4.6,enamel,3.5)
     for(const y of [19,102,111])drum(x,z,y,4,6.8,rim)
     oval(x,128,z,14,14,14,'#60966a',1.5)
     oval(x-6,134,z+9,3.3,3,2,'#afc783',0)
    }
    for(const y of [7,59])board(82,y,0,6,7,89,enamel)
    for(let j=-4;j<=4;j++)tube([82,8,j*9],[82,59,j*9],1.15,enamel,.35)
    board(8,42,47,109,25,3,'#24272b')
    board(8,52,49,105,1,1,paper,0,0)
    word('SUBWAY',-9,41,49,11,paper,.83)
    for(const side of sides){
     const x=43+side*9
     disc(x,41,49,8,side===1?'#75a444':'#de753d',2,0)
     word(side===1?'G':'F',x,41,51,8,paper)
    }
    board(79,41,0,3,25,78,'#24272b')
    word('SUBWAY',0,41,0,11,paper,.93,.69,([u,v])=>[76,v,u])
    break
   }
   case 'fountain':{
    const navy='#354e60',steel='#547184',brass='#cf9e4a',silver='#acc7cd'
    // Fixed cast-metal collars stay concentric with the basin and column.
    function collar(x,y,z,r,t,c,n=16){
     shape(a=>new T.TorusGeometry(r,t+a,4,n).rotateX(pi/2).translate(x,y,z).toNonIndexed(),c,.72)
    }
    function knob(x,y,w,h,d,c){
     shape(a=>new T.SphereGeometry(1,12,8).scale(w+a,h+a,d+a).translate(x,y,0),c)
    }
    drum(12,0,0,3,13,navy,12,1,16)
    drum(12,0,3,5,12,steel,9,1,16)
    shape(a=>new T.CylinderGeometry(4.6+a,9+a,31+2*a,16).translate(12,23.5,0).toNonIndexed(),navy)
    for(const [y,r] of [[3,12],[8,9],[36,5.4],[47,6]])collar(12,y,0,r,.83,steel)
    // Short raised flutes on the sloping foot, with four mounting heads.
    for(let j=0;j<12;j++){
     const a=j*pi/6,u=Math.sin(a),v=Math.cos(a)
     bar([12+10.98*u,4.6,10.98*v],[12+9.26*u,7.45,9.26*v],.46,steel,.46,0,4)
     if(j%3===0)bar([12+11.8*u,1.5,11.8*v],[12+13*u,1.5,13*v],.84,brass,.84,0,6)
    }
    knob(12,43,6.6,7,6.6,steel)
    knob(12,49,5,2.8,5,navy)
    const arm=new T.Shape()
    arm.moveTo(13,34);arm.bezierCurveTo(6,42,0,42,-13,40);arm.lineTo(-13,47)
    arm.quadraticCurveTo(0,49,13,46);arm.closePath()
    outline(arm,0,0,0,6,navy,.88)
    rounded(-13,42,0,13,8,11,2,navy)
    shape(a=>new T.TorusGeometry(2.88,.52+a,5,14).translate(-13,42,5.74),brass,.35)
    disc(-13,42,6,2.75,steel,1.4)
    disc(-13,42,7,1.8,silver,1)
    const profile=[[0,45],[6,45],[13,48],[15,51],[14,51],[10,49],[4,48],[0,48]]
    add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),24).translate(-13,0,0),brass)
    collar(-13,51,0,14.5,1,'#f1c66e',24)
    drum(-13,0,48,1,2.4,navy,2.4,1,12)
    for(const z of sides)add(new T.PlaneGeometry(3,.46).rotateX(-pi/2).translate(-13,49.08,z*.89),silver)
    drum(-22,0,48,5,2.1,silver)
    knob(-22,53,2.2,1.8,2.1,silver)
    for(const s of sides)tube([-22,49,s*2.6],[-22,55,s*2.6],.52,steel,.45)
    const path=Array.from({length:21},(_,i)=>V(...fountainJet(i/20)))
    add(new T.TubeGeometry(new T.CatmullRomCurve3(path),20,.66,6,false),'#85c7d7')
    break
   }
   case 'glassTower':{
    const frame='#343138',panes=['#b93956','#ec9378','#efa832','#244f78','#659db3','#b3d7d3','#f6e9ca','#d189a6','#638369','#614e78']
    for(const s of sides)for(const q of sides){
     const a=33*s,b=33*q
     board(a,3,b,11,6,11,frame)
     tube([a,1,b],[a,62,b],2.4,frame)
     tube([a,7,b],[-a,56,b],1.35,frame,.45)
     tube([a,7,b],[a,56,-b],1.35,frame,.45)
    }
    board(0,61,0,108,6,108,frame)
    drum(0,0,63,115,49.7,frame,49.7,1,48)
    let seed=463
    const pick=()=>((seed=seed*16807%2147483647)-1)/2147483646
    const step=pi/12
    function pane(a,b,y,h,c){
     const panel=new T.CylinderGeometry(50.5,50.5,h-1.3,4,1,true,a+.012,b-a-.024)
     add(panel.translate(0,y+h/2,0),c)
    }
    for(let j=0;j<24;j++){
     const a=j*step
     let y=64,prev=-1
     while(y<177){
      let h=9+Math.floor(pick()*21)
      if(y+h>169)h=177-y
      let index=Math.floor(pick()*panes.length)
      if(index===prev)index=(index+3)%panes.length
      prev=index
      if(pick()<.29){
       pane(a,a+step*.47,y,h,panes[index])
       pane(a+step*.47,a+step,y,h,panes[(index+4)%panes.length])
      }else pane(a,a+step,y,h,panes[index])
      y+=h
     }
    }
    for(const y of [64,101,139,177])hoop(0,y,0,50.8,1.1,frame,true)
    drum(0,0,178,24,56,'#617e8b',3)
    for(let j=0;j<12;j++)tube([56*Math.sin(j*pi/6),178,56*Math.cos(j*pi/6)],[0,203,0],.78,frame,0)
    dot(0,203,0,3,sun)
    break
   }
   case 'stoopSale':{
    // Keep the scallops, finial and portrait beads small relative to the shade.
    const bead=(x,y,z,r,c,b)=>shape(a=>new T.SphereGeometry(r+a,6,4).translate(x,y,z),c,b)
    const hues=[denim,red,leaf,yellow,pink,blue]
    for(const s of sides)for(const q of sides)tube([s*29,1,q*12],[s*23,35,q*10],1.6,brown)
    board(0,35,0,66,3,28,wood)
    board(0,10,0,54,2,22,brown)
    for(let i=0;i<5;i++){
     board(-17+i%2,38+i*3.3,3,21-i%3,3,14,hues[i])
     board(-17+i%2,38+i*3.3,10.1,12,1,.4,ivory,0,0)
    }
    // Flea-market lamp with a scalloped shade.
    drum(19,0,36.5,2.5,8,iron,8,1,12)
    drum(19,0,39,16,1.4,iron,1.4,1,8)
    shape(a=>new T.SphereGeometry(1,12,8).scale(5+a,6+a,5+a).translate(19,43,0),mint)
    drum(19,0,53,11,11,ivory,6)
    for(let i=0;i<14;i++)bead(19+9.6*Math.cos(i*pi/7),53,9.6*Math.sin(i*pi/7),2,ivory,.4)
    bead(19,65,0,1.8,wood,.65)
    board(0,48,-12,2,45,1.6,brown)
    // Marker strokes on the front of the taped card, shared by every stoop.
    const card=new T.Shape()
    card.moveTo(-27,59.7);card.lineTo(-27.7,88.1);card.quadraticCurveTo(2,89.4,27.3,88.4)
    card.lineTo(27,59.1);card.quadraticCurveTo(0,58.7,-27,59.7)
    const lift=5
    outline(card,0,lift,-12,2,ivory,.75)
    for(const side of sides)add(new T.BoxGeometry(7,3.6,.4).rotateZ(-side*.43).translate(side*24,87.6+lift,-10.5),sand)
    function marker(color,width,points,curved=false){
     const path=points.map(([x,y])=>V(x,y+lift,-10.8))
     const pts=curved?new T.CatmullRomCurve3(path).getPoints(points.length*3):path
     let a,b
     pts.forEach((q,i)=>{
      const r=width*(.92+.09*Math.sin(q.x*.72+q.y))
      const tangent=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(i-1,0)]).normalize()
      const n=V(-tangent.y,tangent.x,0).multiplyScalar(r),l=q.clone().add(n),h=q.clone().sub(n)
      if(i)add(new T.BufferGeometry().setFromPoints([a,b,l,b,h,l]),color)
      if(!curved||i===0||i===pts.length-1)add(new T.CircleGeometry(r,9).translate(q.x,q.y,q.z),color)
      a=l;b=h
     })
    }
    const pen=(pts,curve=true)=>marker(ink,.87,pts,curve)
    const paint=(pts,curve=false)=>marker('#bf483c',1.15,pts,curve)
    pen([[-17,83.5],[-20,84.4],[-23,82],[-21,80],[-17.5,79],[-17,76.7],[-20,75.5],[-23,76.4]])
    pen([[-14,83.6],[-7.8,84.4]],false);pen([[-11,83.7],[-10.6,75.8]],false)
    for(const [x,y,t] of [[-2.7,79.8,.18],[6.5,80,-.08]]){
     pen(Array.from({length:13},(_,i)=>{
      const a=i*pi/6+.6
      return [x+3.25*Math.cos(a)+t*4*Math.sin(a),y+4.35*Math.sin(a)]
     }))
    }
    pen([[13.8,75.5],[14.2,84]],false);pen([[14,83.7],[18.4,84.2],[20,81.8],[18.1,79.5],[14,79.3]])
    paint([[-14,71.6],[-17.6,72.5],[-20,70],[-18,68.3],[-14.5,67],[-14,64],[-17,62.7],[-20.5,63.5]],true)
    paint([[-10.8,62.3],[-7,72.2],[-4,62.7]]);paint([[-9.6,66],[-4.5,66.6]])
    paint([[.2,72.1],[-.3,62.7],[5.3,63.2]])
    paint([[14,72.4],[8.8,72],[8.5,62.8],[14,63.1]]);paint([[9,67.5],[13.1,67.8]])
    for(const p of [[[18,69],[21.5,72]],[[19,67.5],[24,68.7]],[[-23,70],[-25,72]]])marker(ink,.48,p)
    // A crate of records and a portrait of the local royalty.
    board(35,8,14,28,16,21,wood)
    for(let i=0;i<6;i++)board(35+i%2,17+i*.65,21-3*i,23,17,2,hues[i])
    disc(35,18,22,7,ink,1)
    disc(35,18,23,2.2,ivory,1,0)
    board(35,9,25,15,7,1,ivory)
    word('1',35,9,26,4)
    board(-33,16,13,26,32,3,brown)
    board(-33,16,15,22,28,1,denim)
    shape(a=>new T.SphereGeometry(1,12,8).scale(7+a,7+a,1.3+a).translate(-34,11,16),ivory)
    disc(-32,18,16,5,ivory)
    bead(-30,19,17.5,.8,ink,0)
    bar([-28,17,17],[-24,16,17],1.6,yellow,.1,.4)
    for(const j of [-1,0,1])bar([-32+2*j,22,17],[-32+3*j,26,17],1.7,yellow,.3,.35)
    break
   }
   case 'roof':{
    // Keep the roof socket and silhouette. Lay tapered stave seams directly
    // on the drum facets so they stay attached at every detail setting.
    const {umber,pine,denim,brown,sand,ink}=streetKit.colors(opt.tone)
    const steel='#'+new T.Color(pine).lerp(new T.Color(ink),.58).getHexString()
    const grain='#'+new T.Color(brown).lerp(new T.Color(sand),.48).getHexString()
    for(const s of sides)for(const q of sides){
     if(opt.distant){
      board(s*31,26,q*26,5,52,5,steel,0,0)
      continue
     }
     board(s*31,2,q*26,7,4,7,steel,0,.5)
     brace([s*31,2,q*26],[s*31,53,q*26],2.45,steel,6)
     brace([s*31,5,q*26],[-s*31,52,q*26],1.24,pine,5)
    }
    const n=opt.distant?12:16,radius=y=>44+(y-51)*2/79
    function course(y,h,r,top,c,open=false){
     shape(a=>new T.CylinderGeometry(top+a,r+a,h+2*a,n,1,open).translate(0,y+h/2,0).toNonIndexed(),c,.6)
    }
    if(opt.distant){
     // Keep the skyline and two dark bands as the facade blends out.
     // Open collars sit over a solid drum without buried caps.
     course(51,79,44,46,brown)
     for(const y of [65,107])course(y-1.6,3.2,radius(y)+1.25,radius(y)+1.25,steel,true)
     course(128,3.9,56,56,steel)
     course(131.9,32.1,56,0,denim,true)
     break
    }
    course(51,79,44,46,brown)
    for(let i=0;i<n;i++){
     const a=i*2*pi/n,b=(i+1)*2*pi/n
     function seam(y,end,u,v,w,c){
      function at(h,t){
       const r=radius(h)+.16
       return [r*((1-t)*Math.sin(a)+t*Math.sin(b)),h,r*((1-t)*Math.cos(a)+t*Math.cos(b))]
      }
      const p=at(y,u),q=at(y,u+w),s=at(end,v),t=at(end,v+w*.48)
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute([...p,...q,...s,...s,...q,...t],3))
      add(g,c)
     }
     seam(51.1,85+3*(i%4),.04,.067,.078,umber)
     seam(88+3*(i%4),128,.067,.04,.056,umber)
     if(i%3!==1)seam(69+i%5,77+i%7,.32,.29,.075,grain)
     if(i%4===1)seam(111,122,.64,.68,.11,grain)
    }
    for(const y of [65,107,128]){
     const r=radius(y)
     course(y-1.6,3.2,r+1.25,r+1.25,steel)
    }
    course(129.6,2.3,56,56,steel)
    course(131.9,32.1,56,1,denim,true)
    course(162,2,4.3,2,steel)
    break
   }
   case 'ball':{
    oval(0,16,0,15,15,15,clay,1.4)
    // Eight panels: two great circles and two bowed channels. Each channel
    // crosses the meridian twice and curls around the side without a pole seam.
    for(const tilt of [0,pi/2])add(new T.TorusGeometry(15,.57,6,48).rotateX(tilt).rotateY(pi/2).translate(0,16,0),ink)
    for(const side of sides){
     const loop=[],pinch=.26,bow=Math.SQRT1_2-pinch
     for(let j=0;j<48;j++){
      const a=j*pi/24,u=Math.sin(a),x=u*Math.SQRT1_2,y=pinch+bow*u*u
      const z=Math.sign(Math.cos(a))*Math.sqrt(Math.max(0,1-x*x-y*y))
      loop.push(V(15*x,16+side*15*y,15*z))
     }
     add(new T.TubeGeometry(new T.CatmullRomCurve3(loop,true),48,.57,6,true),ink)
    }
    break
   }
   case 'cat':{
    // Draw one continuous silhouette, then taper the sides toward the back.
    const cat=new T.Shape()
    cat.moveTo(-19,1)
    cat.bezierCurveTo(-29,6,-24,22,-12,22)
    cat.quadraticCurveTo(-5,23,0,19)
    cat.quadraticCurveTo(-4,26,-1,39)
    cat.quadraticCurveTo(1,41,7,34)
    cat.quadraticCurveTo(12,35,16,33)
    cat.quadraticCurveTo(24,41,24,37)
    cat.bezierCurveTo(25,26,27,19,19,15)
    cat.quadraticCurveTo(17,12,18,7)
    cat.bezierCurveTo(26,6,24,0,19,1)
    cat.quadraticCurveTo(2,0,-19,1)
    outline(cat,0,0,0,15,ink,0)
    for(const s of sides){
     const z=s*7.7
     for(const x of [6,17])oval(x,25,z,1.8,2.15,.5,sun,0)
     stroke([[10,21,z],[11,20,z],[12,21,z]],.76,paper)
     for(let i=0;i<3;i++)stroke([[-18+4*i,17-i,z],[-16+4*i,14-i,z]],.78,paper)
     stroke([[7,1,z],[8,5,z],[11,6,z]],.77,paper)
    }
    add(new T.TubeGeometry(new T.CatmullRomCurve3([[-16,7,0],[-26,10,0],[-30,22,-2],[-26,29,-2],[-22,26,-2]].map(p=>V(...p))),26,2.35,9),ink)
    dot(-22,26,-2,2.35,ink,0)
    break
   }
   case 'pigeon':{
    const joint=(name,x,y,z)=>{
     anchor=new T.Group();anchor.name=name;anchor.position.set(x,y,z);group.add(anchor)
     return anchor
    }
    for(const s of sides){
     joint("Foot"+s,-2,10,s*4)
     tube([-2,1,s*4],[-2,12,s*4],.9,ink,0);bar([-3,1,s*4],[4,1,s*4],.9)
     joint("Wing"+s,1,15,s*5)
     shape(()=>new T.SphereGeometry(1,26,14).scale(11.6,5.7,3.1).rotateZ(-.18).translate(-5.7,13.25,s*6.15),denim,0)
     for(let i=0;i<2;i++)stroke([[-11+i*3,14,s*(8.6+i*.49)],[-9+i*3,11,s*(8.9+i*.25)]],.68)
    }
    anchor=null
    oval(-3,13,0,13,9,8,blue,.87)
    tube([-9,14,0],[-22,18,0],4,denim,.7,2)
    joint('Head',6,16,0)
    oval(8,20,0,6,8,6,pine);dot(10,28,0,7,blue)
    tube([15,26,0],[22,25,0],2.5,sun,.6,.4)
    const head=anchor,eyes=joint('Eyes',11,29,0)
    for(const s of sides)dot(11,29,s*6.5,1.3,ink,0)
    head.add(eyes)
    // Geometry is baked in model space. Offset the nested eye pivot after batching.
    group.scale.setScalar(streetKit.propScale.pigeon[0])
    break
   }
   case 'shrub':{
    // Low, rounded hedge. Let the painted edges dip between the lobes.
    // All three strips meet on the same vertices, even at reduced detail.
    const cols=32,soft=x=>Math.sign(x)*Math.pow(Math.abs(x),.67)
    const paint=bright?leaf:'#'+new T.Color(green).lerp(new T.Color(lime),.32).getHexString()
    function hedge(pad,rows,start,end){
     const g=new T.SphereGeometry(1,cols,rows,0,2*pi,start,end-start),p=g.attributes.position
     for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getY(i),w=p.getZ(i)
      const bump=1+.058*Math.sin(9*u+2*v)*Math.cos(6*w)+.04*Math.cos(8*w-4*v)
      const lift=4*Math.sin(8*u+2*w)+2.6*Math.cos(6*w-4*u)+1.7*Math.sin(12*u)
      p.setXYZ(i,soft(u)*(62+pad)*bump,Math.max(-pad,28+soft(v)*(28+pad)+lift*(1-v*v)),soft(w)*(30+pad)*bump)
     }
     return g
    }
    const cuts=[0,1.03,1.89,pi]
    for(let i=0;i<3;i++)addLeafBand(hedge(0,4,cuts[i],cuts[i+1]),paint,i,.28,.62)
    if(shell)add(hedge(1.5*shell,12,0,pi),ink,true)
    break
   }
   case 'box':{
    board(0,25,0,8,50,9,brown)
    board(0,67,0,55,44,32,sun)
    // The window and spines sink into the case. Omit only their hidden backs.
    function inset(x,y,z,w,h,d,c,b){
     shape(a=>{
      const g=new T.BoxGeometry(w+2*a,h+2*a,d+2*a)
      return g.setIndex(Array.from(g.index.array).slice(0,30)).translate(x,y,z)
     },c,b)
    }
    inset(0,66,17,45,34,3,paper,1)
    for(let i=0;i<6;i++){
     const h=16+(i*7)%12,x=-17+7*i
     inset(x,50+h/2,20,6,h,4,[pine,clay,blue][i%3],.55)
     if(i%2)add(new T.PlaneGeometry(4.8,1.3).translate(x,50+h-3,22.08),paper)
    }
    // Close the gable all the way to the overhang from either approach.
    const gable=new T.Shape()
    gable.moveTo(-29,88.7);gable.lineTo(0,106);gable.lineTo(29,88.7);gable.closePath()
    outline(gable,0,0,0,31.8,sun,0)
    for(const s of sides)shape(a=>new T.BoxGeometry(40+a*2,5+a*2,41+a*2).rotateZ(-s*.5).translate(s*17,98,0),red,1)
    break
   }
   case 'iceCreamCart':
   case 'pretzelCart':{
    const ice=id==='iceCreamCart',stripe=ice?pink:sun
    for(const x of [-54,54])for(const z of sides)wheel(x,15,z*23,12.5,true)
    board(0,43,0,146,48,43,ice?mint:red)
    board(0,68,0,154,4,49,paper)
    board(0,44,23,119,26,3,ice?paper:sun)
    word(ice?'ICE CREAM':'PRETZELS',0,44,25.6,10.5)
    if(ice){
     for(const x of [-42,42]){
      board(x,72,0,43,4,34,iron)
      for(const s of sides)board(x+5*s,75.5,0,2,3,2,iron)
      board(x,78,0,12,2,2,stone)
     }
     drum(0,8,70,22,2,clay,11,1,12)
     dot(0,96,8,12,stripe);dot(0,107,8,9,paper);dot(1,116,8,3,red)
    }else{
     for(const x of [-38,0,38]){
      const loop=[[10,73],[-9,92],[-15,89],[-15,81],[-10,76],[0,73],[10,76],[15,81],[15,89],[9,92],[-10,73]]
      stroke(loop.map(([a,b])=>[x+a,b-1.25,6]),2.7,'#b56c3c')
      for(const a of [-15,15])shape(r=>new T.SphereGeometry(1+r,6,4).translate(x+a,84.75,7.95),paper,0)
     }
    }
    parasol(-3,118,-13,74,69,stripe)
    break
   }
   case 'cart':
    for(const x of [-54,54])for(const z of sides)wheel(x,15,z*23,12.5)
    board(0,43,0,146,48,43,stone);board(0,68,0,154,4,49,iron)
    board(0,44,23,112,26,3,sun);word('HOT DOGS',0,44,25.4,11)
    board(33,83,-5,55,23,29,blue)
    for(const s of sides){drum(-46+s*8,8,71,17,5,s===1?sun:red);drum(-46+s*8,8,88,5,3,paper,1)}
    parasol(-3,111,-13,74,69)
    break
   case 'tubing':
    // The regulation court has a deeper setback than a sidewalk hoop.
    {const z=opt.postZ??-15
     drum(0,z,0,135,4,iron);drum(0,z,0,6,10,iron)
     if(z<-15){
      tube([0,132,z],[0,132,-12],3.5)
      tube([0,105,z],[0,130,-12],2.4)
     }
    }
    // Inset target and rear mounting plates, clear of the board on both faces.
    rounded(0,148,-9,99,66,7,5,iron)
    rounded(0,148,-5,92,59,1.5,3,paper,0)
    rounded(0,148,-13,92,59,1.5,3,paper,0)
    for(const side of [-1,1]){
     board(side*18,135,-3.4,3,30,2,red,0,0)
     board(side*24,145,-15,3,48,3,iron,0,.55)
     tube([0,132,-16],[side*24,155,-16],1.6,iron,.45)
     for(const y of [124,166])disc(side*24,y,-17,1.4,paper,10)
    }
    for(const y of [121,149])board(0,y,-3.4,39,3,2,red,0,0)
    board(0,118,-1,12.6,5.4,8,red)
    hoop(0,119,19,20.7,1.89,red,true)
    // Taper the braided net below the rim, with a little slack at its hem.
    for(let row=0;row<5;row++){
     const knot=(j,i)=>{
      const a=(i+(j%2)*.5)*pi/6,r=.9*[22,20.5,17,14,12.5,13.5][j]
      return [r*Math.sin(a),118-5.76*j+(j===5?1.22*Math.sin(3*a):0),19+r*Math.cos(a)]
     }
     for(let i=0;i<12;i++)for(const j of [i,i+(row%2?1:-1)])bar(knot(row,i),knot(row+1,j),.67,paper,.67,.34,5)
    }
    break
   case 'meter':
    drum(0,0,0,7,10,iron);drum(0,0,7,60,3.8,denim);drum(0,0,61,7,7,iron)
    board(0,80,0,27,29,19,denim)
    disc(0,95,0,18,denim,20);disc(0,95,11,14,paper)
    arc(0,95,12.6,10,.15,2.98,1.2,iron)
    for(let i=0;i<5;i++){
     const a=.3+i*.64
     bar([7*Math.cos(a),95+7*Math.sin(a),13],[10*Math.cos(a),95+10*Math.sin(a),13],.66,ink)
    }
    stroke([[0,93,13],[-5,102,13]],1.1,red);disc(0,94,13,1.7,red)
    board(-4,74,10,11,2,2,ink,0,.4);disc(7,74,11,3.4,sun)
    board(0,81,-10,19,20,2,iron)
    break
   case 'bollard':{
    drum(0,0,0,5,13,iron,13,1,16)
    drum(0,0,5,8,10,pine,8,1,12)
    sleeve(12,38,7,pine,true)
    sleeve(48,7,7.3,sun)
    drum(0,0,55,6,8,pine,10,1,12)
    sleeve(60,4,11,iron)
    shape(a=>new T.SphereGeometry(1,12,5,0,2*pi,0,pi*.58).scale(9+a,7+a,9+a).translate(0,65,0),pine)
    for(let i=0;i<8;i++){
     const u=i*pi/4
     bar([7*Math.cos(u),15,7*Math.sin(u)],[7*Math.cos(u),43,7*Math.sin(u)],.72,iron,.72,0,3)
     if(i%2)fastener(11.3*Math.cos(u),5.08,11.3*Math.sin(u),.95,ink)
    }
    break
   }
   case 'phone':
    // Keep the old map key so existing lots get the new station.
    board(0,3,0,41,5,29,iron)
    rounded(0,73,-3,43,138,17,7,pine)
    rounded(0,119,6,36,34,3,5,paper)
    stroke([[2,131,8],[-6,118,8],[5,119,8],[-2,107,8]],3.7,sun)
    word('CHARGE',0,94,6.3,6,paper)
    board(0,73,7,33,21,4,iron)
    for(const side of sides){
     const x=side*9
     board(x,77,10,10,5,2,paper,0,.52)
     board(x,77,11.2,6,1.7,1,ink,0,0)
     stroke([[x,71,10],[x,65,16],[x,55,17],[x+side*4,52,17],[side*15,56,17],[side*15,62,17]],1.5)
     board(side*15,63,17,3,5,3,sun,0,.5)
    }
    board(0,48,13,42,4,21,denim)
    board(0,51,23,42,4,2,iron)
    break
   case 'pump':{
    board(0,2,0,39,4,17,iron);sleeve(4,52,6,red,true)
    for(const x of sides)for(const z of sides)fastener(15*x,4.08,5*z,1.2,denim)
    drum(0,0,55,5,8,iron,8,1,12)
    drum(0,0,60,19,2.2,denim,2.2,1,8);brace([-19,79,0],[19,79,0],2.7,iron,8)
    for(const s of sides)tube([6*s,79,0],[20*s,79,0],3.4,pine)
    bar([0,23,4.5],[0,23,9.5],9,iron,9,.8,16)
    bar([0,23,9],[0,23,11],7,paper,7,.8,16)
    const gauge=flatPen(iron,23,11.12)
    for(let i=-3;i<=3;i++){
     const a=i*pi/6
     gauge.line([[4.7*Math.sin(a),4.7*Math.cos(a)],[5.8*Math.sin(a),5.8*Math.cos(a)]],.68,i===3?red:iron)
    }
    gauge.finish()
    stroke([[0,22,11.5],[4,26,11.5]],1,red)
    const hose=new T.CubicBezierCurve3(V(4,7,0),V(41,2,0),V(15,80,0),V(7,47,0))
    add(new T.TubeGeometry(hose,20,1.7,6,false),ink)
    tube([7,47,0],[7,40,0],2.5,iron)
    break
   }
   case 'dolly':{
    for(const s of sides){
     const x=s*17
     bar([x,5,0],[x,91,-13],2.2,red,2.2,.84,6)
     bar([x,91,-13],[x,94,-26],2.6,iron,2.6,.84,8)
     add(new T.CylinderGeometry(10,10,8,12).rotateZ(pi/2).translate(x+s*2,10,-7).toNonIndexed(),ink)
     bar([x,10,-7],[x+s*7,10,-7],4,red,4,0,8)
     add(new T.CircleGeometry(1.65,6).rotateY(s*pi/2).translate(s*24.08,10,-7),iron)
    }
    for(const y of [16,44,73,90])brace([-17,y,-y*.14],[17,y,-y*.14],2,red,6)
    board(0,2.5,14,42,5,31,iron)
    board(0,22,15,38,34,29,wood)
    board(0,39.5,15,7,1,30,sand)
    board(0,31,30,7,17,1,sand,0,.4);board(-10,16,30,12,9,1,paper,0,.6)
    for(const [y,w] of [[17,7],[14,5]])add(new T.PlaneGeometry(w,1.05).translate(-14+w/2,y,30.62),ink)
    break
   }
   case 'bag':{
    const fabric=bright?'#374658':'#434848'
    shape(a=>{
     const geo=new T.SphereGeometry(1,30,22),p=geo.attributes.position
     for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1-.32*y+.04*Math.sin(7*Math.atan2(x,z))
      p.setXYZ(i,x*f*(26+a)+4*y,Math.max(-a,23+y*(29+a)),z*f*(22+a))
     }
     return geo
    },fabric,1.5)
    const fold=new T.Shape()
    fold.moveTo(-4,48);fold.lineTo(-13,59)
    fold.bezierCurveTo(-8,65,-5,55,1,60)
    fold.bezierCurveTo(6,64,9,57,13,60)
    fold.lineTo(4,48);fold.closePath()
    outline(fold,4,0,0,7,fabric,1.1)
    drum(4,0,47,4,6,red)
    for(const s of sides){
     stroke([[4,48,3],[4+5*s,39,10],[4+11*s,34,13]],1.2,ink)
     stroke([[s*14,4,18],[s*9,12,20],[s*9,18,21]],1.1,ink)
    }
    break
   }
   case 'plazaArch':case 'greenWood':{
    const plaza=id==='plazaArch',rock=plaza?stoneMix(stone,brown,.22):stoneMix(brown,stone,.09),light=plaza?stoneMix(sand,paper,.35):stoneMix(brown,sand,.64)
    const shadow=plaza?stoneMix(brown,stone,.27):stoneMix(brown,ink,.43),bronze=stoneMix(pine,ink,.39),patina=stoneMix(pine,mint,.21),deep=stoneMix(ink,pine,.19)
    // Small reliefs keep their full depth on both sides, including moving
    // gate leaves. Spend more segments on the large wheels and rose windows.
    const bead=(x,y,z,r,c,b=.65)=>shape(a=>new T.SphereGeometry(r+a,8,4).translate(x,y,z),c,b)
    const relief=(x,y,z,r,c,d=2,b=.8)=>bar([x,y,z-d/2],[x,y,z+d/2],r,c,r,b,r>=10?16:12)
    const column=(x,z,y,h,r,c)=>drum(x,z,y,h,r,c,r,.88,10)
    const spire=(x,y,z,h,r)=>{
     bar([x,y,z],[x,y+h,z],r,bronze,1,1.1,8)
     for(const f of [.25,.5,.75])drum(x,z,y+h*f,2,r*(1-f)+1,patina,r*(1-f)+1,1,r>5?16:10)
     bead(x,y+h,z,2.7,light)
    }
    function medallion(x,y,z,r){
     relief(x,y,z,r,shadow,3)
     relief(x,y,z,r*.84,light,4)
     relief(x,y,z,r*.49,bronze,5)
     for(let j=0;j<8;j++){
      const a=j*pi/4
      bead(x+Math.cos(a)*r*.65,y+Math.sin(a)*r*.65,z,1.6,rock,0)
     }
    }
    if(plaza){
     function smilePatch(x,y,z,r,f){
      relief(x,y,z,r,deep,1.6,0)
      relief(x,y,z+f,r*.84,light,1,0)
      for(const dx of [-.3,.3])bead(x+dx*r,y+.22*r,z+1.65*f,.115*r,deep,0)
      arc(x,y,z+1.75*f,.49*r,1.08*pi,1.92*pi,r*.09,deep)
     }
     // Leave the middle open all the way through. The feet extend below the slope.
     const vault=new T.Shape()
     vault.moveTo(-166,134);vault.lineTo(-166,266);vault.lineTo(166,266);vault.lineTo(166,134)
     vault.lineTo(76,134);vault.absarc(0,134,76,0,pi,false);vault.closePath()
     outline(vault,0,0,0,194,rock,1.5)
     for(const s of sides){
      const x=123*s
      board(x,116,0,90,286,204,rock,0,1.6)
      for(const [y,w,h,d,c] of [[-4,94,39,214,shadow],[19,94,6,214,light],[30,91,7,211,rock],[125,94,9,214,shadow],[133,96,7,216,light],[246,94,6,212,light],[290,92,46,210,rock],[315,98,9,216,light]])
       board(x,y,0,w,h,d,c)
      for(let y=44;y<245;y+=22)board(s*168,y,0,1,1.6,202,shadow,0,0)
      for(const f of sides){
       for(const offset of [-34,0,34]){
        column(x+offset,f*101,37,78,5.8,light)
        for(const y of [35,113,119])board(x+offset,y,f*102,15,5,13,light)
       }
       for(const dx of [-17,17])medallion(x+dx,75,f*103,9)
       const z=106*f
       board(x,147,z,68,7,17,bronze)
       // Winged sneaker relief on each pier.
       rounded(x,164,z,54,19,10,8,shadow)
       rounded(x-12*s,176,z,29,27,10,5,shadow)
       board(x,157,z,57,5,12,light)
       smilePatch(x-17*s,179,z+6*f,7.6,f)
       for(let i=0;i<3;i++){
        tube([x-12*s,177+i*3,z],[x-s*(26+i*7),189+i*7,z],4,light,.8,1)
        bar([x+s*(-6+i*5),175,z+6*f],[x+s*(-2+i*5),169,z+6*f],1.35,deep)
       }
       arc(x,187,z,35,.13,pi-.13,3,bronze)
       medallion(x,226,z,8)
      }
     }
     for(let j=-2;j<=2;j++)add(new T.TorusGeometry(76,1.2,4,32,pi).translate(0,134,j*38),shadow)
     for(const f of sides){
      for(const [r,c,t] of [[78,light,4],[83,shadow,2],[87,light,2]])arc(0,134,98*f,r,0,pi,t,c)
      if(f>0)for(let j=1;j<12;j++){
       const t=j*pi/12
       bar([76*Math.cos(t),134+76*Math.sin(t),-96],[76*Math.cos(t),134+76*Math.sin(t),96],.95,shadow)
      }
      board(0,215,f*99,15,18,8,light)
      board(0,240,f*98,150,21,4,shadow)
     }
     word('GRAND ARMY',0,240,101,12,light)
     board(0,288,0,160,45,197,rock)
     for(const y of [259,266,309])board(0,y,0,350,6,218,light)
     for(const f of sides)for(let j=-7;j<=7;j++)board(j*22,288,f*106,10,32,7,light)
     board(0,320,0,146,14,100,light)
     board(0,330,0,137,8,88,bronze)
     // The stone chariot is a high-top with two wheels and a very important passenger.
     for(const s of sides){
      relief(-21,348,16*s,15,bronze,8)
      relief(-21,348,21*s,8,patina,3)
      relief(32,344,16*s,11,bronze,7)
     }
     rounded(0,364,0,100,26,34,11,rock)
     rounded(-21,381,0,48,37,34,6,rock)
     board(0,355,0,101,6,36,light)
     for(const s of sides){
      smilePatch(-25,380,18*s,12,s)
      for(let j=0;j<3;j++)tube([j*8,389-j*6,s*18],[j*8+7,380-j*6,s*18],1.8,deep,.2)
      for(let j=0;j<4;j++)tube([-26,383,0],[-66-j*5,388+j*11,0],6,shadow,.8,2)
     }
     oval(-13,406,0,20,19,16,bronze)
     oval(0,423,0,15,15,14,bronze)
     bar([11,421,0],[29,419,0],6,sun,.4,.7,6)
     for(const s of sides)bead(5,425,s*13,2.4,light)
     for(let j=-1;j<=1;j++)bar([j*7,436,0],[j*12,446+(j===0?5:0),0],5,sun,.8,1,5)
     board(0,436,0,25,5,12,sun)
    }else{
     // A pair of pointed portals share one central pier.
     for(const x of [-114,0,114]){
      const h=x?165:208
      board(x,h/2-12,0,31,h+24,30,rock)
      for(const y of [5,19,57,h-17,h])board(x,y,0,35,6,36,y===5?shadow:light)
      for(const f of sides){
       for(const dx of [-11,11]){
        column(x+dx,15*f,21,67,3.2,light)
        spire(x+dx,88,15*f,20,4)
       }
       medallion(x,42,16*f,7)
       for(let i=0;i<4;i++)board(x,116+i*10,16*f,28,1,1,shadow,0,0)
      }
      for(const dx of [-9,9])for(const z of [-9,9])column(x+dx,z,h+2,29,3.1,light)
      board(x,h+33,0,30,5,30,light)
      spire(x,h+35,0,x?44:60,20)
     }
     for(const s of sides){
      const x=s*57,p=new T.Shape()
      // Two hinged leaves recessed between the masonry piers.
      for(const side of sides){
       const hinge=x+side*40
       anchor=new T.Group()
       anchor.name='Green-Wood leaf '+s+' '+side
       anchor.position.set(hinge,0,0);anchor.userData.hinge=side;group.add(anchor)
       const at=t=>hinge-side*t
       for(const y of [5,13,48])board(at(20),y,0,40,2.2,3,bronze,0,0)
       for(let j=0;j<=6;j++){
        const t=1.2+j*6.24,px=at(t),top=54+11*Math.sin(j*pi/12)
        board(px,(top+2)/2,0,j===0||j===6?2.3:1.35,top-2,1.7,deep,0,0)
        bead(px,top,0,1.65,bronze,0)
        if(j)tube([at(t-6.24),top-4-11*(Math.sin(j*pi/12)-Math.sin((j-1)*pi/12)),0],[px,top-4,0],1,bronze,0)
       }
       for(const y of [12,46])board(hinge,y,0,6,3,4,patina,0,0)
       relief(at(36),30,0,3.3,bronze,3,0)
       relief(at(36),30,0,1.65,light,4,0)
       anchor=null
      }
      p.moveTo(-42,57);p.quadraticCurveTo(-41,87,0,110);p.quadraticCurveTo(41,87,42,57)
      p.lineTo(42,122);p.lineTo(0,207);p.lineTo(-42,122);p.closePath()
      outline(p,x,0,0,25,rock,1.15)
      bead(x,207,0,4,light)
      for(const f of sides){
       const z=14*f
       for(const a of sides){
        tube([x+a*41,122,z],[x,207,z],2.5,light)
        for(let j=0;j<7;j++)bead(x+a*(40-5*j),126+10*j,z,2.2,light)
        for(let k=0;k<2;k++){
         const curve=new T.QuadraticBezierCurve3(V(x+a*41,57+k*7,z),V(x+a*40,87+k*7,z),V(x,110+k*7,z))
         add(new T.TubeGeometry(curve,12,2.2,5,false),k?shadow:light)
        }
        relief(x+22*a,123,z,7,bronze)
       }
       relief(x,142,z,20,bronze,3)
       for(let j=0;j<6;j++){
        const t=j*pi/3
        relief(x+12*Math.cos(t),142+12*Math.sin(t),z+2*f,5,patina,2)
       }
       relief(x,142,z+3*f,6,light,2)
       relief(x,171,z,6,bronze)
      }
     }
     for(const f of sides){
      const z=f*19
      oval(0,182,z,16,20,5,bronze)
      for(const s of sides){
       bar([s*9,193,z],[s*16,207,z],6,bronze,.5,1,6)
       relief(s*7,185,z+f*5,6,light,2)
       arc(s*7,186,z+f*7,3.7,pi,2*pi,1.45,ink)
      }
      bar([0,180,z+f*6],[0,174,z+f*7],3,sun,.5,0,4)
     }
    }
    break
   }
   case 'soccerGoal':{
    // The opening faces +Z. Diamond cords follow a bowed net, closing down
    // both sides without an opaque panel behind the ball.
    const cord='#f2e7c7',trim='#46746e',half=108,high=72
    // Keep the entire diamond pattern. Each cord meets another cord or
    // the frame, so a triangular profile needs no disks at either end.
    const tie=(a,b)=>brace(a,b,.6,cord,3,0)
    function weave(cols,rows,point){
     for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const flip=(i+j)%2
      tie(point(i+flip,j),point(i+1-flip,j+1))
     }
    }
    function back(u,v){
     const slack=Math.sin(pi*u)
     return [(2*u-1)*half,2+v*(high-2)-5*v*slack,-60+42*v-9*Math.sin(pi*v)*(1+.5*slack)]
    }
    weave(24,10,(i,j)=>back(i/24,j/10))
    for(let i=0;i<24;i++){
     const x=half*(i/12-1)
     tie(back(i/24,1),back((i+1)/24,1))
     tie(back(i/24,1),[x+9,high,0])
     tie(back((i+1)/24,1),[x,high,0])
    }
    tube([-half,high,0],[half,high,0],3.3,ivory,1)
    tube([-half,2,-60],[half,2,-60],1.65,trim,.42)
    for(const s of sides){
     const x=s*half
     tube([x,0,0],[x,high,0],3.5,ivory,1)
     dot(x,high,0,3.65,ivory,.9)
     tube([x,2,0],[x,2,-60],1.65,trim,.42)
     tube([x,high,0],[x,high,-18],1.7,trim,.42)
     for(let j=0;j<10;j++)bar(back((s+1)/2,j/10),back((s+1)/2,(j+1)/10),1.1,cord,1.1,0,4)
     weave(6,10,(i,j)=>[x,2+7*j,back((s+1)/2,j/10)[2]*i/6])
     drum(x,0,0,9,4.3,trim,4.3,.7,12)
     for(const y of [58,64])drum(x,0,y,3,3.85,red,3.85,0,12)
     add(new T.CircleGeometry(1.32,6).translate(x,5,4.38),ivory)
     for(const dx of [8,14])tube([x-s*dx,high,0],[x-s*(dx+3),high,0],3.65,red,0)
    }
    break
   }
   case 'playTower':{
    const aqua='#518681',steel='#9cacae',post='#45627a'
    for(const s of sides){
     const x=s*81
     for(const dx of [-46,46])for(const z of [-46,46]){
      tube([x+dx,-7,z],[x+dx,185,z],4,post)
      shape(a=>new T.SphereGeometry(5+a,8,5).translate(x+dx,185,z),sun,.65)
     }
     board(x,98,0,98,8,98,aqua)
     shape(b=>new T.CylinderGeometry(6,81+b,42,4).rotateY(pi/4).translate(x,205,0),s===1?aqua:denim,1.5)
     for(const z of [-46,46]){
      if(z>0)continue
      for(let j=-36;j<=36;j+=12)brace([x+j,101,z],[x+j,151,z],1.8,sun,6,.4)
      tube([x-46,151,z],[x+46,151,z],3,sun)
     }
     for(let j=-34;j<=34;j+=11)brace([s*127,101,j],[s*127,151,j],1.8,sun,6,.4)
     tube([s*127,151,-46],[s*127,151,46],3,sun)
    }
    board(0,98,0,69,7,70,brown)
    for(const z of [-35,35]){
     tube([-36,150,z],[36,150,z],3,red)
     for(let x=-30;x<=30;x+=12)brace([x,99,z],[x,150,z],1.8,red,6)
    }
    // Open chute with rolled lips following the same profile as the bed.
    const curve=new T.CatmullRomCurve3([[81,102,44],[81,97,70],[81,36,127],[81,17,153],[81,16,184]].map(a=>V(...a)))
    const line=curve.getPoints(16)
    for(let i=1;i<line.length;i++){
     const a=line[i-1],b=line[i],mid=a.clone().lerp(b,.5)
     board(81,mid.y-2,mid.z,50,4,a.distanceTo(b)+.6,steel,Math.atan2(a.y-b.y,b.z-a.z),0)
    }
    for(const s of sides){
     const pts=line.map(v=>V(81+25*s,v.y+2,v.z))
     shape(d=>new T.TubeGeometry(new T.CatmullRomCurve3(pts),18,4+d,6,false),paper,1)
     tube([81+s*25,103,46],[81+s*25,142,46],3,sun)
     tube([81+s*25,142,46],[81+s*46,142,46],3,sun)
     tube([-81+s*25,0,100],[-81+s*25,120,35],3.2,post)
    }
    for(let i=1;i<=8;i++){
     board(-81,i*12,100-i*6.5,49,4,12,red)
     for(const side of sides)fastener(-81+side*21,i*12+2.1,100-i*6.5,1.21,post)
    }
    break
   }
   case 'worksite':{
    const steel='#475456',ochre='#dfa340',wrap='#426488',net='#b7654c',slab='#e5ccaa'
    // Street-facing cutaway, with unfinished bays and netting on alternating levels.
    for(let i=0;i<6;i++){
     const y=i*82
     board(0,y,-42,496,9,270,slab,0,2)
     if(i===5)break
     for(const z of [-164,80])for(let x=-236;x<=236;x+=118)
      board(x,y+41,z,11,82,11,slab,0,1.5)
     board(0,y+40,-111,464,78,10,steel)
     for(let j=0;j<4;j++){
      const x=-177+j*118
      if(i>0&&(i+j)%4!==1){
       board(x,y+37,74,107,68,3,net)
       for(let q=0;q<3;q++)board(x,y+15+q*20,76,106,1.6,1,clay,0,0)
      }
      for(const h of [14,30])bar([x-59,y+h,92],[x+59,y+h,92],1.65,red)
      if((i+j)%2===0&&i>0){
       const pts=[]
       for(let q=0;q<=8;q++){
        const t=q/8,sag=Math.sin(pi*t)
        const end=[x-58+116*t,y+6-24*sag,102+27*sag]
        pts.push(end);bar([end[0],y+29,94],end,1.25,steel)
       }
       stroke(pts,3)
      }
     }
    }
    for(let i=0;i<2;i++){
     const w=456-i*86,y=454+i*82
     board(0,y,-42,w,82,246,wrap,0,2)
     for(let x=-w/2+15;x<w/2;x+=31)board(x,y,82,2,81,1,denim,0,0)
     for(const s of sides)for(let z=-150;z<80;z+=32)board(s*(w/2+.4),y,z,1,81,2,denim,0,0)
    }
    // Future furniture store. The wrapped shell advertises the tenant only.
    const cobalt='#254e85',butter='#ffcf42'
    rounded(0,535,87,274,71,6,4,cobalt,1.8)
    const badge=new T.Shape()
    badge.absellipse(0,0,121,31,0,2*pi,false)
    add(new T.ShapeGeometry(badge,24).translate(0,535,91),butter)
    // Broad slab letters stay legible between the crane and the hoist.
    function letter(x,points,hole){
     const contour=pts=>pts.map(([u,v])=>new T.Vector2(x+u,535+v))
     const face=new T.Shape(contour(points))
     if(hole)face.holes.push(new T.Path(contour(hole)))
     add(new T.ShapeGeometry(face).translate(0,0,92),cobalt)
    }
    letter(-79,[[0,17],[26,17],[26,11],[20,11],[20,-11],[26,-11],[26,-17],[0,-17],[0,-11],[6,-11],[6,11],[0,11]])
    letter(-46,[[0,17],[23,17],[31,14],[36,8],[37,0],[35,-9],[29,-15],[22,-17],[0,-17]],
      [[14,9],[14,-9],[19,-9],[23,-6],[24,0],[23,6],[19,9]])
    letter(-2,[[0,17],[33,17],[33,9],[13,9],[13,4],[29,4],[29,-4],[13,-4],[13,-9],[33,-9],[33,-17],[0,-17]])
    letter(35,[[0,-17],[13,17],[32,17],[45,-17],[30,-17],[28,-11],[16,-11],[14,-17]],
      [[18,-4],[26,-4],[22,9]])
    word('FURNITURE',0,457,87,24,paper,.94,.72)
    // Braced scaffold and covered walkway behind the plywood line.
    for(let x=-270;x<=270;x+=90){
     for(const z of [110,183])bar([x,0,z],[x,137,z],3,steel,3,1)
     if(x<270)for(const s of sides)bar([x,68+60*s,182],[x+90,68-60*s,182],1.6,steel)
    }
    board(0,139,147,574,15,92,pine,0,2)
    for(const s of sides){
     for(let j=0;j<4;j++)bar([s*260,0,88-86*j],[s*260,432,88-86*j],2.6,steel)
     for(let i=0;i<5;i++){
      const y=i*82
      board(s*259,y+10,-41,28,4,270,brown)
      for(let j=0;j<3;j++)bar([s*262,y+9,88-j*86],[s*262,y+91,2-j*86],2,steel)
     }
    }
    // Four-sided tower crane. The hoist hangs clear of the wrapped roof.
    const X=-140,Z=141
    for(const s of sides)for(const t of sides)bar([X+s*21,149,Z+t*21],[X+s*21,694,Z+t*21],4,ochre,4,1)
    for(let j=0;j<13;j++){
     const y=149+j*42,u=j%2?21:-21
     for(const s of sides){
      bar([X+u,y,Z+s*21],[X-u,y+42,Z+s*21],2.7,ochre)
      bar([X+s*21,y,Z+u],[X+s*21,y+42,Z-u],2.7,ochre)
     }
    }
    board(X,698,Z,94,12,85,ochre)
    board(X+29,722,Z+23,33,39,39,ochre)
    board(X+29,726,Z+24,35,22,40,blue)
    board(X-99,717,Z,64,32,44,steel)
    for(const z of [Z-15,Z+15]){
     for(const y of [746,775])bar([-272,y,z],[280,y,z],3.8,ochre,3.8,1)
     for(let i=0;i<24;i++)bar([-272+i*23,746+i%2*29,z],[-249+i*23,775-i%2*29,z],2.4,ochre)
    }
    for(const x of [-262,-172,-106,220])bar([x,775,Z],[X,821,Z],1.9,steel)
    for(const x of [178,189])bar([x,749,Z],[x,602,Z],1.55,steel)
    board(184,595,Z,19,18,16,ochre)
    arc(184,577,Z,8,pi*.5,pi*1.96,3,ink)
    break
   }
   case 'barrier':
    for(const x of [-42,42])for(const s of sides){
     brace([x,1,24*s],[x,67,0],2.3,wood,6)
     board(x,2,25*s,12,4,8,iron)
    }
    for(const s of sides)for(const y of [25,54]){
     const z=(68-y)*.4*s
     board(0,y,z,103,18,3,paper,-s*.36)
     for(let i=-3;i<=3;i++){
      const q=new T.Shape()
      q.moveTo(-8,-8);q.lineTo(-1,-8);q.lineTo(8,8);q.lineTo(1,8);q.closePath()
      add(new T.ShapeGeometry(q).rotateY(s<0?pi:0).translate(i*14,0,s*1.59).rotateX(-s*.36).translate(0,y,z),clay)
     }
     for(const x of [-42,42]){
      add(new T.CircleGeometry(1.42,6).rotateY(s<0?pi:0).translate(x,0,s*1.73).rotateX(-s*.36).translate(0,y,z),iron)
     }
    }
    for(const x of [-42,42]){
     drum(x,0,66,5,5,iron,5,1,8)
     bar([x,76,-3],[x,76,3],7,sun,7,.8,12)
    }
    break
   case 'weekly':{
    for(const s of sides){
     bar([s*23,0,-11],[s*23,93,-11],1.5,pine,1.5,.84,6)
     bar([s*23,0,16],[s*23,81,-11],1.5,pine,1.5,.84,6)
    }
    board(0,87,-10,49,15,4,pine)
    const header=flatPen(paper,87,-7.88)
    header.label('FREE',0,8.8,8,1.46);header.finish()
    for(const x of sides)add(new T.CircleGeometry(.95,6).translate(21*x,87,-7.88),iron)
    for(let j=0;j<3;j++){
     const y=8+j*23,z=13-j*7
     board(0,y,z,46,3,12,iron)
     for(const s of sides){
      const x=s*11
      board(x,y+12,z-2,20,23,5,[paper,sand,mint][(j+(s+1)/2)%3],-.13,.65)
      // Print on the same slope as each folded paper.
      const print=(u,v,w,h,c)=>add(new T.PlaneGeometry(w,h).translate(u,v,2.62).rotateX(-.13).translate(x,y+12,z-2),c)
      print(0,7,15,2,ink)
      print(-4,1,7,7,[blue,red,green][j])
      for(let i=0;i<3;i++)print(5-i*.35,3-i*2.55,6-i*.7,.95,ink)
     }
     bar([-23,y+6,z+5],[23,y+6,z+5],1,iron,1,.84,6)
    }
    break
   }
   default:throw Error('No volume for '+id)
  }
 }else{
  // Sweep one continuous bark surface along each limb. Internal cylinder
  // caps show through the bark as ink rings, especially looking uphill.
  function limb(path,bark,edge=1.94){
   const points=path.map(([x,y,z])=>V(x,y,z)),n=opt.distant?8:14
   const axes=points.map((p,i)=>{
    const dir=V()
    if(i)dir.add(p.clone().sub(points[i-1]).normalize())
    if(i+1<points.length)dir.add(points[i+1].clone().sub(p).normalize())
    return dir.normalize()
   })
   const u=V(1,0,0)
   if(Math.abs(axes[0].x)>.9)u.set(0,0,1)
   const pos=[],outline=[],faces=[]
   points.forEach((p,i)=>{
    const axis=axes[i],r=path[i][3]
    u.addScaledVector(axis,-axis.dot(u)).normalize()
    const v=V().crossVectors(axis,u)
    for(let j=0;j<n;j++){
     const a=2*Math.PI*j/n
     const normal=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a))
     pos.push(...p.clone().addScaledVector(normal,r).toArray())
     if(shell)outline.push(...p.clone().addScaledVector(normal,r+shell*Math.min(edge,r*.55)).toArray())
     if(i){
      const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n
      faces.push(a,b,a+n,b,b+n,a+n)
     }
    }
   })
   const mesh=xyz=>{
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setIndex(faces.slice())
    return geo
   }
   // Open ink ends bury into the parent fork. Only the fill needs end caps.
   if(shell)add(mesh(outline),ink,true)
   const last=(points.length-1)*n
   for(let j=1;j<n-1;j++)faces.push(0,j+1,j,last,last+j,last+j+1)
   add(mesh(pos),bark)
  }
  // Break the round silhouette with broad lobes. Place the paint boundary
  // on the sphere's own rows so every tier remains a single crown draw.
  function paintedCrown(x,y,z,w,h,d,color,seed,edge){
   const cols=opt.distant?7:17
   const phase=seed*2.399,blush=id==='blossom'
   function lobe(pad,rows,start,end){
    const g=new T.SphereGeometry(1,cols,rows,0,Math.PI*2,start,end-start),v=g.attributes.position
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     const k=j*(cols+1)+i,a=2*Math.PI*(i%cols)/cols
     const u=v.getY(k),belt=1-u*u
     const r=1+belt*(.054*Math.sin(3*a+phase)+.032*Math.cos(5*a+2*u-phase))
     const lift=.085*Math.sin(2*a+phase)+.046*Math.cos(5*a-phase)
     v.setXYZ(k,x+(w+pad)*(r*v.getX(k)+u*.042*Math.sin(phase)),
       y+(h+pad)*(u+belt*lift),z+(d+pad)*r*v.getZ(k))
    }
    return g
   }
   // Each strip owns its boundary vertices. The reversible detail index
   // can skip columns without mixing paint across a shade boundary.
   const high=Math.PI*(seed%3===1?1:2)/7,low=Math.PI*4/7
   const cuts=[0,high,low,Math.PI],rows=opt.distant?[2,2,2]:[2,4,2]
   for(let i=0;i<3;i++){
    const g=lobe(0,rows[i],cuts[i],cuts[i+1])
    addLeafBand(g,color,i,blush?.32:.25,blush?.73:.67)
   }
   if(shell)add(lobe(edge*shell,10,0,Math.PI),ink,true)
  }
  const home=id==='treehouse'
  const summer=id==='sycamore'
  if(opt.nestBranch){
   // Local units are centimetres. Fork around the basket with a small leafy tip.
   const bark='#cdb58b'
   limb([[0,-59,0,12],[12,-44,-27,11],[22,-14,-49,9],[36,2,-86,8],[46,4,-123,6],[50,10,-161,4],[68,2,-191,1]],bark,1.55)
   limb([[35,0,-84,6],[55,4,-106,5],[69,7,-133,3],[73,16,-150,1]],bark,1.35)
   limb([[56,7,-174,2.5],[60,-3,-187,2],[58,-7,-202,.4]],bark,1.15)
   oval(58,-6,-199,4,7,10,'#90a55d',1.25)
   oval(72,5,-190,6,10,5,'#acba6a',1.25)
  }else if(opt.grove){
   // Woodland silhouettes share a trunk and a single painted crown draw.
   // Staggered rings keep the broken paint edge attached at every detail.
   const bark='#977456',spruce=id==='spruce',palette=streetKit.colors(opt.tone)
   limb([[0,-5,0,16],[-3,69,3,12],[7,202,0,6]],bark,2)
   const color=spruce?palette.pine:id==='ginkgo'?palette.yellow:id==='plane'?palette.green:palette.lime
   const base=new T.Color(color)
   const crown={color,back:false,p:[],leafBands:[],leafPaint:[
    base.clone().multiplyScalar(.66),base,base.clone().lerp(new T.Color(spruce?palette.mint:palette.paper),.24)
   ]}
   batches.set(color+'false',crown)
   function tuft(x,y,z,r,h,seed){
    const n=spruce?7:6,phase=seed*2.399
    const ring=(j,height,width)=>Array.from({length:n},(_,i)=>{
     const a=phase+(i+.36*j)*2*Math.PI/n
     const radius=r*width*(1+.07*Math.cos(3*a+seed))
     return [x+radius*Math.cos(a),y+h*(height+.11*width*Math.sin(2*a+phase)),z+radius*Math.sin(a)]
    })
    let lower=ring(0,spruce?0:-1,0)
    const bands=spruce?[[.04,1,0],[.43,.68,1],[1,0,2]]:[[-.55,.85,0],[0,1.05,1],[.61,.86,1],[1,0,2]]
    for(const [j,[height,width,paint]] of bands.entries()){
     const upper=ring(j+1,height,width)
     for(let i=0;i<n;i++){
      const next=(i+1)%n
      if(j)crown.p.push(...lower[i],...upper[i],...lower[next])
      if(width)crown.p.push(...lower[next],...upper[i],...upper[next])
     }
     crown.leafBands.push([crown.p.length,paint])
     lower=upper
    }
   }
   if(spruce){
    for(let j=0;j<3;j++)tuft(0,65+j*64,0,131-23*j,142+j*5,j)
   }else{
    for(const s of [-1,1])bar([0,71,0],[s*68,172,s*18],7,bark,3,1.5,6)
    const lobes=[[-56,186,12,80],[57,198,-8,76],[6,244,0,95],[0,190,50,65],[-8,175,-53,61]]
    for(const [i,[x,y,z,r]] of lobes.entries())tuft(x,y,z,r,r,i)
   }
  }else if(home||summer||id==='plane'||id==='ginkgo'){
   // London plane and golden ginkgo. Draw in the round, with an uneven
   // ring of boughs at different heights and a second fork above each one.
   const golden=id==='ginkgo',bark=golden?'#ac8554':'#cdb58b'
   const foliage=summer?['#798c58','#98aa6b','#b0bc7a']:golden?['#c69d50','#e0bb60','#eed07b']:bright?['#678845','#95ad56','#b6c961']:['#929549','#b4b35b','#cac36e']
   const trunk=home?[[0,-4,0,26],[-5,40,1,19],[1,80,-3,16],[1,117,-26,13],[-4,149,-57,11],[4,224,-67,8],[4,313,-48,1]]:[[0,-3,0,17],[-3,47,1,14],[3,95,-3,12],[1,138,0,10],[10,187,4,7],[-1,231,0,4],[14,299,-5,1]]
   limb(trunk,bark)
   for(let i=0;i<6;i++){
    const a=i*2.4
    limb([[0,26,0,9],[(home?39:24)*Math.cos(a),0,(home?38:23)*Math.sin(a),2]],bark,1.45)
   }
   // Patches hug the tapered trunk. Break the edges so the pale bark
   // runs uninterrupted through the branch joints.
   for(let i=0;!opt.distant&&i<23;i++){
    const a=i*2.4,y=12+i*7.6
    const j=trunk.findIndex(v=>v[1]>y),lo=trunk[j-1],hi=trunk[j]
    const q=(y-lo[1])/(hi[1]-lo[1]),[x,,z,r]=lo.map((v,k)=>v+(hi[k]-v)*q)
    const size=r*.39
    for(let b=0;b<3;b++){
     const u=a+.15*Math.sin(i+b)
     add(new T.SphereGeometry(1,8,6).scale(size*.74,size*(1+.3*Math.sin(i+b)),size*.74).translate(x+Math.cos(u)*(r-1.7),y+(b-1)*size,z+Math.sin(u)*(r-1.7)),i%3?'#a58a66':'#b89c72',false)
    }
   }
   // The canopy shadow follows a curved latitude across the faces.
   function streetTuft(x,y,z,w,h,d,seed){
    const far=opt.distant,n=far?16:32,rows=far?8:12
    const geo=new T.SphereGeometry(1,n,rows),v=geo.attributes.position
    const shade=rows/4,light=rows*3/4
    const sin=Math.sin,cos=Math.cos,phase=seed*2.399
    const spread=1.08+.065*sin(phase),lean=.14*cos(seed)
    function point(a,t){
     const u=cos(t),b=sin(t)
     const lobe=.065*sin(3*a+phase+1.7*b)+.045*cos(5*a-2*b+seed)
     const scallop=.046*cos(6*t+.9*sin(4*a+phase))+.015*sin(9*a+seed)
     const r=u*(1+u*(lobe+scallop)+.045*b)
     return [x+w*(lean*b+spread*r*cos(a)),
      y+h*(b+.095*u*sin(2*a+phase)+.058*u*u*cos(5*a+seed)+.042*sin(6*t)),
      z+d*spread*r*sin(a)]
    }
    for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
     const a=2*Math.PI*(i%n)/n
     const low=-.58+.105*cos(3*a+phase)+.064*sin(7*a+seed)
     const high=.86+.18*cos(a-phase)+.09*sin(5*a+phase)
     const t=j<shade?-Math.PI/2+(low+Math.PI/2)*j/shade:
      j<light?low+(high-low)*(j-shade)/(light-shade):high+(Math.PI/2-high)*(j-light)/(rows-light)
     v.setXYZ(j*(n+1)+i,...point(a,t))
    }
    // The rows run from the underside upward. Keep the visible faces outside.
    const idx=geo.index.array
    for(let i=0;i<idx.length;i+=3){
     const row=Math.floor(Math.min(idx[i],idx[i+1],idx[i+2])/(n+1))
     const color=foliage[row<shade?0:row<light?1:2],key=color+false
     if(!batches.has(key))batches.set(key,{color,back:false,p:[],leafBase:color===foliage[0]?foliage[1]:null})
     const arr=batches.get(key).p
     for(let j=i;j<i+3;j++)arr.push(v.getX(idx[j]),v.getY(idx[j]),v.getZ(idx[j]))
    }
    if(shell){
     for(let i=0;i<v.count;i++){
      const f=shell*(1.52+.18*sin(v.getX(i)*.22+phase))
      v.setXYZ(i,v.getX(i)+(v.getX(i)-x)*f/w,v.getY(i)+(v.getY(i)-y)*f/h,v.getZ(i)+(v.getZ(i)-z)*f/d)
     }
     add(geo,ink,true)
    }else geo.dispose()
   }
   function tuft(x,y,z,w,h,d,seed){
    if(!home)return streetTuft(x,y,z,w,h,d,seed)
    // Distort the same sphere for the ink and fill. A rippled silhouette
    // and bands of olive shadow remain attached while orbiting the tree.
    const geo=new T.SphereGeometry(1,opt.distant?14:summer?22:36,opt.distant?9:summer?14:22),v=geo.attributes.position
    const shades=[]
    for(let i=0;i<v.count;i++){
     const u=v.getX(i),t=v.getY(i),s=v.getZ(i)
     const wave=Math.sin(10*u+seed+3*t)*Math.cos(11*s-2*t)+Math.sin(12*t+2*s+seed)*.68
     const f=1+.105*wave+.045*Math.cos(5*u-3*s+seed)
     v.setXYZ(i,x+w*u*f,y+h*t*f,z+d*s*f)
     shades.push(t+.14*wave+.13*u)
    }
    const idx=geo.index.array
    for(let i=0;i<idx.length;i+=3){
     const level=(shades[idx[i]]+shades[idx[i+1]]+shades[idx[i+2]])/3
     const color=foliage[level<-.4?0:level>.61?2:1],key=color+false
     if(!batches.has(key))batches.set(key,{color,back:false,p:[],leafBase:color===foliage[0]?foliage[1]:null})
     const arr=batches.get(key).p
     for(let j=i;j<i+3;j++)arr.push(v.getX(idx[j]),v.getY(idx[j]),v.getZ(idx[j]))
    }
    if(!shell){geo.dispose();return}
    for(let i=0;i<v.count;i++){
     const f=1+shell*(1.72+.47*Math.sin(v.getX(i)*.24))/h
     v.setXYZ(i,x+(v.getX(i)-x)*f,y+(v.getY(i)-y)*f,z+(v.getZ(i)-z)*f)
    }
    add(geo,ink,true)
   }
   if(home){
    // A forked plane tree. Keep the central sightline open from the park.
    for(const s of [-1,1]){
     limb([[1,61,0,13],[s*27,92,-5,11],[s*63,112,-15,9],[s*90,152,-20,7],[s*99,219,-18,4],[s*123,251,-25,1]],bark)
     limb([[s*89,151,-20,6],[s*120,173,-5,4],[s*143,202,9,1]],bark)
     limb([[s*98,205,-18,4],[s*80,242,-32,3],[s*54,277,-40,1]],bark)
     tuft(s*138,203+s*17,6,46,30,37,s+4)
     tuft(s*116,248+s*14,-22,59,43,55,s+6)
     tuft(s*57,280+s*9,-33,65,39,54,s+10)
     tuft(s*88,209,-74,54,43,50,s+12)
     limb([[s*2,85,-3,9],[s*22,101,17,7],[s*47,118,36,4]],bark)
    }
    tuft(-17,304,-52,69,46,55,26)
    tuft(8,249,-83,74,43,54,22)
    const cedar='#ac724d',honey='#d69c65',teal='#517b70',sun='#f5bb45',glass='#a5c9cc'
    // Deck, projecting joists and diagonal knees.
    for(const s of [-1,1]){
     board(44*s,114,14,7,9,112,cedar)
     bar([s*10,65,4],[s*44,113,54],3.4,cedar,3.4,1,8)
    }
    for(let i=0;i<10;i++)board(0,121,-36+11*i,151,6,10.8,i%3?honey:'#c48a58',0,.85)
    for(const s of [-1,1]){
     for(const x of [s*71,s*51])board(x,136,64,4,27,4,cedar)
     for(const z of [-33,15,39])board(s*71,136,z,4,27,4,cedar)
     for(const y of [134,147]){
      board(s*71,y,15,4,4,103,honey)
      board(s===1?61:-27,y,64,s===1?24:92,4,4,honey)
     }
    }
    board(-5,136,64,4,27,4,cedar)
    board(16,136,64,4,27,4,cedar)
    // The ladder runs through a gap in the rail.
    group.userData.rungs=[]
    for(const s of [-1,1])bar([33+s*13,1,83],[33+s*13,131,65],2.4,cedar,2.4,1.1)
    for(let j=0;j<10;j++){
     const y=j===9?122.5:9+j*12,z=82-j*1.65
     board(33,y,z,28,3.6,5,honey)
     group.userData.rungs.push([33,y+1.8,z])
     if(j===9)group.userData.ladderTop=[33,y+1.8,z]
    }
    // Cabin walls, siding, corner boards and both gables.
    // Reclaimed siding. Short runs expose the dark sheathing and studs.
    const walnut='#744932',pine='#efc58e',oldPaint='#82a28b'
    board(0,159,5,104,70,73,'#634739')
    const facing=[honey,'#c68c5e','#e0aa74','#d69a67','#d79865','#edbb83','#c68a60']
    for(let i=0;i<7;i++){
     const y=129+10*i
     for(const s of [-1,1]){
      const gap=s>0&&i===2||s<0&&i===5
      const z=5+s*38.5
      if(gap){
       board(-44,y,z,16,9.6,3,facing[i],0,.45)
       board(21,y,z,64,9.6,3,facing[i],0,.45)
       board(-21,y,z-s,4,10,2,'#966546',0,0)
       bar([-36,y-2,z],[-31,y-3,z],1.45,facing[i],.15,.35)
      }else board(0,y,z,107,9.65,3,facing[i],0,.47)
      // A few broken grain lines and nail pairs, never an ink grid.
      for(const x of [-46,46]){
       board(x,y+1,z+1.6*s,1.15,1.3,.38,walnut,0,0)
       const n=i*7+(s+1)*2
       stroke([[x,y-2,z+1.64*s],[x*.91,y-2.3,z+1.64*s],[x*.91-Math.sign(x)*(2+n%9),y-2+Math.sin(n),z+1.64*s]],.35,i%2?pine:'#ab7048')
      }
      if(i===1){
       board(54*s,y,-22,3,9.7,20,cedar,0,.5)
       board(54*s,y,24,3,9.7,36,cedar,0,.5)
      }else board(54*s,y,5,3,9.65,76,[cedar,'#bd8058','#cb9465','#b97e54'][i%4],0,.53)
     }
    }
    function patchBoard(x,y,z,w,h,angle,c){
     shape(a=>new T.BoxGeometry(w+2*a,h+2*a,2+2*a).rotateZ(angle).translate(x,y,z),c,.65)
     for(const side of [-1,1])board(x+side*(w/2-2)*Math.cos(angle),y+side*(w/2-2)*Math.sin(angle),z+Math.sign(z)*1.1,1.25,1.3,.6,walnut,0,0)
    }
    patchBoard(-29,147,46.5,31,5.5,-.14,oldPaint)
    patchBoard(-29,180,-37,37,6,.17,pine)
    patchBoard(-49,140,67,26,4,.18,'#f0c188')
    for(let i=0;i<10;i++){
     const y=i===9?122.5:9+i*12,z=84.6-i*1.65
     if(i%3!==0)board(31+i%5,y+.35,z,5+i%4,.85,.45,pine,0,0)
     for(const x of [22,44])board(x,y,z,1.3,1.2,.45,walnut,0,0)
    }
    const gable=new T.Shape()
    gable.moveTo(-55,193);gable.lineTo(55,193);gable.lineTo(-6,234);gable.closePath()
    outline(gable,0,0,5,79,honey,1)
    for(const s of [-1,1]){
     for(const z of [-33,43])board(s*53,159,z,5,72,5,cedar)
     const angle=s>0?-.59:.697
     const plank=(x,y,z,w,h,d,c,b=1)=>shape(e=>new T.BoxGeometry(w+2*e,h+2*e,d+2*e).rotateZ(angle).translate(x,y,z),c,b)
     for(let i=0;i<5;i++){
      const t=i*16+8
      plank(-6+s*t*Math.cos(angle),236+s*t*Math.sin(angle),5,16.5,6,105,i%2?'#ac5141':'#bc6049')
     }
     for(const z of [-48,58])plank(-6+s*40*Math.cos(angle),235+s*40*Math.sin(angle),z,82,7,4,ivory)
     // Unequal salvaged sashes on the two flanks.
     for(const j of [-1,1]){
      const z=5+16*j,y=162+j*1.6,h=j<0?29:35,c=j<0?oldPaint:ivory
      board(56*s,y,z,4,h,24,c,0,.9)
      board(58.5*s,y,z,2,h-5,19,glass,0,.65)
      board(60*s,y-1,z,1.6,1.7,20,c,0,.35)
      if(j>0)board(60*s,y,z,1.6,h-4,1.6,c,0,.38)
      board(59*s,y-h/2,z,10,3.2,28,pine,0,.7)
      for(const v of [-5,-1])stroke([[60*s,y+4,z+v],[60*s,y+9,z+v+3]],.65,ivory)
     }
    }
    board(-6,237,5,9,6,110,red)
    // Round portholes and a hand-painted smile on the door.
    for(const s of [-1,1]){
     const z=5+s*41
     oval(-23,169,z,17,17,2,ivory,1.6)
     oval(-23,169,z+s*2,13,13,1,glass)
     board(-23,169,z+s*3.5,2,27,1,ivory,0,.6)
     board(-23,169,z+s*3.5,27,2,1,ivory,0,.6)
    }
    // A narrow, salvaged pair flanks the front porthole. Swing off the
    // wall on the inside edges, clear of the sill, door and ladder.
    const shutters=[]
    for(const side of [-1,1]){
     const x=-23+side*18.7
     anchor=new T.Group()
     anchor.name=side<0?'Left porthole shutter':'Right porthole shutter'
     anchor.position.set(x,169,50)
     group.add(anchor);shutters.push(anchor)
     board(x+4.3*side,169,50,8.6,28,2.2,teal,0,.65)
     board(x+6.35*side,169,51.18,3.9,27.9,.35,oldPaint,0,0)
     for(const y of [159.6,178.4]){
      board(x+4.3*side,y,51.9,8.85,2.45,1.2,oldPaint,0,.44)
      board(x+1.2*side,y,52.76,3.65,1.42,.65,walnut,0,0)
      board(x+2.1*side,y,53.21,.87,.83,.35,pine,0,0)
     }
     anchor=null
    }
    // Chipped paint on the leaves moves with the hinge. Loose splinters
    // hang from the worn edge of the sill until the pair is put right.
    const wear=[]
    for(const side of [-1,1]){
     const x=-23+side*18.7
     anchor=new T.Group();anchor.name='Flaking paint '+side
     anchor.position.set(x,169,50)
     group.add(anchor);wear.push(anchor)
     board(x+7*side,168+side*3,51.5,2.9,7.8,.55,cedar,0,0)
     board(x+7.6*side,169+side*3,51.85,1.7,11.6,.24,pine,0,0)
     board(x+2.4*side,165-side*4,51.36,1.2,5.8,.3,pine,0,0)
     anchor=null
    }
    anchor=new T.Group();anchor.name='Loose sill trim'
    group.add(anchor);wear.push(anchor)
    patchBoard(-31,149.9,53.4,21,2.8,.21,oldPaint)
    anchor=null
    group.userData.updateShutters=(time,fixed)=>{
     // A brief gust catches the loose left shutter first. Avoid a
     // synchronized pendulum, particularly while Pigeon is speaking.
     const gust=fixed?0:Math.pow(.5+.5*Math.sin(time*1.19),4)
     for(let i=0;i<2;i++){
      const side=i?1:-1,leaf=shutters[i]
      const turn=fixed?0:i?.29+.13*Math.sin(time*2.1-.65)+.22*gust:.52+.17*Math.sin(time*2.6)+.46*gust
      leaf.rotation.set(0,-side*turn,fixed?0:i?-.033:.128,'YXZ')
      wear[i].quaternion.copy(leaf.quaternion)
     }
     for(const piece of wear)piece.visible=!fixed
    }
    group.userData.updateShutters(0,false)
    rounded(23,154,46,36,60,4,4,ivory)
    rounded(23,153,48,30,56,1,3,'#49372c')
    anchor=new T.Group();anchor.name='Treehouse door'
    anchor.position.set(8,125,49);anchor.userData.hinge=-1;group.add(anchor)
    rounded(23,153,49,30,56,3,3,teal)
    oval(23,163,51,10,10,1,sun)
    for(const x of [20,26])oval(x,165,52.3,.85,1.6,.7,ink,0)
    stroke([[18,162,52.5],[20,159,52.5],[24,158,52.5],[27,160,52.5],[28,162,52.5]],1.2)
    oval(33,147,52,2.3,2.3,2,sun)
    for(const x of [11,18,26,34])board(x,137,50.6,.62,13,.4,'#3b635b',0,0)
    patchBoard(20,130,51.8,23,3.6,.045,oldPaint)
    anchor=null
    // An attic light set into the gable and a patched pennant.
    for(const s of [-1,1]){
     const z=5+s*40.5
     board(-5,205,z,24,15,2,ivory,0,.9)
     board(-5,205,z+s*1.5,20,11,1,'#84a9aa',0,.45)
     board(-5,205,z+s*2.6,2,12,1,ivory,0,.45)
     board(-5,197,z+s*2,28,2.6,4,cedar,0,.55)
     stroke([[-33,172,5+s*46],[-28,178,5+s*46]],.75,ivory)
    }
    for(const x of [-65,-32,9,57])for(const y of [134,147])
     board(x,y,66.25,1.35,1.35,.8,walnut,0,0)
    // The sun catches the worn top edges. Dark fasteners stay at the joints.
    for(const side of [-1,1]){
     oval(44*side,114,70.5,1.95,1.95,.86,walnut,.36)
     oval(44*side-.25,114.4,71.32,.78,.73,.21,'#c6b598',0)
     board(side*54,188,44,5.6,5,3.6,oldPaint,0,.6)
     board(side*54,135,44,5.7,7,3.6,oldPaint,0,.6)
     board(side*55.5,141,0,1.7,4,31,oldPaint,0,.45)
     for(const z of [-10,10])board(side*56.9,141,z,.9,1.5,1.5,walnut,0,0)
     for(const z of [-11,21]){
      board(side*60,160,z,2,2.1,4,walnut,0,.3)
      board(side*61,160.4,z,1,1.2,2.3,'#e7b96f',0,0)
     }
    }
    for(const y of [137,175]){
     board(11,y,51,7,2.45,1.7,'#604333',0,.36)
     oval(13,y,52,.65,.63,.38,pine,0)
    }
    board(-23,151.2,49,38,3,7,cedar,0,.65)
    board(-23,152,52.6,36,1,.65,pine,0,0)
    stroke([[-66,148.4,66.4],[-49,148,66.4],[-40,148.3,66.4]],.52,pine)
    stroke([[-24,146,66.4],[-17,146.3,66.4],[-11,146,66.4]],.38,walnut)
    stroke([[-62,121,68],[-46,121.6,68],[-38,121,68]],.5,pine)
    stroke([[4,120,68],[12,120.5,68],[18,120,68]],.45,walnut)
    // A little pennant visible above the roof from either side.
    bar([-6,237,32],[-6,273,32],1.4,cedar,1.4,.8)
    const flag=new T.Shape()
    flag.moveTo(-5,272);flag.lineTo(29,265);flag.lineTo(20,261);flag.lineTo(27,258);flag.lineTo(-5,255);flag.closePath()
    outline(flag,0,0,32,1.6,sun,1.2)
    for(const z of [30.8,33.2]){
     board(1,263.5,z,2.1,13,.6,ivory,0,0)
     for(const y of [259,263,267])board(4,y,z,1.2,2,.5,walnut,0,0)
    }
   }else if(summer){
    // Narrow street pits need a compact crown, with space beneath the lowest branches.
    for(let i=0;i<7;i++){
     const a=i*2.4+.5,x=Math.cos(a),z=Math.sin(a),y=126+15*i
     const reach=i<4?52:40
     limb([[i<5?6:2,y,2,6],[x*32,y+25,z*32,4],[x*reach,y+63,z*reach,1]],bark)
     tuft(x*reach,y+66+6*Math.sin(i),z*reach,36,34,35,i+2)
    }
    tuft(8,283,-4,48,34,43,12)
    tuft(-4,231,6,49,42,44,16)
   }else{
   for(let i=0;i<8;i++){
    const a=i*2.4+.16,c=Math.cos(a),s=Math.sin(a),y=109+i*17
    const len=(i<5?92:62)+9*Math.sin(i*5),h=y+63+11*Math.cos(i*4)
    const pt=(l,t,b,r)=>[l*c-b*s,t,l*s+b*c,r]
    const fork=pt(len*.63,y+33,5,4)
    const j=trunk.findIndex(p=>p[1]>y),lo=trunk[j-1],hi=trunk[j]
    const base=lo.map((v,k)=>v+(hi[k]-v)*(y-lo[1])/(hi[1]-lo[1]))
    base[3]=Math.min(7,base[3]*.74)
    limb([base,pt(23,y+17,-3,5.4),fork,pt(len*.77,h-9,3,2.8),pt(len,h+12,6,1)],bark)
    limb([[fork[0],fork[1],fork[2],2.9],pt(len*.73,h-12,-19,2.4),pt(len*.83,h+6,-31,1)],bark)
    tuft(...pt(len,h+12,5).slice(0,3),i<2?31:40,golden?34:26,34,i)
    if(i>1)tuft(...pt(len*.75,h+18,-28).slice(0,3),32,25,30,i+4)
   }
   tuft(9,302,-5,54,34,48,13)
   }
  }else{
  const tone={blossom:'#dba49a',ginkgo:'#d8ad56',pear:'#9bad70',spruce:'#638777'}[id]||leaf
  const bark='#977456'
  limb([[0,0,0,15],[-5,83,3,10.5],[3,216,-6,4]],bark,2.65)
  for(let i=0;i<6;i++){
   const a=i*2.4,x=Math.cos(a),z=Math.sin(a)
   limb([[0,19,0,9],[x*24,1,z*22,2]],bark,1.8)
   if(id==='spruce')continue
   const y=92+i*11,t=(y-83)/133
   const start=[-5+8*t,y,3-9*t,6.75-3*t]
   const tip=[x*72,193+i*9,z*63,3]
   const fork=start.map((v,j)=>(v+tip[j])*.5)
   limb([start,fork,tip],bark,2)
   limb([[...fork.slice(0,3),3],[x*44,206+i*10,z*40,1]],bark,1.6)
  }
  if(id==='winter'){
   for(let i=0;i<6;i++){const a=i*2.4,x=Math.cos(a),z=Math.sin(a);limb([[x*72,193+i*9,z*63,3],[x*81,225+i*9,z*71,2],[x*77,248+i*9,z*76,.6]],bark,1.4)}
  }else if(id==='spruce'){
   for(let i=0;i<3;i++)bar([0,89+i*60,0],[0,224+i*60,0],112-i*21,tone,3,3,14)
  }else{
   paintedCrown(0,228,0,103,86,93,tone,19,2.8)
   for(let i=0;i<9;i++){
    const a=i*2*Math.PI/9,x=Math.cos(a),z=Math.sin(a),y=201+Math.sin(i*5)*16
    paintedCrown(78*x,y,72*z,54,56,51,tone,i,2.55)
    paintedCrown(56*x,263+13*Math.sin(i*4),50*z,53,50,49,tone,i+9,2.65)
   }
   paintedCrown(-9,287,3,65,55,64,tone,18,2.9)
  }
  }
  if(accent){
   board(0,69,17,18,21,2,gold,0,1.55)
   bar([0,69,6],[0,69,17],2,iron)
   stroke([[-5,69,18.3],[0,75,18.3],[5,69,18.3]],1.3)
   stroke([[0,74,18.3],[0,63,18.3]],1.3)
  }
  const a=home||opt.nestBranch?{w:270,h:345}:streetKit.defs[id]
  group.scale.set(a.w/270,a.h/345,a.w/270)
 }
 if(typeof batchFixture3==='function'&&batchFixture3(T,group,batches,id,opt))return group
 if(id==='escape'&&typeof batchEscape3==='function')return batchEscape3(T,group,batches)
 for(const {p,color,back,curves,leafBase,leafBands,leafPaint,anchor:joint} of batches.values()){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  if(joint)geo.translate(-joint.position.x,-joint.position.y,-joint.position.z)
  const mat=new T.MeshBasicMaterial({color,side:back?T.BackSide:T.FrontSide})
  if(leafBands){
   const tint=new Uint8Array(p.length),base=new Uint8Array(p.length)
   const paints=leafPaint.map(c=>c.toArray().map(v=>Math.round(v*255)))
   let start=0
   for(const [end,band] of leafBands){
    for(let j=start;j<end;j++){
     tint[j]=paints[band][j%3]
     base[j]=paints[1][j%3]
    }
    start=end
   }
   geo.setAttribute('color',new T.BufferAttribute(tint,3,true))
   geo.setAttribute('unshaded',new T.BufferAttribute(base,3,true))
   mat.color.set(0xffffff);mat.vertexColors=true
   ;(opt.worldShadows??globalThis.worldShadows)?.bind(mat,'faces')
  }
  if(leafBase)(opt.worldShadows??globalThis.worldShadows)?.bind(mat,'canopy',leafBase)
  if(typeof detailControl!=='undefined')detailControl.bind(geo,curves)
  ;(joint||group).add(new T.Mesh(geo,mat))
 }
 // Roof sockets and articulated bicycles also mount outside the fixture loop.
 if((id==='roof'||(id==='bike'&&opt.ridePedals))&&!opt.studyOutlines&&typeof blockFixture==='function'&&typeof bodegaStrokes==='function')
  blockFixture(T,group,id,streetKit.colors(opt.tone),opt.worldShadows)
 if(id==='pigeon')group.getObjectByName('Eyes').position.sub(group.getObjectByName('Head').position)
 return group
}
