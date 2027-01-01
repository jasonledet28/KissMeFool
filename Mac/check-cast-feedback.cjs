// Run the embedded cast UI without touching real review files or posting to a host.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const read = name => fs.readFileSync(__dirname + '/' + name, 'utf8')
const source = read('Cast-Review.html').split('<script>')[1].split('</script>')[0]
  .replace('/*CAST*/[]', () => read('cast-review.json'))
  .replace('/*PROP_ART*/', () => read('reader-art.js'))
const nodes = new Map(), sent = [], listeners = {}
class El {
  constructor(tag = 'div') {
    this.tagName = tag.toUpperCase()
    this.style = {}
    this.children = []
    this.classList = { toggle() {} }
    this.value = ''
    this.open = false
  }
  set id(id) { nodes.set(id, this) }
  get lastChild() { return this.children.at(-1) }
  setAttribute(k, v) { this[k] = String(v) }
  removeAttribute(k) { delete this[k] }
  add() {}
  append(...els) { this.children.push(...els) }
  prepend(...els) { this.children.unshift(...els) }
  replaceChildren(...els) { this.children = els }
  focus() { document.activeElement = this }
  showModal() { this.open = true }
  close() { this.open = false }
}
const get = id => {
  if (!nodes.has(id)) nodes.set(id, new El(id === 'notes' ? 'textarea' : 'div'))
  return nodes.get(id)
}
get('holding').value = '-1'
const document = { addEventListener() {}, getElementById: get, createElement: tag => new El(tag) }
const window = {
  parent: { postMessage: msg => sent.push(structuredClone(msg)) },
  addEventListener: (key, fn) => { listeners[key] = fn }, scrollTo() {}
}
const app = vm.runInNewContext(source + `
  ;({search, all(){group='All';nav();filter()}, get selected(){return selected},
      get items(){return items},get record(){return record}})`, {
  document, window, location: { hash: '#notes' }, Image: El, Option: El,
  matchMedia: () => ({ matches: true }), localStorage: { getItem() {}, setItem() {} }
})
const send = data => listeners.message({ source: window.parent, data })
const like = (target = get('focus'), options = {}) =>
  document.onkeydown({ key: 'l', target, preventDefault() {}, ...options })
const notes = get('notes')
const type = text => { notes.value = text; notes.oninput() }
const submit = get('submitRound')
const state = { castAction: 'roundState', references: true, rounds: [], notice: 'Ready' }
send({ castAction: 'loaded', record: {} })
send(state)
assert(get('inbox').open)
like()
assert.deepEqual(Object.keys(app.record), [])
get('inbox').close()
app.all()
app.search.value = 'mouse'
app.search.oninput()
assert(app.items.length > 1)
const [first, second] = app.items
like(notes)
like(undefined, { metaKey: true })
like(undefined, { repeat: true })
assert.deepEqual(Object.keys(app.record), [])
like()
assert.equal(app.record[first.id].vote, 'Like')
assert.equal(get('remaining').textContent, 'Next unrated · ' + (app.items.length - 1))
type('Try another pose')
assert.equal(app.record[first.id].vote, 'Revise')
type('')
assert.equal(app.record[first.id].vote, 'Like')
get('remaining').onclick()
assert.equal(app.selected, second)
get('votes').children[2].onclick()
assert.equal(document.activeElement, notes)
assert.equal(get('hint').hidden, false)
send({ castAction: 'saved', serial: sent.at(-1).serial, ok: true })
assert(submit.disabled)
assert.match(get('roundStatus').textContent, /Add a note/)
type('Check this sleeve')
assert(submit.disabled)
send({ castAction: 'saved', serial: sent.at(-1).serial, ok: true })
assert.equal(get('hint').hidden, true)
assert(!submit.disabled)
assert(!sent.some(m => m.castAction === 'submit'))
submit.onclick()
assert.equal(sent.at(-1).castAction, 'submit')
send({ ...state, rounds: [{ id: '1', label: 'Round 1', record: structuredClone(app.record) }] })
assert.equal(notes.value, '')
assert(submit.disabled)
app.search.value = 'ghost'
app.search.oninput()
send({ castAction: 'openNotes' })
assert(get('inbox').open)
const row = get('inboxList').children.find(el => el.lastChild?.textContent === 'Check this sleeve')
row.onclick()
assert.equal(app.selected, second)
assert(!get('inbox').open)
assert.equal(get('history').lastChild.textContent, 'Check this sleeve')
console.log('Cast feedback OK · filtered Next unrated, L, Revise, autosave, submit, Inbox and history')
