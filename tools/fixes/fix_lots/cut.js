
/* ---- fix_lots: gaps in the long avenue fronts (owner, 22 Dec 2026: "the long avenue streets are dense with buildings... we need some
   open lots, some playgrounds, a construction site"). The lots are cut out here, after every lot has drawn its random numbers, so the
   rest of the town keeps its look; their boxes and solids go with them. What fills each gap is built later (fix_lots/fill.js). */
const GAP_DEFS=[
  {kind:'build', x:-50, zs:[16.4,21.1,25.7]},     // 8th Ave, west side, Montgomery Pl to 1st St: a construction site
  {kind:'play',  x:-24, zs:[63.2,67.8,72.4]},     // 8th Ave, east side, 2nd St to 3rd St: a playground
  {kind:'open',  x:-50, zs:[-30.3,-25.7]},        // 8th Ave, west side, Garfield Pl to Montgomery Pl: an empty lot
  {kind:'garden',x:-24, zs:[114.6,119.2]}         // 8th Ave, east side, south of 3rd St: a community garden
];
const GAPS=[];
for(const G of GAP_DEFS){
  const ls=lots.filter(L=>L.apt&&!(L.fc&&L.fc.shop)&&Math.abs(L.x-G.x)<4&&G.zs.some(z=>Math.abs(L.z-z)<0.8));
  if(!ls.length)continue;
  const nx=ls[0].nx, nz=ls[0].nz;
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
  for(const L of ls){x0=Math.min(x0,L.x-L.w/2);x1=Math.max(x1,L.x+L.w/2);z0=Math.min(z0,L.z-L.d/2);z1=Math.max(z1,L.z+L.d/2)}
  const front=nx>0?x1:nx<0?x0:(nz>0?z1:z0);
  // what goes: everything standing on the lots and in their areaway, out to the sidewalk's inner edge
  const ex0=nx<0?x0-FACE-0.05:x0-0.05, ex1=nx>0?x1+FACE+0.05:x1+0.05;
  const inR=(x,z)=>x>ex0&&x<ex1&&z>z0-0.05&&z<z1+0.05;
  for(let i=boxes.length-1;i>=0;i--)if(inR(boxes[i].x,boxes[i].z))boxes.splice(i,1);
  for(let i=solids.length-1;i>=0;i--)if(inR(solids[i].x,solids[i].z))solids.splice(i,1);
  for(const L of ls){const k=lots.indexOf(L);if(k>=0)lots.splice(k,1)}
  GAPS.push({kind:G.kind,x0,x1,z0,z1,nx,nz,front,n:ls.length});
}
globalThis.GAPS=GAPS;
