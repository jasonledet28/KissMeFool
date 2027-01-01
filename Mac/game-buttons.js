// Embedded in labDesign for both Studio and play. Each row owns the guide
// description, sample, editable properties and all live uses of one action.
// Selectors also reach cloned and rebuilt controls without changing handlers.
const buttonGroups=new Map(), buttonRules={}
const fill=(color,part='')=>['Fill',color,'background-color',part]
const lettering=(color,part='')=>['Ink',color,'color',part]
const svgFill=(color,part)=>['Fill',color,'fill',part]
const stroke=(color,part)=>['Ink',color,'stroke',part]
const border=color=>['Edge',color,'border-color']
const pressed=(color,part='[aria-pressed=true]')=>['Selected',color,'background-color',part]
const textButton=(bg='#fff9e9',fg='#261f1b')=>({base:fill(bg),ink:lettering(fg)})
const round={button:['Button fill','#f5efe0','background-color','', 'border-color'],buttonInk:stroke(black,' svg path')}
const group=(...selectors)=>':is('+selectors.join(',')+')'
function button(id,name,where,behavior,selector,sample,rules,section='Actions',shape='label'){
 const fields=Object.fromEntries(Object.entries(rules).map(([k,[label,value]])=>[k,[label,value]]))
 define(id,name,section,where,fields,{selector,sample,shape})
 buttonRules[id]=rules
 if(!buttonGroups.has(section))buttonGroups.set(section,[])
 buttonGroups.get(section).push([id,name,where,behavior])
}
function buttonCSS(id,v,selector,preview=false){
 let out=''
 if(id==='introBox'){
  if(preview||v.cycle!==defaults.introBox.cycle)
   out+=selector+' > svg.speechNext{animation-duration:'+v.cycle+'ms!important}'
  if(preview||v.arrowWidth!==defaults.introBox.arrowWidth)
   out+=selector+' > svg.speechNext path{stroke-width:'+v.arrowWidth+'!important}'
 }
 for(const [key,[,original,property,part='',second]] of Object.entries(buttonRules[id])){
  if(!preview&&v[key]===original)continue
  const css=p=>p+':'+v[key]+'!important;'
  let target=selector+part
  if(id==='decorTurn'){
   const dark=key==='contrast'
   const surface=dark?'.overCharcoal':':not(.overCharcoal)'
   target=(preview?selector+(dark?'.contrast':':not(.contrast)'):selector.replace('footer ','footer'+surface+' '))+part
  }
  if((key==='base'||key==='edge')&&buttonRules[id].active)target+=':not([aria-current],[aria-pressed=true],.on)'
  if(preview&&part===':focus-visible')target=selector
  out+=target+'{'+css(property)+(second?css(second):'')+'}'
 }
 return out
}
// Keep existing feedback, including any Next fill saved in the Dialogue record.
// The same physical button changes jobs between lines. Match its current job.
const speechButtons={
 introBox:'#introBox button[aria-label="Next"]:not(.word)',
 bubble:group('#bubble #bubbleClose','#introBox button[aria-label="Done"]:not(.word)'),
 acceptChoice:group('#bubble #ropeAsk [data-a=yes]','#introBox button[aria-label="Yes"]:not(.word)'),
 declineChoice:group('#bubble #ropeAsk [data-a=no]','#introBox button.declineHelp'),
 wordChoice:'#introBox button.word'
}
for(const id of ['introBox','bubble']){
 buttonRules[id]=round
 for(const [key,[name,value]] of Object.entries(round)){
  items[id].fields[key]=[name,value]
  defaults[id][key]=value
 }
}
// Keep arrow tuning with its saved dialogue record. Only the enabled Next
// SVG receives an animation from the shared reduced-motion media query.
const nextSettings={cycle:['Arrow cycle',1600,800,3200,100,'ms'],arrowWidth:['Arrow stroke',3,2,5,.25,'px']}
Object.assign(defaults.introBox,{cycle:nextSettings.cycle[1],arrowWidth:nextSettings.arrowWidth[1]})
const nextFields=items.introBox.fields
items.introBox.fields={button:nextFields.button,buttonInk:nextFields.buttonInk,...nextSettings,...nextFields}
button('acceptChoice','Yes','Invitations in dialogue and jump rope.','Accept the invitation. The check stays still while a choice is open.',speechButtons.acceptChoice,'Yes',round,'Answers','round')
button('declineChoice','No thanks','Invitations in dialogue and jump rope.','Decline the offer without advancing the activity.',speechButtons.declineChoice,'No',round,'Answers','round')
button('wordChoice','Written reply','Dialogue cards with a written answer.','Keep the reply readable when the label wraps.',speechButtons.wordChoice,'Let’s go',textButton('#f5efe0','#1f1d1b'),'Answers')
button('sockChoice','Pick a pair','Pigeon’s sock choice.','Show each pair beside its label and apply the one tapped.','#p2Choice .opts button','Lime checks',{...textButton('#1a1a1a','#f5efe0'),edge:border('#f5efe0')},'Answers')
button('answerCall','Answer call','Pigeon’s incoming call.','Tap the invitation to open the call.','#answerPigeon b','Answer',textButton('#ffcf41','#231f1b'),'Answers')
button('replyCall','Reply to Pigeon','The call screen.','Confirm the message and return to play.','#faceTime button','On my way!',textButton('#ffcf41','#231f1b'),'Answers')

