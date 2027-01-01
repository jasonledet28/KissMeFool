// The cream armchair opens Decorate. The coral chair filters the drawer.
const decorateChairArt=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="#261f1b" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round">
  <path fill="#b96c47" d="M16.5 61 15 73.5l7.6.5 4.2-12.5m26.7.5 4.4 12 7.4-.9-2.1-12Z"/>
  <path fill="#fff9e9" d="M12 39C11.4 11.5 13.3 6.2 37.4 5.7 63 5 67.7 8 67.4 38L62 56H17Z"/>
  <path stroke-width="1.68" stroke-dasharray="3.6 4.5" d="M18 27C18 15.5 19 12.2 38 11.8 57.7 11 61 13.9 61.2 27"/>
  <path stroke="#967d5e" stroke-width="1.6" d="M24 29l3.5-3.5M26 32.5l6-6M49 31l4.5-4.5"/>
  <path stroke="none" fill="#efdfbf" d="M15 31Q23.4 28 26.6 38.7C34 36.7 45 37.2 53.6 38.3Q57 28.2 65 30.3L60.6 47H18Z"/>
  <path fill="#fff9e9" d="M9 49.1C-3.2 38 11.8 24.2 20 34.3 22.7 37.5 22.8 46 23.3 52.6L56.8 52C57.1 44.5 57 36 61.4 33.1 71.7 26.4 82.5 40.1 71.4 49.5L70.6 59.1Q70 65.8 63.6 66C48 67 32 67.2 16.6 66Q9.6 65.8 9.5 58.6Z"/>
  <path stroke="none" fill="#efdfbf" d="M11.4 49.4Q16 51.2 18.6 47.2Q18.2 54 11.4 53ZM69 49.4Q64 51.2 61.8 47.2Q62.2 53.8 69 53ZM20.5 51Q19.3 59.4 28 59.5L52 59Q60 58.9 59.6 51Z"/>
  <path fill="#fff9e9" stroke-width="3.3" d="M23.3 54.4C21.7 46.5 22.3 43 29 42.7Q40 42 50.8 42.5C57.4 42.6 58.3 46.8 56.7 54.2Q41.1 56 23.3 54.4Z"/>
  <path stroke-width="2" d="M9 49q2 1.7 5.3 1.4M71.3 49.3q-2.2 1.6-5.4 1.4"/>
