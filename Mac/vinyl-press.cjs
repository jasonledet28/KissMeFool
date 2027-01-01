// Keep the first pressing on saved walls. A new key separates its reviews.
const fs=require('node:fs'),path=require('node:path'),out=process.argv[2]
const records=require('./vinyl-records.json')
const plates=['electric','dream','jazz','rock'].map((key,i)=>{
 const art=require('./vinyl-'+key+'.cjs')(records.filter((r,j)=>j%4===i))
 if(art.length!==25)throw Error('Expected 25 '+key+' sleeves')
 return art
})
const ids=new Set(),drawings=new Set()
const spoofs={
 'Crosswalk':'Abbey Road','Low Battery':'Certified Lover Boy','Lost Week':'Flower Boy',
 'Underground':'Kids See Ghosts','Empty Pockets':'Stankonia','Songbird':'B’Day',
 'North Shift / Window Seat':'Kamikaze'
}
const ordered=records.map((row,i)=>{
 const title=row.artist+' / '+row.name,src='lp-ii-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.svg'
 const body=plates[i%4][Math.floor(i/4)]
 if(!body||/NaN|undefined|Infinity/.test(body)||ids.has(src)||src.length>100||drawings.has(body))throw Error(title)
 ids.add(src);drawings.add(body)
 fs.writeFileSync(path.join(out,src),'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 300 300"><title>'+title.replaceAll('&','&amp;')+'</title>'+body+'</svg>')
 const original=spoofs[title]||spoofs[row.name]
 return {...row,src,...(original?{original}:{})}
})
// Append only. Existing wall placements, ratings and Removed use the earlier IDs.
const runs=['club','dream','electric'].map(key=>require('./vinyl-fresh-'+key+'.cjs'))
for(let i=0;i<Math.max(...runs.map(r=>r.length));i++)for(const run of runs){
 if(!run[i])continue
 const {artist,name,genre:theme,body,original}=run[i]
 const title=artist+' / '+name,src='lp-iii-'+title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.svg'
 if(!body||!theme||/NaN|undefined|Infinity/.test(body+title)||ids.has(src)||drawings.has(body))throw Error(title)
 ids.add(src);drawings.add(body)
 fs.writeFileSync(path.join(out,src),'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="0 0 300 300"><title>'+title.replaceAll('&','&amp;')+'</title>'+body+'</svg>')
 ordered.push({artist,name,theme,src,...(original?{original}:{})})
}
if(ordered.length!==156)throw Error('Expected 56 additional sleeves')
fs.writeFileSync(path.join(out,'vinyl.js'),'window.vinyl='+JSON.stringify(ordered))
