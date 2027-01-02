// node Mac/check-dialogue-margins.cjs [packaged Park.html]
// Exercise the real cloud path, stylesheet cascade and phone override offline.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(file,'utf8')
const game=read(process.argv[2]||path.join(__dirname,'Game/neighborhood.html'))
function section(a,b){
 const i=game.indexOf(a),j=game.indexOf(b,i)
 assert(i>=0&&j>i,a)
 return game.slice(i,j)
}
const stick=process.argv[2]?game:read(path.join(__dirname,'joystick.js'))
const overrides=stick.match(/@media\(max-width:600px\)\{\s+html\.stickMode #introBox[^\x60]+/)
assert(overrides,'Missing stick mode dialogue rules')
const styles=section('/* fix_font:', '</style>')+section('*{box-sizing:border-box}', '</style>')+
 (process.argv[2]?section('/* Short phone viewports','</style>'):read(path.join(__dirname,'phone-ui.css')))+
 section('#homeBtn{display:none!important}\n#introBox','`;\n  document.head.appendChild(css)')+overrides[0]
const pathCode=section('const bubbleD=',"// the bubble's own line boil")
const filter=Number(section('<filter id="bubBoil"','</filter>').match(/scale="([^"]+)"/)[1])
const fixture=`<!doctype html><html class="stickMode"><style>${styles}</style><body>
 <div id="introBox" style="display:block"><svg class="cloud"><path/></svg>
 <div class="in"><div class="tx"><b>Pigeon</b><div class="t"></div></div>
 <button aria-label="Next" style="display:flex">${section("const ICON_ARROW='","',ICON_CHECK").split("'")[1]}</button></div></div>
 <div id="bubble" class="open" style="display:block"><svg id="bubbleBody"><path/></svg>
 <div id="bubbleText"></div><button id="bubbleClose">X</button></div>`
function test(doc,draw,displacement){
 const w=doc.documentElement.clientWidth,h=doc.documentElement.clientHeight
 // Test the effective cascade. Having the keyframes in the file was not
 // sufficient when a more specific layout rule froze every button SVG.
 const button=doc.querySelector('#introBox button'),arrow=button.querySelector('svg')
 function checkNext(){
  const animation=arrow.getAnimations().find(a=>a.animationName==='arrowNudge')
  if(!animation||animation.effect.getTiming().duration!==1600)throw Error('Next arrow motion missing')
  const start=button.getBoundingClientRect()
  animation.pause()
  for(const [time,x] of [[0,-2],[800,4],[1600,-2]]){
   animation.currentTime=time
   const b=button.getBoundingClientRect(),a=arrow.getBoundingClientRect()
   if(b.x!==start.x||b.y!==start.y||Math.abs(a.x+a.width/2-b.x-b.width/2-x)>.1)
    throw Error('Next arrow or button moved out of position')
  }
 }
 // The flipped cloud dips into the card. Check the ink behind the name,
 // independently of how far the whole cloud sits from the screen edge.
 const name=doc.querySelector('#introBox b'),baseline=doc.createElement('span')
 baseline.style.display='inline-block'
 name.append(baseline)
 function checkSpeaker(box,curve,type){
  const style=doc.defaultView.getComputedStyle(name)
  const pen=doc.createElement('canvas').getContext('2d')
  pen.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily
  const top=baseline.getBoundingClientRect().top-pen.measureText('PIGEON').actualBoundingBoxAscent
  const inverse=curve.getScreenCTM().inverse()
  for(let x=name.getBoundingClientRect().left;x<baseline.getBoundingClientRect().left;x++){
   const p=new DOMPoint(x,top-9-displacement/2).matrixTransform(inverse)
   if(!curve.isPointInFill(p))throw Error([w,h,type,'speaker too close to cloud'].join(' '))
  }
  const t=doc.defaultView.getComputedStyle(box.querySelector('.t'))
  if(Math.abs(parseFloat(t.lineHeight)/parseFloat(t.fontSize)-1.30)>.01)throw Error('Unexpected line spacing')
 }
 let margin=Infinity
 for(const type of ['wireTalk','streetLesson','nestTalk','open']){
  const open=type==='open',box=doc.getElementById(open?'bubble':'introBox')
  doc.body.className=type==='wireTalk'?'opening':''
  box.className=type
  const text=box.querySelector(open?'#bubbleText':'.t')
  const svg=box.querySelector('svg'),curve=svg.querySelector('path')
  for(const edited of [false,true]){
   box.style.scale=edited&&open?'1.02':''
   text.style.fontSize=edited?(open?'27px':'22px'):''
   curve.style.strokeWidth=edited&&open?'4':''
   for(const n of [1,40]){
    // Edited cards also slide as the camera makes room.
    box.style.setProperty('--card-rise',n===1?'0px':'80px')
    if(type==='wireTalk'&&n===1){
     for(const line of ['Hey! I’m trying to nap over here!', 'What’s the matter with you? You stuck?', 'I could get you down…', 'But you’re gonna owe me one. Deal?']){
      text.textContent=line
      const tx=box.querySelector('.tx')
      if(tx.scrollHeight>tx.clientHeight)throw Error([w,h,line,tx.scrollHeight,tx.clientHeight].join(' '))
     }
    }else text.textContent='Hello from the block! '.repeat(n)
    if(!open&&doc.defaultView.matchMedia('(prefers-reduced-motion:no-preference)').matches)checkNext()
    svg.setAttribute('viewBox','0 0 '+box.offsetWidth+' '+box.offsetHeight)
    curve.setAttribute('d',draw(box.offsetWidth,box.offsetHeight,true,false))
    if(!open)checkSpeaker(box,curve,type)
    const animation=box.getAnimations()[0]
    for(const t of animation?[0,130,180,320]:[0]){
     if(animation){animation.pause();animation.currentTime=t}
     const r=curve.getBoundingClientRect()
     const stroke=Number.parseFloat(doc.defaultView.getComputedStyle(curve).strokeWidth)
     const extra=(stroke+displacement)/2*Math.max(1,box.getBoundingClientRect().width/box.offsetWidth)
     const gap=Math.min(r.left,r.top,w-r.right,h-r.bottom)-extra
     if(!(r.width>0&&gap>=40))throw Error([w,h,type,edited,n,t,gap].join(' '))
     margin=Math.min(margin,gap)
    }
   }
  }
 }
 button.setAttribute('aria-label','Done')
 if(arrow.getAnimations().length)throw Error('Unexpected motion on Done')
 return margin.toFixed(1)
}
const sizes=[[568,320],[667,375],[844,390],[874,402],[956,440],[1024,768],[1180,820],[1366,1024]]
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'dialogue-'))
try{
 const file=path.join(dir,'check.html')
 fs.writeFileSync(file,`<!doctype html><body><script>${pathCode}
 ;(async()=>{
 const sizes=${JSON.stringify(sizes)},values=[]
 try{
  for(const [w,h] of sizes){
   const frame=document.body.appendChild(document.createElement('iframe'))
   frame.width=w;frame.height=h;frame.style.border=0
   const doc=frame.contentDocument
   doc.open();doc.write(${JSON.stringify(fixture)});doc.close()
   await doc.fonts.load('22px Nunito')
   values.push((${test})(doc,bubbleD,${filter}))
   frame.remove()
  }
  document.body.textContent='PASS '+values.join(' ')
 }catch(e){document.body.textContent='FAIL '+e.message}
 })()
 </script>`)
 const browser=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
 const out=execFileSync(browser,['--headless','--no-first-run','--disable-background-networking',
  '--user-data-dir='+dir,'--dump-dom',require('node:url').pathToFileURL(file).href],
  {encoding:'utf8',stdio:['ignore','pipe','ignore'],timeout:60000})
 const result=out.match(/<body>([^<]+)/)?.[1]
 assert.match(result||'',/^PASS /)
 console.log('Minimum dialogue clearance (CSS px)',result.slice(5))
}finally{fs.rmSync(dir,{recursive:true,force:true})}
