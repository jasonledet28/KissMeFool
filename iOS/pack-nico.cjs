// The offline export has no Studio bridge. The 3D court model fits its
// joints and jersey to the same front view that Studio sends at play time.
const fs=require('node:fs'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(process.argv[2],f),'utf8')
const first=s=>s.split('<script>')[1].split('</script>')[0]
const setup=[first(read('Animation-Lab.html')),first(read('Character Parts.html')),read('Mac/ink-library.js')].join('\n')
const bundle=Function('window','Path2D','sample',setup+`
 const key=sample?'Artist Mouse · Ink':'Nico · Ink'
 const project={custom:{},cast:{[key]:sample?structuredClone(templates[key]):{front:structuredClone(templates[key].front)}}}
 separateAccessories(project)
 const views=project.cast[key],art={}
 if(sample){
  for(const k of new Set(artworkKeys(Object.values(views).flat())))art[k]=stock[k]
  return {views,original:templates[key],stock:art,custom:{},settings:{}}
 }
 for(const l of views.front)art[l.k]={url:stock[l.k].url}
 return {views,stock:art,custom:{},settings:{}}
`)({},class{},process.argv[3]==='sample')
console.log(JSON.stringify(bundle))
