// Little shelves for one prize. The centre of each lid is left clear.
// Front is +Z, dimensions are in room units and height is the landing plane.
globalThis.ScribbleFurniture=(()=>{
 const items=[
  ['stoop-table','Stoop sale','Brownstone',.78,'A green nightstand with a brass pull and a shelf of paperbacks.'],
  ['milk-crate','Early delivery','Curb finds',.61,'A dairy crate with open sides and a maple lid.'],
  ['tube-tv','Channel zero','Hi-fi',.76,'A honey-colored television tuned to the test pattern.'],
  ['tram-locker','Last stop','City fixtures',1,'A tiny vented locker with a brass latch and a train token.'],
  ['sunny-stool','Sunny side','Treehouse',.65,'A daisy stool on three mint legs.'],
  ['record-player','Side B','Hi-fi',.84,'A walnut stereo with a row of records under the receiver.'],
  ['cable-spool','Off the reel','Curb finds',.64,'A wooden reel wound with blue cable.'],
  ['mushroom','Cap and stem','Treehouse',.69,'A spotted red cap on a little smiling stem.'],
  ['dice-cube','Lucky roll','Treehouse',.7,'A cherry red die with ivory dots on a dark plinth.'],
  ['barber-stand','Fresh cut','City fixtures',.95,'A striped barber pole with a brass tray.'],
  ['tool-chest','Night shift','City fixtures',.75,'A rolling tool cabinet with three steel pulls.'],
  ['book-stack','Overdue','Brownstone',.66,'Five clothbound books and a ribbon marking the page.']
 ].map(([id,name,series,height,detail])=>({id,name,series,height,detail}))
 const ink='#29252a',oak='#ae6641',wood='#d99454',walnut='#683e32',cream='#fff1ca',gold='#ffc546'
 const jade='#258173',mint='#8ec9ac',red='#df5439',steel='#a2b6b2',blue='#3b6584'
 const tau=2*Math.PI

 // Use one renderer for the original finds and each subsequent collection.
 // Row order sets catalog numbers. Saves and votes always use stable IDs.
 const makers=new Map()
 function addSeries(rows,draw){
  for(const [id,name,series,height,detail] of rows){
   if(items.some(it=>it.id===id))throw Error('Duplicate furniture '+id)
   items.push({id,name,series,height,detail})
   makers.set(id,draw)
  }
 }
 // Placeable furniture only. Each row gives the finish, district color,
 // brighter pigment, pigment fraction and original paint IDs. Geometry and
 // saved pieces keep their IDs. The guide and all 3D views use this table.
 const finishesByPaint=[
  ['Jade','pine','#009d82',.80,jade,'#638462'],
  ['Mint','mint','#68e4b7',.74,mint],
  ['Tomato','red','#ff413a',.80,red,'#af4738','#b84b38'],
  ['Sunshine','yellow','#ffbe13',.82,gold,'#ec9f31'],
  ['Lake','denim','#2279cc',.78,blue],
  ['Guava','pink','#ff6766',.76,'#ed8f7f','#e48d91','#ee8497','#f49a76'],
  ['Bubblegum','pink','#ff4a98',.75,'#df7091'],
  ['Clementine','clay','#ff8415',.78,'#eb913d','#ecaa53','#c75c38'],
  ['Lime','lime','#b8e837',.70,'#c3ed89','#cdd846'],
  ['Leaf','green','#68b33f',.72,'#7a893f','#72a748'],
  ['Grape','denim','#a367d6',.78,'#8771a1'],
  ['Plum','pink','#702754',.83,'#653957','#693856','#763a55'],
  ['Turquoise','blue','#00bbb9',.78,'#53b9b9','#74b9b2'],
  ['Pool','blue','#43c6ed',.76,'#72bed1','#87bec6'],
  ['Peacock','pine','#076a85',.82,'#255560','#205269'],
  ['Cherry','red','#aa1e32',.81,'#9d3931','#962f39','#a03829','#aa3433','#963934','#a02d31'],
  ['Rose','red','#eb3f65',.77,'#bd5251'],
  ['Lemon','yellow','#ffe771',.76,'#ffda6c','#f6c679'],
  ['Fir','pine','#075345',.70,'#174a41','#194644','#21584b','#1d4944','#164f52'],
  ['Deep teal','ink','#103e43',.78,'#163f43'],
  ['Maple','sand','#f1a045',.72,wood],
  ['Oak','brown','#c86a32',.60,oak,'#845031'],
  ['Walnut','umber','#733829',.59,walnut,'#924532'],
  ['Cocoa','ink','#512e23',.67,'#432c29','#47372b'],
  ['Cane','sand','#e6a651',.64,'#edb772','#ebbc73','#e6b274','#e7af7a','#cba879','#d4b789'],
  ['Brass','yellow','#d48313',.78,'#c28a32'],
  ['Steel','blue','#8bbac7',.50,steel],
  ['Iron','ink','#203757',.74,'#243855','#263d50','#38404a','#394355','#232f35','#34383e'],
  ['Slate','denim','#405d7d',.65,'#596874','#4085a4'],
  ['Glaze','glass','#c5f1d9',.64,'#d6e4ce','#d9e9ba'],
  ['Cream','paper','#ffeaba',.54,cream],
  ['Ivory','paper','#fffbec',.55,'#fff8e6','#fff9dc','#fff9e8'],
  ['Stone','stone','#ded0ad',.45,'#cec8ae'],
  ['Clay tile','brown','#958779',.55,'#947e6c'],
  ['Grout','road','#3c3437',.76,'#605450'],
  ['Ink','ink',null,0,ink]
 ]
 function swatches(p){
  return finishesByPaint.map(([name,key,pigment,amount])=>{
   const base=p[key]
   const hex=pigment?base.replace(/[a-f0-9]{2}/gi,(channel,i)=>{
    const a=parseInt(channel,16),b=parseInt(pigment.slice(i,i+2),16)
    return Math.round(a+(b-a)*amount).toString(16).padStart(2,'0')
   }):base
   return {name,key,hex}
  })
 }
 const finishCache=new Map()
 function finishes(T,p){
  const signature=JSON.stringify(p),cached=finishCache.get(p.name)
  if(cached?.signature===signature)return cached.map
  const map=new Map()
  swatches(p).forEach(({hex},i)=>{
   const color=new T.Color(hex)
   for(const paint of finishesByPaint[i].slice(4))map.set(paint,color)
  })
  finishCache.set(p.name,{signature,map})
  return map
 }

 // Inset strokes share the surface triangles. No shell, depth offset or
 // extra draw. Distances stay in local room units when a stand is turned.
 function furniturePen(shader){
  shader.vertexShader='attribute vec3 penPoint; attribute vec2 penSize; varying vec3 vPen; varying vec2 vSize;\n'+
   shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPen=penPoint/4096.; vSize=penSize/4096.;')
  shader.fragmentShader='varying vec3 vPen; varying vec2 vSize;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 q=abs(vPen.xy)-vSize;
   float corner=vPen.z;
   float edge=corner-length(max(q+corner,0.))-min(max(q.x,q.y)+corner,0.);
   float aa=max(.0006,fwidth(edge)*.56);
   if(vSize.y>0.){
    float along=q.x>q.y?vPen.y:vPen.x;
    float phase=along+vSize.x*.68+vSize.y*.46;
    float wave=abs(fract(phase*4.3)-.5);
    float pressure=.005+.006*wave+.002*abs(fract(phase*13.)-.5);
    float gap=smoothstep(.09,.13,abs(fract(phase*2.65)-.5));
    float weight=pressure*mix(.24,1.,gap);
    float line=1.-smoothstep(weight-aa,weight+aa,edge);
    // Let narrow strokes disappear cleanly in distant and tray views.
    line*=min(1.,weight/aa);
    diffuseColor.rgb*=1.-line*.61;
    // A short second brush stroke tucked against the lip of broad panels.
    if(min(vSize.x,vSize.y)>.105 && q.y>q.x && vPen.y>0.){
     float mark=abs(edge-.021-wave*.004);
     float fleck=1.-smoothstep(.003-aa,.003+aa,mark);
     float end=abs(phase-vSize.x*.3-vSize.y*.46);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.97,.92,.8),.40*fleck*min(1.,.004/aa)*(1.-smoothstep(.044,.056,end)));
    }
   }`)
 }
 function panelWriter(g,plate,buffer){
  const pos=g.attributes.position,uv=g.attributes.uv,p=g.parameters
  const push=(u,v,w,h,r=0)=>buffer.push(u*4096,v*4096,r*4096,w*4096,h*4096)
  const skip=()=>buffer.push(0,0,0,0,0)
  if(plate && !plate.ovalRadius){
   const {x,y,z,a,b,r,front,length}=plate
   if(Math.min(a,b)<.042)return skip
   const end=g.groups[0].count
   return i=>{
    const u=pos.getX(i)-x,v=front?pos.getY(i)-y:z-pos.getZ(i)
    if(i<end)push(u,v,a,b,r)
    else if(length>.04)push((u+v)*.5,front?pos.getZ(i)-z:pos.getY(i)-y,1,length/2)
    else skip()
   }
  }
  if(g.type==='BoxGeometry'){
   const {width:w,height:h,depth:d}=p
   return i=>{
    const a=(i<8?d:w)/2,b=(i>=8&&i<16?d:h)/2
    if(Math.min(a,b)<.021||Math.max(a,b)<.086)skip()
    else push((uv.getX(i)*2-1)*a,(uv.getY(i)*2-1)*b,a,b)
   }
  }
  if(g.type==='CylinderGeometry'&&(plate?.ovalRadius||Math.max(p.radiusTop,p.radiusBottom))>.105){
   const end=g.groups[0].count,top=end+(p.radiusTop?3*p.radialSegments:0)
   return (i,j)=>{
    const u=uv.getX(i)-.5,v=uv.getY(i)-.5
    if(j<end){
     if(p.height>.035)push(u,v*p.height,1,p.height/2)
     else skip()
    }else{
     const r=plate?.ovalRadius||(j<top?p.radiusTop:p.radiusBottom)
     if(r>.105)push(u*2*r,v*2*r,r,r,r)
     else skip()
    }
   }
  }
  return skip
 }
 function make(T,item){
  const {id}=item
  const points=[],colors=[],pen=[]
  const palette=globalThis.ScribbleFurniture.palette?.()
  const paints=palette&&finishes(T,palette)
  function add(g,color,plateInfo){
   const pos=g.attributes.position,tint=paints?.get(color)||new T.Color(color)
   const stroke=panelWriter(g,plateInfo,pen)
   const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
   const read=(v,i)=>v.fromBufferAttribute(pos,g.index?g.index.getX(i):i)
   // Keep each facet a solid shade even around round profiles. The editor
   // and the room have different lighting, but a prize stand should match.
   for(let i=0;i<(g.index||pos).count;i+=3){
    read(a,i);read(b,i+1);read(c,i+2)
    points.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z)
    const n=b.sub(a).cross(c.sub(a)).normalize()
    for(let k=i;k<i+3;k++)stroke(g.index?g.index.getX(k):k,k)
    const light=-.76*n.x+.64*n.y+.32*n.z
    const s=light<-.08?.795:light<.14?.90:1
    for(let j=0;j<3;j++)colors.push(tint.r*s,tint.g*s,tint.b*s)
   }
  }
  const box=(x,y,z,w,t,d,color,tilt=0)=>add(new T.BoxGeometry(w,t,d).rotateZ(tilt).translate(x,y,z),color)
  const round=(y,r,t,color,top=r,x=0,z=0,n=20)=>add(new T.CylinderGeometry(top,r,t,n).translate(x,y,z),color)
  const disk=(x,y,z,r,d,color,n=16)=>add(new T.CylinderGeometry(r,r,d,n).rotateX(Math.PI/2).translate(x,y,z),color)
  function rod(start,end,r,color,top=r){
   const a=new T.Vector3(...start),b=new T.Vector3(...end),mid=a.clone().lerp(b,.5)
   const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize())
   add(new T.CylinderGeometry(top,r,a.distanceTo(b),8).applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q)).translate(...mid.toArray()),color)
  }
  // Rounded rectangles are either horizontal lids or vertical faceplates.
  function plate(x,y,z,w,t,d,r,color,front=false){
   const a=w/2,b=(front?t:d)/2,length=front?d:t
   const s=new T.Shape()
   s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r)
   s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b)
   s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r)
   s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
   const shape=new T.ExtrudeGeometry(s,{depth:length,curveSegments:3,bevelEnabled:false}).translate(0,0,-length/2)
   if(!front)shape.rotateX(-Math.PI/2)
   add(shape.translate(x,y,z),color,{x,y,z,a,b,r,front,length})
  }
  const face=(...args)=>plate(...args,true)
  function legs(w,d,top){
   for(const x of [-1,1])for(const z of [-1,1]){
    const fx=x*w,fz=z*d
    round(.012,.03,.024,ink,.03,fx,fz,8)
    rod([fx,.022,fz],[fx*.83,top,fz*.8],.03,walnut,.046)
   }
  }
  switch(id){
   case 'stoop-table':{
    legs(.35,.248,.235)
    plate(0,.217,0,.82,.054,.56,.045,oak)
    box(0,.427,-.253,.8,.39,.05,'#47372b')
    for(const x of [-.373,.373])box(x,.467,0,.066,.46,.554,jade)
    box(0,.581,0,.714,.221,.555,'#1d4944')
    face(0,.58,.293,.658,.179,.049,.021,mint)
    box(0,.65,.319,.613,.009,.004,'#d9e9ba')
    disk(0,.58,.33,.054,.03,walnut)
    disk(0,.58,.358,.038,.04,gold)
    plate(0,.7,0,.874,.045,.614,.055,walnut)
    plate(0,.747,0,.902,.066,.65,.061,wood)
    for(const [x,y,w,col] of [[-.046,.282,.508,red],[-.081,.36,.422,blue]]){
     box(x,y,.047,w,.076,.382,col)
     box(x+w*.3,y,.241,.087,.048,.009,cream)
     box(x-w*.4,y,.242,.015,.06,.008,gold)
    }
    break
   }
   case 'milk-crate':{
    const rust='#a03829'
    for(const x of [-.376,.376])for(const z of [-.298,.298])box(x,.268,z,.066,.53,.066,rust)
    for(const [y,t,c] of [[.036,.072,red],[.334,.045,rust],[.49,.09,red]])
     box(0,y,0,.85,t,.695,c)
    box(0,.54,0,.858,.024,.702,rust)
    for(const sign of [-1,1]){
     for(const x of [-.342,-.171,0,.171,.342])box(x,.197,sign*.316,.033,.264,.036,red)
     for(const z of [-.21,0,.21])box(sign*.39,.197,z,.037,.264,.032,red)
     box(0,.197,sign*.318,.8,.036,.038,red)
     box(sign*.391,.197,0,.041,.036,.63,red)
     for(const x of [-.276,.276])box(x,.402,sign*.303,.266,.117,.064,red)
     for(const z of [-.229,.229])box(sign*.378,.402,z,.063,.118,.18,red)
    }
    disk(0,.209,.347,.119,.03,rust)
    disk(0,.209,.366,.103,.016,cream)
    disk(0,.189,.378,.046,.012,blue)
    add(new T.ConeGeometry(.046,.081,7).scale(1,1,.18).translate(0,.234,.377),blue)
    plate(0,.58,0,.868,.06,.72,.045,'#e6b274')
    break
   }
   case 'tube-tv':{
    legs(.382,.24,.174)
    face(0,.455,0,.97,.61,.565,.089,walnut)
    face(0,.457,.246,.948,.59,.13,.084,wood)
    face(-.094,.458,.313,.672,.481,.052,.092,ink)
    face(-.094,.458,.344,.606,.413,.038,.082,'#596874')
    const bars=[cream,gold,mint,jade,'#df7091',red,blue]
    bars.forEach((col,i)=>box(-.094+.077*(i-3),.482,.364,.077,.233,.01,col))
    for(let i=0;i<3;i++)box(-.094+.18*(i-1),.34,.364,.18,.05,.011,[ink,cream,blue][i])
    for(const y of [.606,.46]){
     disk(.335,y,.325,.068,.044,ink)
     disk(.335,y,.355,.046,.029,cream)
     box(.335,y,.372,.011,.079,.011,walnut,y> .5?-.59:.89)
    }
    for(let i=0;i<4;i++)box(.335,.268+i*.029,.313,.144,.012,.012,walnut)
    for(const x of [-.487,.487])for(let i=0;i<6;i++)box(x,.535,-.15+i*.055,.008,.175,.023,ink)
    break
   }
   case 'tram-locker':{
    for(const x of [-.266,.266])for(const z of [-.221,.221])box(x,.052,z,.084,.104,.079,ink)
    box(0,.516,0,.641,.88,.553,'#164f52')
    box(0,.516,.266,.597,.827,.06,ink)
    face(0,.516,.3,.571,.806,.042,.018,jade)
    for(const y of [.194,.248,.764,.818]){
     box(0,y,.325,.319,.027,.016,'#163f43')
     box(0,y+.012,.335,.327,.013,.019,mint)
    }
    for(const y of [.26,.752])box(.283,y,.321,.031,.13,.034,steel)
    box(-.213,.48,.33,.07,.179,.022,ink)
    box(-.213,.498,.354,.029,.105,.036,gold)
    disk(.04,.501,.326,.128,.016,'#232f35')
    disk(.04,.501,.34,.108,.015,gold)
    box(.04,.548,.352,.089,.021,.014,ink)
    box(.045,.499,.352,.025,.121,.014,ink,-.39)
    plate(0,.969,0,.683,.062,.61,.03,mint)
    break
   }
   case 'sunny-stool':{
    for(let i=0;i<3;i++){
     const a=i*tau/3,x=Math.sin(a),z=-Math.cos(a)
     round(.023,.052,.046,jade,.052,.323*x,.323*z,10)
     rod([.323*x,.042,.323*z],[.168*x,.548,.168*z],.043,mint,.06)
     rod([0,.266,0],[.255*x,.266,.255*z],.021,jade)
    }
    round(.523,.21,.077,jade,.291)
    for(let i=0;i<9;i++){
     const a=i*tau/9
     round(.586,.112,.097,cream,.112,.298*Math.sin(a),.298*Math.cos(a),12)
    }
    round(.607,.283,.086,gold,.297)
    break
   }
   case 'record-player':{
    legs(.397,.249,.173)
    box(0,.481,0,.931,.643,.55,walnut)
    box(0,.461,.282,.865,.559,.025,ink)
    box(0,.675,.304,.856,.124,.033,cream)
    box(-.104,.676,.325,.59,.077,.013,'#34383e')
    for(let i=0;i<16;i++)box(-.36+.034*i,.684,.337,.008,i%3?.019:.042,.009,mint)
    box(-.213,.674,.341,.014,.067,.009,red)
    for(const x of [.268,.36])disk(x,.674,.332,.035,.044,walnut)
    box(0,.582,.302,.86,.038,.046,oak)
    disk(-.212,.371,.303,.17,.035,'#845031',24)
    disk(-.212,.371,.323,.138,.022,gold,24)
    disk(-.212,.371,.348,.064,.031,ink)
    for(let i=0;i<8;i++){
     const tall=.304+(i*7%3)*.021,x=.047+.047*i
     box(x,.192+tall/2,.312,.041,tall,.044,[mint,red,cream,blue,gold][i%5])
     box(x,.22+i%2*.03,.336,.035,.014,.008,ink)
    }
    plate(0,.814,0,.97,.052,.612,.047,oak)
    break
   }
   case 'cable-spool':{
    round(.042,.406,.084,oak,.406,0,0,32)
    round(.086,.404,.014,wood,.404,0,0,32)
    round(.318,.257,.466,ink)
    for(let i=0;i<7;i++){
     const y=.125+.065*i
     round(y-.015,.277,.032,'#205269',.302)
     round(y+.012,.302,.026,i===5?'#74b9b2':'#4085a4',.284)
    }
    rod([.11,.11,.276],[.235,.21,.21],.02,ink)
    rod([.235,.21,.21],[.205,.32,.236],.02,ink)
    rod([.205,.32,.236],[.183,.39,.261],.026,gold)
    round(.578,.406,.065,walnut,.406,0,0,32)
    round(.619,.407,.042,wood,.407,0,0,32)
    for(let i=0;i<8;i++){
     const a=(i+.5)*tau/8
     rod([.393*Math.sin(a),.581,.393*Math.cos(a)],[.41*Math.sin(a),.581,.41*Math.cos(a)],.018,gold)
    }
    break
   }
   case 'mushroom':{
    round(.068,.235,.136,cream,.218)
    round(.242,.218,.212,cream,.148)
    round(.407,.148,.118,cream,.2)
    for(const x of [-.064,.064]){
     rod([x*.92,.224,.163],[x*1.05,.232,.181],.022,ink)
     rod([x*1.58,.185,.155],[x*1.79,.192,.172],.018,'#f49a76')
    }
    rod([-.036,.184,.194],[0,.166,.203],.008,ink)
    rod([0,.166,.203],[.036,.184,.194],.008,ink)
    round(.46,.17,.07,'#e7af7a',.37,0,0,24)
    round(.509,.379,.055,'#aa3433',.406,0,0,24)
    round(.566,.406,.059,red,.386,0,0,24)
    round(.6425,.386,.095,red,.289,0,0,24)
    for(let i=0;i<12;i++){
     const angle=i*tau/12,high=i%2===0
     const p=high?.336:.394,y=high?.645:.565
     add(new T.CylinderGeometry(high?.049:.029,high?.049:.029,.024,12)
      .rotateX(high?.792:1.243).translate(0,y,p).rotateY(angle),cream)
    }
    break
   }
   case 'dice-cube':{
    plate(0,.047,0,.754,.094,.754,.085,ink)
    plate(0,.097,0,.663,.02,.663,.056,wood)
    const w=.59
    const die=new T.BoxGeometry(w,w,w,8,8,8),pos=die.attributes.position
    // Bend just the corners so that the five dots wrap an actual die.
    for(let i=0;i<pos.count;i++){
     const p=new T.Vector3().fromBufferAttribute(pos,i),inside=p.clone().clampScalar(-.22125,.22125)
     p.sub(inside).setLength(.07375).add(inside)
     pos.setXYZ(i,p.x,p.y,p.z)
    }
    add(die.translate(0,.405,0),red)
    const five=[[-1,-1],[-1,1],[0,0],[1,-1],[1,1]]
    const pairs=[five,[[1,1],[0,0],[-1,-1]],[[-1,-1],[1,1]],five.filter(p=>p[0])]
    pairs.forEach((arr,i)=>{
     for(const [x,y] of arr)add(new T.CylinderGeometry(.047,.047,.01,14).rotateX(Math.PI/2)
      .translate(x*.155,.405+y*.155,.295).rotateY(i*tau/4),cream)
    })
    break
   }
   case 'barber-stand':{
    round(.043,.3,.086,ink,.3)
    round(.092,.284,.017,gold)
    round(.142,.266,.084,ink,.162)
    round(.201,.176,.052,wood,.176)
    round(.235,.203,.052,gold)
    // A real helical enamel print, wrapped continuously around the shaft.
    const vertices=[],tints=[]
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){
     const paint=[red,cream,blue,cream][j%4],col=paints?.get(paint)||new T.Color(paint)
     function point(a,f){
      const q=(j+a)*tau/8+f*tau*.335
      return [.152*Math.sin(q),.256+f*.486,.152*Math.cos(q)]
     }
     const a=point(0,i/8),b=point(1,i/8),c=point(0,(i+1)/8),d=point(1,(i+1)/8)
     vertices.push(...a,...b,...c,...c,...b,...d)
     const mid=(j+.5)*tau/8+(i+.5)/8*tau*.335
     const light=.32*Math.cos(mid)-.76*Math.sin(mid)
     const s=light<-.08?.795:light<.14?.90:1
     for(let k=0;k<6;k++)tints.push(col.r*s,col.g*s,col.b*s)
    }
    points.push(...vertices);colors.push(...tints)
    // Keep the painted spiral seamless between the inked brass collars.
    for(let i=0;i<vertices.length;i+=3)pen.push(0,0,0,0,0)
    round(.758,.204,.06,gold)
    round(.796,.184,.024,wood)
    round(.848,.17,.081,ink,.312)
    round(.896,.353,.046,wood)
    round(.933,.36,.034,gold)
    break
   }
   case 'tool-chest':{
    for(const x of [-.324,.324])for(const z of [-.232,.232]){
     box(x,.132,z,.068,.071,.055,steel)
     disk(x,.083,z,.083,.088,ink)
     disk(x,.083,z+.048,.041,.018,steel)
     disk(x,.083,z-.048,.041,.018,steel)
    }
    plate(0,.423,0,.851,.53,.556,.048,'#963934')
    box(0,.426,.275,.747,.46,.036,ink)
    for(let i=0;i<3;i++){
     const y=.278+.15*i
     face(0,y,.306,.726,.136,.035,.012,red)
     box(0,y+.017,.333,.488,.035,.035,walnut)
     box(0,y+.031,.346,.498,.028,.027,steel)
     box(0,y+.042,.361,.456,.006,.006,cream)
    }
    for(const sign of [-1,1]){
     for(const z of [-.108,.108])box(sign*.454,.592,z,.082,.031,.028,ink)
     box(sign*.48,.592,0,.033,.034,.23,steel)
    }
    plate(0,.71,0,.903,.08,.614,.048,ink)
    box(0,.697,.309,.72,.026,.006,gold)
    for(let i=-4;i<=4;i++)box(i*.073,.697,.315,.029,.032,.006,ink,-.48)
    break
   }
   case 'book-stack':{
    const books=[
     [.834,.536,.12,.08,blue],[.795,.533,.16,-.104,red],[.826,.501,.104,.123,jade],
     [.706,.523,.129,-.037,wood],[.765,.492,.147,.035,'#653957']
    ]
    let y=0
    books.forEach(([w,d,t,angle,col],i)=>{
     function slab(x,dy,z,width,thick,depth,color){
      add(new T.BoxGeometry(width,thick,depth).translate(x,y+dy,z).rotateY(angle),color)
     }
     for(const dy of [.012,t-.012])slab(0,dy,0,w,.024,d,col)
     slab(0,t/2,-.005,w-.036,t-.048,d-.036,cream)
     slab(0,t/2,d/2-.025,w-.004,t-.046,.054,col)
     for(const s of [-1,1])for(const offset of [.056,.077])slab(s*(w/2-offset),t/2,d/2+.004,.009,t-.018,.007,gold)
     slab(0,t/2,d/2+.005,[.219,.144,.301,.185,.285][i],t*.34,.007,i%2?ink:cream)
     for(const side of [-1,1])slab(side*(w/2-.018),t*.44,-.036,.005,.007,d*.62,'#cba879')
     if(i===3){
      slab(0,t-.003,-.182,.851,.012,.046,'#a02d31')
      slab(.424,t-.066,-.182,.013,.138,.046,red)
     }
     y+=t
    })
    break
   }
   default:{
    const draw=makers.get(id)
    if(!draw)throw Error('Unknown furniture '+id)
    draw(item,{T,add,box,round,disk,rod,plate,face,legs,tau,ink,oak,wood,walnut,cream,gold,jade,mint,red,steel,blue})
   }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geometry.setAttribute('color',new T.Uint8BufferAttribute(colors.map(c=>Math.round(c*255)),3,true))
  const packed=new T.InterleavedBuffer(new Int16Array(pen),5)
  geometry.setAttribute('penPoint',new T.InterleavedBufferAttribute(packed,3,0))
  geometry.setAttribute('penSize',new T.InterleavedBufferAttribute(packed,2,3))
  geometry.computeBoundingBox()
  const centre=geometry.boundingBox.getCenter(new T.Vector3())
  geometry.translate(-centre.x,0,-centre.z)
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true}))
  mesh.material.customProgramCacheKey=()=>"furniturePen"
  mesh.material.onBeforeCompile=furniturePen
  mesh.material.extensions={derivatives:true}
  mesh.name=item.name
  return mesh
 }
 return {items,make,addSeries,swatches}
})()
