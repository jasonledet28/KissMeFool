// ==== ENV broad pass: ground for the blank zones, the sheet fences, the sheet street signs ====
// Ground: existing treatments only. 'pave' is the sidewalk stipple (sidewalkMat) with no joints; 'grass' is the park's grass (grassTex),
// laid out with the park sheet's own texture mapping so it runs on from the park with no seam. Every sheet registers as ground.
const ENV_G={pave:{p:[],uv:[],i:[]},grass:{p:[],uv:[],i:[]}};
const envRect=(kind,x0,x1,z0,z1,lift,step)=>{
  if(x1-x0<0.01||z1-z0<0.01)return;
  const st=step||1.5, nx=Math.max(1,Math.round((x1-x0)/st)), nz=Math.max(1,Math.round((z1-z0)/st)), B=ENV_G[kind], base=B.p.length/3;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const x=x0+(x1-x0)*i/nx, z=z0+(z1-z0)*j/nz;
    B.p.push(x,H(x,z)+lift,z);
    if(kind==='pave')B.uv.push(x/3,z/3); else B.uv.push((x-PARK_X0)/PARK_W,(PARK_Z1-z)/(PARK_Z1-PARK_Z0));
  }
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=base+j*(nx+1)+i;B.i.push(a,a+nx+1,a+1, a+1,a+nx+1,a+nx+2)}
  groundLifts.push({x0,x1,z0,z1,lift});
};
const ENV_YARD_LIFT=0.05;                                   // yards sit at the park's grass height, so the PPW back yards meet the park level
const ENV_CEM_X0=AVE[1]+RD_HALF_A+SWALK_W, ENV_CEM_X1=AVE[2]-RD_HALF_A-SWALK_W, ENV_CEM_CX=(ENV_CEM_X0+ENV_CEM_X1)/2, ENV_CEM_Z=GZ1+12;
const ENV_SCH_DOOR_X=SCH_X0+10+(SCH_X1-SCH_X0-10)/2;       // the school's entrance (the classroom block's centre)
let ENV_SCH_GX0=SCH_X0, ENV_SCH_GX1=SCH_X1;                 // the school yard: the gap the school leaves in its block's rows
{
  for(let a=0;a<AVE.length-1;a++)for(let s=0;s<SZ.length-1;s++){
    const xw=AVE[a]+RD_HALF_A+SWALK_W, xe=AVE[a+1]-RD_HALF_A-SWALK_W, zi0=SZ[s]+RD_HALF_S+SWALK_W, zi1=SZ[s+1]-RD_HALF_S-SWALK_W;
    // the areaway: a paved band, FACE wide, inside the sidewalk ring, level with the sidewalk
    envRect('pave',xw,xe,zi0,zi0+FACE,SWALK_LIFT); envRect('pave',xw,xe,zi1-FACE,zi1,SWALK_LIFT);
    envRect('pave',xw,xw+FACE,zi0+FACE,zi1-FACE,SWALK_LIFT); envRect('pave',xe-FACE,xe,zi0+FACE,zi1-FACE,SWALK_LIFT);
    const hasSchool=SCH_CX>xw&&SCH_CX<xe&&SCH_CZ>zi0&&SCH_CZ<zi1;
    if(hasSchool){
      // the school yard is paved from sidewalk to sidewalk, across the gap in the rows; grass yards on either side of it
      let g0=xw+FACE, g1=xe-FACE;
      for(const L of lots){ if(L.z<zi0||L.z>zi1||L.x<xw||L.x>xe)continue;
        if(L.x<SCH_X0)g0=Math.max(g0,L.x+L.w/2); if(L.x>SCH_X1)g1=Math.min(g1,L.x-L.w/2); }
      ENV_SCH_GX0=g0; ENV_SCH_GX1=g1;
      envRect('grass',xw+FACE,g0,zi0+FACE,zi1-FACE,ENV_YARD_LIFT); envRect('grass',g1,xe-FACE,zi0+FACE,zi1-FACE,ENV_YARD_LIFT);
      envRect('pave',g0,g1,zi0+FACE,zi1-FACE,SWALK_LIFT);
    } else envRect('grass',xw+FACE,xe-FACE,zi0+FACE,zi1-FACE,ENV_YARD_LIFT);   // the yards: grass under and behind the houses
    // the Prospect Park West lots: areaway band in front, grass from there back to the park fence (the back yards)
    envRect('pave',PARK_XW,PARK_XW+FACE,zi0,zi1,SWALK_LIFT);
    envRect('grass',PARK_XW+FACE,PARK_X0,zi0,zi1,ENV_YARD_LIFT);
  }
  // the park's edges: the grass runs on past the old edge to the fog, east, north and south
  envRect('grass',PARK_X1,PARK_X1+150,PARK_Z0-100,PARK_Z1+120,0.05,4);
  envRect('grass',PARK_XW,PARK_X1,PARK_Z0-100,PARK_Z0,0.05,4);
  envRect('grass',ENV_CEM_X1,PARK_X1,PARK_Z1,PARK_Z1+120,0.05,4);
  // between 3rd Street's south sidewalk and the cemetery fence: grass verges, and a paved forecourt the width of the gate opening
  envRect('grass',ENV_CEM_X0,ENV_CEM_CX-6.5,PARK_Z1,ENV_CEM_Z,0.03); envRect('grass',ENV_CEM_CX+6.5,ENV_CEM_X1,PARK_Z1,ENV_CEM_Z,0.03);
  envRect('pave',ENV_CEM_CX-6.5,ENV_CEM_CX+6.5,PARK_Z1,ENV_CEM_Z,SWALK_LIFT);
  for(const [kind,mat] of [['pave',sidewalkMat],['grass',new THREE.MeshBasicMaterial({map:grassTex})]]){
    const B=ENV_G[kind], g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(B.uv,2)); g.setIndex(B.i);
    scene.add(new THREE.Mesh(g,mat));
  }
  // ink tufts on the new grass near where the scribble can go (the far grass is left plain: it is in the fog)
  grassTufts({name:'parkEast',seed:3331,x0:PARK_X1,x1:PARK_X1+30,z0:PARK_Z0-30,z1:PARK_Z1+30,perSq:GRASS_TUFT_DENSITY,lift:0.055,keep:()=>true});
  grassTufts({name:'parkNorth',seed:3332,x0:PARK_XW+0.6,x1:PARK_X1,z0:PARK_Z0-30,z1:PARK_Z0,perSq:GRASS_TUFT_DENSITY,lift:0.055,keep:()=>true});
  grassTufts({name:'parkSouth',seed:3333,x0:ENV_CEM_X1+0.6,x1:PARK_X1,z0:PARK_Z1+0.4,z1:PARK_Z1+30,perSq:GRASS_TUFT_DENSITY,lift:0.055,keep:()=>true});
}
globalThis.ENV_STATS={fence:{},sign:{},signMoved:0,signLost:0};

