// Static vector plates for Studio and the treehouse. Keep review keys independent
// of shelf order and of the retired collection.
const fs=require('node:fs'),path=require('node:path'),out=process.argv[2]
const keys=new Set(),plates=[]
const xml=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
for(const series of ['pop','places','sound','pixels']){
 const rows=[]
 require('./poster-'+series+'.cjs')((name,theme,body)=>{
  const src='press-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')+'.svg'
  if(keys.has(src)||src.length>100||!body||/NaN|undefined|Infinity/.test(body))throw Error('Invalid plate: '+src)
  keys.add(src)
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 300 400"><title>'+xml(name)+'</title>'+body+'</svg>'
  fs.writeFileSync(path.join(out,src),svg)
  rows.push({name,theme,src})
 })
 if(rows.length!==25)throw Error(series+' has '+rows.length+' prints')
 plates.push(rows)
}
const ordered=plates[0].flatMap((_,i)=>plates.map(group=>group[i]))
fs.writeFileSync(path.join(out,'posters.js'),'window.posters='+JSON.stringify(ordered))
