// PS 112's school garden. The front of the run faces local +Z.
// Keep the seed bed level, with two courses of timber below the high curb.
function schoolCoop(THREE){
 const T=THREE,run=new T.Group()
 run.name='PS 112 chicken coop'
 const ink='#382e29',cedar='#ca8d51',sun='#e8b36e',wood='#99603b',cream='#fff1ce'
 const red='#b45440',pine='#385953',teal='#54837a',gold='#edab39',tomato='#d95038'
 const {box,rod,finish}=cornerPen(run,{ink})
 const sides=[-1,1],posts=[-2.23,1.18,2.23]
 const plank=(a,b,width,c)=>rod(a,b,width,c,.009,width,4)
 const beam=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,.012)

 // Infill, pennants and plumage use one flat double-sided batch.
 const points=[],colors=[]
 function face(c,...v){
  const col=new T.Color(c)
  for(let i=2;i<v.length;i++)for(const p of [v[0],v[i-1],v[i]]){
   points.push(...p);colors.push(col.r,col.g,col.b)
  }
 }
 function batch(p,c){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
  return new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
 }
 beam(0,-.329,0,4.57,.24,2.79,wood)
 beam(0,-.088,0,4.59,.225,2.81,cedar)
 box(0,.054,0,4.47,.075,2.72,'#d7af76',0)
 // Small, stable clusters of straw without touching the town's random stream.
 let seed=112
 const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646
 for(let i=0;i<46;i++){
  const x=rand()*3.95-1.975,z=rand()*2.15-1.075
  for(let j=0;j<3;j++){
   const angle=rand()*Math.PI,u=Math.cos(angle),v=Math.sin(angle)
   const a=x+rand()*.14-.07,b=z+rand()*.14-.07,w=.03+rand()*.073,y=.093+j*.0007
   const tip=(s,t)=>[a+u*s-v*t,y,b+u*t+v*s]
   face(j===2?'#bc8b52':'#f6d797',tip(-w,0),tip(w,-.009),tip(w*.8,.009),tip(-w,.012))
  }
 }
 for(const side of sides){
  beam(0,.098,side*1.35,4.59,.16,.11,sun)
  beam(side*2.225,.099,0,.12,.16,2.59,cedar)
  beam(0,1.708,side*1.34,4.55,.11,.09,cedar)
  beam(side*2.225,1.706,0,.103,.114,2.6,sun)
  for(const x of posts)beam(x,.888,side*1.34,.107,1.796,.108,cedar)
  for(const z of sides)plank([2.22*side,1.24,1.34*z],[2.22*side,1.69,.89*z],.056,sun)
 }
 // Gate, diagonal braces, hinge straps, peg and bolt heads.
 plank([-2.23,1.25,1.35],[-1.77,1.7,1.35],.064,sun)
 plank([-2.23,.17,-1.34],[1.19,1.7,-1.34],.057,wood)
 for(const x of [1.29,2.12])beam(x,.92,1.338,.07,1.445,.078,sun)
 for(const y of [.24,1.6]){
  beam(1.705,y,1.34,.77,.076,.079,sun)
  box(2.1,y,1.398,.34,.042,.02,pine,0)
 }
 plank([1.29,1.57,1.34],[2.11,.25,1.34],.057,cedar)
 beam(1.245,.94,1.405,.21,.065,.035,pine)
 for(const x of posts)for(const y of [.09,1.71])
  rod([x,y,1.392],[x,y,1.403],.017,ink)
 // The mesh has real openings. Thin strips keep it airy at shoe height.
 const wireP=[],wireC=[]
 function wire(a,b,d){
  const v=[a,b,b.map((n,i)=>n+d[i]),a.map((n,i)=>n+d[i])]
  for(const j of [0,1,2,2,3,0]){wireP.push(...v[j]);wireC.push(.22,.25,.22)}
 }
 for(const s of sides){
  for(let y=.21;y<1.65;y+=.124){
   wire([-2.23,y,s*1.34],[2.23,y,s*1.34],[0,.006,0])
   wire([s*2.23,y,-1.34],[s*2.23,y,1.34],[0,.006,0])
  }
  for(let x=-2.11;x<2.23;x+=.124)wire([x,.16,s*1.34],[x,1.68,s*1.34],[.006,0,0])
  for(let z=-1.22;z<1.34;z+=.12)wire([s*2.23,.16,z],[s*2.23,1.68,z],[0,0,.006])
 }
 const wirework=batch(wireP,wireC)
 Object.assign(wirework.material,{transparent:true,opacity:.36,depthWrite:false})
 run.add(wirework)

 // Raised clapboard henhouse with a walk-up ladder and an open hatch.
 const cx=-1.15
 for(const x of [-1.81,-.49])for(const z of [-1,-.08])beam(x,.33,z,.099,.5,.097,wood)
 beam(cx,.59,-.54,1.61,.103,1.2,cream)
 beam(cx,1.04,-.54,1.5,.823,1.065,red)
 for(const z of [.003,-1.085]){
  face(red,[cx-.75,1.44,z],[cx+.75,1.44,z],[cx,1.92,z])
  for(let j=1;j<6;j++)box(cx,.62+.134*j,z,1.49,.009,.017,'#8d4034',0)
  for(const s of sides)beam(cx+s*.716,1.037,z,.071,.823,.058,cream)
  for(const t of [-1,0,1])box(cx,1.589+t*.048,z,.27,.024,.022,pine,0)
 }
 for(const s of sides){
  const edge=cx+s*.87
  const a=[cx,1.93,.153],b=[edge,1.425,.153]
  face(s===1?teal:pine,a,b,[edge,1.425,-1.24],[cx,1.93,-1.24])
  for(const z of [.156,-1.243])plank([cx,1.93,z],[edge,1.425,z],.053,cream)
  beam(edge,1.425,-.54,.058,.074,1.4,pine)
 }
 beam(cx,1.94,-.54,.09,.065,1.42,pine)
 box(cx,.921,.022,.465,.54,.035,ink,0)
 for(const s of sides)beam(cx+s*.247,.923,.042,.06,.56,.06,cream)
 beam(cx,1.217,.044,.56,.074,.062,cream)
 const ramp=Math.atan2(.53,1.04)
 box(cx,.359,.567,.435,.056,1.174,wood,.011,ramp)
 for(let j=0;j<6;j++)box(cx,.654-.091*j,.125+.178*j,.44,.042,.063,sun,.007,ramp)
 // A tiny school-made string of flags and a paper pinwheel on the gate.
 const flagColors=[tomato,gold,'#69adab',cream,'#c96d85']
 const sag=x=>1.695-.238*Math.sin(Math.PI*(x+2.22)/3.4)
 for(let j=0;j<10;j++){
  const x=-2.22+j*.34,y=sag(x),Y=sag(x+.34)
  rod([x,y,1.41],[x+.34,Y,1.41],.009,ink,0,.009,5)
  face(flagColors[j%5],[x+.052,y,1.41],[x+.29,Y,1.41],[x+.181,(y+Y)/2-.186,1.416])
 }
 for(let j=0;j<4;j++){
  const a=.24+j*Math.PI/2
  const p=(u,v,z)=>[1.18+u*Math.cos(a)-v*Math.sin(a),1.793+u*Math.sin(a)+v*Math.cos(a),z]
  face(flagColors[j],p(0,0,1.417),p(.25,.056,1.426),p(.143,.164,1.396))
  face([red,wood,pine,cedar][j],p(0,0,1.417),p(.143,.164,1.396),p(.045,.11,1.421))
 }
 rod([1.18,1.793,1.393],[1.18,1.793,1.457],.04,gold,.006)
 // Few-sided curves with one fill each keep the little birds visible through the wire.
 function egg(c,at,rx,ry,rz,tilt=0,angle=0,n=8){
  const geo=new T.SphereGeometry(1,n,n/2+1)
  geo.scale(rx,ry,rz).rotateZ(tilt).rotateY(angle).translate(...at)
  const pos=geo.attributes.position,col=new T.Color(c)
  for(const i of geo.index.array){
   points.push(pos.getX(i),pos.getY(i),pos.getZ(i));colors.push(col.r,col.g,col.b)
  }
  geo.dispose()
 }
 function hen(x,z,a,feather,wing,peck=false,speckled=false){
  const loc=(u,y,v=0)=>[x+u*Math.cos(a)+v*Math.sin(a),y+.095,z-u*Math.sin(a)+v*Math.cos(a)]
  const puff=(c,u,y,v,w,h,d,tilt,n)=>egg(c,loc(u,y,v),w,h,d,tilt,a,n)
  puff('#ab7d4e',0,.001,0,.254,.005,.146,0,12)
  for(const s of sides){
   rod(loc(0,.178,.052*s),loc(-.01,.014,.052*s),.013,wood,0,.013,5)
   rod(loc(-.02,.012,.052*s),loc(.074,.012,.064*s),.014,gold,0,.008,5)
  }
  puff(feather,-.196,.363,0,.069,.151,.056,.48)
  puff(wing,-.242,.323,0,.058,.132,.047,.94)
  puff(feather,0,.247,0,.249,.177,.163,0,12)
  for(const s of sides){
   puff(wing,-.042,.247,s*.132,.153,.097,.053,-.21,10)
   if(speckled)for(const [u,y] of [[-.055,.29],[-.11,.243],[-.011,.227]])
    puff(cream,u,y,s*.178,.017,.012,.011,.42,6)
  }
  const u=peck?.284:.154,h=peck?.162:.444
  puff(feather,u*.74,(h+.25)/2,0,.116,.179,.12,peck?-1.15:-.36)
  puff(feather,u,h,0,.13,.126,.117,0,12)
  for(const s of sides){
   if(speckled)puff(cream,u+.052,h+.024,s*.103,.029,.032,.014,0,6)
   puff(ink,u+.052,h+.024,s*.109,.019,.021,.015,0,6)
  }
  puff(tomato,u+.094,h-.081,0,.039,.057,.027,-.31)
  for(let i=0;i<3;i++)puff(tomato,u-.07+i*.059,h+.112,0,.037,i===1?.072:.051,.036,.21,6)
  rod(loc(u+.106,h-.004),loc(u+.213,h-(peck?.108:.024)),.051,gold,0,.003,5)
 }
 hen(-.285,.71,-.27,cream,'#deb77f')
 hen(.57,-.39,3.44,'#373230','#645951',false,true)
 hen(.89,.693,-2.83,'#c4793f','#93512e',true)
 finish()
 run.add(batch(points,colors))
 return run
}