const room='Decorate'
button('decorDone','Finish decorating','Upper left of the treehouse during Decorate.','Save the room and leave. Keep the check visible while dragging. A failed save keeps its warning color.','#decorateRoom .done:not(.problem)','Done',{base:svgFill('#209753',' svg>path'),ink:stroke('#ffffff',' svg g path')},room,'art')
button('decorTurn','Rotate furniture','Both arrows under the selected furniture.','Turn one step in the indicated direction. The cutout stays clear against the dark exterior.','#decorateRoom footer :is(.turnLeft,.turnRight)','Rotate',{base:svgFill('#292725',' svg>circle'),contrast:['Over charcoal','#fffbed','fill',' svg>circle']},room,'art')
button('decorAway','Put away','The bin beside the two arrows.','Return the selected piece to the drawer. Keep the collection intact.','#decorateRoom .away','Bin',{base:svgFill('#fff9e9',' svg'),ink:stroke('#261f1b',' svg')},room,'art')
button('decorTab','Drawer tab','The exposed edge of the furniture drawer.','Tap to tuck away or reveal the drawer. The chevron points where it will go.','#decorateRoom .trayToggle','›',{...textButton('#ffda68','#2a2118'),edge:border('#1a1a1a')},room,'tab')
button('decorCategory','Furniture categories','The row of illustrated circles in the drawer.','Highlight one category at a time. Keep the artwork and the quick bounce on selection.','#decorCategories button','Category',{base:fill('#f7efdc'),edge:border('#cfbc9c'),active:pressed('#ffda68'),activeEdge:['Selected edge',black,'border-color','[aria-pressed=true]']},room,'pair')
button('decorTile','Placed badge','The corner of a furniture tile for a piece already in the room.','Tap to place, hold to drag or swipe to browse. A small check marks pieces already in the room.','#decorFurniture button','Placed',{base:fill('#97e4aa',' svg'),edge:['Badge edge','#26211d','border-color',' svg']},room,'badge')

const task='Tasks and activities'
button('taskAction','Task action','Task rows, including new jobs and directions.','Start the chosen activity or show its location. The stop action has a separate style.','#tasksPanel button.go:not(.end,.stopTask,:disabled)','Start',textButton('#f2d35c',black),task)
button('taskStop','Stop','Mission progress and active tasks.','End an activity. Dismissing directions with the X leaves the task running.',group('#mHud .missionAction:not(.hideDirections)','#tasksPanel .go:is(.end,.stopTask)'),'Stop',textButton(paper,'#241e19'),task)
button('watchTask','Task shortcut','The task reminder near the watch.','Open the current assignment without starting another one.','#watchTask','Find Pigeon',textButton('#221f1c','#ffce59'),task)
button('jobTake','Take a job','Neighborhood job posters.','Accept the displayed job and close the poster.','button.take','Take the job',textButton('#f2d35c',black),task)
button('acknowledge','Acknowledge','Mission letters and information cards.','Finish reading and return to the task.','.mfPanel button.ok','OK',textButton('#f2d35c',black),task)
button('trap','Zap and unload','Gum Busters, beside Jump.','Hold to use the trap. When full, return to the van to unload.','#gustrap','Zap',textButton('#ffdb58','#251f1c'),task)
button('snack','Eat snack','The street snack shortcut.','Use the available snack once.','#streetSnack:enabled','Eat',textButton('#ffda55','#261f1b'),task)
button('views','Views','The street sketchbook shortcut.','Show or put away the saved views.','#viewSketches','VIEWS',textButton('#4a4440',paper),task)
button('binTarget','Search highlights','The dumpster lid and objects inside.','The clear touch areas follow the objects. Keep the artwork visible during a press.','#dumpsterDive button:not(.close)','Focus',{edge:['Keyboard focus','#13694e','outline-color',':focus-visible']},task,'focus')

