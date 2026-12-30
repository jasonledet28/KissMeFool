// Drawing order in town-poses.cjs and town-ink.cjs, before SVG cropping.
// The projected chest exists at Front and the two front diagonals only.
// Keep anatomy, garment seams and the puppet's independent grip untouched.
const prints={
 // [first print mark, total marks including the shirt]
 curly:[2,10],r0:[2,10],r6:[2,9],r7:[3,7],r9:[3,9],r11:[2,14],
 r12:[2,7],r14:[2,6],r15:[3,9],r20:[3,9],r22:[3,7],r23:[2,4],
 r24:[3,8],r25:[2,3],r28:[2,3],r29:[2,3]
}
const range=(start,end)=>Array.from({length:end-start},(_,i)=>start+i)

module.exports=function townAccessories(id,dir,layerId,marks){
 if(layerId!=='body'||!Number.isInteger(dir)||dir<0||dir>7)return {}
 const n=marks.length
 // Dog's tied shirt wraps around the waist in all eight views.
 // Each of the three plaid panels starts with its own clipPath primitive.
 if(id==='r10'&&n===21)return {waist_shirt:range(3,21)}
 if(dir!==0&&dir!==1&&dir!==7)return {}
 const print=prints[id]
 if(print&&n===print[1])return {shirt_print:range(print[0],n)}
 switch(id){
  case 'r1':if(n===24)return {mud_splashes:range(3,24)};break
  case 'r2':case 'r4':if(n===3)return {shirt_stripes:[2]};break
  case 'r3':if(n===7)return {bandana:[2,3,4,5],shirt_stripes:[6]};break
  case 'r8':if(n===3)return {pocket:[2]};break
  case 'r13':if(n===5)return {control_panel:[2,3,4]};break
  // The last path is Skeleton's neck, painted after the rib print.
  case 'r16':if(n===5)return {shirt_print:[2,3]};break
  case 'r17':if(n===7)return {vest:[2,3],badge:[4],bandana:[5,6]};break
  // Alien's front shirt has a separate fill and outline.
  case 'r18':if(n===(dir===0?4:3))return {shirt_print:[n-1]};break
  // Both words of Bear's lettering and the red underline move together.
  case 'r19':if(n===5&&marks[2].startsWith('<text')&&marks[3].startsWith('<text'))
   return {shirt_print:[2,3,4]}
   break
  case 'r27':if(n===7)return {sprout:[3,4],pocket:[5,6]};break
 }
 return {}
}
