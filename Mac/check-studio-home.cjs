// No app, user files or network. Drive the overview through its public API
// and the same status callbacks the native host uses.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const source = file => fs.readFileSync(__dirname + '/' + file, 'utf8')
const keys = ['animationReview', 'assetReview', 'collectionReview', 'skateboardReview',
  'developmentReview', 'rigReview', 'castReview']
const byKey = create => Object.fromEntries(keys.map(key => [key, create()]))
const reviews = byKey(() => ({ record: {} }))
const summary = byKey(() => ({ count: 0, record: {}, rounds: [], busy: false, retry: false }))
const catalogs = { collection: new Map(), board: new Map() }
const nodes = {}, local = new Map(), requests = [], visits = []
const get = name => nodes[name] ??= { contains: () => false, children: [], innerHTML: '' }
const words = markup => markup.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
const text = name => words(get(name).innerHTML)
const queue = () => text('hubQueue')
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const notes = name => ({ openNotes: () => visits.push(name + ' notes') })
let badge, timeout
const frame = {
  addEventListener: (name, fn) => { assert.equal(name, 'load'); fn() },
  contentWindow: { postMessage: msg => visits.push(msg.castAction) }
}
const window = {
  studioBadge: n => { badge = n },
  labPage: name => visits.push(name),
  openShopNotes: shop => visits.push(shop + ' notes'),
  openShopItem: (shop, id) => visits.push([shop, id]),
  addEventListener() {}
}
const context = vm.createContext({
  gamePlan:{home:()=>''}, get, esc, window, reviews, page: 'Home', root: {}, area: { querySelector: () => frame },
  localStorage: { getItem: k => local.get(k), setItem: (k, v) => local.set(k, v) },
  project: { name: 'Laces' }, labBuild: 'test', hasOpeningDemo: false,
  config: x => x, rig: () => ({ art: '' }), G: () => '', svg: () => '', P: () => '',
  send: msg => requests.push(Object.keys(msg).join(',')), btn: label => ' ' + label + ' ',
  setTimeout: fn => { timeout = fn }, clearTimeout() {},
  setAssetSection: section => visits.push(section),
  shopReviews: { store: shop => ({ rows: catalogs[shop] }) }, assetAvailable: id => id !== 'removed',
  animationReview: notes('animation'), rigReview: notes('rig'), assetReviews: notes('asset'),
  characterDevelopment: notes('profile')
})
const roster = ['Lace', 'Flip'].map(name => ({ name, changed: [], missing: [], pending: false }))
const team = vm.runInContext(source('agents.js').replace('null/*TEAM_DATA*/', JSON.stringify(roster)) + '\n;teamPanel', context)
team.show = who => visits.push(who)
const home = vm.runInContext(source('studio-home.js') + '\n;studioHome', context)
const filter = label => home.action('hub-filter', label)
const status = () => window.reviewSummaryState(summary)
const route = (action, value, ...expected) => {
  visits.length = 0
  home.action(action, value)
  assert.deepEqual(visits, expected, action + ' ' + value)
}

home.rememberPage('Characters')
home.rememberPage('Feedback Inbox')
assert.match(words(home.home()), /Continue · Characters/)
home.activate()
assert(requests.includes('reviewSummary') && requests.includes('teamStatus'))
assert.match(queue(), /Checking/)
timeout()
assert.match(queue(), /unavailable|reopen/i)
status()
assert.equal(badge, 0)
assert.match(queue(), /Up to date/)
assert.match(text('hubTeam'), /No open questions/)
window.teamStatus({ Lace: { pending: true, changed: ['demo'] }, Flip: { decision: 'Choose a pose' } })
assert.match(text('hubTeam'), /Flip Choose a pose/)
assert.doesNotMatch(text('hubTeam'), /Lace/)
route('hub-person', 'Flip', 'Agents', 'Flip')
window.teamStatus({ Lace: { pending: true }, Flip: { decision: '' } })
assert.match(text('hubTeam'), /No open questions/)

