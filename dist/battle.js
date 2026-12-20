function validHandle(s) {
  return /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(s) && !s.includes('--')
}
function validatePair(left = '', right = '') {
  if (!validHandle(left) || !validHandle(right)) return 'Enter two valid GitHub usernames.'
  if (left.toLowerCase() === right.toLowerCase()) return 'Choose two different GitHub accounts.'
  return ''
}
function scoreBattle(profiles, activityFor) {
  const columns = profiles.map((p) => {
    const a = activityFor(p),
      r = p.inventory
    const complete = !a.fallback && !p.calendar?.includes(null)
    return [
      complete ? a.total : null,
      complete ? a.days : null,
      complete ? a.streak : null,
      r?.n ?? null,
      r?.stars ?? null,
      r?.received ?? null,
      p.followers > 0 ? p.followers : null,
    ]
  })
  const score = [0, 0]
  let available = 0
  const rows = [
    'Contributions',
    'Active days',
    'Best streak (days)',
    'Non-fork repos',
    'Stars earned',
    'Forks received',
    'Followers',
  ].map((label, i) => {
    const values = columns.map((c) => c[i])
    const [a, b] = values
    const winner = values.includes(null) ? -2 : a === b ? -1 : a > b ? 0 : 1
    if (winner >= 0) score[winner]++
    if (winner !== -2) available++
    return { label, values, winner }
  })
  const winner = !available ? -2 : score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1
  return { rows, score, available, winner }
}
function drawBattle(pair, level, version, avatars) {
  const board = scoreBattle(pair, activity),
    c = ctx,
    ink = '#120e09',
    orange = '#e34406'
  const words = [],
    tone = levels.indexOf(level)
  const { winner, score, rows } = board
  const name = (i) => '@' + pair[i].name
  const headline =
    winner === -2 ? 'No comparable data' : winner === -1 ? 'It’s a draw!' : name(winner) + ' wins!'
  const verdict =
    winner === -2
      ? 'Try again when both profiles have public stats.'
      : winner === -1
        ? [
            'Two winners. One slightly awkward podium.',
            'A tie. Even the argument needs a tiebreaker.',
            'Neither of you could even win an argument with a calculator.',
          ][tone]
        : [
            'The winner gets bragging rights. The other gets a rematch.',
            'Someone’s about to call this a practice round.',
            'Quick, close the tab before someone takes a screenshot.',
          ][tone]
  const quotes = pair.map((p, i) => {
    const a = activity(p),
      base = scriptFor(p, a, level, version)
    const roast = roastEngine.write(p, a, level, version, base)
    const line = roast.lines[0]
    const repo = roast.lines
      .slice(1)
      .find((l) => /repo|star|fork|project|language|stack|description/i.test(l))
    return [line, repo || roast.lines[1]].filter(Boolean).join(' ')
  })
  c.font = '400 22px Inter'
  function wrap(s) {
    const lines = []
    for (const w of s.split(' ')) {
      if (!lines.length || c.measureText(lines.at(-1) + ' ' + w).width > 704) lines.push(w)
      else lines[lines.length - 1] += ' ' + w
    }
    return lines
  }
  const paragraphs = quotes.map(wrap)
  const height = 991 + paragraphs.flat().length * 30
  canvas.height = 2 * height
  c.setTransform(2, 0, 0, 2, 0, 0)
  function box(x, y, w, h, r, color, stroke = false) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fillStyle = color
    c.fill()
    if (stroke) {
      c.lineWidth = 4
      c.strokeStyle = ink
      c.stroke()
    }
  }
  function text(str, x, y, size = 22, color = ink, align = 'center', width = 740, weight = 700) {
    const s = String(str)
    words.push(s)
    c.fillStyle = color
    c.textAlign = align
    do {
      c.font = weight + ' ' + size + 'px Inter'
      size--
    } while (c.measureText(s).width > width && size > 13)
    c.fillText(s, x, y, width)
  }
  box(3, 3, 794, height - 6, 24, '#fff7e9', true)
  text('GitCooked  /  BATTLE MODE', 34, 49, 20, ink, 'left')
  box(628, 18, 142, 42, 21, orange, true)
  text(level, 699, 47, 21, 'white')
  text(headline, 400, 119, 47, ink, 'center', 720)
  text(verdict, 400, 158, 21, ink, 'center', 720, 400)
  pair.forEach((p, i) => {
    const x = i ? 645 : 155
    c.save()
    c.beginPath()
    c.arc(x, 229, 46, 0, 2 * Math.PI)
    c.clip()
    if (avatars[i]) c.drawImage(avatars[i], x - 46, 183, 92, 92)
    else {
      box(x - 46, 183, 92, 92, 0, '#ffd199')
      text(p.name[0].toUpperCase(), x, 243, 42)
    }
    c.restore()
    text(name(i), x, 312, 26, ink, 'center', 265)
  })
  text(score[0] + '  –  ' + score[1], 400, 255, 63, ink)
  text('ROUND SCORE', 400, 289, 16, orange)
  rows.forEach(({ label, values, winner }, j) => {
    const y = 337 + j * 49
    box(35, y, 730, 1, 0, '#dccab0')
    values.forEach((n, i) => {
      const x = i ? 645 : 155
      if (winner === i) box(x - 79, y + 5, 158, 39, 12, '#ffdfb9')
      text(
        n === null ? '—' : n.toLocaleString('en-US'),
        x,
        y + 33,
        23,
        winner === i ? '#aa3100' : ink,
        'center',
        152,
      )
    })
    text(label, 400, y + 32, 21, ink, 'center', 276, 400)
  })
  box(35, 680, 730, 2, 0, ink)
  text('One point per round. Ties and missing data (—) score zero.', 400, 712, 18)
  text(
    'Activity covers six months. Stars and forks received count public non-forks only.',
    400,
    740,
    17,
    ink,
    'center',
    730,
    400,
  )
  let y = 794
  paragraphs.forEach((lines, i) => {
    text(name(i), 40, y, 25, orange, 'left', 716)
    y += 36
    for (const line of lines) {
      text(line, 40, y, 22, ink, 'left', 716, 400)
      y += 30
    }
    y += 30
  })
  box(28, height - 83, 744, 58, 12, '#ffdfb7')
  text('GitCooked   /   Just for fun. No developer ratings were harmed.', 400, height - 47, 18)
  $('#summary').textContent = words.join(' · ')
  canvas.setAttribute('aria-describedby', 'summary')
  const el = (tag, value) => {
    const node = document.createElement(tag)
    node.textContent = value
    return node
  }
  const table = document.createElement('table')
  const head = table.insertRow()
  for (const s of [name(0), 'Round', name(1)]) head.append(el('th', s))
  for (const row of rows) {
    const tr = table.insertRow()
    const cell = (i) => {
      const td = el('td', row.values[i] ?? '—')
      if (row.winner === i) td.className = 'won'
      return td
    }
    tr.append(cell(0), el('td', row.label), cell(1))
  }
  $('#reading').replaceChildren(
    el('h2', headline),
    el('strong', score.join(' – ')),
    el('p', verdict),
    table,
    el(
      'p',
      'One point per round. Ties and missing data (—) score zero. Six months of contributions, public non-fork projects and public followers only.',
    ),
    ...pair.flatMap((p, i) => [el('h3', name(i)), el('p', quotes[i])]),
  )
  $('#profiles').replaceChildren(
    ...pair.map((p) => {
      const a = el('a', 'Roast @' + p.name)
      a.href = '#@' + p.name + '/' + level
      return a
    }),
  )
  for (const button of document.querySelectorAll('.tones div button'))
    button.setAttribute('aria-pressed', String(button.textContent === level))
}
