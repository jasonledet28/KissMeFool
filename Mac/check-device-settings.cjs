// Isolate Studio's saved profiles from real preferences and from device debug changes.
const assert=require('node:assert/strict'),fs=require('node:fs')
const window={},key='scribble.deviceSettings.v1'
let raw
const storage={
 getItem(k){assert.equal(k,key);return raw},
 setItem(k,v){assert.equal(k,key);raw=v}
}
Function('window','localStorage',fs.readFileSync(__dirname+'/device-settings.js','utf8'))(window,storage)
const profiles=window.lacesDeviceSettings
const defaults={phone:{distance:70,height:110,shoes:150,joystick:145,jump:150,runSpeed:150,runOpacity:15,pocket:120,pocketTop:115,pocketEdge:-60,watch:130,watchTop:65,watchEdge:-50,joystickX:0,joystickY:0,jumpX:0,jumpY:0,runX:0,runY:0},tablet:{distance:100,height:100,shoes:100,joystick:100,jump:100,runSpeed:150,runOpacity:15,pocket:100,pocketTop:100,pocketEdge:100,watch:100,watchTop:100,watchEdge:100,joystickX:0,joystickY:0,jumpX:0,jumpY:0,runX:0,runY:0}}
// Earlier profiles have no dialogue fields. Preserve every existing value.
raw=JSON.stringify({...defaults,phone:{...defaults.phone,distance:85},tablet:{...defaults.tablet,watch:115}})
Object.assign(defaults.phone,{dialogueTop:26,dialogueGap:4,dialogueLine:130})
Object.assign(defaults.tablet,{dialogueTop:25,dialogueGap:4,dialogueLine:130})
assert.deepEqual(profiles.read(),{phone:{...defaults.phone,distance:85},tablet:{...defaults.tablet,watch:115}})
raw=undefined
assert.deepEqual(profiles.read(),defaults)
for(const [key,min,max,step,unit] of [['dialogueTop',20,36,1,'px'],['dialogueGap',0,12,1,'px'],['dialogueLine',115,160,5,'%']]){
 const control=profiles.controls.find(c=>c.key===key)
 assert.deepEqual([control.min,control.max,control.step,control.unit],[min,max,step,unit])
 for(const n of [min-1,min-step,min,min+1,min+step,max,max+1,max+step,String(min),min+.5,null,true]){
  const expected=Number.isInteger(n)&&n>=min&&n<=max&&(n-min)%step===0?n:defaults.phone[key]
  assert.deepEqual(profiles.normalize({phone:{[key]:n}}),{phone:{...defaults.phone,[key]:expected},tablet:defaults.tablet})
 }
}
raw='invalid JSON'
assert.deepEqual(profiles.read(),defaults)
const edited=profiles.read()
Object.assign(edited.phone,{dialogueTop:27,dialogueGap:0,dialogueLine:115})
Object.assign(edited.tablet,{dialogueTop:36,dialogueGap:7,dialogueLine:160})
edited.phone.distance=155
edited.phone.joystick=135
edited.phone.pocketTop=0
edited.phone.watchEdge=-100
edited.phone.pocketEdge=-45
edited.tablet.watchEdge=200
assert.deepEqual(profiles.normalize({phone:{pocketEdge:-105,watchEdge:-1,pocketTop:-5}}),defaults)
edited.tablet.watch=75
edited.tablet.pocket=150
edited.tablet.jump=75
edited.tablet.runOpacity=100
edited.phone.runOpacity=5
for(const runOpacity of [0,13,105,'15',undefined]){
 assert.equal(profiles.normalize({phone:{runOpacity}}).phone.runOpacity,15)
}
edited.tablet.runSpeed=250
edited.phone.runSpeed=105
edited.tablet.height=80
edited.tablet.shoes=130
assert.equal(profiles.save(edited),true)
assert.deepEqual(profiles.read(),edited)
assert.equal(profiles.normalize({phone:{runSpeed:255}}).phone.runSpeed,150)
assert.equal(profiles.normalize({phone:{runSpeed:95}}).phone.runSpeed,150)
assert.equal(profiles.normalize({phone:{jump:130,runSpeed:100}}).phone.runSpeed,100)
const snapshot=profiles.normalize(edited)
snapshot.phone.distance=100
assert.deepEqual(profiles.read(),edited)
assert.deepEqual(profiles.normalize({phone:{height:145,shoes:149,distance:'85'},tablet:null}),defaults)
assert.deepEqual(profiles.normalize({phone:{height:140,shoes:70,distance:170}}).phone,{...defaults.phone,height:140,shoes:70,distance:170})
for(const field of ['joystickX','joystickY','jumpX','jumpY','runX','runY']){
 for(const n of [-100,-5,0,5,100,101,150,-105,4,'5']){
  const result=profiles.normalize({phone:{[field]:n}})
  assert.equal(result.phone[field],[-100,-5,0,5,100].includes(n)?n:0)
  assert.equal(result.tablet[field],0)
 }
}
storage.setItem=()=>{throw Error('full')}
assert.equal(profiles.save(defaults),false)
assert.deepEqual(profiles.read(),edited)
console.log('Device settings defaults, range checks, isolation, persistence and write failure passed.')
