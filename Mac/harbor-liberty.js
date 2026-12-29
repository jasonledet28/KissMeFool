// A little copper cartoonist for the western harbor. Front is local +Z.
// Paint has its own pivot at the nozzle. All rigid details share draw calls.
function harborLiberty(THREE){
 const T=THREE,pi=Math.PI,sides=[-1,1],monument=new T.Group()
 monument.name='Harbor Liberty'
 const ink='#282720',paper='#fff4d9',gold='#ffcc46',coral='#de5142',blue='#387bb2'
 const copper='#84b7a0',mint='#aacfaf',patina='#589384',sea='#407368',deep='#30584f'
 const stone='#b7926d',sand='#d7b58a',trim='#edd2a2',brick='#81604a'
 // Build in local frames so the cover, fingers and tilted can stay registered.
 function model(root){
  const sets=[[],[],[]]
  function draw(x,y,z,tilt=0,turn=0,pitch=0){
   const tile=new T.Group(),pen=cornerPen(tile,{ink},root===monument?undefined:'#365362')
   const pose=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,turn,tilt,'YXZ'))
   pose.setPosition(x,y,z)
   const points=[],colors=[]
   function face(c,...v){
    const col=new T.Color(c)
    for(let i=2;i<v.length;i++)for(const p of [v[0],v[i-1],v[i]]){
     points.push(...p);colors.push(col.r,col.g,col.b)
    }
   }
   // A few-sided ellipse for small buttons, drops, fingers and decoration.
   function dot(x,y,z,w,h,d,c,rot=0,n=8){
    const geo=new T.SphereGeometry(1,n,n/2+1)
    geo.scale(w,h,d).rotateZ(rot).translate(x,y,z)
    const pos=geo.attributes.position,col=new T.Color(c)
    for(const i of geo.index.array){
     points.push(pos.getX(i),pos.getY(i),pos.getZ(i));colors.push(col.r,col.g,col.b)
    }
    geo.dispose()
   }
   function done(){
    pen.finish()
    for(const m of tile.children)sets[m.material.side===T.BackSide?1:0].push(m.geometry.applyMatrix4(pose))
    if(points.length){
     const geo=new T.BufferGeometry()
     geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
     geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
     sets[2].push(geo.applyMatrix4(pose))
    }
   }
   return {...pen,face,dot,done}
  }
  function finish(){
   sets.forEach((parts,k)=>{
    if(!parts.length)return
    const geo=new T.BufferGeometry()
    for(const key of ['position','color']){
     const array=new Float32Array(parts.reduce((n,p)=>n+p.attributes[key].array.length,0))
     let idx=0
     for(const p of parts){
      const a=p.attributes[key].array
      array.set(a,idx);idx+=a.length
     }
     geo.setAttribute(key,new T.BufferAttribute(array,3))
    }
    const side=[T.FrontSide,T.BackSide,T.DoubleSide][k]
    root.add(new T.Mesh(geo,new T.MeshBasicMaterial({side,vertexColors:true})))
   })
  }
  return {draw,finish}
 }
 const sculpture=model(monument),draw=sculpture.draw
 // Low cutwater, tapered stone plinth and a dentil course below the cap.
 {
  const {rod,done}=draw(0,0,0)
  const course=(y,Y,w,W,c)=>rod([0,y,0],[0,Y,0],w,c,.042,W,12)
  course(-1.5,.36,5.12,5.12,brick)
  course(.36,.69,4.81,4.68,sand)
  course(.69,.96,4.18,4.18,trim)
  course(.96,2.75,3.78,3.39,stone)
  course(2.36,2.56,3.55,3.55,brick)
  course(2.74,3.01,3.74,3.74,sand)
  course(3.01,3.35,4.11,4.11,trim)
  for(let i=0;i<12;i++){
   const a=(i+.5)*pi/6
   const p=draw(0,0,0,0,a)
   p.box(0,1.77,3.517,.67,1.04,.15,brick,.031,.199)
   p.box(0,1.76,3.564,.438,.77,.16,deep,.024,.199)
   for(const s of sides)p.box(.54*s,2.53,3.46,.29,.43,.35,sand,.03)
   p.done()
  }
  done()
 }
 // Canvas high-tops. The crescent toe caps point outward, with a smile patch
 // toward shore on both ankles and crossing laces high enough to read at sea.
 for(const s of sides){
  const {oval,rod,dot,stroke,done}=draw(s*1.18,3.38,s<0?-.3:.13,0,s*.88)
  rod([0,1.52,0],[0,2.69,0],.492,patina,.04,.455,12)
  oval(0,.197,.65,.855,paper,.052,.235,1.582)
  oval(0,.284,.65,.851,ink,.02,.198,1.586)
  oval(0,.39,.65,.844,paper,.054,.252,1.56)
  oval(0,.776,.58,.752,paper,.045,.534,1.42)
  oval(0,1.094,.056,.712,paper,.05,.806,.857)
  oval(0,.653,1.51,.686,paper,.04,.379,.65)
  rod([0,1.671,0],[0,1.897,0],.71,paper,.046,.795,14)
  for(const sign of sides){
   const X=.738*sign
   rod([X*.91,1.205,.143],[X,1.205,.143],.36,gold,.043,.36,20)
   for(const eye of sides)dot(X*1.015,1.29,.14+eye*.113,.041,.092,.049,ink)
   const smile=[]
   for(let i=-2;i<=2;i++)smile.push([X*1.023,1.045+.025*i*i,.14+i*.101])
   stroke(smile,.036,ink)
   for(let i=0;i<4;i++)rod([sign*.665,.65+i*.24,-.326],[sign*.665,.783+i*.24,-.326],.022,ink)
  }
  for(const sign of sides){
   rod([-.39,1.15+sign*.121,1.304-sign*.136],[.39,1.15-sign*.121,1.304+sign*.136],.055,ink)
   rod([-.33,1.413+sign*.105,.988-sign*.128],[.33,1.413-sign*.105,.988+sign*.128],.055,ink)
   const loop=[]
   for(let i=0;i<=9;i++){
    const a=i*2*pi/9
    loop.push([sign*(.327-.313*Math.cos(a)),1.758+.135*Math.sin(a)-.097*Math.cos(a),.877])
   }
   for(let i=1;i<loop.length;i++)rod(loop[i-1],loop[i],.052,ink,0,.052,5)
  }
  done()
 }
 // Chiton with a broken, scalloped hem and broad folds wrapping both sides.
 {
  const {face,rod,oval,stroke,done}=draw(0,0,0)
  const rings=[[5.57,2.36,1.54,.08],[7.35,1.82,1.27,-.16],[8.52,1.56,1.16,-.08],[9.976,1.75,1.14,0],[10.49,.79,.8,.02]]
  const hem=(j,i)=>{
   const [y,w,d,x]=rings[j],a=i*pi/12
   const pleat=(i%2===0?.086:-.075)*(1-j*.23)
   return [x+Math.sin(a)*(w+pleat),y+(j===0?.174*Math.cos(3*a):0),Math.cos(a)*(d+pleat)]
  }
  for(let i=0;i<24;i++){
   for(let j=0;j<rings.length-1;j++){
    const c=[0,4,7,13,17,20,22].includes(i)?'#669f8a':[5,10,16,23].includes(i)?'#99c6ac':copper
    face(c,hem(j,i),hem(j+1,i),hem(j+1,i+1),hem(j,i+1))
   }
   face(sea,hem(0,i),hem(0,i+1),[0,5.59,0])
   rod(hem(0,i),hem(0,i+1),.056,sea,0,.056,5)
  }
  rod([0,10.18,0],[0,11.53,0],.865,patina,.035,.772,14)
  // Sash wraps over the right shoulder and breaks into a hanging pleat.
  for(const s of sides){
   const a=[-1.63,8.17,s*.39],b=[-.97,8.388,s*1.176],c=[.49,9.121,s*1.316],d=[1.54,10.215,s*.875]
   for(const [p,q] of [[a,b],[b,c],[c,d]])rod(p,q,.37,mint,.05,.39,9)
   stroke([[-1.789,7.66,s*.42],[-1.12,7.804,s*1.187],[.324,8.59,s*1.336],[1.58,9.61,s*.91]],.082,sea)
  }
  rod([1.42,10.04,0],[2.04,8.25,.24],.79,patina,.042,.77,12)
  oval(2.011,8.178,.4,.746,copper,.04,.665,.716)
  rod([1.986,8.19,.42],[2.928,8.247,1.913],.491,mint,.055,.442,11)
  rod([-1.29,9.9,.05],[-2.848,11.676,.19],.869,copper,.064,.764,12)
  rod([-2.72,11.28,.204],[-2.921,11.727,.22],.912,patina,.05,.924,12)
  rod([-2.93,11.635,.186],[-4.026,15.332,.43],.562,mint,.055,.416,12)
  oval(-4.072,15.463,.49,.601,copper,.05,.688,.473)
  done()
 }
 // Round face, tossed locks and seven crown rays in a single sweeping fan.
 {
  const {oval,dot,rod,stroke,done}=draw(0,12.19,.032)
  oval(0,.035,-.399,2.008,sea,.046,2.013,1.61)
  for(const s of sides){
   oval(s*1.715,-.65,-.267,.536,patina,.041,1.04,.871)
   dot(s*1.794,-.222,.229,.311,.416,.291,copper)
  }
  oval(0,0,.25,1.864,mint,.051,1.675,1.58)
  for(const s of sides){
   oval(.522*s,-.012,1.79,.157,ink,.012,.197,.09)
   dot(.931*s,.998,1.367,1.02,.341,.327,patina,-s*.37,14)
   dot(1.552*s,.501,.891,.28,.613,.355,patina,s*.439,10)
  }
  stroke([[-.365,-.538,1.708],[-.2,-.64,1.708],[.012,-.671,1.706],[.217,-.625,1.71],[.363,-.503,1.71]],.061,deep)
  for(let i=-3;i<=3;i++){
   const a=i*.474,k=1.62,r=4.238-.34*Math.abs(i)
   rod([k*Math.sin(a),.926+.3*Math.cos(a),-.027],[r*Math.sin(a),.927+(r-.63)*Math.cos(a),-.061],.313,copper,.047,.021,6)
  }
  rod([0,.97,0],[0,1.309,0],2.023,patina,.038,2.143,24)
  rod([0,1.31,0],[0,1.925,0],2.07,copper,.052,1.885,24)
  rod([0,1.919,0],[0,2.014,0],1.923,mint,.039,1.94,24)
  for(let i=0;i<20;i++){
   const a=i*pi/10
   rod([2.045*Math.sin(a),1.394,2.045*Math.cos(a)],[1.925*Math.sin(a),1.781,1.925*Math.cos(a)],.121,deep,0,.12,7)
  }
  done()
 }
 // Folded-back comic. The burst title and pigeon have to read as two panels
 // from the promenade, even before the page edges are visible.
 {
  const {box,dot,rod,stroke,face,done}=draw(2.28,9.129,2.098,-.17,-.24,-.09)
  box(0,0,-.104,2.592,3.32,.322,mint,.061)
  for(const z of [-.293,.076])box(0,.0,z,2.704,3.426,.053,sea,.049)
  box(-1.316,0,-.097,.175,3.46,.46,deep,.045)
  box(.059,0,.104,2.281,3.058,.03,mint,.033)
  box(.061,.723,.133,2.164,1.52,.026,sea,0)
  box(.061,-.76,.132,2.164,1.304,.026,copper,0)
  const sun=(a,r)=>[.103+r*Math.cos(a),.737+.645*r*Math.sin(a),.171]
  for(let i=0;i<12;i++){
   const a=i*pi/6
   face(mint,sun(a,0),sun(a,.714),sun(a+.16,1.055),sun(a+pi/6,.714))
  }
  const letter=(...p)=>stroke(p.map(([x,y])=>[x,y,.212]),.061,deep)
  letter([-.63,.481],[-.66,.993],[-.427,1.003],[-.327,.872],[-.397,.738],[-.631,.723])
  letter([-.067,.468],[-.154,.537],[-.17,.918],[-.071,1.017],[.091,1.009],[.171,.93],[.183,.56],[.102,.46],[-.067,.468])
  letter([.306,.997],[.443,.496],[.608,.829],[.743,.49],[.917,.977])
  // Crowned pigeon racing over a little row of Brooklyn rooftops.
  for(let i=0;i<7;i++)box(-.867+.309*i,-1.309,.161,.295,.13+(i*7%5)*.098,.015,deep,0)
  face(sea,[-.117,-.49,.197],[-.922,-.421,.195],[-.736,-.69,.195],[-.996,-.839,.195],[-.12,-.852,.197])
  dot(.057,-.82,.219,.585,.319,.086,deep,.246,12)
  dot(.434,-.566,.235,.309,.322,.083,sea,0,12)
  dot(.507,-.512,.326,.079,.079,.025,deep)
  dot(-.051,-.724,.311,.353,.154,.044,mint,-.343,10)
  face(sea,[.674,-.564,.271],[.982,-.686,.271],[.681,-.729,.271])
  rod([.629,-.817,-.585],[1.347,-.558,-.19],.384,copper,.049,.315,8)
  for(let i=0;i<3;i++)dot(1.201,-.781+i*.293,.201,.342,.144,.195,mint,.11)
  done()
 }
 const a=.238,x=-4.039,y=15.716
 {
  const {rod,dot,face,done}=draw(x,y,.9,a)
  const band=(y,Y,w,W,c,b=.045)=>rod([0,y,0],[0,Y,0],w,c,b,W,16)
  band(-1.17,-1.003,.711,.711,deep)
  band(-1.006,.815,.655,.655,gold)
  band(.821,.947,.714,.706,ink)
  band(.949,1.247,.67,.367,patina)
  band(1.225,1.537,.259,.259,coral)
  rod([-.202,1.386,0],[-.404,1.387,0],.105,ink,.026,.119)
  for(const s of sides){
   const p=(u,v)=>[u,v,s*.688]
   face(coral,p(-.07,.677),p(.379,.677),p(-.003,.128),p(-.447,.128))
   face(coral,p(-.447,.128),p(.31,.184),p(.167,-.005),p(-.255,-.058))
   face(coral,p(-.114,.088),p(.309,.183),p(-.321,-.8))
  }
  for(let i=0;i<3;i++)dot(.502,-.714+i*.289,.494,.318,.143,.222,mint,-.12)
  dot(-.543,-.259,.417,.268,.442,.224,copper,-.29)
  done()
 }
 sculpture.finish()
 const spray=new T.Group()
 spray.name='Liberty spray'
 spray.position.set(x-.399*Math.cos(a)-1.387*Math.sin(a),y-.399*Math.sin(a)+1.387*Math.cos(a),.9)
 monument.add(spray)
 const paint=model(spray),jet=paint.draw(0,0,0)
 // Short, independently angled sprinkles arc out of the nozzle. Leave air
 // between pieces and give white a cool edge so it reads against the sky.
 for(const [i,color] of [coral,'#fffdfa',blue].entries()){
  for(let j=0;j<9;j++){
   const t=(j+1+.24*i)/9.5,phase=4.7*j+2*i
   const u=-6.45*t,v=(8.6-2.27*i)*t-6.34*t*t+.22*t*Math.sin(phase)
   const z=(.48+.23*i)*t+.22*Math.cos(phase)*t
   const angle=Math.atan2(12.68*t-8.6+2.27*i,6.45)+(.42+.84*t)*Math.sin(phase+.6)
   const size=.13+.106*t,dx=size*Math.cos(angle),dy=size*Math.sin(angle)
   const radius=.073+.029*t
   jet.rod([u-dx,v-dy,z],[u+dx,v+dy,z],radius,color,i===1?.047:.018,radius,6)
  }
 }
 jet.done();paint.finish()
 return monument
}
