const $ = (s) => document.querySelector(s),
  canvas = $('canvas'),
  ctx = canvas.getContext('2d')
const levels = ['Friendly', 'Savage', 'Brutal'],
  art = new Image()
art.src = 'review.webp'
let current,
  request = 0,
  timer
const show = (msg) => {
  clearTimeout(timer)
  $('#notice').textContent = msg
  timer = setTimeout(() => ($('#notice').textContent = ''), 3000)
}
$('#up').onclick = () =>
  window.scrollTo({
    top: 0,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  })
$('#help').onclick = () => $('dialog').showModal()
$('#close').onclick = () => $('dialog').close()
$('dialog a').onclick = () => $('dialog').close()
const sample = {
  name: 'demo-dev',
  year: 2021,
  demo: true,
  followers: 15,
  following: 63,
  publicCount: 14,
  inventory: {
    n: 11,
    forks: 3,
    top: { name: 'todo-final', stargazers_count: 8 },
    stars: 10,
    named: { name: 'todo-final' },
    empty: 6,
    archived: 2,
    language: ['JavaScript', 7],
  },
}
async function github(name) {
  const base = 'https://api.github.com/users/' + encodeURIComponent(name)
  async function read(path) {
    const res = await fetch(base + path, { signal: AbortSignal.timeout(12000) })
    if (!res.ok)
      throw Error(
        res.status === 404
          ? 'No public profile found. Check the username.'
          : res.status === 403 || res.status === 429
            ? 'GitHub’s request limit was reached. Try later or open Sample roast.'
            : 'GitHub is unavailable. Try again shortly.',
      )
    return res.json()
  }
  const user = await read('').catch((e) => {
    if (e.name === 'TimeoutError' || e.name === 'TypeError') return read('')
    throw e
  })
  if (user.type !== 'User')
    throw Error('Enter a personal GitHub account rather than an organization.')
  const inventory = roastEngine.repositories(user, read).then(roastEngine.analyse)
  const calendar = await contributionDays(user.login).catch(() => null)
  const events = calendar ? null : await read('/events/public?per_page=100').catch(() => null)
  return {
    id: user.id,
    bio: Boolean(user.bio?.trim()),
    name: user.login,
    avatar: user.avatar_url,
    year: user.created_at.slice(0, 4),
    joined: user.created_at.slice(0, 10),
    calendar,
    events,
    inventory: await inventory,
    followers: user.followers,
    following: user.following,
    publicCount: user.public_repos,
  }
}
const dayMs = 86400000
function dates() {
  const d = new Date(),
    end = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  const month = d.getUTCMonth() - 6,
    year = d.getUTCFullYear()
  const start =
    Date.UTC(
      year,
      month,
      Math.min(d.getUTCDate(), new Date(Date.UTC(year, month + 1, 0)).getUTCDate()),
    ) + dayMs
  return Array.from({ length: (end - start) / dayMs + 1 }, (_, i) =>
    new Date(start + i * dayMs).toISOString().slice(0, 10),
  )
}
async function contributionDays(login) {
  const res = await fetch(
    'https://github-contributions-api.jogruber.de/v4/' + encodeURIComponent(login) + '?y=last',
    { signal: AbortSignal.timeout(8500) },
  )
  if (!res.ok) return null
  const records = (await res.json()).contributions
  const byDate = new Map(
    records.filter((d) => Number.isInteger(d.count) && d.count >= 0).map((d) => [d.date, d.count]),
  )
  const range = dates(),
    values = range.map((d) => byDate.get(d) ?? null)
  return values.filter((n) => n != null).length >= range.length - 3 ? values : null
}
function activity(p) {
  const range = dates()
  let grid = p.calendar
  if (p.demo)
    grid = range.map((d, i) =>
      i >= 107 && i <= 115
        ? 3
        : i % 17 === 0 || i % 17 === 16 || i === 106 || i === 116
          ? 0
          : (i * 23) % 41 < (i % 51 < 20 ? 32 : 14)
            ? 1 + ((i * 31) % 9)
            : 0,
    )
  if (grid && p.joined) grid = grid.map((n, i) => (range[i] < p.joined ? null : n))
  if (!grid) {
    const events = Array(28).fill(0)
    for (const e of p.events || []) {
      const idx = range.indexOf(e.created_at.slice(0, 10)) - range.length + 28
      if (idx >= 0) events[idx]++
    }
    const days = events.filter(Boolean).length
    return {
      grid: events,
      days,
      label: 'Recent public activity',
      line: p.events
        ? days + ' active days in the latest public events'
        : 'Public activity unavailable',
      fallback: true,
    }
  }
  let streak = 0,
    run = 0,
    total = 0,
    days = 0,
    peak = 0
  for (const n of grid) {
    if (n > 0) {
      days++
      total += n
      peak = Math.max(peak, n)
      run++
      streak = Math.max(run, streak)
    } else run = 0
  }
  return {
    grid,
    range,
    peak,
    days,
    total,
    streak,
    label: 'Last 6 months',
    line:
      total.toLocaleString('en-US') +
      ' contributions   ·   ' +
      days +
      ' active days   ·   ' +
      streak +
      '-day best streak',
  }
}
// Each angle uses a measured fact. Never turn missing days into a break.
function scriptFor(p, a, level, version) {
  const tone = levels.indexOf(level)
  const pick = (...lines) => lines[tone]
  if (a.fallback || !a.days) {
    const missing = a.fallback && !p.events
    return {
      title: pick('A little mystery', 'The invisible developer', '404: Roast not found'),
      lines: [
        missing
          ? 'The calendar and recent activity feed both called in sick. I’m roasting the outage, not your work.'
          : a.fallback
            ? 'The six-month calendar is unavailable. The recent public feed shows activity on ' +
              a.days +
              ' days in the last 28. That’s a trailer, not the whole film.'
            : 'No contributions were visible in the available calendar. Private work gets to keep its secrets.',
        pick(
          'You’ve left plenty of room for a dramatic entrance. Even the little squares are holding their breath.',
          'Your public graph has the storytelling instincts of a redacted document. I brought a highlighter for this.',
          'I brought a flamethrower to a blank spreadsheet. Congratulations, even the evidence has opted out of this meeting.',
        ),
        version % 2
          ? 'Your next visible contribution could be the entire plot twist.'
          : 'The jury would like to see one tiny green square before it reconvenes.',
      ],
    }
  }
  const { grid, range, days, total, streak, peak } = a
  const weekday = Array(7).fill(0),
    months = new Map()
  let gap = 0,
    rest = 0
  grid.forEach((n, i) => {
    if (n > 0) {
      weekday[new Date(range[i]).getUTCDay()] += n
      const month = range[i].slice(0, 7)
      months.set(month, (months.get(month) || 0) + n)
    }
    rest = n === 0 ? rest + 1 : 0
    gap = Math.max(rest, gap)
  })
  const [month, high] = [...months].sort((a, b) => b[1] - a[1])[0]
  const date = (s, opts) => new Date(s).toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' })
  const topDay = date(range[grid.indexOf(peak)], { month: 'short', day: 'numeric' })
  const topMonth = date(month + '-01', { month: 'long' })
  const day = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
    weekday.indexOf(Math.max(...weekday))
  ]
  const active = Math.round((days * 100) / grid.filter((n) => n !== null).length)
  const run = streak + ' day' + (streak === 1 ? '' : 's')
  const busy = active >= 70
  const title = busy
    ? pick(
        'A calendar with a work ethic',
        'Your laptop needs a union',
        'Please git checkout daylight',
      )
    : active < 25
      ? pick('The surprise guest', 'A limited series', 'Available by appointment')
      : pick(
          'The comeback specialist',
          'Consistency sold separately',
          'A situationship with GitHub',
        )
  const fact = (n, s) => n.toLocaleString('en-US') + ' ' + s + (n === 1 ? '' : 's')
  const opening = pick(
    'You showed up on ' +
      active +
      '% of the days we could see. ' +
      (busy
        ? 'That’s a lovely habit. Give the refresh button a day off, too.'
        : 'It’s like a little digital garden. Some of the plants are just taking their time.'),
    days === grid.filter((n) => n !== null).length
      ? 'Every single day. At this point GitHub should be paying rent.'
      : 'You were active on ' +
          active +
          '% of visible days. ' +
          (busy
            ? 'Your laptop sees you more often than your friends do.'
            : 'You and consistency clearly agreed to see other people.'),
    days === grid.filter((n) => n !== null).length
      ? 'Every day is filled in. The streak owns the laptop now. You just keep it charged.'
      : 'You showed up on ' +
          active +
          '% of visible days. ' +
          (busy
            ? 'Your graph looks like a CAPTCHA asking me to select every square that needs a holiday.'
            : 'I’ve seen more predictable release schedules from a broken vending machine.'),
  )
  const burst =
    'On ' +
    topDay +
    ' you logged ' +
    fact(peak, 'contribution') +
    '. ' +
    pick(
      'Whatever was in that cup of tea, please write down the recipe.',
      peak > 4
        ? 'Did the deadline finally learn how to ring your doorbell?'
        : 'A personal best is a personal best. We can hold the entire awards ceremony in a tooltip.',
      peak > 4
        ? 'I can practically hear the submission portal counting down from ten.'
        : 'The graph turned up the contrast just to make that look dramatic.',
    )
  const streakLine =
    'Your best streak was ' +
    run +
    '. ' +
    (streak >= 21
      ? pick(
          'At this point the calendar probably waves when you log in.',
          'If you miss a day, does GitHub send a search party?',
          'Blink twice if the green squares are holding you hostage.',
        )
      : pick(
          'A little run of green squares. Like a fitness tracker, but you get to sit down.',
          'I’ve had browser tabs stay open longer than that. One of them was the documentation.',
          streak < 7
            ? 'Even a seven-day free trial has more commitment.'
            : 'Even a 30-day free trial has more commitment.',
        ))
  const quiet = gap
    ? 'Your longest quiet stretch was ' +
      fact(gap, 'day') +
      '. ' +
      (gap < 3
        ? pick(
            'A tiny breather between builds.',
            'Was that planned downtime or did the Wi-Fi blink?',
            'Your idea of a holiday is a slightly longer lunch.',
          )
        : pick(
            'I’m choosing to believe you were out collecting ideas.',
            'That’s a generous amount of time to think of the next commit message.',
            'You left the graph on read. Even the empty squares started looking for a replacement.',
          ))
    : 'No blank days in the available data. ' +
      pick(
        'You really do like colouring inside the lines.',
        'You can turn off the attendance tracker now.',
        'Congratulations on turning a hobby into a timesheet.',
      )
  const weekly =
    day +
    ' led the week with ' +
    fact(Math.max(...weekday), 'contribution') +
    '. ' +
    pick(
      'You found a favourite day. The others are trying to be supportive.',
      'The other six days would like to thank ' + day + ' for carrying the group project.',
      'Six other days on the team and somehow ' + day + ' still gets stuck doing the presentation.',
    )
  const monthly =
    topMonth +
    ' took first place with ' +
    fact(high, 'contribution') +
    '. ' +
    pick(
      'Nice work. Now tell the other months where you hid the good coffee.',
      'Was there a seasonal discount on the push button?',
      'Put ' + topMonth + ' on the payroll. The rest of the calendar is upper management.',
    )
  const closing = pick(
    'Keep the good days. The graph can survive a little white space.',
    'The graph is a diary. Unfortunately for you, I can read.',
    'Your activity log has been entered into evidence. Your keyboard has requested a lawyer.',
  )
  const encore = [
    pick(
      'Your calendar is ' + active + '% booked. I hope you scheduled a snack break.',
      'At ' +
        active +
        '% activity, your graph looks like a seating chart for a meeting that could have been an email.',
      'You filled ' +
        active +
        '% of the calendar and somehow the empty squares still have speaking roles.',
    ),
    fact(peak, 'contribution') +
      ' on ' +
      topDay +
      '. ' +
      pick(
        'Someone had their favourite playlist on.',
        'I’d like to interview the cup of coffee behind this performance.',
        'Was the keyboard on fire or were you paying for Wi-Fi by the minute?',
      ),
    'You made it ' +
      run +
      ' in a row. ' +
      pick(
        'That deserves a tiny medal and a very large snack.',
        'Your graph got a sequel before most side projects get a README.',
        'I hope you took a screenshot. That’s your attendance certificate.',
      ),
    pick(
      'If your calendar had a favourite child, it would be ',
      'The employee of the month award goes to ',
      'Management has decided to outsource the entire sprint to ',
    ) +
      day +
      '. ' +
      fact(Math.max(...weekday), 'contribution') +
      ' across the six-month window.',
  ]
  const sets = [
    [opening, burst, streakLine, weekly],
    [monthly, quiet, encore[3], encore[1]],
    [encore[2], weekly, encore[0], burst],
    [encore[1], monthly, quiet, streakLine],
  ]
  return { title, lines: sets[version % sets.length], closing }
}
function draw(p, level, version, avatar) {
  const c = ctx,
    a = activity(p),
    roast = roastEngine.write(p, a, level, version, scriptFor(p, a, level, version))
  const orange = '#f04b08',
    ink = '#100c08',
    cream = '#fff6e6'
  const num = (n) => n.toLocaleString('en-US')
  const stats = a.fallback
    ? []
    : [
        [a.total, 'Contributions'],
        [a.days, 'Active days'],
        [a.streak + 'd', 'Best streak'],
        [a.peak, 'Peak day'],
      ]
  const accessible = []
  const width = 712
  c.font = '400 25px Inter'
  function splitWords(v) {
    const lines = []
    let line = ''
    for (const word of v.split(' ')) {
      if (line && c.measureText(line + ' ' + word).width > width) {
        lines.push(line)
        line = ''
      }
      line += (line ? ' ' : '') + word
    }
    return [...lines, line]
  }
  const paragraphs = roast.lines.map(splitWords)
  const base = a.fallback ? 620 : 720
  const height =
    base +
    165 +
    paragraphs.reduce((s, lines) => s + lines.length * 34 + 26, 0) +
    (roast.closing ? 118 : 60)
  canvas.height = height * 2
  c.setTransform(2, 0, 0, 2, 0, 0)
  c.clearRect(0, 0, 800, height)
  function box(x, y, w, h, color, rad = 0, stroke = false) {
    c.beginPath()
    c.roundRect(x, y, w, h, rad)
    c.fillStyle = color
    c.fill()
    if (stroke) {
      c.lineWidth = 4
      c.strokeStyle = ink
      c.stroke()
    }
  }
  function text(v, x, y, size, max = 740, color = ink, weight = 700, align = 'left', mono = false) {
    v = String(v)
    accessible.push(v)
    c.fillStyle = color
    c.textAlign = align
    do {
      c.font = weight + ' ' + size + 'px ' + (mono ? 'monospace' : 'Inter')
      size -= 0.5
    } while (c.measureText(v).width > max && size > 10)
    c.fillText(v, x, y, max)
  }
  box(3, 3, 794, height - 6, cream, 22, true)
  text(
    'GITCOOKED  /  ' + (p.demo ? 'SAMPLE REPORT' : 'PUBLIC PROFILE'),
    32,
    48,
    17,
    460,
    ink,
    700,
    'left',
    true,
  )
  box(623, 18, 145, 43, orange, 24, true)
  text(level, 695, 47, 22, 124, 'white', 700, 'center')
  text('Your GitHub Roast Report', 30, 126, 69, 684)
  box(372, 136, 151, 6, orange, 4)
  c.save()
  c.globalCompositeOperation = 'multiply'
  c.save()
  c.filter = 'brightness(1.15)'
  c.beginPath()
  c.moveTo(613, 194)
  c.lineTo(676, 194)
  c.lineTo(676, 143)
  c.lineTo(768, 143)
  c.lineTo(768, 280)
  c.lineTo(613, 280)
  c.closePath()
  c.clip()
  c.drawImage(art, 750, 250, 231, 208, 613, 143, 149, 134)
  c.restore()
  c.globalCompositeOperation = 'source-over'
  if (avatar) {
    c.save()
    c.beginPath()
    c.arc(94, 214, 57, 0, 7)
    c.clip()
    c.drawImage(avatar, 37, 157, 114, 114)
    c.restore()
  } else if (p.demo) c.drawImage(art, 43, 269, 181, 181, 34, 154, 120, 120)
  else {
    box(34, 155, 116, 116, orange, 58)
    text(p.name[0].toUpperCase(), 92, 235, 62, 86, 'white', 700, 'center')
  }
  c.restore()
  text('@' + p.name, 174, 212, 44, 408)
  text('Joined ' + p.year, 175, 250, 21, 300, ink, 400, 'left', true)
  box(31, 291, 738, 2, ink)
  stats.forEach(([v, l], i) => {
    const x = 124 + i * 184
    if (i) box(x - 92, 310, 1.5, 75, ink)
    text(num(v), x, 350, 45, 162, ink, 700, 'center')
    text(l, x, 378, 19, 172, ink, 400, 'center')
  })
  c.save()
  if (a.fallback) c.translate(0, -90)
  box(31, 403, 738, 2, ink)
  text('Contribution activity', 32, 450, 30, 433)
  text(a.label, 766, 447, 18, 255, ink, 400, 'right')
  if (!a.fallback) {
    const offset = new Date(a.range[0]).getUTCDay()
    const cols = Math.ceil((a.grid.length + offset) / 7),
      step = 690 / cols
    for (const [i, d] of a.range.entries()) {
      const col = Math.floor((i + offset) / 7),
        row = (i + offset) % 7
      const x = 76 + step * col,
        n = a.grid[i]
      if (d.endsWith('-01') && col < cols - 1)
        text(
          new Date(d).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }),
          x,
          484,
          16,
          54,
        )
      const color =
        n == null
          ? '#c7c3bd'
          : n === 0
            ? '#f2e3ce'
            : ['#ffc67f', '#ff983e', '#fd5d09', '#c93700'][
                Math.min(3, Math.floor(Math.sqrt(n / a.peak) * 4))
              ]
      box(x, 496 + row * 24, step - 4, 20, color, 4)
    }
    ;['Mon', 'Wed', 'Fri'].forEach((l, i) => text(l, 31, 535 + i * 48, 14, 39))
    text('Less', 523, 688, 14, 42)
    ;['#f2e3ce', '#ffc67f', '#ff983e', '#fd5d09', '#c93700'].forEach((col, i) =>
      box(564 + i * 28, 674, 22, 16, col, 3),
    )
    text('More', 713, 688, 14, 45)
    text(
      a.range[0] + ' to ' + a.range.at(-1) + (a.grid.includes(null) ? '  ·  Grey = no data' : ''),
      33,
      688,
      15,
      460,
      ink,
      400,
    )
  } else {
    text('Six-month graph unavailable', 32, 501, 23, 700)
    a.grid.forEach((n, i) =>
      box(
        34 + i * 26.2,
        525,
        23,
        75,
        ['#f3dfc6', '#ffc571', '#ff973a', '#fe650e', '#c63900'][Math.min(4, n)],
        3,
      ),
    )
    text(
      'Last 28 days · Up to 100 recent public events · Oldest to newest',
      34,
      641,
      18,
      720,
      ink,
      400,
    )
  }
  c.restore()
  if (a.fallback) text(a.line, 34, 592, 18, 720, ink, 400)
  let y = base
  box(31, y, 738, 2, ink)
  text('THE ROAST', 34, y + 40, 19, 350, orange, 700, 'left', true)
  text(roast.title, 31, y + 99, 46, 738)
  box(34, y + 115, 143, 6, orange, 3)
  y += 165
  for (const lines of paragraphs) {
    box(34, y - 19, 5, lines.length * 34 - 8, orange, 2)
    for (const l of lines) {
      text(l, 51, y, 25, width, ink, 400)
      y += 34
    }
    y += 26
  }
  if (roast.closing) {
    box(28, y - 13, 744, 81, '#ffdfb7', 16)
    c.save()
    c.globalCompositeOperation = 'multiply'
    c.filter = 'brightness(1.27)'
    c.drawImage(art, 47, 1370, 161, 129, 36, y - 6, 82, 66)
    c.restore()
    text(roast.closing, 127, y + 35, 22, 625)
  }
  text(
    'GitCooked   /   ' + (p.demo ? 'Illustrative data' : 'Public activity') + '   /   Just for fun',
    400,
    height - 19,
    15,
    718,
    ink,
    400,
    'center',
  )
  $('#reading').replaceChildren(
    ...[roast.title, ...roast.lines, roast.closing].filter(Boolean).map((line, i) => {
      const el = document.createElement(i ? 'p' : 'h2')
      el.textContent = line
      return el
    }),
  )
  $('#reading').hidden = true
  $('#read').textContent = 'Read as text'
  for (const button of document.querySelectorAll('.tones div button'))
    button.setAttribute('aria-pressed', String(button.textContent === level))
  $('#summary').textContent = accessible.join(' · ')
  canvas.setAttribute('aria-describedby', 'summary')
}
const cache = new Map()

