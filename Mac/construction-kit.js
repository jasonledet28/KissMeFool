  // The perch stays at +.305. Wind split sticks around a low, hollow cup
  // with the underside resting on the fork. No camera-relative layers.
  function constructionNest(T,NEST,shadows=globalThis.worldShadows){
    const gum='#f791b7';
    const pos=[],lit=[],base=[],tau=2*Math.PI;
    const wood=['#ac7551','#cd905c','#996043','#dbab72','#b77c52'],bark='#734932';
    const point=(a,r,y)=>[r*Math.cos(a),y,r*Math.sin(a)];
    const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();
    const inks=new Map();
    function face(a,b,d,paint){
      const n=B.fromArray(b).sub(A.fromArray(a)).cross(C.fromArray(d).sub(A)).normalize();
      const sun=-n.x*.76+n.y*.64+n.z*.32,k=sun<-.08?.59:sun<.14?.8:1;
      if(!inks.has(paint))inks.set(paint,new T.Color(paint).toArray().map(x=>Math.round(x*255)));
      const rgb=inks.get(paint);
      // Lower the rim without moving the perch or the foot of the cup.
      for(const [x,y,z] of [a,b,d]){
        const rim=Math.max(0,Math.min(1,(Math.hypot(x,z)-.25)*5));
        pos.push(x,y-.083*rim*(y-.064)/.36,z);
      }
      for(let i=0;i<3;i++)for(const v of rgb){base.push(v);lit.push(Math.round(v*k))}
    }
    function bridge(a,b,colors){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length,c=colors[i%colors.length];
        face(a[i],b[i],b[j],c);face(a[i],b[j],a[j],c);
      }
    }
    const wobble=a=>.018*Math.sin(3*a)+.011*Math.cos(5*a);
    const cup=[[.18,.064],[.32,.119],[.43,.24],[.50,.366],[.455,.421],[.345,.36],[.23,.295]];
    let last;
    for(let i=0;i<=24;i++){
      const a=tau*i/24,row=cup.map(([r,y])=>point(a,r+wobble(a),y+wobble(a)*y*2));
      if(last){
        for(let j=0;j<row.length-1;j++){
          const c=[bark,wood[2],bark,wood[1],wood[0],bark][j];
          face(last[j],row[j+1],row[j],c);face(last[j],last[j+1],row[j+1],c);
        }
        face([0,.064,0],last[0],row[0],bark);
        face([0,.284,0],row[6],last[6],'#865338');
      }
      last=row;
    }
    // Angular cross sections give each stick a sunlit ridge and a thin
    // dark lower lip. Stagger the ends so seams never stack vertically.
    function twig(a,len,r,y,rise,size,color,kick=0){
      const steps=Math.ceil(len*4)+1;
      let prev;
      for(let i=0;i<=steps;i++){
        const u=i/steps,t=a+len*u,w=size*(1-.32*u),tip=u**5;
        const h=y+rise*(u-.5)+wobble(t)+.009*Math.sin(7*t+a);
        const rad=r+wobble(t)+.51*rise*(u-.5)+kick*tip;
        const row=[[.63,-1],[-.86,-.52],[-.82,.65],[.32,1],[1,.28],[1,-.63]]
          .map(([x,z])=>point(t,rad+w*x,h+w*z));
        if(prev)bridge(prev,row,[bark,color,color,color,color,bark]);
        if(!i||i===steps)for(let j=1;j<5;j++)face(row[0],row[j],row[j+1],'#edbf83');
        prev=row;
      }
    }
    for(let level=0;level<4;level++){
      for(let i=0;i<5;i++){
        const a=i*tau/5+level*1.74;
        twig(a,1.43+.11*Math.sin(a),[.335,.422,.48,.504][level],.153+.091*level,
          (i%2?1:-1)*(.05+.025*Math.sin(a)),.066,wood[(i+level*2)%5],i%2?.087:.035);
      }
    }
    for(let i=0;i<9;i++){
      const a=i*tau/9+.22;
      twig(a,.56,.489,.306,i%2?.152:-.147,.032,i%3?wood[3]:wood[2],.108);
      twig(a+.27,.35,.461,.443,.023,.024,wood[1],.047);
      twig(a,.25,.289,.332,.013,.018,wood[0]);
    }
    const bare=pos.length/3;
    // Fold gum over the upper weave. Vary the drips and leave the crown
    // open so the bird can settle back inside after the hammer strikes.
    for(let i=0;i<6;i++){
      const a=i*tau/6-.36;
      let prev;
      for(let j=-5;j<=5;j++){
        const u=j/5,t=a+.233*u,s=Math.sqrt(1-u*u),drip=.068*Math.exp(-32*(u-.24)**2);
        const h=.409+wobble(t)+.019*Math.sin(i*4);
        const row=[[.406,.006],[.445,.091*s],[.586,.089*s],[.635,.038*s],
          [.624,-.058*s-drip],[.588,-.095*s-drip],[.423,-.091*s-drip]]
          .map(([r,y])=>point(t,r+wobble(t),h+y));
        if(prev)bridge(prev,row,[gum,'#ffbdd5',gum,gum,'#dc7397','#a54e69',gum]);
        prev=row;
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Uint8BufferAttribute(lit,3,true));
    geo.setAttribute('unshaded',new T.Uint8BufferAttribute(base,3,true));
    const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
    shadows?.bind(mat,'faces');
    const mesh=new T.Mesh(geo,mat);
    mesh.name='Pigeon nest';mesh.position.set(NEST.x,NEST.y,NEST.z);
    mesh.userData.bare=bare;
    return mesh;
  }
