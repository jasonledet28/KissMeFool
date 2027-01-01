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
  // Only the native two-finger menu offers a restart. Reloading the same
  // URL resets the in-memory tutorial, leaving saved progress and HUD settings alone.
  if (window.lacesDeviceFamily && scene.mode === 'wire') {
    window.canRestartTutorial = () => INTRO.stage !== 'done' || INTRO.ftueOn()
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
