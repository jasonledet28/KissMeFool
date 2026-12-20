// ---- art pass round 3: the town's three blank edges get a backdrop row, one lot deep, built like the rest of the town from the owner's
// whole drawings: brownstones north of Carroll Street and south of 3rd Street (7th to 8th Avenue), shops with houses above them along the
// west side of 7th Avenue. Three plots are left open for later features, each with a second row set back behind it so no blank paper
// shows through. These lots are kept out of `lots` (nothing else in the town moves, and no shared random draw is used); their cards join
// the facade mesh, their boxes the box mesh, and each is a solid.
const EDGE_LOTS=[], EDGE_PLOTS=[], EDGE_STATS={row:0,shop:0,back:0};
{
  const T=BS_MAN.t, RED=[1,4,6,8,10,13,15,16,17], DEEP=16;
  const xW=WX0-FACE, zN=PARK_ZN-FACE, zS=PARK_Z1+FACE;          // the three front lines: west of 7th Ave, north of Carroll, south of 3rd
  const tintOf=name=>RED.includes(+name.slice(1))?0xd9915f:0xf7daad;
  let seedN=0;
  // one run of lots: its front goes from a to b along x (nz!==0) or along z (nx!==0), at the line c, facing (nx,nz)
  const run=(kind,a,b,c,nx,nz,back)=>{
    const len=b-a; if(len<3) return; const n=Math.max(1,Math.round(len/ROW_FW)), bw=len/n; let prev=null;
    for(let i=0;i<n;i++){
      const r=bsRng(BS_SEED*7919+(++seedN)*104729), u=a+bw*(i+0.5), k=bw/FC_FW, dep=ROW_D;
      const L={kind,nx,nz,fx:nz?1:0,fz:nx?1:0,fw:bw,dep,x:nx?c-nx*dep/2:u,z:nz?c-nz*dep/2:u,w:nx?dep:bw,d:nx?bw:dep,edge:true};
      const from=(arr,no)=>{const q=arr.filter(v=>v!==no); return q[Math.floor(r()*q.length)];};
      if(kind==='shop'){
        const name=from(FC_TALL,prev&&prev.name), shop=from(FC_SHOPS,prev&&prev.shop), bq=T[name], s=T[shop], need=HT[4]/k*FC_S, sl=bq[8]-bq[7], yc=need-(bq[5]-bq[8]);
        L.fc={k,name,shop,q:[[name,bq[8],bq[3],yc,0]]};
        for(let y=yc-sl; y+sl>s[6]-14; y-=sl){ const cut=Math.max(0,-y); L.fc.q.push([name,bq[7]+cut,bq[8],y+cut,0]); }
        L.fc.q.push([shop,0,s[3],0,1]); L.h=L.boxH=HT[4]; L.tint=tintOf(name); EDGE_STATS.shop++;
      } else {
        const ids=[]; for(let q=1;q<=17;q++) if(!(prev&&prev.name===FC_ROW_TILE(q))) ids.push(q);
        const name=FC_ROW_TILE(ids[Math.floor(r()*ids.length)]), t=T[name];
        L.fc={k,name,q:[[name,0,t[3],0,0]]}; L.h=t[3]/FC_S*k; L.boxH=t[5]/FC_S*k; L.tint=tintOf(name); L.stoop=true; EDGE_STATS[back?'back':'row']++;
      }
      prev=L.fc; EDGE_LOTS.push(L);
    }
  };
  // a row with one open plot in it: lots from a to p0 and from p1 to b, and a second row DEEP back from the sidewalk behind the plot
  const edge=(kind,a,b,c,nx,nz,p0,p1,plot)=>{
    run(kind,a,p0,c,nx,nz); run(kind,p1,b,c,nx,nz);
    const sg=nx||nz, cb=c+sg*FACE-sg*DEEP;                       // the sidewalk's outer edge, then DEEP back from it
    run('row',p0-2*ROW_FW,p1+2*ROW_FW,cb,nx,nz,true);
    const c0=c+sg*FACE, lo=Math.min(c0,cb), hi=Math.max(c0,cb);
    EDGE_PLOTS.push(Object.assign(plot,nx?{x0:lo,x1:hi,z0:p0,z1:p1,alongZ:true,street:c0}:{x0:p0,x1:p1,z0:lo,z1:hi,alongZ:false,street:c0}));
    // the two slots beside the plot, between the neighbours' backs and the second row: closed to the scribble
    const m=(c-sg*ROW_D+cb)/2, h=Math.abs(c-sg*ROW_D-cb)/2;
    for(const q of [p0,p1]) solids.push(nx?{x:m,z:q,hx:h,hz:0.12}:{x:q,z:m,hx:0.12,hz:h});
  };
  const midB=(AVE[0]+AVE[1])/2;
  edge('row', xW,PARK_XW,zN, 0, 1, AVE[1]-12,AVE[1]+12, {name:'garden',ground:'grass',fence:'f01'});     // north of Carroll: a garden plot facing the end of 8th Avenue
  edge('row', xW,CEM_X0_E,zS, 0,-1, midB-15,midB+15,     {name:'skate', ground:'pave', fence:'f07'});     // south of 3rd: the skate plot, mid-block
  edge('shop',zN,zS,xW,        1, 0, SZ[2]-10,SZ[2]+10,   {name:'spare', ground:'pave', fence:'f06'});     // west of 7th: a spare plot facing the end of Montgomery Place
  for(const L of EDGE_LOTS){
    const y0=H(L.x,L.z); let g=Infinity;
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1],[0,-1],[0,1],[-1,0],[1,0]]) g=Math.min(g,H(L.x+u*L.w/2,L.z+v*L.d/2));
    boxes.push({x:L.x,y:y0,z:L.z,w:L.w,h:L.boxH,d:L.d,c:L.tint});
    if(g<y0-0.01) boxes.push({x:L.x,y:g,z:L.z,w:L.w,h:y0-g,d:L.d,c:L.tint});
    solids.push({x:L.x,z:L.z,hx:L.w/2+0.05,hz:L.d/2+0.05});
    if(L.stoop){ const sx=L.x+L.nx*(L.dep/2+FACE/2), sz=L.z+L.nz*(L.dep/2+FACE/2);
      solids.push({x:sx,z:sz,hx:(1.6*Math.abs(L.fx)+FACE*Math.abs(L.nx))/2,hz:(1.6*Math.abs(L.fz)+FACE*Math.abs(L.nz))/2}); }
  }
  // behind the north row, the park's grass is fenced off at the row's east end, so nobody walks round the back of the row
  solids.push({x:PARK_XW,z:(zN-ROW_D+PARK_Z0)/2,hx:0.12,hz:(zN-ROW_D-PARK_Z0)/2});
  globalThis.EDGE_LOTS=EDGE_LOTS; globalThis.EDGE_PLOTS=EDGE_PLOTS; globalThis.EDGE_STATS=EDGE_STATS;
}
