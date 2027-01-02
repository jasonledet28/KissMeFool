// Fixed review IDs follow the motif, independent of its title or position.
const bikeSkins=(()=>{
 const pop=[

 {name:'Pip Pop',frame:'#ff8cbc',fork:'#984cb8',rear:'#984cb8',rim:'#fff1bf',seat:'#211c34',grip:'#211c34',pedal:'#62e1bc',trim:'#62e1bc',pattern:'dots',accent:'#211c34'},
 {name:'Rip Tide',frame:'#164c99',fork:'#20beae',rear:'#1c928f',rim:'#80ede2',seat:'#123447',grip:'#ff794c',pedal:'#ff794c',trim:'#56e5cf',pattern:'wave',accent:'#f5ffeb'},
 {name:'Comet',frame:'#362160',fork:'#ff57a6',rear:'#8055cb',rim:'#cbb7ff',seat:'#242033',grip:'#ff57a6',pedal:'#ffce38',trim:'#ff57a6',pattern:'stars',accent:'#ffe962'},
 {name:'Wild Daisy',frame:'#fff2c6',fork:'#23865d',rear:'#23865d',rim:'#ffb94b',seat:'#87412e',grip:'#87412e',pedal:'#ee473c',trim:'#f04b38',pattern:'petals',accent:'#bf2450'},


 {name:'Cab Fare',frame:'#ffca31',fork:'#ffca31',rear:'#f08a26',rim:'#fff0c8',seat:'#252332',grip:'#252332',pedal:'#e94338',trim:'#252332',pattern:'checker',accent:'#191629'},
 {name:'Night Volt',frame:'#432890',fork:'#ceff49',rear:'#8066e2',rim:'#ceff49',seat:'#201c3d',grip:'#ceff49',pedal:'#ceff49',trim:'#b399fa',pattern:'bolt',accent:'#ceff49'},
 {name:'Pool Pass',frame:'#8ce4d8',fork:'#f55b44',rear:'#167375',rim:'#fff0c8',seat:'#167375',grip:'#f55b44',pedal:'#167375',trim:'#f55b44',pattern:'stripe',accent:'#0a4f56'},
 {name:'Hot Pepper',frame:'#bd1c32',fork:'#ff742d',rear:'#e94338',rim:'#ffa33a',seat:'#421b29',grip:'#ffba32',pedal:'#ff742d',trim:'#ff882f',pattern:'flame',accent:'#ffe777'},

 ]
 const botanical=[
  ['Night Garden','vine','#231c36','#58b758','#ed649d','#ffbd52'],
  ['Sardine Run','fish','#104893','#56d3ca','#ffa543','#fff4ce'],
  ['Fast Cat','cat','#ffbc27','#e18021','#282134','#fff3ca'],
  ['Monarch','wing','#ffc1ac','#834aba','#fb542a','#28183c'],
  ['Blue China','china','#fff6dd','#193b9e','#214bc4','#ff728f'],
  ['Peacock','plume','#003c4b','#049990','#fc357a','#f6b635']
 ].map(([name,pattern,frame,rear,accent,trim])=>({name,pattern,frame,rear,accent,trim,seat:'#282336',fork:rear,pedal:accent,grip:accent,rim:trim}))
 function draw(c,s,part){
  const {frame,accent,trim,rear,pattern}=s
  const dark='#19182a',cream='#fff8db',tau=2*Math.PI
  function oval(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,r,0,tau);c.fill()}
  function line(d,f,width){c.strokeStyle=f;c.lineWidth=width;c.stroke(new Path2D(d))}
  function fill(d,f){c.fillStyle=f;c.fill(new Path2D(d))}
  function flower(x,y,r,f,center){
   for(let i=0;i<6;i++){const a=tau*i/6;oval(x+r*.6*Math.cos(a),y+r*.6*Math.sin(a),r*.52,r*.3,f,a)}
   oval(x,y,r*.29,r*.29,center)
  }
  c.lineCap='round'
  const main=part==='top'||part==='down'
  c.fillStyle=main?frame:rear;c.fillRect(0,0,360,120)
  for(const y of [30,90]){
   c.save();c.translate(0,y)
   if(!main){
    for(let i=0;i<10;i++){
     const x=18+36*i
     if(pattern==='cat')oval(x,0,9,17,dark,i%2?-.4:.5)
     else if(pattern==='fish')line('M'+x+' -17l12 17-12 17',i%2?frame:cream,7)
     else if(pattern==='wing')oval(x,0,10,10,i%2?frame:trim)
     else if(pattern==='plume'){oval(x,0,13,21,trim);oval(x,3,9,12,frame)}
     else if(i%2)flower(x,0,14,cream,trim)
     else oval(x,0,6,6,accent)
    }
   }else if(pattern==='vine'||pattern==='china'){
    line('M0 0Q30 -25 60 0T120 0T180 0T240 0T300 0T360 0',rear,5)
    for(let i=0;i<6;i++){
     const x=60*i+30
     oval(x+28,-10,14,6,rear,-.65);oval(x+26,11,12,5,rear,.55)
     flower(x,(i%2?1:-1)*5,i%2?14:20,i%2?accent:pattern==='vine'?trim:rear,i%2?trim:cream)
    }
   }else if(pattern==='fish'){
    for(let i=0;i<4;i++){
     c.save();c.translate(45+90*i,0);c.scale(i%2?-1:1,1)
     const f=i%2?rear:trim
     fill('M-19 0L-42 -17L-36 0L-42 17Z',accent)
     oval(4,0,31,15,f);oval(21,-3,5,5,dark);oval(22,-4,2,2,cream)
     for(const x of [-13,-4,5])line('M'+x+' -9q7 9 0 18',frame,3)
     oval(35,-15,3,3,cream);oval(42,-21,2,2,cream);c.restore()
    }
   }else if(pattern==='cat'){
    for(const x of [94,274]){
     c.save();c.translate(x,0)
     line('M-28 0Q-59 11 -61 -10T-44 -12',accent,6)
     fill('M-41 16L-31 -8Q-17 -21 16 -9L32 -17L40 -7L49 -2L43 5L26 4L52 18L22 13L6 4L-15 4L-33 20Z',accent)
     for(let i=0;i<7;i++)oval(-24+i*7,-4+(i%2)*4,2.4,2.4,frame)
     oval(36,-6,2,2,trim);flower(68,-4,14,cream,rear);c.restore()
    }
   }else if(pattern==='wing'){
    for(let i=0;i<5;i++){
     c.save();c.translate(36+72*i,0);c.rotate(i%2?.25:-.25)
     for(const sign of [-1,1]){
      oval(sign*14,-8,17,10,trim,-sign*.56)
      oval(sign*11,10,12,8,rear,sign*.7)
      oval(sign*15,-8,11,6,accent,-sign*.56);oval(sign*21,-12,3,3,cream)
      oval(sign*11,9,4,4,cream)
     }
     oval(0,0,3,15,trim);c.restore()
    }
   }else{
    for(let i=0;i<9;i++){
     c.save();c.translate(20+40*i,0);c.rotate(i%2?.32:-.32)
     fill('M0 29Q-35 -19 0 -26Q35 -19 0 29',rear)
     oval(0,-5,12,15,i%2?trim:accent);oval(0,-6,7,9,frame);oval(-2,-9,3,3,cream);c.restore()
    }
   }
   c.restore()
  }
 }
 const rows=[]
 for(const [list,theme,paint] of [[bikePatchSkins,'Paint masks',bikePatch],[botanical,'Illustrated',draw],[pop,'Pop',bikePop],
  [bikeCity,'City',paintCity],[bikeCreatures,'Field guide',paintCreatures],
  [bikeTextiles,'Textiles',paintTextiles],[bikeArcade,'Arcade',paintArcade]]){
  for(const s of list)rows.push({id:'bike-skin-'+s.pattern.toLowerCase(),name:s.name,theme,group:'Bike skins',skin:s,paint})
 }
 function atlas(row){
  const canvas=document.createElement('canvas')
  canvas.width=720;canvas.height=1200
  const c=canvas.getContext('2d')
  for(const [i,part] of ['top','down','seat','fork','rear'].entries()){
   c.save();c.scale(2,2);c.translate(0,i*120);c.beginPath();c.rect(0,0,360,120);c.clip()
   row.paint(c,row.skin,part);c.restore()
   // The cylinder winds downward on the near side and upward on the far side.
   // Keep the original edition intact and orient new prints upright on both.
   if([paintCity,paintCreatures,paintArcade,paintTextiles].includes(row.paint)){
    c.save();c.translate(0,i*240+240);c.scale(1,-1)
    c.drawImage(canvas,0,i*240,720,120,0,0,720,120);c.restore()
   }
  }
  return canvas
 }
 function model(T,row,canvas=atlas(row)){
  const map=new T.CanvasTexture(canvas)
  if(T.SRGBColorSpace)map.colorSpace=T.SRGBColorSpace
  return streetModel3(T,'bike',{ridePedals:true,bikeSkin:{...row.skin,map}})
 }
 return {rows,model,atlas}
})()

