# Sameer Bharti

Static HTML, CSS and JavaScript, Cloudflare Pages Functions, and one Cloudflare D1 database. The public site uses Instrument Serif, DM Sans and IBM Plex Mono. The home page and /activity start on LeetCode. Spotify secrets stay in Pages.

## Update the existing Cloudflare project

From the portfolio root on your own PC, with Git, Node.js 22.13+ and your existing Wrangler login:

    git pull --ff-only origin main
    npm run setup
    npm run deploy

Run commands separately. Stop on errors. Setup needs D1 read/write and Pages read/write access to the account that owns sameerbharti. If you granted only Pages permissions before, use `npx wrangler login` and include D1 access. If Wrangler asks which account, select the one that owns the portfolio. Use the existing free plan. There is no need to upload the Spotify secrets again.

Setup finds or creates the sameerbharti-journal database, generates a local wrangler.json binding named DB, and registers OWNER_KEY as a Pages secret. It stores a 64-character owner key in .owner-key.txt outside public, ignored by Git. Save that key in a password manager. Never commit, screenshot or send it. Production D1 is shared by your devices. Use the main production URL, not untrusted previews. The first journal request creates the entries table.

## Editing

- Open /blogs and choose Owner login. Use the key on each device. The key stays in page memory, clears on reload or Lock, and times out after 30 minutes without a keypress or pointer press. Save before leaving a page or letting it time out.
- Public posts are published immediately after confirmation. The newest public post is linked on the homepage. Private entries do not appear in the public API. Previously published text may still exist in copies others made. Use Private from the start for sensitive drafts.
- /dashboard is private. Use Add task, the checkbox, or Delete. Refresh or revisit to see changes made on another device. Revision checks prevent overwriting concurrent edits.
- /pictures accepts JPEG, WebP or PNG under 20 MB. Files are resized and re-encoded in the browser. Photos and captions are public. The illustration appears until the first photo.
- This is a single-owner journal with server-side access control, not end-to-end encrypted storage. Anyone with the key or sufficient Cloudflare account access can read the database. Do not keep passwords or sensitive records here.
- If the key is lost, use your authenticated Cloudflare account to rotate it. In PowerShell from the repository root run `node -e "require('fs').writeFileSync('.owner-key.txt',require('crypto').randomBytes(32).toString('hex'))"`, then run setup and deploy again. Keep only the latest key. Remove obsolete deployments if a key was compromised.

## Development

Use `npm test` for calendar and journal checks. Run `npx wrangler pages dev public` for local development after setup. Local D1 is separate. For local editing add OWNER_KEY to the ignored .dev.vars using a distinct random development key. Do not bulk-upload this file. Never put secrets in public. Pages serves index.html for section routes, so do not add a top-level 404.html.

The optional `node calendar.mjs` refreshes the dated LeetCode fallback. `node spotify.mjs` renews local Spotify authorization. Changes to code require another deployment. Posts, tasks and photos do not.

## Change the owner password

After initial setup, replace the contents of .owner-key.txt with one unique passphrase of 8–256 characters. Save as UTF-8. Leading and trailing whitespace is ignored. Keep this plaintext file private. Run `npm run password` from the repository root. It updates OWNER_KEY with a derived credential via stdin and deploys the current working copy. It does not change Spotify secrets or database records. Existing generated keys still work until changed. Test on the main production address. Previous deployment URLs may retain old credentials, so retire old deployments if a credential was exposed.


## Dashboard and activity

Open /dashboard and enter your existing owner password. /todo also opens the task list. Tasks support priority and deadline. Journal entries, internship stages, DSA practice, bookmarks, daily habit checks and notes use the existing owner-only records in D1. Private blogs use the existing private editor. No new bindings or database migration are needed. Habit dates use India time. Refresh or revisit a tab to pick up changes from another device.

The LeetCode difficulty counts are all-time totals. Calendar streaks count consecutive UTC submission days in the displayed 365 days, including a streak ending yesterday if today is still empty. Streaks are suppressed for partial snapshots with missing years. GitHub retains its existing contribution calendar.

Each project opens a separate route under /projects. The GoQueue simulation runs in the browser, independent of the Go server. It demonstrates scheduling rather than measured throughput. Social preview metadata targets https://sameerbharti.pages.dev/share.jpg.

Run npm test for simulated API, SQLite privacy, dashboard and project checks. After npm run deploy, check /dashboard, /activity and /projects/goqueue at the production address. Check the returned URL if the deployment is a preview.
