# SDP — Astrology Reports & E‑commerce (Next.js)

A Next.js storefront and astrology reports platform.

Quick overview:
- Product listings, cart, checkout and orders
- Astrology reports and rashi pages
- Admin-style DB migration & seed helpers in `frontend/db/`

## Tech stack
- Frontend: Next.js (App Router), TypeScript, Tailwind CSS
- ORM / migrations: Drizzle (see `drizzle.config.ts`)
- Database / Auth: Supabase (environment configured via `env.example`)

## Quick start
1. Clone the repo:

```bash
git clone https://github.com/shinobiwanshin/SDP.git
cd SDP/frontend
```

2. Copy environment example and fill values:

```bash
cp env.example .env.local
# Edit .env.local with your Supabase and other secrets
```

3. Install dependencies and run dev server:

```bash
npm install
npm run dev
```

Open http://localhost:3000 to view the app.

Notes: if you use `pnpm` or `yarn`, substitute the package manager commands accordingly.

## Database, migrations and seeds
- Migration and seeding helpers live in `frontend/db/`.
- You can run the TypeScript migration/seed scripts with `npx ts-node` (or via any project script if provided):

```bash
# from frontend/
npx ts-node ./db/migrate.ts
npx ts-node ./db/seed.ts
```

If your environment or workflow uses compiled JS, build first and run the compiled scripts instead.

## Build & production

```bash
npm run build
npm run start
```

For container or cloud deploys, build the app and use the appropriate platform docs (Vercel, Docker, etc.).

## Important files & folders
- `frontend/` — Next.js app code
- `frontend/app/` — App router pages and API routes
- `frontend/components/` — UI components
- `frontend/db/` — migration/seed helpers and scripts
- `drizzle/` — SQL migrations and snapshots
- `env.example` — example environment variables

## Contributing
- Open issues and PRs against the `main` branch.
- For database changes, add migrations under `drizzle/` and update `frontend/db/` scripts as needed.

## Troubleshooting
- If you see TypeScript runtime script issues when running DB scripts, install `ts-node` locally or run compiled JS.
- Check `.env.local` for missing keys (Supabase URL/Key, etc.).

## License
This project follows the repository LICENSE file.

---

If you want, I can also:
- Add badges (build, license, dependencies)
- Add a short developer setup checklist with exact `package.json` scripts
- Create a `CONTRIBUTING.md` with PR guidelines
