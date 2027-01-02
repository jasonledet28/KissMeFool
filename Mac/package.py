from pathlib import Path
import re,json,sys, plistlib, subprocess
import shutil,base64
out=Path(sys.argv[1])
shutil.copytree('Mac/Catie',out/'Catie',dirs_exist_ok=True)
inspector=Path('Mac/object-inspector.js').read_text()
for folder in ['Bike-Skins','Scooter-Skins']:
    shutil.copytree('Mac/'+folder,out/folder,dirs_exist_ok=True)
shutil.copyfile('Mac/Posters.html',out/'Posters.html')
shutil.copytree('Mac/Posters',out/'Posters',dirs_exist_ok=True)
# Existing placements keep their art. Only the new press writes the active catalog.
subprocess.run(['node','Mac/poster-archive.cjs',str(out/'Posters')],check=True)
subprocess.run(['node','Mac/poster-press.cjs',str(out/'Posters')],check=True)
subprocess.run(['node','Mac/vinyl-archive.cjs',str(out/'Posters')],check=True)
subprocess.run(['node','Mac/vinyl-press.cjs',str(out/'Posters')],check=True)
(out/'Songs').mkdir(exist_ok=True)
for track in Path('Mac/Audio/Songs').glob('*.mp3'):
    shutil.copyfile(track,out/'Songs'/track.name)
(out/'Foley').mkdir(exist_ok=True)
for effect in Path('Mac/Audio/Foley').glob('*.wav'):
    shutil.copyfile(effect,out/'Foley'/effect.name)
# Existing Mac processes reload scripts before they can pick up new native keys.
art=Path('Mac/Shared-Art')
vectors={p.relative_to(art).with_suffix('').as_posix():p.read_text() for p in sorted(art.glob('*/*.svg')) if not p.name.startswith('.')}
(out/'shared-art.js').write_text(Path('Mac/shared-art.js').read_text().replace('/*BUNDLED_ART*/{}',json.dumps(vectors)))
from cast_review import package_review
package_review(out)
for asset in ('accessory-poses.js', 'hat-collection.js', 'socks.js', 'sock-designs.js', 'shop-socks.js', 'designer-laces.js', 'shop-laces.js', 'designer-shoes.js', 'shop-shoes.js', 'deck-prints.js', 'grip-prints.js', 'shop-skateboards.js'):
    shutil.copyfile(Path('Mac')/asset, out/asset)
(out/'Accessories-Shop.html').write_text(Path('Mac/Accessories-Shop.html').read_text().replace('src="ink3d.js"', 'src="Mac/ink3d.js"'))
shutil.copyfile('Mac/Color-Palette.html',out/'Color-Palette.html')
shutil.copyfile('Mac/display-furniture.js',out/'display-furniture.js')
game=Path('Mac/Game/neighborhood.html').read_text()
# Reuse the actual high-top frames, smile patch and gait timing for try-on.
shoeData='\n'.join([game[game.index('const SHOE_IMG='):game.index('const PS=PLAYER_SHOES')],
                    game[game.index('const smilePatches='):game.index('function shoeTex(')]])
(out/'shop-fitting.js').write_text(Path('Mac/shop-fitting.js').read_text().replace('/*GAME_SHOES*/',shoeData))
lab=Path('Animation-Lab.html').read_text()
parts=Path('Character Parts.html').read_text()
def patch(a,b):
 global game
 assert game.count(a)==1,a
 game=game.replace(a,b)
