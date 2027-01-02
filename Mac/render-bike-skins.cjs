// From the project root with Playwright and Chrome installed.
// Pass --keep-first to preserve the first edition's 20 original renders.
// Pass --scooters to render the scooter library instead.
const scooters=process.argv.includes('--scooters')
const fs=require('fs'),pw=require('playwright'),dir=scooters?'Mac/Scooter-Skins/':'Mac/Bike-Skins/'
;(async()=>{
 const browser=await pw.chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage()
  p.on('pageerror',e=>console.error(e.message))
  for(const f of ['Game/three.min','street-art','ink3d','bike-patch','bike-pop','bike-city','bike-creatures','bike-textiles','bike-arcade','bike-skins','scooter-prints','scooter-masks','scooter-crossover','scooter-wild','scooter-race','scooter-skins'])
   await p.addScriptTag({path:'Mac/'+f+'.js'})
  const rows=await p.evaluate(scooters=>(scooters?scooterRows:bikeSkins.rows).map(({name,id,theme})=>({name,id,theme})),scooters)
  for(const key of ['name','id'])if(new Set(rows.map(r=>r[key])).size!==rows.length)throw Error('Duplicate '+key)
  fs.mkdirSync(dir,{recursive:true})
  const keep=process.argv.includes('--keep-first')?20:0
  const url=file=>'data:image/png;base64,'+fs.readFileSync(dir+file).toString('base64')
  for(let i=0;i<rows.length;i+=10){
   const prior=i<keep?rows.slice(i,i+10).map(r=>({front:url(r.id+'-front.png'),strip:url(r.id+'-strip.png')})):null
   const batch=await p.evaluate(async ({i,prior,scooters})=>{
    const pics=prior||(scooters?scooterPictures(scooterRows.slice(i,i+10)):bikePictures(bikeSkins.rows.slice(i,i+10),true))
    function shrink(img,w,h){
     const canvas=document.createElement('canvas')
     canvas.width=w;canvas.height=h
     const c=canvas.getContext('2d')
     c.imageSmoothingQuality='high'
     c.drawImage(img,0,0,w,h)
     return canvas.toDataURL()
    }
    return Promise.all(pics.map(async pic=>{
     const a=new Image(),b=new Image()
     a.src=pic.front;b.src=pic.strip
     await Promise.all([a.decode(),b.decode()])
     return {...(prior?{}:pic),thumb:shrink(a,420,280),sample:shrink(b,360,b.height/2)}
    }))
   },{i,prior,scooters})
   for(const [j,pic] of batch.entries()){
    const row=rows[i+j]
    for(const k of ['front','reverse','strip','thumb','sample']){
     const file=row.id+'-'+k+'.png'
     if(pic[k])fs.writeFileSync(dir+file,Buffer.from(pic[k].split(',')[1],'base64'))
     if(!fs.existsSync(dir+file))throw Error(file)
     row[k]=file
    }
   }
   console.log(i+batch.length,'of',rows.length)
  }
  fs.writeFileSync(dir+'skins.json',JSON.stringify(rows))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
