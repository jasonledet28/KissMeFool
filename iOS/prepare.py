"""Export the latest packaged Lab game and saved map for offline device play."""
from pathlib import Path
import json, sqlite3, shutil, sys
here = Path(__file__).resolve().parent
source = here.parents[1] / 'Scribble Animator.app/Contents/Resources'
out = Path(sys.argv[1]) if len(sys.argv)>1 else here/'Game'
db, = Path.home().glob('Library/WebKit/com.jasonledet.scribble.animator/WebsiteData/Default/**/localstorage.sqlite3')
with sqlite3.connect(db.as_uri()+'?mode=ro',uri=True) as conn:
    def read(key):
        row=conn.execute('SELECT value FROM ItemTable WHERE key=?',(key,)).fetchone()
        return json.loads(row[0]) if row else {}
    scene=read('scribble.world.877b679')
    if not scene or any(a.get('part') for a in scene['actors']) or scene.get('sound',{}).get('files'):
        raise ValueError('Expected a saved scene with built-in actors and bundled sounds')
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
out.mkdir(parents=True,exist_ok=True)
for name in ['three.min.js','runtime.js','shared-art.js']:
    shutil.copyfile(source/name,out/name)
shutil.copytree(source/'Songs',out/'Songs',dirs_exist_ok=True)
(out/'scene.js').write_text('window.lacesScene='+json.dumps(scene,separators=(',',':'))+';\nwindow.labWorld=lacesScene.world;window.labOpening=true;')
html=(source/'Park.html').read_text()
assert html.count('</head>')==html.count('</body>')==1
html=html.replace('</head>','''<style>
.previewDock,.previewTool,#gameTools{display:none!important}
body{-webkit-user-select:none;-webkit-touch-callout:none}
</style><script src="scene.js"></script><script src="shared-art.js"></script>
<script>window.castArt.load({})</script></head>''')
html=html.replace('</body>','<script src="play.js"></script></body>')
(out/'Park.html').write_text(html)
shutil.copyfile(here/'play.js',out/'play.js')
print('Exported',len(scene['world']),'map edits to',out)
