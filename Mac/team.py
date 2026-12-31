"""Project check-ins for Scribble Lab. No network or model calls."""
import argparse
import hashlib
import json
import os
import plistlib
import subprocess
import tempfile
from datetime import datetime
from pathlib import Path
from functools import lru_cache

MAC = Path(__file__).resolve().parent
REPO = MAC.parent
ROOT = REPO.parent
RECORDS = MAC / 'Agents'

# Keep in the order of the studio directory. Paths without a slash are Mac scripts.
ROLES = {
    'Lace': ('Product lead', 'Prioritize issues, coordinate fixes and decide when a build is ready for Jason’s review. Check how the story, tools and game fit together.', 'Lady Pixel Patch Loupe', 'runtime editor shoe-store lucky-laces'),
    'Lady': ('Business strategy', 'Evaluate pricing, partnerships and the player experience with Scout’s research.', 'Scout Lace Folio', 'shoe-store shop-laces lucky-laces crossing'),
    'Scout': ('Research', 'Check sources, test assumptions and flag gaps before Lady makes a recommendation.', 'Lady Quill', 'lucky-laces crossing shoe-store'),
    'Swatch': ('Art direction', 'Track visual decisions and compare the world, characters and props with approved artwork.', 'Poppy Brick Thread', 'street-art world shared-art'),
    'Poppy': ('Character design', 'Develop expressive characters and keep their silhouettes and faces true to Cast Review.', 'Swatch Riggs Flip', 'character-creator creator-model human-fittings residents'),
    'Riggs': ('Character rigs', 'Keep reusable parts, pivots, pose overrides and attachments consistent from Parts to Playtest.', 'Poppy Flip Patch', 'parts editor human-fittings live-motion'),
    'Flip': ('Animation', 'Review complete cycles, transitions and foot contact against the original performances.', 'Riggs Poppy Loupe', 'animation parts live-motion rig-review creator-model'),
    'Thread': ('Wardrobe', 'Design shoes, laces, socks and outfits that fit in the shop and in motion.', 'Swatch Riggs Brick', 'shop-shoes shop-socks shop-laces shared-footwear socks'),
    'Brick': ('World design', 'Build neighborhoods, streets and interiors that connect naturally at shoe height.', 'Swatch Joy Quill', 'world district street-runtime interiors shoe-store'),
    'Quill': ('Story & missions', 'Connect dialogue, characters and quests to the mystery of where the shoes came from.', 'Lace Brick Scout', 'dialogue-shared block-story lucky-laces shoe-memory'),
    'Joy': ('Arcade & games', 'Develop arcade machines, controls, scoring and rewards that fit the neighborhood.', 'Brick Patch Echo', 'arcade-games arcade-room arcade-play arcade-pinball'),
    'Pixel': ('Interface design', 'Make controls, feedback and navigation clear in the game and the standalone tools.', 'Lace Patch Loupe', 'navigation editor design design-editor joystick agents Mac/agents.css'),
    'Echo': ('Sound design', 'Check music, effects, timing and transitions across Sound Studio and gameplay.', 'Joy Quill Patch', 'game-sound sound-editor sound-shared Mac/Studio.m'),
    'Patch': ('Engineering & Performance', 'Fix bugs and keep gameplay, editor data, saves and builds stable. Track frame rate, memory usage and loading times on iPhone and iPad. Optimize 3D scenes and set polygon budgets.', 'Riggs Pixel Loupe Lace', 'runtime editor parts Mac/Studio.m Mac/package.py Mac/Team.h Mac/team.py'),
    'Loupe': ('QA & Playtesting', 'Find and reproduce bugs. Test gameplay, missions and controls. Catch visual and animation regressions, independently verify Patch’s fixes and report untested paths.', 'Patch Pixel Lace', 'runtime editor parts Mac/build.sh'),
    'Folio': ('Portfolio', 'Connect case studies and demonstrations to what players can actually do in the current build.', 'Lady Scout Lace', 'runtime shoe-store lucky-laces character-creator')
}

GUIDES = set('AGENTS ART_DIRECTION BUSINESS CHARACTER_STANDARDS CUT_SCENE_FOR_LATER FEEDBACK_LOG GAMEPLAY_STANDARDS Milestone-1-Quality PORTFOLIO_WEBSITE QA_CHECKLIST Scribble-Art-Direction Scribble-Traffic UX_STANDARDS'.split())
ALIAS = {'parts': 'Character Parts.html', 'animation': 'Animation-Lab.html'}


def source(path):
    return 'Laces/' + ALIAS.get(path, path if '/' in path else 'Mac/'+path+'.js')


def at(path):
    return REPO / path[6:] if path.startswith('Laces/') else ROOT / path


