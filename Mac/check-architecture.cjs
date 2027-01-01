// node Mac/check-architecture.cjs [installed Resources] [previous Resources]
// Check stock drawings and registration independently of the native walkthrough.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const src=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')
const items=['street-art','fixture-kit','fixture-editor','fixture-parts']
if(process.argv[2]){
 const editor=fs.readFileSync(path.join(process.argv[2],'editor.js'),'utf8')
 for(const name of items)assert(editor.includes(src(name)),'Stale '+name)
 assert(editor.includes(src('dumpster').split('function dumpsterDive()')[0]),'Stale dumpster preview')
}
const api=Function([...items.map(src),'return {streetKit,fixtureGroups,architectureChoice,fixtureParts,fixtureDefault,fixtureChoices}'].join('\n'))()
const {streetKit,fixtureGroups,architectureChoice,fixtureParts,fixtureDefault,fixtureChoices}=api
let old
if(process.argv[3]){
 const runtime=fs.readFileSync(path.join(process.argv[3],'runtime.js'),'utf8')
 const i=runtime.indexOf('const streetKit=(()=>{'),j=runtime.indexOf('\n})()',i)
 assert(i>=0&&j>i)
 old=Function(runtime.slice(i,j+5)+'\nreturn streetKit')()
}
for(const id of [...fixtureGroups.architecture,...fixtureGroups.shops]){
 const preset=streetKit.architecturePresets[id],q={...preset,entry:'right',rail:'brass',sash:'shutters',
  masonry:'plain',lintel:'flat',cornice:'stepped',roof:'tank',hardware:'buzzer',treads:'clay'}
 const base={wall:'mint',escape:'off',shelves:'pots',shopName:'MY SHOP',awning:'solid'}
 const kit=architectureChoice(id,base,q,false)
 assert.deepEqual(architectureChoice(id,kit,q,true),base,id+' lost independent edits')
 const original=streetKit.building(id),edited=streetKit.building(id,kit)
 assert.deepEqual(original.bays,edited.bays)
 assert.equal(original.pitch,edited.pitch)
 assert.equal(edited.tank,true)
 if(q.home)assert.equal(edited.doorway.doorX,163)
 for(const tone of [0,1,2,3]){
  for(const side of [false,true,'rear'])for(const depth of [false,true]){
   const opts=[id,tone,side,true,3,depth,'brick']
   const stock=streetKit.facade(...opts),custom=streetKit.facade(...opts,null,kit)
   if(old)assert(stock===old.facade(...opts),id+' stock drawing changed')
   assert(!/NaN|undefined/.test(custom),id+' invalid custom front')
   if(!side)assert.notEqual(custom,stock,id+' missing custom parts')
  }
 }
}
for(const [name,part] of Object.entries(fixtureParts)){
 if(!fixtureGroups.architecture.includes(part.base))continue
 const options=fixtureChoices(fixtureDefault(part.base),part.base)
 assert(options.some(field=>field.key===part.key),name+' has no matching control')
}
console.log('Architecture · four homes and ten shop templates, preset reset, window anchors and four palettes passed')
