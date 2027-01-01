// The native offline viewer allows local scripts, but using a sibling PNG
// directly taints the canvases used for the 3D characters' pixel reads.
;(() => {
  const pages = new Map()
  window.lacesCastURL = async key => {
    if (!key.startsWith('cast:')) return key
    const match = /^cast:(\d+):(\d+)$/.exec(key)
    if (!match) throw new Error('Invalid cast key')
    const [, page, index] = match
    if (!pages.has(page)) {
      // Share an in-flight request among layers, poses and speaking variants.
      pages.set(page, new Promise((resolve, reject) => {
        const script = document.createElement('script')
        script.src = 'Cast/' + page + '.js'
        script.onload = () => { script.remove(); resolve(script.art) }
        script.onerror = () => { script.remove(); reject(new Error('Missing cast page ' + page)) }
        document.head.append(script)
      }))
    }
    const url = (await pages.get(page))?.[index]
    if (!url) throw new Error('Missing artwork for ' + key)
    return url
  }
})()
