let BS_MAN=BS_MAN_JSON, BS_TEX={};
// ---- facade cards (art pass). Every building front is the owner's own drawing, cut whole from his two sheets (the brownstone
// sheet and the town sheet) into one atlas. Nothing is composed pixel by pixel any more: no recoloured wall, no filled-in patch.
// A front is a short stack of flat quads that sample the atlas:
//   row      one whole brownstone drawing (the tile of the lot's crown, so the lot keeps the height it had)
//   flat     a brownstone drawing with its own top window floor repeated until the wall reaches the building's height
//   elev     the town sheet's fire-escape flat or its water-tower apartment, its own middle floor repeated the same way
//   shop     a whole shop drawing from the town sheet, standing in front of a brownstone's upper floors and crown
// A tile is [x, y, w, h, wall centre x, wall top, lowest roof point, slice from, slice to] in atlas pixels (heights are pixels above the foot).
// All cards share one texture and one mesh: one draw call. Each lot draws its own seeded generator, never the shared rnd().
const FC_S=55, FC_FW=4.3;
const FC_ROW_TILE=tid=>'b'+String(tid).padStart(2,'0');
const FC_TALL=['b01','b06','b07','b08','b11','b12','b15','b16'];   // the brownstones whose top floor lies between two plain bands of wall
const FC_SHOPS=['bodega','pizza','laundro','barber','deli','gallery','records','plants','books'];
const FC_SHOP_BACK=true;    // a shop lot shows upper floors and a crown behind its shop drawing (the sheet's shops are one or two storeys; the lots are four)
const FC_STATS={row:0,flat:0,elev:0,shop:0,quads:0,adjRepeats:0,raised:0,maxRaise:0};
function fcAssign(lots){
  const T=BS_MAN.t;
  for(const L of lots){
    if(!L.bs) continue;
    const k=L.fw/FC_FW, name=FC_ROW_TILE(L.bs.tile), t=T[name];
    L.fc={k,name,q:[[name,0,t[3],0,0]]};
    L.h=t[3]/FC_S*k;                                             // the lot stands the drawing's own roofline
    L.boxH=Math.max(BS_WALL_TOP[L.bs.crown.tid], t[5]/FC_S*k);   // the side walls never drop below where they stood
    FC_STATS.row++;
  }
  // the avenue buildings, in order along each avenue front
  const av=[]; lots.forEach((L,i)=>{ if(L.kind!=='row') av.push({L,i}); });
  av.sort((a,b)=>(a.L.nx-b.L.nx)||(a.L.x-b.L.x)||(a.L.z-b.L.z));
  let prev=null;
  for(const o of av){
    const L=o.L, r=bsRng(BS_SEED*1000003+o.i*7919+101), k=L.fw/FC_FW, need=L.h/k*FC_S;   // the wall must reach this many tile pixels
    if(prev && !(prev.L.nx===L.nx && Math.abs(prev.L.x-L.x)<0.01 && Math.abs(L.z-prev.L.z-(L.fw+prev.L.fw)/2)<0.05)) prev=null;
    const pf=prev?prev.L.fc:null, from=(arr,no)=>{const c=arr.filter(n=>n!==no); return c[Math.floor(r()*c.length)];};
    const fc={k,q:[]};
    if(L.kind==='shop' && FC_SHOP_BACK){
      const corner=L.corner&&r()<0.6;
      fc.shop=from(corner?['bodega','deli']:FC_SHOPS, pf&&pf.shop); if(pf&&fc.shop===pf.shop) fc.shop=from(FC_SHOPS,pf.shop);
      fc.name=from(FC_TALL, pf&&pf.name);
      const b=T[fc.name], s=T[fc.shop], sl=b[8]-b[7], yc=need-(b[5]-b[8]);   // the crown sits so the wall top is the building's own height
      fc.q.push([fc.name,b[8],b[3],yc,0]);
      for(let y=yc-sl; y+sl>s[6]-14; y-=sl){ const cut=Math.max(0,-y); fc.q.push([fc.name,b[7]+cut,b[8],y+cut,0]); }
      fc.q.push([fc.shop,0,s[3],0,1]);
      L.boxH=L.h; FC_STATS.shop++;
    } else {
      let name;
      if(L.kind==='elev'){ name=L.wt?'apt':'fire'; if(pf&&pf.name===name) name=(name==='apt'?'fire':'apt'); }
      else {
        // a flat: the brownstones whose wall, with whole floors added, ends least above the building's height
        const c=FC_TALL.filter(n=>!(pf&&pf.name===n)).map(n=>{const b=T[n], sl=b[8]-b[7], kk=Math.max(0,Math.ceil((need-b[5])/sl)); return {n,over:b[5]+kk*sl-need};});
        c.sort((a,b)=>a.over-b.over); name=c[Math.floor(r()*Math.min(4,c.length))].n;
      }
      const b=T[name], sl=b[8]-b[7], kk=Math.max(0,Math.ceil((need-b[5])/sl));
      fc.name=name; fc.q.push([name,0,b[8],0,0]);
      for(let j=0;j<kk;j++) fc.q.push([name,b[7],b[8],b[8]+j*sl,0]);
      fc.q.push([name,b[8],b[3],b[8]+kk*sl,0]);
      L.boxH=Math.max(L.h,(b[5]+kk*sl)/FC_S*k);
      if(L.boxH>L.h+1e-6){ FC_STATS.raised++; FC_STATS.maxRaise=Math.max(FC_STATS.maxRaise,L.boxH-L.h); }
      FC_STATS[L.kind==='elev'?'elev':'flat']++;
    }
    if(pf && pf.name===fc.name && pf.shop===fc.shop) FC_STATS.adjRepeats++;
    L.fc=fc; prev=o;
  }
}
function bsLoad(cb){
  const a=new Image(); a.onload=()=>{ BS_STATS.atlasReady=true; cb(a); }; a.src='data:image/webp;base64,'+BS_ATLAS_B64;
}
function bsStart(lots){
  bsLoad(img=>{
    const T=BS_MAN.t, AW=BS_MAN.AW, AH=BS_MAN.AH;
    const tex=new THREE.Texture(img); tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
    tex.minFilter=THREE.LinearMipmapLinearFilter; tex.magFilter=THREE.LinearFilter; tex.anisotropy=4; tex.needsUpdate=true;
    BS_TEX.atlas=tex;
    const pos=[], uv=[], idx=[];
    const par=new Map();   // neighbours alternate between two depths, so a plant or cornice that overhangs the next lot never fights its card
    for(const L of lots){
      if(!L.fc) continue;
      const key=L.nx+'|'+L.nz+'|'+(L.nx?L.x:L.z).toFixed(2), n=(par.get(key)||0)+1; par.set(key,n);
      const Xx=L.nz, Xz=-L.nx, y0=H(L.x,L.z), k=L.fc.k/FC_S, fo=L.dep/2+0.02+(n%2)*0.03;
      for(const [name,a,b,yb,layer] of L.fc.q){
        const t=T[name], d=fo+layer*0.07;
        const u0=-t[4]*k, u1=(t[2]-t[4])*k, ya=y0+yb*k, yt=y0+(yb+b-a)*k;
        // half a texel in from a cut inside a drawing, so a slice never samples the row beyond it
        const va=1-(t[1]+t[3]-a-(a>0?0.5:0))/AH, vb=1-(t[1]+t[3]-b+(b<t[3]?0.5:0))/AH, ua=t[0]/AW, ub=(t[0]+t[2])/AW;
        const i=pos.length/3;
        for(const [u,y,uu,vv] of [[u0,ya,ua,va],[u1,ya,ub,va],[u1,yt,ub,vb],[u0,yt,ua,vb]]){
          pos.push(L.x+Xx*u+L.nx*d, y, L.z+Xz*u+L.nz*d); uv.push(uu,vv);
        }
        idx.push(i,i+1,i+2,i,i+2,i+3); FC_STATS.quads++;
      }
      BS_STATS.textured++;
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx);
    const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide,transparent:false,alphaTest:0.5}));   // opaque cut-out: drawn before any faded box, so the front never vanishes
    mesh.name='facadeCards'; mesh.frustumCulled=false;
    scene.add(mesh); globalThis.FC_MESH=mesh; globalThis.FC_STATS=FC_STATS;
    window.BS_READY=true;
  });
}
