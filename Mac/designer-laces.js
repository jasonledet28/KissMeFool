// The shop debits coins. Keep ownership and the last worn pair separate
// from Mrs. Bloom's reward so taking Lucky off restores the previous look.
globalThis.DESIGNER_LACES=(()=>{
  const ink='#261e19',cream='#fff7df';
  // Preserve the original IDs and first six displays in Foot Rocker.
  const collections={
    Classics:[
      {id:'picnic',name:'Picnic Checks',price:3,colors:['#ef372c',cream,'#ffbc25']},
      {id:'voltage',name:'Blue Bolts',price:5,colors:['#1750da','#ffde2e','#7cdeff']},
      {id:'daisy',name:'Sunny Daisies',price:6,colors:['#13846c',cream,'#ffc01b']},
      {id:'slices',name:'Melon Slice',price:7,colors:['#ff586d','#b9f363','#126453']},
      {id:'crosswalk',name:'Taxi Stripe',price:8,colors:['#ffbe16',ink,cream]},
      {id:'orbit',name:'After Midnight',price:10,colors:['#652bb1','#ff97d3','#57e5ed']},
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
    ],
    'City & Play':[
      {id:'citystoop',name:'Brownstone',price:7,colors:['#562744','#f58755','#ffdd75']},
      {id:'citybridge',name:'East River',price:9,colors:['#16488e','#fff0c4','#5df2de']},
      {id:'cityhydrant',name:'Open Hydrant',price:5,colors:['#74dcf2','#dc2840','#97203b']},
      {id:'citybike',name:'Bike Lane',price:7,colors:['#127961',cream,'#ffcf35']},
      {id:'citybus',name:'Field Trip',price:4,colors:['#453584','#ffbf25','#91e8ed']},
      {id:'cityboombox',name:'Block Party',price:8,colors:['#f14369',ink,'#5ae5da']},
      {id:'cityvinyl',name:'Side B',price:6,colors:['#ba99f6',ink,'#ff604b']},
      {id:'cityjam',name:'Offbeat',price:3,colors:['#112b4f','#ff7796','#ffd230']},
      {id:'citytank',name:'Roof Deck',price:8,colors:['#ec7741','#382441','#ffd490']},
      {id:'citylamp',name:'Porch Light',price:5,colors:['#244356','#ffcd39','#77dec1']},
      {id:'playtennis',name:'Love All',price:6,colors:['#4262bd','#d3f738',cream]},
      {id:'playball',name:'Sandlot',price:5,colors:['#193b61',cream,'#df3925']},
      {id:'playfootball',name:'Touchdown',price:7,colors:['#87e1a4','#9e372a',cream]},
      {id:'playpins',name:'Spare Pair',price:6,colors:['#365493',cream,'#ff4940']},
      {id:'playpaddle',name:'Ping Pong',price:4,colors:['#025a68','#ff5a46','#ffbf60']},
      {id:'playskate',name:'Roll Call',price:9,colors:['#fc9abe','#433388','#ee512a']},
      {id:'playarcade',name:'Extra Life',price:10,colors:['#512673','#50e8eb','#ff5277']},
      {id:'playrook',name:'Castle Club',price:8,colors:['#224232','#f8ecc7','#fcab47']},
      {id:'playpuzzle',name:'Last Piece',price:4,colors:['#8a1959','#ffbb30','#5af3d2']},
    ],
    'Snacks & Pets':[
      {id:'foodpizza',name:'Corner Slice',price:3,colors:['#127040','#ffdf50','#ec3220']},
      {id:'foodegg',name:'Over Easy',price:4,colors:['#2662c4',cream,'#ffaf04']},
      {id:'foodpretzel',name:'Salt Twist',price:5,colors:['#762646','#ffac26',cream]},
      {id:'foodbanana',name:'Banana Peel',price:4,colors:['#6629a6','#ffdd29','#fd9223']},
      {id:'foodmaki',name:'Maki Roll',price:8,colors:['#ff5948',cream,'#7bd12b']},
      {id:'foodfries',name:'Small Fry',price:5,colors:['#6addec','#e32b34','#ffcf20']},
      {id:'foodberry',name:'Berry Patch',price:6,colors:['#a5f8ce','#e91c46','#006341']},
      {id:'foodcandy',name:'Taffy',price:3,colors:['#fff292','#9932bd','#ff4580']},
      {id:'foodpepper',name:'Hot Stuff',price:7,colors:['#ffb619','#db152a','#00593d']},
      {id:'fooddonut',name:'Pink Glaze',price:6,colors:['#034d69','#ff80bc','#f49c40']},
      {id:'wildpaw',name:'Paw Prints',price:4,colors:['#ff8aad',ink,cream]},
      {id:'wildbones',name:'Fish Bones',price:6,colors:['#172f4e',cream,'#4debe1']},
      {id:'wildmonarch',name:'Monarch',price:9,colors:['#9693fc','#ff7f11',cream]},
      {id:'wildturtle',name:'Slow Lane',price:7,colors:['#3fc9dc','#025735','#a4e72e']},
      {id:'wildzebra',name:'Zebra Rush',price:8,colors:[ink,cream,'#0adacf']},
      {id:'wildbee',name:'Honey Run',price:7,colors:['#148572','#ffcb1d',cream]},
      {id:'wildfox',name:'Red Fox',price:9,colors:['#30357e','#ff6522',cream]},
      {id:'wildocto',name:'Eight Arms',price:10,colors:['#361950','#f66986','#ffcf46']},
      {id:'wildpanda',name:'Bamboo',price:8,colors:['#abd842',cream,ink]},
    ],
    'Outdoors':[
      {id:'sunsup',name:'Sunrise Ferry',price:6,colors:['#65326e','#ffbf2e','#ff7061']},
      {id:'waxing',name:'Moonwalk',price:8,colors:['#25224e','#feeba0','#93abff']},
      {id:'saturn',name:'Planet Head',price:9,colors:['#182745','#ff685d','#ffdc73']},
      {id:'meteor',name:'Make a Wish',price:8,colors:['#2a4ca4','#fdc725','#67e6dc']},
      {id:'saucer',name:'Take Me Up',price:10,colors:['#39205e','#8ff4a3','#ff8bcc']},
      {id:'shower',name:'Rain Check',price:5,colors:['#17557b',cream,'#53daf3']},
      {id:'sunbow',name:'Double Rainbow',price:7,colors:['#6237a0','#ff7073','#ffcb32']},
      {id:'frost',name:'Snow Day',price:4,colors:['#3a71ae',cream,'#94edee']},
      {id:'caldera',name:'Hot Lava',price:6,colors:['#1a3d47','#ff5739','#ffbe29']},
      {id:'peak',name:'Summit Club',price:7,colors:['#f39062','#285965',cream]},
      {id:'spruce',name:'Upstate',price:5,colors:['#0b473f','#9ddc94','#ffb931']},
      {id:'prickly',name:'No Hugs',price:7,colors:['#ffb54b','#096655','#ed4150']},
      {id:'maple',name:'Leaf Pile',price:5,colors:['#712638','#f58737','#ffd458']},
      {id:'toadstool',name:'Fairy Ring',price:8,colors:['#165b54','#fb656d',cream]},
      {id:'tulip',name:'Spring Break',price:5,colors:['#ffefc2','#ed3159','#007454']},
      {id:'bonfire',name:'Campfire',price:6,colors:['#422843','#ff6041','#ffdb4f']},
      {id:'bearing',name:'True North',price:7,colors:['#105a76','#ff5845',cream]},
      {id:'skiff',name:'Red Hook',price:6,colors:['#197694',cream,'#ffae39']},
      {id:'scallop',name:'Shell Island',price:5,colors:['#914963','#ffbabe','#ffdf89']},
    ],
    'Patterns':[
      {id:'weaveargyle',name:'Ace Argyle',price:5,colors:['#112d70','#f72f49',cream]},
      {id:'weavehound',name:'Houndstooth',price:7,colors:['#cefd34',ink,'#ff4e87']},
      {id:'weavecube',name:'Box Shift',price:8,colors:['#352370','#28d5d2','#ffe058']},
      {id:'weavekey',name:'Greek Key',price:6,colors:['#005cb8',cream,'#f89033']},
      {id:'weavebasket',name:'Basket Case',price:5,colors:['#48173d','#fc609b','#ffbd3d']},
      {id:'weaverings',name:'Spin Cycle',price:8,colors:['#fc347f',ink,cream]},
      {id:'weavefan',name:'Sea Fan',price:6,colors:['#04374d','#27d5ad','#c3fbeb']},
      {id:'weavezig',name:'Sharp Turn',price:4,colors:['#5f21c8','#ebfa21','#ff8751']},
      {id:'weavechips',name:'Terrazzo',price:7,colors:['#f0c2ad','#14324b','#dc3923']},
      {id:'weavemoire',name:'Mirage',price:9,colors:['#131138','#9c6cff','#8efdfb']},
      {id:'weavelattice',name:'Fishnet',price:4,colors:['#bf145b','#ffa64a',cream]},
      {id:'weavequilt',name:'Cut Cloth',price:6,colors:['#155d50','#d2ee86','#ff8451']},
      {id:'weavespin',name:'Pinwheel',price:9,colors:['#3c1779','#ff5668','#40e7ed']},
      {id:'weavecable',name:'Cable Knit',price:8,colors:['#902b13','#ffb858',cream]},
      {id:'weavebrick',name:'Brick Bond',price:3,colors:['#381633','#e3472e','#ff805e']},
      {id:'weavelinks',name:'Gold Chain',price:10,colors:['#162330','#ffb30b','#fff397']},
      {id:'weaveturn',name:'Roundabout',price:6,colors:['#174d97','#95e4fb','#fd96b3']},
      {id:'weavecode',name:'Scan Line',price:5,colors:['#0f5548','#7dfd45','#ffc9b5']},
      {id:'weavesteps',name:'High Step',price:7,colors:['#791854','#ff8849','#ffd353']},
    ],
  };
  const styles=Object.values(collections).flat();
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
  function motif(g,{id,colors:[base,print,tip]}){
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
      case 'citystoop':
        mark(g,'M-10 7V-9H10V7H3V-1H-3V7Z M-5 6H5V8H-5Z M-8 9H8V11H-8Z',print);
        mark(g,'M-8 -7H-5V-3H-8Z M-2 -7H2V-3H-2Z M5 -7H8V-3H5Z M-8 0H-5V4H-8Z M5 0H8V4H5Z',tip);
        mark(g,'M-11 -10H11',null,cream,2);break;
      case 'citybridge':
        mark(g,'M-12 2Q-8 1 -6 -8Q0 6 6 -8Q8 1 12 2M-12 4H12',null,print,2);
        mark(g,'M-6 6V-9M6 6V-9',null,print,3);
        mark(g,'M-12 9Q-9 6 -6 9T0 9T6 9T12 9',null,tip,2.5);break;
      case 'cityhydrant':
        mark(g,'M-6 -5Q-5 -11 0 -11Q5 -11 6 -5V8H9V11H-9V8H-6V4H-10V-2H-6ZM6 -2H10V4H6Z',print);
        mark(g,'M-7 -5H7M-6 7H6',null,tip,2.2);dot(g,0,1,3.3,tip);dot(g,0,1,1.6,cream);break;
      case 'citybike':
        for(const x of [-6,6]){g.beginPath();g.arc(x,4,4.4,0,Math.PI*2);g.lineWidth=2;g.strokeStyle=print;g.stroke()}
        mark(g,'M-6 4L-3 -3H4L0 4L-4 -6H-6M6 4L3 -8H7',null,tip,2.3);break;
      case 'citybus':
        mark(g,'M-11 5V-5Q-11 -8 -8 -8H5L6 -2H9Q11 -2 11 1V5Z',print);
        mark(g,'M-9 -6H4V-1H-9Z',ink);mark(g,'M-8 -5H-6V-2H-8ZM-4 -5H-2V-2H-4ZM0 -5H3V-2H0Z',tip);
        dot(g,-6,5,3.5,ink);dot(g,6,5,3.5,ink);dot(g,9,1,1.4,cream);break;
      case 'cityboombox':
        mark(g,'M-6 -5V-10H6V-5',null,print,2.5);g.fillRect(-11,-6,22,15);
        mark(g,'M-5 -4H5V-2H-5Z',cream);
        for(const x of [-5.5,5.5]){dot(g,x,3,4,tip);dot(g,x,3,1.7,ink)}break;
      case 'cityvinyl':
        dot(g,0,0,10.8,print);dot(g,0,0,5,tip);dot(g,0,0,1.5,cream);
        mark(g,'M-8 -1Q-7 -6 -3 -7M8 1Q7 6 3 7',null,cream,1.8);break;
      case 'cityjam':
        mark(g,'M-5 6V-6L8 -10V3H5V-5L-2 -3V6Z',print);
        dot(g,-6,6,4.3,tip);dot(g,4,3,4.3,tip);break;
      case 'citytank':
        mark(g,'M-10 -5L0 -11L10 -5ZM-7 -4H7V5H-7Z',print);
        mark(g,'M-6 4L-7 10M6 4L7 10M-5 5L4 10M5 5L-4 10',null,print,2.4);
        mark(g,'M-7 -1H7M-7 3H7',null,tip,1.6);break;
      case 'citylamp':
        mark(g,'M-7 -6L0 -11L7 -6L5 3H-5Z M-2 4H2V8H5V11H-5V8H-2Z',tip);
        mark(g,'M-5 -5H5L3 1H-3Z',print);dot(g,0,-2,2,cream);
        mark(g,'M-10 -6L-11 -7M-9 0L-11 1M10 -6L11 -7M9 0L11 1',null,print,2);break;
      case 'playtennis':
        dot(g,0,0,10.8,print);mark(g,'M-10 -2Q0 0 2 -10M-2 10Q0 0 10 2',null,tip,2.9);break;
      case 'playball':
        dot(g,0,0,10.7,print);
        mark(g,'M-7 -7Q-1 0 -7 7M7 -7Q1 0 7 7M-7 -2L-3 -4M-7 2L-3 4M7 -2L3 -4M7 2L3 4',null,tip,1.8);break;
      case 'playfootball':
        mark(g,'M-10 8Q-10 -8 10 -8Q10 8 -10 8Z',print);
        mark(g,'M-5 3L5 -3M-4 0L-2 4M-1 -2L1 2M2 -4L4 0',null,tip,1.8);break;
      case 'playpins':
        mark(g,'M-9 9C-13 2 -6 0 -9 -6C-11 -13 0 -13 -2 -6C-5 0 2 2 -2 9Z',print);
        mark(g,'M-8 -3H-3M-8 0H-3',null,tip,1.8);
        dot(g,5,4,6.4,tip);dot(g,4,1,1.2,ink);dot(g,7,2,1.2,ink);dot(g,4,4.5,1.2,ink);break;
      case 'playpaddle':
        mark(g,'M-9 10L0 0',null,tip,5);dot(g,3,-3,8.2,print);dot(g,-8,-7,3.6,cream);
        mark(g,'M-5 -1L1 5',null,ink,2);break;
      case 'playskate':
        mark(g,'M-9 -9H0V-4Q1 -2 7 -1Q11 0 10 4H-10Z',print);
        mark(g,'M-8 -7H-4M-5 -3H-1M-3 0H1',null,cream,1.7);
        dot(g,-6,8,3.5,tip);dot(g,6,8,3.5,tip);break;
      case 'playarcade':
        mark(g,'M-11 5L-9 -4Q-8 -10 -2 -6H2Q8 -10 9 -4L11 5Q10 11 4 5L2 3H-2L-4 5Q-10 11 -11 5Z',print);
        mark(g,'M-7 -1H-2M-4.5 -3.5V1.5',null,ink,2);
        dot(g,3,0,1.8,tip);dot(g,6,-3,1.8,ink);break;
      case 'playrook':
        mark(g,'M-8 -10H-5V-6H-2V-10H2V-6H5V-10H8V-3L5 0V6H-5V0L-8 -3ZM-8 7H8V11H-8Z',print);
        mark(g,'M-5 0H5',null,tip,2.4);break;
      case 'playpuzzle':
        mark(g,'M-8 -6H-3C-6 -13 6 -13 3 -6H7V-2C13 -5 13 7 7 4V9H-8V4C-1 7 -1 -5 -8 -2Z',print);
        dot(g,-8,1,2.6,tip);break;
      case 'foodpizza':
        mark(g,'M-10 -6Q0 -12 10 -6L0 11Z',print);
        mark(g,'M-10 -6Q0 -12 10 -6',null,'#e38030',4);
        dot(g,-4,-3,2.3,tip);dot(g,3,-4,2.3,tip);dot(g,0,3,2.1,tip);break;
      case 'foodegg':
        mark(g,'M-10 1C-11 -5 -5 -5 -4 -8C-2 -13 7 -10 7 -5C7 -2 12 -2 10 4Q9 9 2 8C-4 13 -11 9 -10 1Z',print);
        dot(g,1,0,5.1,tip);dot(g,3,-2,1.3,cream);break;
      case 'foodpretzel':
        mark(g,'M-8 5C3 -2 -1 -10 6 -8C15 -5 9 9 0 9C-11 8 -14 -6 -6 -8C0 -10 -2 -2 8 5',null,print,4);
        dot(g,-8,-6,1.3,tip);dot(g,1,9,1.3,tip);dot(g,9,-3,1.3,tip);break;
      case 'foodbanana':
        mark(g,'M-10 5Q1 6 5 -6L4 -10L8 -11L9 -6Q12 12 -9 9Z',print);
        mark(g,'M-9 8Q6 8 9 -6Q11 12 -9 9Z',tip);
        mark(g,'M4 -10L8 -11M-10 5L-9 9',null,ink,2.2);break;
      case 'foodmaki':
        dot(g,0,0,10.8,ink);dot(g,0,0,8,print);
        mark(g,'M-5 -1L0 -6L5 -1L0 4Z','#ff6933');dot(g,3,3,2.5,tip);break;
      case 'foodfries':
        mark(g,'M-6 0L-8 -8M-3 0L-4 -11M1 0L2 -9M5 1L8 -10',null,tip,3.6);
        mark(g,'M-10 -3Q0 2 10 -3L7 10H-7Z',print);
        mark(g,'M-4 3Q0 9 4 3',null,cream,2.2);break;
      case 'foodberry':
        mark(g,'M-9 -2C-10 -9 10 -9 9 -2Q7 7 0 11Q-7 7 -9 -2Z',print);
        mark(g,'M-8 -10L-2 -8L0 -12L2 -8L8 -10L5 -6L9 -4L3 -4L0 -1L-3 -4L-9 -4L-5 -6Z',tip);
        dot(g,-4,0,1.2,cream);dot(g,4,0,1.2,cream);dot(g,0,5,1.2,cream);break;
      case 'foodcandy':
        mark(g,'M-11 -7L0 0L-11 7L-9 0ZM11 -7L0 0L11 7L9 0Z',tip);
        dot(g,0,0,6.9,print);
        mark(g,'M-5 -3Q6 -7 4 2Q2 7 -2 4Q-6 0 0 -1',null,cream,2.3);break;
      case 'foodpepper':
        mark(g,'M-11 8Q-2 4 -1 -4Q1 -9 7 -6Q13 -1 6 5Q0 11 -11 8Z',print);
        mark(g,'M-1 -6L4 -8L2 -11L6 -11L8 -8L11 -4L6 -5L4 -3L3 -6Z',tip);
        mark(g,'M-4 6Q1 4 2 -1',null,cream,1.8);break;
      case 'fooddonut':
        dot(g,0,1,10.5,tip);dot(g,0,-1,9.8,print);dot(g,0,0,4.9,tip);dot(g,0,0,3.5,base);
        mark(g,'M-7 -4L-5 -6M0 -8L3 -7M6 -3L7 0M-6 3L-4 5M1 6L4 5',null,cream,1.8);break;
      case 'wildpaw':
        mark(g,'M-7 5Q0 -6 7 5Q11 12 0 9Q-10 12 -7 5Z',print);
        dot(g,-8,-2,2.7,print);dot(g,8,-2,2.7,print);dot(g,-3,-7,2.8,print);dot(g,3,-7,2.8,print);break;
      case 'wildbones':
        mark(g,'M-11 -5L-5 0L-11 5ZM4 -7Q18 0 4 7Z',print);
        mark(g,'M-7 0H6M-5 -5L-2 0L-5 5M-1 -5L2 0L-1 5',null,print,2.3);
        dot(g,7,0,1.5,ink);dot(g,-7,-9,1.7,tip);dot(g,2,9,1.4,tip);break;
      case 'wildmonarch':
        mark(g,'M0 -1C-10 -17 -15 -7 -7 1Q-12 13 0 6Q12 13 7 1C15 -7 10 -17 0 -1Z',print,ink,2.1);
        mark(g,'M0 -6V7M-8 0L0 2L8 0',null,ink,2.1);
        dot(g,-7,-5,1.7,tip);dot(g,7,-5,1.7,tip);break;
      case 'wildturtle':
        mark(g,'M-3 -4Q-7 -13 -10 -9L-6 -2L-9 8Q-7 11 -2 6L5 9Q10 7 4 3V-3Q10 -7 5 -9Z',print);
        dot(g,8,0,3.6,print);dot(g,-1,0,7.8,print);dot(g,-1,0,5.6,tip);dot(g,-1,0,2.6,print);
        dot(g,9,-1,1,cream);break;
      case 'wildzebra':
        mark(g,'M-11 -12H-4Q-11 -2 -3 2L-8 12Q-5 2 -11 -4ZM0 -12H8Q-5 -5 6 4L-2 12H-6L1 4Q-7 -3 0 -12ZM11 -9Q4 -2 12 1L6 12H2L9 3Q2 -7 11 -9Z',print);break;
      case 'wildbee':
        mark(g,'M0 -1Q-11 -5 -6 -10Q0 -12 0 -4Q2 -13 7 -9Q11 -5 0 -1Z',tip);
        mark(g,'M-11 2L-8 0C-2 -7 9 -4 10 3C7 10 -5 10 -8 5Z',print,ink,1.6);
        mark(g,'M-4 -2V7M1 -3V8',null,ink,2.6);dot(g,6,2,1.4,ink);break;
      case 'wildfox':
        mark(g,'M-10 -11L-4 -6H4L10 -11L8 -2L11 2L0 11L-11 2L-8 -2Z',print);
        mark(g,'M-10 2Q-3 1 0 7Q3 1 10 2L0 11Z',tip);
        dot(g,-4,-1,1.5,ink);dot(g,4,-1,1.5,ink);dot(g,0,7,2.1,ink);break;
      case 'wildocto':
        dot(g,0,-3,7.7,print);
        mark(g,'M-5 0Q-5 8 -11 5M-1 1Q-2 10 -6 9M1 1Q2 10 6 9M5 0Q5 8 11 5',null,print,3.7);
        dot(g,-3,-3,1.7,ink);dot(g,3,-3,1.7,ink);dot(g,0,1,1.6,tip);break;
      case 'wildpanda':
        dot(g,-7,-7,4.3,tip);dot(g,7,-7,4.3,tip);dot(g,0,1,9.5,print);
        dot(g,-4,0,3,tip);dot(g,4,0,3,tip);dot(g,0,5,1.7,tip);break;
      case 'sunsup':
        mark(g,'M-7 2A7 7 0 0 1 7 2Z',print);
        mark(g,'M0 -7V-11M-6 -5L-9 -8M6 -5L9 -8M-9 0H-12M9 0H12',null,tip,2.4);
        mark(g,'M-10 5H10M-5 9H4',null,tip,2.5);break;
      case 'waxing':
        mark(g,'M2 -10C-8 -3 -1 7 9 4C3 16 -14 8 -10 -4Q-7 -11 2 -10Z',print);
        mark(g,'M6 -10L7 -6 11 -5 7 -4 6 0 5 -4 1 -5 5 -6Z',tip);break;
      case 'saturn':
        dot(g,0,0,8.4,print);
        mark(g,'M-7 -1Q-14 5 -10 6Q2 5 11 -4Q12 -6 7 -6',null,tip,2.5);
        dot(g,-9,-8,1.9,cream);dot(g,9,9,1.4,cream);break;
      case 'meteor':
        mark(g,'M-12 -2L0 -9M-12 5L3 -5M-9 10L0 4',null,tip,2.6);
        mark(g,'M4 -11L6 -5 12 -4 8 0 9 7 4 4 -2 7 -1 1 -6 -3 1 -5Z',print);break;
      case 'saucer':
        mark(g,'M-3 3L-7 11H7L3 3Z',tip);
        dot(g,0,-3,6.4,print);mark(g,'M-11 -2Q0 -5 11 -2L7 4H-7Z',tip);
        for(let x=-5;x<=5;x+=5)dot(g,x,0,1.5,base);
        dot(g,-1,-6,1.5,cream);break;
      case 'shower':
        dot(g,0,-5,5.4,print);dot(g,-5.8,-2.5,4.5,print);dot(g,6,-2.5,4.5,print);
        g.fillRect(-6,-5,12,7);
        mark(g,'M-5 4L-8 10M1 4L-2 10M7 4L4 10',null,tip,2.8);break;
      case 'sunbow':
        for(const [r,c] of [[11,print],[7.5,tip],[4,'#5ae0c4']])
          mark(g,'M-'+r+' 6A'+r+' '+r+' 0 0 1 '+r+' 6',null,c,3.6);
        break;
      case 'frost':
        mark(g,'M0 -11V11M-10 -6L10 6M10 -6L-10 6',null,print,2.6);
        mark(g,'M-3 -9L0 -6 3 -9M3 9L0 6 -3 9M-9 1L-5 3 -5 7M9 -1L5 -3 5 -7M-9 -1L-5 -3 -5 -7M9 1L5 3 5 7',null,tip,2);break;
      case 'caldera':
        mark(g,'M-12 10L-4 -3H4L12 10Z',print);
        mark(g,'M-3 -4L-9 7 -2 1 0 6 2 1 8 6 4 -4Z',tip);
        mark(g,'M0 -6V-11M-4 -6L-7 -9M4 -6L7 -9',null,print,2.6);break;
      case 'peak':
        mark(g,'M-12 9L-3 -10 3 1 7 -5 12 9Z',print);
        mark(g,'M-8 0L-3 -10 2 -1 -2 -3 -4 0 -6 -2ZM4 0L7 -5 9 1 7 -1Z',tip);break;
      case 'spruce':
        mark(g,'M-2 3H2V11H-2Z',tip);
        mark(g,'M0 -11L-7 -2H-4L-10 7H10L4 -2H7Z',print);
        dot(g,8,-7,2.7,tip);break;
      case 'prickly':
        mark(g,'M0 10V-6M0 4Q-8 4 -8 0V-3M0 0Q8 0 8 -3V-5',null,print,4.8);
        dot(g,0,-8,3.4,tip);break;
      case 'maple':
        mark(g,'M0 -11L4 -4 7 -6 6 -1 11 -2 9 2 11 4 3 6 4 9 0 7 -5 9 -4 6 -11 4 -9 2 -11 -2 -6 -1 -7 -6 -3 -4Z',print);
        mark(g,'M0 -3V11M-5 0L0 4 5 0',null,tip,2);break;
      case 'toadstool':
        mark(g,'M-3 -3L-5 8Q0 12 5 8L3 -3Z',tip);
        mark(g,'M-11 1Q-9 -10 0 -10Q9 -10 11 1Q0 5 -11 1Z',print);
        dot(g,1,-6,2.5,tip);dot(g,-6,-2,1.8,tip);dot(g,6,-1,1.6,tip);break;
      case 'tulip':
        mark(g,'M-1 0H1V8Q5 2 10 2Q8 10 0 11Q-7 9 -9 3Q-5 2 -1 7Z',tip);
        mark(g,'M-8 -10L-3 -6 0 -11 3 -6 8 -10Q8 2 0 2Q-8 2 -8 -10Z',print);break;
      case 'bonfire':
        mark(g,'M-5 -4Q-5 0 0 -11C1 -6 7 -6 5 0L8 -4C16 10 -6 15 -9 5Q-11 0 -5 -4Z',print);
        mark(g,'M0 -2C0 2 7 3 3 8C-4 13 -7 5 0 -2Z',tip);break;
      case 'bearing':
        dot(g,0,0,9.5,tip);dot(g,0,0,7.2,base);
        mark(g,'M-9 9L-3 -3 3 3Z',tip);mark(g,'M9 -9L3 3 -3 -3Z',print);break;
      case 'skiff':
        mark(g,'M-1 -11V3H-10ZM-11 5H11L6 10H-6Z',print);
        mark(g,'M1 -7L10 3H1Z',tip);dot(g,7,-7,3,tip);break;
      case 'scallop':
        mark(g,'M-3 8L-10 0Q-13 -5 -7 -6Q-6 -10 -3 -8Q0 -12 3 -8Q7 -10 7 -6Q13 -5 10 0L3 8 5 10H-5Z',print);
        mark(g,'M-7 -4L-2 6M0 -7V6M7 -4L2 6',null,base,1.8);
        dot(g,0,7,2.6,tip);break;
      case 'weaveargyle':
        mark(g,'M-9 0L0 -12L9 0L0 12Z',print);
        mark(g,'M-12 -6L0 6L12 -6M-12 6L0 -6L12 6',null,tip,1.8);break;
      case 'weavehound':
        mark(g,'M-12 -4L-4 -12H4L0 -8V-5H6V1L12 -5V2L5 9V6H1L-4 12V5H-9L-6 0V-4ZM-12 8L-8 4V8L-12 12ZM8 -12H12L8 -8Z',print);break;
      case 'weavecube':
        mark(g,'M-12 -6L0 -12L12 -6L0 0Z M-12 6L0 12H-12ZM12 6V12H0Z',print);
        mark(g,'M0 0L12 -6V6L0 12Z',tip);break;
      case 'weavekey':
        mark(g,'M-12 8H8V-8H-6V1H1',null,print,4);
        g.fillStyle=tip;g.fillRect(-2,-1,4,4);break;
      case 'weavebasket':
        mark(g,'M-10 -12V0M-5 -12V0M2 0V12M7 0V12',null,print,4);
        mark(g,'M0 -10H12M0 -5H12M-12 2H0M-12 7H0',null,tip,4);break;
      case 'weaverings':
        dot(g,0,0,12,print);dot(g,0,0,9,tip);dot(g,0,0,6,print);dot(g,0,0,3,base);break;
      case 'weavefan':
        mark(g,'M-12 5A12 12 0 0 1 12 5M-12 -6A12 12 0 0 0 0 -12A12 12 0 0 0 12 -6',null,print,2.9);
        mark(g,'M-7 5A7 7 0 0 1 7 5M-12 8Q-4 8 0 13Q4 8 12 8',null,tip,2.6);
        dot(g,0,4,2.7,print);break;
      case 'weavezig':
        mark(g,'M-12 -4L-6 -10L6 2L12 -4V4L6 10L-6 -2L-12 4Z',print);
        mark(g,'M-12 7L-6 1L5 12H-1L-6 7L-11 12H-12Z',tip);break;
      case 'weavechips':
        mark(g,'M-11 -8L-4 -11L-1 -4L-9 -2ZM5 3L10 1L9 9L4 8ZM-8 7L-3 5L-4 10Z',print);
        mark(g,'M2 -5L6 -11L11 -6L8 -3ZM-4 0L2 -2L2 5Z',tip);
        mark(g,'M-11 1L-7 0L-7 4L-11 5ZM0 8L3 9L0 12Z',cream);break;
      case 'weavemoire':
        mark(g,'M-12 -11Q0 -5 12 -11V-6Q0 -4 -12 -6ZM-12 11Q0 5 12 11V6Q0 4 -12 6Z',print);
        mark(g,'M-12 -3Q0 0 12 -3V3Q0 0 -12 3Z',tip);
        dot(g,0,0,3.8,tip);break;
      case 'weavelattice':
        mark(g,'M-12 0L0 -12L12 0L0 12ZM-12 -12L12 12M-12 12L12 -12',null,print,2.5);
        dot(g,0,0,3.8,tip);break;
      case 'weavequilt':
        mark(g,'M-12 -12H0L-12 0ZM0 -12H12L0 0ZM-12 0L0 12H-12Z',print);
        mark(g,'M-12 0H0V12ZM0 0H12V12ZM0 -12V0H-12Z',tip);break;
      case 'weavespin':
        mark(g,'M0 0L-5 -12H6ZM0 0L12 -5V6ZM0 0L5 12H-6ZM0 0L-12 5V-6Z',print);
        mark(g,'M0 0L9 -12H12V-9ZM0 0L12 9V12H9ZM0 0L-9 12H-12V9ZM0 0L-12 -9V-12H-9Z',tip);break;
      case 'weavecable':
        mark(g,'M-12 7C-1 7 -1 -7 12 -7M-12 -7C-1 -7 -1 7 12 7',null,print,6);
        mark(g,'M-8 6Q-4 5 5 -5',null,base,10);
        mark(g,'M-12 7C-1 7 -1 -7 12 -7',null,tip,5);break;
      case 'weavebrick':
        mark(g,'M-11 -10H11V-2H-11ZM-12 2H-2V10H-12Z',print);
        mark(g,'M2 2H12V10H2ZM-11 -10H11V-8H-11Z',tip);break;
      case 'weavelinks':
        mark(g,'M-4 -7H4C14 -7 14 7 4 7H-4C-14 7 -14 -7 -4 -7Z',null,print,3.8);
        mark(g,'M-13 0H-6M6 0H13',null,base,7);
        mark(g,'M-13 0H-6M6 0H13M-4 -7H3',null,tip,3.2);break;
      case 'weaveturn':
        mark(g,'M-12 0A12 12 0 0 1 0 12M0 -12A12 12 0 0 0 12 0',null,print,5.8);
        mark(g,'M-12 0A12 12 0 0 0 0 -12M0 12A12 12 0 0 1 12 0',null,tip,5.8);break;
      case 'weavecode':
        mark(g,'M-12 -12H-7V5H-12ZM-4 -12H-2V12H-4ZM1 -6H8V12H1ZM10 -12H12V2H10Z',print);
        mark(g,'M-12 7H-7V12H-12ZM1 -12H8V-8H1ZM10 5H12V12H10Z',tip);break;
      case 'weavesteps':
        mark(g,'M-12 6H-8V0H-4V-6H4V0H8V6H12V12H-12Z',print);
        mark(g,'M-7 12V7H-3V1H3V7H7V12ZM-3 -12H3V-9H-3Z',tip);break;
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
  return {styles,collections,owned,equipped,grant,equip,reset,texture,dressCord,swatch,band,dye,preview,windowArt,windowTexture,muralTexture};
})();