patch('/*FALLEN_LEAVES*/','\n'.join(Path('Mac/'+name+'.js').read_text() for name in ('fallen-leaves','leaf-rake','shore-finds','stone-skipping')))
patch('/*CABIN_REPAIRS*/',Path('Mac/cabin-repairs.js').read_text())
patch('/*NEIGHBORHOOD_DOORS*/',Path('Mac/neighborhood-doors.js').read_text())
patch('/*SCHOOL_PAINT*/',Path('Mac/school-paint.js').read_text())
patch('/*JO_COURTS*/',Path('Mac/jo-courts.js').read_text())
patch('/*COFFEE_COP*/',Path('Mac/coffee-cop.js').read_text())
patch('/*SOCK_KIT*/',Path('Mac/socks.js').read_text()+'\n'+Path('Mac/sock-designs.js').read_text())
construction='\n'.join(Path('Mac/'+name+'.js').read_text() for name in ['construction-meshes','construction-kit'])+'\n'
patch('/*CONSTRUCTION_KIT*/',construction)
patch('/*NEST_REPAIR*/',Path('Mac/nest-repair.js').read_text())
patch('/*ALBUM_JS*/',Path('Mac/photo-album.js').read_text())
patch('/*ALBUM_CSS*/',Path('Mac/photo-album.css').read_text())
patch('/*POCKET_JS*/',Path('Mac/inventory.js').read_text())
patch('/*POCKET_CSS*/',Path('Mac/inventory.css').read_text())
patch('/*PLAYABLE_COMPACT*/','\n'.join(Path('Mac/'+name+'.js').read_text() for name in ('compact-model','compact-controls','compact-ride')))
patch('/*SHOE_STICK*/',Path('Mac/joystick.js').read_text())
import base64
sharedSound=Path('Mac/sound-shared.js').read_text()
for kind in ['venue','mice','knife','gum']:
 sharedSound=sharedSound.replace('/*BUILTIN_'+kind.upper()+'*/',base64.b64encode(Path('Mac/'+kind+'.wav').read_bytes()).decode())
# The supplied Opus-in-MP4 recording is packaged as a PCM copy like the other built-in sounds.
sharedSound=sharedSound.replace('/*BUILTIN_CHEESY*/',base64.b64encode(Path('Mac/Audio/cheesy-brooklyn.wav').read_bytes()).decode())
def audioModule(name):
 return Path('Mac/'+name+'.js').read_text().replace('/*SOUND_SHARED*/',sharedSound)
# Preview the actual opening prop and wing animation in Animation Lab.
knife=game[game.index('  // D — mint daisy spreader.'):game.index('  function strikePose(b,C)')]
bird=Path('Mac/birds.js').read_text().split('window.labRig.drawBird=')[1]
timeline=Path('Mac/marker-lab.js').read_text().replace('/*KNIFE_ART*/',knife).replace('/*BIRD_ART*/',bird)
# WKWebView file URLs cannot reliably fetch local WAVs. Embed the short
# effect bytes for AudioContext and keep the disk files for older clients.
foleyBank={'fx_'+f.stem:base64.b64encode(f.read_bytes()).decode() for f in Path('Mac/Audio/Foley').glob('*.wav')}
patch('/*GAME_SOUND*/',audioModule('game-sound').replace('/*FOLEY_BANK*/{}',json.dumps(foleyBank)))
patch('/*BLOCK_STORY*/',Path('Mac/dumpster.js').read_text()+'\n'+Path('Mac/block-story.js').read_text().replace('/*VENUE*/',Path('Mac/venue.js').read_text()))
patch('/*GUM_BUSTERS*/',Path('Mac/gum-crew.js').read_text()+'\n'+Path('Mac/gum-busters.js').read_text())
patch('/*DESIGNER_LACES*/',Path('Mac/designer-laces.js').read_text())
patch('/*SHOE_MEMORY*/',Path('Mac/shoe-memory.js').read_text())
patch('/*SHOE_STORE*/',Path('Mac/shoe-store.js').read_text())
patch('</head>','<style>'+Path('Mac/shoe-store.css').read_text()+Path('Mac/phone-ui.css').read_text()+'</style></head>')
patch('/*ART_LINE*/',Path('Mac/art-line.js').read_text())
patch('/*BEACH_STUDIO*/',Path('Mac/beach-studio.js').read_text().replace('/*ARTIST_WALLS*/',Path('Mac/artist-walls.js').read_text()).replace('/*ARTIST_TRACK*/',Path('Mac/artist-track.js').read_text().replace('/*ARTIST_BOOK*/',Path('Mac/artist-book.js').read_text()+'\n'+Path('Mac/artist-gallery.js').read_text()+'\n'+Path('Mac/artist-opening.js').read_text())))
patch('/*MURAL_KIT*/',Path('Mac/murals.js').read_text())
dialogue=Path('Mac/dialogue-shared.js').read_text().replace('/*DIALOGUE_BOOK*/null',json.dumps(json.loads(Path('Mac/dialogue.json').read_text()),ensure_ascii=False))
patch('/*DIALOGUE_SHARED*/',dialogue)
def handPath(name):
    return re.search(r"^const "+name+r"='([^']+)'",lab,re.M).group(1)
