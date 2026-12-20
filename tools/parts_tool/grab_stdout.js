const fs=require('fs');const s=fs.readFileSync(process.argv[1],'utf8');
function grab(name){let i=s.indexOf('const '+name+'=');i+=('const '+name+'=').length;let d=0,j=i,q=null;
 for(;j<s.length;j++){const c=s[j];if(q){if(c==='\\'){j++;continue}if(c===q)q=null;continue}if(c==='"'||c==="'")q=c;else if(c==='{'||c==='['){d++}else if(c==='}'||c===']'){d--;if(d===0){j++;break}}}
 const RIG_ATLAS_ALL='@ALL',RIG_ATLAS_MORE='@MORE',RIG_ATLAS_RABBIT='@RABBIT',BIRD_RIG_ATLAS='@BIRD';
 return eval('('+s.slice(i,j)+')')}
const out={};for(const n of ['RIGS','RIGS_MICE','RIGS_RIDERS','BIRD_RIGS'])out[n]=grab(n);
fs.writeFileSync(process.argv[2],JSON.stringify(out));