context.page = 'Feedback Inbox'
home.inbox()
assert.match(text('hubHistory'), /No recent rounds/)
filter('Drafts')
assert.match(queue(), /No reviews/)
function round(key, status, record, count) {
  summary[key] = { count, record, retry: status === 'failed', busy: status === 'running', rounds: [
    { id: 'r' + count, label: 'Test', status, updated: '2026-12-12', changed: Object.keys(record) }
  ] }
}
const original = { name: 'Mouse', draftId: 'a', note: 'Try again', frame: 2, fps: 24, lap: 1 }
round('animationReview', 'finished', { pose: original }, 12)
reviews.animationReview.record = { pose: { ...original, vote: 'Like' } }
round('castReview', 'finished', { ghost: { note: 'Smile' } }, 3)
reviews.castReview.record = { ghost: { note: ' Smile ', vote: 'Keep' } }
status()
assert.match(queue(), /No reviews/, 'Re-voting must not resubmit a note')
assert.match(text('hubHistory'), /Animation Review · Round 12.*Mouse.*Finished/)
filter('Ready for review')
assert.match(queue(), /Animation Review/)
assert.match(queue(), /Cast Review/)
route('hub-open', 'animationReview', 'Animation Review', 'animation notes')
home.refresh()
assert.doesNotMatch(queue(), /Animation Review/)
route('hub-notes', 'castReview:r2', 'Cast Review', 'openNotes')
home.refresh()
assert.match(queue(), /Cast Review/, 'Older notes do not mark the latest round seen')
route('hub-notes', 'castReview:r3', 'Cast Review', 'openNotes')
assert.doesNotMatch(queue(), /Cast Review/)
reviews.animationReview.record.pose.frame++
filter('Drafts')
assert.match(queue(), /Animation Review.*1 draft/)
reviews.animationReview.record.pose = { ...original, draftId: 'b' }
reviews.assetReview.record = { image: { reference: 'ref-1' }, removed: { note: 'Skip me' } }
round('developmentReview', 'running', {}, 2)
round('rigReview', 'failed', {}, 4)
catalogs.collection.set('furniture:1', { name: 'Oak chair', edition: 2, group: 'Furniture' })
catalogs.collection.set('toy:2', { name: 'New hat', edition: 1, group: 'Collectibles' })
catalogs.board.set('deck:1', { name: 'Deck', edition: 1, group: 'Deck' })
reviews.collectionReview.record['furniture:1'] = { name: 'Oak chair', edition: 1, note: 'Old', draftId: 'prior' }
reviews.collectionReview.record['toy:2'] = { name: 'Old hat', edition: 1, vote: 'like' }
reviews.skateboardReview.record['deck:1'] = { name: 'Deck', edition: 1, note: 'Legacy note' }
const snapshot = JSON.stringify({ reviews, summary })
status()
assert.match(queue(), /Animation Review.*1 draft/)
assert.doesNotMatch(queue(), /Furniture|Skateboards|Asset Library/)
filter('Needs attention')
assert.match(queue(), /Asset Library.*1 missing note/)
assert.match(queue(), /Rig Review.*Check round/)
assert.equal(badge, 4, 'Animation, missing note, failed rig round and revised items need attention')
route('hub-open', 'assetReview', 'World', 'Asset Library', 'asset notes')
route('hub-open', 'rigReview', 'Rig Review', 'rig notes')
filter('In progress')
assert.match(queue(), /Character Development.*In progress/)
route('hub-notes', 'developmentReview', 'Character Development', 'profile notes')
filter('Ready for review')
assert.match(queue(), /Furniture.*2 revised/)
assert.match(text('hubArt'), /Oak chair/)
route('hub-art', 'collectionReview:furniture:1', 'Furniture', 'Asset Library', ['collection', 'furniture:1'])
route('hub-art', 'collectionReview:toy:2', 'Collectibles', 'Asset Library', ['collection', 'toy:2'])
route('hub-notes', 'collectionReview', 'Furniture', 'Asset Library', 'collection notes')
route('hub-notes', 'skateboardReview', 'Accessories Shop', 'board notes')
assert(requests.every(key => ['reviewSummary', 'teamStatus'].includes(key)), 'Only read-only requests are allowed')
assert.equal(JSON.stringify({ reviews, summary }), snapshot)
console.log('Studio Home · status, explicit decisions, drafts, submissions, filters, notes and artwork passed')
