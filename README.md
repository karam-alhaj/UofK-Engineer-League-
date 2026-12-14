# University Engineering League

A complete Node.js, Express, SQLite and vanilla JavaScript football tournament platform.

## Run

```powershell
npm install
$env:ADMIN_PASSWORD = "choose-a-unique-password-of-at-least-12-characters"
npm run seed
Remove-Item Env:ADMIN_PASSWORD
npm start
```

On macOS/Linux, set the variable for the seed command like this:

```sh
ADMIN_PASSWORD="choose-a-unique-password-of-at-least-12-characters" npm run seed
npm start
```

Use your own strong password (at least 12 characters). The seed command hashes it before storing it. To change the admin password on an already-seeded database, set `ADMIN_PASSWORD` and run `npm run seed` again; existing league data is left unchanged. If the variable is omitted on an already-seeded database, the seed command does nothing.

Open http://localhost:3000

## Persistent hosting storage

The app uses `data/league.db` and `server/uploads` by default. On a hosting
platform, mount a persistent disk and configure both paths to locations on that
disk:

```text
DB_PATH=/persistent-data/league.db
UPLOADS_PATH=/persistent-data/uploads
```

The directories are created automatically. Keep the same disk mounted across
restarts and deployments. If only `DB_PATH` is configured, uploaded images still
use the default `server/uploads` directory and may be lost during replacement.

## Admin

- Login: http://localhost:3000/admin/login.html
- Username: `admin`
- Password: the value supplied as `ADMIN_PASSWORD`

`ADMIN_PASSWORD` is the source of truth when it is configured. Changing it and restarting the service immediately changes the admin login password; the database does not need to be reset. The password must contain at least 12 characters.

### Recover an existing deployment

Set `ADMIN_PASSWORD` in the hosting environment to a new unique password with at least 12 characters, then restart or redeploy the service. Log in with username `admin` and that new environment password.

If `ADMIN_PASSWORD` is not configured, the server falls back to the password hash stored in the SQLite database. Never commit the password or expose it in frontend code.

## Features

- Public home, groups, teams, players, team details, matches, standings, top scorers and about pages
- Exactly six fixed groups
- Automatically calculated standings and goal rankings
- Protected session-based admin dashboard
- Team, player, group, match, score, goal and Man of the Match management
- Logo and player photo uploads
- SQLite persistence and transaction-based match updates

## Structure

- `public/` — HTML, CSS, JavaScript and assets
- `server/routes/` — public, authentication and admin APIs
- `server/database/` — SQLite initialization and seed script
- `server/uploads/` — uploaded images
- `server/middleware/` — admin route protection
