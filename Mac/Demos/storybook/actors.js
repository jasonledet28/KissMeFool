// Opening study. Only this isolated document owns the actors, materials and poses.
const T=THREE,$=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const {sin,cos,PI,abs,min,max,hypot,exp}=Math,TAU=PI*2
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>(t=clamp(t),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t
const ink=0x302521,paper=0xfff8e9, gold=0xffcf44
const world=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.08,130)
world.background=new T.Color(0xf7efdc)
const renderer=new T.WebGLRenderer({canvas:$('play'),alpha:false,antialias:false,powerPreference:'high-performance'})
const target=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter})
target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
const panel=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
const paint=new T.ShaderMaterial({
 uniforms:{art:{value:target.texture},depth:{value:target.depthTexture},stepXY:{value:new T.Vector2()},resolution:{value:new T.Vector2()}},
 vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 uniform sampler2D art,depth; uniform vec2 stepXY,resolution;
 varying vec2 st;
 float zAt(vec2 u){return 10.4/(130.-texture2D(depth,u).x*129.92);}
 float line(vec2 p,vec4 a,float z){
    vec4 b=texture2D(art,p);
    bool sa=a.a<.895 && a.a>.02,sb=b.a<.895 && b.a>.02;
    if(!sa && !sb)return 0.;
    float next=zAt(p);
    if(!sa)return step(next,z+.008);
    if(!sb)return step(z,next+.008);
    float dif=abs(next-z);
    float crease=smoothstep(.047,.086,dif);
    float seam=step(.0031,abs(b.a-a.a));
    // A lighter pen at the eyelets keeps the white laces legible.
    float from=floor(a.a*255.+.5)-24.,to=floor(b.a*255.+.5)-24.;
    if(from>=0.&&to>=0.&&to<86.&&floor(from/43.)==floor(to/43.)
      &&mod(to,43.)>=9.&&mod(to,43.)<=39.)return max(crease,seam)*.33;
    return max(crease,seam*.97);
 }
 void main(){
    vec4 a=texture2D(art,st);
    vec2 d=stepXY,dx=vec2(d.x,0.),dy=vec2(0.,d.y);
    float z=zAt(st);
    float pen=max(max(line(st+dx,a,z),line(st-dx,a,z)),max(line(st+dy,a,z),line(st-dy,a,z)));
    vec2 diag=vec2(d.x,-d.y)*.72;
    pen=max(pen,.79*max(max(line(st+diag,a,z),line(st-diag,a,z)),max(line(st+d*.72,a,z),line(st-d*.72,a,z))));
    vec3 col=mix(a.rgb,vec3(.165,.126,.097),pen);
    float grit=fract(52.982*fract(dot(floor(st*resolution),vec2(.06711,.00583))))-.5;
    gl_FragColor=vec4(col+grit*.016,1.);
 }`
})
panel.add(new T.Mesh(new T.PlaneGeometry(2,2),paint))
const shadeVertex=`
 attribute vec4 pigment;varying vec4 tint;varying vec3 vP;
 void main(){tint=pigment;vec4 wp=modelViewMatrix*vec4(position,1.);vP=wp.xyz;gl_Position=projectionMatrix*wp;}`
const shadeFragment=`
 varying vec4 tint; varying vec3 vP;
 void main(){
   vec3 n=normalize(cross(dFdx(vP),dFdy(vP)));
   float diff=dot(n,vec3(-.43,.72,.53));
   float f=diff<-.18?.80:(diff<.19?.9:(diff<.52?.953:1.));
   vec3 c=tint.rgb;
   if(c.r>.26)c*=vec3(.12+f*.88,f,f);
   gl_FragColor=vec4(c,tint.a);
 }`
const toon=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:shadeVertex,fragmentShader:shadeFragment,extensions:{derivatives:true}})
function pigment(color,code){return [color>>16,(color>>8)&255,color&255,24+code]}
function paintMesh(m,id){
 const color=m.material.color.getHex(),a=pigment(color,id),g=m.geometry,attr=new Uint8Array(4*g.attributes.position.count)
 for(let i=0;i<attr.length;i+=4)attr.set(a,i)
 g.setAttribute('pigment',new T.Uint8BufferAttribute(attr,4,true));m.material=toon
}
function size(){
 const w=innerWidth,h=innerHeight,ratio=clamp(Math.sqrt(2300000/(w*h)),.65,1.75)
 camera.aspect=w/h;camera.fov=39+Math.max(0,1.45-w/h)*16;camera.updateProjectionMatrix()
 const W=Math.round(w*ratio),H=Math.round(h*ratio)
 renderer.setSize(W,H,false);target.setSize(W,H)
 const r=Math.max(1,Math.round(H/770))
 paint.uniforms.stepXY.value.set(r/W,r/H)
 paint.uniforms.resolution.value.set(W,H)
}
size();window.addEventListener('resize',size)
function draw(){renderer.setRenderTarget(target);renderer.render(world,camera);renderer.setRenderTarget(null);renderer.render(panel,lens)}
const material=new Map()
function mat(c){
 if(!material.has(c))material.set(c,new T.MeshBasicMaterial({color:c,side:T.DoubleSide}))
 return material.get(c)
}
function add(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
const group=(p,x,y,z)=>add(p,new T.Group(),x,y,z)
function box(p,col,x,y,z,w,h,d){return add(p,new T.Mesh(new T.BoxGeometry(w,h,d),mat(col)),x,y,z)}
function egg(p,col,x,y,z,w,h=w,d=w,n=14){let o=add(p,new T.Mesh(new T.SphereGeometry(1,n,10),mat(col)),x,y,z);o.scale.set(w,h,d);return o}
function between(o,a,b){o.position.lerpVectors(a,b,.5);o.scale.y=a.distanceTo(b);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o}
function rod(p,col,r,a,b,r2=r,n=9){return between(add(p,new T.Mesh(new T.CylinderGeometry(r2,r,1,n),mat(col))),a,b)}
function path(p,col,r,points,n=18){return add(p,new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),n,r,6,false),mat(col)))}
function shadow(w,d){
 const g=group(world);g.position.y=.015
 const a=new T.Shape()
 for(let j=-11;j<=11;j++){
  let x=j/11.7,h=Math.sqrt(1-x*x),b=.046
  a.moveTo(x-b-.16*h,-h);a.lineTo(x+b-.16*h,-h);a.lineTo(x+b+.16*h,h);a.lineTo(x-b+.16*h,h);a.closePath()
 }
 const m=new T.MeshBasicMaterial({color:0x473524,transparent:true,opacity:.31,depthWrite:false,side:T.DoubleSide})
 const o=add(g,new T.Mesh(new T.ShapeGeometry(a),m));o.rotation.x=-PI/2;g.scale.set(w,1,d);g.userData.shade=m;return g
}
const cast=StudyModels(T)
function resident(make,height,scale,x,z){
 const root=group(world,x,0,z),body=add(root,make())
 body.scale.setScalar(scale/height)
 let i=0
 body.traverse(m=>{if(m.isMesh){let flag=m.userData.pen||0
 paintMesh(m,95+flag);i++}})
 return {root,body,shade:shadow(scale*.27,scale*.17)}
}
const mt=resident(cast.mountain,231.5,1.91,6.8,-1.88)
const gran=resident(cast.bloom,289,1.89,12.6,-1.99)
const bird=resident(cast.pigeon,217,1.02,0,0)
const ridge=mt.body.getObjectByName('Ridge'),clouds=mt.body.children.filter(m=>m.name==='Cloud'),head=gran.body.getObjectByName('Head')
const plumage=bird.body.children.filter(o=>o.name==='Folded wing')
const neck=group(bird.body,0,136,15)
for(const o of [...bird.body.children]){
 if(o.userData.eye||o.name==='Orange bill'||o.name==='Crown'||(o.isMesh&&o.geometry.boundingBox==null&&o.geometry.attributes.position.count===280)){
  if(!o.userData.eye&&!o.name){o.geometry.computeBoundingBox();if(o.geometry.boundingBox.min.y<135)continue}
  bird.body.remove(o);neck.add(o);o.position.sub(neck.position)
 }
}
const eyes=neck.children.filter(o=>o.userData.eye),crest=neck.getObjectByName('Crown')
const blade=group(bird.body,39,76,20)
rod(blade,0x8c5239,6,V(0,0,0),V(0,0,29))
box(blade,0xd5ddcf,0,1,51,4,14,44)
egg(blade,0xd5ddcf,0,1,73,2,7,6)
box(blade,0xfffaf0,2.2,5,50,.7,2,41)
blade.traverse(m=>{if(m.isMesh)paintMesh(m,90)})
const shoes=group(world),unit=.00315
function makeFoot(side){
 const {model}=HighTops,attr=new T.BufferAttribute(new Float32Array(model.p.length*3/5),3).setUsage(T.DynamicDrawUsage)
 const pig=new Uint8Array(attr.count*4),idx=[]
 for(let i=0;i<model.tri.length;i+=4){
  const {color,seam}=model.pieces[model.tri[i+3]],rgba=pigment(color,(side>0?0:43)+seam)
  for(let j=0;j<3;j++){const k=model.tri[i+j];idx.push(k);pig.set(rgba,k*4)}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',attr);geo.setIndex(idx)
 geo.setAttribute('pigment',new T.Uint8BufferAttribute(pig,4,true))
 const m=add(shoes,new T.Mesh(geo,toon));m.frustumCulled=false;m.scale.setScalar(unit)
 const q=HighTops.pose(0,0,side);q.x=q.z=q.turn=q.pitch=q.squash=q.loop=q.tug=0
 HighTops.transform(q,attr.array)
 const eyelet=V(model.tie[0],model.tie[1],side*model.tie[2])
 let nearest=1e5,anchor
 for(let i=0;i<attr.count;i++){
  const pt=V().fromBufferAttribute(attr,i),dist=pt.distanceTo(eyelet)
  if(dist<nearest){anchor=i;nearest=dist}
 }
 const strap=rod(world,paper,.014,V(),V(0,1,0));paintMesh(strap,163)
 const sh=shadow(.405,.16)
 return {side,m,attr,anchor,strap,sh}
}
const pair=[makeFoot(1),makeFoot(-1)]
// Overlap the neck opening during the beak pivot. All angles stay attached to the same body.
paintMesh(egg(bird.body,paper,0,139,15,28.7,17,29),95)
const cowl=group(bird.body,0,30,0)
for(const o of [...bird.body.children]){
 if(o===cowl||o.name==='Foot'||(o.isMesh&&o.geometry.type==='CylinderGeometry'))continue
 cowl.add(o);o.position.y-=30
}
const eyeY=eyes.map(o=>o.scale.y)
