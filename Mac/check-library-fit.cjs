const assert=require('node:assert/strict'),read=f=>require('node:fs').readFileSync(f,'utf8')
const html=read('Character Parts.html'),win={}
Function('window',read('Mac/part-vectors.js'))(win)
const {templates,stock}=Function(html.split('<script>')[1].split('</script>')[0]+read('Mac/ink-library.js')+';return {templates,stock}')()
const items=[]
function image(k){
 const png=Buffer.from(stock[k].url.split(',')[1],'base64')
 return {naturalWidth:png.readUInt32BE(16),naturalHeight:png.readUInt32BE(20)}
}
const {sourceFit,newPart,swap,fieldRatio}=Function('window','image','asset','layers','uid',
 'let sel;'+html.slice(html.indexOf('function sourceFit('),html.indexOf('const byView='))+
 ';return {sourceFit,newPart,swap,fieldRatio}')(win,image,k=>stock[k],()=>items,()=> 'dummy')
const equal=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' vs '+b)
const sleeve=templates['Alien · Ink'].side.find(l=>l.id==='shoulder_left')
equal(sourceFit(sleeve.k).scaleX,.48)
assert.deepEqual(sourceFit('import'),{scaleX:1,scaleY:1})
let total=0,adjusted=0
for(const [k,art] of Object.entries(stock)){
 const fit=sourceFit(k)
 newPart(k)
 const add=items.pop(),changed={...add,scaleX:.6,scaleY:2}
 swap(changed,k)
 for(const layer of [add,changed]){
  for(const key of ['scaleX','scaleY'])equal(fieldRatio(layer,key,100)*layer[key],100)
  equal(layer.w*layer.scaleX/(layer.h*layer.scaleY),image(k).naturalWidth/image(k).naturalHeight*fit.scaleY/fit.scaleX)
 }
 total++
 if(fit.scaleX!==1||fit.scaleY!==1)adjusted++
}
console.log('Full proportions checked for '+total+' library drawings, including '+adjusted+' projected fits.')
