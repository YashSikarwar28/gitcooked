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
  // Pick a premise from the relationship between stats. A missing inventory
  // means we can't make a claim about stars, even for a very large account.
  function angles(p, a, pick) {
    const f = p.followers,
      r = p.inventory,
      n = p.publicCount
    const stories = []
    const add = (title, fact, jokes, endings, covers = null) =>
      stories.push({ covers, title, line: fact + ' ' + pick(...jokes), closing: pick(...endings) })
    const fans = count(f, 'follower')
    const known = !a.fallback && !p.demo && a.grid.every((x) => x != null)
    const big = f >= 10000
    if (big && known && !a.days)
      add(
        'The sold-out intermission',
        fans + ' and no visible contributions in six months.',
        [
          'Everyone’s still saving your seat.',
          'The crowd is chanting “encore” at an empty stage.',
          'Your most successful release this season was a hostage situation for the refresh button.',
        ],
        [
          'The lights are still on.',
          'Season two is apparently a rumour.',
          'At least the fan club shipped something.',
        ],
        'quiet',
      )
    if (big && n >= 1000 && f < 1000000)
      add(
        'A package registry in a coat',
        fans + ' and ' + count(n, 'public repo') + '.',
        [
          'You could give everyone a guided tour. Pack lunch.',
          'Your profile needs a search engine and a tiny map that says “you are here”.',
          'By the time anyone finishes scrolling, the first repo qualifies for historic preservation.',
        ],
        [
          'Please number the aisles.',
          'Is there a gift shop on the way out?',
          'Even the scrollbar wants a pension.',
        ],
        'repos',
      )
    if (f >= 100000 && f < 1000000 && p.following === 0)
      add(
        'The one-way broadcast',
        fans + '. You follow nobody.',
        [
          'You’ve kept the front row all to yourself.',
          'A whole city tuned in. You unplugged the receiver.',
          'You turned a social network into a balcony and then pulled up the ladder.',
        ],
        [
          'Lovely acoustics up there.',
          'Comments are open. Ears are closed.',
          'A standing ovation for the mute button.',
        ],
      )
    if (big && !a.fallback && a.streak >= 60 && f < 1000000)
      add(
        'The human status page',
        fans + ' and a ' + a.streak + '-day streak.',
        [
          'A day off might need a little advance notice.',
          'Take one Sunday off and someone will file an outage report.',
          'You’ve trained a small city to treat your lunch break as a production incident.',
        ],
        [
          'Schedule a little maintenance.',
          'Publish your holiday calendar as an API.',
          'You’ve become the on-call calendar.',
        ],
        'streak',
      )
    if (big && f < 1000000 && r?.n && f > r.stars * 2)
      add(
        'The author outsold the book',
        fans + ' versus ' + count(r.stars, 'star') + ' on your non-forks.',
        [
          'They came for the byline.',
          'You could put your avatar in a repo and finally give the code some competition.',
          'Your face is doing the job your README applied for.',
        ],
        [
          'Save a seat for the code.',
          'Try releasing a signed headshot.',
          'Ship the bio. Archive the rest.',
        ],
        'stars',
      )
    if (f >= 1000000)
      add(
        'A million code reviewers',
        fans + '.',
        [
          'Your typo has a bigger audience than most keynotes.',
          'A README edit now requires crowd control.',
          'One misplaced comma and an entire time zone becomes a reply guy.',
        ],
        [
          'Wave to the back row.',
          'Proofread before the parade starts.',
          'The fan club has its own fan club.',
        ],
      )
    if (f >= 100000 && f < 1000000)
      add(
        'Public figure, public bugs',
        fans + '.',
        [
          'You could sell tickets to a live rebase.',
          'How does it feel to have a stadium watch you google how to exit Vim?',
          'Somewhere in that crowd is a developer waiting to screenshot your next typo for a living.',
        ],
        [
          'The cheap seats can see your diff.',
          'The typo has a press tour.',
          'Fame is a very loud linter.',
        ],
      )
    if (f >= 50000 && f < 100000)
      add(
        'The accidental influencer',
        fans + '.',
        [
          'Your release notes could use a tour schedule.',
          'You’re one desk setup photo away from a keyboard sponsorship.',
          'You could publish an empty file and get a thirty-minute video explaining the architecture.',
        ],
        [
          'Remember us when you get verified.',
          'This bug is sponsored by your dotfiles.',
          'Coming soon, the apology thread.',
        ],
      )
    if (big && f < 50000)
      add(
        'The conference keynote',
        fans + '.',
        [
          'That’s a generous turnout for a code review.',
          'Your postponed side project has a larger waiting list than most conferences.',
          'You have enough spectators to boo a merge conflict in surround sound.',
        ],
        [
          'Pass the microphone.',
          'One more question from the back.',
          'The hecklers have commit access.',
        ],
      )
    if (
      f >= 20 &&
      f < 10000 &&
      r?.n >= 3 &&
      r.stars >= 20 &&
      r.top.stargazers_count >= r.stars * 0.8
    )
      add(
        'The opening act',
        fans + ' and one project with at least 80% of your non-fork stars.',
        [
          'Every band has a favourite single.',
          'I hope you enjoy playing the same song at every interview.',
          'Your portfolio is a one-hit wonder with a very long B-side.',
        ],
        ['Play it again.', 'The encore is a patch release.', 'The reunion tour starts tomorrow.'],
        'share',
      )
    if (f >= 20 && f < 10000 && !a.fallback && a.streak >= 45)
      add(
        'The daily soap',
        fans + ' and a ' + a.streak + '-day streak.',
        [
          'Plenty of episodes for the weekend.',
          'Did you promise them a new episode every morning?',
          'Cancel one episode. See if the audience remembers the plot.',
        ],
        ['Roll credits.', 'Next week on “just one more fix”…', 'Even soap operas take holidays.'],
        'streak',
      )
    if (f >= 20 && f < 10000 && r?.n >= 4 && r.stars > 0 && f > r.stars * 4)
      add(
        'Meet the fan club',
        fans + ' versus ' + count(r.stars, 'star') + ' on non-forks.',
        [
          'They came to see the person behind the code.',
          'You’ve sold a lot of tickets for a show with very few reviews.',
          'Your profile picture is carrying the marketing department.',
        ],
        [
          'Leave room for an encore.',
          'Ask the front row for feedback.',
          'Consider shipping the profile picture.',
        ],
        'stars',
      )
    if (f >= 1000 && !big && r?.n && r.stars > f * 5)
      add(
        'Famous by association',
        fans + ' and ' + count(r.stars, 'star') + ' on non-forks.',
        [
          'Your software signs more autographs than you do.',
          'Your repo gets recognised in public. You get asked to take the photo.',
          'You’re the support act for your own source code.',
        ],
        [
          'Take a little credit.',
          'The project has asked for separate billing.',
          'Even your code has a solo career.',
        ],
      )
    if (f >= 1000 && !big)
      add(
        'The local celebrity',
        fans + ' and ' + count(n, 'public repo') + '.',
        [
          'A very respectable turnout for a demo day.',
          'You could start a meetup just to explain which repo still works.',
          'That many witnesses and you still have the nerve to push in public.',
        ],
        [
          'Save some stickers.',
          'No autographs during the build.',
          'The crowd deserves hazard pay.',
        ],
      )
    if (f > 0 && f < 1000 && r?.n && r.stars >= Math.max(20, 5 * f))
      add(
        'Your repo has a solo career',
        fans + ' behind ' + count(r.stars, 'star') + ' on non-forks.',
        [
          'The code is winning the popularity contest.',
          'Everyone knows the song. Nobody knows the drummer.',
          'You’re the anonymous opening act at your own concert.',
        ],
        [
          'Take a bow too.',
          'Maybe put your name in the chorus.',
          'Your code is seeing other people.',
        ],
        'stars',
      )
    if (f > 0 && f < 100 && r?.n >= f * 3)
      add(
        'The private screening',
        fans + ' for ' + count(r.n, 'non-fork project') + '.',
        [
          'Everyone gets at least ' + Math.floor(r.n / f) + ' projects to take home.',
          'Give each fan ' +
            Math.floor(r.n / f) +
            ' repos and ' +
            (r.n % f
              ? 'you’ll still have ' + (r.n % f) + ' left over.'
              : 'you’ve got a perfectly balanced group assignment.'),
          'At ' +
            Math.floor(r.n / f) +
            ' projects per person, following you counts as unpaid coursework.',
        ],
        [
          'Bring your own study group.',
          'Attendance is optional. Homework isn’t.',
          'Even the spectators have a backlog.',
        ],
      )
    if (f > 0 && f < 20 && !a.fallback && a.days >= 30)
      add(
        'The intimate live show',
        fans + ' and ' + count(a.days, 'active day') + ' on the graph.',
        [
          'A very personal concert series.',
          'Your audience could split a pizza while you colour in the calendar.',
          'You keep showing up like a headliner at a gig where everyone fits in the green room.',
        ],
        [
          'Small crowd, big set list.',
          'The front row is also the back row.',
          'Cancel the stadium booking.',
        ],
        'days',
      )
    if (f > 0 && f < 1000 && p.following > 3 * f)
      add(
        'The professional spectator',
        fans + '. You follow ' + count(p.following, 'account') + '.',
        [
          'You have a very ambitious reading list.',
          'You’re doing more recruiting for other people’s fan clubs than your own.',
          'Your feed is a festival. Your profile is the lost and found tent.',
        ],
        [
          'Enjoy the reading list.',
          'Did you get a group discount?',
          'Try a little less window shopping.',
        ],
      )
    if (f > 0 && f < 1000 && r?.n && r.stars === 0 && !stories.length && f >= 20)
      add(
        'The silent supporters',
        fans + '. 0 stars on your non-forks.',
        [
          'Apparently everyone is saving the first star for a special occasion.',
          'They found the Follow button. Send a screenshot of the other one.',
          'Your audience has collectively agreed to leave no fingerprints on the merchandise.',
        ],
        [
          'The first one gets naming rights.',
          'Maybe the star button needs a tutorial.',
          'A masterclass in polite distance.',
        ],
        'stars',
      )
    if (big && r?.received >= 1000)
      add(
        'The family reunion',
        count(r.received, 'fork') + ' received across ' + count(r.n, 'non-fork project') + '.',
        [
          'Your code has an impressive family tree.',
          'One group photo and GitHub runs out of horizontal space.',
          'That’s a lot of developers who looked at your work and said “I can fix them.”',
        ],
        [
          'The forks are bringing dessert.',
          'Good luck with the seating plan.',
          'Nobody wants to merge the family tree.',
        ],
      )
    if (big && p.following > 0 && f >= 100 * p.following)
      add(
        'The velvet rope',
        fans + ' and you follow ' + count(p.following, 'account') + '.',
        [
          'You keep a wonderfully short reading list.',
          'What’s the dress code for getting a follow back?',
          'The acceptance rate for your feed makes a PhD programme look like an open house.',
        ],
        [
          'One seat just opened up.',
          'Is there a referral programme?',
          'Applications are closed indefinitely.',
        ],
      )
    if (big && n > 0 && f >= 2 * n)
      add(
        'Crowd control',
        fans + ' and ' + count(n, 'public repo') + '.',
        [
          'A tiny convention for every project.',
          'Evenly split, that’s about ' +
            Math.round(f / n).toLocaleString('en-US') +
            ' people per repo. Who’s bringing chairs?',
          'One explanatory comment could save an entire town a very bad afternoon.',
        ],
        [
          'More chairs, please.',
          'The README needs a bouncer.',
          'Congratulations on your support queue.',
        ],
      )
    if (big)
      add(
        'The press office',
        fans + ' on GitHub.',
        [
          'People are rooting for your next release.',
          'I bet you type “minor fix” with the caution of a diplomat.',
          'Your next typo will have a tutorial, a reaction video and a competing standard by lunch.',
        ],
        [
          'Autographs after the build.',
          'Please direct questions to the README.',
          'No comment is also a comment.',
        ],
      )
    if (f >= 100 && f < 1000 && n > 0 && f >= n * 4)
      add(
        'A very public beta',
        fans + ' and ' + count(n, 'public repo') + '.',
        [
          'A ready-made testing team.',
          'You’ve got about ' +
            Math.round(f / n) +
            ' people per repo and still have to ask “can you reproduce it?”',
          'You gathered a focus group and gave them source code instead of refreshments.',
        ],
        [
          'Save them a test build.',
          'Works on your machine, at least.',
          'The bug reports are the refreshments.',
        ],
      )
    if (f > 0 && f < 1000 && r?.n >= 5 && r.forks > r.n)
      add(
        'The lending library',
        fans + ', ' + count(r.forks, 'fork') + ' and ' + count(r.n, 'non-fork repo') + '.',
        [
          'You like to read before you write.',
          'I came for the original work and found a very well stocked reference section.',
          'You’ve made the Fork button your most productive collaborator.',
        ],
        [
          'Please return by Friday.',
          'Are late fees payable in stars?',
          'Your library card is overheating.',
        ],
      )
    if (big && stories.length < 4)
      add(
        'The public rehearsal',
        fans + '.',
        [
          'The audience arrived before the curtain went up.',
          'Even your test branch has enough potential viewers to sell ads.',
          '“Just testing” is a dangerous sentence when the audience can fill an arena.',
        ],
        ['Break a leg.', 'No pressure. Just witnesses.', 'The screenshots are forever.'],
      )
    return stories
  }
  function write(p, a, level, v, base) {
    const tone = ['Friendly', 'Savage', 'Brutal'].indexOf(level)
    const pick = (...values) => values[tone]
    const r = p.inventory,
      f = p.followers,
      options = []
    const label = (s) => (s.length < 32 ? s : s.slice(0, 27) + '…')
    const facts = {}
    const add = (kind, fact, ...lines) => {
      facts[kind] = fact + ' ' + pick(...lines)
      options.push(facts[kind])
    }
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
            'name',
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
            'name',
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
            'share',
            '“' + label(top.name) + '” earned ' + pct + ' your non-fork stars.',
            'Someone gets the big slice of cake.',
            'A group project where one person did the presentation.',
            'Give it a chiropractor. It’s carrying the portfolio.',
          )
        }
        if (forks >= n)
          add(
            'forks',
            count(forks, 'fork') + ' next to ' + count(n, 'non-fork repo') + '.',
            'A well-stocked kitchen.',
            'Your cutlery drawer has better coverage than most test suites.',
            'At this point GitHub should offer you a dishwasher.',
          )
        if (empty >= 2 && empty * 3 >= n)
          add(
            'empty',
            empty + ' of your ' + n + ' non-fork repos have no description.',
            'You love a surprise.',
            'The onboarding process is a treasure hunt.',
            'Your elevator pitch is twelve floors of silence.',
          )
        if (language && language[1] >= 2) {
          const [lang, k] = language
          const riffs = {
            C: [
              'You like to manage your own memory.',
              'Even the compliments need to be freed manually.',
              'The real memory leak is remembering which pointer owns what.',
            ],
            Java: [
              'There’s always room for another class.',
              'How many factories does it take to make a weekend project?',
              'By the time the class name ends, the sprint is over.',
            ],
            JavaScript: [
              'A flexible definition of equality.',
              'Your type checker is a very brave user clicking around.',
              'The only thing keeping this together is a handshake between null and undefined.',
            ],
            TypeScript: [
              'The red squiggles keep you company.',
              'How long did it take to type the thing that checks the types?',
              'Somewhere a single “as any” is holding the whole legal agreement together.',
            ],
            Python: [
              'You give whitespace the respect it deserves.',
              'How many virtual environments are currently named “new”?',
              'One misplaced space and the entire department reports to a different manager.',
            ],
            Rust: [
              'You’ve made peace with the borrow checker.',
              'Your compiler gets more say in your plans than your friends do.',
              'Nothing says independence like asking permission to keep a string.',
            ],
            Go: [
              'A little error checking never hurt anyone.',
              'I assume the other repos are just there to handle the error.',
              'How much of that is “if err != nil” wearing a different hat?',
            ],
            HTML: [
              'Home is where the div is.',
              'The nesting dolls would like their layout back.',
              'That closing tag is on a different continent by now.',
            ],
          }
          const fallback = [
            'You’ve found a comfort language.',
            'If ' + lang + ' gave out air miles, you’d be flying first class.',
            'The other languages must charge rent.',
          ]
          const dominant = [
            'You’ve picked a favourite.',
            'That’s less a tech stack and more a long-term relationship.',
            'The language dropdown could have been a checkbox.',
          ]
          const line =
            k === n && n >= 4 ? dominant : Object.hasOwn(riffs, lang) ? riffs[lang] : fallback
          add('language', lang + ' leads ' + k + ' of your ' + n + ' non-fork repos.', ...line)
        }
        if (archived)
          add(
            'archive',
            count(archived, 'non-fork project') + ' in the archive.',
            'You even tidy up after yourself.',
            'A retirement plan for side projects.',
            'At least something here got a proper ending.',
          )
        if (r.received > 0)
          add(
            'received',
            count(r.received, 'fork') + ' received across your non-fork repos.',
            'Your projects are getting little spin-offs.',
            'Your code has a franchise. Where are the royalties?',
            'Other developers have officially requested their own copies of the problem.',
          )
        if (r.showcased >= 2)
          add(
            'homepages',
            count(r.showcased, 'project') + ' with homepage links.',
            'A little neighbourhood of your own.',
            'Your side projects need their own postcode.',
            'The portfolio has a portfolio. Somebody stop the recursion.',
          )
        if (r.active >= 3)
          add(
            'active',
            count(r.active, 'non-fork repo') + ' saw pushes in the last 90 days.',
            'Your tabs must be getting cosy.',
            'Your idea of focus is a browser window per idea.',
            'The context switching alone deserves a CPU upgrade.',
          )
        if (n > s && n >= 3 && !options.length)
          add(
            'volume',
            count(n, 'non-fork project') + ', ' + count(s, 'star') + '.',
            'Plenty of room for a breakout hit.',
            'You’re opening restaurants faster than people can leave reviews.',
            'Your New Repository button is winning the race against public interest.',
          )
        if (top.stargazers_count > 0 && top !== named && top.name !== named?.name)
          add(
            'top',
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
        'bio',
        'No public bio.',
        'You left room for a plot twist.',
        'The one field that required plain English defeated you.',
        'An empty bio. Finally, a feature with no bugs.',
      )
    if (p.publicCount > 0 && p.year && Number(p.year) < new Date().getUTCFullYear())
      add(
        'year',
        'On GitHub since ' + p.year + ', with ' + count(p.publicCount, 'public repo') + '.',
        'That’s quite a scrapbook.',
        'How many of those started with “this should only take a weekend”?',
        'An archaeological dig with version control.',
      )
    const seed = Array.from(p.name).reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 0)
    const repoLine = options.length ? options[(seed + v) % options.length] : null
    const full = !a.fallback && a.days > 0
    let weekend
    if (full && a.days >= 4 && a.grid.every((x) => x != null)) {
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
    const cadence = full ? base.lines[2] : base.lines[0]
    const streak =
      full && a.streak === 1
        ? pick(
            'One day is your longest streak. A collection of tiny premieres.',
            'One-day best streak. Every contribution day is a comeback tour.',
            'One day in a row. You built a calendar of pilot episodes.',
          )
        : cadence
    // Keep the most distinctive comparison in the opening, including in Battle Mode.
    const stories = angles(p, a, pick)
    const story = stories[v] || (v === 0 && f > 0 ? { line: audience } : null)
    const big = f >= 10000
    const calendar = []

    if (full) {
      const peak = a.grid.indexOf(a.peak)
      if (peak >= 0 && a.days > 1 && a.peak >= a.total * 0.2) {
        const date = new Date(a.range[peak]).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          timeZone: 'UTC',
        })
        calendar.push(
          date +
            ' accounts for ' +
            a.peak +
            ' of ' +
            count(a.total, 'contribution') +
            '. ' +
            pick(
              'I hope you got a snack break.',
              'What was due on ' + date + '?',
              'The rest of the graph is riding that date like a stolen bicycle.',
            ),
        )
      }
      if (a.streak >= 30 && a.total < 20 * a.days && story?.covers !== 'streak')
        calendar.push(
          a.streak +
            ' days in a row. ' +
            pick(
              'Your contribution graph has a very persistent gardener.',
              'You’ve invented a Duolingo streak with merge conflicts.',
              'Even your weekends have a line manager.',
            ),
        )
      if (!big && a.days >= 14 && a.streak * 5 <= a.days && story?.covers !== 'days')
        calendar.push(
          count(a.days, 'active day') +
            ', longest streak ' +
            a.streak +
            '. ' +
            pick(
              'A nice collection of short stories.',
              'You keep renewing the free trial of consistency.',
              'You’ve mastered the art of being a recurring guest on your own project.',
            ),
        )
      if (a.grid.every((n) => n !== null)) {
        const recent = a.grid.slice(-30).reduce((s, n) => s + n, 0)
        const previous = a.grid.slice(-60, -30).reduce((s, n) => s + n, 0)
        if (recent >= 20 && recent >= 3 * previous)
          calendar.push(
            count(recent, 'contribution') +
              ' in the last 30 days, up from ' +
              previous +
              '. ' +
              pick(
                'Welcome to the comeback tour.',
                'I can practically hear the deadline approaching.',
                'Who sent you a calendar invite titled “performance review”?',
              ),
          )
        if (previous >= 20 && previous >= 3 * recent)
          calendar.push(
            count(previous, 'contribution') +
              ' in the previous 30 days, ' +
              recent +
              ' in the latest 30. ' +
              pick(
                'A little cooldown after the sprint.',
                'Did the free credits run out?',
                'Even your graph handed in its notice.',
              ),
          )
        if (weekend) calendar.push(weekend)
      }
      if (big && a.days > 0 && a.total >= 20 * a.days)
        calendar.push(
          count(a.total, 'contribution') +
            ' in ' +
            count(a.days, 'active day') +
            '. ' +
            pick(
              'One keyboard deserves a very nice holiday.',
              'Do you type with both hands and a foot pedal?',
              'The keyboard should be listed as a consumable.',
            ),
        )
      if (big && a.days > 0 && a.total < 20 * a.days) {
        const daily = Math.round((a.total / a.days) * 10) / 10
        calendar.push(
          count(a.total, 'contribution') +
            ' over ' +
            count(a.days, 'active day') +
            '. ' +
            pick(
              'The calendar is collecting autographs.',
              'About ' + daily + ' per active day. Do you get paid by the square?',
              'About ' + daily + ' per active day. You’ve turned a hobby into a factory shift.',
            ),
        )
      }
    }
    const headline = story?.line
    const top = r?.top
    let project = applause
    if (r?.n && top && r.stars > 0) {
      const intro = count(r.stars, 'star') + ' across ' + count(r.n, 'non-fork repo') + '. '
      const name = '“' + label(top.name) + '”'
      if (story?.covers === 'share')
        project =
          intro +
          name +
          ' leads with ' +
          count(top.stargazers_count, 'star') +
          '. ' +
          pick(
            'Give it a little trophy.',
            'Guess who gets the window seat.',
            'The others are padding the track list.',
          )
      else if (r.n > 1 && top.stargazers_count / r.stars >= 0.5 && r.stars >= 3) {
        const pct =
          top.stargazers_count === r.stars
            ? 'all of'
            : Math.min(99, Math.round((top.stargazers_count * 100) / r.stars)) + '% of'
        project =
          intro +
          name +
          ' has ' +
          pct +
          ' them. ' +
          (big
            ? pick(
                'Quite the headliner.',
                'The other projects are on the tour bus selling T-shirts.',
                'Your other repos are unpaid extras in its biopic.',
              )
            : pick(
                'We know who gets the window seat.',
                'The group project has a designated adult.',
                'Put the other repos down as dependants.',
              ))
      } else if (r.stars >= 1000 && r.received >= 100) {
        project =
          intro +
          count(r.received, 'fork') +
          ' received. ' +
          pick(
            'Your code has quite the extended family.',
            'Imagine the seating plan at that family reunion.',
            'That’s a lot of people who wanted a version they could change without asking you.',
          )
      } else if (r.n >= 10 && r.stars * 4 < r.n) {
        project =
          intro +
          pick(
            'Most of the collection is still underground.',
            'You’ve opened a shopping mall for a handful of window shoppers.',
            'Your repo list has a longer queue than your autograph table.',
          )
      } else if (big || r.stars >= 1000) {
        project =
          intro +
          name +
          ' leads with ' +
          top.stargazers_count.toLocaleString('en-US') +
          '. ' +
          pick(
            'Save it a seat up front.',
            'Guess which one gets mentioned at parties.',
            'It’s the only name the interviewer will remember.',
          )
      }
    }
    const starInLead = story?.covers === 'stars'
    const saturated = story?.covers === 'repos'
    const concrete = calendar[0] || (story?.covers === 'streak' ? base.lines[0] : streak)
    const specific =
      big && r?.top && r.top.stargazers_count > 0
        ? '“' +
          label(r.top.name) +
          '” alone has ' +
          count(r.top.stargazers_count, 'star') +
          '. ' +
          pick(
            'It’s earned a little corner office.',
            'The rest of the portfolio would like to borrow its publicist.',
            'That repo should charge the others rent.',
          )
        : null
    const signature = big
      ? (r?.forks >= r?.n && facts.forks) ||
        facts.language ||
        facts.archive ||
        facts.homepages ||
        facts.active ||
        facts.bio
      : facts.name
    const mainActivity =
      story?.covers === 'quiet' ? facts.active || facts.archive || facts.bio : concrete
    const firstDetail = starInLead ? specific || facts.forks : saturated && !r ? null : project
    const first = [
      headline || mainActivity,
      firstDetail,
      headline && mainActivity,
      signature,
      big &&
        !r &&
        a.streak > 1 &&
        a.total >= 20 * a.days &&
        count(a.streak, 'day') +
          ' straight at your best. ' +
          pick(
            'A little momentum goes a long way.',
            'Is the green square a contractual obligation?',
            'Even your calendar has a daily quota.',
          ),
      facts.bio,
      facts.active,
      facts.homepages,
      facts.archive,
      facts.forks,
      facts.language,
      facts.empty,
      facts.received,
      facts.name,
      facts.year,
      facts.top,
    ]
    const alternatives = [
      first,
      [
        headline || base.lines[0],
        repoLine,
        headline ? base.lines[0] : audience !== regularAudience ? audience : null,
        base.lines[1],
        base.lines[2],
      ],
      [
        headline || calendar[2] || base.lines[0],
        options[1],
        base.lines[2],
        options.at(-1),
        base.lines[3],
      ],
      [headline || base.lines[0], options[2], base.lines[1], repoLine, base.lines[3]],
    ]
    const lines = [
      ...new Set(
        [...alternatives[v], ...base.lines, ...options, project, audience].filter(Boolean),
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
    return {
      title: story?.title || (v ? titles[v - 1] : base.title),
      lines,
      closing: story?.closing || endings[v],
    }
  }
  return { write, analyse, repositories, band }
})()