// ---- sheet fences (owner's fence sheet, cut 1:1 in /tmp/map/agent_fences_signs/fences). The same card method as the park-edge fence:
// one upright quad per whole panel, at the shared scale of 0.64/189 units a sheet pixel, sheared to the slope. A panel is never
// stretched or cut: a span takes as many whole panels as fit, centred, and what is left over stays open.
const ENV_FS=0.64/189;
const ENV_FENCE=/*ENV_FENCE_DATA*/null;
const ENV_FBUF={};
const envFenceSpan=(key,ax,az,bx,bz)=>{
  const F=ENV_FENCE[key], W=F.w*ENV_FS, Hh=F.h*ENV_FS, L=Math.hypot(bx-ax,bz-az), n=Math.floor((L+1e-6)/W);
  if(n<1)return 0;
  const ux=(bx-ax)/L, uz=(bz-az)/L, o=(L-n*W)/2, B=ENV_FBUF[key]||(ENV_FBUF[key]={p:[],uv:[],i:[]});
  for(let k=0;k<n;k++){
    const x0=ax+ux*(o+k*W), z0=az+uz*(o+k*W), x1=x0+ux*W, z1=z0+uz*W, b=B.p.length/3;
    const y0=H(x0,z0)+SWALK_LIFT-0.005, y1=H(x1,z1)+SWALK_LIFT-0.005;
    B.p.push(x0,y0,z0, x1,y1,z1, x1,y1+Hh,z1, x0,y0+Hh,z0); B.uv.push(0,0, 1,0, 1,1, 0,1); B.i.push(b,b+1,b+2, b,b+2,b+3);
    // solid, as a close row of small round posts: nobody walks through a panel, and (as with lamp posts and trunks) the camera is not
    // pushed in by a fence that is lower than it sits
    {const m=Math.ceil(W/0.2);for(let q=0;q<m;q++){const f=(q+0.5)/m;solids.push({x:x0+ux*W*f,z:z0+uz*W*f,r:0.11})}}
  }
  ENV_STATS.fence[key]=(ENV_STATS.fence[key]||0)+n;
  return n;
};
{
  // which fence a lot takes (the cut sheet's README proposal): brown rowhouse 01, brick rowhouse 05, about one in four the hoop-top 06,
  // about one in twelve the ivy 13; Montgomery Pl between 8th Ave and the park the scrollwork 02; the Prospect Park West rowhouses the
  // hedge 15; the elevator buildings the planter wall 08. Shops take none; the older flats' sandstone wall (14) and the gates (4, 9) are held.
  const typeOf=L=>{
    if(L.ppw)return 'f15';
    if(L.kind==='elev')return 'f08';
    if(L.kind!=='row')return null;
    if(L.nz!==0&&Math.abs(Math.abs(L.z+L.nz*L.dep/2-SZ[2])-(RD_HALF_S+SWALK_W+FACE))<0.1&&L.x>AVE[1])return 'f02';
    const h=Math.abs(Math.round(L.x*7)+Math.round(L.z*13));
    if(h%12===0)return 'f13';
    if(h%4===1)return 'f06';
    return PAL.brown.includes(L.tint)?'f01':'f05';
  };
  const DOOR=0.95;                                            // half the opening left at each door or stoop
  const rows={};
  for(const L of lots){const f=L.nz!==0?L.z+L.nz*L.dep/2:L.x+L.nx*L.dep/2; (rows[L.nx+','+L.nz+','+f.toFixed(2)]=rows[L.nx+','+L.nz+','+f.toFixed(2)]||[]).push(L)}
  for(const key in rows){
    const R=rows[key], alongX=R[0].nz!==0, t=L=>alongX?L.x:L.z;
    R.sort((A,B)=>t(A)-t(B));
    for(let k=0;k<R.length-1;k++){
      const A=R[k], B=R[k+1], gap=(t(B)-B.fw/2)-(t(A)+A.fw/2), no=A.dep/2+FACE-0.1;
      const P=s=>alongX?[s,A.z+A.nz*no]:[A.x+A.nx*no,s];
      let fk=null, s0, s1;
      if(gap<0.06){ const ta=typeOf(A), tb=typeOf(B); if(ta&&tb){fk=ta; s0=t(A)+DOOR; s1=t(B)-DOOR} }
      else if(gap>3&&gap<6&&A.kind==='row'&&B.kind==='row'&&!(alongX&&t(A)<SCH_X1&&t(B)>SCH_X0&&Math.abs(A.z-SCH_CZ)<20)){ fk='f12'; s0=t(A)+A.fw/2+0.05; s1=t(B)-B.fw/2-0.05 }   // an empty lot in a row: the green slat hoarding
      if(fk)envFenceSpan(fk,...P(s0),...P(s1));
    }
  }
  // the church: the stone balustrade (03) along its Garfield front, open at the door, and along its 8th Ave side
  {const zf=CH_Z1+FACE-0.1, xf=CH_X0-FACE+0.1;
   envFenceSpan('f03',CH_X0,zf,CH_CX-1.4,zf); envFenceSpan('f03',CH_CX+1.4,zf,CH_X1,zf); envFenceSpan('f03',xf,CH_Z0,xf,zf);}
  // the school yard: the diamond-lattice fence (07) along both sidewalks, open at the entrance on the Montgomery side
  {const zn=SZ[2]+RD_HALF_S+SWALK_W+0.1, zs=SZ[3]-RD_HALF_S-SWALK_W-0.1;
   envFenceSpan('f07',ENV_SCH_GX0,zn,ENV_SCH_DOOR_X-2.2,zn); envFenceSpan('f07',ENV_SCH_DOOR_X+2.2,zn,ENV_SCH_GX1,zn); envFenceSpan('f07',ENV_SCH_GX0,zs,ENV_SCH_GX1,zs);}
  for(const key in ENV_FBUF){
    const B=ENV_FBUF[key], g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(B.uv,2)); g.setIndex(B.i);
    scene.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:new THREE.TextureLoader().load(ENV_FENCE[key].uri),transparent:true,alphaTest:0.25,side:THREE.DoubleSide})));
  }
}