function expression() {
  const level = $('#lookup').heat.value
  $('.scene').setAttribute('aria-label', level + ' flame roasting a laptop over a campfire')
  $('#example').href = $('dialog a').href = '#sample/' + level
}
$('#lookup').onchange = expression
$('#lookup').oninput = () => {
  if (!$('#roast').disabled) $('#status').textContent = ''
}
expression()
function setupMode(battle) {
  $('#home').classList.toggle('dueling', battle)
  $('#titleSolo').hidden = battle
  $('#titleBattle').hidden = !battle
  $('#other').hidden = !battle
  $('#rival').disabled = !battle
  $('#duelLabel').textContent = battle ? 'Solo roast' : 'Battle Mode'
  $('#duelLink').href = battle ? '#' : '#battle'
  $('#user').placeholder = battle ? 'First GitHub username' : 'GitHub username'
  $('#user').setAttribute('aria-label', $('#user').placeholder)
  $('.sub').textContent = battle ? 'Two handles. Seven rounds. One fire.' : 'Zero AI. Zero mercy.'
  $('#roast').textContent = battle ? 'Start battle' : 'Cook me →'
  $('#newLookup').href = battle ? '#battle' : '#'
  $('#newLookup').textContent = battle ? 'New battle' : 'Cook another'
  $('#again').textContent = battle ? 'Cook both again' : 'Cook me again'
  $('#profiles').hidden = !battle
  $('#details').open = false
}
async function loadProfile(name) {
  const k = name.toLowerCase(),
    cached = cache.get(k)
  if (cached && Date.now() - cached.time < 900000) return cached.data
  const data = await github(name)
  if (data.inventory && data.calendar) cache.set(k, { data, time: Date.now() })
  return data
}
async function portrait(p) {
  if (!p.avatar) return null
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.src = p.avatar + (p.avatar.includes('?') ? '&' : '?') + 's=240'
  try {
    await Promise.race([img.decode(), new Promise((_, reject) => setTimeout(reject, 2400))])
    return img
  } catch {
    return null
  }
}
function evidence(pair) {
  const node = $('#details')
  node.replaceChildren()
  const el = (tag, text) => {
    const item = document.createElement(tag)
    item.textContent = text
    node.append(item)
  }
  el('summary', pair.length === 2 ? 'How was this scored?' : 'What did GitCooked check?')
  if (pair.length === 2)
    el(
      'p',
      'The higher value wins one point per round. A tie or missing value scores nothing for either side. If a follower count may be hidden, that round is skipped. Roast intensity changes the jokes only.',
    )
  for (const p of pair) {
    const a = activity(p),
      r = p.inventory
    const facts = ['@' + p.name + ' · Joined ' + p.year]
    if (!a.fallback)
      facts.push(a.line + '.' + (p.calendar?.includes(null) ? ' Some dates are missing.' : ''))
    else facts.push('Six-month calendar unavailable. Recent events are a limited sample.')
    if (r) {
      facts.push(
        p.publicCount +
          ' public repos including ' +
          r.forks +
          ' forks. ' +
          r.n +
          ' non-forks earned ' +
          r.stars +
          ' stars' +
          (r.received != null ? ' and ' + r.received + ' forks' : '') +
          '.',
      )
      if (r.n) {
        if (r.stars)
          facts.push('Top project by stars: ' + r.top.name + ' (' + r.top.stargazers_count + ').')
        facts.push(
          'Among non-forks: ' +
            r.empty +
            ' without a description, ' +
            r.archived +
            ' archived.' +
            (r.language ? ' Most common primary language: ' + r.language[0] + '.' : ''),
        )
        if (Number.isInteger(r.active))
          facts.push(
            r.active + ' pushed to within 90 days, ' + r.showcased + ' with homepage links.',
          )
      }
    } else facts.push('Full repository data unavailable. Star and fork totals skipped.')
    facts.push(
      p.followers > 0
        ? p.followers + ' followers · ' + p.following + ' following'
        : 'Followers unavailable or zero.',
    )
    if (p.bio != null) facts.push(p.bio ? 'Profile bio present.' : 'No public bio.')
    el('p', facts.join('  ·  '))
  }
}
function renderCurrent() {
  const { pair, level, version, avatars } = current
  if (pair.length === 2) drawBattle(pair, level, version, avatars)
  else draw(pair[0], level, version, avatars[0])
  $('#reading').hidden = true
  $('#read').textContent = 'Read as text'
  $('#paper').hidden = false
  $('.zoomtip').hidden = false
}
async function route() {
  const id = ++request
  $('dialog').close()
  const parts = location.hash.slice(1).split('/'),
    battle = parts[0] === 'battle'
  const [key, heat, v] = parts
  setupMode(battle)
  const level = levels.includes(heat) ? heat : 'Savage'
  const version = /^[1-4]$/.test(v) ? Number(v) - 1 : 0
  $('#status').textContent = ''
  $('#roast').disabled = false
  $('#result').hidden = true
  $('#home').hidden = false
  $('#paper').classList.remove('large')
  window.scrollTo(0, 0)
  if (!key || (battle && parts.length === 1)) return
  const demo = key === 'sample'
  const names = battle ? parts.slice(3, 5) : [key.slice(1)]
  if (battle) {
    const problem = validatePair(...names.map((s) => s || ''))
    if (names.length !== 2 || problem) {
      $('#status').textContent = 'Enter two different GitHub usernames.'
      return
    }
    $('#rival').value = names[1]
  } else if (!demo && (!key.startsWith('@') || !validHandle(names[0]))) return
  $('#lookup').heat.value = level
  expression()
  if (!demo) $('#user').value = names[0]
  $('#status').textContent = demo
    ? 'Opening sample…'
    : battle
      ? 'Comparing both profiles…'
      : 'Reading your public activity…'
  $('#roast').disabled = true
  try {
    const pair = demo
      ? [sample]
      : await Promise.all(
          names.map(async (name) => {
            try {
              return await loadProfile(name)
            } catch (e) {
              const msg = /^(GitHub|No public|Enter)/.test(e.message)
                ? e.message
                : 'Connection failed. Try again.'
              throw new Error('@' + name + ' — ' + msg)
            }
          }),
        )
    if (battle && pair[0].id === pair[1].id)
      throw new Error('Choose two different GitHub accounts.')
    const avatars = await Promise.all(pair.map(portrait))
    await Promise.all([
      art.decode(),
      document.fonts.load('700 30px Inter'),
      document.fonts.load('400 20px Inter'),
    ])
    if (id !== request) return
    current = { pair, level, version, key, avatars, filename: pair.map((p) => p.name).join('-vs-') }
    renderCurrent()
    evidence(pair)
    $('#home').hidden = true
    $('#result').hidden = false
    window.scrollTo(0, 0)
  } catch (e) {
    if (id !== request) return
    $('#status').textContent = /^(@|Choose)/.test(e.message)
      ? e.message
      : 'Report could not be rendered. Try refreshing.'
    history.replaceState(null, '', location.pathname + (battle ? '#battle' : ''))
  } finally {
    if (id === request) $('#roast').disabled = false
  }
}
function address(names, level, version = 0) {
  return names.length === 2
    ? 'battle/' + level + '/' + (version + 1) + '/' + names.join('/')
    : '@' + names[0] + '/' + level + '/' + (version + 1)
}
$('#lookup').onsubmit = (e) => {
  e.preventDefault()
  const battle = !$('#rival').disabled
  const names = (battle ? [$('#user'), $('#rival')] : [$('#user')]).map((input) =>
    input.value.trim().replace(/^@/, ''),
  )
  const problem = battle
    ? validatePair(...names)
    : !validHandle(names[0])
      ? 'Enter a GitHub username, for example YashSikarwar28.'
      : ''
  if (problem) {
    $('#status').textContent = problem
    return
  }
  location.hash = address(names, $('#lookup').heat.value)
}
function changeRoast(level, version) {
  const { key, pair } = current
  const hash =
    key === 'sample'
      ? 'sample/' + level + '/' + (version + 1)
      : address(
          pair.map((p) => p.name),
          level,
          version,
        )
  history.replaceState(null, '', '#' + hash)
  $('#lookup').heat.value = level
  expression()
  const reading = !$('#reading').hidden
  current = { ...current, level, version }
  renderCurrent()
  if (reading) $('#read').click()
}
for (const button of document.querySelectorAll('.tones div button'))
  button.onclick = () => changeRoast(button.textContent, current.version)
