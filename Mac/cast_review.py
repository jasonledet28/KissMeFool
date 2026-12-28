"""Package the curated cast sheets alongside the offline editor."""
import base64
import re
import json
from pathlib import Path
from shutil import copyfile
from struct import unpack

def package_review(out, preview=False):
    source = Path(__file__).parent
    cast = json.loads((source/'cast-review.json').read_text())
    art = out/'Cast'
    art.mkdir(exist_ok=True)
    references = {}
    for item in cast:
        for suffix, size in [('.png', (1650, 720)), ('-thumb.png', (210, 260))]:
            name = item['id'] + suffix
            path = source/'Cast'/name
            data = path.read_bytes()
            if data[:8] != b'\x89PNG\r\n\x1a\n' or unpack('>II',data[16:24]) != size:
                raise ValueError(f'Invalid cast sheet {name}')
            copyfile(path, art/name)
        if item.get('motion'):
            motion = item['id'] + '-motion.png'
            copyfile(source/'Cast'/motion, art/motion)
        # The browser preview can outlive its temporary local server.
        if preview and item['id'] in ('mountain', 'bloom', 'skater'):
            png = (art/(item['id']+'.png')).read_bytes()
            references[item['id']] = 'data:image/png;base64,' + base64.b64encode(png).decode()
    html = (source/'Cast-Review.html').read_text()
    html = html.replace('/*CAST*/[]', json.dumps(cast)).replace('/*REFERENCES*/{}', json.dumps(references))
    html = html.replace('/*PROP_ART*/', (source/'reader-art.js').read_text())
    rig = (source.parent/'Animation-Lab.html').read_text()
    for marker, name in [('GRIP', 'gripPath'), ('FOLDS', 'gripFolds')]:
        value = re.search(r"const " + name + r"='([^']+)'", rig)
        if not value:
            raise ValueError(f'Missing shared hand path {name}')
        html = html.replace('/*' + marker + '*/', value[1])
    (out/'Cast-Review.html').write_text(html)
    if preview:
        (out/'Latest.html').write_text(html)