// ---- sheet street signs (owner's sign sheet, cut 1:1 in /tmp/map/agent_fences_signs/signs): each a card standing on its foot that turns
// about the vertical to face the camera, as the trees and gravestones do. One scale for all (ENV_SS units a sheet pixel: the STOP plate tops out
// near 2.9 m). The mast-arm signal is mirrored when needed so its arm always reaches over the roadway. ONE WAY (sign 6) is left out: the
// sheet's lettering is garbled. The street-name blades are the sheet's blank blades (9b) with the Park Slope names drawn on in the
// game's own sign lettering (Georgia, ink): DERIVED, not sheet lettering.
const ENV_SS=0.0043;
const ENV_SIGN=/*ENV_SIGN_DATA*/null;
const envCardMat=arm=>{                                       // arm: this card reads the per-instance aDir (the way to the roadway) and mirrors itself to reach that way
  const m=new THREE.MeshBasicMaterial({alphaTest:0.4,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+(arm?'attribute vec2 aDir;':'const vec2 aDir=vec2(0.0,0.0);')).replace('#include <project_vertex>',
      '#ifdef USE_INSTANCING\n  vec3 cdC=(modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0)).xyz;\n#else\n  vec3 cdC=(modelMatrix*vec4(0.0,0.0,0.0,1.0)).xyz;\n#endif\n'+
      '  vec3 cdD=-(viewMatrix[3].xyz*mat3(viewMatrix))-cdC;cdD.y=0.0;\n  float cdL=max(length(cdD),0.0001);\n  vec3 cdR=vec3(cdD.z,0.0,-cdD.x)/cdL;\n'+   // the camera's place from the view matrix: three r128 does not set cameraPosition for a basic material
      '  float cdF=dot(cdR.xz,aDir)>0.0?-1.0:1.0;\n'+
      '  vec4 mvPosition=viewMatrix*vec4(cdC+cdR*(transformed.x*cdF)+vec3(0.0,transformed.y,0.0),1.0);\n  gl_Position=projectionMatrix*mvPosition;');
  };
  return m;
};
const ENV_SIGN_I={};                                          // sign key -> [{x,z,dx,dz}]
const ENV_BLADES=[];                                          // {x,z,ave,st}
{
  const clear=(x,z)=>!solids.some(o=>hits(x,z,o,0.3));
  // a corner (cx,cz = -1 or 1: west/east, north/south of the junction) has three places for a post, each 0.3 in from a kerb and clear of
  // the lines the walkers keep to: C on the corner itself, S on the street's kerb past the avenue sidewalk, A on the avenue's kerb past
  // the street sidewalk. A taken place slides along its kerb, away from the corner, to the first clear spot.
  const place=(key,ax,sz,cx,cz,slot,dir)=>{
    const order=slot==='C'?['C','S','A']:[slot];
    for(const sl of order){
      const bx=ax+cx*(RD_HALF_A+(sl==='S'?SWALK_W+0.6:0.3)), bz=sz+cz*(RD_HALF_S+(sl==='A'?SWALK_W+0.6:0.3));
      const sx=sl==='A'?0:cx, szz=sl==='A'?cz:0;
      for(let k=0;k<(sl==='C'?1:14);k++){
        const x=bx+sx*k*0.25, z=bz+szz*k*0.25;
        if(!clear(x,z))continue;
        if(sl!==slot||k)ENV_STATS.signMoved++;
        if(key==='s09')ENV_BLADES.push({x,z,ave:ax,st:sz}); else (ENV_SIGN_I[key]=ENV_SIGN_I[key]||[]).push({x,z,dx:dir?dir[0]:0,dz:dir?dir[1]:0});
        solids.push({x,z,r:0.07}); ENV_STATS.sign[key]=(ENV_STATS.sign[key]||0)+1;
        return true;
      }
    }
    ENV_STATS.signLost++; return false;
  };
  // Junction rules, from the car logic: 8th Ave and Prospect Park West are signalled at every street; 7th Ave has stop signs on the
  // street approaches (cars reach it only from the east) and no control of its own, but its cars give way to walkers on the crossing
  // band south of each junction, hence the YIELD signs there. Cars never enter the paved walks east of Prospect Park West: DO NOT ENTER.
  AVE.forEach((ax,i)=>SZ.forEach((sz,k)=>{
    if(i>0){
      place('s01',ax,sz,1,-1,'C');                              // signal on a post: north-east corner
      place('s02',ax,sz,-1,1,'C',[1,0]);                        // mast-arm signal: south-west corner, arm over the avenue
      place('s03',ax,sz,1,1,'C'); place('s03',ax,sz,-1,-1,'C'); // pedestrian signals on the other two corners
    } else {
      place('s04',ax,sz,1,-1,'C');                              // STOP for the street's westbound cars, on their right
      place('s05',ax,sz,-1,-1,'C'); place('s05',ax,sz,1,1,'A'); // YIELD for the avenue's cars, before the walkers' crossing
    }
    place('s09',ax,sz,1,1,'S');                                 // street-name blades
    if(k%2===0)place('s10',ax,sz,-1,1,'A');                     // BIKE LANE beside the avenue's bike lane, every other junction
    if((i===0&&(k===1||k===3))||(i===1&&(k===2||k===4)))place('s11',ax,sz,1,-1,'A');   // BUS STOP: two each on 7th and 8th Ave (proposal)
    if(i===AVE.length-1&&clear(XE+0.5,sz)){(ENV_SIGN_I.s07=ENV_SIGN_I.s07||[]).push({x:XE+0.5,z:sz,dx:0,dz:0});solids.push({x:XE+0.5,z:sz,r:0.07});ENV_STATS.sign.s07=(ENV_STATS.sign.s07||0)+1}
  }));
  // NO PARKING by each hydrant: on the same kerb, 1.3 units further into the block
  hydrantSpots.forEach(([hx,hz])=>{
    const a=AVE.reduce((b,v)=>Math.abs(v-hx)<Math.abs(b-hx)?v:b), s=SZ.reduce((b,v)=>Math.abs(v-hz)<Math.abs(b-hz)?v:b);
    const dx=hx>a?1:-1, z=s+(hz>s?1:-1)*(RD_HALF_S+0.3);
    for(let k=0;k<14;k++){const x=hx+dx*(1.3+k*0.25); if(!clear(x,z))continue;
      (ENV_SIGN_I.s08=ENV_SIGN_I.s08||[]).push({x,z,dx:0,dz:0}); solids.push({x,z,r:0.07}); ENV_STATS.sign.s08=(ENV_STATS.sign.s08||0)+1; return}
    ENV_STATS.signLost++;
  });
  const noBox=new THREE.Box3();                                // an empty box: thin posts take no part in the occlusion fade
  const cardGeo=S=>{const g=new THREE.PlaneGeometry(S.w*ENV_SS,S.h*ENV_SS).translate((S.w/2-S.fx)*ENV_SS,S.h*ENV_SS/2,0);g.boundingBox=noBox.clone();return g};
  const M4=new THREE.Matrix4();
  for(const key in ENV_SIGN_I){
    const S=ENV_SIGN[key], list=ENV_SIGN_I[key], g=cardGeo(S), arm=list.some(it=>it.dx||it.dz), mat=envCardMat(arm);
    if(arm)g.setAttribute('aDir',new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(it=>[it.dx,it.dz])),2));
    const mesh=new THREE.InstancedMesh(g,mat,list.length);
    list.forEach((it,n)=>mesh.setMatrixAt(n,M4.makeTranslation(it.x,surfaceY(it.x,it.z),it.z)));
    mesh.instanceMatrix.needsUpdate=true; mesh.frustumCulled=false; mesh.visible=false; scene.add(mesh);
    new THREE.TextureLoader().load(S.uri,t=>{t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;mat.map=t;mat.needsUpdate=true;mesh.visible=true});
  }
  // the blades: one canvas per junction, the blank sheet blade with the two names lettered on its boards (upper: the avenue, lower: the street)
  const AV_TXT=['7 AV','8 AV','PROSPECT PK W'], ST_TXT={Carroll:'CARROLL ST',Garfield:'GARFIELD PL',Montgomery:'MONTGOMERY PL','1st':'1 ST','2nd':'2 ST','3rd':'3 ST'};
  const S9=ENV_SIGN.s09, blank=new Image();
  const bladeCards=ENV_BLADES.map(b=>{
    const c=document.createElement('canvas');c.width=S9.w;c.height=S9.h;
    const tex=new THREE.CanvasTexture(c);tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;
    const mat=envCardMat();mat.map=tex;
    const m=new THREE.Mesh(cardGeo(S9),mat);m.position.set(b.x,surfaceY(b.x,b.z),b.z);m.frustumCulled=false;m.visible=false;scene.add(m);
    return {c,tex,m,ave:AV_TXT[AVE.indexOf(b.ave)],st:ST_TXT[STREETS[SZ.indexOf(b.st)]]};
  });
  blank.onload=()=>{
    for(const B of bladeCards){
      const x=B.c.getContext('2d');x.drawImage(blank,0,0);
      const board=(text,cx,cy,len,deg)=>{                        // board centre, usable length and tilt, measured on the sheet cut
        x.save();x.translate(cx,cy);x.rotate(deg*Math.PI/180);
        x.fillStyle='#1a1a1a';x.textAlign='center';x.textBaseline='middle';
        let px=34;x.font=px+'px Georgia';
        const w=x.measureText(text).width, sq=Math.max(0.62,Math.min(1,len/w));   // long names are set narrower first, then smaller
        if(w*sq>len){px=Math.floor(px*len/(w*sq));x.font=px+'px Georgia'}
        x.scale(sq,1);x.fillText(text,0,2);x.restore();
      };
      board(B.ave,133.8,82.1,222,-13.5);
      board(B.st,170.8,185.6,132,6.7);
      B.tex.needsUpdate=true;B.m.visible=true;
    }
  };
  blank.src=S9.uri;
  ENV_STATS.blades=ENV_BLADES.length;
}
