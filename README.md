# LooLoot by RAXDEV · v1.0.0

**Business on company time.**

LooLoot is a humorous, privacy-first web app that works out how much money you earn while on the toilet during paid working hours. Start the meter when you sit down, watch your salary tick up live, collect the money in an in-game wallet, level up, and buy better toilets that earn more, all the way to the 24K Gold Toilet.

- Live earnings meter with an odometer counter, pause/resume/finish and discard
- Accurate timing even when the tab is in the background, the phone is locked, or the page reloads
- Daily, weekly, monthly, yearly and lifetime statistics with an interactive chart (7 days, 30 days, 12 months) and a yearly projection
- Session history grouped by day, with delete
- In-game economy: a wallet filled by every session, XP and five levels, and a toilet market (see below)
- 34 currencies, including the strongest in the world: Kuwaiti dinar, Bahraini dinar, Omani rial, Jordanian dinar, Cayman dollar, pound and Swiss franc
- Send to a friend through WhatsApp, Viber, Telegram, Messenger, Facebook, X, Threads, LinkedIn, Reddit, email, SMS, the phone's share menu, or a copied link or message. The friend gets a welcome bonus, the sender a one-time bonus (see below)
- Landing page with an animated golden-toilet hero, a currency ribbon and a live demo in any currency
- 29 achievements (bronze, silver, gold, legendary), toast notifications and downloadable/shareable PNG certificates
- Editable profile: name, job title, avatar, salary, currency, hours and days
- Dark and light themes (plus "follow system"), English and Slovenian
- Optional sound effects, synthesised with the Web Audio API (no audio files)
- Installable PWA with offline support
- JSON backup export and import
- No account, no backend, no tracking. All data stays in `localStorage`.

## Tech stack

React 19, TypeScript, Vite 6, Tailwind CSS 4, Framer Motion, Lucide icons, Vitest.

## Getting started

Requires Node.js 18.18+ (20 or 22 recommended).

```bash
npm install
npm run dev        # http://localhost:5173
```

