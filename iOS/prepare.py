"""Export the latest packaged Lab game and saved map for offline device play."""
from pathlib import Path
import base64, json, plistlib, sqlite3, shutil, subprocess, sys
from parts_snapshot import saved_parts
from cast_assets import write_cast
here = Path(__file__).resolve().parent
source = here.parents[1] / 'Scribble Animator.app/Contents/Resources'
out = Path(sys.argv[1]) if len(sys.argv)>1 else here/'Game'
# Studio appends the playtest tools and opening cast at the end of packaging.
# Never export an intermediate script just because its version already changed.
version = plistlib.loads((source.parent/'Info.plist').read_bytes())['CFBundleShortVersionString']
runtime = (source/'runtime.js').read_text()
if not all(marker in runtime for marker in (f"version:'{version}'", 'window.lacesCastURL',
        'lacesLocation', 'lacesDeviceDebug', 'window.makeOpeningCast=',
        'return rendererPass')) or not runtime.rstrip().endswith('};'):
    raise ValueError('Studio runtime incomplete or out of date. Finish the Studio build before exporting.')
db, = Path.home().glob('Library/WebKit/com.jasonledet.scribble.animator/WebsiteData/Default/**/localstorage.sqlite3')
with sqlite3.connect(db.as_uri()+'?mode=ro',uri=True) as conn:
    def read(key):
        row=conn.execute('SELECT value FROM ItemTable WHERE key=?',(key,)).fetchone()
        return json.loads(row[0]) if row else {}
    scene=read('scribble.world.877b679')
    if not scene or scene.get('sound',{}).get('files'):
        raise ValueError('Expected a saved scene with bundled sounds')
    # Only export numeric profile fields. The game validates ranges and supplies defaults.
    try:
        profiles=read('scribble.deviceSettings.v1')
    except json.JSONDecodeError:
        profiles={}
    offsets=('joystickX','joystickY','jumpX','jumpY','runX','runY')
    def valid_setting(key,value):
        if type(value) is not int or value%5:
            return False
        if key=='runOpacity':
            return 5<=value<=100
        if key in offsets:
            return -100<=value<=100
        if key.endswith('Edge'):
            return -100<=value<=200
        if key.endswith('Top'):
            return 0<=value<=200
        return 100<=value<=250 if key=='runSpeed' else 70<=value<=170
    scene['deviceSettings']={}
    for device in ('phone','tablet'):
        row=profiles.get(device) if isinstance(profiles,dict) else None
        if isinstance(row,dict):
            scene['deviceSettings'][device]={k:row[k] for k in ('distance','height','shoes','joystick','jump','runSpeed','runOpacity',
                'pocket','pocketTop','pocketEdge','watch','watchTop','watchEdge')
                if valid_setting(k,row.get(k))}
            # Keep the three control positions together. Legacy profiles use the game's zero offsets.
            if all(valid_setting(k,row.get(k)) for k in offsets):
                scene['deviceSettings'][device].update({k:row[k] for k in offsets})
    # Studio stores district-wide storefront kits separately from map edits.
    # Export only the playtest fields and let the runtime supply missing defaults.
    try:
        street=read('scribble.street.v1')
    except json.JSONDecodeError:
        street={}
    if isinstance(street,dict):
        district={}
        if type(street.get('tone')) is int and street['tone'] in range(4):
            district['tone']=street['tone']
        if street.get('frame') in ('brick','sage','none','stone'):
            district['frame']=street['frame']
        if isinstance(street.get('kits'),dict):
            district['kits']=street['kits']
        if district:
            scene['district']=district
    scene.update(mode='wire',noWorldEdit=True,motions=read('scribble.motion.v1'),
                 appearance=read('scribble.object-reviews.v1').get('appearance',{}))
# Resolve Studio's current roster at export time. Send only the fields its
# packer needs. Never copy the Parts library or unrelated imports to Game.
snapshot = dict(library=saved_parts(db.parent.parent), motions=scene['motions'],
                project={k:scene[k] for k in ('castHeights','parts3D') if k in scene})
