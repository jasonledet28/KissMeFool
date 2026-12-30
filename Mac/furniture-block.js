// Neighborhood finds, each with a level surface for a toy. This is an art
// collection, independent of which vendors might offer these pieces later.
;(()=>{
 const rows=[]
 function series(name,items){
  for(const [key,title,h,detail] of items)rows.push(['block-'+key,title,name,h,detail])
 }
 series('City surplus',[
  ['post','Last pickup',.95,'An enamel letter box with a mail slot and a tiny brass envelope.'],
  ['hydrant','Open hydrant',.88,'A red hydrant with side caps and a cast iron top.'],
  ['signal','Wait for green',.99,'Three signal lenses in a yellow housing on a street pole.'],
  ['paper','Extra! Extra!',.86,'A folded front page behind the window of a corner news box.'],
  ['bollard','Pier six',.67,'A dock post with a loop of knotted rope and iron rivets.'],
  ['basket','Wire basket',.78,'A green park basket with a diamond lattice and a new oak lid.'],
  ['pedestal','Gaslight',.97,'Fluted cast iron from an old avenue lamp, picked out in copper.'],
  ['barricade','Detour',.68,'A plank bench on two striped road barriers.'],
  ['subway','Local stop',.73,'A station tile panel with a blue route marker and green ironwork.'],
  ['tank','Water tower',.96,'A rooftop tank on a little truss of steel cross braces.']
 ])
 series('Game room',[
  ['eight','Corner pocket',.76,'An eight ball balanced between two rings of pool table felt.'],
  ['puzzle','One turn away',.745,'A twisty cube with one row left to solve.'],
  ['claw','Try again',.98,'A miniature crane game with a pile of prizes under the claw.'],
  ['board','King me',.64,'A tournament table with a checkerboard inset and a drawer for pieces.'],
  ['bones','Double six',.66,'Ivory domino legs hold up a black game table.'],
  ['strike','Spare pair',.72,'Two striped pins support a strip of maple bowling lane.'],
  ['pinball','Tilt warning',.71,'A pinball table with painted flippers and a row of bumpers.'],
  ['chips','Buy in',.63,'A tall stack of striped clay chips with a blue one on top.'],
  ['rook','Castle square',.89,'A carved chess rook with a walnut tray above its battlements.'],
  ['foosball','Kickoff',.71,'A green pitch and two teams on chrome rods beneath a shelf.']
 ])
 series('Snack bar',[
  ['slice','Three pies',.51,'Three pizza boxes stacked a little crooked with a slice on the side.'],
  ['cake','Birthday wish',.66,'A strawberry layer cake on a fluted porcelain foot.'],
  ['melon','Seed money',.6,'A watermelon wedge with a double rind and scattered black seeds.'],
  ['wafer','Two wafers',.49,'A thick slab of mint ice cream between chocolate cookies.'],
  ['cup','Coffee regular',.76,'A blue coffee cup wrapped in a cream Greek key border.'],
  ['burger','The works',.69,'A sesame bun with a wavy lettuce leaf and dripping cheese.'],
  ['soda','Orange fizz',.86,'A tangerine soda can with a silver rim and a citrus slice.'],
  ['popcorn','Matinee',.73,'A candy-striped tub with butter-yellow kernels tucked under the rim.'],
  ['gumball','One cent',.96,'A penny candy machine with a chrome coin slot and a red base.'],
  ['noodle','Chop chop',.65,'A folded takeout carton with a pagoda and a wire handle.']
 ])
 series('Back garden',[
  ['stump','Ring count',.59,'A split log with cut branches and pale bands around its top.'],
  ['pond','Lily pad',.57,'A floating leaf on a pool of blue glass with a pink water lily.'],
  ['cactus','Prickly pear',.79,'A two-armed cactus with tiny yellow flowers in a clay pot.'],
  ['berry','June harvest',.68,'A wild strawberry pouf with embroidered seeds and a green cap.'],
  ['hive','Queen bee',.72,'A coiled straw hive with a little arched doorway.'],
  ['trellis','Sweet peas',.77,'Climbing flowers on a slatted garden trellis.'],
  ['arc','Sun shower',.61,'Two banks of clouds joined by a rainbow and a sky-blue seat.'],
  ['fern','Under glass',.84,'A miniature fern garden in a brass conservatory frame.'],
  ['pot','Glazed clay',.68,'A glazed flower pot with a ring of daisies and a wooden saucer.'],
  ['well','Wishing well',.71,'A stone well with offset brick courses and a little copper bucket.']
 ])
 series('Field day',[
  ['skate','Deck chair',.55,'Two old skateboards turned into a low two-tier bench.'],
  ['shoe','Fresh pair',.57,'A high-top sneaker with a row of crossed laces and a rubber toe.'],
  ['score','Home team',.85,'A manual game scoreboard with hanging number plates.'],
  ['hoop','Swish',.74,'A bright orange hoop and white net form a round side table.'],
  ['boxing','In the ring',.55,'Blue and red corners with three sets of ring ropes.'],
  ['tire','Pit stop',.65,'Stacked racing slicks with yellow sidewalls and a steel hub.'],
  ['tennis','Match point',.65,'A net on wooden posts and a pair of bright tennis balls.'],
  ['bleacher','Section B',.61,'Reclaimed stadium planks with a lucky seat number.'],
  ['boat','Dry dock',.63,'A striped dinghy on a cradle with a pair of round portholes.'],
  ['swim','Pool rules',.57,'A tiled pool with stainless ladder rails and lane markers.']
 ])
 series('Playroom',[
  ['house','Dollhouse',.93,'A miniature brownstone with a pair of bay windows and a red door.'],
  ['train','Caboose',.67,'A little red train car on black wheels with gold hubs.'],
  ['keys','Do re mi',.51,'A rainbow of wooden keys on a pair of slim rails.'],
  ['letters','Building blocks',.67,'Eight chunky alphabet blocks stacked two high.'],
  ['car','Soapbox',.54,'A wooden racer with twin stripes and wide black wheels.'],
  ['bot','Tin friend',.91,'A wind-up robot with button eyes and an accordion neck.'],
  ['toys','Lost and found',.72,'A wheeled toy bin with a painted kite and a loop of string.'],
  ['saucer','Flying saucer',.62,'A saucer with bright round windows and three landing legs.'],
  ['drum','Parade day',.62,'A marching drum with zigzag cord and crimson hoops.'],
  ['stage','Curtain call',.94,'A puppet stage with drawn-back velvet curtains and gold tassels.']
 ])
 function draw(item,{T,add,box,round,disk,rod,plate,face,legs,tau,ink,oak,wood,walnut,cream,gold,jade,mint,red,steel,blue}){
  const h=item.height,sky='#72bed1',rose='#ee8497',leaf='#72a748',dark='#174a41',wine='#962f39',clay='#c75c38',white='#fff9e8',navy='#243855'
  const bright=[red,gold,sky,cream,jade,rose]
  const sides=[-1,1]
  function orbit(n,fn,offset=0){
   for(let i=0;i<n;i++){
    const a=i*tau/n+offset
    fn(Math.sin(a),Math.cos(a),i,a)
   }
  }
  const four=(x,z,fn)=>{for(const s of sides)for(const t of sides)fn(s*x,t*z)}
  const ring=(y,r,t,c,rt=r)=>round(y,r,t,c,rt,0,0,32)
  const lid=(c,w=.91,d=.635,t=.069,r=.04)=>plate(0,h-t/2,0,w,t,d,r,c)
  const cap=(c,r=.36,t=.064)=>ring(h-t/2,r,t,c)
  const oval=(x,y,z,w,t,d,c)=>add(new T.SphereGeometry(1,12,8).scale(w,t,d).translate(x,y,z),c)
  const slat=(x,y,z,w,t,d,c,a)=>add(new T.BoxGeometry(w,t,d).translate(x,y,z).rotateY(a),c)
  const rim=(r,y,rad,c,n=14)=>orbit(n,(x,z)=>rod([r*x,y,r*z],[(r+.018)*x,y,(r+.018)*z],rad,c))
  function feet(x,z,y,c=ink){four(x,z,(a,b)=>box(a,y/2,b,.068,y,.068,c))}
  function wheels(x,z,r,c){
   four(x,z,(a,b)=>{
    disk(a,r,b,r,.093,ink)
    disk(a,r,b+Math.sign(b)*.052,r*.57,.02,c)
    disk(a,r,b+Math.sign(b)*.064,r*.24,.022,steel)
   })
  }
  function flutes(r,y,t,c,n=14,w=.025){orbit(n,(_,__,i,a)=>slat(0,y,r,w,t,.023,c,a))}
  function bands(spec){
   let y=0
   for(const [top,r,c,rt] of spec){
    ring((y+top)/2,r,top-y,c,rt)
    y=top
   }
  }
  function arch(x,y,z,r,t,c){
   box(x,y+t*.5,z,r*2,t,.025,c)
   disk(x,y+t,z,r,.025,c)
  }
  function chain(x,y,z,pts,r,c){
   for(let i=2;i<pts.length;i+=2)rod([x+pts[i-2],y+pts[i-1],z],[x+pts[i],y+pts[i+1],z],r,c)
  }
  switch(item.id.slice(6)){
   case 'post':
    feet(.261,.193,.211,navy)
    face(0,.537,0,.654,.71,.506,.073,blue)
    face(0,.42,.26,.529,.343,.022,.023,navy)
    face(0,.42,.276,.49,.31,.02,.02,blue)
    box(0,.686,.264,.535,.083,.028,ink)
    box(0,.74,.283,.57,.047,.089,sky)
    box(0,.419,.291,.25,.146,.016,cream)
    chain(0,.42,.302,[-.118,.065,0,-.016,.118,.065],.012,red)
    disk(.19,.43,.296,.029,.02,gold)
    lid(navy,.689,.573,.074,.064)
    break
   case 'hydrant':
    bands([[.07,.325,ink],[.12,.28,red,.211],[.59,.202,red],[.64,.255,wine],[.715,.226,red],[.802,.226,red,.34],[h,.35,red]])
    for(const s of sides){
     rod([s*.16,.413,0],[s*.31,.413,0],.125,wine)
     rod([s*.307,.413,0],[s*.367,.413,0],.144,red)
     rod([s*.36,.413,0],[s*.4,.413,0],.063,ink)
    }
    rim(.28,.079,.03,steel,8)
    disk(0,.43,.21,.134,.096,wine)
    disk(0,.43,.274,.11,.055,red)
    disk(0,.43,.327,.049,.065,steel,6)
    break
   case 'signal':
    ring(.045,.286,.09,ink,.223);ring(.157,.082,.201,steel)
    face(0,.568,0,.44,.749,.381,.06,gold)
    face(0,.562,.194,.322,.679,.023,.057,ink)
    for(const [j,c] of [jade,gold,red].entries()){
     const y=.35+.208*j
     disk(0,y,.225,.091,.051,c)
     disk(-.026,y+.038,.253,.021,.01,cream)
     box(0,y+.101,.255,.255,.019,.157,ink)
    }
    lid(ink,.596,.596,.067)
    break
   case 'paper':
    plate(0,.042,0,.635,.084,.478,.042,navy)
    box(0,.227,0,.447,.328,.374,red)
    face(0,.574,0,.747,.508,.546,.04,red)
    box(-.059,.568,.278,.525,.409,.031,ink)
    box(-.059,.548,.3,.445,.316,.016,cream)
    box(-.059,.647,.312,.39,.053,.01,navy)
    box(-.149,.504,.313,.211,.169,.011,sky)
    for(let j=0;j<6;j++)box(.053,.43+.031*j,.314,.136,.014,.01,oak)
    box(.28,.611,.291,.094,.247,.045,steel)
    box(.28,.661,.319,.049,.044,.012,ink)
    lid(wine,.774,.604)
    break
   case 'bollard':
    bands([[.069,.344,navy],[.134,.29,blue,.215],[.498,.204,navy],[.583,.21,blue,.355],[h,.36,navy]])
    rim(.312,.057,.023,steel,10)
    for(let j=0;j<4;j++)ring(.206+j*.064,.242,.062,j%2?wood:cream)
    for(const s of sides)rod([s*.111,.354,.225],[-s*.075,.213,.255],.045,cream)
    oval(.005,.299,.236,.082,.075,.069,wood)
    break
   case 'basket':
    ring(.036,.284,.072,dark)
    ring(.662,.32,.08,jade)
    for(const dir of sides)orbit(16,(x,z,i,a)=>{
     const q=a+dir*.73
     rod([x*.261,.06,z*.261],[Math.sin(q)*.318,.673,Math.cos(q)*.318],.014,jade)
    })
    ring(.36,.271,.05,dark);cap(wood,.344,.084)
    break
   case 'pedestal':
    bands([[.075,.31,dark],[.156,.262,jade,.198],[.192,.21,oak],[.335,.181,dark,.125],[.695,.124,dark],[.751,.145,oak],[.845,.16,jade,.296],[.902,.307,oak],[h,.322,dark]])
    flutes(.128,.516,.361,jade,12,.036)
    rim(.261,.846,.024,gold,9)
    break
   case 'barricade':
    for(const x of [-.317,.317])for(const s of sides){
     box(x,.027,.256*s,.184,.054,.121,ink)
     rod([x,.048,s*.25],[x,.599,s*.069],.042,steel)
    }
    for(const z of [-.204,.204]){
     box(0,.42,z,.9,.192,.039,cream)
     for(let j=-3;j<=3;j++)box(j*.125,.42,z*1.126,.067,.179,.015,clay,-.507)
    }
    lid(wood,.968,.559,.106,.015)
    break
   case 'subway':
    feet(.363,.21,.135,dark)
    box(0,.373,0,.839,.57,.497,blue)
    for(let i=-4;i<=4;i++)for(let j=0;j<6;j++)
     box(i*.088,.155+.087*j,.251,.082,.081,.022,j===0||j===5?jade:cream)
    for(const s of sides)box(s*.409,.367,.233,.047,.575,.085,dark)
    disk(0,.377,.277,.165,.031,navy);disk(0,.377,.298,.145,.025,blue)
    chain(0,.38,.314,[-.053,.09,-.053,-.081,.065,-.081],.022,white)
    lid(dark,.917,.603,.081)
    break
   case 'tank':
    four(.205,.205,(x,z)=>{
     box(x,.172,z,.046,.344,.046,ink)
     rod([x,.024,z],[-x,.31,z],.017,blue)
     rod([x,.024,z],[x,.31,-z],.017,blue)
    })
    ring(.625,.315,.58,oak)
    flutes(.314,.623,.563,wood,20,.085)
    for(const y of [.35,.476,.786,.903])ring(y,.338,.03,ink)
    cap(steel,.353)
    break
   case 'eight':
    ring(.04,.292,.08,dark,.258);ring(.088,.222,.031,jade)
    oval(0,.379,0,.369,.362,.369,ink)
    disk(0,.377,.357,.159,.041,cream)
    for(const y of [.325,.43]){
     disk(0,y,.381,.063,.011,ink)
     disk(0,y,.387,.032,.01,cream)
    }
    oval(-.176,.577,.246,.048,.043,.036,steel)
    ring(.678,.214,.039,gold,.32);cap(jade,.341,.065)
    break
   case 'puzzle':
    box(0,.365,0,.69,.73,.69,ink)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     for(let k=0;k<4;k++)slat(i*.235,.358+j*.235,.35,.218,.218,.019,bright[(k+(j===1?1:0))%4],k*tau/4)
    }
    box(0,.718,0,.708,.036,.708,ink)
    for(const s of sides){
     box(.1175*s,.74,0,.018,.01,.705,ink)
     for(let i=-1;i<=1;i++)box(i*.235,.74,.1175*s,.217,.01,.018,ink)
    }
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)plate(i*.235,.741,j*.235,.217,.008,.217,.001,jade)
    break
   case 'claw':
    feet(.266,.197,.087)
    plate(0,.188,0,.725,.24,.557,.058,wine)
    face(-.087,.172,.287,.255,.128,.025,.019,ink)
    disk(.185,.169,.297,.053,.045,gold)
    box(0,.594,-.231,.664,.626,.06,navy)
    four(.313,.207,(x,z)=>box(x,.596,z,.056,.634,.051,red))
    for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)
     oval(.167*i,.355+(i+j)%2*.018,.121*(j-1),.091,.092,.087,bright[(i+j*2+6)%6])
    rod([0,.904,0],[0,.701,0],.021,steel)
    for(const s of sides)chain(0,.7,0,[0,0,s*.128,-.109,s*.09,-.17],.024,steel)
    ring(.704,.071,.061,gold)
    lid(red,.743,.57,.11)
    for(let i=-3;i<=3;i++)disk(i*.092,.926,.282,.027,.022,cream)
    break
   case 'board':
    legs(.348,.264,.389)
    box(0,.46,0,.757,.195,.629,walnut)
    box(0,.465,.323,.624,.121,.043,wood)
    disk(0,.463,.359,.036,.053,gold)
    plate(0,.593,0,.877,.078,.752,.038,oak)
    for(let x=0;x<8;x++)for(let z=0;z<8;z++)
     box((x-3.5)*.085,.636,(z-3.5)*.085,.085,.008,.085,(x+z)%2?cream:ink)
    break
   case 'bones':
    for(const x of [-.247,.247])for(const z of [-.157,.157]){
     face(x,.297,z,.292,.594,.142,.034,cream)
     box(x,.297,z,.253,.014,.146,oak)
     for(const s of sides)for(let j=-1;j<=1;j++)for(const i of sides){
      if(s<0&&x<0&&j===0)continue
      disk(x+i*.069,.297+s*.144+j*.078,z+Math.sign(z)*.073,.026,.012,s>0?ink:red)
     }
    }
    plate(0,.58,0,.832,.052,.539,.044,gold);lid(ink)
    break
   case 'strike':
    for(const x of [-.247,.247]){
     const pin=(y,r,t,c,rt)=>round(y,r,t,c,rt,x)
     pin(.135,.123,.27,cream,.145)
     pin(.342,.145,.145,cream,.061)
     pin(.429,.064,.033,red);pin(.459,.062,.031,cream)
     pin(.49,.065,.033,red);pin(.558,.061,.106,cream,.091)
     pin(.617,.091,.037,cream,.065)
    }
    plate(0,.6615,0,.947,.081,.619,.04,oak)
    for(let j=-3;j<=3;j++)box(0,.711,j*.085,.934,.018,.08501,j%2?wood:'#ebbc73')
    break
   case 'pinball':
    legs(.376,.26,.445)
    face(0,.528,0,.869,.287,.553,.04,wine)
    face(0,.521,.287,.79,.228,.024,.03,navy)
    for(const s of sides){
     disk(.293*s,.561,.302,.068,.024,gold);disk(.293*s,.561,.319,.04,.015,red)
     box(s*.139,.475,.335,.196,.042,.024,cream,.316*s)
    }
    disk(0,.568,.32,.039,.029,steel)
    lid(ink,.937,.638,.066)
    break
   case 'foosball':
    feet(.354,.212,.32,navy)
    box(0,.317,0,.838,.139,.58,oak)
    box(0,.393,0,.83,.029,.551,jade)
    four(.39,.249,(x,z)=>box(x,.502,z,.047,.318,.05,wood))
    for(const s of sides){
     rod([-.478,.533,s*.131],[.478,.533,s*.131],.02,steel)
     for(const x of [-.25,0,.25]){
      box(x,.511,s*.131,.077,.14,.07,s<0?gold:red)
      oval(x,.606,s*.131,.044,.045,.044,cream)
     }
    }
    lid(navy,.875,.604,.064)
    break
   case 'chips':
    for(let i=0;i<9;i++){
     const y=.035+i*.07,c=[wine,jade,navy][Math.floor(i/3)]
     ring(y,.335,.07,c)
     orbit(8,(_,__,j,a)=>slat(0,y,.332,.071,.054,.017,cream,a),i*.241)
    }
    break
   case 'rook':
    bands([[.074,.315,walnut],[.126,.292,wood,.21],[.17,.229,oak],[.482,.197,wood,.13],[.523,.156,walnut,.244],[.577,.242,wood],[.687,.25,oak]])
    orbit(8,(_,__,i,a)=>slat(0,.733,.192,.116,.12,.118,wood,a))
    ring(.792,.249,.044,gold,.334)
    cap(walnut,.354,.08)
    break
   case 'slice':
    for(const [i,a] of [-.085,.066,0].entries()){
     const y=.17*i
     slat(0,y+.083,0,.795,.166,.653,cream,a)
     slat(0,y+.141,0,.808,.058,.665,red,a)
     for(let j=-4;j<=4;j++)slat(j*.078,y+.069,.327,.04,.039,.008,red,a)
    }
    // Paint a slice on the side of the top box.
    chain(0,.431,.34,[-.096,.042,.096,.042,0,-.039,-.096,.042],.017,gold)
    break
   case 'cake':
    bands([[.036,.277,white],[.142,.197,cream,.084],[.187,.084,white,.353],[.216,.364,cream],[.318,.315,wood],[.363,.322,rose],[.472,.315,wood],[.523,.323,white],[.589,.311,wood],[h,.324,rose]])
    orbit(16,(x,z,i)=>oval(x*.301,.575,z*.301,.046,i%3?.051:.078,.046,rose))
    break
   case 'melon':
    face(0,.292,0,.807,.584,.498,.116,dark)
    face(0,.329,0,.784,.522,.51,.105,leaf)
    face(0,.357,0,.766,.463,.531,.101,cream)
    face(0,.39,0,.738,.42,.548,.087,red)
    lid(red,.745,.551,.091,.036)
    for(const s of sides)for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
     box(i*.121+j*.026,.32+.132*j,s*.277,.029,.059,.009,ink,.2*i)
    }
    break
   case 'wafer':
    for(const y of [.052,.438]){
     plate(0,y,0,.89,.104,.612,.092,walnut)
     for(let i=-3;i<=3;i++)disk(.112*i,y,.307,.016,.012,ink,8)
    }
    plate(0,.245,0,.832,.296,.555,.092,mint)
    for(let i=-3;i<=3;i++){
     box(.101*i,.211+.059*Math.sin(i*3.7),.278,.043,.044,.014,walnut,i*.84)
    }
    break
   case 'cup':
    bands([[.043,.227,cream],[.551,.223,blue,.301],[.681,.301,navy],[.715,.298,blue],[h,.326,cream]])
    orbit(14,(_,__,i,a)=>{
     slat(-.027,.619,.301,.012,.088,.014,cream,a)
     slat(0,.656,.301,.065,.014,.015,cream,a)
     slat(.03,.63,.301,.015,.054,.013,cream,a)
    })
    ring(.5,.298,.021,cream,.302)
    break
   case 'burger':
    bands([[.117,.28,wood,.334],[.159,.337,gold],[.246,.348,walnut],[.281,.357,gold],[.348,.345,red],[.426,.332,leaf],[.49,.358,wood],[.575,.342,wood,.326],[h,.324,'#ecaa53',.286]])
    orbit(15,(x,z,i)=>oval(x*.321,.396+.009*(i%2),z*.321,.069,.05,.061,leaf))
    orbit(9,(x,z)=>oval(.328*x,.535,.328*z,.023,.011,.022,cream))
    for(const x of [-.166,.113])face(x,.229,.32,.071,.116,.038,.024,gold)
    break
   case 'soda':
    bands([[.046,.284,steel],[.106,.265,red,.316],[.76,.316,clay],[.819,.316,red,.27],[h,.29,steel]])
    disk(0,.455,.303,.207,.038,cream)
    disk(0,.455,.326,.183,.017,gold)
    for(let j=0;j<4;j++)box(0,.455,.338,.36,.011,.012,cream,j*tau/8)
    for(const [x,y] of [[-.119,.723],[.076,.174],[.146,.215]])disk(x,y,.297,.023,.014,white)
    disk(0,.715,.317,.036,.019,steel)
    disk(0,.715,.328,.019,.015,clay)
    break
   case 'popcorn':
    bands([[.042,.231,wine],[.594,.227,red,.325],[.655,.336,white],[h,.347,gold]])
    orbit(10,(x,z,i,a)=>{
     const g=new T.BoxGeometry(.087,.556,.024).rotateX(.172)
     add(g.translate(0,.313,.275).rotateY(a),cream)
    })
    orbit(17,(x,z,i)=>oval(.332*x,.644+.012*(i%2),.332*z,.055,.049,.053,i%3?gold:cream))
    disk(0,.332,.294,.135,.047,wine)
    disk(0,.332,.322,.111,.022,gold,8)
    break
   case 'gumball':
    bands([[.073,.298,wine],[.329,.27,red,.224],[.385,.266,wine],[.454,.214,steel,.246],[.799,.21,sky],[.873,.264,wine,.326],[h,.32,red]])
    for(let j=0;j<3;j++)orbit(12,(x,z,i)=>oval(.247*x,.497+.122*j,.247*z,.069,.072,.069,bright[(i*5+Math.floor(i/4)+j*2)%6]),j*.219)
    face(0,.198,.252,.199,.239,.052,.04,steel)
    disk(0,.243,.289,.064,.035,ink);box(0,.248,.317,.089,.028,.022,cream)
    box(0,.137,.289,.127,.04,.014,navy)
    break
   case 'noodle':
    add(new T.CylinderGeometry(.468,.343,.61,4).rotateY(tau/8).translate(0,.305,0),cream)
    lid(white,.695,.688,.065,.018)
    for(const s of sides){
     chain(0,.37,.331,[s*.286,.136,s*.277,-.02,s*.171,-.139,0,-.147],.013,ink)
     rod([s*.303,.505,0],[s*.286,.505,.336],.012,ink)
    }
    for(let j=0;j<3;j++){
     box(0,.295+.069*j,.326,.13-j*.026,.082,.018,red)
     chain(0,.336+.069*j,.34,[-.118+j*.02,0,0,.051,.118-j*.02,0],.018,wine)
    }
    break
   case 'stump':
    bands([[.109,.334,walnut,.294],[.561,.291,oak,.309],[h,.303,wood]])
    orbit(17,(_,__,i,a)=>slat(0,.301,.294,.066,.423+.043*(i%3),.034,i%3?oak:walnut,a))
    // Narrow rings on the outer edge of the sawn log.
    for(const y of [.553,.57])ring(y,.311,.009,'#f6c679')
    for(const s of sides){
     rod([s*.234,.165,0],[s*.405,.403,.021],.12,oak,.083)
     rod([s*.405,.403,.021],[s*.413,.414,.022],.075,wood)
    }
    break
   case 'pond':
    bands([[.07,.353,dark],[.296,.324,blue,.22],[.456,.216,sky,.295],[.493,.305,jade],[h,.378,leaf]])
    for(let j=-3;j<=3;j++)disk(j*.066,.189+(j*j%3)*.046,.269-.015*j*j,.028,.01,sky)
    for(let i=0;i<6;i++){
     const a=i*tau/6
     oval(.187+.061*Math.sin(a),.4,.234+.063*Math.cos(a),.057,.046,.05,rose)
    }
    oval(.187,.429,.234,.056,.051,.056,gold)
    break
   case 'cactus':
    bands([[.225,.167,clay,.226],[.279,.239,oak],[.675,.138,jade],[.723,.159,leaf,.308],[h,.323,dark]])
    flutes(.139,.479,.391,leaf,9)
    for(const s of sides){
     const y=.496+s*.045
     rod([.088*s,.351,0],[.302*s,y-.089,0],.077,jade)
     round(y,.08,.201,jade,.08,s*.307)
     oval(.307*s,y+.095,0,.08,.064,.08,jade)
     oval(.294*s,y+.17,0,.053,.049,.05,gold)
    }
    break
   case 'berry':
    bands([[.069,.193,wine],[.323,.193,red,.325],[.482,.325,red,.342],[.603,.342,red,.303],[h,.303,leaf]])
    for(const [y,r,offset] of [[.164,.237,.2],[.284,.301,0],[.425,.339,.181],[.536,.324,0]])
     orbit(12,(x,z)=>oval(x*r,y,z*r,.016,.031,.016,gold),offset)
    orbit(8,(x,z)=>oval(.27*x,.612,.27*z,.081,.057,.081,leaf))
    break
   case 'hive':
    ring(.036,.295,.072,oak)
    for(const [i,r] of [.304,.339,.35,.343,.324,.292].entries()){
     ring(.112+i*.093,r-.03,.065,gold,r)
     ring(.158+i*.093,r,.029,'#ec9f31',r-.03)
    }
    cap(wood,.32,.086)
    arch(0,.061,.338,.104,.154,walnut);arch(0,.068,.354,.08,.142,ink)
    break
   case 'trellis':
    feet(.368,.219,.73,dark)
    for(const s of sides){
     for(let i=-2;i<=2;i++)box(i*.144,.403,s*.207,.033,.621,.033,mint)
     for(let i=0;i<4;i++)box(0,.151+.17*i,s*.232,.774,.035,.028,mint)
    }
    chain(0,0,.26,[-.35,.099,-.215,.264,.091,.281,.124,.449,.325,.585],.018,jade)
    for(const [x,y] of [[-.283,.284],[.022,.322],[.281,.548]]){
     orbit(5,(a,b)=>disk(x+.055*a,y+.055*b,.282,.045,.025,rose))
     disk(x,y,.303,.034,.027,gold)
    }
    lid(cream)
    break
   case 'arc':
    for(const [i,c] of [rose,gold,leaf,sky].entries()){
     const r=.385-i*.055
     const arc=new T.TorusGeometry(r,.035,8,28,Math.PI)
     add(arc.translate(0,.162,0),c)
    }
    for(const s of sides){
     face(.315*s,.069,0,.298,.138,.542,.059,white)
     for(const x of [-.072,.027,.082])oval((.315+x)*s,.141,0,.092,x>.04?.066:.113,.251,cream)
    }
    lid(sky,.925,.553,.078,.071)
    break
   case 'fern':
    plate(0,.077,0,.79,.154,.562,.04,walnut)
    four(.351,.238,(x,z)=>{
     box(x,.432,z,.029,.568,.031,gold)
     rod([x,.692,z],[x*.773,.804,z*.829],.02,gold)
    })
    for(const z of [-.24,.24])box(0,.689,z,.735,.025,.026,gold)
    box(0,.426,-.218,.689,.539,.029,dark)
    for(let i=-2;i<=2;i++){
     const x=i*.126,y=.59-.085*Math.abs(i)
     rod([0,.14,0],[x,y,0],.013,leaf)
     for(const s of sides)for(let j=1;j<=4;j++)
      rod([x*j/5,.14+(y-.14)*j/5,0],[x*j/5+.068*s,.214+(y-.14)*j/5,.071],.032,j%2?mint:leaf,.011)
    }
    lid(gold,.626,.522,.05)
    break
   case 'pot':
    bands([[.054,.239,oak],[.46,.227,sky,.313],[.528,.333,blue],[.594,.34,cream],[h,.361,wood]])
    orbit(9,(x,z)=>{
     for(let j=0;j<6;j++){
      const t=j*tau/6
      oval(.285*x+.053*z*Math.sin(t),.313+.053*Math.cos(t),.285*z-.053*x*Math.sin(t),.033,.034,.033,white)
     }
     oval(.301*x,.313,.301*z,.037,.037,.037,gold)
    })
    break
   case 'well':
    ring(.316,.309,.632,'#605450')
    for(let j=0;j<5;j++)orbit(12,(_,__,i,a)=>slat(0,.064+.126*j,.297,.16,.117,.071,[steel,'#cec8ae','#947e6c'][(i+j*2)%3],a),j%2?tau/24:0)
    cap(oak,.373,.094)
    round(.259,.083,.168,clay,.105,.169,.3)
    round(.342,.108,.021,walnut,.106,.169,.3)
    chain(.169,.344,.304,[-.092,0,-.081,.08,0,.13,.081,.08,.092,0],.01,ink)
    break
   case 'skate':
    for(const z of sides)for(const x of sides)round(.244,.038,.41,steel,.038,x*.288,z*.156)
    for(const [y,c,accent] of [[.152,jade,cream],[.48,red,gold]]){
     for(const s of sides){
      rod([s*.288,y-.078,-.187],[s*.288,y-.078,.187],.027,ink)
      for(const t of sides)disk(s*.288,y-.086,t*.177,.066,.066,accent)
     }
     plate(0,y+.015,0,.964,.064,.44,.202,c)
     plate(0,y+.055,0,.965,.03,.449,.194,wood)
    }
    break
   case 'shoe':
    face(0,.092,0,.949,.184,.532,.065,cream)
    face(0,.088,0,.958,.027,.54,.011,navy)
    face(-.113,.271,0,.691,.288,.518,.067,red)
    face(.314,.211,0,.308,.183,.522,.073,white)
    face(-.141,.396,0,.587,.301,.502,.03,red)
    plate(-.096,.536,0,.689,.068,.52,.056,navy)
    for(const s of sides){
     disk(-.263,.353,.259*s,.101,.028,cream)
     disk(-.263,.353,.278*s,.056,.016,navy,6)
     for(let j=0;j<3;j++){
      const x=-.077+.044*j,y=.451-.064*j
      chain(x,y,s*.27,[-.028,.026,.052,-.015],.013,white)
      chain(x,y,s*.269,[-.018,-.021,.048,.029],.013,white)
     }
    }
    break
   case 'score':
    for(const s of sides){
     box(s*.334,.026,0,.127,.052,.51,navy)
     box(s*.334,.203,0,.052,.348,.144,blue)
    }
    face(0,.531,0,.906,.536,.354,.04,dark)
    for(const s of sides){
     for(const t of sides)box(.202*s+t*.078,.688,.212,.024,.072,.033,steel)
     face(.202*s,.493,.188,.301,.37,.026,.018,ink)
    }
    chain(-.201,.492,.213,[-.078,.114,.078,.114,.078,.009,-.078,.009,-.078,-.112,.078,-.112],.025,cream)
    chain(.208,.492,.213,[-.066,.074,0,.122,0,-.114],.026,gold)
    lid(oak,.929,.511,.072)
    break
   case 'hoop':
    ring(.044,.266,.088,navy)
    ring(.089,.192,.047,steel)
    for(const t of sides)orbit(12,(x,z,i,a)=>{
     rod([.179*x,.094,.179*z],[.173*Math.sin(a+.48*t),.316,.173*Math.cos(a+.48*t)],.014,cream)
     rod([.173*x,.316,.173*z],[.314*Math.sin(a+.86*t),.643,.314*Math.cos(a+.86*t)],.015,cream)
    })
    ring(.318,.187,.021,cream)
    ring(.649,.359,.071,red);cap(wood,.348,.056)
    break
   case 'boxing':
    plate(0,.065,0,.829,.13,.623,.037,navy)
    box(0,.141,0,.79,.034,.598,sky)
    four(.381,.283,(x,z)=>round(.311,.041,.43,x>0?red:blue,.041,x,z))
    for(const s of sides)for(let j=0;j<3;j++){
     const y=.234+.096*j,c=[red,white,blue][j]
     box(0,y,.283*s,.731,.026,.026,c)
     box(.381*s,y,0,.027,.026,.562,c)
    }
    lid(cream,.849,.653,.056)
    break
   case 'tire':
    for(let j=0;j<3;j++){
     const y=.105+.209*j
     ring(y,.325,.21,ink)
     orbit(18,(_,__,i,a)=>slat(0,y,.321,.099,.163,.048,'#38404a',a),j*.134)
     ring(y+.071,.345,.024,gold)
    }
    ring(.627,.31,.022,blue)
    ring(.644,.302,.012,steel)
    break
   case 'tennis':
    for(const s of sides){
     box(s*.342,.037,0,.173,.074,.516,blue)
     box(s*.342,.344,0,.065,.57,.078,navy)
    }
    for(let j=0;j<5;j++)box(0,.16+.093*j,0,.646,j===4?.048:.014,.023,j===4?white:jade)
    for(let i=-3;i<=3;i++)box(.086*i,.342,0,.012,.377,.016,jade)
    for(const x of [-.192,.104]){
     oval(x,.129,.131,.129,.129,.129,'#cdd846')
     for(const s of sides)chain(x,.122,.253,[s*.064,-.085,s*.03,0,s*.064,.084],.01,white)
    }
    lid(jade,.831,.509,.083)
    break
   case 'bleacher':
    feet(.343,.161,.559,steel)
    for(const s of sides)rod([s*.341,.056,.15],[-s*.341,.529,.15],.017,blue)
    box(0,.421,.084,.849,.135,.093,wood)
    disk(0,.425,.141,.064,.024,navy)
    chain(0,.423,.158,[-.033,.031,.024,.031,-.009,-.034],.009,cream)
    for(let j=-1;j<=1;j++)box(0,.569,j*.184,.953,.082,.179,j===0?wood:oak)
    break
   case 'boat':
    for(const s of sides){
     box(.248*s,.047,0,.101,.094,.514,walnut)
     box(.248*s,.129,0,.068,.167,.348,oak)
    }
    for(const [y,w,d,c] of [[.211,.572,.344,red],[.31,.781,.454,wine],[.415,.879,.528,cream],[.503,.933,.571,navy]])plate(0,y,0,w,.111,d,d*.47,c)
    for(const x of [-.196,.196]){
     disk(x,.421,.278,.073,.034,gold)
     disk(x,.421,.3,.046,.025,blue)
    }
    lid(wood,.951,.61,.077,.299)
    break
   case 'swim':
    box(0,.25,0,.875,.5,.559,sky)
    for(let x=-4;x<=4;x++)for(let j=0;j<5;j++)box(x*.094,.05+.097*j,.277,.089,.092,.02,j===3?blue:white)
    lid(sky,.924,.613,.081,.053)
    for(let j=-5;j<=5;j++)box(.075*j,.53,.309,.069,.028,.012,j%2?red:cream)
    for(const x of [-.296,-.119])rod([x,.102,.32],[x,.546,.32],.019,steel)
    for(const y of [.142,.256,.37,.484])box(-.208,y,.326,.171,.023,.026,steel)
    break
   case 'house':
    box(0,.421,0,.724,.842,.453,clay)
    for(let i=1;i<8;i++)box(0,.098*i,.229,.72,.007,.009,oak)
    for(const s of sides){
     for(const y of [.263,.645]){
      face(s*.211,y,.245,.212,.305,.108,.033,cream)
      for(const k of sides)box(.211*s+k*.046,y,.306,.078,.21,.02,blue)
      box(.211*s,y,.318,.164,.021,.012,white)
      box(.211*s,y-.146,.28,.237,.031,.181,wood)
     }
    }
    arch(0,.029,.238,.089,.279,wine)
    disk(.046,.154,.262,.018,.024,gold)
    box(0,.038,.29,.194,.076,.166,steel)
    box(0,.836,0,.757,.092,.513,walnut)
    lid(cream,.812,.601,.074,.012)
    break
   case 'train':
    wheels(.271,.215,.115,gold)
    box(0,.208,0,.948,.063,.516,ink)
    box(0,.408,0,.806,.339,.453,red)
    for(let j=-2;j<=2;j++){
     if(j===0)continue
     for(const s of sides){
      face(j*.148,.43,.223*s,.119,.17,.033,.017,cream)
      box(j*.148,.435,.246*s,.091,.118,.02,navy)
     }
    }
    box(0,.406,.229,.143,.337,.029,wine)
    disk(.043,.382,.259,.018,.022,gold)
    lid(navy,.933,.535,.093)
    break
   case 'keys':
    legs(.352,.167,.391)
    for(let j=-3;j<3;j++)box((j+.5)*.127,.456,0,.0061,.108,.405,walnut)
    for(const s of sides)box(0,.378,s*.153,.832,.079,.056,walnut)
    for(let j=-3;j<=3;j++){
     const x=j*.127
     box(x,.456,0,.121,.108,.586-.046*j,bright[(j+3)%6])
     for(const t of sides)round(.505,.013,.01,ink,.013,x,.16*t,8)
    }
    break
   case 'letters':
    box(0,.65,0,.0031,.04,.58,oak)
    for(const s of sides)box(s*.166,.65,0,.329,.04,.0031,oak)
    four(.166,.166,(x,z)=>{
     for(const y of [.1675,.5025]){
      const c=[blue,red,gold,jade][(x>0?1:0)+(z>0?2:0)+(y>.2?1:0)&3]
      plate(x,y,z,.329,.335,.329,.034,c)
      for(const s of sides){
       const k=z+Math.sign(z)*.166
       if(Math.sign(z)!==s)continue
       face(x,y,k,.261,.261,.019,.037,cream)
       if(x<0&&y>.2){
        chain(x,y,k+.017*s,[-.076,-.092,0,.091,.076,-.092],.022,c)
        box(x,y-.029,k+.017*s,.1,.035,.023,c)
       }else if(y>.2){
        for(const d of sides)disk(x+.01,y+d*.046,k+s*.014,.065,.021,c)
        for(const d of sides)disk(x+.01,y+d*.046,k+s*.029,.027,.011,cream)
        box(x-.057,y,k+.019*s,.046,.214,.022,c)
       }else if(x<0)chain(x,y,k+.017*s,[.062,.081,-.022,.081,-.069,.034,-.069,-.034,-.022,-.081,.062,-.081],.022,c)
       else chain(x,y,k+.017*s,[-.06,.092,.019,.092,.07,.04,.07,-.039,.019,-.092,-.06,-.092,-.06,.11],.022,c)
      }
     }
    })
    break
   case 'car':
    wheels(.289,.275,.146,red)
    face(0,.259,0,.916,.219,.503,.063,wood)
    face(-.043,.396,0,.642,.218,.465,.081,red)
    plate(-.024,.492,0,.665,.074,.511,.045,red)
    for(let i=-2;i<=2;i++)box(-.024,.533,.097*i,.662,.014,.097,i%2?white:red)
    disk(0,.294,.273,.102,.038,cream)
    box(0,.297,.297,.034,.138,.014,navy)
    break
   case 'bot':
    for(const s of sides){
     plate(s*.153,.062,0,.205,.124,.451,.051,red)
     box(s*.157,.196,0,.123,.166,.18,navy)
     rod([s*.226,.421,0],[s*.35,.26,.049],.047,blue)
     oval(s*.359,.24,.052,.074,.076,.076,wine)
    }
    face(0,.375,0,.481,.248,.343,.035,sky)
    for(let j=-1;j<=1;j++)disk(j*.109,.387,.179,.034,.031,bright[j+1])
    for(let i=0;i<4;i++)ring(.515+i*.029,.116,.029,i%2?navy:steel)
    plate(0,.757,0,.681,.306,.55,.049,blue)
    for(const s of sides)disk(.166*s,.764,.29,.065,.038,cream)
    box(0,.68,.279,.164,.019,.018,ink)
    break
   case 'toys':
    wheels(.277,.239,.089,steel)
    plate(0,.398,0,.789,.536,.548,.05,jade)
    for(let j=-3;j<=3;j++)box(j*.101,.391,.274,.095,.422,.031,mint)
    box(0,.41,.297,.222,.222,.021,gold,tau/8)
    chain(0,.26,.314,[0,0,-.041,-.051,-.117,-.047,-.16,-.091],.011,ink)
    lid(wood,.853,.577,.081)
    break
   case 'saucer':
    orbit(3,(x,z)=>{
     round(.025,.057,.05,ink,.057,x*.295,z*.295)
     rod([x*.295,.024,z*.295],[x*.134,.236,z*.134],.031,steel)
    },Math.PI/3)
    ring(.275,.122,.166,blue,.391)
    ring(.369,.395,.063,navy)
    rim(.385,.369,.019,gold,12)
    ring(.431,.362,.077,steel,.258)
    ring(.515,.246,.095,sky,.236)
    cap(steel,.323,.069)
    break
   case 'drum':
    bands([[.071,.357,red],[.545,.319,blue],[.593,.355,wine],[h,.343,cream]])
    for(const dir of sides)orbit(10,(x,z,i,a)=>{
     const q=a+.313*dir
     rod([.341*x,.058,.341*z],[.341*Math.sin(q),.568,.341*Math.cos(q)],.013,cream)
    })
    rim(.342,.071,.024,gold,10)
    break
   case 'stage':
    plate(0,.074,0,.904,.148,.557,.039,oak)
    box(0,.458,-.22,.838,.754,.048,navy)
    for(const s of sides){
     box(s*.394,.485,0,.057,.722,.493,walnut)
     for(let j=0;j<4;j++){
      const a=s*(.36-j*.065)
      rod([a,.842,.201],[s*.342,.372,.214],.064,red,.026)
      rod([s*.342,.372,.214],[s*(.366-j*.043),.132,.209],.026,wine,.053)
     }
     round(.352,.087,.05,gold,.082,.34*s,.21)
     for(let j=0;j<3;j++)disk((.082+j*.069)*s,.477+j*.061,-.184,.019,.016,cream)
    }
    lid(red,.926,.616,.109)
    for(let j=-4;j<=4;j++)disk(j*.092,.841,.283,.043,.033,gold)
    break
   default:throw Error('Unknown block furniture '+item.id)
  }
 }
 globalThis.ScribbleFurniture.addSeries(rows,draw)
})();
