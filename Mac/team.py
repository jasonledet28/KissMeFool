"""Project check-ins for Scribble Studio. No network or model calls."""
import argparse
import hashlib
import json
import os
import plistlib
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
    'Lace': ('Scribble Studio Lead', 'Lead Scribble Studio and coordinate the team under Jason’s direction. Own editor workflows, prioritize fixes and check that each build is ready for Jason to review. Work with Pace on gameplay priorities.', 'Pace Pixel Patch Loupe Lady Folio Reel', 'editor navigation studio-home agents catalog runtime shoe-store lucky-laces'),
    'Pace': ('Lead Game Designer', 'Lead the team on rules, systems, mechanics, progression and how play feels. Work with Pixel on player feedback and Quill on story and missions. Guide artists, engineers and sound designers, then tune the game with playtest evidence. Jason has final say.', 'Pixel Quill Lace Joy Patch Swatch Flip Brick Echo Loupe', 'runtime block-story joystick arcade-play lucky-laces'),
    'Lady': ('Business strategy', 'Evaluate pricing, partnerships and the player experience with Scout’s research.', 'Scout Lace Folio Reel', 'shoe-store shop-laces lucky-laces crossing'),
    'Scout': ('Research', 'Check sources, test assumptions and flag gaps before Lady makes a recommendation.', 'Lady Quill', 'lucky-laces crossing shoe-store'),
    'Swatch': ('Art direction', 'Track visual decisions and compare the world, characters and props with approved artwork.', 'Pace Poppy Brick Thread Folio Nib', 'street-art world shared-art'),
    'Nib': ('Illustrator', 'Draw original art for skateboard decks, grip tape, stickers, posters and apparel prints. Work with Swatch on visual direction and Thread on placement. Preserve approved art and check each design at game size.', 'Swatch Thread', 'deck-prints grip-prints shop-skateboards'),
    'Poppy': ('Character design', 'Develop expressive characters and keep their silhouettes and faces true to Cast Review.', 'Swatch Riggs Flip', 'character-creator creator-model human-fittings residents'),
    'Riggs': ('Character rigs', 'Keep reusable parts, pivots, pose overrides and attachments consistent from Parts to Playtest.', 'Poppy Flip Patch', 'parts editor human-fittings live-motion'),
    'Flip': ('Animation', 'Review complete cycles, transitions and foot contact against the original performances. Lead effect timing and motion with Brick.', 'Brick Pace Riggs Poppy Loupe Reel', 'animation parts live-motion rig-review creator-model construction-kit effect-list nest-repair'),
    'Thread': ('Wardrobe', 'Design shoes, laces, socks and outfits that fit in the shop and in motion.', 'Swatch Riggs Brick Nib', 'shop-shoes shop-socks shop-laces shared-footwear socks'),
    'Brick': ('World design', 'Build neighborhoods, streets and interiors that connect naturally at shoe height. Lead effect assets and integration with Flip.', 'Flip Pace Swatch Joy Quill', 'world district street-runtime interiors shoe-store construction-meshes construction-kit effect-list nest-repair'),
    'Quill': ('Story & missions', 'Connect dialogue, characters and quests to the mystery of where the shoes came from.', 'Pace Lace Brick Scout', 'dialogue-shared block-story lucky-laces shoe-memory'),
    'Joy': ('Arcade & games', 'Develop arcade machines, controls, scoring and rewards that fit the neighborhood.', 'Pace Brick Patch Echo', 'arcade-games arcade-room arcade-play arcade-pinball'),
    'Pixel': ('Interface design', 'Make controls, feedback and navigation clear in the game and the standalone tools.', 'Pace Lace Folio Patch Loupe', 'navigation editor design design-editor joystick agents Mac/agents.css'),
    'Echo': ('Sound design', 'Check music, effects, timing and transitions across Sound Studio and gameplay.', 'Pace Joy Quill Patch Reel', 'game-sound sound-editor sound-shared Mac/Studio.m'),
    'Patch': ('Engineering & Performance', 'Fix bugs and keep gameplay, editor data, saves and builds stable. Track frame rate, memory usage and loading times on iPhone and iPad. Optimize 3D scenes and set polygon budgets.', 'Pace Riggs Pixel Loupe Lace', 'runtime editor parts Mac/Studio.m Mac/package.py Mac/Team.h Mac/team.py'),
    'Loupe': ('QA & Playtesting', 'Find and reproduce bugs. Test gameplay, missions and controls. Catch visual and animation regressions, independently verify Patch’s fixes and report untested paths.', 'Pace Patch Pixel Lace Reel', 'runtime editor parts Mac/build.sh'),
    'Reel': ('Video director & editor', 'Direct and edit gameplay trailers, promo videos, App Store previews, social clips and pitch films. Own capture, pacing, titles, sound direction, poster frames and verified exports.', 'Lace Flip Echo Lady Folio Loupe', 'iOS/Menu.html knock-intro runtime game-sound'),
    'Folio': ('Web & Portfolio Design', 'Design Jason’s websites and portfolio. Own site structure, typography, responsive layouts, accessibility and case studies. Show the decisions behind each project and support claims with real examples. Jason approves publication.', 'Pixel Swatch Lace Lady Scout Reel', 'runtime shoe-store lucky-laces character-creator')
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
    for key in (('finding', 'next', 'decision') if data.get('decision') else ('finding', 'next')):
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


def snapshot(only=None):
    stamp = lru_cache(None)(digest)
    people = []
    for name, (title, brief, partners, files) in ROLES.items():
        if only and name != only:
            continue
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
        people.append(dict(name=name, role=title, brief=brief, partners=partners.split(), decision=row.get('decision',''),
                           read=list(docs), watch=watch, changed=changed, missing=missing,
                           **{s: row[s] for s in ('build', 'date', 'finding', 'next')}))
    return people


def check(name):
    print('Working source', version(MAC/'Info.plist'), '· Installed app', installed() or 'not available')
    # A named check only reads that specialist's documents and watched files.
    people = snapshot(name)
    for row in people:
        print(row['name'], '· Last review', row['date'], '· Build', row['build'])
        if name:
            print(row['brief'], 'Partners:', ', '.join(row['partners']))
            print(row['finding'], '\nNext:', row['next'])
            print('Read the applicable guides and check these sources again:')
        for key in row['read'] + row['watch']:
            state = 'Unavailable' if key in row['missing'] else 'Changed' if key in row['changed'] else ''
            if name or state:
                print(' ', state, key)
    if name:
        print('Check any other project documents relevant to this assignment.')
    print('Check recent feedback, current saved data and the actual build before advising. Check only. No records changed.')


def handoff_reminder(name):
    print((name or 'Team') + ' · ChatGPT only. Delegates report to the chat lead. '
          'Lead: report blockers promptly, use question or permission controls for decisions, '
          'and finish the chat turn with the verified result and where to review it when done.')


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
        print('Saved', args.name, 'review. No notification sent by this command.')
    else:
        check(args.name)
    handoff_reminder(args.name)