</svg>`

// The category icons are independent of the furniture models and the room filters.
// One silhouette per tab, drawn for the small size of the treehouse tray.
const decorCategoryIcons=(()=>{
 const ink='#352735',cream='#fff3cf',salmon='#ff9575',red='#ef5948',
       gold='#ffd35b',honey='#efa24d',mint='#82dfbd',jade='#23977c',sky='#b6e9f8',
       lilac='#b6a1ef',wood='#b96c47'
 // Optical padding keeps the widest corners inside the round tab as it pops.
 const icon=(art,pad=2.5)=>'<svg viewBox="'+[-pad,-pad,64+2*pad,64+2*pad].join(' ')+'" aria-hidden="true" stroke="'+ink+'" stroke-width="3.7" stroke-linejoin="round" stroke-linecap="round" fill="none">'+art+'</svg>'
 const p=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>'
 const line=d=>p('none',d)
 const spot=(fill,d)=>'<path stroke="none" fill="'+fill+'" d="'+d+'"/>'
 const dot=(x,y,r,fill=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="none" fill="'+fill+'"/>'
 return {
  All:icon(
   p(red,'M12 8Q18 7 24 8Q28 8 28 13L28 23Q28 28 23 28H12Q7 28 8 23L8 13Q8 9 12 8Z')+
   p(gold,'M41 8L51 8Q56 8 56 13L56 24Q56 28 51 28L40 28Q36 28 36 23L36 12Q36 8 41 8Z')+
   p(mint,'M12 36L23 36Q28 36 28 41V51Q28 56 23 56L13 56Q8 56 8 51L8 41Q8 36 12 36Z')+
   p(lilac,'M40 36L51 36Q56 36 56 41V51Q56 56 51 56L40 56Q36 56 36 51L36 40Q36 36 40 36Z')),
  'Living room':icon(
   p(wood,'M14 49L13 57H19L22 49M42 49L45 57H51L50 49')+
   p(salmon,'M11 34C10 13 12 8 31 8S54 11 53 34L48 47H14Z')+
   p(red,'M9 39C-2 29 16 19 19 33L20 41H44L45 33C47 20 66 28 55 39L54 47Q54 52 49 52Q34 54 14 52Q9 52 9 47Z')+
   p(salmon,'M20 42Q17 33 25 33L40 33Q47 33 44 42Q32 44 20 42Z')),
  Bedroom:icon(
   p(wood,'M6 50V16C6 10 13 10 13 16V37L52 37V30Q56 26 58 30V50H52V44H12V50Z')+
   p(cream,'M13 37C11 23 21 19 30 26L32 37Z')+
   p(lilac,'M27 38Q29 31 27 25C37 20 51 21 53 30L53 42Q39 44 27 42Z')+
   spot(cream,'M40 25L42 30L47 32L42 34L40 39L38 34L33 32L38 30Z')),
  Shelves:icon(
   p(honey,'M9 57L9 11L55 10V57Q33 56 9 57Z')+
   p(cream,'M15 13H49V51H15Z')+
   p(wood,'M9 8Q32 7 55 8L57 13H7Z')+
   p(red,'M16 34V20H26V34Z')+
   p(mint,'M32 20L41 17L46 31L37 34Z')+
   line('M16 34H48')+
   p(lilac,'M21 42H45V51H21Z'),4.5),
  'Music & film':icon(
   line('M17 7L31 20L44 5M19 50L15 58M44 50L49 58')+
   p(honey,'M6 25Q6 18 13 18Q35 17 52 18Q59 18 59 25L58 46Q58 53 51 53L13 53Q5 53 6 45Z')+
   p(sky,'M12 35C12 23 15 24 28 24S43 25 43 36Q43 47 36 47H19Q11 47 12 35Z')+
   spot('#fffdf1','M16 35L22 27H28L16 41Z')+
   dot(51,30,3.5)+dot(51,42,3.5)),
  Kitchen:icon(
   line('M15 11L16 7H24L25 11M39 11L40 7H48L49 11')+
   p(mint,'M10 20Q9 12 16 12H48Q55 12 54 20V51Q54 57 48 57L15 57Q10 57 10 51Z')+
   p(cream,'M10 25L10 17Q10 12 16 12H48Q54 12 54 17V25Z')+
   dot(20,19,2.8,red)+dot(32,19,2.8,red)+dot(44,19,2.8,red)+
   p(jade,'M17 33Q32 32 47 33V49H17Z')+
   spot(sky,'M21 40H43V46H21Z')+line('M14 32H50')),
  Workshop:icon(
   line('M22 19L22 13Q22 10 25 10H39Q43 10 43 14V19')+
   p(red,'M6 28L12 19H52L58 28L58 49Q58 54 53 54H11Q6 54 6 49Z')+
   p(honey,'M6 29Q32 28 58 29V36H6Z')+
   p(cream,'M26 27H38V41H26Z')+line('M16 46H24')),
  Street:icon(
   p(gold,'M17 12L6 14L15 24L5 26L15 40L6 42L18 54H46L58 42L49 40L59 26L49 24L58 14L45 12Z')+
   p(ink,'M16 12Q16 6 22 6H42Q48 6 48 12V51Q48 58 42 58H22Q16 58 16 51Z')+
   dot(32,17,6.6,red)+dot(32,32,6.6,gold)+dot(32,47,6.6,mint)),
  Garden:icon(
   p(jade,'M31 35Q28 9 53 9Q54 34 31 35Z')+
   p(mint,'M32 36C32 22 20 14 7 16Q7 37 32 36Z')+
   line('M19 25L31 36L44 20')+
   p(red,'M16 41L21 57Q32 59 44 57L48 41Z')+
   p(salmon,'M14 36Q31 35 50 36L50 43H14Z')),
  Playroom:icon(
   p(lilac,'M6 39C10 17 13 13 22 15Q33 17 43 15C52 14 54 22 58 39C62 56 51 57 42 44L39 40H25L21 45C11 57 2 54 6 39Z')+
   line('M13 28H26M20 21V35')+dot(40,31,3.8,cream)+dot(47.5,25,3.7,red)),
  Prizes:icon(
   p(gold,'M17 15L5 15Q4 32 23 35L21 29Q13 27 12 21H18ZM47 15H59Q60 32 41 35L43 29Q51 27 52 21H46Z')+
   p(honey,'M29 37L27 49H37L35 37Z')+
   p(gold,'M15 9Q32 8 49 9C49 29 44 41 32 41S15 29 15 9Z')+
   spot(ink,'M32 13L35 20L43 21L37 27L38 34L32 30L25 34L27 26L21 21L29 20Z')+
   p(wood,'M20 49H44L47 57H17Z'))
 }
})()

globalThis.decorScenes=items=>{
 const rooms=[
  ['Living room','Parlor Tables|Soft Seats|Brownstone'],
  ['Bedroom','Bedroom Chests|Dressing Room|Left luggage'],
  ['Shelves','Hall & Landing|Reading Room|Sunday Sideboards'],
  ['Music & film','Hi-fi|On the air|Picture house|Sound check'],
  ['Kitchen','Kitchenette|Snack bar'],
  ['Workshop','Needle & Thread|Back workshop|Wash and wear|Office hours'],
  ['Street','Curb finds|City fixtures|City surplus'],
  ['Garden','Back garden|Treehouse'],
  ['Playroom','Game room|Field day|Playroom'],
  ['Prizes',''],
 ].map(([name,series])=>({name,series:series.split('|'),items:[]}))
 for(const item of items){
  const room=rooms.find(r=>item.series&&r.series.includes(item.series))||rooms[0]
  room.items.push(item)
 }
 return rooms
}
