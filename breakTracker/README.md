# Break Tracker

A small, fully responsive web app for tracking breaks during a shift, to the second,
while the official active-time counter is not available. It has two pages: the tracker (`/`)
and a user guide (`/docs`) that colleagues can read before using it. It is a personal count only: it is not connected
to Astra or any company system, and it is not an official record.

## How it counts

Defaults (changeable under **Settings**):

| Setting | Default |
| --- | --- |
| Target active time per shift | 7:10 |
| Paid break allowance | 50 min |
| Unpaid break | 30 min |

- **Active time** = time since you pressed *Start shift* − all paid and unpaid breaks.
- Paid and unpaid breaks have separate allowances. Going over shows a negative number in red.
- Counting is **per shift**, not per calendar day, so a shift that crosses midnight works.
- **Expected end** = when you reach the target if you also take all remaining paid and unpaid break time.
- Every time is saved as a timestamp rounded to the whole second, so the numbers stay
  correct when the tab sleeps in the background or the computer goes to sleep.

## Logging breaks

- **Timer:** *Start paid break* / *Start unpaid break*, then *End break*.
- **Afterwards:** enter minutes and seconds (e.g. 10 min 0 s) and press *Deduct*.
  The break is logged as ending right now.
- Any finished break can be edited (type, start and end to the second) or deleted.
  Overlapping breaks and breaks outside the shift are refused.

## Where the data lives

Everything is stored in the browser's `localStorage` on that one computer and browser.
Nothing is sent to a server, and colleagues cannot see each other's data.
Clearing browser data deletes it, so use **Download backup** now and then
(*Restore from backup* brings it back, also on another computer).

## Run locally

Requires Node.js 22.22 or newer (React Router v8 needs it).

```bash
npm install
npm run dev      # development server
npm test         # unit tests for the calculations
npm run build    # production build into dist/
```

## Deploy to Netlify

**Option A, drag and drop (no Git):**

1. `npm install` and `npm run build`
2. Open <https://app.netlify.com/drop> and drag the `dist` folder onto the page.
   `dist` already contains the `_redirects` file (copied from `public/`), so opening or
   refreshing `/docs` directly works instead of showing a 404.
3. To update later, build again and drag the new `dist` folder onto the
   drop area under *Production deploys* in the project's dashboard.

**Option B, from a Git repository (updates deploy automatically):**

Push this folder to GitHub/GitLab and import the repository in Netlify.
`netlify.toml` already sets the build command (`npm run build`), the publish
directory (`dist`) and Node 22. The `_redirects` file handles the `/docs` route here too.

## Project structure

```
public/
  _redirects  "/* /index.html 200" so client-side routes work on Netlify
src/
  lib/        calculations, formatting, storage, state reducer (+ tests)
  hooks/      useAppState (localStorage, sync between tabs), useNow (1 s tick)
  components/ UI pieces and Layout (header, navigation)
  pages/      TrackerPage, DocsPage, NotFoundPage
  App.tsx     routes (React Router, declarative mode)
```

Stack: Vite, React 19, React Router v8, TypeScript, Tailwind CSS v4 (via `@tailwindcss/vite`), Vitest.

Layout: one column on phones (with a bottom bar for a running break), two columns from
1024 px. The guide gets a sticky table of contents on wide screens.
