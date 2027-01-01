// Run after prepare.py. Exercise every exported start against the saved map.
const assert = require('node:assert/strict')
const vm = require('node:vm')
const read = name => require('node:fs').readFileSync(__dirname + '/Game/' + name, 'utf8')
const starts = read('starts.js')
const scene = read('scene.js')
const route = read('route.js')
const play = read('play.js')
const sample = read('sample.js')
const park = read('Park.html')
const runtime = read('runtime.js')
const build = runtime.match(/version:'(\d+\.\d+\.\d+)'/)?.[1]
assert(build && read('Menu.html').includes('aria-pressed="false">v'+build+'</button>'))
assert(park.includes('html:not(.debugShortcut) #debugToggle{display:none!important}'))
assert(!runtime.includes('playtestOpening') && !play.includes('ftueRestart'))
assert(runtime.includes("button.id='playtestWatch'"))
const swift = require('node:fs').readFileSync(__dirname + '/Laces.swift', 'utf8')
const restartAction = swift.match(/game\.evaluateJavaScript\("(if \(window\.canRestartTutorial[^"]+)"/)?.[1]
assert(restartAction && swift.includes('title: "Restart tutorial"'))
for (const marker of ['lacesLocation','lacesDeviceDebug','window.lacesPlaytest=','window.makeOpeningCast='])
  assert(runtime.includes(marker),'Missing game module: '+marker)
// Returning from a run reconstructs Home in the same WebView. A new app
// session starts clean and a restart keeps the launch URL.
function launchShortcut(storage, tap, expected) {
  let click, target, enabled = false
  const label = {textContent:'v'+build,setAttribute(key,value){this[key]=value}}
  const root = {children:[],querySelector:()=>({}),addEventListener(_,fn){click=fn}}
  vm.runInNewContext(read('menu.js'), {
    document:{getElementById:()=>label, querySelector:()=>root},
    sessionStorage:{getItem:key=>storage.get(key), setItem:(key,value)=>storage.set(key,value)},
    location:{replace:url=>{target=url}}
  })
  if (tap) label.onclick()
  assert.equal(label['aria-pressed'],String(expected))
  click({target:{closest:()=>({dataset:{start:'wire'}})}})
  const ctx={window:{lacesScene:{}},URLSearchParams,location:new URL(target,'file:///Game/'),
    document:{documentElement:{classList:{add:name=>{enabled=name==='debugShortcut'}}}}}
  vm.runInNewContext(starts+'\n'+route,ctx)
  assert.equal(enabled,expected)
  assert.equal(ctx.window.lacesScene.mode,'wire')
}
const session=new Map()
launchShortcut(session,false,false)
launchShortcut(session,true,true)
launchShortcut(session,false,true)
launchShortcut(new Map(),false,false)
launchShortcut(session,true,false)
const viewports = [...park.matchAll(/<meta name="viewport" content="([^"]+)"/g)]
assert.equal(viewports.length,1)
const viewport = Object.fromEntries(viewports[0][1].split(',').map(pair=>pair.split('=')))
for (const key of ['initial-scale','minimum-scale','maximum-scale']) assert.equal(viewport[key],'1',key)
assert.equal(viewport['user-scalable'],'no')
assert.equal(viewport['viewport-fit'],'cover')
// The first leaf batch uses roomArt, which comes from the external runtime.
assert(park.includes("document.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(frame)"))
assert(park.indexOf('src="runtime.js"') < park.indexOf('src="play.js"'))
const catalog = park.slice(park.indexOf('const stockAudio={'), park.indexOf('const cues={',park.indexOf('const stockAudio={')))
const sounds = vm.runInNewContext(catalog + '\n;stockAudio')
const bank = JSON.parse(park.match(/const bank=(\{"fx_.*?\}),buffers=new Map/)[1])
for (const [id,{url}] of Object.entries(sounds)) {
  if (url.startsWith('data:')) continue
  const file = require('node:fs').readFileSync(__dirname + '/Game/' + url)
  assert(file.length, url)
  if (url.startsWith('Foley/')) assert.equal(file.toString('base64'),bank[id],id)
}
const {playTabs, playSteps} = vm.runInNewContext(starts + '\n;({playTabs, playSteps})')
async function check(id, mode, activity, family = 'iPhone') {
  let result, reloaded = 0
  const saved = new Map([['intro','done']])
  const c = vm.createContext({
    lacesDeviceFamily:family,
    INTRO:{stage:'hang',ftueOn:()=>false}, // An old save may already have the clock running.
    MH:{load:key=>saved.get(key), save:(key,value)=>saved.set(key,value)},
    URLSearchParams, location:{search:'?start=' + encodeURIComponent(id),reload(){ reloaded++ }},
    START:{x:1, z:2}, labRig:{defaults:{}}, runLab:data => { result = data },
    document:{body:{append(){ assert.fail('Unexpected device HUD overlay') }},
      createElement:()=>({style:{}}),
      head:{append(script){
      assert.equal(script.src, 'sample.js')
      vm.runInContext(sample, c)
      script.onload()
    }}}
  })
  c.window = c
  vm.runInContext(scene + starts + '\n' + route, c)
  const pin = JSON.stringify(c.lacesScene.start)
  await vm.runInContext(play, c)
  assert.equal(c.MH.load('intro',null),null)
  c.MH.save('intro',{stage:'gum'})
  assert.equal(c.MH.load('intro').stage,'gum')
  assert.equal(saved.get('intro'),'done')
  c.MH.save('other',42)
  assert.equal(saved.get('other'),42)
  assert.equal(result.mode, mode, id)
  assert.equal(result.activity, activity, id)
  assert.equal(c.labOpening, mode === 'wire', id)
  assert.equal(c.labWorld, result.world)
  if (family && mode === 'wire') {
    assert.equal(c.canRestartTutorial(),true)
    vm.runInContext(restartAction,c)
    assert.equal(reloaded,1)
    assert.equal(saved.get('intro'),'done')
    c.INTRO.stage='done'
    assert.equal(c.canRestartTutorial(),false)
    vm.runInContext(restartAction,c)
    assert.equal(reloaded,1,'Stale menu must not restart a finished tutorial')
    c.INTRO.ftueOn=()=>true
    assert.equal(c.canRestartTutorial(),true,'Tutorial continues until day starts')
  } else {
    assert.equal(c.canRestartTutorial,undefined,id)
    vm.runInContext(restartAction,c)
    assert.equal(reloaded,0,id)
  }
  if (id === 'example') {
    assert.equal(Object.keys(result.world).length, 0)
    assert.equal(result.actors[0].target, result.actors[1].id)
    assert(result.liveRigs[result.actors[1].part].views.front.length)
  } else assert.equal(JSON.stringify(result.start), pin)
}
async function main() {
  let count = 0
  for (const tab of playTabs) for (const [,rows] of tab.groups) for (const [key] of rows) {
    assert(!/^(six|rigs-)/.test(key))
    for (const [step] of playSteps[key] || [['']]) {
      const id = step ? key + '.' + step : key
      if (id === 'wire') await check(id, 'wire')
      else if (tab.title === 'Scenes') await check(id, id === 'example' ? 'scene' : id)
      else await check(id, 'scene', id)
      count++
    }
  }
  await check('rigs-0', 'wire')
  await check('wire', 'wire', undefined, 'iPad')
  await check('wire', 'wire', undefined, null)
  console.log(count, 'device starts and invalid route fallback passed')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
