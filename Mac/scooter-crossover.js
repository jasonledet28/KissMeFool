// Each matching set retains the bike's name for search and has its own review ID.
// Recompose the original vector motifs for the wider deck and shorter side rail.
const scooterPairs=[
 ['BMX · Pop','patchpop patchmarker patchpool patchmetro patchsoda patchradio stars wave bolt checker'],
 ['BMX · City','city-lp city-metro city-keys city-hoops city-film city-sky city-rain city-bridge city-tape city-eye'],
 ['BMX · Nature','vine fish cat wing fauna-bee fauna-frog fauna-fox fauna-octo fauna-crab fauna-pizza'],
 ['BMX · Textiles','cloth-argyle cloth-picnic cloth-mill cloth-tulip cloth-ikat cloth-moon cloth-chain cloth-rays cloth-zip cloth-peak'],
 ['BMX · Arcade','arc-heart arc-ship arc-coin arc-beetle arc-planet arc-pad arc-cloud arc-jelly arc-tracks arc-prism']
].map(([theme,ids])=>[ids.split(' ').map((id,index)=>{
 const source=bikeSkins.rows.find(row=>row.id==='bike-skin-'+id)
 const {frame,grip,trim,accent}=source.skin
 return {name:source.name,pattern:'pair-'+id,source,frame,grip,trim,accent,index}
}),theme,paintCrossover])

function paintCrossover(c,s,part){
 const {source,index,frame,accent,trim}=s
 const {rear,seat,rim}=source.skin
 // Isolate each source painter, including its masks and local transforms.
 function face(tube){
  const canvas=document.createElement('canvas')
  canvas.width=720;canvas.height=240
  const ctx=canvas.getContext('2d')
  ctx.scale(2,2)
  source.paint(ctx,source.skin,tube)
  return canvas
 }
 function band(tube,x,y,w,h,from=0,length=360){
  c.drawImage(face(tube),from*2,0,length*2,120,x,y,w,h)
 }
 function box(x,y,w,h,color){
  c.fillStyle=color;c.fillRect(x,y,w,h)
 }
 const ground=frame===rear?seat:rear
 const ink=trim===ground?rim:trim
 c.save()
 if(part==='deck'){
  switch(index%5){
   case 0: // Piped border
    box(0,0,360,90,ground)
    box(0,6,360,78,ink)
    band('top',0,11,360,68)
    break
   case 1: // Contrast heel and toe
    box(0,0,360,90,accent)
    band('top',16,0,328,90,36,288)
    for(const x of [9,344])box(x,0,7,90,rim)
    break
   case 2: // Enlarged run and corner flashes
    band('top',0,0,360,90,45,270)
    for(let i=0;i<2;i++){
     c.fillStyle=ink;c.fill(new Path2D('M0 0H39L0 39Z'))
     c.fillStyle=ground;c.fill(new Path2D('M0 0H26L0 26Z'))
     c.translate(360,90);c.rotate(Math.PI)
    }
    break
   case 3: // Full bleed with contrasting foot rails
    band('top',0,6,360,78)
    box(0,0,360,6,accent);box(0,84,360,6,trim)
    break
   case 4:
    band('top',0,0,360,90)
    break
  }
 }else if(part==='edge'){
  band(index%2?'rear':'fork',0,0,360,30)
  for(const x of [0,334])box(x,0,26,30,ground)
  for(const x of [20,334])box(x,0,6,30,ink)
 }else{
  for(let i=0;i<2;i++){
   c.save()
   if(i){c.translate(0,108);c.scale(1,-1)}
   band('down',41,0,276,54)
   box(0,0,34,54,ground);box(34,0,7,54,ink)
   box(317,0,7,54,ink);box(324,0,36,54,accent)
   c.restore()
  }
 }
 c.restore()
}
