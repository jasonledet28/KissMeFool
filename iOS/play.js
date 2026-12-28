(async () => {
  const scene = window.lacesScene
  for (const a of scene.actors) {
    const bank = scene.motions[a.act]
    a.motion = {...labRig.defaults, fps:a.act==='Run'?24:8,
      ...bank?.base, ...bank?.players?.[a.who], act:a.act, who:a.who, dir:a.dir}
  }
  await window.runLab(scene)
})().catch(error => {
  console.error(error)
  document.body.classList.remove('storyLoading','opening')
  const retry = document.createElement('button')
  retry.textContent = 'Laces could not start. Tap to retry.'
  retry.style = 'position:fixed;inset:0;z-index:2147483647;background:#211f1a;color:#fff9e6;font:600 18px Nunito'
  retry.onclick = () => location.reload()
  document.body.append(retry)
})
