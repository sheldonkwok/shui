# Agent Guidelines

This document provides guidelines for AI agents working on the shui project.

## Technical Notes

The project uses PGlite (in-process PostgreSQL) for its database. No external database process is needed — PGlite runs embedded in Node.js. Data is stored in the `./pglite` directory. Run `pnpm migrate` to push the schema.

Always use **pnpm**, never npm.

Use execa instead of execSync for shelling out.

## Styling

Always use Tailwind CSS with `cva` (class-variance-authority) for component styling. Define styles as `cva(...)` constants at the top of the file and apply them as `styleName()` in JSX.

## External APIs

### GBIF — Plant Species Lookup

Base URL: `https://api.gbif.org/v1`. No authentication required for read-only endpoints.

- **Species match** (exact lookup by name) — returns full taxonomic hierarchy, confidence score, and match type:
  ```
  GET /species/match?name=Dracaena+marginata
  ```
- **Species search** (by query string) — paginated with `limit` and `offset`; `status=ACCEPTED` filters out synonyms:
  ```
  GET /species/search?q=dracaena&rank=SPECIES&status=ACCEPTED
  ```

Response fields of note: `scientificName`, `canonicalName`, `rank`, `status`, `confidence`, `matchType`, `kingdom`, `phylum`, `order`, `family`, `genus`, `speciesKey`.

- **Vernacular names** — common names for a taxon, filter by `language=eng`:
  ```
  GET /species/{key}/vernacularNames
  ```

GBIF is not used for photos (its occurrence search is rate limited). Claude finds reference photos with web search in chat.

### Open-Meteo — Rain Waterings

`src/rain.ts` reads daily rain totals (inches, in the garden's local days) for the garden's ZIP code (`GARDEN_ZIP`) from `https://api.open-meteo.com/v1/forecast` (no authentication). The forecast API takes coordinates, so the ZIP is first looked up with Open-Meteo's geocoding (`https://geocoding-api.open-meteo.com/v1/search?name=<zip>&countryCode=US`), which also gives the timezone. Each day with more than half an inch of rain (`RAIN_WATERING_INCHES`) is logged as a garden irrigation run with its `rain_date` set; the column is unique, so a day is never logged twice. It checks the last 3 full days, so a skipped run is caught up.

### Vercel Cron Jobs

`src/api/cron.ts` serves `/cron/*` routes for Vercel Cron Jobs, outside the Google sign-in. Vercel calls them on the production deployment with `Authorization: Bearer $CRON_SECRET`; without `CRON_SECRET` set they refuse every request. Schedules live in `CRONS` in that file. Waku's Vercel adapter writes `.vercel/output/config.json` itself, so `pnpm build` runs `scripts/vercel-crons.ts` afterwards to add `CRONS` there; don't put crons in a `vercel.json`. `/cron/record-rain` runs the rain check above every morning.

## MCP Server

`src/api/mcp.ts` serves an MCP endpoint at `/mcp`. Besides read-only tools, it supports adding garden plants from a photo taken in Claude: the `add_garden_plant` prompt (and the server instructions) walk Claude through identifying the plant, calling `lookup_species` for the accepted name and common names and web-searching for reference photos to show in its first reply, confirming the species, proposing pruning windows for USDA zone 10b (`GARDEN_ZONE`) with cited sources, and finally calling the `add_garden_plant` tool, which creates an outdoor plant with its pruning chores.

### MCP authentication

`/mcp` is protected by OAuth 2.1 so Claude Desktop / claude.ai custom connectors can connect. `src/oauth.ts` is a stateless authorization server (client IDs, codes and tokens are JSON payloads signed with `AUTH_SECRET`; no DB tables), wired up with `@hono/mcp/auth` in `src/api/mcp.ts`. It serves `/register`, `/authorize`, `/token` and the `/.well-known/oauth-*` metadata. `/authorize` signs you in through the existing Google login (`src/auth.ts`, which resumes the request via the `auth_return` cookie) and only accepts Claude (`claude.ai`, `claude.com`) or loopback redirect URIs. Tokens can't be revoked individually; rotate `AUTH_SECRET` to invalidate all of them.

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `AUTH_SECRET` | Yes | Secret for signing auth session cookies. |
| `GOOGLE_CLIENT_ID` | Yes | Google OAuth client ID. |
| `GOOGLE_CLIENT_SECRET` | Yes | Google OAuth client secret. |
| `DATABASE_URL` | No | External Postgres URL. If unset, PGlite is used. |
| `PGLITE_DIR` | No | Directory for PGlite data files. Defaults to `./pglite`. |
| `CRON_SECRET` | Production | Bearer token Vercel sends to `/cron/*` routes. |
| `GARDEN_ZIP` | Production | US ZIP code of the garden, for the daily rain check. |
| `VERCEL_ENV` | No | Set by Vercel (`preview`, `production`). Used to gate preview auth. |

## Workflow

1. Never touch the `.envrc` file.
2. Make your code changes.
3. Commit using [Conventional Commits](https://www.conventionalcommits.org/): `<type>: <description>`, where type is one of `feat`, `fix`, `refactor`, `style`, `test`, `docs`, `chore`. Example: `feat: Add water scheduling feature for plants`.
4. Fetch and rebase main before pushing: `git fetch origin main && git rebase origin/main`.
5. Push your changes.
6. Cloud agents (Claude.ai): after the first push of new code on a branch, open a pull request automatically without waiting to be asked. Later pushes update that same PR.

## Hooks

Claude Code hooks live in `.claude/hooks/` and are registered in `.claude/settings.json`.

- **SessionStart** — installs dependencies and sets up the e2e database. Runs automatically, including in cloud sessions.
- **Stop** — linting, type checking, migrations, unit tests, e2e tests.

The project's Stop hooks do not run in Claude.ai cloud sessions. Cloud agents must run them manually before finishing (after all changes are committed):

```bash
CLAUDE_PROJECT_DIR=$(pwd) ./.claude/hooks/biome-check.sh
CLAUDE_PROJECT_DIR=$(pwd) ./.claude/hooks/tsc-if-ts-changed.sh
CLAUDE_PROJECT_DIR=$(pwd) ./.claude/hooks/migrate.sh
CLAUDE_PROJECT_DIR=$(pwd) ./.claude/hooks/test.sh
CLAUDE_PROJECT_DIR=$(pwd) ./.claude/hooks/test-e2e.sh
```

If any script exits non-zero, fix the problem before proceeding.