const bag='Watch and Pocket'
button('appTile','App icons','The app rails on the watch and Pocket.','Switch sections and highlight the current icon.','.watchApps button','App',{base:fill('#fff9e9'),active:pressed('#ffda55','[aria-current]'),edge:border('#261f1b')},bag,'pair')
button('inventoryTile','Pocket items','Collected items, tools and equipment.','Inspect an item or use its available action. Preserve the illustration and quantity.',group('#pocketContents button','.inventoryRack button','button.pocketTool'),'Tools',{ink:lettering('#261f1b'),active:pressed('#ffd357','.equipped small')},bag,'inventory')
button('takePhoto','Take photo','The album shutter and the photo mission.','Capture a photo while there is room in the album.',group('button.shutter:enabled','button.mfBtn:not(#mfBook)'),'Take photo',textButton('#ffda55','#29231d'),bag)
button('photoBook','Open book','The photo mission shortcut.','Review photos collected so far.','#mfBook','Book',textButton(paper,black),bag)
button('photoPrint','Photo print','The album grid.','Enlarge the selected print. Tap again to go back.','.photoBook button.mount','Photo',textButton('#ffda55','#29231d'),bag)
button('photoBack','Back','An enlarged photo in the album.','Return to the same page of prints.','.printPage footer button:first-child:not([aria-label])','Back',textButton('#ffda55','#29231d'),bag)
button('photoRemove','Remove photo','An enlarged photo in the album.','Ask before removing the selected photo.','.printPage footer button:last-child:not([aria-label])','Remove',textButton('#ffda55','#29231d'),bag)
button('foundObjects','Found objects','Use inspection when a found item holds a clue, like the portrait inside Catie’s sketchbook.','Tap the cover on the right. The book opens to the left without changing page size. Swipe or use the arrows to turn pages. Reopen from Pocket in play. This preview gives no item or reward.','#objectInspector .inspectCover','Inspect sketchbook',{edge:['Keyboard focus','#13694e','outline-color',':focus-visible']},bag,'inspection')
button('pageArrows','Previous and next','Photo pages, sketchbook pages, mural parts and ride options.','Move through available pages or items. Keep disabled ends distinct.',group('.printPage footer button[aria-label]:enabled',':is(#artistBook,#objectInspector) button:is([aria-label^="Next "],[aria-label^="Previous "])','#beachPaint nav button','#rideShop section button:not(.rack button)'),'‹　›',textButton('#fff8e5','#261f1b'),bag)

const shop='Shops and equipment'
button('buy','Buy','Bodega, neighborhood shops and the lace counter.','Buy the selected item. Keep owned items and prices above the balance unavailable.',group('#p2Shop button:not(:disabled,:has([data-dismiss]))','button.soleBuy:enabled'),'Buy',textButton('#256650','#ffffff'),shop)
button('shopPrompt','Enter shop','The lace shop invitation.','Open the selection when the player is in reach.','button.solePrompt','Try on',textButton('#fff9e9','#261f1b'),shop)
button('wear','Wearable choices','Wardrobe socks and lace styles.','Keep the selected style highlighted while comparing pairs.',group('#wardrobe .opt','button.soleLace'),'Socks',{base:fill('#fff9e9'),active:pressed('#ffe597',':is(.on,[aria-pressed=true])')},shop,'pair')
button('rideMode','Ride tabs','Bike, scooter and skateboard options.','Switch the part being customized.','#rideShop header button','Bike',{ink:lettering('#241f1c'),active:pressed('#ffce42')},shop,'pair')
button('rideSample','Board samples','The skateboard parts rack.','Preview a deck, grip or wheel while keeping the selected part clear.','#rideShop .rack button','Deck',{base:fill('#ede0c7'),active:pressed('#a6decc')},shop,'pair')
button('saveDesign','Save design','Ride shop Done, sketchbook Finish and mural Save.','Confirm the design. Respect locked pages and save errors.',group('#rideShop .save','#artistBook [aria-label="Finish"]','#beachPaint [aria-label="Save mural"]'),'Done',textButton('#ffce42','#241f1c'),shop)
button('cancelDesign','Cancel','The ride shop, poster chooser and mural.','Leave without confirming a new design.',group('#rideShop footer button:not(.save)','#posterPicker>button','#beachPaint [aria-label="Cancel"]'),'Cancel',textButton('#fff6df','#241f1c'),shop)
button('rideExit','Ride control','The shortcut beside the watch for riding and dismounting.','The icon follows the vehicle and its current action.','#rideExit','Ride',{base:svgFill('#231f1b',' svg>circle')},shop,'art')
button('compactView','Camera view','The compact car controls.','Switch the driving view. Keep the cutout readable.','#compactView','View',{base:svgFill('#231f1b',' svg>circle')},shop,'art')