palm=[handPath('palmPath'),handPath('palmFolds')]
grip=[handPath('gripPath'),handPath('gripFolds')]
king='const [approvedKingGrip,approvedKingFingers]='+json.dumps(grip)+';\n'+Path('Mac/rat-king.js').read_text()
footwear=lab[lab.index('function sharedSneaker('):lab.index('const shoe=')]+Path('Mac/shared-footwear.js').read_text()+'\n'
patch('/*FIRST_RIDE*/',Path('Mac/first-ride.js').read_text())
patch('/*BLOOM_SCENE*/',footwear+'const [approvedPalm,approvedPalmFolds]='+json.dumps(palm)+';\n'+Path('Mac/bloom-art.js').read_text()+'\n'+Path('Mac/bloom-hud.js').read_text()+'\n'+Path('Mac/crossing.js').read_text()+'\nglobalThis.BLOOM=BLOOM;\n'+king+'\n'+Path('Mac/neighbour-art.js').read_text()+'\n'+Path('Mac/neighbours.js').read_text().replace('/*JO_SEASON*/',Path('Mac/jo-season.js').read_text())+'\n'+Path('Mac/skate-lessons.js').read_text()+'\n'+Path('Mac/lucky-laces.js').read_text())
patch('null/*TRAFFIC_MODELS*/',Path('Mac/street-art.js').read_text().split(' const fleet=',1)[1].splitlines()[0])
patch('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','three.min.js')
patch('questTalk(t.key)||talkLine(t.key)','window.labLine?.(t.key)||questTalk(t.key)||talkLine(t.key)')
patch('  applyOcclusion(dt);','  applyOcclusion(dt);window.labTick?.(dt);')
patch('renderer.render(INTERIOR.on?INTERIOR.scene:scene,cam);','renderer.render(INTERIOR.on?INTERIOR.scene:scene,cam);window.labStats?.(renderer.info.render);')
patch('  resetQuest();','  resetQuest();window.labReset?.();')
for feature in ('globalThis.INTRO=INTRO','globalThis.LOST=LOST','globalThis.WEATHER=WEATHER','WATER_U','AVE_SP=146*BLK-4*4.3-blockCut','W.laces.forEach','fix_phase2'):
 assert feature in game,feature
