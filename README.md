# Sales Compensation Calculator — Multi-User Edition

A small web app where each sales rep logs in with their own username and
password and sees only their own compensation data. Built to be simple to
run and cheap (often free) to host — no database server to manage, no native
dependencies to compile.

## How it's built

- **server.js** — a small Express server. Handles login sessions and a
  handful of API routes (`/api/config`, `/api/months`) that are always
  scoped to whichever rep is currently logged in.
- **store.js** — reads/writes a single JSON file (`data/db.json`) as the
  "database." Good for a small team; not built for heavy concurrent traffic.
- **public/login.html** — the sign-in page.
- **public/app.html** — the calculator itself (same one you've seen, now
  pulling and saving data through the API instead of browser storage).

Passwords are hashed with bcrypt before they're ever written to disk — the
raw password is never stored.

## 1. Run it locally first

```
npm install
node add-rep.js alice "some-strong-password" "Alice Nguyen"
node add-rep.js bob "another-password" "Bob Torres"
npm start
```

Then open `http://localhost:3000` — it'll redirect to the login page.
Sign in as one of the reps you just created.

Useful commands:
- `node add-rep.js <username> <password> "<Display Name>"` — add a rep, or
  reset an existing rep's password (running it again with the same username
  overwrites the password).
- `node list-reps.js` — see everyone currently set up.
- `node remove-rep.js <username>` — delete a rep's login **and their saved
  data**. There's no undo.

## 2. Deploying so reps can reach it from anywhere

You need a host that keeps a Node process running continuously — this isn't
a static site, so it can't go on something like GitHub Pages. A few
straightforward, inexpensive options:

### Render.com (probably the easiest)
1. Push this folder to a GitHub repo (or use Render's "upload" flow if you'd
   rather not use git).
2. Create a new **Web Service** on Render, point it at the repo.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add an environment variable `SESSION_SECRET` set to some long random
   string (this is what encrypts session cookies — treat it like a
   password).
6. **Important:** Render's default filesystem is ephemeral — it resets on
   every redeploy, which would wipe `data/db.json` (all reps and their
   data). Add a **persistent disk** in Render's dashboard and mount it at
   `/opt/render/project/src/data` (or wherever this folder ends up) so the
   data file survives redeploys.

### Railway.app
Similar flow — connect the repo, it auto-detects Node, set `SESSION_SECRET`
as an environment variable, and attach a persistent volume for the `data/`
folder for the same reason as above.

### A company server / VPS you already control
If your IT team has a place to run a persistent Node process (a small VPS,
an internal server, etc.), this runs anywhere Node 18+ is available:
```
npm install
node add-rep.js ...   # set up your reps
SESSION_SECRET="something-long-and-random" NODE_ENV=production npm start
```
Put it behind a reverse proxy (nginx, Caddy) with HTTPS — session cookies
are marked `secure` in production, meaning they won't work at all over plain
HTTP.

## Adding and removing reps going forward

Whenever someone joins or leaves the team, run `add-rep.js` or
`remove-rep.js` **on the server** (e.g. via SSH, or your host's console/shell
feature). There's no admin page for this yet — it's a deliberate choice to
keep the surface area small, but it's a natural thing to add later if
you'd rather not touch a terminal each time.

## Honest limitations

- **Small-team scale.** The JSON-file store isn't built for dozens of people
  hitting it simultaneously. For a handful of reps, it's fine.
- **No password reset flow.** If a rep forgets their password, whoever
  manages the server runs `add-rep.js` again with a new password for them.
- **No manager/aggregate view.** Each rep sees only their own numbers, by
  design. If you want a manager to see everyone's data in one place, that's
  a separate feature — happy to build it if it'd help.
- **Back up `data/db.json` periodically** if it's not on a platform that
  handles backups for you — it's the only copy of everyone's data.
