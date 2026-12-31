// A design can supply paint(ctx,width,height) for its own seamless wrap.
// U goes around the leg (heel at .5), V runs from the cuff to the toe.
const sockKit=(()=>{
  const designs={
    none:{name:'No socks',colors:['#fff7e4','#c7a87f']},
    stripes:{name:'Red stripes',price:3,colors:['#c25b4a','#fbf8f0'],pattern:'bands'},
    dots:{name:'Blue with yellow dots',price:3,colors:['#4f6fa0','#f2d35c'],pattern:'dots'},
    checks:{name:'Pink checks',price:4,colors:['#242124','#f29cc0'],pattern:'checks'},
    limechecks:{name:'Lime-green checks',price:4,colors:['#a6d83a','#f5efe0'],pattern:'checks'},
    rainbow:{name:'Rainbow',price:6,colors:['#c25b4a','#f3a65c','#f2d35c','#9fd18a','#8fc9ea','#c7a6e8'],pattern:'bands'}
  };
  const cloth=new Map(),ink='#30251f';
  function fabric(key){
    if(cloth.has(key))return cloth.get(key);
    const d=designs[key]||designs.none,c=d.colors,cv=document.createElement('canvas');
    cv.width=256;cv.height=512;
    const g=cv.getContext('2d');
    function rect(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
    rect(c[0],0,0,256,512);
    if(d.paint)d.paint(g,256,512);
    else for(let j=0;j<18;j++){
      const y=48+j*28;
      if(d.pattern==='bands')rect(c[j%c.length],0,y,256,28);
      if(d.pattern==='checks')for(let i=j%2;i<8;i+=2)rect(c[1],32*i,y,32,28);
      if(d.pattern==='dots')for(let i=0;i<4;i++){
        g.fillStyle=c[1];g.beginPath();g.ellipse(i*64+16+j%2*32,y+14,11,9,0,0,7);g.fill()
      }
    }
    const trim=d.trim||c[1];
    rect(trim,0,0,256,49);rect(ink,0,0,256,15);
    for(let x=0;x<256;x+=12)rect('#50372788',x,23,2.6,17+x%5);
    rect(ink,0,45,256,4);
    g.fillStyle=trim;g.beginPath();g.ellipse(128,256,46,39,0,0,7);g.fill();
    g.lineWidth=3;g.strokeStyle=ink;g.stroke();
    g.beginPath();g.ellipse(128,256,40,33,0,0,7);
    g.setLineDash([7,6]);g.lineWidth=2;g.stroke();g.setLineDash([]);
    rect(trim,0,424,256,88);rect(ink,0,423,256,3);
    for(let x=0;x<256;x+=16)rect(ink,x,432,9,2.5);

    const map=new THREE.CanvasTexture(cv);map.anisotropy=4;
    const mat=new THREE.MeshBasicMaterial({map});
    cloth.set(key,mat);return mat
  }
  // Center, half width, loft, tangent angle, texture row. Fold the rim inward.
  const rings=[
    [0,.326,0,0,0,0],[0,.355,.084,.045,0,12],[0,.363,.106,.056,0,19],
    [0,.353,.115,.065,0,25],[0,.309,.114,.066,0,46],[0,.301,.104,.06,0,49],
    [0,.277,.099,.057,0,63],[.004,.258,.107,.063,0,75],[0,.218,.101,.061,0,97],[0,.135,.098,.061,0,145],[0,.03,.095,.06,0,200]
  ];
  for(let i=1;i<=8;i++){
    const a=i*Math.PI/16;
    // Taper into the heel without pinching the checks at the instep.
    const heel=.095-.006*Math.sin(2*a)**2;
    rings.push([.126*(1-Math.cos(a)),.03-.126*Math.sin(a),heel,.06,a,200+14*i])
  }
  for(const [x,r,h,v] of [[.23,.094,.06,369],[.33,.096,.061,424],[.366,.09,.054,447],[.4,.068,.043,471],[.419,.038,.024,493],[.425,0,0,512]])
    rings.push([x,-.096,r,h,Math.PI/2,v]);
  function sweep(rows){
    const p=[],uv=[],idx=[],N=20;
    rows.forEach(([x,y,r,h,a,v],j)=>{
      for(let i=0;i<=N;i++){
        const t=2*Math.PI*i/N,s=Math.sin(t),u=r*Math.cos(t);
        p.push(x+u*Math.cos(a),y+u*Math.sin(a),h*s);
        uv.push(i/N,1-v/512);

        const k=j*(N+1)+i;
        if(i&&j)idx.push(k-N-2,k-N-1,k,k-N-2,k,k-1)
      }
    });
    const geo=new THREE.BufferGeometry();
    for(const [name,data,size] of [['position',p,3],['uv',uv,2]])
      geo.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
    geo.setIndex(idx);geo.computeVertexNormals();
    const shell=geo.clone(),pos=shell.attributes.position;
    for(let i=0;i<pos.count;i++){
      const point=new THREE.Vector3().fromBufferAttribute(pos,i);
      point.addScaledVector(new THREE.Vector3().fromBufferAttribute(geo.attributes.normal,i),.009);
      pos.setXYZ(i,point.x,point.y,point.z)
    }
    // Reverse the shell triangles to ink the silhouette from outside.
    shell.setIndex(idx.slice().reverse());
    return {geo,shell}
  }
  const full=sweep(rings),top=sweep(rings.slice(0,10)),outline=new THREE.MeshBasicMaterial({color:ink});
  function model(key,cuff=false){
    const {geo,shell}=cuff?top:full,m=new THREE.Mesh(geo,fabric(key));
    const edge=new THREE.Mesh(shell,outline);edge.raycast=()=>{};m.add(edge);
    m.userData.sock=true;return m
  }
  function setDesign(group,key){
    const mat=fabric(key);group.traverse(m=>{if(m.userData.sock)m.material=mat})
  }
  const shade=new THREE.MeshBasicMaterial({color:'#502f21',transparent:true,opacity:.29,depthWrite:false});
  globalThis.worldShadows?.bind(shade,'contact')
  function pair(key){
    const group=new THREE.Group();
    const spin=new THREE.Group();
    group.add(spin);
    for(const side of [-1,1]){
      const m=model(key);
      // Stagger the cuffs so the pair reads from the side as well as head-on.
      m.position.set(-.14+side*.093,side*.045,side*.123);
      m.rotation.y=-side*.105;
      m.rotation.z=side*.08;
      spin.add(m)
    }
    const shadow=new THREE.Mesh(new THREE.CircleGeometry(.295,32),shade);
    shadow.rotation.x=-Math.PI/2;shadow.raycast=()=>{};group.add(shadow);
    // A stable target covers the gap between the socks throughout the turn.
    const hit=new THREE.Mesh(new THREE.CylinderGeometry(.315,.315,.72,16),
      new THREE.MeshBasicMaterial({visible:false,side:THREE.DoubleSide}));
    hit.position.y=.405;group.add(hit);
    let t=0;
    group.userData.animatePair=dt=>{
      t=(t+dt)%5;
      const angle=t*Math.PI*2/5,lift=Math.sin(2*angle);
      spin.rotation.y=angle-.45;
      spin.position.y=.317+.027*lift;
      shadow.scale.set(1-.04*lift,.75-.03*lift,1)
    };
    group.userData.animatePair(0);
    return group
  }
  function preview(key){
    const cv=document.createElement('canvas');cv.width=192;cv.height=112;
    const g=cv.getContext('2d'),wrap=fabric(key).map.image;
    for(const side of [-1,1]){
      g.save();g.translate(77+side*40,58);g.rotate(side*.14+.15);
      g.beginPath();g.moveTo(-17,-46);g.quadraticCurveTo(-1,-50,17,-46);
      g.lineTo(16,1);g.quadraticCurveTo(16,9,25,9);g.lineTo(41,9);
      g.bezierCurveTo(64,10,62,41,42,41);g.lineTo(4,41);
      g.quadraticCurveTo(-18,41,-17,18);g.closePath();
      g.save();g.clip();g.drawImage(wrap,0,8,128,275,-17,-49,34,90);
      g.translate(17,9);g.rotate(-Math.PI/2);g.drawImage(wrap,0,302,128,210,-32,0,32,40);
      g.restore();g.strokeStyle=ink;g.lineWidth=4;g.lineJoin='round';g.stroke();g.restore()
    }
    return cv
  }
  return {designs,model,pair,preview,setDesign,wrap:key=>fabric(key).map.image}
})();
