# Dependency care

Read by the `dependency-care` skill (weekly and monthly passes). Pins and their reasons are the `description` of each rule in `.github/renovate.json`.

- **Merge triggers:** `deploy.yml` (`Deploy to Production`): job `Migrate` runs `bun run db:migrate` against the production database, then job `Deploy` builds on Vercel and switches the domain. Every push to `main` deploys, `.github/`-only changes included.
- **Smoke test:** `https://infercheck.eu/` answers 307 to `/en`; `https://infercheck.eu/en`, `/de`, `/en/providers`, `/en/provider/mistral` and `/sitemap.xml` answer 200.
- **Deploy gate:** job `deploy` of `deploy.yml`: `vercel deploy --prod --skip-domain`, the Smoke test (`.github/scripts/smoke.sh`) on the deployment URL, then promote through the REST API.
- **Rollback:** automatic: job `deploy` promotes the previous deployment when the Smoke test on the domain fails after the switch.
- **Failure alert:** job `alert` of `deploy.yml`: issue labelled `deploy-failed` that mentions `@carlonoelle`.
- **Revert unsafe when:** the `Migrate` job of the `Deploy to Production` run applied a new migration (a file in `drizzle/` that the previous deploy did not have).
- **Checks:** `scripts/gate fast` in the repository root. `bun run build` needs a database and runs only in CI (`Build` job, secret `DATABASE_URL_DEV`).
- **Local env:** none for `scripts/gate fast`; the build env is the `env:` of the `Build` job in `.github/workflows/ci.yml` and exists only in CI. `paseo.json` copies `.env.local` into every worktree and it may point at production: delete it in the pass's worktree before running anything.
- **Migration drift:** with `DATABASE_URL` unset and no `.env.local`: `bunx drizzle-kit check`, then `bun run db:generate`; a new file in `drizzle/` is drift. Neither needs a database. A throwaway Postgres is started as in the skill's Throwaway containers: unique name, ephemeral loopback port, removed on exit; `drizzle-kit migrate` cannot reach it, the only installed driver (`@neondatabase/serverless`) connects through a WebSocket proxy only.
- **Migration checks:** `ci.yml`, job `check`: `Migrations complete` (`drizzle-kit generate` writes nothing; the schema depends on no environment variable) and `Migrations additive` (`scripts/check-migrations.ts`, exceptions in its `APPROVED`).
- **Runtimes:** Bun: `bun-version` in `.github/workflows/ci.yml` and `deploy.yml` (repo). Node: managed: Vercel project setting "Node.js Version" (no `engines` in `package.json`); `@types/node` has no rule yet. Postgres: managed: Neon project version.
- **Infrastructure as code:** none; the Vercel project is configured in its dashboard, `vercel.json` only holds the cron.
- **Frameworks alone:** Next.js / React; Drizzle.
- **Extra hard limits:** none.
- **Merge window:** weekly until 07:00, monthly until 08:00 (Europe/Berlin).
- **Decision owner:** `carlonoelle`
- **Language:** English.
