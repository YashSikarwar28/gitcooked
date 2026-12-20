process.chdir(__dirname + '/dist')
const fs = require('node:fs'),
  assert = require('node:assert/strict'),
  vm = require('node:vm')
const app = fs.readFileSync('app.js', 'utf8')
const { scoreBattle, validHandle, validatePair, activity, dates, analyse } = vm.runInNewContext(
  fs.readFileSync('battle.js', 'utf8') +
    '\n' +
    fs.readFileSync('engine.js', 'utf8') +
    '\n' +
    app.slice(app.indexOf('const dayMs'), app.indexOf('function scriptFor')) +
    '\n({activity,dates,validHandle,validatePair,scoreBattle,analyse:roastEngine.analyse})',
)
assert(validatePair('foo', 'FOO'))
assert(!validatePair('abc-123', 'XYZ'))
for (const s of ['', 'a--b', '-hi', 'hi-', 'a b', 'x/'.repeat(4), 'x'.repeat(40)])
  assert(!validHandle(s))
const inv = analyse([
  { fork: true, forks_count: 777, stargazers_count: 22 },
  { fork: false, name: 'demo', stargazers_count: 5, forks_count: 4 },
])
assert.equal(inv.received, 4)
assert.equal(inv.stars, 5)
assert.equal(inv.forks, 1)
const n = dates().length
const profile = (g, k) => ({
  calendar: g,
  followers: k,
  inventory: { n: k, stars: k, received: k },
})
const left = profile(Array(n).fill(1), 5),
  right = profile(Array(n).fill(0), 20)
const compare = (x, y) => scoreBattle([x, y], activity)
assert.equal(compare(left, left).winner, -1)
assert.equal(compare(left, right).score.join(), '3,4')
assert.equal(compare(right, left).score.join(), '4,3')
assert.equal(compare({ ...right, followers: 0 }, left).score.join(), '3,3')
assert.equal(compare({ ...right, inventory: null }, left).score.join(), '1,3')
assert.equal(compare({}, {}).winner, -2)
assert.equal(compare({ ...right, calendar: null }, left).available, 4)
assert.equal(compare({ ...right, calendar: [null, ...right.calendar.slice(1)] }, left).available, 4)
assert.equal(
  compare({ ...left, inventory: { ...left.inventory, stars: 9999999 } }, left).score.join(),
  '1,0',
)
assert.equal(activity({ calendar: [2, 0, 1, 1, 1, 0, 1, 1] }).streak, 3)
for (let i = 1; i <= 120; i++) {
  const a = profile(
    Array.from({ length: n }, (_, j) => j % i),
    i,
  )
  const b = profile(
    Array.from({ length: n }, (_, j) => j % 7),
    5,
  )
  const x = compare(a, b),
    y = compare(b, a)
  assert.equal(x.score[0], y.score[1])
  assert.equal(x.score[1], y.score[0])
  assert(x.score[0] + x.score[1] <= 7)
}
console.log(
  'Battle scoring, ties, missing stats, streaks, input validation and 120 side swaps passed.',
)
const mixed = analyse([
  {
    name: 'hello-',
    fork: false,
    stargazers_count: 4,
    forks_count: 5,
    language: 'Java',
    description: '',
    archived: true,
    homepage: 'https://example.org',
  },
  {
    name: 'java',
    fork: false,
    stargazers_count: 5,
    forks_count: 3,
    language: 'Java',
    description: 'ok',
    pushed_at: new Date().toISOString(),
  },
  {
    name: 'fork',
    fork: true,
    stargazers_count: 1200,
    forks_count: 80,
    language: 'Rust',
    pushed_at: new Date().toISOString(),
  },
])
assert.equal(mixed.named.name, 'hello-')
assert.equal(mixed.top.name, 'java')
assert.equal(mixed.stars, 9)
assert.equal(mixed.received, 8)
assert.equal(mixed.active, 1)
assert.equal(mixed.showcased, 1)
assert.equal(mixed.language.join(), 'Java,2')
assert.equal(mixed.forks, 1)
assert.equal(mixed.n, 2)
assert.equal(mixed.empty, 1)
assert.equal(mixed.archived, 1)
assert.equal(analyse(null), null)
assert.equal(analyse([]).n, 0)
assert.equal(analyse([{ fork: true }]).n, 0)
assert.equal(activity({ calendar: [3, 4, null, 2, 1] }).streak, 2)
console.log('Profile analysis, language, counts, names, missing days and fork exclusion passed')
