// Set the world and opening flag before Park builds any scenery.
;(() => {
  const scene = window.lacesScene
  const id = new URLSearchParams(location.search).get('start') || 'wire'
  const tab = playTabs.find(tab => tab.groups.some(([, rows]) => rows.some(([key]) =>
    id === key || playSteps[key]?.some(([step]) => step && id === key + '.' + step))))
  delete scene.activity
  scene.mode = 'wire'
  if (tab && id !== 'wire') {
    if (tab.title === 'Scenes') scene.mode = id
    else {
      scene.mode = 'scene'
      scene.activity = id
    }
  }
  if (scene.mode === 'example') scene.world = {}
  window.labWorld = scene.world
  window.labOpening = scene.mode === 'wire'
})()