const studio='Making art'
button('artMode','Drawing mode','The sketchbook header.','Switch between drawing and graffiti. Keep the active tool highlighted.','#artistBook header button','Draw',{...textButton('#fff8e5','#271e1b'),active:pressed('#ffda55')},studio,'pair')
button('artInk','Ink swatches','The sketchbook palette.','Select an ink. Preserve each paint color inside its frame.','#artistBook .ink','Ink',{edge:border('#281e19')},studio,'swatch')
button('artTile','Art tiles','Mural parts, stickers, graffiti and concert poster choices.','Inspect a clue, add art or select a poster. Keep the original artwork visible.',group('#beachPaint .tiles button','#artistBook aside button:has(canvas)','.albumGrid button','#posterPicker div button'),'Art',{base:fill('#fff8e5'),edge:border('#281e19')},studio)
button('artTool','Art tools','Sketchbook and mural editing controls.','Undo, resize, rotate or arrange art. Disabled tools stay unavailable.',group('#artistBook footer button:not(.closeBook,[aria-label^="Previous "],[aria-label^="Next "],[aria-label="Finish"],[aria-label="Remove sticker"])','#beachPaint footer button:not([aria-label="Delete"])'),'Undo',{...textButton('#fff8e5','#271e1b'),line:stroke('#261f1b',' svg')},studio,'tool')
button('artDelete','Delete art','The sketchbook and mural tools.','Delete a selected piece or clear the wall. Preserve the close and cancel controls.',group('#artistBook [aria-label="Remove sticker"]','#beachPaint :is([aria-label="Delete"],[aria-label="Clear wall"])'),'Delete',{...textButton('#fff8e5','#271e1b'),line:stroke('#261f1b',' svg')},studio,'tool')

const games='Tables and arcade'
button('chessRestart','Restart chess','The chess table.','Restart the game. The X beside the board still leaves the table.','.tableView .restart','Restart',{base:svgFill(paper,' svg path:first-child'),ink:stroke('#2a2118',' svg path')},games,'art')
button('promotion','Promote pawn','The chess promotion tray.','Choose a new piece without covering the piece artwork.','.tableView .choices button','Queen',{base:fill('#ecbb57')},games)
function canvasButton(id,name,where,behavior,sample,bg,fg){
 button(id,name,where,behavior,null,sample,textButton(bg,fg),games,'canvas')
}
canvasButton('arcadeStart','Start or retry','Mac-Man, Other Side and Tony Pigeon Skate.','Use the indicated control to start or retry. Each cabinet has its own default accent.','PLAY','#ffce4e','#211f2d')
canvasButton('pinballLaunch','Launch ball','Moon Hop and Lucky Claw.','Press the rail button to launch the next ball.','LAUNCH','#191b2b','#7ce1c6')
canvasButton('pinballFlip','Flip','Moon Hop and Lucky Claw.','Press the rail button during play to move both flippers.','FLIP','#191b2b','#7ce1c6')
canvasButton('pinballReplay','Replay pinball','Moon Hop and Lucky Claw.','Press the rail button after game over to start another round.','REPLAY','#191b2b','#7ce1c6')
canvasButton('dominoPlace','Place domino','Legal ends of the domino chain.','Select a tile and tap a plus to play it there.','+','#ffd053','#292320')
canvasButton('dominoDraw','Draw a tile','Dominoes when no move is available.','Tap to draw from the remaining tiles.','Draw','#ffd053','#292320')
canvasButton('dominoPass','Pass','Dominoes when the stock is empty.','Tap to pass the turn when no tile fits.','Pass','#ffd053','#292320')
