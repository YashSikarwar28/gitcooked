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
