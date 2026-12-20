// the P.S. 112 school (art pass round 2): one brick block on the old footprint. Its four walls are the owner's P.S. 112 drawing made
// long: the drawing's middle (doors, name board, flag) stands at the entrance on Montgomery Place, and its own window bays repeat to
// both ends; the rear and the two ends are the same bays without the doors. Collision is the two solids it always had.
{
  const ys=Math.min(H(SCH_X0,SCH_Z0),H(SCH_X1,SCH_Z0),H(SCH_X0,SCH_Z1),H(SCH_X1,SCH_Z1))-0.02;   // the lowest corner, so the base never floats
  const gymW=10, gx=SCH_X0+gymW/2, cx0=SCH_X0+gymW, cW=SCH_X1-cx0, cx=cx0+cW/2;
  const t=R2_MAN.t.sch_front, uv=(SCH_X1-SCH_X0)/(t.wall_r-t.wall_l), yb=H(SCH_CX,SCH_Z0), top=yb+t.wall_top*uv;
  boxes.push({x:SCH_CX,y:ys,z:SCH_CZ,w:SCH_X1-SCH_X0,h:top-0.1-ys,d:SCH_Z1-SCH_Z0,c:0xeaab68});   // the drawing's brick
  solids.push({x:gx,z:SCH_CZ,hx:gymW/2+0.05,hz:SCH_W/2+0.05});
  solids.push({x:cx,z:SCH_CZ,hx:cW/2+0.05,hz:SCH_W/2+0.05});
  r2Card('sch_front',SCH_X1,SCH_Z0,SCH_X0,SCH_Z0,yb,uv,0.04);
  r2Card('sch_rear', SCH_X0,SCH_Z1,SCH_X1,SCH_Z1,yb,uv,0.04);
  r2Card('sch_side', SCH_X0,SCH_Z0,SCH_X0,SCH_Z1,yb,uv,0.04);
  r2Card('sch_side', SCH_X1,SCH_Z1,SCH_X1,SCH_Z0,yb,uv,0.04);
  globalThis.R2_SCHOOL={yb,top,uv};
}
// the church (art pass round 2): the owner's church drawing, three times: a tall nave in the middle of the Garfield front and a small
// chapel-front on each side of it, each a hall with a pitched roof running back over the old footprint. The long side walls are his wall
// and pointed window repeated; the band of nave wall above the side roofs is his plain wall with his oval window set in. The roofs are
// flat slate (the colour of his mansard roof) with ink edges: the only part that is not his drawing. Collision is the old single solid.
{
  const cw=CH_X1-CH_X0, cd=CH_Z1-CH_Z0, t=R2_MAN.t.ch_front, px=t.wall_r-t.wall_l;
  const NW=cw/2, AWd=cw/4, uN=NW/px, uA=AWd/px;
  const g=Math.min(H(CH_X0,CH_Z0),H(CH_X1,CH_Z0),H(CH_X0,CH_Z1),H(CH_X1,CH_Z1))-0.02;
  const WALL=0xf6d6a3, ROOF=0x6d7f77;
  // each hall stands on the ground at its own door, so the three step down Garfield Place's slope with the sidewalk
  const hall=(xc,w,u)=>{
    const yb=H(xc,CH_Z1+FACE), eave=yb+(t.eave-5)*u, ridge=yb+(t.peak-6)*u, x0=xc-w/2, x1=xc+w/2;
    boxes.push({x:xc,y:g,z:CH_CZ,w,h:eave-g,d:cd,c:WALL});
    const v=[x0,eave,CH_Z0, x1,eave,CH_Z0, xc,ridge,CH_Z0, x0,eave,CH_Z1, x1,eave,CH_Z1, xc,ridge,CH_Z1];
    const rg=new THREE.BufferGeometry(); rg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    rg.setIndex([0,2,1, 3,4,5, 0,3,5, 0,5,2, 1,2,5, 1,5,4]);
    scene.add(new THREE.Mesh(rg,new THREE.MeshBasicMaterial({color:ROOF,side:THREE.DoubleSide})));
    const P=i=>[v[3*i],v[3*i+1],v[3*i+2]];
    for(const [a,b] of [[2,5],[0,3],[1,4],[0,2],[2,1],[3,5],[5,4]]) pushStroke(edgePos,P(a),P(b));
    r2Card('ch_front',x0,CH_Z1,x1,CH_Z1,yb,u,w>AWd?0.07:0.04);     // the Garfield front
    r2Card('ch_front',x1,CH_Z0,x0,CH_Z0,yb,u,w>AWd?0.07:0.04);     // the back
    return {yb,eave};
  };
  const N=hall(CH_CX,NW,uN), Wa=hall(CH_X0+AWd/2,AWd,uA), Ea=hall(CH_X1-AWd/2,AWd,uA);
  const s=R2_MAN.t.ch_side, c=R2_MAN.t.ch_clere;
  r2Card('ch_side',CH_X0,CH_Z0,CH_X0,CH_Z1,Wa.yb,(Wa.eave-Wa.yb+0.03)/s.src_h,0.04,12,s.src_w-10);     // the 8th Avenue side
  r2Card('ch_side',CH_X1,CH_Z1,CH_X1,CH_Z0,Ea.yb,(Ea.eave-Ea.yb+0.03)/s.src_h,0.04,12,s.src_w-10);
  r2Card('ch_clere',CH_CX-NW/2,CH_Z0,CH_CX-NW/2,CH_Z1,Wa.eave-0.05,(N.eave-Wa.eave+0.08)/c.src_h,0.04,0,c.src_w);   // the nave wall above the side roofs
  r2Card('ch_clere',CH_CX+NW/2,CH_Z1,CH_CX+NW/2,CH_Z0,Ea.eave-0.05,(N.eave-Ea.eave+0.08)/c.src_h,0.04,0,c.src_w);
}

