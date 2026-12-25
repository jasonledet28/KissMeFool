// Each entry is [motif, centre x, centre y, width, clockwise degrees, mirror].
// Layouts read back to front on a 1000 × 700 grid. The park uses a shorter wall.
// Numbers refer to the original street sticker sheet. Named pieces are drawn below.
function createMuralKit(THREE,rects){
  const walls={
    carroll:[[24,714,495,455],[11,502,545,317],[18,244,145,216,-12],[0,342,357,526,-6],[16,720,239,203,12],[19,888,353,109,13],[2,100,510,94,-14],[8,232,595,156,-8],[23,392,578,134],[3,655,527,197,10],[21,517,118,83],[20,889,554,73]],
    express:[[11,345,249,408],[24,668,303,422],[12,256,493,426],[12,688,484,424],[10,224,247,358,-12],[4,154,95,146,-16],[14,479,132,159],[16,676,249,214,14],[7,865,155,125,8],[13,473,539,572],[8,859,576,172,-9],[21,91,413,82]],
    radio:[[12,230,403,367],[12,720,368,399],[27,720,534,413],[24,248,555,322],[15,281,292,345,-7],[1,618,352,218,5],[17,445,534,349,-3],[7,822,168,145,14],[21,533,110,117],[20,865,377,113],[23,127,562,148,-9]],
    skate:[[3,155,190,212,-12],[12,263,531,416],[24,747,537,373],[18,804,127,154,12],['bolt',771,330,164,10],[19,890,316,102,9],['board',440,455,394,-23],[15,403,245,295,18],[21,590,453,100],['can',883,554,109,18],[22,608,140,91]],
    garden:[['rainbow',576,246,672],[12,689,374,381],[11,242,466,387],[27,638,496,429],['flower',818,422,260,12],['flower',688,549,168,-18],['flower',132,551,156,20],[15,334,306,322,-9],[17,426,551,303],[21,100,142,105],[22,877,141,109],[6,151,290,72]],
    cloud:[[24,513,274,488],[11,245,350,347],[27,741,541,393],[25,440,598,307],[16,404,274,247,17],['board',441,491,420,-19],[14,753,163,184,9],[19,844,367,160,12],[2,122,260,112,-18],['bolt',146,468,113,9],[8,242,132,180,-12]],
    crew:[['swash',257,259,399,9],['swash',689,310,455,-9],[1,212,268,184,17],[4,225,113,120,9],[16,503,270,221,-7],['shades',500,229,174,-8],[1,782,257,189,11],['hat',805,118,188,12],['blue',303,490,434,-4],['blue',649,494,425,3,1],[0,489,488,330,-5],[2,104,546,116,-8],['can',799,536,119,-14],['bolt',897,393,101,10],[21,358,139,101],[7,635,139,86,9]],
    flock:[['swash',288,260,498,-6],['swash',696,269,488,8],[11,199,241,321],[24,798,201,317],['wing',370,185,226,-12],['wing',658,178,211,11,1],['flying',514,241,284,0,1],['shades',524,153,176,-9],['bird',189,267,213,-8,1],['hat',185,161,143,-9],['bird',807,266,210,9],[4,827,131,127,11],['blue',284,493,447,-4],['blue',657,490,437,2,1],[0,473,487,297,-6],['can',852,517,105,18],[21,330,372,121],[21,691,350,119],['bolt',91,467,93]]
  };
  const sheet=document.createElement('canvas');sheet.width=2048;sheet.height=1720;
  const pen=sheet.getContext('2d'), tiles=Object.assign({},rects);
  const ink='#291b17',gold='#ffc536',cream='#ffe4ba',red='#f27541',blue='#61bbd0';
  let slot=0,seed=36;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function tile(name,w,h,paint){
    const x=8+256*(slot%8),y=960+256*Math.floor(slot++/8),s=240/Math.max(w,h);
    tiles[name]=[x,y,w*s,h*s];
    pen.save();pen.translate(x,y);pen.scale(s,s);pen.lineCap=pen.lineJoin='round';
    paint();
    pen.globalCompositeOperation='source-atop';
    for(let i=0;i<w*h/12;i++){
      pen.fillStyle=i%3?'rgba(41,25,15,.15)':'rgba(255,244,219,.33)';
      pen.fillRect(rand()*w,rand()*h,rand()*1.9,rand()*1.9);
    }
    pen.restore();
  }
  function path(d,fill,line=4){
    const p=new Path2D(d);
    if(fill){pen.fillStyle=fill;pen.fill(p)}
    if(line){pen.strokeStyle=ink;pen.lineWidth=line;pen.stroke(p)}
  }
  tile('bolt',75,110,()=>path('M34 5L70 9 43 43 64 47 6 105 26 60 5 56Z',gold));
  tile('board',160,45,()=>{
    path('M23 24C15 46 43 44 38 24M119 25C113 45 138 45 134 24',gold);
    path('M4 8Q8 1 22 10Q29 16 68 14L132 13Q152 -2 156 9Q153 24 132 26L25 27Q6 24 4 8Z',red);
    path('M30 30l1 3M126 31l1 2M54 20l29 -1',null,2);
  });
  tile('rainbow',200,110,()=>{
    for(const [i,c] of [red,gold,'#ae7897',blue].entries()){
      const r=96-i*13;
      path('M'+(100-r)+' 106 a'+r+' '+r+' 0 0 1 '+(2*r)+' 0 h-13 a'+(r-13)+' '+(r-13)+' 0 0 0 '+(26-2*r)+' 0Z',c,3);
    }
  });
  tile('flower',100,100,()=>{
    path('M30 33C8 0 51 -7 54 26C74 -9 103 24 75 39C110 38 98 80 71 67C85 100 45 108 45 75C20 111 -1 73 26 61C-11 62 3 22 30 33Z','#f99764');
    path('M31 49C32 22 73 23 71 51C70 77 29 76 31 49Z',gold,3);
    path('M45 40v5M56 40v4M40 51Q51 67 62 50',null,3);
  });
  tile('can',70,120,()=>{
    path('M25 25L26 7 45 6 46 27M6 37Q13 11 36 16Q58 17 63 37L63 109Q32 119 6 110Z',cream);
    path('M6 36Q30 30 63 36L64 101Q33 108 7 102Z',red);
    path('M15 83L13 53 28 67 36 46 44 67 57 55 53 83Z',gold,3);
  });
  tile('shades',110,45,()=>path('M4 7Q36 3 53 10Q88 2 106 6L102 15C99 47 69 48 62 27Q55 12 48 28C37 49 8 42 8 15Z',ink,2)||path('M14 12L35 11 15 22M68 14L91 10 71 21',red,0));
  tile('hat',96,59,()=>{
    path('M9 39C4 -3 84 -15 86 38L92 49Q63 38 7 54Z',blue);
    path('M9 35Q34 27 86 31M25 30Q26 14 37 10M52 28L52 11M72 27L66 15M18 42v5M35 39v5M57 37v5M76 37v5',null,2);
  });
  tile('wing',104,116,()=>path('M95 108Q55 116 16 83Q2 69 32 76C-5 51 1 34 36 53C-9 10 19 4 49 34C24 -7 63 -7 80 46Q93 69 95 108Z',cream));
  for(const pose of ['bird','flying'])tile(pose,123,128,()=>{
    path('M43 95L42 116 29 120 47 119M73 96L74 116 65 121 85 118',null,4);
    path('M24 78C34 54 17 30 40 12C69 -9 99 16 90 43C80 73 109 75 117 90L88 89Q80 109 48 106C23 104 16 90 24 78Z','#cfc4b9');
    path('M32 43L41 52 46 45 53 53 59 46 66 52 75 44 84 47 84 61 71 69 66 62 59 71 52 63 45 69 39 60 30 64Z','#68a7a0',0);
    if(pose==='bird'){
      path('M46 81C48 56 83 54 105 88Q56 101 46 81Z','#e2d6c9',3);
      path('M63 73l7 8M74 72l8 9',null,3);
    }
    path('M29 27L5 37 30 40Z',gold,3);path('M45 24a5 6 0 1 0 1 0Z',ink,1);
  });
  for(const [key,color] of [['swash','#bd7d91'],['blue',blue]])tile(key,160,96,()=>{
    path('M6 54Q1 34 32 35Q25 12 58 20Q87 -9 109 20Q151 7 141 40Q168 63 139 73L126 71 124 86 122 70Q92 89 76 68Q52 83 33 69L30 91 27 68Q8 72 6 54Z',color,3);
    path('M16 52Q22 42 34 44M112 26Q129 19 132 32','#ffffff44',1.8);
  });
  tile('bloomFlower',100,100,()=>{
    path('M34 32C12 2 58 -9 60 25C91 4 111 49 75 52C106 78 65 108 52 73C41 110 1 88 25 60C-10 62 -3 16 34 32Z','#fff9e9',6);
    path('M33 48C33 26 67 25 67 48C67 70 33 71 33 48Z',gold,5);
    path('M42 44Q43 40 48 40',null,2);
  });
  tile('spritzCap',100,120,()=>{
    path('M39 21V6H61V21Z',gold,4);path('M50 12v1',ink,6);
    path('M13 37Q16 15 49 19Q85 14 88 37V108H13Z','#679696');
    path('M12 38H88V106H12Z','#fff6df');
    path('M12 37H88V56Q73 42 63 60T49 57Q42 41 31 53T12 51Z',red,4);
    path('M8 33Q50 37 92 32V42Q49 46 8 42ZM8 103Q52 108 92 102V113Q51 118 8 113Z',cream,4);
    path('M37 72v5M62 72v5',ink,7);path('M40 88Q49 97 59 87',null,4);
  });
  tile('suds',110,100,()=>{
    for(const [x,y,r] of [[36,59,31],[81,25,19],[86,75,13]]){
      pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);pen.fillStyle='#a3e2e1';pen.fill();pen.strokeStyle=ink;pen.lineWidth=4;pen.stroke();
      pen.beginPath();pen.arc(x,y,r*.68,3.5,4.7);pen.strokeStyle='#fff9e9';pen.stroke();
    }
  });
  const map=new THREE.CanvasTexture(sheet);map.anisotropy=4;
  // Compute both the photo and the world corners from the same ordered parts.
  function parts(key,draw){
    for(const [id,x,y,w,angle=0,flip=false] of (Array.isArray(key)?key:walls[key])){
      const r=tiles[id],h=w*r[3]/r[2];
      draw(r,x,y,w,h,angle*Math.PI/180,flip);
    }
  }
  function make(key,w,h,point=(u,v)=>[(u-.5)*w,(.5-v)*h,0]){
    const pos=[],uv=[],indices=[];
    parts(key,([sx,sy,sw,sh],x,y,pw,ph,t,flip)=>{
      const b=pos.length/3,c=Math.cos(t),s=Math.sin(t);
      for(const [u,v] of [[0,1],[1,1],[1,0],[0,0]]){
        const dx=(u-.5)*pw,dy=(v-.5)*ph;
        pos.push(...point((x+c*dx-s*dy)/1000,(y+s*dx+c*dy)/(key==='flock'?646:700)));
        uv.push((sx+(flip?1-u:u)*sw)/sheet.width,1-(sy+v*sh)/sheet.height);
      }
      indices.push(b,b+1,b+2,b,b+2,b+3);
    });
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);
    const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:.06,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
    mesh.userData.mural=key;mesh.renderOrder=1;return mesh;
  }
  function photo(g,key){
    parts(key,(r,x,y,w,h,t,flip)=>{
      g.save();g.translate(x,y);g.rotate(t);if(flip)g.scale(-1,1);
      g.drawImage(sheet,...r,-w/2,-h/2,w,h);g.restore();
    });
  }
  return {make,photo,tiles,sheet,ready:false,setAtlas(img){pen.drawImage(img,0,0);map.needsUpdate=true;this.ready=true}};
}