design=Path('Mac/design.js').read_text().replace('/*DRAWING*/',Path('Mac/surfaces.js').read_text()).replace('/*BUTTONS*/',Path('Mac/game-buttons.js').read_text())
patch('<script>\n/* Couple','<script>\n'+design+';\n/* Couple')
# Share the actual controls and water shader with their editor previews.
icons=re.findall(r'<button (?:id="homeBtn"|data-k="[LRFJ]")[^>]*>(.*?)</button>',game.split('/* Couple')[0])
assert len(icons)==5
icons=dict(zip(['homeBtn','leftKey','rightKey','walkKey','jumpKey'],icons))
icons['runKey']=game.split('<button id="shoeRun"',1)[1].split('>',1)[1].split('</button>',1)[0]
water=game.split('const wShader=')[1].split('fragmentShader:`')[1].split('`')[0]
# Source the UI review shapes and timing from the same game used by Playtest.
bubble=game[game.index('const bubbleD='):game.index("// the bubble's own line boil")]
arrow=game.split("const ICON_ARROW='")[1].split("',ICON_CHECK")[0]
check_icon=game.split(",ICON_CHECK='",1)[1].split("';",1)[0]
boil=game[game.index('<filter id="bubBoil"'):game.index('</filter>',game.index('<filter id="bubBoil"'))+9]
nudge=game.split('/* Shared Next motion */',1)[1].split('`',1)[0]
icons['dismiss']=game.split('<button id="mapClose"',1)[1].split('>',1)[1].split('</button>',1)[0]
icons['pocketButton']=game.split('function appIcon(art){return `',1)[1].split('`',1)[0].replace('${art}',game.split('const pocketArt=`',1)[1].split('`',1)[0])
icons['decorateHome']=Path('Mac/decor-scenes.js').read_text().split('const decorateChairArt=`',1)[1].split('`',1)[0]
frame=game.split('function appIcon(art){return `',1)[1].split('`',1)[0]
icons['appTile']=[frame.replace('${art}',game.split("['"+name+"',`",1)[1].split('`',1)[0]) for name in ('Jobs','Camera')]
# Reuse the small artwork factories in the game so guide samples keep
# their masks, proportions and strokes when the source drawings change.
decor=Path('Mac/treehouse-decor.js').read_text()
check_path=re.search(r'<button id="bubbleClose".*?(<path [^>]+>)',game)[1]
compact=Path('Mac/compact-controls.js').read_text()
preview_shapes='\n'.join([
 Path('Mac/decor-scenes.js').read_text(),
 'const face='+json.dumps(re.search(r'<path d="([^"]+)"',icons['dismiss'])[1]),
 'const checkmark={querySelector:()=>({outerHTML:'+json.dumps(check_path)+'})}',
 decor[decor.index(' const controls='):decor.index(' panel.innerHTML=')],
 compact[compact.index('function icon(id,art)'):compact.index('  const enterIcon=')],
 'const camera={}',
 compact[compact.index('  camera.innerHTML=icon('):].splitlines()[0],
 "console.log(JSON.stringify({decorTurn:controls.turn('guideTurn'),decorDone:controls.done,decorAway:controls.away,decorCategory:[decorCategoryIcons.All,decorCategoryIcons['Living room']],compactView:camera.innerHTML}))"
])
icons.update(json.loads(subprocess.check_output(['node','-e',preview_shapes],text=True)))
icons['decorTile']=game.split('<button id="bubbleClose"',1)[1].split('>',1)[1].split('</button>',1)[0]
for key,label in [('artTool','Undo'),('artDelete','Delete')]:
    mural=Path('Mac/beach-studio.js').read_text()
    tool_path=mural.split("tool('"+label+"','",1)[1].split("'",1)[0]
    icons[key]=mural.split("b.innerHTML='",1)[1].split("'",1)[0]+tool_path+'"/></svg>'
icons['acceptChoice']=check_icon
icons['declineChoice']=check_icon.replace('M5 12.5l4.5 4.5L19 7',game.split('decline.innerHTML=icon(\'',1)[1].split('\'',1)[0])
icons['rideExit']=game.split("exitRide.innerHTML='",1)[1].split("'",1)[0]
icons['chessRestart']=Path('Mac/park-chess.js').read_text().split('aria-label="Restart chess game">',1)[1].split('</button>',1)[0].strip()
tab_path=re.search(r"querySelector\('\.arrow path'\).*?:'([^']+)'",decor)[1]
icons['decorTab']=re.search(r'<svg class="arrow".*?</svg>',decor)[0].replace('<path/>','<path d="'+tab_path+'"/>')
gumArt=game.split(':root{--gum-art:',1)[1].split('}',1)[0]
panels=design+';\n'+Path('Mac/design-editor.js').read_text().replace('/*GUM_ART*/',gumArt).replace('null/*ICONS*/',json.dumps(icons)).replace('null/*WATER*/',json.dumps(water)).replace('/*BUBBLE*/',bubble).replace('null/*TALK*/',json.dumps([arrow,boil,nudge,check_icon]))
panels+='\n'+Path('Mac/device-settings.js').read_text()+'\n'+Path('Mac/device-settings-editor.js').read_text()+'\n'
blocks=Path('Mac/blocks.js').read_text()
patch('/*BLOCKS*/',blocks)
patch('/*PARK_CHESS*/','\n'.join(Path('Mac/'+name+'.js').read_text() for name in ['chess-rules','chess-art','checkers-rules','checkers-table','domino-rules','domino-table','park-chess','arcade-games','arcade-pinball','arcade-play']))
patch('/*BIKE_WHEELIE*/',Path('Mac/bike-wheelie.js').read_text())
patch('/*RIDE_EXIT*/',Path('Mac/ride-exit.js').read_text())
patch('function frame(t){\n  guardRideJump();',Path('Mac/decor-scenes.js').read_text()+'\n'+Path('Mac/treehouse-decor.js').read_text()+'\nfunction frame(t){\n  guardRideJump();\n  if(treehouseDecor.frame()){shoeRun.hide();last=t;requestAnimationFrame(frame);return}')
patch('/*CANAL*/',Path('Mac/canal.js').read_text())
catalog=json.loads(Path('Mac/Game/catalog.json').read_text())
patch('/*MAP_DATA*/',json.dumps({k:catalog[k] for k in ['lots','trees','props','edge','reach']},separators=(',',':')))
for marker, block in zip(['/*LOT_EDITS*/','/*TREE_EDITS*/','/*PROP_EDITS*/'],Path('Mac/environment.js').read_text().split('// NEXT STAGE')):
 patch(marker,block)
