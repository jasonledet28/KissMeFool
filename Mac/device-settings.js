// Studio owns these profiles. Playtest receives a snapshot and never writes back.
;window.lacesDeviceSettings=(()=>{
 const key='scribble.deviceSettings.v1'
 const defaults=Object.freeze({
  phone:Object.freeze({distance:70,height:110,shoes:150,joystick:130,jump:140,runSpeed:150,pocket:120,pocketTop:90,pocketEdge:0,watch:130,watchTop:65,watchEdge:0}),
  tablet:Object.freeze({distance:100,height:100,shoes:100,joystick:100,jump:100,runSpeed:150,pocket:100,pocketTop:100,pocketEdge:100,watch:100,watchTop:100,watchEdge:100})
 })
 const limits={distance:170,height:140,shoes:150,joystick:150,jump:150,runSpeed:250,pocket:150,pocketTop:200,pocketEdge:200,watch:150,watchTop:200,watchEdge:200}
 function normalize(value){
  const profiles={}
  for(const [id,base] of Object.entries(defaults)){
   const row=profiles[id]={}
   for(const [field,max] of Object.entries(limits)){
    const n=value?.[id]?.[field]
    const min=field==='runSpeed'?100:field.endsWith('Edge')?-100:field.endsWith('Top')?0:['joystick','jump','pocket','watch'].includes(field)?75:70
    row[field]=Number.isInteger(n)&&n>=min&&n<=max&&n%5===0?n:base[field]
   }
  }
  return profiles
 }
 function read(){
  try{return normalize(JSON.parse(localStorage.getItem(key)))}catch{return normalize()}
 }
 function save(value){
  try{localStorage.setItem(key,JSON.stringify(normalize(value)));return true}catch{return false}
 }
 return {defaults,normalize,read,save}
})()
