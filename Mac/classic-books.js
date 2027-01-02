// Balcony Books. The shelf, room and bound viewer share one set of jackets.
;(()=>{
 const books=[
  ["Alice’s Adventures|in Wonderland","Lewis Carroll",1865,"#e37667","A rabbit checks his watch. Alice checks her pockets. How long has it been since she saw a rabbit with pockets at all?","She follows him down a hole and finds a tiny door. The key fits perfectly. Alice, unfortunately, does not."],
  ["Through the|Looking-Glass","Lewis Carroll",1871,"#91b9dc","Alice knows exactly what the room in the mirror looks like. Except, of course, for the bit around the corner.","On the other side of the glass, a garden stretches out like a chessboard. Can a little pawn make it all the way across?"],
  ["Treasure|Island","Robert Louis Stevenson",1883,"#efae43","An old sailor comes to stay at Jim’s family inn. He pays Jim to keep watch for a man with one leg.","Inside the sailor’s sea chest lies a map. Three red crosses mark an island. Soon Jim is sailing straight for it."],
  ["The Jungle|Book","Rudyard Kipling",1894,"#65b49a","At the mouth of a wolf den stands a small boy. Behind him, somewhere in the dark, a tiger is waiting.","The wolves take Mowgli in. Now he must learn the languages of the jungle, right down to the words you say to a snake."],
  ["The Tale of|Peter Rabbit","Beatrix Potter",1902,"#a6c589","Three little rabbits go down the lane to pick blackberries. The fourth slips under a gate in his best blue jacket.","Peter has found a whole garden of lettuces and radishes. Unfortunately, Mr. McGregor has found Peter."],
  ["The Wind in|the Willows","Kenneth Grahame",1908,"#7abdc1","Mole puts down his whitewash brush, tunnels up into the sunshine and discovers a river for the very first time.","Across the water, Rat is getting out a boat. There is just enough room for two friends and an enormous picnic basket."],
  ["The Secret|Garden","Frances Hodgson Burnett",1911,"#e799a2","Somewhere on the grounds of the manor is a garden that has been locked for ten years. Mary has been walking past it every day.","A robin digs in a patch of earth. A piece of rusty metal catches Mary’s eye. Now all she needs is the door."],
  ["The Adventures|of Pinocchio","Carlo Collodi",1883,"#dc8860","A carpenter raises his axe over a piece of wood. A little voice asks him very politely to be careful.","Geppetto carves the wood into a puppet. Almost as soon as he finishes the feet, they run off down the street."],
  ["The Velveteen|Rabbit","Margery Williams",1922,"#c1a6cb","The new rabbit has soft ears and a coat of spotted velvet. The other toys have little motors and springs.","In the quiet of the nursery, an old toy horse tells the rabbit a secret about what happens when someone loves you for a very long time."],
  ["Winnie-the-|Pooh","A. A. Milne",1926,"#eebc45","High in an oak tree, something is buzzing. Down below, a bear is thinking very hard about honey.","A blue balloon might carry him up to the bees. But will the bees believe that a bear hanging from a balloon is a little rain cloud?"],
  ["The House at|Pooh Corner","A. A. Milne",1928,"#85b89c","It is snowing in the wood. Pooh and Piglet decide that what Eeyore needs most is a warm house of his own.","How lucky to find a pile of sticks all ready for building. And how odd that Eeyore’s old house has just disappeared."],
  ["The Story of|Doctor Dolittle","Hugh Lofting",1920,"#8eb9dc","The doctor’s house is full of animals. There are mice in the piano and a duck in the linen cupboard.","His parrot offers to teach him something he never learned in medical school. Imagine asking a horse where it hurts and understanding the answer."]
 ]
 const ink='#302821',paper='#fff3d6'
 function page(i,n=0){
  const [title,author,year,color]=books[i],c=document.createElement('canvas')
  c.width=450;c.height=600
  const g=c.getContext('2d')
  const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
  function line(x,y,x2,y2,w=3,col=ink){
   g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()
  }
  function type(str,x,y,size,width=380,col=ink){
   g.fillStyle=col;g.font='900 '+size+'px Nunito, sans-serif';g.textAlign='center'
   g.fillText(str,x,y,width)
  }
  function print(x,y,s){
   g.save();g.translate(x,y);g.scale(s,s);globalThis.classicPrint(g,i);g.restore()
  }
  g.lineJoin=g.lineCap='round'
  if(n===0||n===3){
   fill(0,0,450,600,color)
   const spine=n===0?0:421
   fill(spine,0,29,600,'#36201427')
   line(spine+14,0,spine+14,600,3,'#fff8dc66')
   line(n===0?29:421,0,n===0?29:421,600)
   for(let j=0;j<4;j++)fill(spine,[46,62,531,547][j],29,6,ink)
   if(n===3){
    type('BALCONY',210,285,31);type('B O O K S',210,322,27)
    line(144,245,276,244);line(144,338,276,339)
    return c
   }
   g.save();g.translate(239,0);g.rotate((i%3-1)*.011)
   g.beginPath();g.moveTo(-183,43);g.quadraticCurveTo(-10,37,182,41)
   g.lineTo(180,461);g.quadraticCurveTo(5,472,-182,465);g.closePath()
   g.fillStyle=paper;g.fill();g.strokeStyle=ink;g.lineWidth=5;g.stroke()
   const rows=title.split('|')
   rows.forEach((row,k)=>{
    const str=row.toUpperCase(),size=Math.min(66,Math.floor(525/str.length))
    g.font='900 '+size+'px Nunito,sans-serif';g.fillStyle=ink;g.textAlign='center'
    const letters=[...str],widths=letters.map(ch=>g.measureText(ch).width),w=widths.reduce((a,b)=>a+b)
    g.save();g.translate(0,k?179:111);g.scale(Math.min(1,331/w),1)
    let x=-w/2
    letters.forEach((ch,j)=>{g.save();g.translate(x+widths[j]/2,Math.sin(j*3+i)*1.8);g.rotate(Math.sin(j*9+i)*.043);g.fillText(ch,0,0);g.restore();x+=widths[j]})
    g.restore()
   })
   print(-150,205,1);g.restore()
   type(author,239,542,33,360)
  }else{
   fill(0,0,450,600,paper)
   type(n===1?author:books[i][0].replace('|',' ').replace('- ','-'),225,58,24,357)
   line(46,79,403,78,4,color)
   g.font='700 30px Nunito,sans-serif';g.textAlign='left';g.fillStyle=ink
   let row='',y=141
   for(const word of books[i][3+n].split(' ')){
    if(g.measureText(row+word).width>356){g.fillText(row,47,y);row='';y+=41}
    row+=word+' '
   }
   g.fillText(row,47,y)
   if(n===1)type('First published in '+year,225,533,23)
   else print(159,430,.44)
  }
  return c
 }
 const name=i=>books[i][0].replace('|',' ').replace('- ','-')
 function read(i,onClose){
  const [_,author,year,,left,right]=books[i],title=name(i)
  inspectObject({name:title,bound:true,openLabel:'Open '+title,onClose,
   pages:[title+' by '+author,left+' First published in '+year,right,'Back cover'].map((label,n)=>({label,src:page(i,n).toDataURL()}))})
 }
 globalThis.balconyBooks={page,read,name,count:books.length}
})()