patch('globalThis.LOST=LOST;', 'globalThis.LOST=LOST;\n'+inspector+'\n'+Path('Mac/classic-prints.js').read_text()+'\n'+Path('Mac/classic-books.js').read_text()+'\n'+Path('Mac/catie-book.js').read_text()+'\n'+Path('Mac/catie-quest.js').read_text().replace('Catie/Cover.webp','data:image/webp;base64,'+base64.b64encode((out/'Catie/Cover.webp').read_bytes()).decode())+'\n')
patch('</body>', '<script src="runtime.js"></script></body>')
(out/'Park.html').write_text(game)
rig=Path('Mac/residents.js').read_text()+'\n'+Path('Mac/study-art.js').read_text()+'\n'+lab.split('<script>')[1].split('</script>')[0]
stock=parts.split('<script>')[1].split('</script>')[0]+'\n'+Path('Mac/ink-library.js').read_text()
matrix=parts[parts.index('function matrixList'):parts.index('function render(')]
rigBase=parts[parts.index('const rigViewKeys='):parts.index('function writePose(')]
live=Path('Mac/live-motion.js').read_text().replace('/*RIG_BASE*/',rigBase).replace('/*MATRIX*/',matrix)
views=subprocess.check_output(['node','Mac/model-previews.cjs'], text=True)
views,partDecl,partViews=views.partition("const escapePartViews=")
reader_art=Path('Mac/reader-art.js').read_text()+'\n'
street=views+Path('Mac/district.js').read_text()+'\n'+Path('Mac/escape-kit.js').read_text()+'\n'+Path('Mac/escape-batch.js').read_text()+'\n'+Path('Mac/fixture-kit.js').read_text()+'\n'+Path('Mac/fixture-batch.js').read_text()+'\n'+Path('Mac/street-art.js').read_text()+'\n'+Path('Mac/deck-prints.js').read_text()+'\n'+Path('Mac/grip-prints.js').read_text()+'\n'+Path('Mac/ink3d.js').read_text()+'\n'+Path('Mac/rider-previews.js').read_text()+'\n'
for module in ('school-coop','harbor-liberty','laces-carousel','brooklyn-bridge','jax-lobsters','bridge-approach','west-pier','pool-bathhouse','city-pool','bodega','montgomery','carroll','carroll-venues','block-fixtures'):
    street+=Path('Mac/'+module+'.js').read_text()+'\n'
