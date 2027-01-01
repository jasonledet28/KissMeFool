// Construction beats use the old drawing coordinates. Keep the root upright
// and turn it with the camera. Positive input angles are clockwise.
function constructionMeshes(T,shadows=globalThis.worldShadows){
  const root=new T.Group(),matrix=new T.Matrix4();
  root.name='Construction effects';
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  function solid(build){
    const xyz=[],base=[],paint=[];
    function add(g,color,edge){
      const p=g.attributes.position,idx=g.index,count=idx?idx.count:p.count;
      const rgb=new T.Color(color).toArray(),side=edge&&new T.Color(edge).toArray();
      for(let i=0;i<count;i+=3){
        a.fromBufferAttribute(p,idx?idx.getX(i):i);
        b.fromBufferAttribute(p,idx?idx.getX(i+1):i+1);
        c.fromBufferAttribute(p,idx?idx.getX(i+2):i+2);
        xyz.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
        const n=b.sub(a).cross(c.sub(a)).normalize();
        const light=-.76*n.x+.64*n.y+.32*n.z,k=light<-.08?.59:light<.14?.8:1;
        const tint=side&&Math.abs(n.z)<.1?side:rgb;
        for(let j=0;j<3;j++)for(const v of tint){base.push(Math.round(v*255));paint.push(Math.round(v*255*k))}
      }
      g.dispose();
    }
    build(add);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('unshaded',new T.Uint8BufferAttribute(base,3,true));
    g.setAttribute('color',new T.Uint8BufferAttribute(paint,3,true));
    return g;
  }
  function extrude(path,depth){
    return new T.ExtrudeGeometry(path,{depth,bevelEnabled:false,curveSegments:5}).translate(0,0,-depth/2);
  }
  const material=new T.MeshBasicMaterial({vertexColors:true});
  shadows?.bind(material,'faces');
  function pool(name,count,geometry){
    const mesh=new T.InstancedMesh(geometry,material,count);
    mesh.name=name;mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    root.add(mesh);
    return mesh;
  }
  // Face the widest ring toward the viewer. Each overlapping puff has
  // one flat fill, with just one warm shadow for the whole rear layer.
  function smoke(color){
    const g=new T.SphereGeometry(1,16,4).rotateX(Math.PI/2).scale(1,.96,.84);
    g.deleteAttribute('normal');g.deleteAttribute('uv');
    function fill(hex){
      const rgb=new T.Color(hex).toArray().map(v=>Math.round(v*255));
      const data=new Uint8Array(g.attributes.position.count*3);
      for(let i=0;i<data.length;i+=3)data.set(rgb,i);
      return new T.Uint8BufferAttribute(data,3,true);
    }
    g.setAttribute('unshaded',fill('#fff8e6'));
    g.setAttribute('color',fill(color));
    return g;
  }
  const front=pool('Dust',72,smoke('#fff8e6'));
  const back=pool('Dust in shade',72,smoke('#e1ceb4'));
  const chips=pool('Wood chips',40,solid(add=>{
    const path=new T.Shape();
    path.moveTo(-1,-.08);path.lineTo(-.38,.69);path.lineTo(.62,.54);
    path.lineTo(1,-.31);path.lineTo(.08,-.69);path.lineTo(-.85,-.46);path.closePath();
    add(extrude(path,.59),'#da9c5e','#865034');
  }));
  const tool=new T.Mesh(solid(add=>{
    const grip=new T.Shape();
    grip.moveTo(-9,30);grip.lineTo(-12,-50);grip.quadraticCurveTo(0,-57,10,-50);
    grip.lineTo(8,31);grip.closePath();
    add(extrude(grip,13),'#d98248','#88472c');
    const head=new T.Shape();
    head.moveTo(-44,51);head.lineTo(-25,51);head.lineTo(-21,45);
    head.quadraticCurveTo(31,55,46,18);head.lineTo(23,28);head.lineTo(32,15);
    head.lineTo(9,22);head.lineTo(-20,24);head.lineTo(-25,19);head.lineTo(-44,20);head.closePath();
    add(extrude(head,23),'#759b9e','#374949');
    const stripe=(x,y,z,w,h,r,color)=>add(new T.BoxGeometry(w,h,.65).rotateZ(r).translate(x,y,z),color);
    stripe(-4.5,-12,6.6,3,52,-.02,'#ffd68a');
    stripe(-35,36.5,11.6,4,13,0,'#fff8e6');
    stripe(-6,38,11.6,18,3.5,.08,'#fff8e6');
    stripe(10,37.9,11.6,16,3.2,-.13,'#fff8e6');
  }),material);
  tool.name='Repair hammer';tool.visible=false;root.add(tool);
  const pools=[front,back,chips];
  function begin(){
    for(const m of pools)m.count=0;
    tool.visible=false;
  }
  function puff(x,y,z,r,shade){
    if(!(r>0)||front.count+back.count>=72)return;
    const m=shade?back:front;
    matrix.makeScale(r,r,r).setPosition(x,-y,z);
    m.setMatrixAt(m.count++,matrix);
  }
  const turn=new T.Euler();
  function chip(x,y,z,r,angle,tumble=0){
    if(!(r>0)||chips.count>=40)return;
    matrix.makeRotationFromEuler(turn.set(tumble,.62*tumble,-angle)).scale(a.setScalar(r)).setPosition(x,-y,z);
    chips.setMatrixAt(chips.count++,matrix);
  }
  function hammer(x,y,z,size,angle){
    tool.visible=size>0;
    tool.position.set(x,-y,z);
    tool.rotation.set(.12,.27*Math.sin(angle+.6),-angle,'ZXY');
    tool.scale.setScalar(size);
  }
  function end(){
    root.visible=tool.visible;
    for(const m of pools){
      m.visible=m.count>0;
      if(m.visible){
        root.visible=true;
        m.instanceMatrix.updateRange.count=m.count*16;
        m.instanceMatrix.needsUpdate=true;
      }
    }
  }
  function dispose(){
    root.parent?.remove(root);
    for(const m of pools){m.dispose();m.geometry.dispose()}
    tool.geometry.dispose();material.dispose();root.clear();
  }
  return {root,begin,puff,chip,hammer,end,dispose};
}
