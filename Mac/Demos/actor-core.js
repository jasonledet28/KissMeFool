// The game and study each construct their own scene. Keep model objects,
 // clocks and drawing state isolated inside the caller's closure.
const openingGame=typeof createOpeningModels==='function'
const T=THREE,$=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const {sin,cos,PI,abs,min,max,hypot,exp}=Math,TAU=PI*2
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>(t=clamp(t),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t
const ink=0x302521,paper=0xfff8e9, gold=0xffcf44
// Draw the real geometry with
// flat pigments and put its ink back into the game's own depth buffer.
const world=new T.Scene()
const target=new T.WebGLRenderTarget(1,1,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
target.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
const panel=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
const paint=new T.ShaderMaterial({
 extensions:{fragDepth:true},
 uniforms:{hemDepth:{value:0},hemBox:{value:new T.Vector4()},shoeNib:{value:new T.Vector4(0,0,0,0)},shoeWeight:{value:1},castHeight:{value:0},castWidths:{value:new T.Vector3(.75,2,3.5)},art:{value:target.texture},depth:{value:target.depthTexture},stepXY:{value:new T.Vector2()},range:{value:new T.Vector2()}},
 vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 uniform sampler2D art,depth; uniform vec2 stepXY,range;
 varying vec2 st;
 float dist(float z){return range.x*range.y/(range.y-z*(range.y-range.x));}
 // Both shoes reserve the same 43 material IDs. Restrict the fine
 // pen to the tongue and threads. The enamel eyelets have painted rims.
 float shoePart(float id){
    float tag=floor(id*255.+.5)-24.;
    return tag>=0. && tag<86. ? mod(tag,43.) : -1.;
 }
 // The studio's stroke is in mesh units. Convert it to pixels at the
 // actual render resolution. The enamel and printed graphics already
 // carry their own rims. Only the forward surface owns a depth seam.
 uniform vec4 shoeNib; // texel x,y, world units per shoe unit, focal length in pixels
 uniform float shoeWeight,castHeight;
 uniform vec3 castWidths; uniform vec4 hemBox; uniform float hemDepth;
 float shoeEdge(vec2 p,float id,float part,float z){
    float other=texture2D(art,p).a;
    float same=1.-step(.0031,abs(other-id));
    if(part>=9.)return 1.-same;
    if(shoePart(other)<0. || (other<.261)!=(id<.261))return 1.;
    if(part>0.)return 1.-same;
    return step(20.*shoeNib.z,dist(texture2D(depth,p).x)-z);
 }
 vec3 shoeInk(vec4 a,float part,float z){
    if(part==39.)return a.rgb;
    bool thread=part>=9.;
    float unit=shoeNib.z*shoeNib.w/z;
    float radius=unit*shoeWeight*(thread?1.26:(part==2.?1.02:2.255));
    vec2 d=shoeNib.xy*max(1.,floor(radius+.5));
    vec2 dx=vec2(d.x,0.),dy=vec2(0.,d.y);
    float x=max(shoeEdge(st-dx,a.a,part,z),shoeEdge(st+dx,a.a,part,z));
    float y=max(shoeEdge(st-dy,a.a,part,z),shoeEdge(st+dy,a.a,part,z));
    vec3 color=thread?vec3(65.,49.,36.)/255.:vec3(42.,32.,26.)/255.;
    // A thin stroke can cover less than a pixel at the gameplay camera.
    float opacity=clamp(radius*(thread?1.2:1.),(thread?.23:.74)*min(1.,shoeWeight),1.);
    return mix(a.rgb,color,max(x,y)*opacity);
 }
 // Draw the outer edge inside the model, leaving the silhouette and
 // background intact. A seam belongs to the nearer of its two surfaces.
 bool streetPart(float tag){return tag>=165. && tag<=189.;}
 float castEdge(vec2 p,float id,float z,float detail){
    float other=texture2D(art,p).a;
    if(other<.02)return 1.;
    if(shoePart(other)>=0.)return 0.;
    // The folds, repair and sneaker markings share the pigment ID of
    // their surface. Only an actual silhouette gets the broad pen.
    float code=floor(id*255.+.5)-24.;
    // The fitted cast has real curved faces. Depth gradients within a
    // panel are not shadows. Prints and features carry the panel's ID,
    // so only the one visible contour gets ink, even at grazing angles.
    if(code>=221.){
     float next=floor(other*255.+.5)-24.;
     if(next==code || next==184.)return 0.;
     if(next>=221.)return step(next,code);
     return step(z,dist(texture2D(depth,p).x));
    }
    // The eyes, nose and garment printing share the surface's ink ID.
    // Keep one contour where the mouse's ears, face and hood meet.
    // Flock plumage uses the same seam rule with the finer bird pen.
    if((code>=134. && code<=139.)||(code>=201. && code<=220.)){
     float next=floor(other*255.+.5)-24.;
     if(next==code)return 0.;
     if((code==215. || code==216.) && next==179.)return 0.;
     if((next>=134. && next<=139.)||(next>=201. && next<=220.))return step(next,code);
     return step(z,dist(texture2D(depth,p).x));
    }
    // Pigeon's wing and bill own the seam where they meet the body.
    // Inking both sides leaves a second, broken contour on the breast.
    if(code>=191. && code<=200.){
     float next=floor(other*255.+.5)-24.;
     if((code==199. || code==191. || code==193. || code==198.) && next==200.)return 1.;
     if(code==200. && (next==199. || next==191. || next==193. || next==198.))return 0.;
     if(code==next && (code==193. || code==198.))return 0.;
    }
    if(((code>=150. && code<=162.)||streetPart(code)) && abs(other-id)<.0031)return 0.;
    // Kid details are painted directly on their parent surface.
    // At a joint the front part alone owns the contour.
    if(streetPart(code)){
     float next=floor(other*255.+.5)-24.;
     if(streetPart(next)){
      // At the grocery bag and sneaker overlap, the nearer surface owns
      // the ink. Keeping it inside the bag prevents a step at the shoe.
      if((code==169. && (next==187. || next==188.)) ||
         (next==169. && (code==187. || code==188.)))
       return step(z,dist(texture2D(depth,p).x));
      // Keep the cup line continuous across both sleeves.
      if(code==176. && next==183.)return 1.;
      if(code==183. && next==176.)return 0.;
      return step(next,code);
     }
     return step(z,dist(texture2D(depth,p).x));
    }
    float dz=dist(texture2D(depth,p).x)-z;
    float part=step(.0031,abs(other-id))*smoothstep(-.014,.004,dz);
    return detail*max(part,smoothstep(.04,.09,dz));
 }
 float castRing(float r,float id,float z,float detail){
    vec2 dx=vec2(shoeNib.x*r,0.),dy=vec2(0.,shoeNib.y*r);
    float pen=max(max(castEdge(st+dx,id,z,detail),castEdge(st-dx,id,z,detail)),
                  max(castEdge(st+dy,id,z,detail),castEdge(st-dy,id,z,detail)));
    // The heavier Ghost pen needs diagonal taps at the rounded hem.
    if((abs(id*255.-175.5)<2.||abs(id*255.-183.)<3.5||id*255.>232.5||streetPart(floor(id*255.+.5)-24.)) && r>2. && pen<1.){
     vec2 a=.7071*(dx+dy),b=.7071*(dx-dy);
     pen=max(pen,max(max(castEdge(st+a,id,z,detail),castEdge(st-a,id,z,detail)),
                     max(castEdge(st+b,id,z,detail),castEdge(st-b,id,z,detail))));
    }
    // The four inward turns of Mountain's hem need a round nib.
    // Fill the gaps between the cardinal and diagonal samples only on
    // this silhouette, only at close range and only outside solid ink.
    // The same inward corners appear when Kid crosses his knees
    // and the back shin disappears behind the leading high-top.
    bool kidLeg=abs(id*255.-210.5)<2.;
    if(r>4. && pen<1. && (kidLeg || (abs(id*255.-180.)<.5 && all(greaterThanEqual(st,hemBox.xy-r*shoeNib.xy)) && all(lessThanEqual(st,hemBox.zw+r*shoeNib.xy))))){
     vec2 a=.92388*dx+.38268*dy,b=.92388*dx-.38268*dy;
     vec2 c=.38268*dx+.92388*dy,e=.38268*dx-.92388*dy;
     pen=max(pen,max(max(castEdge(st+a,id,z,detail),castEdge(st-a,id,z,detail)),
                     max(castEdge(st+b,id,z,detail),castEdge(st-b,id,z,detail))));
     pen=max(pen,max(max(castEdge(st+c,id,z,detail),castEdge(st-c,id,z,detail)),
                     max(castEdge(st+e,id,z,detail),castEdge(st-e,id,z,detail))));
    }
    // At high zoom fill spaces between radial taps around the cut.
    if(r>5. && pen<1. && abs(id*255.-180.)<.5 &&
       all(greaterThanEqual(st,hemBox.xy-r*shoeNib.xy)) && all(lessThanEqual(st,hemBox.zw+r*shoeNib.xy))){
     for(int j=0;j<32;j++){
      float t=(float(j)+.5)*.19634954;
      if(texture2D(art,st+vec2(cos(t),sin(t))*r*shoeNib.xy).a<.02)return 1.;
     }
    }
    return pen;
 }
 float castInk(float id,float z){
    // Pigment IDs include the 24 reserved codes. Small characters keep
    // their own scale even when they stand right beside a taller actor.
    float tag=floor(id*255.+.5)-24.;
    float height=tag>=209.?1.6:tag>=190.?castHeight:(tag>=134. && tag<=139.?.79:1.6);
    // The closest weight is reserved for the foreground. A tall actor
    // across the road can fill the frame, but should still recede. The
    // shorter of the depth and projected-height limits owns the ink.
    float projected=min(height*shoeNib.w,520.)/z;
    // At the wire the long lens pushes Ghost and Kid past the distance cap.
    // Keep the pen proportional to each silhouette up to the close
    // preset. The far, middle and close weights still come from Studio.
    if((tag>=150. && tag<=162.)||streetPart(tag))projected=max(projected,min(350.,height*shoeNib.w/z));
    float width=mix(castWidths.x,castWidths.y,smoothstep(50.,185.,projected));
    width=mix(width,castWidths.z,smoothstep(185.,350.,projected));
    float detail=mix(.12,.80,smoothstep(38.,255.,projected));
    if(tag>=150. && tag<=154.){
     // Match the 4.29-unit sheet contour at inspection scale without
     // swallowing the line legs and laces at the gameplay camera.
     float closeUp=smoothstep(240.,730.,projected);
     width*=tag==150.?mix(1.42,2.88,closeUp):
            tag==151.?mix(1.22,2.13,closeUp):mix(1.08,1.84,closeUp);
     detail=1.;
    }
    if(tag>=156. && tag<=162.){
     float near=smoothstep(225.,690.,projected);
     width*=tag==156.?mix(1.56,3.24,near):
            (tag==158.||tag==162.)?mix(1.03,1.92,near):
            tag==159.?mix(.86,1.07,near):mix(.98,1.48,near);
     detail=1.;
    }
    // Pigeon and the rope mice occupy a smaller part of the frame.
    // Keep the edge legible without filling in the daisy or the beak.
    if(tag>=190. || (tag>=134. && tag<=139.)){
     float near=smoothstep(140.,480.,projected);
     width*=tag>=190.?mix(1.35,2.14,near):mix(1.65,3.05,near);
     if(tag>=209.)width*=tag>=217.?.98:(tag==213. || tag==214.)?.66:.89;
     if(tag>=201. && tag<=206.)width*=1.+.32*smoothstep(110.,300.,projected);
     if(tag==134. || tag==136.)width*=1.+.2*smoothstep(90.,240.,projected);
     detail=max(detail,.8);
    }
    if(tag==163. || tag==164.){width*=mix(1.1,2.65,smoothstep(120.,560.,projected));detail=1.;}
    if(tag==229.)return 0.; // Planet's solid gold orbit
    if(tag==184.)return 0.; // steam
    if(tag>=175. && tag<=183.){
     float near=smoothstep(165.,730.,projected);
     width*=tag>=179.?mix(1.,2.15,near):mix(1.35,3.36,near);
     detail=1.;
    }else if(streetPart(tag)){
     float near=smoothstep(165.,730.,projected);
     width*=tag==189.?mix(1.,2.45,near):tag==173.?mix(.72,1.42,near):tag>=187.?mix(.95,2.18,near):
      (tag==185.||tag==186.||tag==170.)?mix(1.,2.45,near):mix(1.25,2.95,near);
     detail=1.;
    }
    float r=max(1.,floor(width));
    float pen=castRing(r,id,z,detail);
    if(width>1.)pen=mix(pen,castRing(r+1.,id,z,detail),fract(width));
    return pen*min(width,1.);
 }
 float line(vec2 p,float id,float z){
    vec4 b=texture2D(art,p);
    if(b.a<.02)return 1.;
    float dif=abs(dist(texture2D(depth,p).x)-z);
    float seam=step(.0031,abs(b.a-id));
    if((abs(id*255.-117.)<.45 || abs(id*255.-222.)<.45) && seam<.5)return 0.;
    // Avoid drawing a second heavy outline on the canvas *beside*
    // the laces. Retain the silhouette where one foot overlaps the other.
    float neighbor=shoePart(b.a);
    if(neighbor>=9. && neighbor<=39. && shoePart(id)>=0.
       && floor((id*255.-23.5)/43.)==floor((b.a*255.-23.5)/43.))
      return neighbor==39. ? .10 : .35;
    return max(smoothstep(.042,.079,dif),seam);
 }
 void main(){
    vec4 a=texture2D(art,st);
    vec2 d=stepXY,dx=vec2(d.x,0.),dy=vec2(0.,d.y);
    float z0=texture2D(depth,st).x;
    if(a.a<.02){
     vec4 edgeZ=vec4(texture2D(depth,st+dx).x,texture2D(depth,st-dx).x,
                     texture2D(depth,st+dy).x,texture2D(depth,st-dy).x);
     float outside=min(min(edgeZ.x,edgeZ.y),min(edgeZ.z,edgeZ.w));
     if(outside>=1.)discard;
     if(shoeNib.z>0. || castHeight>0.){
      vec2 delta=outside==edgeZ.x?dx:outside==edgeZ.y?-dx:outside==edgeZ.z?dy:-dy;
      float nearby=shoePart(texture2D(art,st+delta).a);
      if(nearby<0. && castHeight>0.)discard;
      if(nearby>=0.){
       // Leave the final 0.75 px outside the silhouette to the paper pass.
       float extent=shoeNib.z*shoeNib.w/dist(outside)*shoeWeight*(nearby>=9.?.95:2.255);
       float pixels=floor(extent-.25);
       if(pixels<1.)discard;
       if(pixels*shoeNib.x<d.x){
        outside=texture2D(depth,st+sign(delta)*shoeNib.xy*pixels).x;
        if(outside>=1.)discard;
       }
      }
     }
     gl_FragDepthEXT=outside;gl_FragColor=vec4(.17,.131,.108,1.);return;
    }
    float z=dist(z0);
    float part=shoePart(a.a);
    if(shoeNib.z>0. && part>=0.){
     // The opaque actor pass writes to an RGBA intermediate. Tag the
     // visible shoe only, so the global pen cannot thicken its ink twice.
     gl_FragDepthEXT=z0;
     gl_FragColor=vec4(shoeInk(a,part,z),32./255.);
     return;
    }
    if(castHeight>0.){
     // At a raked angle the back folds can project across a nearer
     // shin. Keep just the two leg inks behind the separate hem pass.
     float code=floor(a.a*255.+.5)-24.;
     bool leg=(code==158. || code==162.) && all(greaterThanEqual(st,hemBox.xy)) && all(lessThanEqual(st,hemBox.zw));
     gl_FragDepthEXT=leg?max(z0,hemDepth):z0;
     gl_FragColor=vec4(mix(a.rgb,vec3(.17,.131,.108),castInk(a.a,z)),33./255.);
     return;
    }
    float pen=max(max(line(st+dx,a.a,z),line(st-dx,a.a,z)),max(line(st+dy,a.a,z),line(st-dy,a.a,z)));
    vec2 diag=vec2(d.x,-d.y)*.72;
    pen=max(pen,.79*max(max(line(st+diag,a.a,z),line(st-diag,a.a,z)),max(line(st+d*.72,a.a,z),line(st-d*.72,a.a,z))));
    // At street scale the lace is just two pixels across. Keep the
    // thread light while the dark eyelet and outer ink hold its shape.
    float code=shoePart(a.a);
    if(code==39.)pen=0.;
    else if(code==2.)pen*=.43;
    else if(code>=9. && code<39.)pen*=mix(.15,.43,1.-smoothstep(1.,3.8,z));
    gl_FragDepthEXT=z0;
    gl_FragColor=vec4(mix(a.rgb,vec3(.17,.131,.108),pen),1.);
 }`
})
panel.add(new T.Mesh(new T.PlaneGeometry(2,2),paint))
const shadeVertex=`
 attribute vec4 pigment;varying vec4 tint;varying vec3 vP;
 void main(){tint=pigment;vec4 wp=modelViewMatrix*vec4(position,1.);vP=wp.xyz;gl_Position=projectionMatrix*wp;}`
const shadeFragment=`
 varying vec4 tint; varying vec3 vP;
 void main(){
   // Preserve the authored flat fills even when the scene camera turns.
   vec3 c=tint.rgb;
   gl_FragColor=vec4(c,tint.a);
 }`
const toon=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:shadeVertex,fragmentShader:shadeFragment,extensions:{derivatives:true}})
function pigment(color,code){return [color>>16,(color>>8)&255,color&255,24+code]}
function paintMesh(m,id){
 const color=m.material.color.getHex(),a=pigment(color,id),g=m.geometry,attr=new Uint8Array(4*g.attributes.position.count)
 for(let i=0;i<attr.length;i+=4)attr.set(a,i)
 g.setAttribute('pigment',new T.Uint8BufferAttribute(attr,4,true));m.material=toon
}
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
 const g=group(openingGame?world:scene);g.position.y=.015
 const a=new T.Shape()
 for(let j=-11;j<=11;j++){
  let x=j/11.7,h=Math.sqrt(1-x*x),b=.046
  a.moveTo(x-b-.16*h,-h);a.lineTo(x+b-.16*h,-h);a.lineTo(x+b+.16*h,h);a.lineTo(x-b+.16*h,h);a.closePath()
 }
 const m=new T.MeshBasicMaterial({color:0x473524,transparent:true,opacity:.31,depthWrite:false,side:T.DoubleSide})
 const o=add(g,new T.Mesh(new T.ShapeGeometry(a),m));o.rotation.x=-PI/2;g.scale.set(w,1,d);g.userData.shade=m;return g
}
const cast=openingGame?createOpeningModels(T):StudyModels(T)
function resident(make,height,scale,x,z,base=95){
 const root=group(world,x,0,z),body=add(root,make())
 body.scale.setScalar(scale/height)
 let i=0
 body.traverse(m=>{if(m.isMesh){let flag=m.userData.pen||0
 paintMesh(m,base+flag);i++}})
 return {root,body,shade:shadow(scale*.27,scale*.17)}
}
const mt=resident(openingGame?mountainSculpt:cast.mountain,openingGame?257:231.5,1.91,6.8,-1.88)
const gran=resident(cast.bloom,289,1.89,12.6,-1.99)
const bird=resident(cast.pigeon,217,1.02,0,0,openingGame?200:95)
const ridge=mt.body.getObjectByName('Ridge'),clouds=mt.body.children.filter(m=>m.name==='Cloud'),head=gran.body.getObjectByName('Head')
const plumage=bird.body.children.filter(o=>o.name==='Folded wing')
const neck=group(bird.body,0,140,19)
for(const o of [...bird.body.children]){
 if(o.userData.eye||o.name==='Orange bill'||o.name==='Crown'||o.name==='Head'){
  bird.body.remove(o);neck.add(o);o.position.sub(neck.position)
 }
}
const eyes=neck.children.filter(o=>o.userData.eye),crest=neck.getObjectByName('Crown')
const blade=group(bird.body,39,76,20)
rod(blade,0x8c5239,6,V(0,0,0),V(0,0,29))
box(blade,0xd5ddcf,0,1,51,4,14,44)
egg(blade,0xd5ddcf,0,1,73,2,7,6)
box(blade,0xfffaf0,2.2,5,50,.7,2,41)
blade.traverse(m=>{if(m.isMesh)paintMesh(m,145)})
const shoes=group(world),unit=.00315
// Map the original diagonal tread to the rubber itself, before the shoe bends.
const shoeToon=new T.ShaderMaterial({side:T.DoubleSide,extensions:{derivatives:true},
 vertexShader:'attribute vec3 soleUV;varying vec3 outsole;'+shadeVertex.replace('tint=pigment;', 'outsole=soleUV;tint=pigment;'),
 fragmentShader:'varying vec3 outsole;'+shadeFragment.replace('gl_FragColor=vec4(c,tint.a);',`
   if(outsole.z>.5){
     vec2 q=(outsole.x+vec2(.67,-.67)*outsole.y)*.183;
     vec2 aa=clamp(fwidth(q)*.5,.025,.45);
     vec2 d=smoothstep(vec2(.2)-aa,vec2(.2)+aa,abs(sin(q)));
     c=mix(vec3(.17,.13,.10),c,min(d.x,d.y));
   }
   gl_FragColor=vec4(c,tint.a);`)
})
function makeFoot(side){
 const {model}=HighTops,attr=new T.BufferAttribute(new Float32Array(model.p.length*3/5),3).setUsage(T.DynamicDrawUsage)
 const toe=model.pieces.findIndex(p=>p.name==='Toe seam')
 const tongue=model.pieces.findIndex(p=>p.name==='Tongue')
 const pig=new Uint8Array(attr.count*4),soleUV=new Float32Array(attr.count*3),idx=[]
 for(let i=0;i<model.tri.length;i+=4){
  const part=model.tri[i+3],{color,seam,name}=model.pieces[part]
  if(openingGame&&(name==='Placket'||(name==='Stitch'&&part>toe&&part<tongue)))continue
  const rgba=pigment(openingGame&&name==='Vent rim'?0x978778:color,(side>0?0:43)+seam)
  for(let j=0;j<3;j++){const k=model.tri[i+j];idx.push(k);pig.set(rgba,k*4)
   if(color===0xc3a076){soleUV[k*3]=model.p[k*5];soleUV[k*3+1]=model.p[k*5+2];soleUV[k*3+2]=1}
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',attr);geo.setIndex(idx)
 geo.setAttribute('pigment',new T.Uint8BufferAttribute(pig,4,true))
 geo.setAttribute('soleUV',new T.BufferAttribute(soleUV,3))
 const m=add(shoes,new T.Mesh(geo,shoeToon));m.frustumCulled=false;m.scale.setScalar(unit)
 const q=HighTops.pose(0,0,side);q.x=q.z=q.turn=q.pitch=q.squash=q.loop=q.tug=0
 HighTops.transform(q,attr.array)
 const eyelet=V(model.tie[0],model.tie[1],-side*model.tie[2])
 let nearest=1e5,anchor
 for(let i=0;i<attr.count;i++){
  const pt=V().fromBufferAttribute(attr,i),dist=pt.distanceTo(eyelet)
  if(dist<nearest){anchor=i;nearest=dist}
 }
 if(openingGame)return {side,m,attr,anchor}
 const strap=rod(world,paper,.014,V(),V(0,1,0));paintMesh(strap,163)
 const sh=shadow(.34,.19)
 return {side,m,attr,anchor,strap,sh}
}
const playerFits=[globalThis.HighTops.blended,globalThis.HighTops]
let HighTops=playerFits[0],pair=[makeFoot(1),makeFoot(-1)]
const shoePairs=[pair]
function setPlayerFit(index){
 if(HighTops===playerFits[index])return
 for(const foot of pair)foot.m.visible=foot.sh.visible=foot.strap.visible=false
 HighTops=playerFits[index]
 pair=shoePairs[index]??(shoePairs[index]=[makeFoot(1),makeFoot(-1)])
 for(const foot of pair)foot.m.visible=true
}
// Overlap the neck opening during the beak pivot. All angles stay attached to the same body.
if(!openingGame)paintMesh(egg(bird.body,0xfff9ea,0,148,19,21.8,8.6,22),95)
const cowl=group(bird.body,0,30,0)
for(const o of [...bird.body.children]){
 if(o===cowl||o.name==='Foot'||(o.isMesh&&o.geometry.type==='CylinderGeometry'))continue
 cowl.add(o);o.position.y-=30
}
const eyeY=eyes.map(o=>o.scale.y)
const ridgeForm=group(ridge),peaks=group(mt.body)
const fir=mt.body.getObjectByName('Evergreen')
for(const m of [...ridge.children])if(m.userData.ridgeFeature==='hem')ridgeForm.add(m)
peaks.add(fir,...clouds)
const mtEyes=ridge.children.filter(o=>o.userData.eye)
// Wrap the original ovals around the actual skin once, in head space.
// Use the front intersection, never a test against the scene camera.
function seatInk(mark,skin){
 const surface=new T.Mesh(skin.geometry,skin.material)
 surface.position.copy(skin.position)
 surface.scale.copy(skin.scale)
 surface.quaternion.copy(skin.quaternion)
 surface.updateMatrixWorld(true)
 const ray=new T.Raycaster(V(),V(0,0,-1)),pos=mark.geometry.attributes.position
 const v=V(),hits=[]
 for(let i=0;i<pos.count;i++){
  v.fromBufferAttribute(pos,i).multiply(mark.scale).applyQuaternion(mark.quaternion).add(mark.position)
  ray.ray.origin.set(v.x,v.y,150)
  hits.length=0
  ray.intersectObject(surface,false,hits)
  if(hits.length){
   v.z=hits[0].point.z+.25+.21*pos.getZ(i)
   v.sub(mark.position).divide(mark.scale)
   pos.setXYZ(i,v.x,v.y,v.z)
  }
 }
 mark.rotation.set(0,0,0)
 pos.needsUpdate=true
}
// Seat both ends of the blink on the slope. Compressing a seated oval
// with scale.y alone would leave its upper half inside the mountain.
const mountainLids=[]
function blinkMountain(amount){
 for(const lid of mountainLids){
  if(lid.amount===amount)continue
  const {pos,open,closed}=lid
  if(!amount)pos.array.set(open)
  else for(let i=0;i<open.length;i++)pos.array[i]=mix(open[i],closed[i],amount)
  pos.needsUpdate=true
  lid.amount=amount
 }
}
if(openingGame){
 const slope=ridgeForm.children[0].children[0]
 for(const eye of mtEyes){
  const pos=eye.geometry.attributes.position,oval=pos.array.slice()
  for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)*.13)
  seatInk(eye,slope)
  const closed=pos.array.slice()
  pos.array.set(oval)
  seatInk(eye,slope)
  mountainLids.push({pos,open:pos.array.slice(),closed,amount:0})
 }
 const cheek=neck.getObjectByName('Head')
 const skin=cheek.geometry.attributes.position
 // Narrow the bridge above the bill and round into the cheeks. Keep
 // the collar and crown rings unchanged when seating the ink.
 for(let i=0;i<skin.count;i++){
  const x=skin.getX(i),y=skin.getY(i),z=skin.getZ(i)
  const band=ease((y-149)/9)*ease((182-y)/10)
  const round=ease(abs(x)/15)*ease((z-21)/13)
  skin.setZ(i,z-4.6*band*round)
 }
 skin.needsUpdate=true
 for(const eye of eyes){
  // Set the eyes farther around the rounded cheeks before wrapping
  // the ink so the profile oval clears the beak and forehead contour.
  eye.position.x=eye.userData.eye*14.75
  seatInk(eye,cheek)
 }
}
// Keep the extra round-pen samples local to the projected hem.
// Outline the ridge independently of legs and orbiting clouds. Their
// overlap must not remove pixels from the slope or chop off a leg line.
const ridgeLayer=29,ridgeBox=new T.Vector4(),corner=V(),oldScissor=new T.Vector4()
if(openingGame)for(const part of [ridge,fir])part.traverse(o=>o.layers.set(ridgeLayer))
function projectBox(out,object,x,y0,y1,z){
 for(const i of [-1,1])for(const j of [y0,y1])for(const k of [-1,1]){
  corner.set(i*x,j,k*z).applyMatrix4(object.matrixWorld).project(cam)
  if(corner.z>1){out.set(0,0,1,1);return}
  const u=.5+.5*corner.x,v=.5+.5*corner.y
  out.set(min(out.x,u),min(out.y,v),max(out.z,u),max(out.w,v))
 }
}
function drawActorLayer(){
 const W=rt.width|0,H=rt.height|0,r=max(1,Math.round(H/680))
 if(target.width!==W||target.height!==H)target.setSize(W,H)
 paint.uniforms.stepXY.value.set(r/W,r/H)
 paint.uniforms.range.value.set(cam.near,cam.far)
 if(openingGame){
  // Zero selects the original fixed-width study for direct comparison.
  paint.uniforms.castHeight.value=globalThis.scaleCastInk===false?0:(bird.root.visible?bird.root.scale.y*bird.body.scale.y*217:1)
  paint.uniforms.castWidths.value.set(globalThis.castInkFar??.75,globalThis.castInkMid??2,globalThis.castInkNear??3.5)
  paint.uniforms.shoeWeight.value=(globalThis.shoeLineWeight??100)/100
  paint.uniforms.shoeNib.value.set(1/W,1/H,shoes.visible?abs(pair[0].m.scale.y):0,.5*H*abs(cam.projectionMatrix.elements[5]))
 }
 const color=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),auto=renderer.autoClear
 const mountain=openingGame&&mt.root.visible,mask=cam.layers.mask
 const clipped=renderer.getScissorTest()
 renderer.getScissor(oldScissor)
 const hem=paint.uniforms.hemBox.value
 paint.uniforms.hemDepth.value=0
 function pass(x,y,w,h){
  renderer.setRenderTarget(target)
  renderer.setClearColor(0,0)
  renderer.clear()
  renderer.render(world,cam)
  renderer.setRenderTarget(rt)
  if(w){
   const ratio=renderer.getPixelRatio()
   renderer.setScissor(x/ratio,y/ratio,w/ratio,h/ratio)
   renderer.setScissorTest(true)
  }
  renderer.render(panel,lens)
 }
 try{
  renderer.autoClear=false
  if(!mountain){pass();return}
  cam.updateMatrixWorld()
  mt.root.updateWorldMatrix(true,true)
  projectBox(hem.set(1,1,0,0),ridgeForm,90,72,147,90)
  // Use the projected far edge, valid for both editor and game cameras.
  let back=0
  for(const x of [-90,90])for(const z of [-90,90])for(const y of [72,147])
   back=max(back,corner.set(x,y,z).applyMatrix4(ridgeForm.matrixWorld).project(cam).z*.5+.5)
  paint.uniforms.hemDepth.value=back
  cam.layers.disable(ridgeLayer)
  pass()
  // Composite against the existing scene depth, so the far cloud
  // still disappears behind each peak and the near one hides its ink.
  ridgeBox.set(1,1,0,0)
  projectBox(ridgeBox,ridgeForm,90,72,258,90)
  projectBox(ridgeBox,fir,14,-3,34,6)
  const x=max(0,Math.floor(ridgeBox.x*W)-4),y=max(0,Math.floor(ridgeBox.y*H)-4)
  const w=min(W,Math.ceil(ridgeBox.z*W)+4)-x,h=min(H,Math.ceil(ridgeBox.w*H)+4)-y
  if(w<=0||h<=0)return
  cam.layers.set(ridgeLayer)
  pass(x,y,w,h)
 }finally{
  cam.layers.mask=mask
  renderer.setClearColor(color,alpha)
  renderer.autoClear=auto
  renderer.setRenderTarget(rt)
  renderer.setScissor(oldScissor)
  renderer.setScissorTest(clipped)
 }
}
let previous=0,useDrawings=false
// Both modes use the same actors and input state. Restore their original
// render layers when comparing, including during the wire and jump poses.
function chooseArt(original){
 useDrawings=original
 $('showInk').setAttribute('aria-pressed',String(original))
 $('show3d').setAttribute('aria-pressed',String(!original))
}
$('showInk').onclick=()=>chooseArt(true)
$('show3d').onclick=()=>chooseArt(false)
for(const evt of ['pointerdown','pointerup','click','keydown'])$('drawSwitch').addEventListener(evt,e=>e.stopPropagation())

window.studySync=()=>{
 const dt=clamp(now-previous,0,.05)
 previous=now
 syncFeet()
 if(useDrawings||INTERIOR.on||state==='title'){syncCast(now,dt,false);return}
 syncCast(now,dt)
}
window.studyDraw=()=>{
 if(!useDrawings&&!INTERIOR.on&&state!=='title')drawActorLayer()
}