collection='\n'.join(Path('Mac/'+name+'.js').read_text() for name in ('collectible-toys','display-furniture','furniture-house','furniture-goods','furniture-block','display-collection'))+'\n'
(out/'runtime.js').write_text(collection+'(()=>{'+rig+'\nwindow.labRig={residents,svg,rig,riderScale,clips,actionBlendMs,sameStride,defaults,gripPath,gripFolds,studyPalm,orbitCycles};})();\n'+Path('Mac/runtime.js').read_text().replace('/*LIVE_RIG*/',live).replace('__APP_VERSION__',plistlib.loads(Path('Mac/Info.plist').read_bytes())['CFBundleShortVersionString']).replace('/*STREET*/',street+reader_art+Path('Mac/ride-shops.js').read_text()+'\n'+Path("Mac/live-edit.js").read_text()+"\n"+Path('Mac/interiors.js').read_text()+'\n'+Path('Mac/neighborhood-rooms.js').read_text()+'\nglobalThis.neighborhoodRoom=neighborhoodRoom;\n'+Path('Mac/cinema.js').read_text()+'\n'+Path('Mac/jo-arena.js').read_text()+'\n'+Path('Mac/arcade-room.js').read_text()+'\n'+Path('Mac/gnarly-skates.js').read_text()+'\n'+Path('Mac/antique-shop.js').read_text()+'\n'+Path('Mac/sock-hole.js').read_text()+'\n'+Path('Mac/rider-models.js').read_text()+'\n'+Path('Mac/crowd.js').read_text()+'\n'+Path('Mac/readers.js').read_text()+'\n'+Path('Mac/birds.js').read_text()+'\n'+Path('Mac/corner.js').read_text()+'\n'+Path('Mac/brooklyn.js').read_text()+'\n'+Path('Mac/district-runtime.js').read_text()+'\n'+Path('Mac/street-runtime.js').read_text()))
editor=('(()=>{'+stock+'\n'+blocks+'\nconst catalog=compactCatalog('+Path('Mac/Game/catalog.json').read_text()+');\n'+Path('Mac/editor.js').read_text().replace('/*SOUND_EDITOR*/',audioModule('sound-editor').replace('/*MARKER_LAB*/',timeline)).replace('__APP_VERSION__',plistlib.loads(Path('Mac/Info.plist').read_bytes())['CFBundleShortVersionString']).replace('/*STUDY*/',reader_art+Path('Mac/study.js').read_text()+'\n'+Path('Mac/parts-study.js').read_text()).replace('/*STREET*/',partDecl+partViews+street+Path('Mac/street.js').read_text()+'\n'+Path('Mac/object-study.js').read_text()).replace('/*WORLD*/',Path('Mac/world.js').read_text()+'\n'+construction+Path('Mac/construction-review.js').read_text()+'\n'+Path('Mac/catalog.js').read_text()).replace('/*MATRIX*/',matrix).replace('/*DESIGN*/',panels).replace('/*DIALOGUE_EDITOR*/',dialogue+'\n'+Path('Mac/dialogue-editor.js').read_text())+'\n})();')

# The migration is conditional on older saved scenes, so a fresh launch alone misses this.
if editor.index('const dialogueBook=') > editor.index('upgradeTreehouseWelcome(project)'):
    raise ValueError('Load dialogue defaults before upgrading saved treehouse scenes')
# Bundle the same room definition, drawing kit and furniture mount used by
# Playtest. Stop before its player-dependent decorations and inventory hooks.
def snippet(text, start, end):
    i=text.index(start)
    return text[i:text.index(end,i)]
# Reuse the gameplay marker painters and reaction choreography in Design.
raw_game=Path('Mac/Game/neighborhood.html').read_text()
effects=Path('Mac/effect-list.js').read_text()
effects=effects.replace('/*GUIDANCE_ART*/',snippet(raw_game,'  function attentionArrow(', '/*CONSTRUCTION_KIT*/')+snippet(raw_game,'function crossingArrow(', 'const INTRO='))
effects=effects.replace('/*REACTION_MOTION*/',snippet(raw_game,'function birdSS(', '\n')+'\n'+snippet(raw_game,'const reactionBeats=', 'function birdEmotesUpdate('))
startle=Path('Mac/Demos/story-families.js').read_text().split("marks.name='Three startle marks'",1)[1]
effects=effects.replace('/*STARTLE_STROKES*/',json.dumps(json.loads(snippet(startle,'[[','){'))))
editor=editor.replace('/*EFFECT_PREVIEWS*/',effects)
# Compile the library turntable from the same near-detail builders as Playtest.
district=Path('Mac/district-runtime.js').read_text()
street_runtime=Path('Mac/street-runtime.js').read_text()
review=Path('Mac/building-review.js').read_text()
for marker,source in {
    'LANES': snippet(game,'const RD_HALF_S=', '\n')+'\n'+snippet(game,'const SWALK_W=', '\n')+'\n'
        +snippet(game,'const FACE=1.2;', '\n')+'\n'+snippet(game,'const ROW_D=', '\n')+'\n'
        +snippet(game,'const shopRear=', '\n});')+'\n});',
    'SHOP_FONT': re.search(r'@font-face\{font-family:Nunito;font-weight:700;[^}]+\}',game)[0],
    'BUILDERS': snippet(street_runtime,'function buildingFooting(', 'function seatTablePlayers(')
        +snippet(Path('Mac/corner.js').read_text(),'function cornerPen(', 'function cornerWalk(')
        +Path('Mac/carroll-venues.js').read_text()
        +snippet(Path('Mac/brooklyn.js').read_text(),'function brooklynArt(', 'function chapelWall(')
        +snippet(district,'function hasDistantShop(', '// A few reusable meshes')
        +snippet(district,' const {tone=3,frame=', ' // The vacant lot on Eighth.'),
    'CINEMA': snippet(game,'const cinemaLot=', '\n')
        +snippet(district,'  const {x,z,w:d,d:w}=cinemaLot','  put(b,x,H(x,z)+.092'),
    'FACADE_TEXTURE': snippet(Path('Mac/runtime.js').read_text(),' function streetSource(src)', ' let streetQueue='),
    'SHADOW_SETTINGS': snippet(game,'globalThis.worldShadows=', '// Only the offscreen world').split('=',1)[1]
}.items():
    review=review.replace('/*'+marker+'*/',source)