def valid_doc(path):
    if not isinstance(path, str) or not path.endswith('.md') or '..' in path or '\\' in path:
        return False
    if path[:-3] in GUIDES:
        return not at(path).is_symlink()
    return (path.startswith(('Laces/docs/', 'Laces/Mac/', 'Laces/environment/')) or path in ('Laces/README.md', 'Laces/SKATEBOARD.md')) and REPO in at(path).resolve().parents


def digest(path):
    try:
        return hashlib.sha256(at(path).read_bytes()).hexdigest()
    except OSError:
        return None


def version(path):
    try:
        return plistlib.loads(path.read_bytes())['CFBundleShortVersionString']
    except (OSError, ValueError, KeyError, plistlib.InvalidFileException):
        return None


def installed():
    return version(ROOT / 'Scribble Animator.app/Contents/Info.plist')


def record(name, data, build=None):
    read = data.get('read')
    if not isinstance(read, list) or 'AGENTS.md' not in read or not all(valid_doc(s) for s in read):
        raise ValueError('List only project Markdown paths actually read, including AGENTS.md')
    row = {'build': build or installed(), 'date': datetime.now().astimezone().isoformat(timespec='seconds')}
    for key in ('finding', 'next'):
        value = data[key].strip()
        if not 1 <= len(value) <= 320 or any(x in value for x in ['\n', '/Users/', '://', '/tmp/']):
            raise ValueError('Use a short, public-safe sentence for '+key)
        row[key] = value
    for group, files in [('read', read), ('watch', map(source, ROLES[name][3].split()))]:
        row[group] = {}
        for path in files:
            stamp = digest(path)
            if not stamp:
                raise ValueError('Cannot confirm '+path)
            row[group][path] = stamp
    target = RECORDS / (name+'.json')
    with tempfile.NamedTemporaryFile(mode='w', dir=RECORDS, delete=False) as fp:
        json.dump(row, fp, ensure_ascii=False, indent=2)
        fp.write('\n')
    os.chmod(fp.name, 0o644)
    os.replace(fp.name, target)


def snapshot():
    stamp = lru_cache(None)(digest)
    people = []
    for name, (title, brief, partners, files) in ROLES.items():
        path = RECORDS / (name+'.json')
        row = json.loads(path.read_text())
        docs = row['read']
        if not all(valid_doc(s) for s in docs) or 'AGENTS.md' not in docs:
            raise ValueError('Check document names for '+name)
        watch = [source(f) for f in files.split()]
        paths = {key: docs[key] for key in docs}
        paths.update({key: row['watch'].get(key) for key in watch})
        changed = [s for s, old in paths.items() if stamp(s) and stamp(s) != old]
        missing = [s for s in paths if not stamp(s)]
        people.append(dict(name=name, role=title, brief=brief, partners=partners.split(),
                           read=list(docs), watch=watch, changed=changed, missing=missing,
                           **{s: row[s] for s in ('build', 'date', 'finding', 'next')}))
    return people


def check(name):
    print('Working source', version(MAC/'Info.plist'), '· Installed app', installed() or 'not available')
    if (REPO/'.git').exists():
        subprocess.run(['git', 'log', '-1', '--oneline'], cwd=REPO, check=False)
        subprocess.run(['git', 'status', '--short', '--untracked-files=no'], cwd=REPO, check=False)
    people = snapshot()
    for row in people:
        if name and row['name'] != name:
            continue
        print(row['name'], '· Last review', row['date'], '· Build', row['build'])
        if name:
            print(row['brief'], 'Partners:', ', '.join(row['partners']))
            print(row['finding'], '\nNext:', row['next'])
            print('Read the applicable guides and check these sources again:')
        for key in row['read'] + row['watch']:
            state = 'Unavailable' if key in row['missing'] else 'Changed' if key in row['changed'] else ''
            if name or state:
                print(' ', state, key)
    # Discover new candidates without publishing names or bodies in the app.
    known = {p for r in people for p in r['read'] if not name or r['name'] == name}
    others = [p.name for p in ROOT.glob('*.md') if p.name not in known]
    others += ['Laces/'+str(p.relative_to(REPO)) for p in REPO.glob('docs/**/*.md') if 'Laces/'+str(p.relative_to(REPO)) not in known]
    print('Screen other documents for relevance:', ', '.join(sorted(others)))
    print('Check recent feedback, current saved data and the actual build before advising. Check only. No records changed.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=['check', 'record'])
    parser.add_argument('name', nargs='?', type=str.title, choices=ROLES)
    parser.add_argument('file', nargs='?', type=Path)
    args = parser.parse_args()
    if args.action == 'record':
        if not args.name or not args.file:
            parser.error('record requires a name and a JSON file')
        record(args.name, json.loads(args.file.read_text()))
        print('Saved', args.name, 'review.')
    else:
        check(args.name)
