# Divinity OSRS clan website

The site is plain HTML, CSS and JavaScript. Every change saved to `main` goes live within a few minutes.

## What updates by itself

`tools/refresh.py` runs on GitHub every 3 hours and refreshes `data/stats.js`. It only reads public pages and uses no keys.

- **Wise Old Man:** members, ranks, leaderboard, clan totals, achievements and staff stats
- **TempleOSRS:** collection logs
- **OSRS hiscores (every 6 hours):** capes, raid tiers, maxed, collection log ranks and total level ranks

To refresh right away, open **Actions**, then **Update stats and publish site**, then **Run workflow**.

## What to change by hand

| Change | File |
|---|---|
| Past events | `events/events.js`, with pictures in `images/events/` |
| Upcoming event times | the end of `events/events.js` |
| Upcoming event title, dates and picture | `index.html`, search for `upev` |
| Staff members | the `LEAD` line in `data/stats.js` (their stats then update by themselves) |
| Staff Discord usernames | `STAFF_DISCORD` in `js/app.js` |
| Page text | `index.html` |

Everything in this repository is public. Never add passwords or the Wise Old Man or TempleOSRS group keys.
