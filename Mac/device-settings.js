// Studio owns these profiles. Playtest receives a snapshot and never writes back.
;window.lacesDeviceSettings=(()=>{
 const key='scribble.deviceSettings.v1'
 const offsets={joystickX:0,joystickY:0,jumpX:0,jumpY:0,runX:0,runY:0}
 const defaults=Object.freeze({
  phone:Object.freeze({distance:70,height:110,shoes:150,joystick:145,jump:150,runSpeed:150,runOpacity:15,pocket:120,pocketTop:115,pocketEdge:-60,watch:130,watchTop:65,watchEdge:-50,dialogueTop:26,dialogueGap:4,dialogueLine:130,...offsets}),
  tablet:Object.freeze({distance:100,height:100,shoes:100,joystick:100,jump:100,runSpeed:150,runOpacity:15,pocket:100,pocketTop:100,pocketEdge:100,watch:100,watchTop:100,watchEdge:100,dialogueTop:25,dialogueGap:4,dialogueLine:130,...offsets})
 })
 // Use the same bounds and increments for sliders and saved values.
 const controls=[
  ['distance','Camera distance',70,170],
  ['height','Camera height',70,140],
  ['shoes','High-top scale',70,150],
  ['joystick','Joystick scale',75,150],
  ['joystickX','Joystick horizontal',-100,100],
  ['joystickY','Joystick vertical',-100,100],
  ['jump','Jump scale',75,150],
  ['jumpX','Jump horizontal',-100,100],
  ['jumpY','Jump vertical',-100,100],
  ['runSpeed','Run speed (% of walk)',100,250],
  ['runOpacity','Inactive Run opacity',5,100],
  ['runX','Run horizontal',-100,100],
  ['runY','Run vertical',-100,100],
  ['pocket','Pocket size',75,150],
  ['pocketTop','Pocket top',0,200],
  ['pocketEdge','Pocket left',-100,200],
  ['watch','Watch size',75,150],
  ['watchTop','Watch top',0,200],
  ['watchEdge','Watch right',-100,200],
  ['dialogueTop','Speaker top inset',20,36,1,'px'],
  ['dialogueGap','Name to text',0,12,1,'px'],
  ['dialogueLine','Dialogue line spacing',115,160]
 ].map(([key,label,min,max,step=5,unit='%'])=>({key,label,min,max,step,unit}))
 function normalize(value){
  const profiles={}
  for(const [id,base] of Object.entries(defaults)){
   const row=profiles[id]={}
   for(const {key,min,max,step} of controls){
    const n=value?.[id]?.[key]
    row[key]=Number.isInteger(n)&&n>=min&&n<=max&&(n-min)%step===0?n:base[key]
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
 return {defaults,controls,normalize,read,save}
})()