// Time in seconds. Components use drawing units, with 300 per world unit.
const pigeonRepairPreset={name:'Pigeon’s Nest Repair',catchAt:1.04,beats:[-1,1,-1],interval:1,scale:1};
function constructionKit(T,preset=pigeonRepairPreset,shadows=globalThis.worldShadows){
  const ink='#281f1b',paper='#fff8e6',gold='#ffcb45',gum='#f791b7';
  const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
  const arc=x=>x>0&&x<1?4*x*(1-x):0;
  const root=new T.Group(),parts=constructionMeshes(T,shadows);
  const canvas=document.createElement('canvas');
  canvas.width=400;canvas.height=360;
  const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
  map.generateMipmaps=false;map.minFilter=T.LinearFilter;
  const marks=new T.Mesh(new T.PlaneGeometry(800,720),new T.MeshBasicMaterial({
    map,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide
  }));
  marks.name='Construction lettering';marks.renderOrder=5;
  root.scale.setScalar(preset.scale/300);root.add(parts.root,marks);
  const span=(preset.beats.length-1)*preset.interval;
  const finishAt=preset.catchAt+span,duration=finishAt+2.15;
  let frame=-1,layer='';
  function at(x,y,r,s,draw){
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);draw();c.restore()
  }
  function line(d,f,w=5,color=ink){
    const p=new Path2D(d);
    if(f){c.fillStyle=f;c.fill(p)}
    if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke(p)}
  }
  function dot(x,y,r,f){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=f;c.fill()}
  const tags={
    POW:'M-115 34L-106 -33Q-53 -42 -76 -10Q-84 0 -109 3M-35 -36C-66 -32 -74 36 -43 33C-12 32 -4 -40 -35 -36ZM2 -35L5 31L31 -17L40 28L68 -39',
    TAP:'M-96 -30L-42 -39M-68 -30L-74 32M-51 33L-15 -32L-5 28M-42 13L-5 5M16 32L27 -37M17 -36Q80 -51 55 -15Q49 -4 21 1',
    BAM:'M-108 32L-104 -33M-111 -32C-57 -50 -70 -8 -100 0C-57 -9 -71 32 -112 34M-58 32L-28 -34L-14 28M-48 11L-13 5M7 27L16 -36L36 8L62 -41L58 22'
  };
  function shout(){
    line('M-16 -54Q-5 -61 15 -55L8 12L-7 13Z',gold,7);
    dot(0,34,14,ink);dot(0,34,8,gold);
    line('M-7 -45L-5 -23',null,4,paper)
  }
  // A warm grey bank behind the work and a continuous rolling front.
  // Both stay in place between beats and collapse together at the reveal.
  function smoke(age){
    const core=ease(age/.17)*(1-ease((age-span-.46)/.37));
    if(!core)return;
    // Billow outward on each strike. Keep the tall lobes behind Pigeon
    // and leave a low saddle in the near rim for the wing beats.
    const pulse=arc((age%preset.interval)/.67);
    const swell=core*(1+.055*pulse);
    const dip=18*arc((age-span+.04)/.31);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4+age*.43;
      parts.puff(159*Math.cos(a),32+95*Math.sin(a),-100,(99+9*Math.sin(3*a))*swell,true);
      const side=Math.cos(a);
      parts.puff(184*side,123+57*Math.sin(a)-37*side*side+dip*(1-side*side),138+25*Math.sin(a*3),
        (87+16*Math.cos(3*a))*swell,false);
    }
    for(let i=-1;i<=1;i++)parts.puff(i*112+10*Math.sin(age*8),-33+16*Math.cos(age*6+i),-117,
      (i?94:120)*swell,true);
    // Close the gap between layers when the preview rotates past the nest.
    for(let side=-1;side<=1;side+=2)parts.puff(side*124,102,22,94*swell,true);
    // Overlap two rounded lobes against one warm underside. Reuse the
    // same two fills as the rest of the cloud, even at full shadow.
    const drift=12*Math.sin(age*4);
    parts.puff(drift-25,155+dip,120,132*swell,true);
    parts.puff(drift-25,142+dip,216,113*swell,false);
    parts.puff(drift+94,146+dip*.5,178,85*swell,false);
  }
  function burst(u,side,final,all){
    if(u<=0||u>1.12)return;
    const k=final?1.1:1;
    if(all||layer==='chips')for(let i=0;i<20;i++){
      // Deterministic splinters so scrubbing and replay follow the same arcs.
      const seed=i*2.4+side+(final?3:0),drift=Math.sin(seed);
      const q=(u-.045*(1+drift))/(.68+.24*Math.cos(seed*1.7)),s=arc(q);if(!s)continue;
      const reach=(246+65*drift)*(1-(1-q)**3);
      const lift=119+84*Math.sin(seed*.83);
      const spin=i+(i%2?1:-1)*(3+2*drift)*q;
      parts.chip(k*((i%2?1:-1)*reach+side*16*s),k*(57-lift*s+116*q),
        143+133*Math.sin(seed+q),k*(8+3.5*Math.cos(seed*2.3))*s,spin,i+q*(4+2*drift));
    }
    if(all||layer==='smoke')for(let i=0;i<15;i++){
      const q=u-i%3*.035;if(q<=0)continue;
      const a=i*2.4,r=k*((141+i%4*23)*ease(q/.22)+62*q);
      const size=ease(q/.12)*(1-ease((q-.34-i%4*.06)/.56));
      const z=Math.sin(a)<0&&Math.abs(Math.cos(a))<.62?-95:118+125*Math.sin(a*3+q);
      if(size>.01)parts.puff(Math.cos(a)*r*1.1,(77-95*q)*k+Math.sin(a)*r*.76,z,56*k*size*(1+i%3*.18),Math.sin(a)<0);
    }
    // One tool at a time. Each throw starts and ends inside the smoke.
    const q=(u-.035)/(final ? .76:.86);
    if((all||layer==='hammer')&&q>0&&q<1){
      const start=final?-76:side*117,end=final?-163:side*183;
      const x=start+(end-start)*q+side*(final?105:87)*arc(q);
      const y=42- (final?292:256)*arc(q);
      const emerge=ease(q/.16)*(1-ease((q-.83)/.17));
      parts.hammer(x*k,y*k,108+89*arc(q),1.38*k*emerge,side*(Math.PI*2*q-.42))
    }
  }
  function paint(u,side,final){
    if(u<=0||u>1.12)return;
    const wob=Math.floor(u*14),bang=side>0;
    for(let i=0;i<12;i++){
      const q=u/(.62+.09*(i%5)),s=arc(q);if(!s)continue;
      const x=(i%2?1:-1)*(100+i*20)*ease(q*1.7);
      at(x,30-(110+i%4*57)*s+120*q,q*(i%2?6:-7),s,()=>{
        if(i%3===0)line('M0 -26L6 -7L24 -13L12 2L22 19L2 11L-16 23L-12 4L-26 -9L-6 -7Z',gold,4);
        else if(i%3===1)line('M-19 4L-2 -2L18 0M-1 -2L6 -10',null,5);
        else dot(0,0,7,gum)
      })
    }
    for(let i=0;i<(bang||final?2:1);i++){
      const age=u-i*.14;
      if(age<=0)continue;
      const rise=ease(age/(i ? .11:.14));
      const pop=rise*(1+.23*arc((age-.05)/.19))*(1-ease((age-.51)/.32));
      if(!pop)continue;
      const tilt=side*((i ? .41:.22)+.28*(1-rise)+.14*Math.sin(age*(i?16:11)));
      const y=-177+i*17-35*age-(i?27:18)*arc(age/.48);
      at(side*(102+i*56),y,tilt,pop*(i ? .96:1.25),()=>{
        shout();
        if(!i)line('M-27 -34l-14 -13M-30 -18l-16 -4',null,5)
      })
    }
    const size=ease(u/.125)*(1+.19*arc((u-.05)/.18))*(1-ease((u-.46)/.35));
    if(size>0)at(-side*125,-132-u*38,-.18+.022*Math.sin(wob),size,()=>{
      const d=final?tags.POW:bang?tags.BAM:tags.TAP;
      function letters(path){
        at(3,9,0,1,()=>line(path,null,35));line(path,null,34);
        line(path,null,21,bang?gum:gold);line(path,null,4,paper)
      }
      letters(d);
      const age=u-.10;
      if(age>0)at(97,-13-10*arc(age/.36),.21+.15*Math.sin(age*14),
        ease(age/.1)*(1+.15*arc(age/.2)),()=>letters('M0 -34L0 4M0 29v2'));
      line('M-89 55Q-40 39 63 43L4 51',ink,5);
      line('M-86 54Q-46 43 8 44',null,3,paper)
    })
  }
  function sample(t,component='preset'){
    const age=t-preset.catchAt,all=component==='preset';
    root.visible=age>0&&age<span+1.12;
    if(!root.visible){frame=-1;return}
    if(component!==layer){frame=-1;layer=component}
    parts.begin();
    if(all||layer==='smoke')smoke(age);
    const tick=Math.floor(t*24);
    marks.visible=all||layer==='marks';
    const redraw=marks.visible&&tick!==frame;
    if(redraw){
      c.clearRect(0,0,canvas.width,canvas.height);c.save();
      c.translate(canvas.width/2,canvas.height/2);c.scale(.5,.5);c.lineCap=c.lineJoin='round';
    }
    for(let i=0;i<preset.beats.length;i++){
      const u=age-i*preset.interval,side=preset.beats[i],last=i===preset.beats.length-1;
      burst(u,side,last,all);
      if(redraw){
        c.save();if(last)c.scale(1.1,1.1);paint(u,side,last);c.restore();
      }
    }
    if(redraw){c.restore();map.needsUpdate=true;frame=tick}
    parts.end();
  }
  function dispose(){
    root.parent?.remove(root);parts.dispose();marks.geometry.dispose();marks.material.dispose();map.dispose();
  }
  return {root,sample,dispose,duration,finishAt,marks};
}
// Five soft wads travel as one handful. The caller owns the flight path.
function constructionGum(T,shadows=globalThis.worldShadows){
  const geo=new T.IcosahedronGeometry(1,1),p=geo.attributes.position;
  const base=new Uint8Array(p.count*3),lit=new Uint8Array(p.count*3);
  const pink=['#d56591','#f791b7','#ffb4ce','#fff1df'].map(hex=>new T.Color(hex).toArray());
  // Fold one edge over a pinched waist. Shared vertices get identical
  // color so a rolling wad doesn't flash a row of triangular highlights.
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const waist=1-.26*Math.exp(-13*(x+.14*y-.12)**2);
    const fold=.21*x*x+.11*z-.09;
    const r=1+.1*Math.sin(4*x+3*z)*Math.cos(4*y)-.09*Math.cos(5*z-2*y);
    p.setXYZ(i,.081*(x*r+.12*y),.07*(y*r*waist+fold),.064*(z*r*waist-.1*y));
    const sun=-.56*x+.66*y+.48*z;
    const edge=sun>.9?2:sun>.4?1:0;
    const mix=edge===2?(sun-.9)*10:edge===1?(sun-.4)*2:Math.min(1,(sun+1)*1.4);
    for(let j=0;j<3;j++){
      const v=(pink[edge][j]*(1-mix)+pink[edge+1][j]*mix)*255;
      base[3*i+j]=Math.round(v);
      lit[3*i+j]=Math.round(v*(1+.18*Math.min(0,sun)));
    }
  }
  geo.setAttribute('color',new T.Uint8BufferAttribute(lit,3,true));
  geo.setAttribute('unshaded',new T.Uint8BufferAttribute(base,3,true));
  geo.deleteAttribute('normal');geo.deleteAttribute('uv');
  const mat=new T.MeshBasicMaterial({vertexColors:true});
  shadows?.bind(mat,'faces');
  const root=new T.InstancedMesh(geo,mat,5),pose=new T.Object3D();
  root.name='Gum for nest';root.frustumCulled=false;
  root.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // Rest center, fan offset, three proportions, roll and lead.
  const pieces=[
    [-.137,.023,-.016,-.113,.071,-.047,1.19,.76,.91,-1.3,.42],
    [-.053,-.086,.014,-.074,-.055,.045,.78,1.07,.86,1.85,-.35],
    [.004,.047,.055,.002,.022,.062,.98,1.12,.96,-.95,.08],
    [.065,.102,-.053,.062,.076,-.036,1.11,.72,.85,1.28,-.46],
    [.128,-.032,.002,.121,-.042,.018,.88,1.05,1.08,-1.64,.26]
  ];
  function update(u){
    for(let i=0;i<5;i++){
      const q=pieces[i];
      // Individual pieces open at slightly different times, all returning
      // to the same compact handful at the original catch.
      const t=u+q[10]*u*(1-u),spread=4*t*(1-t);
      pose.position.set(q[0]+spread*q[3],q[1]+spread*q[4],q[2]+spread*q[5]);
      pose.rotation.set(.44*Math.sin(i+t*4),.61*Math.cos(i*4+t*3),i*.71+t*q[9]);
      pose.scale.set(q[6],q[7],q[8]);
      pose.updateMatrix();root.setMatrixAt(i,pose.matrix);
    }
    root.instanceMatrix.needsUpdate=true;
  }
  function dispose(){
    root.parent?.remove(root);root.dispose();geo.dispose();mat.dispose();
  }
  update(0);
  return {root,update,dispose};
}