Open `/` for the landing page and `/#app` for the app.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then build to `dist/` |
| `npm run preview` | Serve the production build locally (test the PWA here) |
| `npm test` | Run the unit tests once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run typecheck` | TypeScript only |
| `npm run icons` | Regenerate PNG icons from `brand/*.svg` (run `npm i -D sharp` first) |

## How the money is calculated

```
working seconds per month = hours per day × 3600 × days per week × 52 / 12
rate per second           = monthly salary ÷ working seconds per month
earned                    = session seconds × rate per second
```

Example: €3,000 a month, 8 hours a day, 5 days a week is 173.3 paid hours a month, so €17.31 an hour or €0.29 a minute. A 10-minute visit earns €2.88.

The rate is locked when a session starts, so editing your salary later does not rewrite past sessions. Stats add up sessions in your current currency only and tell you how many were left out.

## Wallet, XP, levels and the toilet market

Every finished session adds coins to a virtual wallet: real earnings × the multiplier of the equipped toilet. The multiplier is locked when the session starts. Statistics and history always show the real salary share; the bonus only affects the wallet.

| Toilet | Price | Required level | Wallet earnings |
| --- | --- | --- | --- |
| Office Classic | free | 1 | ×1 |
| Turbo Flush | 50 | 1 | ×1.5 |
| Marble Executive | 100 | 3 | ×2 |
| 24K Gold Toilet | 200 | 5 | ×3 (300%) |

Prices are 50/100/200 in EUR, USD, GBP and CHF, and converted to similar amounts for other currencies (for example 8,000 JPY).

XP: 10 per session plus 2 per full minute (counted up to 30 minutes), plus 25 per achievement. Levels start at 0, 100, 300, 600 and 1,000 XP: Intern, Junior Sitter, Senior Sitter, Regional Manager, Toilet CEO. XP and the wallet are derived from your sessions and purchases, so they always match your history. Buying asks for a second tap to confirm. The wallet is play money: no real payment is ever taken.

The logic lives in `src/lib/economy.ts` and is covered by `economy.test.ts`.

## Send to a friend

Invite links look like `https://raxdev-apps.github.io/looloot/#invite-Janez`. When someone opens one and finishes setup, they get a welcome bonus of 10 (EUR, USD, GBP, CHF; converted for other currencies) in their wallet and the "Referred by a Friend" achievement. The sender gets a one-time bonus of 5 and the "Headhunter" achievement the first time they share. There are no accounts or servers, so the app cannot confirm that the friend actually joined; that would need a backend (for example Supabase) and is planned for a later version.

Set `VITE_SHARE_URL` at build time to force the address used in invite links. Without it, the page's own address is used.

## How the timer stays accurate

A session is stored as a list of `{ start, end }` timestamp segments. Elapsed time is always computed from `Date.now()` rather than by counting ticks, so:

- background tabs, which throttle timers, catch up the moment they are visible again
- a locked phone or closed tab keeps "running" because the start time is saved in `localStorage`
- pausing closes a segment and resuming opens a new one, so paused time never counts
- a clock that jumps backwards never produces negative time

Sessions under 5 seconds are discarded as accidental taps.

## Tests

`src/lib/__tests__/` covers:

- `salary.test.ts`: rates, proportional earnings, a full month paying exactly one salary, invalid input, rounding, projection
- `timer.test.ts`: background accuracy, pause/resume, idempotent controls, clock skew, finishing while paused, duration formatting
- `economy.test.ts`: prices and levels of the market, local price conversion, XP and level thresholds, wallet balance, the multiplier applied to coins but not to real earnings, buy rules
- `stats.test.ts`: Monday-based weeks, period summaries, chart buckets, streaks across month boundaries, history grouping, achievement unlocking

## Project structure

```
brand/                 Logo SVGs (mark, full logo, maskable icon source)
public/                Favicon, PWA icons, manifest, service worker, OG image
scripts/               Icon generator
src/
  lib/                 Pure logic: salary, timer, stats, achievements, storage, i18n, formatting,
                       certificate rendering, sound, React hooks
  state/store.tsx      App state, persistence, achievement checks, toasts
  components/          Brand (logo + illustrations), rolling counter, chart, toasts, UI primitives
  pages/               Landing, Onboarding, Meter, Stats, Shop, History, Awards, Profile
```

## PWA and offline

- `public/manifest.webmanifest` defines name, colours, icons (including a maskable icon) and shortcuts.
- `public/sw.js` is a small hand-written service worker: network-first for pages with an offline fallback, cache-first for hashed assets and Google Fonts.
- The service worker is registered only in production builds. Use `npm run build && npm run preview` to test installation.
- On Android/desktop Chrome and Edge the app shows a real "Install app" button when the browser offers it. On iPhone the profile page explains Share → Add to Home Screen.

When you change `sw.js`, bump `VERSION` inside it so old caches are cleared.

## Deployment

The app is a static site with a relative base path, so the same build works at a domain root or in a sub-folder.

### GitHub Pages (recommended for RAXDEV)

1. Create a repository, for example `looloot` in the `raxdev-apps` account.
2. Upload the contents of this folder (not the folder itself) and commit to `main`.
3. In the repository go to Settings → Pages and set Source to "GitHub Actions".
4. The included workflow (`.github/workflows/deploy.yml`) installs, tests, builds and publishes on every push. The app appears at `https://raxdev-apps.github.io/looloot/`.
5. Tag the release: Releases → Draft a new release → tag `v1.0.0`.

### Other hosts

Vercel, Netlify and Cloudflare Pages: build command `npm run build`, output folder `dist`. `vercel.json` and `public/_headers` set cache headers for the service worker and assets.

Routing uses the URL hash (`#app-stats`, `#invite-Janez`), so no server rewrite rules are needed.

## Pricing

Everything is free: every feature, toilet, currency and achievement. There are no purchases in v1.0. Ads may be added in a later version.

## Data and privacy

All data is stored under the `looloot:v1` key (older `pooppay:v1` data is read automatically) in the browser's `localStorage`. Nothing is sent to a server. The only external request is for the Google Fonts stylesheet (Bricolage Grotesque and Instrument Sans). To remove it, delete the font `<link>` tags in `index.html`; the app falls back to system fonts. Users can export a JSON backup, import it on another device, or delete everything from the profile page.

## License

Add the license of your choice before publishing.
