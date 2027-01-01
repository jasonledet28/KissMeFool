// Use the exported game. Exercise both render paths without starting a save.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const dir = process.argv[2] || __dirname + '/Game'
const runtime = fs.readFileSync(dir + '/runtime.js', 'utf8')
const park = fs.readFileSync(dir + '/Park.html', 'utf8')
function section(source, start, end) {
  const i = source.indexOf(start)
  const j = source.indexOf(end, i + start.length)
  assert(i >= 0 && j > i, start)
  return source.slice(i, j)
}
const range = section(park, 'function residentInRange(', '\n}') + '\n}'
const crowd = section(runtime, 'const ambient=globalThis.lacesDeviceFamily', 'if(u.current)m.material.visible=true')
const visible = Function('globalThis', 'd', 'u', 'walker', 'regular', 'INTERIOR', `
  const scene={}, m={parent:scene}, release=()=>{}, residentRides=new Map()
  const THREE={MathUtils:{smoothstep:(d,lo,hi)=>d>=hi?1:0}}
  function streetPresence(m,amount){return amount>0}
  ${range}
  ${crowd}
  return true
`)
for (const lacesDeviceFamily of ['iPhone', 'iPad']) {
  const device = {lacesDeviceFamily}
  const seen = (d, u={}, walker=true, regular=true, on=false) =>
    !!visible(device,d,u,walker,regular,{on})
  assert(seen(39) && !seen(40))
  assert(seen(39,{reader:{}},false) && !seen(40,{reader:{}},false))
  for (const flag of ['inDialogue','wear3','royalCrew']) assert(seen(60,{[flag]:true}))
  assert(seen(60,{},false) && seen(60,{},true,false) && seen(60,{},true,true,true))
}
assert(visible({},95,{},true,true,{on:false}))
assert(!visible({},96,{},true,true,{on:false}))
const town = section(runtime, 'function makeTown3(', 'const syncTown3=')
const grid = Function('globalThis','n','max',
  section(town,'const mobile=','const parts=') + 'return samples(n)')
assert.equal(grid({},108,Math.max),108)
assert.equal(grid({lacesDeviceFamily:'iPhone'},108,Math.max),70)
assert.equal(grid({lacesDeviceFamily:'iPad'},9,Math.max),9)
console.log('Street checks passed for device, desktop, readers, scripted actors and interiors')
