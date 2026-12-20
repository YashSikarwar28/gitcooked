// One fact per beat. Copy is ordered Friendly, Savage, Brutal.
const roastEngine = (() => {
  const bands = [0, 1, 2, 5, 10, 15, 20, 30, 50, 100, 250, 500, 1000, 10000]
  const stars = [
    [
      'A dark sky. Plenty of room for your first constellation.',
      'You’ve built a planetarium during a power cut.',
      'Even the star button thinks this is a private beta.',
    ],
    [
      'One tiny lighthouse in a sea of code.',
      'Your fan club can decide everything unanimously.',
      'The star rating and the sample size are the same number.',
    ],
    [
      'Your constellation is still in early access.',
      'You could name every star before the build finishes.',
      'Even a hotel review has a bigger sample size.',
    ],
    [
      'Enough for a five-star review if we put them all on one project.',
      'Five-star service. Several locations.',
      'A luxury hotel rating spread across a budget motel chain.',
    ],
    [
      'Double digits! Time to upgrade the trophy shelf.',
      'Two digits and already looking for a sponsors button.',
      'That’s a decent bowling score if the lights went out in frame two.',
    ],
    [
      'You could field a rugby team with those stars.',
      'A rugby squad of stars, and you’re still doing your own support.',
      'Fifteen gets you a rugby team. Apparently nobody volunteered for documentation.',
    ],
    [
      'A whole classroom of little gold stickers.',
      'Enough stars to put a tiny velvet rope around the README.',
      'You crossed twenty and immediately started pricing keynote microphones.',
    ],
    [
      'That’s a very respectable little galaxy.',
      'A month’s worth of gold stickers. Please use them responsibly.',
      'Thirty stars unlocks the right to describe a side project as an ecosystem.',
    ],
    [
      'Your code has its own little cheering section.',
      'Halfway to three digits and the README can smell it.',
      'You’re one launch thread away from calling yourself a founder again.',
    ],
    [
      'Triple digits. Your side projects are getting recognised in public.',
      'Somewhere a developer has bookmarked your work as a substitute for reading it.',
      'A hundred stars buys you exactly zero people legally required to fix the build.',
    ],
    [
      'Your code could fill a small theatre.',
      'You have enough stars to start a conference and still forget the Wi-Fi password.',
      'That is a remarkably large unpaid customer support queue in disguise.',
    ],
    [
      'Your side project is starting to need office hours.',
      'That’s a lot of people silently voting for backwards compatibility.',
      'Every breaking change is now a community event.',
    ],
    [
      'Your code has its own postcode now.',
      'You can practically hear the chorus of “any updates?”',
      'You won open source. Your prize is a second job with no payroll.',
    ],
    [
      'A telescope seems appropriate at this point.',
      'Your changelog needs a press secretary.',
      'One typo in a release note and a small city opens an issue.',
    ],
  ]
  const followers = [
    null,
    [
      'Front-row seating guaranteed.',
      'The entire audience can ride shotgun.',
      'One unfollow and the venue closes.',
    ],
    [
      'A group chat with excellent taste.',
      'You could take attendance by eye.',
      'Your entire audience fits in a lift with room for the whiteboard.',
    ],
    [
      'A five-a-side team and maybe a few substitutes.',
      'You’ve got a starting five. Who’s reviewing the pull request?',
      'Your fan club is one large pizza away from full attendance.',
    ],
    [
      'Double digits. You could host a tiny meetup.',
      'You’re one projector away from a very small tech conference.',
      'You could sell out a meeting room if nobody brought a backpack.',
    ],
    [
      'That’s a lovely little seminar.',
      'You can take a class photo without switching to panorama.',
      'Your audience is big enough for a group assignment. Guess who’s doing the work.',
    ],
    [
      'A whole classroom waiting for your next experiment.',
      'Your next push has a larger audience than most college presentations.',
      'Twenty people can watch you fix a typo in real time. No pressure.',
    ],
    [
      'That’s a cosy lecture hall.',
      'Your deploys now qualify as spectator sports.',
      'A whole classroom signed up to watch you negotiate with a semicolon.',
    ],
    [
      'Your own little developer meetup.',
      'You could fill a bus and still be arguing about tabs.',
      'That’s a full bus of people who can see the typo before you do.',
    ],
    [
      'You’ve unlocked the auditorium.',
      'You can finally say “a few of you asked” without blushing.',
      'A three-digit audience and the bug still needs you to reproduce it.',
    ],
    [
      'You could host a very full workshop.',
      'Your profile needs a seating plan.',
      'You’ve built a free mailing list for your next mistake.',
    ],
    [
      'That’s a proper crowd.',
      'Your keyboard deserves a backstage pass.',
      'One accidental force push and you’ve got a live studio audience.',
    ],
    [
      'That’s a small festival of developers.',
      'You’re allowed to use the word community now.',
      'A thousand spectators and still only one person who knows where you put the config.',
    ],
    [
      'Your fan club needs public transport.',
      'Your profile is a media company with a terminal.',
      'You could fill a stadium and still hear one person asking for Windows support.',
    ],
  ]
  function band(n) {
    return bands.reduce((best, v, i) => (n >= v ? i : best), 0)
  }
  const count = (n, word) => n.toLocaleString('en-US') + ' ' + word + (n === 1 ? '' : 's')
  async function repositories(user, read) {
    if (user.public_repos > 1000) return null
    const rows = new Map(),
      deadline = Date.now() + 12000
    let page = 1
    try {
      while (rows.size < user.public_repos && page <= 10 && Date.now() < deadline) {
        const batch = await read('/repos?type=owner&per_page=100&sort=full_name&page=' + page++)
        for (const repo of batch)
          if (repo.owner?.id === user.id && !repo.private) rows.set(repo.id, repo)
        if (batch.length < 100) break
      }
    } catch {
      /* Activity and audience can still stand on their own. */
    }
    if (rows.size !== user.public_repos) return null
    return [...rows.values()]
  }
  function analyse(repos) {
    if (!repos) return null
    const own = repos
      .filter((r) => r.fork === false)
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
    const languages = new Map()
    for (const r of own)
      if (r.language) languages.set(r.language, (languages.get(r.language) || 0) + 1)
    const received = own.every((r) => Number.isInteger(r.forks_count))
      ? own.reduce((sum, r) => sum + r.forks_count, 0)
      : null
    const showcased = own.filter((r) => r.homepage?.trim()).length
    const active = own.filter(
      (r) => r.pushed_at && Date.now() - Date.parse(r.pushed_at) < 90 * 86400000,
    ).length
    return {
      received,
      showcased,
      active,
      n: own.length,
      forks: repos.length - own.length,
      top: own[0],
      stars: own.reduce((n, r) => n + r.stargazers_count, 0),
      named: own.find(
        (r) =>
          /[-_]$|(?:^|[-_])(final|test|temp|todo)(?:[-_]|$)/i.test(r.name) && r.name.length < 32,
      ),
      empty: own.filter((r) => !r.description?.trim()).length,
      archived: own.filter((r) => r.archived).length,
      language: [...languages].sort((a, b) => b[1] - a[1])[0],
    }
  }
  function write(p, a, level, v, base) {
    const tone = ['Friendly', 'Savage', 'Brutal'].indexOf(level)
    const pick = (...values) => values[tone]
    const r = p.inventory,
      f = p.followers,
      options = []
    const label = (s) => (s.length < 32 ? s : s.slice(0, 27) + '…')
    const add = (fact, ...lines) => options.push(fact + ' ' + pick(...lines))
    let applause = '',
      audience = '',
      regularAudience = ''
    if (r) {
      const { n, forks, top, stars: s, named, empty, archived, language } = r
      if (n) {
        applause =
          count(s, 'star') +
          ' across ' +
          count(n, 'public non-fork repo') +
          '. ' +
          stars[band(s)][tone]
        if (named && /[-_]$/.test(named.name)) {
          const sql = /^sql[-_]$/i.test(named.name)
          add(
            'You named a repo “' + named.name + '”.',
            sql
              ? 'Even the title leaves room for another clause.'
              : 'A little cliffhanger right in the title.',
            sql
              ? 'Even the name looks like an unfinished query.'
              : 'Did the rest of the name miss the sprint?',
            sql
              ? 'You got three letters into the query and already needed a break.'
              : 'Your attention span ran out before the filename did.',
          )
        } else if (named) {
          const final = /final/i.test(named.name)
          add(
            '“' + named.name + '” made the list.',
            final ? 'I admire your optimism.' : 'I appreciate a title that gets to the point.',
            final
              ? 'The most ambitious word in software is “final”.'
              : 'A bold choice in the crowded genre of project names.',
            final
              ? 'Somewhere, “final-final-real” is already warming up.'
              : 'Your naming strategy has the range of a New Folder button.',
          )
        }
        if (n > 1 && s > 0 && top.stargazers_count / s >= 0.5) {
          const pct =
            top.stargazers_count === s
              ? 'all'
              : Math.min(99, Math.round((100 * top.stargazers_count) / s)) + '% of'
          add(
            '“' + label(top.name) + '” earned ' + pct + ' your non-fork stars.',
            'Someone gets the big slice of cake.',
            'A group project where one person did the presentation.',
            'Give it a chiropractor. It’s carrying the portfolio.',
          )
        }
        if (forks >= n)
          add(
            count(forks, 'fork') + ' next to ' + count(n, 'non-fork repo') + '.',
            'A well-stocked kitchen.',
            'Your cutlery drawer has better coverage than most test suites.',
            'At this point GitHub should offer you a dishwasher.',
          )
        if (empty >= 2 && empty * 3 >= n)
          add(
            empty + ' of your ' + n + ' non-fork repos have no description.',
            'You love a surprise.',
            'The onboarding process is a treasure hunt.',
            'Your elevator pitch is twelve floors of silence.',
          )
        if (language && language[1] >= 2) {
          const [lang, k] = language
          add(
            lang + ' leads ' + k + ' of your ' + n + ' non-fork repos.',
            'You’ve found a comfort language.',
            'If ' + lang + ' gave out air miles, you’d be flying first class.',
            'The other languages must charge rent.',
          )
        }
        if (archived)
          add(
            count(archived, 'non-fork project') + ' in the archive.',
            'You even tidy up after yourself.',
            'A retirement plan for side projects.',
            'At least something here got a proper ending.',
          )
        if (r.received > 0)
          add(
            count(r.received, 'fork') + ' received across your non-fork repos.',
            'Your projects are getting little spin-offs.',
            'Your code has a franchise. Where are the royalties?',
            'Other developers have officially requested their own copies of the problem.',
          )
        if (r.showcased >= 2)
          add(
            count(r.showcased, 'project') + ' with homepage links.',
            'A little neighbourhood of your own.',
            'Your side projects need their own postcode.',
            'The portfolio has a portfolio. Somebody stop the recursion.',
          )
        if (r.active >= 3)
          add(
            count(r.active, 'non-fork repo') + ' saw pushes in the last 90 days.',
            'Your tabs must be getting cosy.',
            'Your idea of focus is a browser window per idea.',
            'The context switching alone deserves a CPU upgrade.',
          )
        if (n > s && n >= 3 && !options.length)
          add(
            count(n, 'non-fork project') + ', ' + count(s, 'star') + '.',
            'Plenty of room for a breakout hit.',
            'You’re opening restaurants faster than people can leave reviews.',
            'Your New Repository button is winning the race against public interest.',
          )
        if (top.stargazers_count > 0 && top !== named && top.name !== named?.name)
          add(
            '“' + label(top.name) + '” has ' + count(top.stargazers_count, 'star') + '.',
            'A little spotlight never hurts.',
            'I hope the acceptance speech is shorter than the repo name.',
            'That trophy cabinet is doing a lot of work for a screenshot.',
          )
      } else if (forks) {
        applause =
          (forks === 1
            ? 'Your only public repo is a fork.'
            : 'All ' + forks + ' public repos are forks.') +
          ' ' +
          pick(
            'You like to start from a good example.',
            'Quite the cutlery collection.',
            'GitHub gave you a kitchen. You opened a fork showroom.',
          )
      }
    }
    if (p.publicCount === 0)
      applause = pick(
        'No public repos yet. A pristine desk on day one.',
        'No public repos yet. The launch is so exclusive even the code is on the waitlist.',
        'Zero public repos. The entire public portfolio fits in this sentence.',
      )
    if (f > 0) {
      regularAudience = audience = count(f, 'follower') + '. ' + followers[band(f)][tone]
      if (v % 2 && p.following > f * 3)
        audience =
          'You follow ' +
          p.following.toLocaleString('en-US') +
          ' accounts and have ' +
          count(f, 'follower') +
          '. ' +
          pick(
            'You’re here to learn.',
            'You subscribed to the conference and brought a study group.',
            'You’re running a streaming service in reverse.',
          )
      else if (v % 2 && r?.n && r.stars > 0 && f > r.stars)
        audience =
          count(f, 'follower') +
          ' and ' +
          count(r.stars, 'non-fork star') +
          '. ' +
          pick(
            'The author is the main attraction.',
            'People are buying tickets to the director’s commentary.',
            'Your profile is outselling the product.',
          )
    }
    if (!applause && p.publicCount > 0)
      applause =
        count(p.publicCount, 'public repo') +
        '. ' +
        pick(
          'A little bookshelf of experiments.',
          'You’ve made browsing your profile a scrolling exercise.',
          'The search bar has been promoted to tour guide.',
        )
    if (p.bio === false)
      add(
        'No public bio.',
        'You left room for a plot twist.',
        'The one field that required plain English defeated you.',
        'An empty bio. Finally, a feature with no bugs.',
      )
    if (p.publicCount > 0 && p.year && Number(p.year) < new Date().getUTCFullYear())
      add(
        'On GitHub since ' + p.year + ', with ' + count(p.publicCount, 'public repo') + '.',
        'That’s quite a scrapbook.',
        'How many of those started with “this should only take a weekend”?',
        'An archaeological dig with version control.',
      )
    const seed = Array.from(p.name).reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 0)
    const repoLine = options.length ? options[(seed + v) % options.length] : null
    const full = !a.fallback && a.days > 0
    let weekend
    if (full && a.days >= 4) {
      const w = a.grid.reduce(
        (sum, n, i) => sum + ([0, 6].includes(new Date(a.range[i]).getUTCDay()) ? n || 0 : 0),
        0,
      )
      const ratio = Math.round((w * 100) / a.total)
      if (w === 0)
        weekend = pick(
          'Weekends are spotless. Excellent boundary setting.',
          'Zero weekend contributions. Your laptop has a better work contract than I do.',
          'You put the keyboard in witness protection every Friday.',
        )
      else if (ratio >= 45)
        weekend =
          ratio +
          '% of contributions landed on weekends. ' +
          pick(
            'A fine little Saturday hobby.',
            'Your weekdays are apparently the loading screen.',
            'Your calendar is a five-day countdown to a two-day panic attack.',
          )
    }
    const signature =
      full && r?.n && options.length ? options[0] : options[seed % Math.max(1, options.length)]
    const cadence = full ? base.lines[2] : base.lines[0]
    const streak =
      full && a.streak === 1
        ? pick(
            'One day is your longest streak. A collection of tiny premieres.',
            'One-day best streak. Every contribution day is a comeback tour.',
            'One day in a row. You built a calendar of pilot episodes.',
          )
        : cadence
    const linesForVersion = [
      [streak, applause, audience, signature],
      [
        base.lines[0],
        repoLine,
        audience !== regularAudience ? audience : null,
        base.lines[1],
        base.lines[2],
      ],
      [weekend || base.lines[0], options[1], base.lines[2], options.at(-1), base.lines[3]],
      [base.lines[0], options[2], base.lines[1], repoLine, base.lines[3]],
    ]
    const lines = [
      ...new Set(
        [...linesForVersion[v], ...base.lines, ...options, applause, audience].filter(Boolean),
      ),
    ].slice(0, 4)
    const endings = [
      base.closing ||
        pick(
          'The campfire stays warm for your next push.',
          'The evidence rests. So does the laptop.',
          'Even the smoke alarm has notes.',
        ),
      pick(
        'Take a bow. Then maybe a backup.',
        'Your calendar would like a word in private.',
        'I would request changes, but that implies a second draft.',
      ),
      pick(
        'A tiny bit toasted. Still perfectly good.',
        'I’d file a bug, but this looks intentional.',
        'The roast passed review. Your excuses did not.',
      ),
      pick(
        'Every green square counts. Yes, even that one.',
        'No keyboards were consulted in this review.',
        'Please squash these excuses before merging.',
      ),
    ]
    const titles = [
      pick('Your graph has a backstory', 'The squares have spoken', 'Exhibit A: your calendar'),
      pick('A side quest with receipts', 'The audit nobody asked for', 'Your alibi needs work'),
      pick(
        'A little constructive heat',
        'Your annual performance meme',
        'A postmortem with snacks',
      ),
    ]
    return { title: v ? titles[v - 1] : base.title, lines, closing: endings[v] }
  }
  return { write, analyse, repositories, band }
})()
