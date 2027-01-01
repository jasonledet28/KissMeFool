// Exercise the actual packaged directory offline, including navigation from Parts.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const dir=process.argv[2],file=name=>fs.readFileSync(path.join(dir,name),'utf8')
const editor=file('editor.js')
const start=editor.indexOf('const teamPanel=(()=>{'),end=editor.indexOf('\n})()',start)+5
assert(start>=0&&end>start)
assert(editor.includes("if(page==='Agents')"))
assert(editor.includes('href="agents.css"')&&file('agents.css').includes('.agent-layout'))
const people=['Lace','Pace','Lady','Scout','Swatch','Nib','Poppy','Riggs','Flip','Thread','Brick','Quill','Joy','Pixel','Echo','Patch','Loupe','Reel','Folio']
const manifest=JSON.parse(file('team.json'))
assert.deepEqual(Object.keys(manifest),people)
const elements={},get=id=>elements[id]??={dataset:{},setAttribute(){},querySelector(){},querySelectorAll(){return []},getBoundingClientRect(){return {top:100}}}
const area={},windowStub={addEventListener(){},removeEventListener(){}}
let requests=0,copy='',cleared=false
const panel=vm.runInNewContext(editor.slice(start,end)+';teamPanel',{
 area,get,labBuild:'local',page:'Agents',project:{name:'Laces'},window:windowStub,document:{},note(){},
 esc:x=>String(x).replaceAll('<','&lt;'),send:v=>{if(v.teamStatus)requests++},
 navigator:{clipboard:{writeText:t=>{copy=t}}},setInterval:()=>42,clearInterval:n=>{cleared=n===42}
})
panel.open()
assert.equal(requests,1)
const click=(id,dataset={})=>get('agent-page').onclick({target:{closest(){return {id,dataset}}}})
const search=value=>get('agent-find').oninput({target:{value}})
const count=()=>get('agent-list').innerHTML.match(/data-member=/g)?.length||0
assert.equal(count(),people.length)
for(const name of people){
 click('',{member:name})
 const card=get('agent-person').innerHTML
 assert(card.includes('<h2>'+name+'</h2>')&&card.includes('AGENTS.md')&&card.includes('Next check'))
 for(const [,partner] of card.matchAll(/data-partner="([^"]+)"/g))assert(people.includes(partner))
 assert(manifest[name].read['AGENTS.md']&&Object.keys(manifest[name].watch).length)
 click('agent-copy')
 assert(copy.includes('team.py check '+name))
 if(name==='Pace'||name==='Lace')assert(copy.includes('Jason has final say.'))
 if(name==='Nib'){
  assert(card.includes('Illustrator')&&card.includes('data-partner="Swatch"')&&card.includes('data-partner="Thread"'))
  assert(copy.includes('Nib as illustrator')&&copy.includes('Preserve approved designs'))
 }
 if(['Swatch','Thread'].includes(name))assert(card.includes('data-partner="Nib"'))
 if(name==='Reel'){
  assert(card.includes('Video director')&&card.includes('App Store previews'))
  assert(copy.includes('Reel as video_director')&&copy.includes('Laces/docs/VIDEO_DIRECTOR.md'))
  assert(copy.includes('device footage')&&copy.includes('Jason approves publication'))
  assert(manifest.Reel.read['Laces/docs/VIDEO_DIRECTOR.md'])
  for(const peer of ['Lace','Flip','Echo','Lady','Folio','Loupe'])assert(card.includes('data-partner="'+peer+'"'))
 }
 if(['Lace','Flip','Echo','Lady','Folio','Loupe'].includes(name))assert(card.includes('data-partner="Reel"'))
 if(name==='Folio'){
  assert(card.includes('Web &amp; Portfolio Design')||card.includes('Web & Portfolio Design'))
  assert(card.includes('data-partner="Pixel"')&&copy.includes('PORTFOLIO_WEBSITE.md'))
  assert(copy.includes('desktop and mobile')&&copy.includes('accessibility')&&!copy.includes('playtest'))
 }
 if(name==='Pace'){
  assert(card.includes('Lead Game Designer'))
  for(const peer of ['Pixel','Quill','Lace','Patch','Echo','Loupe'])assert(card.includes('data-partner="'+peer+'"'))
 }
 if(['Pixel','Quill','Lace'].includes(name))assert(card.includes('data-partner="Pace"'))
}
for(const [query,name] of Object.entries({video:'Reel',trailer:'Reel',promo:'Reel','App Store':'Reel','app store videos':'Reel','promo videos':'Reel','video editor':'Reel','video_director':'Reel',illustrator:'Nib',skateboard:'Nib','grip tape':'Nib',posters:'Nib','deck-prints.js':'Nib',web:'Folio',portfolio:'Folio',website:'Folio',responsive:'Folio','game designer':'Pace','Lead Game Designer':'Pace',mechanics:'Pace','Scribble Studio Lead':'Lace',UI:'Pixel',QA:'Loupe',performance:'Patch',FPS:'Patch',memory:'Patch','polygon budgets':'Patch',iOS:'Patch',iPhone:'Patch',iPad:'Patch',minigames:'Joy',audio:'Echo',clothes:'Thread',expression:'Poppy','Laces/Mac/design-editor.js':'Pixel',Lace:'Lace'})){
 search(query);assert.equal(count(),1,query);assert.equal(get('agent-person').dataset.name,name)
}
search('effects');assert.equal(count(),2)
for(const owner of ['Brick','Flip'])assert(get('agent-list').innerHTML.includes('data-member="'+owner+'"'))
search('Laces/Mac/navigation.js');assert.equal(count(),2);assert.match(get('agent-list').innerHTML,/data-member="Lace".*data-member="Pixel"/s)
search('Business strategy');assert.equal(count(),1);assert.equal(get('agent-person').dataset.name,'Lady')
click('',{partner:'Scout'});assert.equal(get('agent-person').dataset.name,'Scout')
search('no-role-will-match');assert.equal(count(),0);assert(get('agent-person').hidden)
click('agent-clear')
const status=Object.fromEntries(people.map(n=>[n,{changed:[],missing:[]}]))
status.Flip.changed=['AGENTS.md']
status.Echo.missing=['Laces/Mac/game-sound.js']
status.Echo.finding='<i>test</i>'
windowStub.teamStatus(status)
click('agent-changed');assert.equal(count(),2)
search('Lace');assert.equal(count(),0);search('QA');assert.equal(count(),0);search('')
click('',{member:'Echo'})
assert.match(get('agent-person').innerHTML,/&lt;i>/)
assert.match(get('agent-person').innerHTML,/Unavailable/)
windowStub.teamStatus({})
assert.equal(get('agent-source').textContent,'Build snapshot')
panel.leave();assert(cleared)

const nav=file('navigation.js'),messages=[],shadow={querySelectorAll:()=>[]}
vm.runInNewContext(nav,{location:{pathname:'/Character%20Parts.html'},document:{createElement:()=>({attachShadow:()=>shadow}),body:{prepend(){},style:{}}},
 window:Object.assign(windowStub,{webkit:{messageHandlers:{studio:{postMessage:m=>messages.push(m)}}},flushPartsForUpdate:async()=>false,publishCast(){}}),msg(){}})
assert(shadow.innerHTML.indexOf('>Team</button>')>shadow.innerHTML.indexOf('>Home</button>'))
assert(shadow.innerHTML.indexOf('>Team</button>')<shadow.innerHTML.indexOf('<small>CREATE</small>'))
;(async()=>{
 await windowStub.navigateLab('Agents')
 assert.equal(messages.length,0)
 windowStub.flushPartsForUpdate=async()=>true
 await windowStub.navigateLab('Agents')
 assert.equal(messages[0].page,'Agents')
 console.log('Agents · '+people.length+' check-ins, partners, search, prompt, freshness filters and safe Parts navigation passed')
})().catch(e=>{console.error(e);process.exitCode=1})
