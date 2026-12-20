// ---- art pass round 2: the school, the church, the firehouse, the factory and one more brownstone, all from the owner's town sheet.
// R2 atlas: the school's long fronts and the church's walls are collages of his own P.S. 112 and church drawings (cut on plain wall and
// butted; tools/collage.py); the firehouse, factory and tall brownstone are whole drawings. One texture, one mesh, one draw call.
const R2_ATLAS_B64='@ATLAS@';
const R2_MAN=@MAN@;
const R2_CARDS=[], R2_LOTS=[], R2_STATS={cards:0,lots:0,h2:0};
// a flat card on a wall from A to B (left to right as seen from outside). The drawing's wall runs from pixel wl to wr and is laid on A..B;
// whatever the drawing has beyond its wall (a cornice end, a pot plant) hangs past the corner. uv = units per source pixel, vertically.
function r2Card(name,ax,az,bx,bz,y,uv,out,wl,wr){
  const t=R2_MAN.t[name], W=t.src_w, Hh=t.src_h; if(wl===undefined){wl=t.wall_l||0; wr=t.wall_r||W;}
  const len=Math.hypot(bx-ax,bz-az), dx=(bx-ax)/len, dz=(bz-az)/len, uh=len/(wr-wl), nx=-dz, nz=dx;
  const x0=ax-dx*wl*uh+nx*out, z0=az-dz*wl*uh+nz*out, x1=ax+dx*(W-wl)*uh+nx*out, z1=az+dz*(W-wl)*uh+nz*out;
  R2_CARDS.push({r:t.r,p:[[x0,y,z0],[x1,y,z1],[x1,y+Hh*uv,z1],[x0,y+Hh*uv,z0]]});
}
function r2Assign(lots){
  const T=R2_MAN.t, street=L=>L.z+L.nz*(L.dep/2+FACE+SWALK_W+RD_HALF_S);
  const rowsOn=(s,nz)=>lots.filter(L=>L.kind==='row'&&!L.ppw&&L.nx===0&&L.nz===nz&&Math.abs(street(L)-SZ[s])<0.2).sort((a,b)=>a.x-b.x);
  const set=(L,name)=>{ if(!L||L.r2) return; const t=T[name], k=L.fw/FC_FW; L.r2=name; L.fc={k,name:'r2_'+name,q:[]}; L.h=t.r[3]/FC_S*k;
    if(name==='h2'){ L.boxH=Math.max(L.boxH||0,t.wall/FC_S*k); R2_STATS.h2++; }
    else { L.boxH=(t.low-4)/FC_S*k; L.stoop=false; L.tint=0xf6d6a3; }     // no stoop at a firehouse or a factory; their side walls take the drawing's own wall colour
    R2_LOTS.push(L); R2_STATS.lots++; };
  set(rowsOn(2,1)[0],'fdny');       // the firehouse: Montgomery Place, north side, the first house off 7th Avenue
  set(rowsOn(5,1)[0],'factory');    // the factory: 3rd Street, north side at the 7th Avenue end, the map's southern edge
  // the town sheet's tall brownstone, on seven houses spread through the side streets
  const rows=lots.filter(L=>L.kind==='row'&&!L.ppw&&!L.r2);
  for(let j=0;j<7;j++) set(rows[Math.floor((j+0.5)*rows.length/7)],'h2');
}
function r2Start(lots){
  const a=new Image(); a.onload=()=>{
    const AW=R2_MAN.AW, AH=R2_MAN.AH, T=R2_MAN.t;
    const tex=new THREE.Texture(a); tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
    tex.minFilter=THREE.LinearMipmapLinearFilter; tex.magFilter=THREE.LinearFilter; tex.anisotropy=4; tex.needsUpdate=true;
    for(const L of R2_LOTS){
      const t=T[L.r2], k=L.fc.k/FC_S, Xx=L.nz, Xz=-L.nx, y0=H(L.x,L.z), d=L.dep/2+0.035, u0=-t.cx*k, u1=(t.r[2]-t.cx)*k, P=u=>[L.x+Xx*u+L.nx*d, L.z+Xz*u+L.nz*d];
      const [xa,za]=P(u0), [xb,zb]=P(u1);
      R2_CARDS.push({r:t.r,p:[[xa,y0,za],[xb,y0,zb],[xb,y0+t.r[3]*k,zb],[xa,y0+t.r[3]*k,za]]});
    }
    const pos=[], uv=[], idx=[];
    for(const c of R2_CARDS){
      const [x,y,w,h]=c.r, i=pos.length/3, ua=x/AW, ub=(x+w)/AW, va=1-(y+h)/AH, vb=1-y/AH;
      for(const p of c.p) pos.push(p[0],p[1],p[2]);
      uv.push(ua,va,ub,va,ub,vb,ua,vb); idx.push(i,i+1,i+2,i,i+2,i+3); R2_STATS.cards++;
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
    const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,transparent:false,alphaTest:0.5}));
    mesh.name='r2Cards'; mesh.frustumCulled=false; scene.add(mesh); globalThis.R2_MESH=mesh; globalThis.R2_STATS=R2_STATS; window.R2_READY=true;
  }; a.src='data:image/webp;base64,'+R2_ATLAS_B64;
}
