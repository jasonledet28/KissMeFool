// Run the packaged Studio's cast selection and rig serializer on a disposable
// Parts snapshot. No editor bridge, storage writes or private library backup.
const fs=require('node:fs'),path=require('node:path')
const read=f=>fs.readFileSync(path.join(process.argv[2],f),'utf8')
const first=s=>s.split('<script>')[1].split('</script>')[0]
const lab=read('Animation-Lab.html'),parts=read('Character Parts.html'),editor=read('editor.js')
function slice(s,a,b){
 const i=s.indexOf(a),j=s.indexOf(b,i+a.length)
 if(i<0||j<0)throw Error('Cannot locate Studio cast code for '+a)
 return s.slice(i,j)
}
const snapshot=JSON.parse(fs.readFileSync(0,'utf8'))
const pack=Function('window','Path2D','snapshot',[
 first(lab),first(parts),read('Mac/ink-library.js'),
 slice(lab,'const rigClips=','let setupPose='),
 slice(lab,'const saucerClip=','const storeKey='),
 slice(lab,'function factory(','\n'),slice(lab,'const motionId=','\n'),
 slice(editor,'function viewsFor(','async function pose('),
 slice(editor,'const originals=new Map()','function objectItems('),
 slice(editor,'function animationTarget(','window.animationTarget='),
 slice(editor,'const castStandPixels=',"window.addEventListener('message'"),
 slice(editor,'function prepareCastHeights(','function add(name,who,part,location)'),
 slice(editor,'function placementRig(','function lineupActors('),
 `const {motions,project}=snapshot,library=snapshot.library||{cast:structuredClone(templates),custom:{}}
 if(snapshot.library){upgradeParts(library);fitCastPass(library)}
 separateAccessories(library)
 const data={castHeights:project.castHeights,actors:project.actors||[]}
 prepareCastHeights(data)`,
 slice(editor,'data.residentKeys=','data.district='),
 slice(editor,'if(!data.lineup||data.lineup.six){','for(const a of data.actors){'),
 // Resolve archived names and untouched placement heights through Studio.
 slice(editor.slice(editor.indexOf('if(!data.lineup||data.lineup.six){')),
       'for(const a of data.actors){','// Old world instances'),
 ` if(!a.part)continue
   const id=Object.hasOwn(library.cast,a.part)?a.part:castAliases[a.part]
   if(!id||(!Object.hasOwn(data.liveRigs,id)&&!castIndex[id]?.castId))
    throw Error('Device scene includes an actor without a corresponding cast model')
   a.part=id
   data.liveRigs[id]??=packLiveRig(id)
 }
 return data`
].join('\n'))
const cast=pack({},class{},snapshot)
// Each model keeps its private rig and pose edits. Repeated artwork (especially
// the shared hands and clothing) only needs one copy in the game script.
const images=new Map()
const rigs=JSON.stringify(cast.liveRigs,(key,value)=>{
 if(key!=='url'||typeof value!=='string')return value
 if(!value.startsWith('data:image/'))throw Error('Offline cast requires embedded artwork')
 if(!images.has(value))images.set(value,images.size)
 return images.get(value)
}).replace(/[\u0080-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))
delete cast.liveRigs
process.stdout.write(JSON.stringify({cast,rigs,images:[...images.keys()]}))
