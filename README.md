# GitCooked

How cooked is your GitHub? Enter a username, pick Friendly, Savage or Brutal, and get a roast you can save as a PNG or PDF. Try **Sample roast** if you just want to see the report.

The jokes are written by hand. The browser picks lines based on the profile, from long coding streaks to that one repo doing all the work for your star count. No AI service or API key is needed.

## Run it locally

The files in `dist/` are the source. There’s no build step.

```sh
python3 -m http.server 8080 --directory dist
```

Open [localhost:8080](http://localhost:8080). For Vercel, import the repository with the **Other** preset. The included config serves `dist/`.

## How it works

- `dist/app.js` fetches public data, draws the report and handles downloads. Shared links regenerate the report, so the numbers can change. Save a copy to keep today's version.
- `dist/engine.js` checks the contribution calendar, repositories and profile details to choose the jokes.
- `dist/battle.js` compares two handles across seven rounds. Ties and unavailable stats give neither player a point.

The browser sends the username to the [GitHub REST API](https://docs.github.com/en/rest) for public profile and repository data and to [GitHub Contributions API](https://github-contributions-api.jogruber.de/) for the calendar. The six-month graph counts contributions, which include more than commits. GitCooked has no access to private repositories.

GitHub limits anonymous requests. If a lookup hits the limit, try again later. When only part of a repository list is available, GitCooked skips totals it can't verify.

## Run the tests

With Node.js 20 or newer, run these from the repository root.

```sh
node test.cjs
node battle.test.cjs
```

The tests use sample profiles so they don’t use your GitHub request quota.

---

Built by [Yash Sikarwar](https://yash-sikarwar.vercel.app/) · [GitHub](https://github.com/YashSikarwar28)
