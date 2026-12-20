#!/usr/bin/env python3
"""Shared driver for check_riders.py, capture_riders.py and perf_riders.py: opens a built page in headless Chrome (swiftshader),
steps frames by hand (1/30 s, at most 60 a call). Launch pattern copied from /tmp/map/agent_bird_behave/bdrive.py."""
from playwright.sync_api import sync_playwright  # noqa: F401
LAUNCH = dict(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'])


def session(pw, page, w=640, h=448, scale=1):
    b = pw.chromium.launch(**LAUNCH); pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=scale); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    pg.route('https://cdnjs.cloudflare.com/**', lambda r: r.fulfill(path='/tmp/map/three.min.js', content_type='application/javascript'))
    pg.add_init_script("window.requestAnimationFrame=cb=>{window.__raf=cb;return 1};")
    pg.goto('file://' + page); pg.wait_for_timeout(1500); pg.evaluate("begin()"); pg.evaluate("window.__raf(50)"); pg.wait_for_timeout(900)
    pg.evaluate("window.__raf(80)")
    pg.evaluate("() => { window.__t = 100; window.__step = n => { for (let i = 0; i < n; i++) { __t += 1000 / 30; __raf(__t); } }; }")
    pg.evaluate("document.getElementById('bubble')&&(document.getElementById('bubble').style.visibility='hidden')")
    return b, pg, errs


def run(pg, frames, each=None):
    """step frames, at most 60 a call (swiftshader drops the WebGL context on long calls)"""
    while frames > 0:
        n = min(60, frames); pg.evaluate("__step(%d)" % n); frames -= n
