# Owner (21 Dec, 00:45): "see what you can give the rock treatment to, street cones, parking meter, mail box.... maybe it doesn't work for
# cloud guy but works for simpler non animated objects. give that a go."
# The rock treatment for his simpler street furniture: real 3D forms built from his drawings, softly shaded like the rocks, with one
# outline on the outer edge that runs thick and thin. Nothing here is redrawn: shapes and colours come from his furniture sheet.
#  - turned pieces (cone, hydrant, steam pipe, trash can, recycling bin, parking meter, the globe street lamp): his drawing's width, row
#    by row, becomes the radius; his drawing is wrapped round the front, so its stripes, caps, symbols and faces stay his;
#  - block pieces (blue mailbox, MAIL box, newspaper box, FREE box, parking pay station, wheeled bins, crown bin): his outline pushed back
#    into a solid with softly bevelled edges, his drawing on the front and back, the sides in the piece's own main colour.
# The pieces not suited (subway entrance, bike, barrier, wire basket, bike rack, the twin and arm lamps) keep the previous 3D card build.
import sys, os, json
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
CON=json.load(open('/tmp/map/fix_furn3d/furn_contours.json'))
BLOCK=['mailUS','mailArch','news','free','kiosk','crown','wheeled','wheeledB']
POLY={k:[[p[0],p[1]] for p in CON[k]['polys'][0]] for k in BLOCK}
JS=r'''
// ---- FURN ROCK (fix_furnrock): the rock treatment for his simpler street furniture ----
const FURNROCK_LATHE=['cone','hydrant','vent','trash','recycle','meter'], FURNROCK_BLOCK=__BLOCK__, FURNROCK_POLY=__POLY__;
const FURNROCK=new Set([...FURNROCK_LATHE,...FURNROCK_BLOCK]);globalThis.FURNROCK=FURNROCK;
(function furnRockBuild(){
  const img=new Image();
  img.onload=()=>{
    const A=FURN_ATLAS, cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const g2=cv.getContext('2d');g2.drawImage(img,0,0);
    const D=g2.getImageData(0,0,cv.width,cv.height).data, AW=cv.width, al=(x,y)=>D[(y*AW+x)*4+3]>100;
    const tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;tex.minFilter=THREE.LinearMipmapLinearFilter;
    const fog=()=>({fogC:{value:new THREE.Color(scene.fog?scene.fog.color:0xffffff)},fN:{value:scene.fog?scene.fog.near:1e4},fF:{value:scene.fog?scene.fog.far:2e4}});
    const N3='float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}';
    // fill: his drawing (or one flat colour), shaded in three soft bands like the rocks, a little paper grain, the game's fog
    const fillMat=(useMap,col)=>new THREE.ShaderMaterial({uniforms:Object.assign({map:{value:tex},col:{value:col},useMap:{value:useMap?1:0}},fog()),
      vertexShader:'varying vec2 vUv;varying vec3 n;varying float vd;void main(){vUv=uv;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.0);n=normalize(mat3(viewMatrix)*mat3(modelMatrix)*mat3(instanceMatrix)*normal);vec4 mv=viewMatrix*w;vd=-mv.z;gl_Position=projectionMatrix*mv;}',
      fragmentShader:'uniform sampler2D map;uniform vec3 col;uniform float useMap;uniform vec3 fogC;uniform float fN,fF;varying vec2 vUv;varying vec3 n;varying float vd;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}'+
        'void main(){vec3 c=col;if(useMap>0.5){vec4 t=texture2D(map,vUv);c=mix(col,t.rgb,step(0.45,t.a));}float l=dot(normalize(n),normalize(vec3(-0.35,0.75,0.6)));'+
        'c*=l>0.32?1.05:(l>-0.25?0.97:0.82);c*=1.0-h(floor(gl_FragCoord.xy*0.5))*0.04;gl_FragColor=vec4(mix(c,fogC,smoothstep(fN,fF,vd)),1.0);}'});
    // outline: the same shape pushed out along smoothed normals, back faces only, its width swelling and thinning smoothly
    const inkMatR=new THREE.ShaderMaterial({uniforms:Object.assign({w:{value:0.024}},fog()),side:THREE.BackSide,
      vertexShader:'attribute vec3 sn;uniform float w;varying float vd;'+N3+'void main(){vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.0);vec3 nn=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*sn);float ww=w*(0.55+1.0*n3(wp.xyz*2.2));wp.xyz+=nn*ww;vec4 mv=viewMatrix*wp;vd=-mv.z;gl_Position=projectionMatrix*mv;}',
      fragmentShader:'uniform vec3 fogC;uniform float fN,fF;varying float vd;void main(){gl_FragColor=vec4(mix(vec3(0.11,0.09,0.07),fogC,smoothstep(fN,fF,vd)),1.0);}'});
    const smoothNormals=geo=>{const P=geo.attributes.position,Nn=geo.attributes.normal,acc=new Map(),key=i=>Math.round(P.getX(i)*500)+','+Math.round(P.getY(i)*500)+','+Math.round(P.getZ(i)*500);
      for(let i=0;i<P.count;i++){const k=key(i);const a=acc.get(k)||[0,0,0];a[0]+=Nn.getX(i);a[1]+=Nn.getY(i);a[2]+=Nn.getZ(i);acc.set(k,a)}
      const sn=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const a=acc.get(key(i)),l=Math.hypot(a[0],a[1],a[2])||1;sn[i*3]=a[0]/l;sn[i*3+1]=a[1]/l;sn[i*3+2]=a[2]/l}
      geo.setAttribute('sn',new THREE.BufferAttribute(sn,3))};
    // a piece's main colour: the commonest light-enough colour in its drawing
    const mainCol=(cx,cy,cw,ch)=>{const hist=new Map();for(let y=cy;y<cy+ch;y+=2)for(let x=cx;x<cx+cw;x+=2){const i=(y*AW+x)*4;if(D[i+3]<200)continue;const r=D[i],g=D[i+1],b=D[i+2];if(r+g+b<220)continue;
        const k=(r>>4)+','+(g>>4)+','+(b>>4);hist.set(k,(hist.get(k)||0)+1)}let best=null,bn=0;for(const [k,v] of hist)if(v>bn){bn=v;best=k}
      const [r,g,b]=best?best.split(',').map(v=>(+v*16+8)/255):[0.8,0.8,0.8];return new THREE.Color(r,g,b)};
    const lists={};for(const t in FI)FI[t].forEach((it,i)=>{const k=t==='wheeled'&&i%2?'wheeledB':t;(lists[k]=lists[k]||[]).push(it)});
    const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),Yax=new THREE.Vector3(0,1,0),one=new THREE.Vector3(1,1,1),noBox=new THREE.Box3();
    const place=(k,geo,mats)=>{const it=lists[k];if(!it||!it.length)return;smoothNormals(geo);geo.boundingBox=noBox.clone();
      const fm=new THREE.InstancedMesh(geo,mats,it.length),om=new THREE.InstancedMesh(geo,inkMatR,it.length);
      it.forEach((o,i)=>{Q.setFromAxisAngle(Yax,furnFacing(o.x,o.z,o.ry));M4.compose(new THREE.Vector3(o.x,H(o.x,o.z)+SWALK_LIFT-0.01,o.z),Q,one);fm.setMatrixAt(i,M4);om.setMatrixAt(i,M4)});
      for(const m of [om,fm]){m.frustumCulled=false;m.userData.seeFlat=true;m.userData.furnrock=k;scene.add(m)}(globalThis.FURNROCK_BUILT=globalThis.FURNROCK_BUILT||[]).push([k,it.length])};
    const uvFrom=(geo,cx,cy,cw,ch,sc)=>{const P=geo.attributes.position,uv=new Float32Array(P.count*2);for(let i=0;i<P.count;i++){uv[i*2]=(cx+cw/2+P.getX(i)/sc)/AW;uv[i*2+1]=1-(cy+ch-P.getY(i)/sc)/cv.height}geo.setAttribute('uv',new THREE.BufferAttribute(uv,2))};
    // turned pieces
    for(const k of FURNROCK_LATHE){const C=A.cells[k];if(!C)continue;const [cx,cy,cw,ch]=C,h=FURN_H[k],sc=h/ch,ax=cx+cw/2;
      const prof=[],axi=Math.round(ax);for(let y=cy+ch-1;y>=cy;y-=2){   // the solid run through the centre line (not stray marks like light rays)
        let c0=axi;if(!al(c0,y)){for(let d=1;d<6;d++){if(al(axi+d,y)){c0=axi+d;break}if(al(axi-d,y)){c0=axi-d;break}}}if(!al(c0,y))continue;
        let l=c0,r=c0;while(l>cx&&al(l-1,y))l--;while(r<cx+cw-1&&al(r+1,y))r++;
        const hw=(Math.max(ax-l,r-ax)+Math.min(ax-l,r-ax))*0.5;prof.push([y,Math.max(1,hw-1.5)])}
      if(prof.length<4)continue;
      const pts=[new THREE.Vector2(0.0005,(cy+ch-prof[0][0])*sc)];for(const [y,hw] of prof)pts.push(new THREE.Vector2(hw*sc,(cy+ch-y)*sc));pts.push(new THREE.Vector2(0.0005,(cy+ch-prof[prof.length-1][0])*sc));
      const geo=new THREE.LatheGeometry(pts,28);uvFrom(geo,cx,cy,cw,ch,sc);
      place(k,geo,fillMat(true,mainCol(cx,cy,cw,ch)))}
    // block pieces
    for(const k of FURNROCK_BLOCK){const C=A.cells[k],poly=FURNROCK_POLY[k];if(!C||!poly)continue;const [cx,cy,cw,ch]=C,h=FURN_H[k],sc=h/ch,d=(FURN3D.depth[k]||0.4)/sc;
      const sh=new THREE.Shape(poly.map(([x,y])=>new THREE.Vector2(x-cw/2,ch-y)));
      const geo=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:4,bevelSize:2.5,bevelSegments:2,curveSegments:6});geo.translate(0,0,-d/2);
      geo.scale(sc,sc,sc);uvFrom(geo,cx,cy,cw,ch,sc);
      const mc=mainCol(cx,cy,cw,ch);place(k,geo,[fillMat(true,mc),fillMat(false,mc.clone().multiplyScalar(0.92))])}
  };
  img.src=FURN_ATLAS.uri;
})();
'''.replace('__BLOCK__',json.dumps(BLOCK)).replace('__POLY__',json.dumps(POLY,separators=(',',':')))
rep("\n// ---- FURN 3D (fix_furn3d):",JS+"\n// ---- FURN 3D (fix_furn3d):")
rep("    const C=A.cells[k], con=FURN3D.con[k]; if(!C||!con)continue;","    const C=A.cells[k], con=FURN3D.con[k]; if(!C||!con)continue; if(globalThis.FURNROCK&&FURNROCK.has(k)){if(FURN_CARDS[k])FURN_CARDS[k].count=0;continue}   /* FURN ROCK builds these */")
open(dst,'w').write(s);print('furniture rock treatment:',dst)
