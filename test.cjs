process.chdir(__dirname + '/dist')
const fs = require('node:fs'),
  assert = require('node:assert/strict'),
  vm = require('node:vm')
const app = fs.readFileSync('app.js', 'utf8'),
  engine = fs.readFileSync('engine.js', 'utf8')
const levels = ['Friendly', 'Savage', 'Brutal']
const { write, analyse, repositories, activity, dates, scriptFor, band } = vm.runInNewContext(
  engine +
    '\n' +
    app.slice(app.indexOf('const dayMs'), app.indexOf('function draw')) +
    '\n({...roastEngine,activity,dates,scriptFor})',
  { levels },
)
const repo = (id, s, fork = false) => ({
  name: id === 1 ? 'SQL-' : 'site' + id,
  owner: { id: 1 },
  id,
  stargazers_count: s,
  fork,
  language: 'Java',
  description: '',
})
async function run() {
  let runs = 0
  for (const n of [
    0, 1, 2, 4, 5, 9, 10, 14, 15, 19, 20, 29, 30, 49, 50, 99, 100, 249, 250, 499, 500, 999, 1000,
    9999, 10000,
  ]) {
    const inventory = analyse([repo(1, n), repo(2, 99999, true), repo(3, 0)])
    assert.equal(inventory.stars, n)
    for (const level of levels) {
      for (const calendar of [
        dates().map(() => 0),
        dates().map(() => 1),
        dates().map((d, i) => (i % 4 ? 0 : 7)),
        null,
      ]) {
        const p = { name: 'example', calendar, followers: n, publicCount: 3, inventory },
          a = activity(p)
        const variants = new Set()
        for (let v = 0; v < 4; v++) {
          const out = write(p, a, level, v, scriptFor(p, a, level, v))
          const str = out.lines.join(' ')
          assert(!/undefined|NaN|(^| )0 followers/.test(str), str)
          assert(new Set(out.lines).size === 4)
          if (!v) {
            assert(str.includes(n.toLocaleString('en-US') + ' star'))
            if (n) assert(str.includes(n.toLocaleString('en-US') + ' follower'))
          }
          variants.add(str)
          runs++
        }
        assert.equal(variants.size, 4)
      }
    }
  }
  assert.equal(new Set([5, 10, 15, 20].map(band)).size, 4)
  // Compare the writing itself. Changing just a handle or a number doesn't count.
  const normalize = (line) => line.replace(/[\d,.]+/g, '#').replace(/“[^”]+”/g, 'project')
  const calendar = dates().map((d, i) => (i % 5 ? 1 : 0))
  const report = (p, level = 'Savage', v = 0) => {
    const stats = activity(p)
    return write(p, stats, level, v, scriptFor(p, stats, level, v))
  }
  const same = {
    name: 'same',
    publicCount: 32,
    following: 4,
    calendar,
    inventory: analyse(Array.from({ length: 32 }, (_, i) => repo(i, i === 1 ? 2 : 0))),
  }
  for (const level of levels) {
    const small = report({ ...same, followers: 7 }, level)
    const famous = report({ ...same, followers: 230000, following: 0 }, level)
    assert.notEqual(small.title, famous.title)
    assert.notEqual(small.closing, famous.closing)
    assert.notEqual(normalize(small.lines[0]), normalize(famous.lines[0]))
    const fanbase = { ...same, followers: 60000 }
    const profiles = [
      fanbase,
      { ...fanbase, calendar: calendar.map(() => 0) },
      { ...fanbase, inventory: null, publicCount: 1100 },
      { ...fanbase, calendar: calendar.map(() => 2) },
    ]
    const openings = profiles.map((p) => normalize(report(p, level).lines[0]))
    assert.equal(new Set(openings).size, profiles.length)
    const variants = Array.from({ length: 4 }, (_, v) => report(fanbase, level, v))
    assert.equal(new Set(variants.map((r) => normalize(r.lines[0]))).size, 4)
    assert.equal(new Set(variants.map((r) => r.title)).size, 4)
    for (const p of profiles) {
      const first = report(p, level)
      assert.deepEqual(first, report(p, level))
      assert.equal(new Set(first.lines).size, 4)
      assert(!/NaN|undefined|Infinity/.test(first.lines.join(' ')))
      if (!p.inventory) assert(!/\d+ stars?\b/.test(first.lines.join(' ')))
    }
  }
  const boundaries = [9999, 10000, 50000, 100000, 1000000]
  const headlines = boundaries.map(
    (followers) => report({ ...same, inventory: null, followers }).title,
  )
  assert.equal(new Set(headlines).size, boundaries.length)
  for (const data of [null, calendar.map((x, i) => (i ? 0 : null))]) {
    assert.doesNotMatch(
      report({ ...same, followers: 50000, calendar: data }).lines.join(' '),
      /no visible contributions in six months/i,
    )
  }
  console.log('Audience size, profile contrasts, repeat roasts and missing data passed')
  const user = { id: 1, public_repos: 101 },
    first = Array.from({ length: 100 }, (_, i) => repo(i, 1))
  assert.equal(
    (await repositories(user, async (path) => (path.endsWith('=1') ? first : [repo(100, 1)])))
      .length,
    101,
  )
  assert.equal(await repositories(user, async () => first), null)
  assert.equal(
    await repositories(user, async () => {
      throw Error()
    }),
    null,
  )
  console.log(runs, 'roasts verified, pagination and partial results passed')
}
run()
