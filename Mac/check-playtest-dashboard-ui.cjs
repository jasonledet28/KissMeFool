// Offline, disposable Chrome profile. Test the actual dashboard inside the game CSS.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
const game=read('Game/neighborhood.html')
const css=game.slice(game.indexOf('<style>\n*{box-sizing'),game.indexOf('</style>',game.indexOf('/* Keep controls inside'))+8)
const dismiss=game.match(/<button id="mapClose".*?<\/button>/)[0]
const fixture='<!doctype html>'+css+'<style>'+read('phone-ui.css')+'</style><body>'+dismiss+'<script>'+read('playtest-dashboard.js')+'</script>'
function run(doc){
 const w=doc.defaultView,d=w.playtestDashboard
 function check(ok,message){if(!ok)throw Error(w.innerWidth+' '+message)}
 const get=s=>doc.querySelector('#playtestDashboard '+s)
 check(!doc.getElementById('playtestDashboard'),'eager UI')
 let closed=0,escaped=0
 w.addEventListener('playtest-closed',()=>closed++)
 w.addEventListener('keydown',()=>escaped++)
 d.record('start',{device:'iPhone simulator',onboarding:true,blocks:['First / 7th','Montgomery / 7th']})
 d.record('load',{ms:3410});d.record('onboarding',{step:'shoes'})
 d.record('mission',{name:'Save the Block',action:'abandon',point:'Catch the last rolling can'})
 d.record('block',{name:'First / 7th'})
 d.record('activity',{name:'Street chess'})
 d.record('frames',{count:123,ms:2123,drops:2,worstMs:114})
 d.record('diagnostics',{warnings:1,crashes:2,terminations:3})
 d.open();d.open()
 const dialog=doc.getElementById('playtestDashboard')
 check(d.isOpen()&&dialog.open,'open')
 const box=dialog.getBoundingClientRect()
 check(Math.min(box.x,box.y,w.innerWidth-box.right,w.innerHeight-box.bottom)>=40,'margin')
 check(get('header svg.gameCloseArt'),'shared close icon')
 get('nav button').dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))
 check(escaped===0,'key leaked')
 for(const [i,word] of ['Discover','rolling can','Montgomery','Street chess','WebKit'].entries()){
  get('nav').children[i].click()
  const main=get('main')
  check(main.textContent.includes(word),'missing '+word)
  for(const panel of [get('header'),get('nav'),main]){
   check(panel.scrollWidth<=panel.clientWidth+1,panel.tagName+' clipped '+word)
  }
  check(main.clientHeight>100,'unreadable viewport')
  main.scrollTop=main.scrollHeight
  check(get('footer button').getBoundingClientRect().bottom<=box.bottom,'scroll')
 }
 get('header div').lastElementChild.click()
 check(get('main').textContent.includes('All plays'),'historical diagnostic separation')
 get('footer button').click()
 get('footer button').click()
 check(get('main').textContent.includes('114 ms'),'cancel')
 get('footer button').click()
 get('footer').lastElementChild.click()
 check(get('main').textContent.includes('Cleared'),'clear')
 get('header').lastElementChild.click()
 d.close()
 check(!d.isOpen()&&!dialog.open&&closed===1,'closed event')
 d.open();dialog.dispatchEvent(new w.Event('cancel',{cancelable:true}))
 check(!d.isOpen()&&closed===2,'cancel event')
 d.record('end')
}
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'playtest-ui-'))
try{
 const file=path.join(dir,'test.html')
 fs.writeFileSync(file,`<!doctype html><body><script>
 try{
  for(const [w,h] of [[568,320],[667,375],[844,390],[874,402],[1024,768],[1180,820]]){
   const frame=document.body.appendChild(document.createElement('iframe'))
   frame.width=w;frame.height=h
   const doc=frame.contentDocument
   doc.open();doc.write(${JSON.stringify(fixture).replace(/<\//g,'<\\/')});doc.close()
   ;(${run})(doc)
   frame.remove()
  }
  document.body.textContent='PASS'
 }catch(e){document.body.textContent='FAIL '+e.message}
 </script>`)
 const browser=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
 const out=execFileSync(browser,['--headless','--no-first-run','--disable-background-networking',
  '--user-data-dir='+dir,'--dump-dom',require('node:url').pathToFileURL(file).href],
  {encoding:'utf8',stdio:['ignore','pipe','ignore'],timeout:60000})
 assert.equal(out.match(/<body>([^<]+)/)?.[1],'PASS')
 console.log('Dashboard controls, margins, scrolling and all five reports passed at six landscape sizes.')
}finally{fs.rmSync(dir,{recursive:true,force:true})}
