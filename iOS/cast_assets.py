"""Offline art for the device player, split by view without changing saved rigs."""
import json
from pathlib import Path


def write_cast(out, packed):
    # WKWebView taints a canvas drawn from another file:// image. Keep the
    # original data URLs, but read them only as a cast member needs them.
    rigs = json.loads(packed['rigs'])
    images = packed['images']
    pages = out / 'Cast'
    pages.mkdir(exist_ok=True)
    keys = {}
    chunks = []

    def collect(items):
        chunk = []
        for item in items:
            for src in (item, item.get('talk')):
                if not src or 'url' not in src:
                    continue
                index = src['url']
                if index not in keys:
                    if not chunk or len(chunk) >= 96:
                        chunk = []
                        chunks.append(chunk)
                    keys[index] = f"cast:{len(chunks)-1}:{len(chunk)}"
                    chunk.append(images[index])

    # Town models warm only their front layers. Keep other angles on
    # separate pages so preparing a front never pulls in a whole rig.
    for rig in rigs.values():
        collect(rig['custom'].get(layer['k']) or rig['stock'].get(layer['k'])
                for layer in rig['views'].get('front', []))
    for rig in rigs.values():
        art = [*rig['stock'].values(), *rig['custom'].values()]
        collect(art)
        for item in art:
            for src in (item, item.get('talk')):
                if src and 'url' in src:
                    src['url'] = keys[src['url']]
    if len(keys) != len(images):
        raise ValueError('Unmapped artwork in device cast')
    for index, chunk in enumerate(chunks):
        (pages / f'{index}.js').write_text('document.currentScript.art=' + json.dumps(chunk, separators=(',', ':')) + ';\n')
    for old in pages.glob('*.js'):
        if old.stem.isdecimal() and int(old.stem) >= len(chunks) and old.read_text().startswith('document.currentScript.art='):
            old.unlink()
    # JSON.parse keeps the script compiler from building an enormous tree
    # of literals for the saved layers, view transforms and animation data.
    data = json.dumps(rigs, separators=(',', ':'), allow_nan=False)
    loader = Path(__file__).with_name('cast-pages.js').read_text()
    (out/'cast.js').write_text(loader + 'Object.assign(window.lacesScene.liveRigs,JSON.parse('
                               + json.dumps(data) + '))\n')
