(async () => {
  const scene = window.lacesScene
  // Each device picker launch is a separate test. Free Explore calls skip(),
  // which otherwise saves "done" over the wire checkpoint and redirects FTUE
  // into the treehouse. Keep in-run restores without touching the existing save.
  const {load, save} = window.MH
  let intro
  window.MH.load = (key, fallback) => key === 'intro'
    ? (intro === undefined ? fallback : JSON.parse(intro))
    : load(key, fallback)
  window.MH.save = (key, value) => {
    if (key === 'intro') intro = JSON.stringify(value)
    else save(key, value)
  }
  if (scene.mode === 'example') {
    scene.mode = 'scene'
    scene.start = {...START}
    scene.rain = 0
    await new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'sample.js'
      script.onload = resolve
      script.onerror = reject
      document.head.append(script)
    })
    const mouse = window.sampleMouse
    for (const act of ['Idle', 'Talk', 'Walk', 'Run', 'Wave', 'Hop']) {
      mouse.settings[act] = {...labRig.defaults, ...scene.motions[act]?.base, act, who:3}
    }
    scene.liveRigs['Artist Mouse · Ink'] = mouse
    const base = {act:'Idle', dir:0, height:1.65, z:START.z, lines:'Hi there!', target:'',
      reward:1, ask:'Can you pass along a message?', reply:'Thanks for letting me know!', thanks:'You made my day!'}
    scene.actors = [
      {...base, id:'demo-a', name:'Mountain', who:0, x:START.x+1.6, target:'demo-b'},
      {...base, id:'demo-b', name:'Artist Mouse', part:'Artist Mouse · Ink', view:'front', who:3, x:START.x+4.6}
    ]
  }
  for (const a of scene.actors) {
    const bank = scene.motions[a.act]
    a.motion = {...labRig.defaults, fps:a.act==='Run'?24:8,
      ...bank?.base, ...bank?.players?.[a.who], act:a.act, who:a.who, dir:a.dir}
  }
  await window.runLab(scene)
  if (window.lacesDeviceFamily && scene.mode === 'wire') addTutorialRestart()

  function addTutorialRestart() {
    const button = document.createElement('button')
    button.id = 'ftueRestart'
    button.type = 'button'
    button.setAttribute('aria-label', 'Restart tutorial')
    button.innerHTML = `<style>
      #ftueRestart {
        position:fixed;z-index:20;left:max(0px,env(safe-area-inset-left,0px) - 44px);
        bottom:max(0px,env(safe-area-inset-bottom,0px) - 9px);
        width:44px;height:44px;display:grid;place-items:center;border:0;border-radius:50%;padding:0;
        background:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent
      }
      body:has(#debugPanel:not([hidden]),#mapBox.big) #ftueRestart {visibility:hidden}
      #ftueRestart:active svg {opacity:.65}
    </style><svg aria-hidden="true" width="26" height="26" viewBox="0 0 26 26">
      <circle cx="13" cy="13" r="13" fill="#211f1a" fill-opacity=".8"/>
      <path d="M7 7v5h5 M7 12a6.2 6.2 0 1 1 1.5 5" fill="none" stroke="#fff9e9"
        stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`
    for (const type of ['pointerdown','pointerup','touchstart','touchend'])
      button.addEventListener(type, event => event.stopPropagation())
    button.onclick = event => {
      event.stopPropagation()
      button.disabled = true
      // Reload this same start with an empty in-memory intro checkpoint.
      // The Tasks panel's full game reset also erases unrelated story saves.
      location.reload()
    }
    document.body.append(button)

    // Only move out of the corner if the player moved the stick into it.
    const stick = document.getElementById('shoeStick')
    function place() {
      const pad = stick.getBoundingClientRect()
      button.style.translate = ''
      const target = button.getBoundingClientRect()
      // The stick rim has a radius of 55 in its 120-unit SVG.
      const x = pad.left + pad.width/2 - (target.left + target.width/2)
      const y = pad.top + pad.height/2 - (target.top + target.height/2)
      if (pad.width && Math.hypot(x,y) < pad.width * 55/120 + target.width/2)
        button.style.translate = (pad.right + 4 - target.left) + 'px'
    }
    const size = new ResizeObserver(place)
    size.observe(stick)
    size.observe(document.documentElement)
    const motion = new MutationObserver(place)
    motion.observe(stick, {attributes:true, attributeFilter:['style']})
    let finished = false
    MH.onStep(() => {
      // An earlier playtest can already have started the day clock.
      if (!finished && INTRO.stage === 'done' && !INTRO.ftueOn()) {
        finished = true
        size.disconnect()
        motion.disconnect()
        button.remove()
      }
    })
  }
})().catch(error => {
  console.error(error)
  document.body.classList.remove('storyLoading','opening')
  const retry = document.createElement('button')
  retry.textContent = 'Laces could not start. Tap to retry.'
  retry.style = 'position:fixed;inset:0;z-index:2147483647;background:#211f1a;color:#fff9e6;font:600 18px Nunito'
  retry.onclick = () => location.reload()
  document.body.append(retry)
})
