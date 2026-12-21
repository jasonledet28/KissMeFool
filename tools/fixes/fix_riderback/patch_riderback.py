# Owner: "this is a bad back view riding a bike. bear's legs should be separated from bear so we can use the animated legs"
# A rider going away from the camera used to show the flat back drawing (legs drawn in, just bobbing). Now:
#  - his back drawing is CUT at the top of the gap between the legs (found in the drawing itself): the part above (back of the head,
#    back of the body, arms, a skirt or coat) becomes the back-body card. Only his pixels, cut; nothing is redrawn.
#  - below it, the rider's own rig legs and feet (the plain parts, the same from behind) do what they do from the front: pedal,
#    push the board or kick the scooter, and step down at a stop. Everything else of the rig is hidden.
#  - from behind the rider is in front of the vehicle's back drawing (seat and back wheel under it).
# Riders whose back drawing is a derived black silhouette (no traced back view) or has no gap between the legs keep the flat drawing.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
js=r'''
// ---- RIDER BACK (fix_riderback): his back drawing cut at the legs, over the rig's animated legs ----
function rideBackCut(S){
  if(S.bcut!==undefined)return S.bcut;
  S.bcut=false;
  const T=CH_CAST[S.ch]&&CH_CAST[S.ch].v[2];
  if(!T)return false;                                          // no traced back view (a derived silhouette): keep the flat drawing
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  x.lineJoin='round';x.lineCap='round';drawCharView(x,S.ch,2,0);
  const A=x.getImageData(0,0,256,256).data, op=(i,j)=>A[(j*256+i)*4+3]>90, lt=(i,j)=>{const o=(j*256+i)*4;return A[o+3]>90&&A[o]*0.3+A[o+1]*0.59+A[o+2]*0.11>110};
  // rows from the feet up: the legs are two light runs with a gap between (empty, or his ink between the legs); the top of that gap is where the body ends
  let bottom=-1;for(let j=255;j>=0&&bottom<0;j--)for(let i=0;i<256;i++)if(op(i,j)){bottom=j;break}
  if(bottom<0)return false;
  const runs=j=>{const r=[];let inn=false,s0=0;for(let i=0;i<256;i++){const o=lt(i,j);if(o&&!inn){inn=true;s0=i}else if(!o&&inn){inn=false;r.push([s0,i-1])}}if(inn)r.push([s0,255]);return r.filter(q=>q[1]-q[0]>=2)};
  let top=-1,gx=128;
  for(let j=bottom-3;j>bottom-140&&j>0;j--){const r=runs(j);
    if(r.length>=2){const k=r.reduce((b,q,i)=>i&&q[0]-r[i-1][1]>b.w?{w:q[0]-r[i-1][1],i}:b,{w:0,i:0});if(k.w>=2){top=j;gx=(r[k.i-1][1]+r[k.i][0])/2;continue}}
    if(top>0)break}
  if(top<0||bottom-top<12)return false;                        // no clear gap between the legs: keep the flat drawing
  const cut=top+1;                                             // keep the row above the gap: the body's own hem line
  const tex=skTexture(256,256,CHV_K,y=>{y.drawImage(c,0,0);y.clearRect(0,cut,256,256-cut)});
  const mat=skMat(tex);mat.depthWrite=false;
  const m=new THREE.Mesh(skGeo.person,mat);m.renderOrder=1;m.frustumCulled=false;
  const grp=new THREE.Group();grp.add(m);grp.visible=false;
  m.position.set(-(gx-128)/256*1.4,-S.gy/S.P,0.006);           // his drawing's feet line on the rig's ground, its leg gap on the rig's hips
  const legs=new Set();for(const l of S.legs)for(const n of [l.a,l.b,l.e])if(n)legs.add(n);
  S.bcut={grp,legs,cut,gx,top,bottom};
  return S.bcut;
}
// show the back-body card on the rider card, following the rig body; hide every rig part but the legs and feet
function rideBackShow(S,rider,B,z){
  const k=S.bcut;if(!k)return;
  if(k.grp.parent!==rider)rider.add(k.grp);
  k.grp.visible=true;k.grp.position.set(B.x/S.P,(S.gy-B.y)/S.P,z||0);k.grp.rotation.set(0,0,-B.r);
  // every rig part but the legs and feet folds to nothing (its quad's corners on one point); the next apply() puts them back
  const pos=S.pr.mesh.geometry.attributes.position.array;
  S.pr.order.forEach((n,i)=>{if(!k.legs.has(n))for(let c=0;c<12;c++)pos[i*12+c]=0});
  S.pr.mesh.geometry.attributes.position.needsUpdate=true;
  // on a bike the legs are drawn before the bike, so its rear wheel shows over them; the body card comes after both
  if(k.ro===undefined)k.ro=rider.renderOrder;
  rider.renderOrder=z?-1:k.ro;
}
function rideBackHide(S){const k=S.bcut;if(k&&k.grp){k.grp.visible=false;if(k.ro!==undefined&&k.grp.parent)k.grp.parent.renderOrder=k.ro}}
'''
rep("// the flat back drawing, for a rider going away from the camera (no back parts are cut)",js+"// the flat back drawing, for a rider going away from the camera (no back parts are cut)")
rep("function rideBack(S,rider,g,y,dist){","function rideBack(S,rider,g,y,dist){\n  rideBackHide(S);")
# bike
rep("  if(face<0){rideBack(S,rider,g,S.y0*(1-w)-0.0,b.dist);return true}\n  const side=face===0;\n  rideBegin(S,rider,g,side?-g.userData.body.scale.x*S.fw:1,!side);",
    "  const bk=face<0&&rideBackCut(S);   // RIDER BACK: his back drawing over the rig's legs\n  if(face<0&&!bk){rideBack(S,rider,g,S.y0*(1-w)-0.0,b.dist);return true}\n  const side=face===0;\n  rideBegin(S,rider,g,side?-g.userData.body.scale.x*S.fw:1,!side);   // from behind too: his legs behind the bike, the rear wheel between them")
rep("  rideEnd(S,dt,B,head,{near:talking,open:typeof talk!=='undefined'&&talk===S.ch,moving:v>0.05,flip:rider.scale.x,isFloat:false});\n  S.dbg=dbg; g.userData.bob=0;",
    "  rideEnd(S,dt,B,head,{near:talking,open:typeof talk!=='undefined'&&talk===S.ch,moving:v>0.05,flip:rider.scale.x,isFloat:false});\n  if(bk){rideBackShow(S,rider,B,0.082);dbg.view='back'}else rideBackHide(S);\n  S.dbg=dbg; g.userData.bob=0;")
# board / scooter (and skaters, who showed their front from behind)
rep("  if(!skate&&face<0){rideBack(S,rider,g,S.y0,r.dist||0);return true}",
    "  const bk=face<0&&rideBackCut(S);   // RIDER BACK\n  if(!skate&&face<0&&!bk){rideBack(S,rider,g,S.y0,r.dist||0);return true}")
rep("  rideBegin(S,rider,g,prof?-g.userData.body.scale.x*S.fw:1,!skate&&!side);",
    "  rideBegin(S,rider,g,prof?-g.userData.body.scale.x*S.fw:1,!skate&&!side&&!bk);")
rep("  rideEnd(S,dt,B,head,{near:false,open:false,moving,flip:rider.scale.x,isFloat:false});",
    "  rideEnd(S,dt,B,head,{near:false,open:false,moving,flip:rider.scale.x,isFloat:false});\n  if(bk)rideBackShow(S,rider,B);else rideBackHide(S);")
open(dst,'w').write(s); print('rider back views in:',dst)
