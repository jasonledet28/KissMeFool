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
assert.match(nav,/\['STYLE GUIDE',[\s\S]*?\['Color Palette',[\s\S]*?\['Bodega Style',[\s\S]*?\['Furniture Style',/)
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
