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
assert(read('navigation.js',dir).includes("name==='Color Palette'?'<small>STYLE GUIDE</small>'"))
assert(read('editor.js',dir).includes('Color-Palette.html?tone=${encodeURIComponent(street.tone)}'))
console.log('Style Guide · all 76 street colors, swatch labels and district palette link match.')
