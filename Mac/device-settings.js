// Studio owns these profiles. Playtest receives a snapshot and never writes back.
;window.lacesDeviceSettings=(()=>{
 const key='scribble.deviceSettings.v1'
 const defaults=Object.freeze({
  phone:Object.freeze({distance:70,height:110,shoes:150,joystick:150,jump:150}),
  tablet:Object.freeze({distance:100,height:100,shoes:100,joystick:100,jump:100})
 })
 const limits={distance:170,height:140,shoes:150,joystick:150,jump:150}
 function normalize(value){
  const profiles={}
  for(const [id,base] of Object.entries(defaults)){
   const row=profiles[id]={}
   for(const [field,max] of Object.entries(limits)){
    const n=value?.[id]?.[field]
    row[field]=Number.isInteger(n)&&n>=(field==='joystick'||field==='jump'?75:70)&&n<=max&&n%5===0?n:base[field]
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
