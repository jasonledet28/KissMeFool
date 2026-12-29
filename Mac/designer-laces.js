// The shop debits coins. Keep ownership and the last worn pair separate
// from Mrs. Bloom's reward so taking Lucky off restores the previous look.
globalThis.DESIGNER_LACES=(()=>{
  const ink='#261e19',cream='#fff7df';
  const styles=[
    {id:'picnic',name:'Picnic Checks',price:3,colors:['#ef372c',cream,'#ffbc25']},
    {id:'voltage',name:'Blue Bolts',price:5,colors:['#1750da','#ffde2e','#7cdeff']},
    {id:'daisy',name:'Sunny Daisies',price:6,colors:['#13846c',cream,'#ffc01b']},
    {id:'slices',name:'Melon Slice',price:7,colors:['#ff586d','#b9f363','#126453']},
    {id:'crosswalk',name:'Taxi Stripe',price:8,colors:['#ffbe16',ink,cream]},
    {id:'orbit',name:'After Midnight',price:10,colors:['#652bb1','#ff97d3','#57e5ed']},
    // Foot Rocker's front six keep their display order and saved IDs.
    {id:'splatter',name:'Wet Paint',price:6,colors:['#102855','#ff5b70','#7ff0bf']},
    {id:'scoop',name:'Two Scoops',price:5,colors:['#36b5be','#ff93af','#ffc249']},
    {id:'tabby',name:'Stoop Cat',price:7,colors:['#f6af49',ink,'#b54c31']},
    {id:'hearts',name:'Crush',price:4,colors:['#f9a4b5','#cf1739',cream]},
    {id:'ghosts',name:'Night Shift',price:9,colors:['#483883',cream,'#66e5c6']},
    {id:'split',name:'Half Pipe',price:6,colors:['#ed492c','#284abe','#ffcd43']},
    {id:'blossom',name:'Cherry Walk',price:8,colors:['#0c4750','#ffb5bf','#f95469']},
    {id:'smiles',name:'Good Morning',price:10,colors:['#2164c5','#ffd044',ink]},
    {id:'braid',name:'Dock Rope',price:5,colors:['#237c70','#b4ecc3','#ffc64d']},
    {id:'sprinkles',name:'Cake Crumbs',price:3,colors:['#743b40','#ffb0cb','#71ded6']},
    {id:'rim',name:'Swish',price:8,colors:['#642953','#ff8634',cream]},
    {id:'strata',name:'Color Run',price:7,colors:['#7446aa','#ef526a','#ffcd43']},
    {id:'star',name:'Bodega Gold',price:9,colors:[ink,'#ffc249',cream]},
    {id:'cherry',name:'Double Dip',price:6,colors:['#f8e6b6','#e02a42','#128060']},
    {id:'rails',name:'Express',price:4,colors:['#184c9a','#82d5ff',cream]},
    {id:'poppy',name:'Dot Dash',price:3,colors:['#db3831',cream,'#132e59']},
    {id:'skyline',name:'Last Train',price:8,colors:['#d7654a','#182f43','#ffcd53']},
    {id:'waves',name:'Rockaway',price:7,colors:['#13b7ae','#063869',cream]}
  ];
  const find=id=>styles.find(s=>s.id===id);
  const key='shoes.designer',saved=typeof MH==='undefined'?null:MH.load(key,null);
  const pairs=new Set(Array.isArray(saved?.owned)?saved.owned.filter(find):[]);
  const owned=id=>pairs.has(id);
  let current=owned(saved?.current)?saved.current:'';
  const equipped=()=>globalThis.LUCKY_LACES?.equipped()?'':current;
  function equip(id){
    if(id!==''&&!owned(id))return false;
    globalThis.LUCKY_LACES?.equip(false);
    current=id;
    MH.save(key,{owned:[...pairs],current});
    return true;
  }
  function grant(id){
    if(!find(id))return false;
    pairs.add(id);
    return equip(id);
  }
  function reset(){
    pairs.clear();current='';
    release(active);release(previous);active=previous=undefined;
    MH.save(key,{owned:[],current});
  }

  function canvas(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  function mark(g,d,fill,stroke,width=3){
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
  }
  function dot(g,x,y,r,color){
    g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  }
  // A 24-unit repeat, centred on the thread. The same marks are used on
  // the shop skein, on the shoe and on the stretched basketball cord.
  function motif(g,{id,colors:[,print,tip]}){
    g.fillStyle=print;
    switch(id){
      case 'picnic':
        g.fillRect(-12,-12,12,12);g.fillRect(0,0,12,12);break;
      case 'voltage':
        mark(g,'M3 -11 L-9 2 L-2 2 L-5 11 L10 -3 L2 -3 Z',print);break;
      case 'daisy':
        for(let i=0;i<5;i++)dot(g,6*Math.sin(1.257*i),-6*Math.cos(1.257*i),4.6,print);
        dot(g,0,0,4.3,tip);break;
      case 'slices':
        g.fillRect(-12,5,24,7);g.fillStyle=tip;g.fillRect(-12,9,24,3);
        dot(g,-6,0,2,ink);dot(g,5,-6,2,ink);break;
      case 'crosswalk':
        mark(g,'M-12 -12 H-4 L8 12 H0Z',print);mark(g,'M-1 -12 H3 L15 12 H11Z',tip);break;
      case 'splatter':
        mark(g,'M-12 -1L-6 -2 -10 -8 -4 -5 -2 -12 0 -5 6 -9 2 -2 10 -1 3 1 6 7 0 4 -3 10 -5 4 -10 6 -7 1Z',print);
        dot(g,8,7,3,tip);dot(g,-9,9,1.7,cream);dot(g,8,-7,2,tip);break;
      case 'scoop':
        mark(g,'M-6 -1L0 11 6 -1Z',tip);
        dot(g,0,-3,6,print);dot(g,-5,-1,3,print);dot(g,5,-1,3,print);
        dot(g,0,-8,3.5,cream);dot(g,-2,-4,1.3,ink);dot(g,3,-2,1.1,ink);break;
      case 'tabby':
        mark(g,'M-9 -4Q-10 -11 -4 -10L1 -8Q3 -3 -4 0Z M1 3Q8 -2 10 4L7 9Q2 9 1 3Z',tip);
        mark(g,'M-8 -2Q-14 -10 -5 -10 M0 -7Q4 -2 -2 0 M1 6Q-1 1 5 1 M10 3Q12 9 5 9',null,print,3.5);
        dot(g,8,-6,2.4,print);dot(g,-7,7,2.8,print);break;
      case 'hearts':
        mark(g,'M0 10C-17 -1 -8 -14 0 -6C8 -14 17 -2 0 10Z',print);
        mark(g,'M-6 -3Q-6 -6 -4 -6',null,tip,2);break;
      case 'ghosts':
        mark(g,'M-9 9L-8 -3C-8 -13 7 -13 7 -3L10 9 5 6 1 10 -3 6Z',print);
        dot(g,-3,-2,1.9,ink);dot(g,2,-2,1.9,ink);dot(g,9,-8,2,tip);break;
      case 'split':
        g.fillRect(-12,0,24,12);
        mark(g,'M-12 -1H12V1H-12Z M-5 -9H5V-6H-5Z M-10 5H0V8H-10Z',tip);break;
      case 'blossom':
        for(let petal=0;petal<5;petal++){
          g.save();g.rotate(2*Math.PI*petal/5);
          mark(g,'M0 0Q-8 -8 -3 -11L0 -9 3 -11Q8 -7 0 0Z',print);g.restore();
        }
        dot(g,0,0,4.4,tip);dot(g,0,0,1.9,cream);break;
      case 'smiles':
        dot(g,0,0,10.5,print);dot(g,-3,-3,1.8,tip);dot(g,3,-3,1.8,tip);
        mark(g,'M-6 1Q0 10 6 1',null,tip,2.4);break;
      case 'braid':
        mark(g,'M-12 1L0 -11H8L-4 1Z M0 11L-10 2H-2L8 11Z',print);
        mark(g,'M2 2L12 -8V-3L6 3Z M-12 8L-8 12H-12Z',tip);break;
      case 'sprinkles':
        mark(g,'M-9 -5L-7 0 M5 5L9 2',null,print,4);
        mark(g,'M-2 -2L3 1 M8 -7L7 -9',null,tip,4);
        mark(g,'M-8 8L-4 5 M-2 -9L1 -8',null,cream,3);dot(g,0,9,2,'#ffce40');break;
      case 'rim':
        dot(g,0,0,10.3,print);
        mark(g,'M-9 -5Q1 0 9 4 M-4 9Q-1 0 4 -9 M-9 4Q-1 3 -3 -10 M2 10Q1 2 10 -3',null,ink,1.8);
        dot(g,-9,-9,1.8,tip);break;
      case 'strata':
        for(const [i,color] of [print,tip,'#73c94c','#239bc5'].entries()){
          g.fillStyle=color;g.fillRect(-12+i*4.8,-12,5,24);
        }
        break;
      case 'star':
        mark(g,'M0 -11L3 -4L11 -3L5 2L7 10L0 6L-7 10L-5 2L-11 -3L-3 -4Z',print);
        mark(g,'M0 -9L0 0L-8 -3L-2 -3Z',tip);break;
      case 'cherry':
        mark(g,'M-5 5Q0 0 1 -8Q6 -2 5 4',null,tip,2.2);
        mark(g,'M1 -7Q5 -13 10 -8Q5 -4 1 -7Z',tip);
        dot(g,-5,5,5,print);dot(g,5,4,5,print);
        dot(g,-6,3,1.4,cream);dot(g,4,2,1.4,cream);break;
      case 'rails':
        mark(g,'M-12 -10L-3 0 -12 10 -4 10 5 0 -4 -10Z',print);
        mark(g,'M1 -10L10 0 1 10H5L14 0 5 -10Z',tip);break;
      case 'poppy':
        dot(g,-5,0,5.8,print);dot(g,6,-7,3.8,tip);dot(g,6,7,3.8,tip);break;
      case 'skyline':
        mark(g,'M-12 12V-5H-6V1H-2V-8H1V-11H4V-8H7V-2H12V12Z',print);
        g.fillStyle=tip;g.fillRect(-10,0,2.6,3.2);g.fillRect(.5,-5,3.3,3);g.fillRect(.5,3,3.3,3);g.fillRect(8,5,2,3);break;
      case 'waves':
        mark(g,'M-12 1Q-6 8 0 1T12 1V12H-12Z',print);
        mark(g,'M-12 1Q-6 8 0 1T12 1',null,tip,2.8);dot(g,-4,-6,3.7,'#ffda45');break;
      case 'orbit':
        mark(g,'M-4 -11 Q-3 -2 5 0 Q-3 1 -4 11 Q-5 2 -12 0 Q-5 -1 -4 -11Z',print);
        dot(g,8,-5,3.6,tip);dot(g,7,7,2,cream);break;
    }
  }
  function band(g,s,w,h){
    g.fillStyle=s.colors[0];g.fillRect(0,0,w,h);
    g.save();g.beginPath();g.rect(0,0,w,h);g.clip();
    g.scale(h/24,h/24);g.translate(12,12);
    for(let i=0;i<w;i+=h){motif(g,s);g.translate(24,0)}
    g.restore();
  }
  function swatch(id){
    const c=canvas(240,144),g=c.getContext('2d'),s=find(id);
    if(!s)return c;
    g.lineJoin=g.lineCap='round';
    g.translate(119,71);g.rotate(-.13);
    // The two free ends turn down around the band, with dipped tips.
    for(const [x,y,r] of [[12,16,.61],[-58,4,.85]]){
      g.save();g.translate(x,y);g.rotate(r);
      mark(g,'M0 -8 H55 L76 -6 V6 L55 8 H0Z',s.colors[2],ink,5);
      g.translate(0,-8);band(g,s,55,16);
      mark(g,'M55 0V16M61 2V14',null,ink,2.4);g.restore();
    }
    for(const [x,y,w] of [[-102,-45,200],[-107,-24,207],[-99,-3,205],[-102,18,199]]){
      g.save();g.translate(x,y);g.beginPath();g.roundRect(0,0,w,22,11);
      g.strokeStyle=ink;g.lineWidth=8;g.stroke();g.clip();band(g,s,w,22);g.restore();
    }
    mark(g,'M-35 -51 Q0 -48 34 -51 L33 44 Q1 48 -34 44Z',cream,ink,4);
    mark(g,'M-34 -43 H33 M-32 37 H32',null,ink,2);
    dot(g,0,-3,26,ink);dot(g,0,-3,23,s.colors[0]);
    g.translate(0,-3);g.scale(1.35,1.35);motif(g,s);
    return c;
  }

  // One interior seed per enclosed cotton shape, measured on the original
  // PNGs. Knot, loop, free end, aglet, then each pass through an eyelet.
  // Flooding within the drawn ink avoids painting the rings or the tongue.
  const seeds={
    jump:[168,99, 192,123, 180,137, 189,173, 164,123, 163,153, 164,180, 168,208],
    s1_f1:[138,67, 172,90, 164,103, 181,137, 146,96, 152,126, 153,155, 163,177, 176,185],
    s1_f2:[142,64, 175,87, 168,102, 182,138, 148,94, 152,124, 151,154, 158,176, 169,186],
    s1_f3:[145,62, 177,85, 169,99, 186,134, 150,92, 153,121, 154,148, 163,167, 176,178],
    s1_f4:[145,64, 176,89, 167,103, 182,139, 148,93, 151,122, 152,151, 165,171, 177,187],
    s2_f1:[148,64, 179,81, 172,99, 186,133, 153,94, 155,126, 149,158, 155,181, 165,192],
    s2_f2:[144,64, 176,85, 169,103, 183,141, 150,93, 153,127, 151,159, 156,184, 168,197],
    s2_f3:[146,65, 177,89, 170,106, 184,144, 151,96, 153,127, 152,157, 161,179, 173,192],
    s2_f4:[148,63, 177,89, 168,105, 180,145, 150,93, 152,125, 153,156, 164,178, 175,196],
    s3_f1:[166,91, 191,117, 178,130, 188,167, 161,115, 160,148, 162,175, 166,204],
    s3_f2:[176,75, 203,105, 189,117, 194,159, 171,103, 168,136, 166,167, 168,195, 175,218],
    s3_f3:[175,72, 205,98, 192,113, 201,154, 172,100, 169,135, 169,165, 175,194, 183,214],
    s3_f4:[162,67, 191,95, 178,108, 191,146, 160,94, 161,127, 163,158, 173,178, 185,192],
    s3_f5:[159,60, 195,81, 180,98, 197,135, 158,87, 162,120, 169,149, 181,167, 193,175],
  };
  const masks=new Map();
  function threads(n,{width:w,height:h,data}){
    if(masks.has(n))return masks.get(n);
    const used=new Uint8Array(w*h),groups=[];
    const points=seeds[n];
    for(let j=0;j<points.length;j+=2){
      const fill=[];
      function visit(p){
        if(used[p]||data[p*4]<=135||data[p*4+3]<=170)return;
        used[p]=1;fill.push(p);
      }
      visit(points[j]+points[j+1]*w);
      for(const p of fill){
        if(fill.length>850)break; // Fail closed on a broken outline.
        visit(p-1);visit(p+1);visit(p-w);visit(p+w);
      }
      groups.push(fill.length>850?[]:fill);
    }
    masks.set(n,groups);return groups;
  }
  function dye(n,im,s){
    const c=canvas(im.width,im.height),g=c.getContext('2d');
    g.drawImage(im,0,0);
    if(!s||!seeds[n])return c;
    const pixels=g.getImageData(0,0,c.width,c.height),rgba=pixels.data;
    const strip=canvas(120,12).getContext('2d');
    band(strip,s,120,12);
    const pattern=strip.getImageData(0,0,120,12).data;
    const [x,y]=seeds[n],colors=s.colors.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
    for(const [i,group] of threads(n,pixels).entries()){
      for(const p of group){
        const dx=p%c.width-x,dy=Math.floor(p/c.width)-y;
        // The loop and tip fan out from the knot. Carry the print along
        // their length rather than pinning it to a screen-space grid.
        const u=Math.floor(Math.hypot(dx,dy)),v=Math.round((i===1?dy-dx*.61:dx-dy*.43)+6);
        const k=4*(u%120+120*((v%12+12)%12)),grain=rgba[4*p]/255;
        for(let j=0;j<3;j++)rgba[p*4+j]=grain*(i===1||i===2?pattern[k+j]:colors[i===3?2:0][j]);
      }
    }
    g.putImageData(pixels,0,0);return c;
  }
  // Keep the two most recently rendered styles, including the last pair
  // while both shoe cards switch. Only dispose textures made for these laces.
  let active,previous;
  function release(pair){
    if(!pair)return;
    for(const tex of pair.frames.values()){
      // The game's tongue-free version owns a separate GPU texture.
      if(typeof sockTextures!=='undefined'){
        sockTextures.get(tex)?.dispose();
        sockTextures.delete(tex);
      }
      tex.dispose();
    }
  }
  function texture(n){
    const s=find(equipped());
    if(!s||!seeds[n])return;
    if(active?.id!==s.id){
      if(previous?.id!==s.id){
        release(previous);
        previous={id:s.id,frames:new Map()};
      }
      [active,previous]=[previous,active];
    }
    const frames=active.frames;
    if(!frames.has(n)){
      const original=shoeTex(n);
      if(!original.image?.width)return;
      const tex=new THREE.CanvasTexture(dye(n,original.image,s));
      tex.anisotropy=original.anisotropy;frames.set(n,tex);
    }
    return frames.get(n);
  }
  const cords=new WeakMap();
  function dressCord(material){
    const map=material.map,c=map.image,id=equipped();
    let saved=cords.get(map);
    if(!saved){
      if(!id||c.width!==64||c.height!==256)return;
      saved={id:'',paper:c.getContext('2d').getImageData(0,0,64,256)};cords.set(map,saved);
    }
    if(saved.id===id)return;
    const g=c.getContext('2d'),s=find(id);
    g.putImageData(saved.paper,0,0);
    if(s){
      g.save();g.translate(50,0);g.rotate(Math.PI/2);
      band(g,s,material.depthWrite?230:256,36);g.restore();
      if(material.depthWrite){g.fillStyle=s.colors[2];g.fillRect(18,234,28,19)}
    }
    saved.id=id;map.needsUpdate=true;
  }
  // Use the same decoded, smiley-patched art as the player. The window can
  // be constructed at scene startup, before the idle image has decoded.
  function withShoe(c,draw,ready){
    const base=shoeTex(PS.idleFrame);
    function paint(){draw(c.getContext('2d'),base.image);ready?.()}
    if(base.image?.width)paint();
    else base.image.addEventListener('load',paint,{once:true});
    return c;
  }
  function preview(id){
    const n=PS.idleFrame,{w,h}=SHOE_META[n];
    return withShoe(canvas(w,h),(g,im)=>g.drawImage(dye(n,im,find(id)),0,0));
  }
  function marker(g,back){
    const blue='#1645ad',red='#eb4732';
    g.lineJoin=g.lineCap='round';
    // Ballpoint skyline on the rubber and a little racing stripe.
    mark(g,'M19 193 L34 191 L33 181 L47 180 L47 190 L54 191 L55 183 L65 183 L66 194 L76 196 L77 180 L84 178 L88 186 L88 199 L97 202 L98 193 L111 197 L111 206 Q132 215 146 215',null,blue,3);
    mark(g,'M28 229 Q65 218 119 235 M125 236 L142 239',null,red,3);
    mark(g,'M100 68 L95 58 M116 62 L118 49 M131 66 L136 58 M140 73 L146 70',null,red,3.6);
    if(back){
      mark(g,'M75 85 Q52 60 47 85 Q47 99 71 111 Q92 101 90 85 Q88 74 75 85Z',red,ink,2.8);
      mark(g,'M38 133 Q49 117 58 132 T81 136 M40 143 Q49 127 58 142 T79 146',null,blue,4);
    }else{
      mark(g,'M83 61 L51 104 L68 100 L44 145 L88 88 L71 91 Z','#ffcf19',blue,4);
      mark(g,'M71 128 L80 122 M78 138 L91 130 M84 147 L92 142',null,red,3.6);
      mark(g,'M118 159 Q135 167 144 146 L144 158 M144 146 L132 149',null,blue,3.5);
    }
  }
  function windowArt(ready){
    return withShoe(canvas(600,420),(g,im)=>{
      const shoe=dye(PS.idleFrame,im,find('picnic'));
      for(const [x,y,k,back] of [[250,13,1.37,true],[11,57,1.37,false]]){
        g.save();g.translate(x,y);g.scale(k,k);
        g.drawImage(shoe,0,0);marker(g,back);g.restore();
      }
    },ready);
  }
  function windowTexture(){
    let tex;
    const art=windowArt(()=>{if(tex)tex.needsUpdate=true});
    tex=new THREE.CanvasTexture(art);tex.anisotropy=4;return tex;
  }
  // Foot Rocker's west shutter.
  function muralTexture(){
    const k=8,c=canvas(78*k,104*k),g=c.getContext('2d');
    const teal='#529889',coral='#e36d51',gold='#ffc443',paper='#f6e9c9';
    g.scale(k,k);g.lineCap=g.lineJoin='round';
    g.fillStyle='#303336';g.fillRect(0,0,78,104);
    const stripe=(d,color)=>mark(g,d,color);
    stripe('M0 0 H53 L0 61Z',teal);
    stripe('M0 0 H35 L0 40Z',coral);
    stripe('M0 0 H23 L0 26Z',gold);
    stripe('M0 0 H16 L0 18Z',paper);
    stripe('M0 0 H11 L0 12Z','#303336');
    stripe('M78 50 V104 H26Z',teal);
    stripe('M78 61 V104 H40Z',gold);
    stripe('M78 68 V104 H46Z',coral);
    stripe('M78 85 V104 H61Z',paper);
    stripe('M78 90 V104 H65Z','#303336');
    mark(g,'M-2 78 L22 51 M-2 85 L11 70 M52 85 L75 61',null,paper,1.3);
    mark(g,'M51 11 L56 5 M57 13 L66 5 M64 15 L70 12',null,gold,1.7);
    // A family pickup game. The smaller jersey overlaps the big one,
    // and both players reach in to share the smiley ball.
    const layer=canvas(c.width,c.height),p=layer.getContext('2d');
    p.scale(k,k);p.lineCap=p.lineJoin='round';
    const paint=(d,color,width=1.5)=>mark(p,d,color,ink,width);
    const stroke=(d,width=1,color=ink)=>mark(p,d,null,color,width);
    function local(x,y,angle,draw){
      p.save();p.translate(x,y);p.rotate(angle);draw();p.restore();
    }
    function arm(d){stroke(d,5.8);stroke(d,3.05,cream)}
    function jersey(small){
      paint('M-9 -3 Q-14 -2 -16 2 Q-12 11 -17 14 L-20 54 H20 L17 14 Q12 10 16 2 Q13 -1 9 -3Z',gold);
      stroke('M-14 1 Q-10 9 -14 14 M14 1 Q10 9 14 14 M-9 1 Q0 13 9 1',.9);
      stroke('M-13 16 L-15 40 M13 16 L15 40',1.6,coral);
      local(small?0:-5,small?16:15,0,()=>{
        stroke('M-3 -3 C-2 -9 6 -6 2 -1 L-3 5 H3',1.8);
        if(!small)stroke('M8 -6 L5 1 H13 M11 -5 V5',1.8);
      });
    }
    function face(kid){
      paint('M-16 -3 C-23 -5 -22 5 -16 5 C-14 21 13 22 16 5 C22 5 23 -5 16 -3 L15 -8 Q13 -19 0 -19 Q-15 -19 -16 -7Z',cream);
      for(const s of [-1,1]){
        p.beginPath();p.ellipse(5.4*s,1,1.46,2.65,0,0,Math.PI*2);p.fillStyle=ink;p.fill();
        if(kid){
          dot(p,s*9,4,.56,ink);dot(p,s*11,3,.52,ink);dot(p,s*10,5.7,.53,ink);
        }else stroke(s<0?'M-9 -4 Q-7 -5 -4 -4':'M4 -5 Q7 -7 9 -6',1.15);
      }
      stroke(kid?'M-4 7 Q1 12 5 6':'M-5 6 Q-1 12 5 7',1.2);
    }
    arm('M14 51 Q2 61 4 80 M39 50 Q64 58 68 78');
    local(23,47,.04,()=>jersey(false));
    local(24,28,.16,()=>{
      face(false);
      paint('M-15 6 Q-11 12 -6 12 Q0 14 7 12 Q12 11 15 6 C12 22 -12 22 -15 6Z',ink,.7);
      stroke('M-4 15 l1 .6 M0 15 l.5 .5 M3 14.5 l.8 .5',.5,'#896b54');
      stroke('M-4 -14 Q0 -16 4 -15',.8,'#c9ac84');
    });
    arm('M44 74 Q35 79 31 87 M64 74 Q70 79 69 88');
    local(53,71,-.065,()=>{p.scale(.82,.85);jersey(true)});
    local(51,54,-.16,()=>{
      p.scale(.85,.85);
      paint('M10 -15 C15 -30 32 -24 29 -14 Q27 -8 32 -5 Q25 1 21 -5 Q20 0 16 -3Z',ink);
      stroke('M18 -18 Q24 -22 26 -16',.85,'#876858');
      stroke('M11 -20 Q17 -18 17 -12',3,coral);
      face(true);
      paint('M-16 0 Q-23 -9 -15 -18 Q-5 -28 7 -22 Q22 -19 16 0 Q11 -3 9 -12 Q1 -4 -12 -5Z',ink);
      paint('M-18 -13 Q0 -17 18 -12 L18 -7 Q2 -12 -18 -8Z',coral,1.2);
      stroke('M-16 -11 Q0 -15 16 -10',.9,paper);
    });
    local(26,90,-.22,()=>{
      paint('M-15 0 C-15 -20 15 -20 15 0 C15 20 -15 20 -15 0Z','#ec773c',1.8);
      stroke('M-15 0 Q1 -4 15 0 M0 -15 Q-4 0 0 15 M-8 -12 Q1 0 -9 12 M10 -11 Q1 0 10 11',1.1);
      dot(p,1,1,6,ink);dot(p,1,1,5,gold);
      dot(p,-.6,0,.65,ink);dot(p,2.7,0,.65,ink);stroke('M-1 2 Q1 4 3 2',.72);
    });
    function palm(x,y,r,s){
      local(x,y,r,()=>{
        p.scale(s,Math.abs(s));
        if(!globalThis.castArt?.paint(p,'Hands/Open',cream,ink,2.85,1.197)){
          paint(approvedPalm,cream,2.85);stroke(approvedPalmFolds,1.45);
        }
      });
    }
    arm('M3.9 77 Q3 84 14 87 M69 86 Q72 98 42 93');
    stroke('M3.94 74 L3.9 78 M68.6 83 L69.1 87',3,cream);
    palm(13,87,-1.1,-.47);palm(42,93,1.43,.39);
    const edge=canvas(c.width,c.height),e=edge.getContext('2d');
    e.drawImage(layer,0,0);e.globalCompositeOperation='source-in';e.fillStyle=paper;e.fillRect(0,0,c.width,c.height);
    for(let i=0;i<12;i++)g.drawImage(edge,1.25*Math.sin(i*Math.PI/6),1.25*Math.cos(i*Math.PI/6),78,104);
    g.drawImage(layer,0,0,78,104);
    for(let y=1;y<104;y+=4.5){
      g.fillStyle='rgba(35,36,38,.24)';g.fillRect(0,y,78,.47);
      g.fillStyle='rgba(255,248,213,.09)';g.fillRect(0,y+.47,78,.26);
    }
    const tex=new THREE.CanvasTexture(c);tex.anisotropy=4;return tex;
  }
  return {styles,owned,equipped,grant,equip,reset,texture,dressCord,swatch,band,dye,preview,windowArt,windowTexture,muralTexture};
})();