editor=editor.replace('/*BUILDING_REVIEW*/',review+'\n'+Path('Mac/dumpster.js').read_text().split('function dumpsterDive()')[0]+'\n'+Path('Mac/escape-editor.js').read_text()+'\n'+Path('Mac/fixture-parts.js').read_text()+'\n'+Path('Mac/fixture-editor.js').read_text())
interior=Path('Mac/interiors.js').read_text()
cabin=('function buildPreviewHome(THREE,previewStand){\n'
       +snippet(game,'const ROOMKIT=', '// A doorway owns')
       +snippet(interior,'function roomPart(', '\n}\n')+'\n}\n'
       +snippet(interior,'function roomWood(', 'window.roomArt={')
       +'const roomArt={'+snippet(interior,' cabinWall,view:treehouseView,',' fridge(R){')+'};\n'
       +'const def={'+snippet(game,' treehouse:{w:7','  R.api=api;if(globalThis.P2')+'}}}.treehouse;\n'
       +'const R={...def,group:new THREE.Group(),blocks:[]};\n'
       +snippet(game,'  const {PX,INK,rr,tex,planks}=ROOMKIT, group=R.group;', '  def.build(R,')
       +'def.build(R,{...ROOMKIT,plane,card,group,previewStand});return R\n}\n')
editor=editor.replace('/*COLLECTION_SHOP*/',collection+cabin+Path('Mac/treehouse-preview.js').read_text()+Path('Mac/collection-shop.js').read_text())
shutil.copyfile('Mac/collection-shop.css',out/'collection-shop.css')
editor=editor.replace('/*MISSION_IDEAS*/',Path('Mac/mission-ideas.js').read_text())
shutil.copyfile('Mac/mission-ideas.css',out/'mission-ideas.css')
editor=editor.replace('/*GAME_PLAN*/',Path('Mac/game-plan-opening.js').read_text()+'\n'+Path('Mac/game-plan.js').read_text())
shutil.copyfile('Mac/game-plan.css',out/'game-plan.css')
performances=json.loads(Path('Mac/character-performances.json').read_text())
editor=editor.replace('/*RIG_REVIEW*/','const castStories='+json.dumps(performances,separators=(',',':'))+';\n'+'\n'.join(Path('Mac/'+module+'.js').read_text() for module in ('shared-parts','rig-review','asset-rounds','asset-review','effect-feedback')))
for style in ('asset-review.css','asset-rounds.css'):
    shutil.copyfile('Mac/'+style,out/style)
