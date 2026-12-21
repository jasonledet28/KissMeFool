# Owner (20 Dec, 23:39, of the jagged ink on every step): "this doesn't look as refined as your rocks" -> restyled like the rocks: solid
#   shaded faces (light treads, darker risers and sides) and one clean outline only around the outside (a dark shell behind each solid);
#   no ink on the inner edges. The first version (ink on every edge) is kept as patch_stoop3d_inkedges.py.
# Owner (20 Dec): "let's start with stoops. let's do b" — option B: real 3D stoops made of flat colour planes with sketch ink lines on the edges,
# built from his rowhouse drawings as reference.
#  - stoop_meas.json: measured from each of his 16 rowhouse drawings (b01-b17; b09 has no stoop): the steps' span and top, the ground line,
#    the cheek walls' outer edges, the number of step lines, the tread colour and the wall colour beside the stoop;
#  - his drawn stoop is painted out of the facade card with the wall colour beside it (DERIVED), so it doesn't show twice;
#  - in its place: steps (risers and treads) and two cheek walls that slope from the door down to the sidewalk and splay out, so from the front
#    the outline matches his drawing; colours are sampled from his drawing; every edge gets an ink line as thick as his lines on the card,
#    with a slight hand wobble. No lighting: the faces are flat colour, sides a step darker.
#  Knobs: rebuilt as cream balls with an ink rim on the 9 drawings that have them (b01 b04 b05 b06 b12 b14 b15 b16 b17).
import sys,json,os
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
MEAS=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'stoop_meas.json')))
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
js=r'''
// ---- STOOP 3D (fix_stoop3d): option B, flat colour planes with ink edges, measured from his rowhouse drawings ----
const STOOP3D={meas:__MEAS__, on:true, LW:4.6, D:FACE-0.1, n:0, nOpen:0, grid:{},
  open:L=>{const h=Math.abs(Math.floor(L.x*7.31+L.z*3.17))%9;return h===4}};
// the height of a stoop step under (x,z), or null: lets the shoes stand on the steps (read by surfaceY once the stoops are built)
function stoopField(x,z){
  const set=STOOP3D.grid[Math.floor(x/6)+','+Math.floor(z/6)];if(!set)return null;
  for(const r of set){const dx=x-r.x,dz=z-r.z, u=dx*r.Xx+dz*r.Xz, n=dx*r.nx+dz*r.nz-r.fo;
    if(u<r.us||u>r.ue||n<0||n>r.D)continue;
    const i=Math.min(r.R-1,Math.floor((r.D-n)/r.td));return r.y0+(i+1)*r.rh}
  return null;
}
// a welcome mat for the doors that open (PLACEHOLDER, drawn here)
STOOP3D.matGeo=new THREE.PlaneGeometry(0.9,0.3).rotateX(-Math.PI/2);
STOOP3D.matMat=(()=>{const c=document.createElement('canvas');c.width=180;c.height=60;const g=c.getContext('2d');g.fillStyle='#b5493f';g.fillRect(0,0,180,60);
  g.strokeStyle='#1a1a1a';g.lineWidth=5;g.strokeRect(3,3,174,54);g.fillStyle='#f3e3c3';g.font='bold 26px Georgia, serif';g.textAlign='center';g.fillText('HELLO',90,40);
  return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})})();
globalThis.STOOP3D=STOOP3D;
function stoopPoly(m){   // the region his drawn stoop covers on the card, in tile pixels: steps, cheek walls, and room for the knobs
  const S=m.bot-m.door, yk=m.door-0.75*S, B=m.bot+3;
  return [[m.cbL-5,B],[m.cbR+5,B],[m.cbR+5,m.ye-5],[m.e+15,yk],[m.e-9,yk],[m.e-9,m.door+1],[m.s+9,m.door+1],[m.s+9,yk],[m.s-15,yk],[m.cbL-5,m.ye-5]];
}
function stoopErase(img,T){
  if(!STOOP3D.on)return img;
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);
  for(const name in STOOP3D.meas){const t=T[name];if(!t)continue;const m=STOOP3D.meas[name];
    g.save();g.beginPath();stoopPoly(m).forEach(([x,y],i)=>i?g.lineTo(t[0]+x,t[1]+y):g.moveTo(t[0]+x,t[1]+y));g.closePath();g.clip();
    g.fillStyle='rgb('+m.wall.join(',')+')';g.fillRect(t[0],t[1],t[2],t[3]);
    // a little of the wall's mottle, so the patch isn't dead flat
    let sd=name.charCodeAt(2)*977+11;const rr=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};
    for(let i=0;i<260;i++){const v=rr()<0.5?-1:1;g.fillStyle='rgba('+(v>0?'255,240,220':'90,50,20')+','+(0.05+rr()*0.07).toFixed(3)+')';g.fillRect(t[0]+m.cbL-5+rr()*(m.cbR-m.cbL+10),t[1]+m.top-1.3*(m.bot-m.top)+rr()*2.4*(m.bot-m.top),4+rr()*10,2+rr()*4)}
    g.restore();}
  return c;
}
function buildStoops3D(lots,T){
  if(!STOOP3D.on)return;
  const pos=[],col=[],lpos=[],loth=[],lside=[],lw=[],knobs=[],shell=[];   // shell: the outline shells (rock style)
  const shade=(c,f)=>c.map(v=>Math.min(1,v/255*f));
  let sd=91;const rr=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};
  for(const L of lots){
    if(!L.fc||!L.stoop)continue;
    const q=L.fc.q.find(e=>e[1]===0&&e[3]===0&&!e[4]); if(!q)continue;
    const m=STOOP3D.meas[q[0]], t=T[q[0]]; if(!m||!t)continue;
    const k=L.fc.k/FC_S, Xx=L.nz, Xz=-L.nx, y0=H(L.x,L.z), fo=L.dep/2+0.07, D=STOOP3D.D, base=y0-0.06;
    // local (u along the front, n out from the wall, y up) to world
    const W=(u,n,y)=>[L.x+Xx*u+L.nx*(fo+n), y, L.z+Xz*u+L.nz*(fo+n)];
    const U=px=>(px-t[4])*k, Y=py=>y0+(t[3]-py)*k;
    const tread=m.tread, riser=shade(tread,0.86), side=shade(tread,0.76), top=shade(tread,1.0), front=shade(tread,0.9), slope=shade(tread,0.96);
    const SW=0.06;   // outline shell: how far it stands out from each solid (world units)
    const hexShell=(P8)=>{   // a closed six-sided solid from 8 corners [a0..a3 at the wall, b0..b3 at the front], pushed out by SW from its middle
      const c=[0,0,0];P8.forEach(p=>{c[0]+=p[0]/8;c[1]+=p[1]/8;c[2]+=p[2]/8});
      const sw=SW*(0.55+rr()*0.9);   /* owner: "thick and thin lines like rock had": each solid its own line weight, each corner a little off */
      const Q=P8.map(p=>{const u=(p[0]-c[0])*Xx+(p[2]-c[2])*Xz, n=(p[0]-c[0])*L.nx+(p[2]-c[2])*L.nz, dy=p[1]-c[1], j=()=>sw*(0.7+rr()*0.7);
        const su=Math.sign(u)*j(), sn=Math.sign(n)*j(), sy=Math.sign(dy)*j();return [p[0]+Xx*su+L.nx*sn, p[1]+sy, p[2]+Xz*su+L.nz*sn]});
      const [a0,a1,a2,a3,b0,b1,b2,b3]=Q, F=[[a0,a1,a2,a3],[b1,b0,b3,b2],[a1,b1,b2,a2],[b0,a0,a3,b3],[a3,a2,b2,b3],[a1,a0,b0,b1]];
      for(let [p,q,r,t] of F){   // each face wound to face outward, so only the shell's far side draws (back faces)
        const e1=[q[0]-p[0],q[1]-p[1],q[2]-p[2]], e2=[r[0]-p[0],r[1]-p[1],r[2]-p[2]], nn=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
        const fc=[(p[0]+r[0])/2-c[0],(p[1]+r[1])/2-c[1],(p[2]+r[2])/2-c[2]];
        if(nn[0]*fc[0]+nn[1]*fc[1]+nn[2]*fc[2]<0){const tmp=q;q=t;t=tmp}
        for(const v of [p,q,r,p,r,t])shell.push(...v)}};
    const quad=(a,b,c,d,cl)=>{for(const p of [a,b,c,a,c,d]){pos.push(...p);col.push(...cl)}};
    const edge=(a,b)=>{return;   // ROCK STYLE: no ink on the edges any more (kept for the old version)
      const len=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]), n=Math.max(1,Math.round(len/0.5)), w=STOOP3D.LW*k, j=w*0.07;
      let p0=a;
      for(let i=1;i<=n;i++){const f=i/n;let p1=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f];
        if(i<n)p1=[p1[0]+(rr()-0.5)*j,p1[1]+(rr()-0.5)*j,p1[2]+(rr()-0.5)*j];
        const ww=w*(0.93+rr()*0.14);
        for(const [P,O,sd2] of [[p0,p1,-1],[p0,p1,1],[p1,p0,1],[p0,p1,-1],[p1,p0,1],[p1,p0,-1]]){lpos.push(...P);loth.push(...O);lside.push(sd2);lw.push(ww)}
        p0=p1}};
    const box=(u0,u1,n0,n1,ya,yb)=>{   // a step: riser in front, tread on top; the back and the sides are hidden by the wall and the cheeks
      const A=W(u0,n1,ya),B=W(u1,n1,ya),C=W(u1,n1,yb),Dd=W(u0,n1,yb),E=W(u0,n0,yb),F=W(u1,n0,yb);
      quad(A,B,C,Dd,riser);quad(Dd,C,F,E,top);
      hexShell([W(u0,n0,ya),W(u1,n0,ya),W(u1,n0,yb),W(u0,n0,yb),W(u0,n1,ya),W(u1,n1,ya),W(u1,n1,yb),W(u0,n1,yb)]);
      edge(Dd,C);edge(A,B);};
    const S=m.bot-m.door, R=Math.max(3,m.n+2), Hs=Y(m.door)-y0, rh=Hs/R, lnd=0.22, td=(D-lnd)/(R-1);
    const us=U(m.s), ue=U(m.e);
    for(let i=0;i<R;i++)box(us,ue,0,D-i*td,i?base+i*rh:base,y0+(i+1)*rh);
    // the cheek walls: a sloped slab, half the stoop's height above the top step at the wall, wide and low at the front (his drawing's outline)
    const ytH=Y(m.door-0.55*S), yeH=Y(m.ye);
    for(const sg of [-1,1]){
      const ui=sg<0?us:ue, uo=U(sg<0?m.cbL:m.cbR), ut=ui+(uo-ui)*0.6;   // a slab that widens a little toward the sidewalk
      const a0=W(ui,0,base),a1=W(ut,0,base),a2=W(ut,0,ytH),a3=W(ui,0,ytH);       // at the wall
      const b0=W(ui,D,base),b1=W(uo,D,base),b2=W(uo,D,yeH),b3=W(ui,D,yeH);       // at the front
      quad(b0,b1,b2,b3,front);                                                    // front end
      quad(a3,a2,b2,b3,slope);                                                    // sloped top
      quad(a1,b1,b2,a2,side);                                                     // outer side
      quad(a0,b0,b3,a3,side);                                                     // inner side (above the steps)
      hexShell(sg<0?[a1,a0,a3,a2,b1,b0,b3,b2]:[a0,a1,a2,a3,b0,b1,b2,b3]);   // ROCK STYLE: its outline shell
      for(const [p,q2] of [[b0,b1],[b1,b2],[b2,b3],[b3,b0],[a3,b3],[a2,b2],[a1,b1],[a2,a3],[a2,a1]])edge(p,q2);
      if(m.knob){const r=m.knob*k, c=W((ui+ut)/2,0.14,ytH+r*0.85);knobs.push([c,r])}   // the knob on the side wall's top, where he drew one
    }
    // walking: the side walls stop the shoes; each step is a low block you jump onto (owner: "i should be able to jump up steps")
    {const ox=L.x+L.nx*(L.dep/2+FACE/2), oz=L.z+L.nz*(L.dep/2+FACE/2);
     for(let i=solids.length-1;i>=0;i--){const o=solids[i];if(o.hx!==undefined&&Math.abs(o.x-ox)<1e-6&&Math.abs(o.z-oz)<1e-6)solids.splice(i,1)}}   // the old flat areaway block
    const sbox=(u0,u1,n0,n1,h)=>{const c=W((u0+u1)/2,(n0+n1)/2,0), hu=Math.abs(u1-u0)/2, hn=Math.abs(n1-n0)/2;
      const o={x:c[0],z:c[2],hx:Math.abs(Xx)*hu+Math.abs(L.nx)*hn,hz:Math.abs(Xz)*hu+Math.abs(L.nz)*hn};if(h!==undefined){o.h=h;o.gy=y0}solids.push(o)};
    sbox(U(m.cbL),us,0,D);sbox(ue,U(m.cbR),0,D);
    for(let i=0;i<R;i++){const n1=D-i*td, n0=i<R-1?D-(i+1)*td:0;sbox(us,ue,n0,n1,(i+1)*rh)}
    const rec={x:L.x,z:L.z,nx:L.nx,nz:L.nz,Xx,Xz,fo,us,ue,D,td,rh,R,y0};
    const gk=(x,z)=>Math.floor(x/6)+','+Math.floor(z/6), cc0=W((us+ue)/2,D/2,0);
    for(const dx of [-1,0,1])for(const dz of [-1,0,1]){const k=gk(cc0[0]+dx*3,cc0[2]+dz*3);(STOOP3D.grid[k]=STOOP3D.grid[k]||new Set()).add(rec)}
    // only some front doors open: one house in about nine, chosen by its place, with a welcome mat on the landing
    if(globalThis.interiorAddDoor&&STOOP3D.open(L)){
      const dc=W((us+ue)/2,0,0), landY=y0+R*rh;
      const dm=new THREE.Mesh(new THREE.PlaneGeometry(0.9,1.7),new THREE.MeshBasicMaterial({visible:false}));
      const dp=W((us+ue)/2,0.02,landY+0.85);dm.position.set(dp[0],dp[1],dp[2]);dm.rotation.y=Math.atan2(L.nx,L.nz);scene.add(dm);
      const mat=new THREE.Mesh(STOOP3D.matGeo,STOOP3D.matMat);const mp=W((us+ue)/2,lnd*0.5,landY+0.012);mat.position.set(mp[0],mp[1],mp[2]);mat.rotation.y=Math.atan2(L.nx,L.nz);mat.userData.seeFlat=true;scene.add(mat);
      interiorAddDoor({x:dc[0],z:dc[2],nx:L.nx,nz:L.nz,hw:Math.min(0.6,(ue-us)/2),depth:lnd+0.15,y:landY,room:'parlour',variant:STOOP3D.nOpen%4,mesh:dm,lot:L});
      STOOP3D.nOpen++;
    }
    STOOP3D.n++;
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  const fm=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
  const mesh=new THREE.Mesh(g,fm);mesh.name='stoops3d';mesh.frustumCulled=false;scene.add(mesh);
  const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lpos,3));lg.setAttribute('other',new THREE.Float32BufferAttribute(loth,3));
  lg.setAttribute('side',new THREE.Float32BufferAttribute(lside,1));lg.setAttribute('lw',new THREE.Float32BufferAttribute(lw,1));
  const lm=new THREE.ShaderMaterial({fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{ink:{value:new THREE.Color(0x1a1a1a)}}]),
    vertexShader:`attribute vec3 other;attribute float side;attribute float lw;
      #include <fog_pars_vertex>
      void main(){vec4 a=modelViewMatrix*vec4(position,1.0);vec4 b=modelViewMatrix*vec4(other,1.0);
        vec3 d=normalize(b.xyz-a.xyz);vec3 tc=normalize(-a.xyz);vec3 off=normalize(cross(d,tc));
        a.xyz+=off*side*lw*0.5-d*lw*0.45+tc*lw*0.6;
        vec4 mvPosition=a;gl_Position=projectionMatrix*a;
        #include <fog_vertex>
      }`,
    fragmentShader:`uniform vec3 ink;
      #include <fog_pars_fragment>
      void main(){gl_FragColor=vec4(ink,1.0);
        #include <fog_fragment>
      }`,side:THREE.DoubleSide});
  const lines=new THREE.Mesh(lg,lm);lines.name='stoops3dInk';lines.frustumCulled=false;lines.userData.seeFlat=true;scene.add(lines);
  {const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(shell,3));   // ROCK STYLE: the outline shells, dark, back faces only
   const sm=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.BackSide}));sm.name='stoops3dOutline';sm.frustumCulled=false;scene.add(sm);STOOP3D.outline=sm}
  // the knobs: a cream ball each, with an ink rim as thick as his lines (a slightly larger black ball behind it)
  if(knobs.length){
    const kg=new THREE.SphereGeometry(1,18,12).toNonIndexed();{const nn=kg.attributes.normal,cl=[];for(let i=0;i<nn.count;i++){const k2=0.8+0.2*Math.max(0,nn.getY(i))+0.06*nn.getX(i);cl.push(k2,k2,k2)}kg.setAttribute('color',new THREE.Float32BufferAttribute(cl,3))}
    const km=new THREE.MeshBasicMaterial({color:0xf8f1e2,vertexColors:true}), hm=new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.BackSide});   // ROCK STYLE: the knob shaded, lighter on top
    const ki=new THREE.InstancedMesh(kg,km,knobs.length), hi=new THREE.InstancedMesh(kg,hm,knobs.length), M4=new THREE.Matrix4();
    knobs.forEach(([c,r],i)=>{ki.setMatrixAt(i,M4.makeScale(r,r,r).setPosition(c[0],c[1],c[2]));const rr2=r+0.035;hi.setMatrixAt(i,M4.makeScale(rr2,rr2,rr2).setPosition(c[0],c[1],c[2]))});
    for(const m of [ki,hi]){m.frustumCulled=false;m.userData.seeFlat=true;scene.add(m)}
    STOOP3D.knobs=knobs.length;
  }
  STOOP3D.mesh=mesh;STOOP3D.lines=lines;
  globalThis.STOOP_FIELD=stoopField;   // from now on the steps can be stood on
}
'''.replace('__MEAS__',json.dumps(MEAS))
rep("function bsLoad(cb){",js+"function bsLoad(cb){")
rep("  if(onPier(x,z))return PIER.y;","  if(globalThis.STOOP_FIELD){const st=STOOP_FIELD(x,z);if(st!==null)return Math.max(st,H(x,z)+lift)}   // STOOP 3D: standing on a step\n  if(onPier(x,z))return PIER.y;")
rep("const tex=new THREE.Texture(img); tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;",
    "const tex=new THREE.Texture(stoopErase(img,T)); tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;   // STOOP 3D: his drawn stoops painted out; the 3D ones stand in front")
rep("    window.BS_READY=true;\n","    buildStoops3D(lots.concat(EDGE_LOTS),T);   // STOOP 3D\n    window.BS_READY=true;\n")
open(dst,'w').write(s);print('stoops 3d in:',dst)
