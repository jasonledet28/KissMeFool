// Freestanding pieces from the parlors and upper floors of Park Slope.
// Dimensions below are hundredths of one room unit. No ornament rises
// above the usable surface, including on the padded seats.
;(()=>{
 const rows=[]
 function collection(series,designs){
  for(const [key,name,h,detail] of designs)rows.push(['house-'+key,name,series,h/100,detail])
 }

 collection('Parlor Tables',[
  ['teatime','Tea at Four',73,'A scalloped brass collar above three swept walnut feet.'],
  ['bay','Bay Window',65,'A fluted blue drum with a honey maple top.'],
  ['leaf','Drop Leaf',72,'Two cherry leaves fold down beside the trestle.'],
  ['nest','Three Sisters',68,'Three matching tables nested under one another.'],
  ['marquetry','Daybreak',76,'Sunburst inlay on an eight-sided pedestal.'],
  ['tulip','Tulip Room',64,'A cream oval on a single sweeping green stem.'],
  ['bobbin','Promenade',71,'Turned ebony legs under a checked apron.'],
  ['scissor','Card Night',67,'Folding maple legs, brass pivots and a felt inset.']
 ])
 collection('Bedroom Chests',[
  ['bow-front','Crescent',82,'A curved cherry chest with brass ring pulls.'],
  ['bachelor','Old Bachelor',64,'Two short drawers and one deep one on little bun feet.'],
  ['swatches','Paint Samples',92,'Six mismatched drawer fronts under a pale oak cap.'],
  ['campaign','Atlantic Crossing',70,'Brass corner guards and recessed pulls on a traveling chest.'],
  ['lingerie','Silk Stockings',99,'A slender mahogany tower with porcelain knobs.'],
  ['wardrobe','Sunday Suits',96,'A pair of arched doors above the sock drawer.'],
  ['waterfall','Waterfall',86,'Maple bands wrap over the shoulders of a walnut dresser.'],
  ['cedar','Cedar Blankets',58,'A carved cedar chest with a heart-shaped clasp.']
 ])
 collection('Hall & Landing',[
  ['mail','Letters Home',84,'Six pigeonholes, two letters and a pair of key drawers.'],
  ['shoes','Shoes Off',61,'Two pairs of sneakers on an open slatted shoe bench.'],
  ['lattice','Garden Gate',79,'Crossed wooden strips frame a green linen cupboard.'],
  ['baskets','Front Steps',56,'Two woven baskets slide into a painted wooden frame.'],
  ['pillars','Welcome Home',82,'An entry console with paired columns and a narrow foot shelf.'],
  ['linen','Folded Linen',87,'Stacks of striped towels behind a half-open panel.'],
  ['runner','Rug Runner',69,'A patterned textile falls over both ends of a slim hall table.'],
  ['cubbies','Four Corners',88,'Two open cubbies alternate with square sliding drawers.']
 ])
 collection('Reading Room',[
  ['barrister','Barrister',97,'Brass rails in front of two rows of clothbound books.'],
  ['ladder','Library Ladder',94,'The shelves grow deeper toward the floor.'],
  ['magazines','Sunday Papers',58,'Folded papers hang in a canvas sling between crossed legs.'],
  ['rotary','Round the Corner',81,'An open revolving bookcase on a circular plinth.'],
  ['arch','Story Arch',91,'A little reading alcove framed in red.'],
  ['folio','Flat Files',68,'Oversize art books share a shelf with shallow map drawers.'],
  ['poetry','Pocket Poets',74,'A compact rack of novels with a brass bookend.'],
  ['diagonal','First Editions',94,'Tilted shelves make a herringbone pattern.']
 ])
 collection('Dressing Room',[
  ['jewel','Pearl Box',48,'A domed pearl pull and gold feet on rose lacquer.'],
  ['coiffeuse','Powder Room',86,'A cushioned stool tucked between two drawers.'],
  ['perfume','Eau de Rose',78,'Colored perfume bottles on a stepped lower shelf.'],
  ['fan','Fan Dance',76,'Four lacquered doors unfold into one painted fan.'],
  ['vanity','Stage Door',73,'An oval dressing table with curved legs and a ribbon tie.'],
  ['jasmine','Jasmine',70,'Three sprays of ivory flowers on dark teal lacquer.'],
  ['vanity-flute','Scallop Shell',68,'A pleated cream case raised on little gold heels.'],
  ['facets','Looking Glass',85,'Silver beveled panels on a satin blue chest.']
 ])
 collection('Needle & Thread',[
  ['treadle','Treadle',84,'A wooden worktop over a flywheel and a foot pedal.'],
  ['yarn','Knitting Circle',68,'Balls of wool under the lid of a bentwood basket.'],
  ['ribbons','Ribbon Shop',88,'Two dowels of narrow ribbons in a cherry frame.'],
  ['cloth','By the Yard',83,'Patterned cloth wrapped around upright bolts.'],
  ['buttons','Button Box',75,'Nine small drawers, each with a different button.'],
  ['caddy','Sewing Bee',67,'A cantilever workbox with folding side straps.'],
  ['hoops','Embroidery',73,'Twin wooden hoops support a table with stitched trim.'],
  ['quilt','Patch Basket',63,'A patchwork quilt peeks through a row of spindles.']
 ])
 collection('Soft Seats',[
  ['velvet','Opera House',54,'A plum velvet drum with gold cording and a long fringe.'],
  ['chaise','End of Bed',52,'A piped mint cushion over an open turned frame.'],
  ['club','Club Chair',57,'A low leather footstool with a brass nailhead border.'],
  ['harlequin','Harlequin',58,'A row of bright diamonds around a square pouf.'],
  ['stripe','Ticking Stripe',51,'Blue ticking stretched over a round cushion.'],
  ['puff','Petal Puff',49,'A flower-shaped footrest on a hidden plinth.'],
  ['plaid','Highland',55,'A deep red plaid seat with wide crossed feet.'],
  ['cane','Summer Porch',60,'A sunny cushion over a caned bench with curled braces.']
 ])
 collection('Sunday Sideboards',[
  ['tambour','Sliding Doors',70,'Two slatted doors meet at a pair of brass handles.'],
  ['eclipse','Eclipse',66,'A teak case with two painted half moons.'],
  ['arches','Twin Arches',92,'Two glass-front arches protect a pair of ceramic vases.'],
  ['portico','Portico',80,'An ebonized frame, pale floating drawers and splayed legs.'],
  ['panels','Oak Leaves',86,'Inset panels edged in warm oak with a brass leaf motif.'],
  ['lace','Heirloom Lace',75,'A lace runner hangs over a narrow painted cabinet.'],
  ['slide','Color Block',64,'Overlapping sliding panels in an old apartment palette.'],
  ['cavalier','Cavalier',88,'A bow-shaped front on curved cabriole legs.']
 ])

 function draw(item,{T,add,box,round,disk,rod,plate,face,tau,ink,oak,wood,walnut,cream,gold,jade,mint,red,steel,blue}){
  const h=Math.round(item.height*100),sign=[-1,1],pi=Math.PI
  const sand='#edb772',dark='#432c29',cherry='#9d3931',ivory='#fff9dc',moss='#7a893f',
   blush='#ed8f7f',rose='#bd5251',plum='#763a55',dusk='#263d50',sea='#87bec6',brass='#c28a32',
   fir='#21584b',peacock='#255560',grape='#8771a1',lemon='#ffda6c',fog='#d6e4ce'
  const books=[blush,jade,gold,red,cream,blue,mint,oak,grape,moss]
  const B=(c,x,y,z,w,t,d,a)=>box(x/100,y/100,z/100,w/100,t/100,d/100,c,a)
  const P=(c,y,w,t,d,r=3,x=0,z=0)=>plate(x/100,y/100,z/100,w/100,t/100,d/100,r/100,c)
  const F=(c,x,y,z,w,t,d,r=2)=>face(x/100,y/100,z/100,w/100,t/100,d/100,r/100,c)
  const D=(c,x,y,z,r,d,n)=>disk(x/100,y/100,z/100,r/100,d/100,c,n)
  const R=(c,x,y,z,r,t,top=r,n=20)=>round(y/100,r/100,t/100,c,top/100,x/100,z/100,n)
  const L=(c,x,y,z,u,v,w,r,top=r)=>rod([x/100,y/100,z/100],[u/100,v/100,w/100],r/100,c,top/100)
  const E=(c,x,y,z,w,t,d,a=0)=>add(new T.SphereGeometry(.01,12,8).scale(w,t,d).rotateZ(a).translate(x/100,y/100,z/100),c)
  const ring=(c,x,y,z,r,t,angle=0,arc=tau)=>add(new T.TorusGeometry(r/100,t/100,6,24,arc).rotateZ(angle).translate(x/100,y/100,z/100),c)
  const oval=(c,y,w,t,d)=>add(new T.CylinderGeometry(.005,.005,t/100,32).scale(w,1,d).translate(0,y/100,0),c,{ovalRadius:Math.sqrt(w*d)/200})
  function turned(c,x,y,z,profile){
   let [last,r]=profile[0]
   for(const [v,u] of profile.slice(1)){
    R(c,x,y+(last+v)/2,z,r,v-last,u,12);last=v;r=u
   }
  }
  function legs(c,w,d,top,splay=0,tip=null){
   for(const x of sign)for(const z of sign){
    const u=x*(w+splay),v=z*(d+splay*.5),t=tip?3:0
    if(tip)R(tip,u,t/2,v,3,t,3,10)
    else if(splay)R(c,u,1.5,v,2.8,3,2.8,10)
    if(splay)L(c,u,2.6,v,x*w,top,z*d,2.6,4.5)
    else B(c,u,(top+t)/2,v,6,top-t,6)
   }
  }
  function buns(c,w,d){
   for(const x of sign)for(const z of sign){
    R(c,x*w,1.5,z*d,5,3,6)
    E(c,x*w,5,z*d,7,5,7)
   }
  }
  function post(c,x,z,top){
   turned(c,x,0,z,[[0,3],[3,4],[6,2],[11,4],[top-13,2.4],[top-9,5],[top-5,4],[top,5]])
  }
  function knob(x,y,z,c=gold,r=3.3){
   D(dark,x,y,z+1,r+1,2)
   D(c,x,y,z+3,r,3)
   D(cream,x-.6,y+.7,z+4.55,r*.37,.35,8)
  }
  function handle(x,y,z,w,c=gold){
   for(const s of sign)D(c,x+s*w/2,y,z+1.5,1.8,4)
   L(c,x-w/2,y,z+3,x+w/2,y,z+3,1.6)
  }
  function panel(c,x,y,z,w,t,edge){
   F(edge,x,y,z,w,t,3)
   F(c,x,y,z+1.8,w-6,t-6,1.6)
  }
  function top(c,b,w=94,d=61){
   P(b,h-7,w-4,5,d-4);P(c,h-3,w,6,d)
  }
  function casework(c,w,base,y,depth=51){
   B(c,0,(base+y)/2,0,w,y-base,depth)
   B(dark,0,(base+y)/2,depth/2,w-6,y-base-4,1)
  }
  function frame(c,back,w,base,y,d=51){
   B(back,0,(base+y)/2,-d/2+2,w-1,y-base,4)
   B(c,0,base+2,0,w,4,d)
   for(const s of sign)B(c,s*(w/2-2),(y+base)/2,0,4,y-base,d)
  }
  function volumes(x,b,z,count,ht=22,w=6,start=0){
   for(let i=0;i<count;i++){
    const j=i+start,t=ht-(j*7%5),u=x+w*i
    B(books[j%10],u,b+t/2,z-10,w-.5,t,20)
    B(j%3?cream:gold,u,b+t-4,z,w-1,1.6,.7)
    if(j%2)B(dark,u,b+3,z,w*.57,1.5,.7)
   }
  }
  function book(c,x,b,z,w){
   B(cream,x,b+3,z,w-.7,5,21)
   for(const y of [b+.5,b+5.5])B(c,x,y,z,w,1,22)
   B(c,x,b+3,z+10.7,w,5,1.7);B(gold,x+w*.25,b+3,z+11.6,w*.25,2,.5)
  }
  function bloom(x,y,z,c,r=5){
   for(let i=0;i<5;i++){
    const a=tau*i/5
    D(c,x+Math.sin(a)*r*.63,y+Math.cos(a)*r*.63,z,r*.42,1.4,10)
   }
   D(gold,x,y,z+.7,r*.36,1.5)
  }
  switch(item.id.slice(6)){
   // Parlor tables
   case 'teatime':
    for(let i=0;i<3;i++){
     const a=tau*i/3,x=Math.sin(a),z=-Math.cos(a)
     R(walnut,33*x,2,33*z,5,4,4)
     L(walnut,33*x,3,33*z,21*x,16,21*z,3,4)
     L(walnut,21*x,16,21*z,0,19,0,4,6)
     E(walnut,21*x,16,21*z,4,4,4)
    }
    turned(walnut,0,0,0,[[10,3],[15,10],[21,10],[24,5],[41,4],[47,9],[52,8],[56,12],[62,23]])
    for(let i=0;i<14;i++)R(brass,19*Math.sin(i*tau/14),62,19*Math.cos(i*tau/14),5,7,4,10)
    R(gold,0,42,0,6,3);R(walnut,0,65,0,36,6,39,36);R(wood,0,70,0,39,4,39,36);R(sand,0,72.5,0,34,1,34,36)
    break
   case 'bay':
    R(dusk,0,4,0,30,8,29);R(brass,0,9,0,31,3);R(dusk,0,33,0,30,46)
    for(let i=0;i<22;i++){
     const a=i*tau/22
     R(blue,30*Math.sin(a),33,30*Math.cos(a),4,44,4,10)
    }
    R(gold,0,56,0,34,3);R(oak,0,59,0,37,4,39,32);R(sand,0,63,0,39,4,39,32)
    break
   case 'leaf':
    for(const s of sign){
     P(walnut,3,12,6,53,4,s*24)
     turned(oak,s*24,0,0,[[5,9],[10,10],[15,6],[48,5],[54,9],[60,8],[66,12]])
     P(cherry,53,5,36,53,2,s*39)
     for(const z of [-15,15])B(brass,s*41,64,z,3,12,5)
     B(oak,s*29,58,0,16,6,43)
    }
    L(walnut,-24,23,0,24,23,0,4)
    B(walnut,0,64,0,70,6,50);P(cherry,69,73,6,58)
    break
   case 'nest':
    for(let i=0;i<3;i++){
     const w=93-i*27,y=68-i*13,z=i*3-2,c=[walnut,oak,sand][i]
     P(c,y-3,w,6,54,4,0,z)
     for(const s of sign){
      F(c,s*(w/2-5),(y-5)/2,z,7,y-5,49,2)
      B(brass,s*(w/2-5),3,z,7.4,5,50)
     }
     B([sand,cream,red][i],0,y-6,z+25,w-12,2,3)
    }
    break
   case 'marquetry':
    R(dark,0,3,0,30,6,34,8);R(wood,0,8,0,32,4,30,8)
    R(walnut,0,36,0,26,53,26,8)
    for(let i=0;i<8;i++){
     const a=(i+.5)*tau/8,x=Math.sin(a),z=Math.cos(a)
     const put=(g,c)=>add(g.rotateY(a),c)
     put(new T.BoxGeometry(.176,.41,.018).translate(0,.36,.244),oak)
     for(const s of sign){
      put(new T.BoxGeometry(.038,.144,.016).rotateZ(.49*s).translate(-.033*s,.434,.261),sand)
      put(new T.BoxGeometry(.038,.144,.016).rotateZ(-.49*s).translate(-.033*s,.286,.261),sand)
     }
     L(gold,25*x,36,25*z,28*x,36,28*z,3.7)
    }
    R(brass,0,62,0,29,4,31,8);R(dark,0,66,0,31,5,38,8);R(oak,0,71,0,39,6,39,8);R(sand,0,75,0,33,2,33,8)
    break
   case 'tulip':
    oval(fir,2,67,4,48);oval(jade,5,64,4,45)
    turned(jade,0,0,0,[[7,22],[11,13],[16,8],[22,6],[41,6],[48,9],[53,15],[58,23]])
    oval(brass,58,91,3,61);oval(ivory,61.5,97,5,66)
    break
   case 'bobbin':
    for(const s of sign)for(const z of [-21,21]){
     const x=s*35
     R(ink,x,26,z,2.8,52)
     for(let i=0;i<6;i++)E(ink,x,4+i*9,z,4.9,4,4.9)
     R(brass,x,49,z,5,3)
    }
    B(ink,0,56,0,80,16,50)
    for(const s of sign)for(let j=0;j<2;j++)for(let i=0;i<12;i++)
     if((i+j)%2===0)B(cream,(i-5.5)*6.2,53+j*6,s*25,6.2,6,1)
    top(ink,brass,91,60)
    break
   case 'scissor':
    for(const z of [-20,20]){
     for(const s of sign){
      B(walnut,s*35,2,z+s*3,10,4,7)
      L(wood,s*35,3,z+s*3,-s*34,59,z+s*3,3.2,4.2)
     }
     D(brass,0,31,z,5,15);D(gold,0,31,z+8,3,2)
    }
    for(const s of sign)L(oak,s*27,9,-22,s*27,9,21,2)
    P(walnut,59,85,6,57);P(wood,63.5,95,5,62);P(jade,66.5,86,1,54)
    break

   // Bedroom chests
   case 'bow-front':
    buns(walnut,31,18)
    P(walnut,11,88,6,52);B(cherry,0,45,-7,83,64,37)
    for(let j=0;j<3;j++){
     const y=23+j*20
     for(let i=-4;i<=4;i++){
      const x=i*9,z=22-.46*i*i
      B(cherry,x,y,(z+7)/2,9.2,19,z-6)
      add(new T.BoxGeometry(.093,.18,.03).rotateY(i*.098).translate(x/100,y/100,z/100),i%2?'#af4738':'#b84b38')
     }
     for(const s of sign){D(brass,s*18,y+2,22,3,4);ring(gold,s*18,y-2,24,4.3,1)}
    }
    top(walnut,oak)
    break
   case 'bachelor':
    buns(walnut,31,21);casework(fir,81,8,56)
    P(oak,10,85,5,55)
    F(jade,0,24,27,73,20,4)
    for(const s of sign){
     F(mint,s*18.6,44.5,27,35,18,4)
     knob(s*18.6,44,29,cream,2.6);handle(s*18.6,24,29,17)
    }
    top(wood,walnut)
    break
   case 'swatches':
    legs(walnut,28,19,20,6,gold);casework(walnut,78,18,85)
    for(let i=0;i<6;i++){
     const x=i%2?18:-18,y=30+21*Math.floor(i/2)
     F([red,blue,peacock,sand,cream,mint][i],x,y,27,34,19,4)
     knob(x,y,29,walnut,2.9)
    }
    top(sand,oak,84,58)
    break
   case 'campaign':
    legs(dark,35,20,10)
    casework(oak,85,9,70,54)
    for(const y of [24,54]){
     B(walnut,0,y,28,82,28,4);B(oak,0,y,30,77,24,1)
     for(const s of sign){
      F(brass,s*18,y,31,17,10,2)
      F(walnut,s*18,y,32,13,6,1)
      handle(s*18,y+1,32,11)
     }
    }
    for(const y of [13,40,66])for(const s of sign){
     B(brass,s*38,y,-1,13,7,58)
     B(gold,s*39,y,30,10,7,5);D(walnut,s*37,y,33,1,2,8)
    }
    break
   case 'lingerie':
    for(const s of sign)for(const z of [-18,18])post(walnut,s*24,z,26)
    casework(walnut,58,24,91,46)
    P(dark,25,63,5,50)
    for(let i=0;i<4;i++){
     const y=35+i*15
     F(oak,0,y,25,51,13.6,4)
     B(wood,0,y+5,27,44,1,1)
     for(const s of sign)knob(s*13,y,27,ivory,2.1)
    }
    top(wood,dark,67,57)
    break
   case 'wardrobe':
    P(walnut,4,78,8,55)
    casework(blue,74,7,89)
    F(sea,0,19,27,65,16,3)
    for(const s of sign){
     const x=s*16.5
     knob(x,19,28,cream,2.5)
     F(peacock,x,57,27,31,56,4)
     D(sea,x,67,29,12,2)
     B(sea,x,51,29,24,32,2)
     B(peacock,x,51,30,17,26,1)
     D(peacock,x,64,30,8.5,1)
     knob(s*5,53,31,gold,2.3)
    }
    top(peacock,sea,84,59)
    break
   case 'waterfall':
    P(dark,5,72,10,44)
    F(walnut,0,47,0,90,78,54,13)
    for(const s of sign){
     B(wood,s*38,42,0,5,60,55)
     ring(sand,s*28,70,28,10,2,s===1?0:pi/2,pi/2)
    }
    B(sand,0,80,28,56,4,2)
    for(let i=0;i<3;i++){
     F(oak,0,22+i*21,28,65,19,3)
     handle(0,23+i*21,30,28,cream)
    }
    break
   case 'cedar':
    buns(oak,35,20)
    casework(oak,85,9,49);P(walnut,11,90,6,55)
    for(const x of [-27,0,27]){
     panel(wood,x,31,27,25,29,walnut)
     B(oak,x,31,30,11,11,2,pi/4)
    }
    top(oak,walnut)
    for(const s of sign)E(gold,s*2.9,45,31,3.6,6.4,2.2,-s*.58)
    D(dark,0,45,33,1.5,1)
    break
   // Hall and landing
   case 'mail':
    legs(oak,33,19,16,5)
    frame(oak,dark,86,14,78)
    for(const y of [37,56])B(wood,0,y,0,80,3,51)
    for(const s of sign){
     B(oak,s*13,57,0,3,39,50)
     F(fir,s*19.5,26,25,37,16,4)
     knob(s*19.5,26,27,gold,2.6)
     const x=s*26,y=s<0?45:64
     B(cream,x,y,19,20,13,3)
     for(const a of sign)B(oak,x+a*4.7,y+3,21,11,1,1,a*.54)
     B(red,x+7,y+4,21,3,3,1)
    }
    top(wood,walnut)
    break
   case 'shoes':
    for(const s of sign){
     B(jade,s*41,27,0,6,54,47)
     B(mint,s*41,6,0,8,4,48)
    }
    for(let i=0;i<2;i++){
     const y=8+i*23,c=i?red:blue
     for(let j=-2;j<=2;j++)B(wood,0,y,j*9,82,3,7)
     for(const x of [i?-7:-21,i?17:3]){
      P(cream,y+4,18,5,34,5,x,5)
      P(c,y+9,17,7,33,5,x,4)
      P(c,y+15,17,8,17,5,x,-3)
      E(cream,x,y+8,18,8.5,4,5.3)
      for(const z of [7,12])B(cream,x,y+13,z,13,1.8,2)
     }
    }
    top(sand,oak,94,57)
    break
   case 'lattice':
    legs(fir,34,18,16,3,brass)
    casework(fir,84,14,72,48)
    for(const s of sign){
     const x=s*19
     panel(fir,x,43,25,37,51,jade)
     for(const a of sign)for(const b of sign){
      L(mint,x+a*15,43,28,x,43+b*21,28,1.6)
      L(mint,x+a*15,43+b*21,28,x-a*15,43-b*21,28,1.2)
     }
     knob(x,43,30,gold,3.4)
    }
    top(jade,fir)
    break
   case 'baskets':
    legs(walnut,36,17,13)
    frame(cream,walnut,90,10,47,48)
    B(cream,0,30,0,4,35,47)
    for(const s of sign){
     const x=s*22
     B(oak,x,29,0,36,27,42)
     for(let j=-2;j<=2;j++)B(sand,x+j*7,29,21,3,27,2)
     for(let i=0;i<4;i++)B(wood,x,17+i*6,22,36,3,3)
     B(oak,x,42,0,38,4,47)
     F(dark,x,36,24,13,5,2)
    }
    top(cream,sand,97,56)
    break
   case 'pillars':
    legs(walnut,35,18,11)
    P(oak,10,87,6,51)
    for(const s of sign)for(const z of [-17,17]){
     const x=s*32
     turned(cream,x,13,z,[[0,8],[4,8],[8,5],[47,5],[51,8],[55,8]])
     for(const y of [20,61])R(brass,x,y,z,6.4,2)
    }
    B(walnut,0,71,0,85,7,50);top(sand,wood)
    break
   case 'linen':
    P(dusk,4,74,8,50);frame(blue,dusk,83,7,79)
    B(blue,0,44,0,4,72,50)
    for(let i=0;i<3;i++){
     const y=12+i*21
     if(i)B(blue,-19,y-1,0,37,2,50)
     for(let j=0;j<2;j++){
      const c=[cream,mint,sea][(i+j)%3],x=-19-i%2
      F(c,x,y+4+j*8,5,31-j,8,38,3)
      for(const u of [7,11])B(i%2?jade:blue,x+u,y+4+j*8,24,1.7,6,1)
     }
    }
    panel(sea,19,44,26,36,68,dusk);knob(8,45,29,cream)
    top(blue,cream,90,58)
    break
   case 'runner':
    for(const s of sign)for(const z of [-17,17])post(oak,s*32,z,59)
    B(oak,0,55,0,78,10,45)
    P(walnut,62,88,6,52)
    P(cherry,66.9,92,3.8,41,2)
    B(cherry,0,68,0,92,2,32)
    for(const z of [-17,17])B(gold,0,68,z,90,2,2)
    for(const s of sign){
     B(cherry,s*45,49,0,2,38,41)
     for(const y of [38,42,58])B(gold,s*45,y,0,3,2,41.3)
     for(let i=-4;i<=4;i++)L(cream,s*45,30,i*4,s*45,23,i*4,1.3)
     for(let i=-1;i<=1;i++)B(cream,i*17,55,22,5,5,2,pi/4)
    }
    break
   case 'cubbies':
    legs(dusk,30,18,14,5)
    frame(wood,walnut,83,12,80)
    B(wood,0,48,0,81,4,51);B(wood,0,48,0,4,68,51)
    for(const s of sign){
     F(s===1?blue:gold,20*s,48+16*s,25,35,29,4)
     D(dark,20*s,54+16*s,27,3.8,2)
    }
    volumes(9,16,16,4,22)
    R(mint,-20,55,6,9,10,8);R(cream,-20,63,6,8,6,10)
    top(wood,oak,88,56)
    break

   // Reading room
   case 'barrister':
    P(dark,4,88,8,55)
    frame(walnut,dark,87,7,90)
    for(let i=0;i<2;i++){
     const y=11+i*40
     if(i)B(walnut,0,y-2,0,85,4,51)
     volumes(-34,y,20,10,31,7.4,i*4)
     B(walnut,0,y+32,23,80,6,6);B(wood,0,y+27,23,80,2,5)
     L(brass,-41,y+7,24,41,y+7,24,1.3)
     handle(0,y+32,26,14)
    }
    top(oak,dark)
    break
   case 'ladder':
    for(const s of sign){
     B(fir,s*34,44,-22,6,88,6)
     P(fir,2,7,4,8,1,s*34,27)
     L(fir,s*34,3,27,s*34,87,13,3.4)
    }
    for(let i=0;i<3;i++){
     const y=10+i*26
     B(mint,0,y,-i*2,75,4,53-i*9)
     volumes(-25,y+2,16-6*i,8-i*2,22-i,7,i*3)
    }
    top(wood,oak,80,58)
    break
   case 'magazines':
    for(const x of [-33,33])for(const s of sign){
     P(dark,2,8,4,9,2,x,s*23)
     L(oak,x,3,s*23,x,51,-s*23,3)
     L(blush,x,16,0,x,38,s*17,2)
    }
    for(const s of sign){
     add(new T.BoxGeometry(.63,.35,.035).rotateX(s*.65).translate(0,.25,s*.108),peacock)
     L(walnut,-34,38,s*21,34,38,s*21,2.3)
     for(let j=-1;j<=1;j++){
      add(new T.BoxGeometry(.19,.27,.028).rotateX(s*.45).translate(j*.20,.31,s*.084),[cream,gold,red][j+1])
     }
    }
    top(oak,walnut,85,56)
    break
   case 'rotary':
    R(dark,0,4,0,28,8);R(oak,0,9,0,36,5)
    for(const angle of [0,pi/2])add(new T.BoxGeometry(.67,.64,.036).rotateY(angle).translate(0,.43,0),walnut)
    for(const s of sign){
     volumes(s===1?5:-21,12,23,4,24,5.4,2+s)
     volumes(s===1?5:-21,46,23,4,23,5.4,5+s)
     for(const y of [24,58])for(let i=0;i<4;i++)B(books[(i+y)%8],12*s,y,-5-i*5,20,23-i%3*2,4.6)
    }
    R(oak,0,43,0,36,6);R(dark,0,75,0,36,4);R(wood,0,79,0,38,4)
    break
   case 'arch':
    legs(cherry,30,18,16)
    frame(red,cherry,74,14,83,46)
    B(red,0,44,0,73,4,46)
    volumes(-28,18,18,9,23,6.8)
    for(let i=0;i<3;i++)book([mint,cream,blue][i],i*4-4,46+i*6,5,33-i*3)
    ring(red,0,47,23,34,3,0,pi)
    top(red,cherry,81,55)
    break
   case 'folio':
    legs(dusk,36,19,12)
    frame(blue,dusk,90,11,60)
    for(const y of [42,54]){
     F(sea,0,y,25,81,10,4)
     for(const s of sign)handle(s*23,y,27,13,cream)
    }
    B(blue,0,34,0,86,3,50)
    for(let i=0;i<3;i++)book([red,cream,wood][i],i*4-5,15+i*6,9,58-i*4)
    top(sand,walnut,96,57)
    break
   case 'poetry':
    for(const x of [-31,31])for(const z of [-19,19])post(walnut,x,z,37)
    frame(oak,walnut,70,34,65,44)
    volumes(-24,38,15,6,24,6.5,2)
    B(brass,13,50,3,3,24,25);B(gold,20,39,3,17,2,25)
    D(gold,19,49,4,6,6)
    top(sand,walnut,77,54)
    break
   case 'diagonal':
    P(walnut,3,83,6,51)
    frame(sand,walnut,83,5,86,42)
    for(const s of sign)B(sand,0,47,0,103,4,42,pi/4*s)
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
     const c=books[(j*3+i)%10]
     const x=-21+i*6,y=15+i*6
     add(new T.BoxGeometry(.073,.21,.26).rotateZ(pi/4).translate(x/100,y/100,.036).rotateZ(j*pi/2).translate(0,.47,0),c)
    }
    top(oak,walnut,90,55)
    break

   // Dressing room
   case 'jewel':
    buns(brass,29,17)
    P(plum,11,75,6,50)
    P(rose,27,73,29,49,7)
    F(cherry,0,27,24,60,22,3)
    for(const s of sign){
     B(blush,s*17,27,26,11,11,1.5,pi/4)
     D(gold,s*17,27,27,2.5,2)
    }
    D(gold,0,27,26,8,3);E(ivory,0,27,28,6,6,5)
    P(gold,40,75,3,51,7);P(rose,44.5,78,7,54,7)
    break
   case 'coiffeuse':
    for(const s of sign){
     for(const z of [-18,18])post(walnut,36*s,z,57)
     F(rose,s*30,64,0,28,25,48,4)
     F(blush,s*30,64,24,24,20,4)
     knob(s*30,64,26,ivory,2.7)
    }
    B(rose,0,73,0,36,10,45)
    top(cream,brass,97,56)
    for(const s of sign)for(const z of [-4,21])L(wood,s*14,2,z,s*10,31,z,2.2,3.3)
    P(walnut,32,34,5,33,5,0,8)
    P(blush,37,38,8,35,6,0,8);P(cream,40,38.5,1.4,35.5,6,0,8)
    for(const s of sign)for(const z of [-4,21])R(brass,s*14,1.5,z,2.6,3)
    break
   case 'perfume':
    legs(brass,37,20,70)
    P(brass,9,82,5,48,8);P(cream,14,72,6,41,5)
    B(sand,0,24,-10,60,15,20)
    for(let i=0;i<5;i++){
     const b=i%2?31:17,x=12*(i-2),z=i%2?-11:10,c=[jade,blush,sea,plum,gold][i]
     if(i%2)E(c,x,b+10,z,10,11,10)
     else F(c,x,b+8,z,16,16,13,3.8)
     R(gold,x,b+(i%2?20:17),z,4,5)
     R(i%2?ivory:brass,x,b+(i%2?24:22),z,5,5)
    }
    P(brass,70,87,5,55,12);P(cream,75,91,6,58,12)
    break
   case 'fan':
    legs(ink,31,18,23,5,brass)
    casework(ink,86,21,69)
    for(let i=0;i<4;i++)B(i%2?cherry:rose,19.5*(i-1.5),45,27,18.5,40,4)
    for(let i=0;i<=8;i++){
     const a=.26+i*(pi-.52)/8,x=35*Math.cos(a),y=28+35*Math.sin(a)
     L(i%2?sand:gold,0,27,30,x,y,30,1.2)
     D(gold,x,y,30,2,1)
    }
    ring(brass,0,27,30,18,1.6,.24,pi-.48)
    knob(0,29,31,gold,4)
    top(ink,brass)
    break
   case 'vanity':
    for(const s of sign)for(const z of [-16,16]){
     R(walnut,s*34,2,z,4,4)
     L(oak,s*34,3,z,s*26,32,z,2.3,4)
     L(oak,s*26,32,z,s*33,56,z,4,6)
     E(oak,s*26,32,z,4,5,4)
    }
    oval(walnut,59,85,13,56);oval(wood,67,97,6,66);oval(cream,71.5,92,3,62)
    for(const s of sign){
     ring(blush,s*5,58,28,5,1.8)
     B(rose,s*4,51,28,3.5,13,2,s*.56)
    }
    D(gold,0,58,30,3.5,2)
    break
   case 'jasmine':
    buns(fir,30,19)
    casework(fir,80,7,62)
    panel(peacock,0,35,26,74,48,jade)
    for(let j=0;j<3;j++){
     const x=(j-1)*20,y=j===1?48:42
     L(mint,x,16,30,x-3,y,30,.8)
     for(const s of sign)E(mint,x+s*4-1,y-10+(s>0?0:-4),30,2.4,5,1,-s*.85)
     bloom(x-3,y,31,ivory,j===1?8:6)
    }
    top(jade,brass,88,57)
    break
   case 'vanity-flute':
    legs(brass,30,17,22,5,gold)
    P(wood,23,81,5,49,10);P(sand,42,81,35,49,10)
    for(let i=-5;i<=5;i++)R(cream,i*6,42,24,3,34,3,10)
    for(const s of sign)knob(s*16,42,27,gold,3.6)
    P(brass,60,83,3,53,12)
    P(ivory,64.5,87,7,56,13)
    break
   case 'facets':
    P(dusk,6,74,12,48);casework(blue,80,11,77)
    for(const s of sign){
     panel(steel,s*18,45,27,35,59,cream)
     B(fog,s*18,51,30,4,36,1,-.5)
     B(fog,s*18-5,40,30,2,28,1,-.5)
     B(dusk,s*5,44,31,3,16,4)
     for(const y of [28,61])D(gold,s*18,y,30,2.2,2)
    }
    top(blue,cream,88,56)
    break

   // Needlework and sewing
   case 'treadle':
    for(const z of [-18,18])for(const s of sign){
     R(dark,s*35,1.5,z,4,3)
     L(ink,s*35,2,z,s*31,62,z*.75,2.5,3.2)
    }
    for(const s of sign)L(ink,s*34,15,-17,s*34,15,17,2.6)
    L(ink,-35,15,0,35,15,0,2.3)
    add(new T.BoxGeometry(.32,.04,.23).rotateX(.3).translate(-.12,.15,0),walnut)
    ring(ink,10,37,0,18,2.8)
    for(let i=0;i<8;i++)L(ink,10,37,0,10+18*Math.cos(tau*i/8),37+18*Math.sin(tau*i/8),0,1.2)
    D(brass,10,37,0,4,8)
    B(walnut,0,69,0,80,14,44)
    for(const s of sign){F(oak,s*20,69,23,37,12,3);knob(s*20,69,24,gold,2.2)}
    top(wood,walnut)
    break
   case 'yarn':
    R(oak,0,4,0,29,8,33)
    for(let i=0;i<12;i++){
     const a=(i+.5)*tau/12,x=Math.sin(a),z=Math.cos(a)
     L(wood,x*31,6,z*31,x*34,59,z*34,1.9)
    }
    for(let i=0;i<6;i++){
     const x=Math.sin(i*tau/3+i%2)*15,z=Math.cos(i*tau/3+i%2)*15
     E(books[i],x,i<3?21:46,z,14,13,14)
    }
    for(const y of [10,32,54])add(new T.TorusGeometry(.34,.024,6,28).rotateX(pi/2).translate(0,y/100,0),oak)
    R(walnut,0,60,0,36,5);R(sand,0,65,0,38,6)
    break
   case 'ribbons':
    legs(oak,31,19,14,4)
    frame(cherry,dark,80,12,81,43)
    for(const y of [31,62]){
     L(wood,-43,y,0,43,y,0,2)
     for(let i=0;i<6;i++){
      const x=(i-2.5)*11
      L(books[(i+(y===31?4:0))%10],x-5,y,0,x+5,y,0,11)
      for(const s of sign)L(cream,x+s*4.7,y,0,x+s*5.4,y,0,12)
     }
    }
    top(red,oak,85,51)
    break
   case 'cloth':
    buns(blue,32,18)
    frame(dusk,peacock,85,7,76)
    for(let i=0;i<6;i++){
     const x=(i-2.5)*12,t=50+i*7%12,c=[red,cream,sea,gold,jade,blush][i]
     P(c,11+t/2,11,t,37,4,x,1)
     for(const y of [17,22])B(i%2?blue:gold,x,y,19,9,2,2)
     if(i%2===0)for(let j=1;j<5;j++)D(cream,x,25+7*j,19.5,2,1)
     else B(cream,x,11+t/2,19,3,t,2)
    }
    top(steel,dusk)
    break
   case 'buttons':
    legs(dark,32,18,13)
    casework(oak,83,12,68)
    for(let i=0;i<9;i++){
     const x=(i%3-1)*25,y=23+Math.floor(i/3)*17
     F(wood,x,y,27,23,15,3)
     D(books[i],x,y,29,5,2)
     for(const s of sign)D(dark,x+s*1.6,y,30,1,1,8)
    }
    top(oak,walnut)
    break
   case 'caddy':
    legs(walnut,29,16,20,5)
    P(walnut,20,80,5,49)
    for(let i=0;i<3;i++)P([oak,wood,sand][i],29+i*13,78,12,48,3)
    for(const s of sign)for(const z of [-26,26]){
     B(walnut,s*24,42,z,4,36,4,s*.63)
     for(const j of [-1,0,1])D(gold,s*(24+j*9),42-j*12,z*1.085,2.5,2,10)
    }
    top(walnut,oak,83,54)
    break
   case 'hoops':
    for(const z of [-18,18]){
     P(walnut,3,58,6,9,2,0,z)
     ring(oak,0,35,z,29,3.6)
     ring(sand,0,35,z,25,1.5)
     B(brass,0,60,z,12,10,8)
    }
    for(const s of sign)L(walnut,s*29,35,-18,s*29,35,18,2.2)
    top(cream,oak,83,53)
    for(let i=-6;i<=6;i++)B(red,i*5,70,26.5,3,1,1,.2)
    break
   case 'quilt':
    P(oak,4,82,8,50);P(wood,53,88,5,53)
    for(const z of [-23,23])for(let i=-4;i<=4;i++)R(sand,i*9,28,z,1.8,46,1.8,8)
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)F(books[(i+j*3)%10],18*(i-1.5),15+14*j,0,18,14,42,3)
    for(const x of [-39,39])B(oak,x,29,0,4,46,42)
    top(wood,oak,89,57)
    break

   // Soft seats
   case 'velvet':
    R(dark,0,7,0,30,14)
    R(plum,0,21,0,34,30)
    for(let i=0;i<28;i++){
     const x=34*Math.sin(i*tau/28),z=34*Math.cos(i*tau/28)
     R(i%2?plum:rose,x,18,z,2.7,27,2.7,8)
     R(gold,x,5,z,2.84,2,2.84,8)
    }
    R(brass,0,32,0,37,4);R(plum,0,40,0,37,12,38,32)
    R(gold,0,47,0,38,2,38,32);R(plum,0,51,0,37.5,6,34,32)
    break
   case 'chaise':
    for(const s of sign)for(const z of [-17,17])post(walnut,s*36,z,33)
    for(const z of [-17,17])L(walnut,-36,11,z,36,11,z,2)
    P(walnut,33,91,6,47)
    F(mint,0,44,0,96,16,49,7)
    P(ivory,44,96.5,2,50)
    break
   case 'club':
    buns(walnut,27,19)
    P(dark,12,73,6,53)
    P(walnut,28,76,27,56,8)
    for(const z of [-28,28])for(let i=-4;i<=4;i++)
     D(gold,7*i,30,z,1.8,2,8)
    P(dark,41,80,3,60,9)
    P(oak,48,83,11,61,10);P(walnut,54,80,6,59,9)
    break
   case 'harlequin':
    P(dusk,5,67,10,54,9);P(peacock,28,74,37,58,8)
    for(const z of [-29,29])for(const i of [-1,0,1]){
     B([blush,cream,gold][i+1],22*i,28,z,15,15,2,pi/4)
     D(rose,22*i,28,z*1.045,2.6,1.5)
    }
    P(gold,44,75,3,59,7)
    P(blue,51.5,79,13,61,10)
    break
   case 'stripe':
    R(walnut,0,5,0,27,10,32)
    R(cream,0,25,0,34,36,34,36)
    for(let i=0;i<18;i++){
     const a=i*tau/18
     add(new T.BoxGeometry(.058,.36,.026).translate(0,.25,.34).rotateY(a),blue)
    }
    R(dusk,0,43,0,36,3,36,36)
    R(cream,0,47,0,36,8,32,36)
    break
   case 'puff':
    R(moss,0,6,0,26,12)
    for(let i=0;i<8;i++){
     const x=27*Math.sin(i*tau/8),z=27*Math.cos(i*tau/8)
     R(blush,x,25,z,11,29,12)
     R(rose,x,38,z,12,2)
     R(blush,x,41,z,12,5,10)
    }
    R(rose,0,23,0,26,25)
    R(gold,0,40,0,26,9,30)
    R(lemon,0,46,0,31,6,30)
    break
   case 'plaid':
    for(const z of [-18,18])for(const s of sign){
     P(walnut,2,12,4,9,2,s*33,z)
     L(walnut,s*33,4,z,-s*32,30,z,4)
    }
    P(dark,32,88,5,49)
    P(cherry,44,92,22,52,5)
    for(const z of [-26,26]){
     B(ink,0,44,z,82,5,1.2)
     for(let i=-3;i<=3;i++)B(ink,i*12,44,z,5,22,1.4)
     for(const y of [38,50])B(cream,0,y,z*1.04,82,1,1)
    }
    break
   case 'cane':
    for(const s of sign)for(const z of [-20,20])post(oak,s*37,z,46)
    for(const s of sign){
     ring(oak,25*s,25,18,9,2)
     L(wood,s*35,25,18,s*17,43,18,2.6)
    }
    B(sand,0,36,0,73,14,41)
    for(let i=-12;i<=12;i++)B(oak,i*2.8,36,21,1.6,14,2)
    for(const y of [32,36,40])B(wood,0,y,22,73,1.6,2)
    P(oak,45,89,6,51)
    F(gold,0,54,0,93,12,53,5)
    break

   // Sideboards
   case 'tambour':
    legs(walnut,34,18,24,5,gold)
    P(walnut,24,91,5,53);casework(oak,88,26,62,48)
    for(let i=-9;i<=9;i++)R(i%2?wood:oak,i*4.4,44,25,2.15,35,2.15,8)
    for(const s of sign){
     L(brass,s*6,37,29,s*6,51,29,2)
     for(const y of [37,51])D(gold,s*6,y,28,2.6,5)
    }
    top(wood,walnut,95,56)
    break
   case 'eclipse':
    legs(dark,33,19,24,6)
    casework(oak,89,20,59,47)
    for(const s of sign)B(s>0?cream:fir,s*20.5,40,25,40,32,4)
    for(const s of sign){
     add(new T.CylinderGeometry(.135,.135,.02,22,1,false,s===1?0:pi,pi)
      .rotateX(pi/2).translate(.01*s,.40,.28),s>0?gold:blush)
     D(walnut,s*30,40,28,3,3)
    }
    top(walnut,oak,97,56)
    break
   case 'arches':
    buns(dark,35,20)
    frame(plum,dark,86,9,85)
    B(plum,0,45,0,5,73,52)
    for(const s of sign){
     const x=20*s
     ring(rose,x,60,25,17,2.3,0,pi)
     for(const j of sign)B(rose,x+j*17,36,25,4,48,4)
     B(rose,x,14,25,34,4,4)
     D(gold,s*5,42,28,2.6,3)
     turned(s<0?mint:cream,x,13,0,[[0,7],[5,10],[16,13],[24,11],[32,5],[41,5],[44,7]])
     R(gold,x,29,0,13.5,4);R(gold,x,57,0,7,2)
    }
    top(plum,rose,94,58)
    break
   case 'portico':
    legs(ink,32,17,60,9,gold)
    P(ink,32,78,5,48)
    B(dark,0,53,-3,67,38,41)
    for(const y of [44,63]){
     F(cream,0,y,3,79,16,47,4)
     F(ink,0,y,27,32,4,3)
     B(gold,0,y+1,29,22,2,1.6)
    }
    top(ink,oak,93,56)
    break
   case 'panels':
    P(walnut,5,83,10,53)
    casework(oak,87,8,79)
    for(const s of sign){
     const x=s*20
     panel(oak,x,44,27,38,63,wood)
     panel(wood,x,44,30,28,52,walnut)
     L(walnut,x,25,33,x,59,33,1.1)
     for(let i=0;i<3;i++)for(const j of sign)E(brass,x+j*5,33+10*i,33,2.7,6,1.3,-j*.79)
     knob(s*4,44,31,gold,2.3)
    }
    top(oak,wood)
    break
   case 'lace':
    legs(fir,30,18,24)
    casework(fir,74,20,66)
    for(const s of sign){
     F(jade,s*17.5,42,26,33,38,4)
     knob(s*8,42,28,ivory)
     B(mint,s*17.5,26,28,25,2,2)
    }
    P(walnut,68,85,6,56)
    P(cream,73,77,4,58)
    B(cream,0,65,29,77,16,3)
    for(let i=-4;i<=4;i++){
     D(cream,i*8,57,29,4.5,3)
     D(fir,i*8,58,31,1.8,1)
     B(fir,i*8,65,31,3.5,3.5,1,pi/4)
    }
    break
   case 'slide':
    legs(dusk,36,18,22,5)
    casework(walnut,89,18,56,47)
    for(let i=0;i<3;i++){
     const x=(i-1)*26,z=i===1?28:25
     B([sea,jade,gold][i],x,37,z,29,33,4)
     F(dusk,x+8,37,z+2,4,14,1.5)
    }
    P(oak,20,92,5,56)
    top(wood,walnut,96,57)
    break
   case 'cavalier':
    for(const s of sign)for(const z of [-20,20]){
     R(dark,s*38,2,z,5,4)
     L(walnut,s*38,3,z,s*29,20,z,2.7,3.6)
     L(walnut,s*29,20,z,s*35,43,z,3.6,7)
     E(walnut,s*29,20,z,3.6,4,3.6)
    }
    P(walnut,44,89,6,53,6)
    B(cherry,0,63,-4,82,35,41)
    for(const s of sign){
     add(new T.BoxGeometry(.38,.30,.12).rotateY(s*.19).translate(s*.20,.635,.20),oak)
     ring(brass,19*s,62,28,5,1.3)
     D(gold,19*s,67,27,2.5,4)
     for(const y of [51,76])add(new T.BoxGeometry(.38,.018,.025).rotateY(s*.19).translate(.2*s,y/100,.26),sand)
    }
    top(wood,walnut)
    break

   default:throw Error('Unrecognized brownstone design '+item.id)
  }
 }
 globalThis.ScribbleFurniture.addSeries(rows,draw)
})()