snapshot['project']['actors'] = [
    {k:a[k] for k in ('part','act','height','castDefaultHeight','originalRig','name') if k in a}
    for a in scene['actors']]
packed=json.loads(subprocess.check_output(['node',here/'pack-cast.cjs',source],
                  input=json.dumps(snapshot,allow_nan=False).encode()))
del snapshot
for actor, placement in zip(scene['actors'],packed['cast'].pop('actors')):
    if placement.get('part'):
        actor.pop('drawings',None)
    actor.update(placement)
scene.update(packed['cast'])
scene.setdefault('liveRigs',{})
# Load the stock sample only for the isolated delivery example.
sample=subprocess.check_output(['node',here/'pack-nico.cjs',source,'sample'],text=True)
out.mkdir(parents=True,exist_ok=True)
(out/'runtime.js').write_text(runtime)
for name in ['three.min.js','shared-art.js','laces-logo.png','home-left.svg','home-right.svg']:
    shutil.copyfile(source/name,out/name)
for folder in ('Songs','Foley','Catie'):
    shutil.copytree(source/folder,out/folder,dirs_exist_ok=True)
(out/'scene.js').write_text('window.lacesScene='+json.dumps(scene,separators=(',',':'))+';\n')
# Only Park loads the art. Keep the picker and route tests lightweight.
write_cast(out, packed)
del packed
html=(source/'Park.html').read_text()
# Keep the two long built-in recordings as local files like the other
# music. Don't make WebKit parse megabytes of audio on every launch.
for name, path in [('cheesyBrooklyn', 'Audio/cheesy-brooklyn.wav'), ('venue', 'venue.wav')]:
    raw = (here.parent/'Mac'/path).read_bytes()
    url = 'data:audio/wav;base64,' + base64.b64encode(raw).decode()
    if html.count(url) != 1:
        raise ValueError('Check the packaged audio for ' + name)
    target = 'Songs/' + name + '.wav'
    (out/target).write_bytes(raw)
    html = html.replace(url, target)
# Pinch is already disabled in the native wrapper. Also prevent WebKit's
# page zoom from cropping the fixed HUD, without changing the 3D camera.
viewport='<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
if html.count(viewport)!=1:
    raise ValueError('Check the device gameplay viewport before exporting')
html=html.replace(viewport,viewport.replace('initial-scale=1,',
    'initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no,'))
# Use the same offline choices and checkpoints as the packaged Mac editor.
editor=(source/'editor.js').read_text()
choices=editor[editor.index('const playTabs='):editor.index('function playCard(')]
if 'rigBatches' in choices:
    raise ValueError('Build Studio with the cleaned Playtest menu before exporting')
(out/'sample.js').write_text('window.sampleMouse='+sample)
(out/'starts.js').write_text(choices)
shutil.copyfile(here.parent/'Mac/knock-intro.js',out/'knock-intro.js')
for name in ['PlaytestMenu.css','menu.js','route.js']:
    shutil.copyfile(here/name,out/name)
font=html[html.index('<style>/* fix_font: Nunito'):html.index('</style>')+8]
menu=(here/'Menu.html').read_text().replace('</head>',font+'</head>')
(out/'Menu.html').write_text(menu.replace('<!--DEVICE_VERSION-->',version))
assert html.count('</head>')==html.count('</body>')==1
html=html.replace('</head>','''<style>
.previewDock,.previewTool,#gameTools{display:none!important}
html:not(.debugShortcut) #debugToggle{display:none!important}
body{-webkit-user-select:none;-webkit-touch-callout:none}
</style><script src="scene.js"></script><script src="cast.js"></script><script src="starts.js"></script><script src="route.js"></script><script src="shared-art.js"></script>
<script>window.castArt.load({})</script></head>''')
html=html.replace('</body>','<script src="play.js"></script></body>')
(out/'Park.html').write_text(html)
shutil.copyfile(here/'play.js',out/'play.js')
print('Exported',len(scene['world']),'map edits to',out)
