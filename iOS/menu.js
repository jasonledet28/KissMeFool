;(() => {
  const root = document.querySelector('#devicePicker')
  const home = [...root.children]
  const version = document.getElementById('deviceVersion')
  let shortcut = false
  try { shortcut = sessionStorage.getItem('laces.debugShortcut') === '1' } catch {}
  version.setAttribute('aria-label', version.textContent + ', show Debug button in game')
  version.setAttribute('aria-pressed', String(shortcut))
  version.onclick = () => {
    shortcut = !shortcut
    version.setAttribute('aria-pressed', String(shortcut))
    try { sessionStorage.setItem('laces.debugShortcut', shortcut ? '1' : '0') } catch {}
  }
  function add(parent, tag, text) {
    const node = document.createElement(tag)
    if (text) node.textContent = text
    parent.append(node)
    return node
  }
  function row(parent, id, title, detail, steps) {
    const button = add(parent, steps ? 'summary' : 'button')
    const label = add(button, 'span')
    add(label, 'strong', title)
    if (detail) add(label, 'small', detail)
    const icon = add(button, 'b', steps ? steps.length + ' steps' : '▶')
    if (!steps) {
      icon.setAttribute('aria-hidden', 'true')
      button.dataset.start = id
    }
  }
  function more() {
    root.classList.remove('home')
    root.replaceChildren()
    const header = add(root, 'header')
    add(header, 'h1', 'More starts')
    const actions = add(header, 'div')
    const replay = add(actions, 'button', 'Replay intro')
    const back = add(actions, 'button', 'Back')
    back.dataset.back = ''
    back.onclick = () => {
      root.classList.add('home')
      root.replaceChildren(...home)
      root.querySelector('[data-more]').focus()
    }
    replay.onclick = () => {
      back.click()
      playKnockIntro()
    }
    const nav = add(root, 'nav')
    const list = add(root, 'section')
    const tabs = playTabs.filter(tab => tab.groups.length)
    function select(tab) {
      tabs.forEach((item, i) => nav.children[i].setAttribute('aria-pressed', String(tab === item)))
      list.replaceChildren()
      for (const [heading, rows] of tab.groups) {
        add(list, 'h2', heading)
        for (const [id, title, detail] of rows) {
          const steps = playSteps[id]
          if (!steps) row(list, id, title, detail)
          else {
            const group = add(list, 'details')
            row(group, id, title, detail, steps)
            for (const [step, label] of steps) row(group, step ? id + '.' + step : id, label)
          }
        }
      }
      list.scrollTop = 0
    }
    for (const tab of tabs) add(nav, 'button', tab.title).onclick = () => select(tab)
    select(tabs.find(tab => tab.title === 'Scenes') || tabs[0])
    back.focus()
  }
  root.querySelector('[data-more]').onclick = more
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-start]')
    if (button) location.replace('Park.html?start=' + encodeURIComponent(button.dataset.start)
      + (shortcut ? '&debug=1' : ''))
  })
})()