// Keep the shelf out of the way until the player asks to browse.
;(()=>{
 let shelf
 function browse(){
  if(shelf?.open||document.querySelector('dialog[open]'))return
  shoeStick.digital.clear();shoeStick.release()
  inp.F=inp.B=inp.L=inp.R=inp.J=false;jumpSources.clear()
  bubbleEl.style.display='none'
  if(!shelf){
   shelf=document.createElement('dialog');shelf.id='classicShelf'
   shelf.setAttribute('aria-label','Balcony Books')
   shelf.innerHTML=`<style>
   #classicShelf{padding:0;border:0;background:none;overflow:visible;margin:auto;width:min(93vw,1050px,185vh);max-width:none;max-height:none}
   #classicShelf::backdrop{background:#211912cb}
   #classicShelf section{display:grid;grid-template-columns:repeat(6,1fr);gap:min(3vh,24px) 2.4%;padding-bottom:min(3vh,24px)}
   #classicShelf button{appearance:none;border:0;padding:0;cursor:pointer;width:100%;background:none;display:block;touch-action:manipulation}
   #classicShelf canvas{display:block;width:100%;height:auto;outline:2px solid #29221b;border-radius:3% 6% 6% 3%;box-shadow:0 4px #fff3d6,0 6px #29221b,3px 9px #231d1988}
   #classicShelf button:focus-visible{outline:3px solid #ffcf49;outline-offset:5px}
   #classicShelf button:hover canvas{transform:translateY(-3px)}
   #classicShelf .dismiss{margin-left:auto;width:44px;height:44px}
   #classicShelf .dismiss svg{width:100%;height:100%}
   @media(max-aspect-ratio:1/1){#classicShelf{width:min(90vw,42vh)}#classicShelf section{grid-template-columns:repeat(3,1fr);gap:2vh 5%}}
   </style><section></section><button class="dismiss" aria-label="Close shelf">${document.getElementById('mapClose').innerHTML}</button>`
   const grid=shelf.querySelector('section')
   for(let i=0;i<balconyBooks.count;i++){
    const b=document.createElement('button')
    b.setAttribute('aria-label',balconyBooks.name(i));b.append(balconyBooks.page(i))
    b.onclick=()=>{shelf.close();balconyBooks.read(i,()=>{shelf.showModal();b.focus({preventScroll:true})})}
    grid.append(b)
   }
   shelf.querySelector('.dismiss').onclick=()=>shelf.close()
   for(const t of ['keydown','keyup','pointerdown','pointerup','click','wheel','touchstart'])shelf.addEventListener(t,e=>e.stopPropagation())
   document.body.append(shelf)
  }
  shelf.showModal()
 }
 const point=new THREE.Vector3()
 globalThis.classicBookCue=anchor=>{
  if(!P.grounded||INTERIOR.busy||window.labEditing||globalThis.INTRO?.hold||mapBox.classList.contains('big')||document.querySelector('dialog[open]'))return
  anchor.getWorldPosition(point)
  if(Math.abs(point.x-P.x)<2.94&&Math.abs(point.z-P.z)<2.1)return {obj:anchor,off:0,key:'books',onSelect:browse}
 }
})()