import team
directory=team.snapshot()
(out/'team.json').write_text(json.dumps({p['name']:json.loads((team.RECORDS/(p['name']+'.json')).read_text()) for p in directory}))
editor=editor.replace('/*STUDIO_HOME*/',Path('Mac/studio-home.js').read_text())
shutil.copyfile('Mac/studio.css',out/'studio.css')
editor=editor.replace('/*TEAM*/',Path('Mac/agents.js').read_text().replace('null/*TEAM_DATA*/',json.dumps(directory)))
shutil.copyfile('Mac/agents.css',out/'agents.css')
profiles=json.loads(Path('Mac/character-profiles.json').read_text())
development=Path('Mac/character-development.js').read_text().replace('null/*PROFILES*/',json.dumps(profiles))
editor=editor.replace('/*CHARACTER_DEVELOPMENT*/',development)
shutil.copyfile('Mac/character-development.css',out/'character-development.css')
# Optional standalone study. WebKit permits only siblings of the editor.
# The study uses the same wire scene and runtime as this exact build.
demo=Path('Mac/Demos')
has_demo=(demo/'pack_study.py').is_file()
if has_demo:
    import runpy
    study=runpy.run_path(str(demo/'pack_study.py'))['make_study']
    (out/'Brooklyn-3D.html').write_text(study(out,demo))
    scale=runpy.run_path(str(demo/'pack_scale.py'))['make_scale']
    (out/'Style-Scale.html').write_text(scale(out,demo))
    storybook=runpy.run_path(str(demo/'pack_storybook.py'))['make_storybook']
    (out/'Storybook-3D.html').write_text(storybook(out,demo))
editor=editor.replace('/*HAS_OPENING_DEMO*/false',json.dumps(has_demo))
# Use the same saved-pose solver in the fitting room and Playtest.
fitting=live.split('// A passing bird')[0].replace('window.labRig','rigEngine')
from Demos.pack_opening import preview_cast
fitting+='\n'+preview_cast(demo)+'\n'+Path('Mac/volume-models.js').read_text()
for module in ['volume-study','volume-viewer']:
    fitting+='\n'+Path('Mac/'+module+'.js').read_text()
editor=editor.replace('/*FITTING_TOOLS*/',fitting).replace('/*FIT_LIST*/[]',Path('Mac/volume-order.json').read_text().strip())
# Only an explicitly requested local build includes an approved ruler edit.
# Normal builds carry no project-specific heights.
import os
if os.environ.get('SCRIBBLE_HEIGHT_EDIT'):
    request=json.loads(Path(os.environ['SCRIBBLE_HEIGHT_EDIT']).read_text())
    editor=editor.replace('null/*APPROVED_HEIGHT_EDIT*/',json.dumps(request,allow_nan=False))
for vehicle in ['Bike','Scooter']:
    folder=out/(vehicle+'-Skins')
    rides=[dict(r,group=vehicle+' skins') for r in json.loads((folder/'skins.json').read_text())]
    for ride in rides:
        for part in ['thumb','sample','front','reverse','strip']:
            if not (folder/ride[part]).is_file(): raise FileNotFoundError(ride[part])
    editor=editor.replace('const catalogState=', 'const '+vehicle.lower()+'SkinRows='+json.dumps(rides)+'\nconst catalogState=',1)
wallCatalogs={}
for section,prefix in [('Posters','poster'),('Vinyl','vinyl')]:
    entries=json.loads((out/'Posters'/(section.lower()+'.js')).read_text().split('=',1)[1])
    wallCatalogs[section]=[dict(r,group=section,id=prefix+'-'+Path(r['src']).stem) for r in entries]
editor=editor.replace('const catalogState=', 'const wallCatalogs='+json.dumps(wallCatalogs)+'\nconst catalogState=',1)
# Studio shares the device Home artwork and buttons without running device navigation.
device=Path(__file__).resolve().parents[1]/'iOS'
for image in ('home-left.svg','home-right.svg'):
    shutil.copyfile(device/image,out/image)
home=re.search(r'<main id="devicePicker".*?</main>',(device/'Menu.html').read_text(),re.S)[0]
home_css=(device/'PlaytestMenu.css').read_text().replace('body {',':host {')
editor=editor.replace("/*GAME_HOME*/''",json.dumps('<style>'+home_css+'</style>'+home))
(out/'editor.js').write_text(Path('Mac/knock-intro.js').read_text()+'\n'+editor+'\n'+inspector)
shutil.copyfile('Mac/rig-review.css',out/'rig-review.css')

# Load gameplay geometry only in the live game, after packaging the standalone
# studies so their opening still uses its own actors and drawing controls.
from Demos.pack_opening import opening_cast
with (out/'runtime.js').open('a') as runtime:
    for module in ('playtest-dashboard','playtest-hooks','device-settings','playtest-debug'):
        runtime.write('\n'+Path('Mac/'+module+'.js').read_text()+'\n')
    runtime.write('/* LIVE_OPENING_CAST */\n'+opening_cast(demo))
