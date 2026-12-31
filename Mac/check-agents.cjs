// Exercise the actual packaged directory offline, including navigation from Parts.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const dir=process.argv[2],file=name=>fs.readFileSync(path.join(dir,name),'utf8')
const editor=file('editor.js')
const start=editor.indexOf('const teamPanel=(()=>{'),end=editor.indexOf('\n})()',start)+5
assert(start>=0&&end>start)
assert(editor.includes("if(page==='Agents')"))
assert(editor.includes('href="agents.css"')&&file('agents.css').includes('.agent-layout'))
const people=['Lace','Lady','Scout','Swatch','Poppy','Riggs','Flip','Thread','Brick','Quill','Joy','Pixel','Echo','Patch','Loupe','Folio']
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
}
for(const [query,name] of Object.entries({UI:'Pixel',QA:'Loupe',performance:'Patch',FPS:'Patch',memory:'Patch','polygon budgets':'Patch',iOS:'Patch',iPhone:'Patch',iPad:'Patch',minigames:'Joy',audio:'Echo',clothes:'Thread',expression:'Poppy','Laces/Mac/navigation.js':'Pixel',Lace:'Lace'})){
 search(query);assert.equal(count(),1);assert.equal(get('agent-person').dataset.name,name)
}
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
assert(shadow.innerHTML.indexOf('>Agents</button>')>shadow.innerHTML.indexOf('>Home</button>'))
assert(shadow.innerHTML.indexOf('>Agents</button>')<shadow.innerHTML.indexOf('<small>BUILD</small>'))
;(async()=>{
 await windowStub.navigateLab('Agents')
 assert.equal(messages.length,0)
 windowStub.flushPartsForUpdate=async()=>true
 await windowStub.navigateLab('Agents')
 assert.equal(messages[0].page,'Agents')
 console.log('Agents · 16 check-ins, partners, search, prompt, freshness filters and safe Parts navigation passed')
})().catch(e=>{console.error(e);process.exitCode=1})