// Render the same articulated bike as the street. One WebGL context per
// batch, no animation loop. Cache only small thumbnails for the shelf.
function bikePictures(rows,large=false){
 const T=THREE,renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const width=large?1440:400
 renderer.setSize(width,width*2/3,false)
 const cam=new T.OrthographicCamera(-65,65,43.333,-43.333,1,500)
 const scene=new T.Scene()
 try{
  return rows.map(row=>{
   const atlas=bikeSkins.atlas(row),bike=bikeSkins.model(T,row,atlas)
   scene.add(bike)
   function view(x,z){
    cam.position.set(x,61,z);cam.lookAt(0,38,0)
    renderer.render(scene,cam)
    return renderer.domElement.toDataURL()
   }
   const front=view(23,200),reverse=large?view(-45,-200):null
   const strip=document.createElement('canvas')
   strip.width=720;strip.height=large?600:104
   const c=strip.getContext('2d')
   for(let i=0;i<(large?5:1);i++)c.drawImage(atlas,0,240*i+8,720,104,0,i*120,720,104)
   scene.remove(bike)
   bike.traverse(o=>{if(o.isMesh){o.material.map?.dispose();o.material.dispose();o.geometry.dispose()}})
   return {front,reverse,strip:strip.toDataURL()}
  })
 }finally{renderer.dispose();renderer.forceContextLoss()}
}