$('#again').onclick = () => {
  changeRoast(current.level, (current.version + 1) % 4)
  if ($('#reading').hidden)
    window.scrollTo({
      top: $('#paper').offsetTop + canvas.clientHeight * (current.pair.length === 2 ? 0.5 : 0.43),
      behavior: 'smooth',
    })
  else $('#reading').scrollIntoView()
}
$('#read').onclick = () => {
  const reading = $('#reading')
  reading.hidden = !reading.hidden
  $('#read').textContent = reading.hidden ? 'Read as text' : 'Show report'
  $('#paper').hidden = !reading.hidden
  $('.zoomtip').hidden = !reading.hidden
}
$('#paper').onclick = () => $('#paper').classList.toggle('large')
$('#paper').onkeydown = (e) => {
  if (e.key === 'Enter') $('#paper').click()
}
function download(blob, ext) {
  const link = document.createElement('a')
  link.download = 'GitCooked-' + current.filename + '.' + ext
  link.href = URL.createObjectURL(blob)
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
$('#png').onclick = () => {
  const bytes = Uint8Array.from(atob(canvas.toDataURL().split(',')[1]), (c) => c.charCodeAt(0))
  download(new Blob([bytes], { type: 'image/png' }), 'png')
}
// Embed the exact report at its original aspect ratio in a one-page PDF.
function makePdf() {
  const pageH = canvas.height * 0.35
  const image = Uint8Array.from(atob(canvas.toDataURL('image/jpeg', 0.96).split(',')[1]), (c) =>
    c.charCodeAt(0),
  )
  const chunks = [],
    offsets = [0],
    enc = new TextEncoder()
  let pos = 0
  const add = (s) => {
    const b = typeof s === 'string' ? enc.encode(s) : s
    chunks.push(b)
    pos += b.length
  }
  const obj = (i, body) => {
    offsets.push(pos)
    add(i + ' 0 obj\n' + body + '\nendobj\n')
  }
  add('%PDF-1.4\n')
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>')
  obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
  obj(
    3,
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 560 ' +
      pageH +
      '] /Resources << /XObject << /Img 5 0 R >> >> /Contents 4 0 R >>',
  )
  const op = 'q 560 0 0 ' + pageH + ' 0 0 cm /Img Do Q'
  obj(4, '<< /Length ' + op.length + ' >>\nstream\n' + op + '\nendstream')
  offsets.push(pos)
  add(
    '5 0 obj\n<< /Type /XObject /Subtype /Image /Width 1600 /Height ' +
      canvas.height +
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
      image.length +
      ' >>\nstream\n',
  )
  add(image)
  add('\nendstream\nendobj\n')
  const ref = pos
  add('xref\n0 6\n0000000000 65535 f \n')
  offsets.slice(1).forEach((n) => add(String(n).padStart(10, '0') + ' 00000 n \n'))
  add('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + ref + '\n%%EOF')
  return new Blob(chunks, { type: 'application/pdf' })
}
$('#pdf').onclick = () => download(makePdf(), 'pdf')
async function copy() {
  try {
    await navigator.clipboard.writeText(location.href)
    show(
      location.hostname.endsWith('.chatgpt.site') ? 'Link copied · Private preview' : 'Link copied',
    )
  } catch {
    prompt('Copy the private report link', location.href)
  }
}
$('#copy').onclick = copy
$('#share').onclick = async () => {
  const file = new File([makePdf()], 'GitCooked-' + current.filename + '.pdf', {
    type: 'application/pdf',
  })
  try {
    if (navigator.canShare?.({ files: [file] }))
      await navigator.share({ files: [file], title: 'GitCooked' })
    else {
      download(file, 'pdf')
      show('Share the downloaded PDF from your files.')
    }
  } catch (e) {
    if (e.name !== 'AbortError') download(file, 'pdf')
  }
}
window.addEventListener('hashchange', route)
route()
