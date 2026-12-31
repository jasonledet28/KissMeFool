"""Run with python3 Mac/QA/seventh-benchmark.py > /tmp/seventh.json.

Use --cuts to stress instant camera reversals instead of held turn inputs.
Mac WebKit only. The iOS exporter needs a saved scene with built-in actors.
Close simulators and other GPU workloads first. No project or save writes.
"""
import argparse
import hashlib
import json
from pathlib import Path
import plistlib
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import time

HERE = Path(__file__).resolve().parent
IOS = HERE.parents[1] / 'iOS'
APP = IOS.parents[1] / 'Scribble Animator.app/Contents'


def check_quiet():
    # Include transitions, when a device can disappear from the booted list.
    # SimulatorTrampoline is a persistent XPC service even with all devices off.
    status = subprocess.run(['pgrep', '-x', 'launchd_sim|simctl|xcodebuild'],
                            stdout=subprocess.DEVNULL).returncode
    if status == 1:
        status = subprocess.run(['pgrep', '-f', r'(^|/| )(ba|z)?sh +[^ ]*Mac/build[.]sh( |$)'],
                                stdout=subprocess.DEVNULL).returncode
    if status == 0:
        raise SystemExit('Simulator or build activity detected. Discarding this run.')
    if status != 1:
        raise SystemExit('Cannot verify simulator activity.')


def prepare(folder, cuts=False):
    subprocess.run([sys.executable, str(IOS/'prepare.py'), str(folder)],
                   check=True, stdout=sys.stderr)
    # Use the unchanged Mac game shell with its normal renderer and controls.
    shutil.copyfile(APP/'Resources/Park.html', folder/'Park.html')
    db, = Path.home().glob('Library/WebKit/com.jasonledet.scribble.animator/'
                           'WebsiteData/Default/**/localstorage.sqlite3')
    with sqlite3.connect(db.as_uri()+'?mode=ro', uri=True) as conn:
        row = conn.execute('SELECT value FROM ItemTable WHERE key=?',
                           ('scribble.game-tools.v1',)).fetchone()
    settings = json.loads(row[0]) if row else {}
    scene = (folder/'scene.js').read_text().split(';\nwindow.labWorld=')[0]
    if not scene.startswith('window.lacesScene=') or not scene.endswith('}'):
        raise ValueError('Unexpected exported scene format')
    script = scene + ';\nwindow.lacesScene.gameTools=' + json.dumps(settings) + ';\n'
    script += 'window.seventhCuts=' + json.dumps(cuts) + ';\n'
    (folder/'route.js').write_text(script + (HERE/'seventh-route.js').read_text())


def benchmark(folder):
    binary = folder/'seventh'
    subprocess.run(['swiftc', '-module-cache-path', str(folder/'cache'),
                    str(HERE/'Seventh.swift'), '-o', str(binary)], check=True)
    check_quiet()
    with (folder/'result.json').open('w+') as output:
        start = time.time()
        proc = subprocess.Popen([str(binary), str(folder)], stdout=output)
        try:
            while proc.poll() is None:
                check_quiet()
                try:
                    proc.wait(timeout=.25)
                except subprocess.TimeoutExpired:
                    pass
            check_quiet()
            if proc.returncode:
                raise SystemExit('WebKit benchmark failed or timed out.')
        finally:
            if proc.poll() is None:
                proc.terminate()
                proc.wait()
        output.seek(0)
        result = json.load(output)
    if not start*1000 <= result['originMs'] <= result['endMs'] <= time.time()*1000:
        raise SystemExit('WebKit and host clock mismatch.')
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cuts', action='store_true', help='Use abrupt camera cuts.')
    args = parser.parse_args()
    check_quiet()
    with tempfile.TemporaryDirectory(prefix='seventh-') as path:
        folder = Path(path)
        info = plistlib.loads((APP/'Info.plist').read_bytes())
        prepare(folder, args.cuts)
        files = ('Park.html', 'runtime.js', 'three.min.js', 'shared-art.js')
        hashes = {f: hashlib.sha256((folder/f).read_bytes()).hexdigest() for f in files}
        result = benchmark(folder)
        if info != plistlib.loads((APP/'Info.plist').read_bytes()) or any(
                hashlib.sha256((APP/'Resources'/f).read_bytes()).hexdigest() != hashes[f]
                for f in files):
            raise SystemExit('Packaged build changed. Discarding this run.')
        json.dump(dict(build=info['CFBundleShortVersionString'], sha256=hashes, **result),
                  sys.stdout)
