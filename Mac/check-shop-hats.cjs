// Exercise the actual shop UI script, using the same isolated DOM as footwear tests.
const assert=require('node:assert/strict'),vm=require('node:vm')
const {scope,el,storage}=require('./check-shop-laces.cjs')(true)
const run=src=>vm.runInContext(src,scope)
const styles=run('styles')
assert.equal(styles.length,100)
assert.equal(new Set(styles.map(s=>s[0].toLowerCase())).size,100)
assert.deepEqual(Array.from(styles.slice(0,6),s=>s[0]),['Wire Club','Loose Ends','Extra Innings','Night Shift','Half Pipe','Last Stop'])
const art=new Set()
for(const [i,[name,cut,...colors]] of styles.entries()){
 assert(name&&cut&&colors.length===3)
 for(const c of colors)assert.match(c,/^#[0-9a-f]{6}$/i)
 for(let angle=0;angle<8;angle++){
  const svg=run('hat('+i+','+angle+')')
  assert.match(svg,/<path|<ellipse/)
  assert.doesNotMatch(svg,/undefined|NaN|Infinity|<script|@hat@/,name)
  if(angle===1)art.add(svg)
 }
}
assert.equal(art.size,100)
for(let model=0;model<4;model++){
 for(let state=0;state<(model?4:1);state++){
  run('model='+model+';talking='+!!(state&1)+';wide='+!!(state&2)+';resetHatPage()')
  const seen=[]
  for(let page=0;page<9;page++){
   assert.equal(el('hatAngle').hidden,!!model)
   assert.equal(el('hatPrev').disabled,page===0)
   assert.equal(el('hatNext').disabled,page===8)
   assert.equal(el('hatPage').value,String(page))
   const html=run("document.querySelector('section').rendered")
   assert.doesNotMatch(html,/undefined|NaN|Infinity|@hat@/)
   const ids=Array.from(html.matchAll(/ id="([^"]+)"/g),m=>m[1])
   assert.equal(ids.length,new Set(ids).size)
   seen.push(...Array.from(html.matchAll(/<small>(\d+)<\/small>/g),m=>+m[1]))
   if(page<8)el('hatNext').click()
  }
  assert.deepEqual(seen,Array.from({length:100},(_,i)=>i+1))
 }
}
el('hatPrev').click()
assert.equal(el('hatPage').value,'7')
el('hatNew').click()
assert.match(el('hatCount').textContent,/of 94 hats/)
el('hatSearch').value='#01';el('hatSearch').oninput()
assert.match(el('hatCount').textContent,/No hats/)
el('hatNew').click()
assert.deepEqual(Array.from(run('hatPageItems()')),[0])
el('hatSearch').value='';el('hatCut').value=styles[9][1];el('hatCut').onchange()
assert(run('hatPageItems()').includes(9))
el('hatCut').value='';el('hatSearch').value='100';el('hatSearch').oninput()
run('model=0; render()')
const initial=el('section').rendered
el('hatAngle').value='4';el('hatAngle').onchange()
assert.notEqual(el('section').rendered,initial)
el('laces').click()
assert(el('hatBrowse').hidden)
el('hats').click()
assert(!el('hatBrowse').hidden)
assert.deepEqual(Array.from(run('hatPageItems()')),[99])
assert.equal(storage.size,0)
console.log('100 distinct hats, 800 angles, 1,300 preview cards, filters, search and category changes passed')
