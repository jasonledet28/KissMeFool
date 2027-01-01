// Compare the offline guide and packaged Studio page with the actual street renderer.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=(f,dir=__dirname)=>fs.readFileSync(path.join(dir,f),'utf8')
const dir=process.argv[2]||__dirname
const page=read('Color-Palette.html',dir)
const colors=Function(read('street-art.js')+'\nreturn streetKit.colors')()
const script=page.split('<script>')[1].split('</script>')[0]
new Function(script)
const {palettes,uses}=Function(script.split('const $=')[0]+'\nreturn {palettes,uses}')()
assert.equal(palettes.length,4)
for(const [i,p] of palettes.entries()){
 assert.deepEqual(p,colors(i))
 assert.deepEqual(Object.keys(uses).sort(),Object.keys(p).filter(k=>k!=='name').sort())
}
assert(!/localStorage|sessionStorage|postMessage/.test(script))
const nav=read('navigation.js',dir),editor=read('editor.js',dir)
assert.equal(nav.match(/\['UI Guide',/g)?.length,1)
assert(!nav.includes("['UI Editor',"))
assert(editor.includes("page==='UI Guide'||page==='Texture Editor'"))
assert.match(nav,/\['STYLE GUIDE',\[\s*\['UI Guide',[\s\S]*?\['Color Palette',[\s\S]*?\['Bodega Style',[\s\S]*?\['Furniture Style',/)
assert(editor.includes("page==='Bodega Style'||page==='Furniture Style'"))
assert(editor.includes("openStyleGuide(page==='Furniture Style')"))
assert(read('building-review.js').includes("libraryBuilding(T,'bodega',{...street,lot:null}"))
assert(read('editor.js',dir).includes('Color-Palette.html?tone=${encodeURIComponent(street.tone)}'))
console.log('Style Guide · all 76 street colors, swatch labels and district palette link match.')
assert(page.includes('src="display-furniture.js"')&&script.includes('ScribbleFurniture.swatches(p)'))
assert.equal(read('display-furniture.js',dir),read('display-furniture.js'))
const furniture=Function(read('display-furniture.js',dir)+';return ScribbleFurniture')()
for(const p of palettes){
 const rows=furniture.swatches(p)
 assert.equal(new Set(rows.map(v=>v.name)).size,36)
 for(const {name,key,hex} of rows){
  assert.match(hex,/^#[a-f0-9]{6}$/i)
  const edited={...p,[key]:'#000000'}
  assert.notEqual(furniture.swatches(edited).find(v=>v.name===name).hex,hex,name)
 }
}
console.log('Furniture guide · 36 linked finishes across all four district palettes passed.')

for(const id of ['stoop-table','milk-crate','tube-tv']){
 assert(furniture.items.some(item=>item.id===id),id)
 assert(editor.includes("'"+id+"'"),id)
}
console.log('Style Guide · sidebar routes, B88 reference and three furniture examples passed.')

// The guide keeps the appearance IDs used by Playtest and existing feedback.
const design=read('design.js').replace('/*BUTTONS*/',read('game-buttons.js')).replace('/*DRAWING*/',read('surfaces.js')),guide=read('design-editor.js')
const entries=guide.slice(guide.indexOf('const uiPatterns='),guide.indexOf('const dialogueApproval='))
const {uiGuide,labDesign}=Function(design+';\n'+entries+'\nreturn {uiGuide,labDesign}')()
assert.deepEqual([...uiGuide.keys()].sort(),labDesign.uiIds.slice().sort())
for(const [id,item] of uiGuide){
 assert(item.name&&item.group&&item.where&&item.behavior,id)
 assert(Object.keys(labDesign.items[id].fields).length,id)
}
if(process.argv[2]){
 assert(editor.includes(entries))
 const game=read('Park.html',dir)
 const motion=game.split('/* Shared Next motion */')[1].split('`')[0]
 assert(motion.includes('animation:arrowNudge 1.6s'))
 assert(editor.includes(JSON.stringify(motion)))
 assert(!/introBox[^{}]*button svg\s*\{\s*animation:\s*none/.test(game+editor))
}
console.log('UI Guide · '+uiGuide.size+' documented appearance records matched.')

// A saved edit must style new instances, isolate neighboring actions and
// disappear on Reset. The same check runs against both packaged game pages.
const styles=[],sandbox={document:{head:{append:node=>styles.push(node)},createElement:()=>({})}}
const runtime=Function('globalThis','document',design+';\nreturn labDesign')(sandbox,sandbox.document)
const values=(id,key,color='#871fde')=>({[id]:{values:{[key]:color}}})
function apply(bank){
 runtime.applyUI(bank)
 assert.equal(styles.length,1)
 return styles[0].textContent.trim()
}
assert.equal(apply({}),'')
for(const id of runtime.uiIds){
 const item=runtime.items[id]
 if(!item.shape)continue
 for(const key of Object.keys(item.fields)){
  const rule=apply(values(id,key))
  if(item.shape==='canvas'){
   assert.equal(sandbox.scribbleButtonPaint(id,key,'original'),'#871fde')
   assert.equal(rule,'')
  }else{
   assert(rule.includes('#871fde!important'),id+'.'+key)
   assert(!/null|undefined/.test(rule),id)
  }
  assert.equal(apply(values(id,key,'#fff;display:none')),'')
  assert.equal(sandbox.scribbleButtonPaint(id,key,'original'),'original')
 }
}
assert.match(apply(values('dismiss','wiggle',false)),/button:has\(> svg\.gameCloseArt\[data-dismiss\]\)\{filter:none/)
assert.equal(apply(values('dismiss','wiggle',0)),'')
assert.match(apply(values('introBox','cycle',1800)),/speechNext\{animation-duration:1800ms/)
assert.equal(apply(values('introBox','cycle',-1)),'')
assert.match(apply(values('dismiss','face')),/\[data-dismiss\]/)
assert(!apply(values('dismiss','line')).includes('decor'))
assert.match(apply(values('decorTurn','base')),/footer:not\(\.overCharcoal\).*turnLeft.*turnRight/)
assert.match(apply(values('decorTurn','contrast')),/footer\.overCharcoal/)
assert.match(apply(values('buy','base')),/p2Shop.*:disabled.*soleBuy:enabled/)
assert.match(apply(values('introBox','button')),/\[aria-label="Next"\]:not\(\.word\)/)
assert.match(apply(values('bubble','buttonInk')),/bubbleClose.*aria-label="Done"/)
assert.equal(apply({introBox:{notes:'Feedback only'}}),'')
assert.equal(uiGuide.get('foundObjects').group,'Watch and Pocket')
assert.match(apply(values('pageArrows','base')),/#objectInspector.*Previous /)
assert.match(apply(values('foundObjects','edge')),/#objectInspector \.inspectCover:focus-visible/)
const sample=guide.slice(guide.indexOf('function designSample('))
const target={},host={attachShadow:()=>({querySelector:()=>target})}
let previews=0
const preview=Function('labDesign','document','globalThis',sample+'\nreturn designSample')(labDesign,{createElement:()=>host},{inspectCatieBook:()=>previews++})
preview({replaceChildren(){}},'foundObjects',labDesign.defaults.foundObjects)
assert.equal(previews,0)
target.onclick()
assert.equal(previews,1)
if(process.argv[2]){
 for(const page of ['Park.html','Brooklyn-3D.html'])assert(read(page,dir).includes(design),page)
 assert(editor.includes(design))
 assert(read('runtime.js',dir).includes('window.applyGuideAppearance=labDesign.applyUI'))
}
console.log('UI Guide · button fields, action scope, canvas fallback, validation and reset passed.')
