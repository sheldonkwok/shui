# shui

Plant watering tracker and outdoor garden log. Waku (React Server Components) on Vercel, with Hono serving `/api`, `/auth` and `/mcp`, and Drizzle on Postgres.

## Conventions

- Use pnpm, not npm, and execa for shelling out.
- Style with Tailwind classes in `cva(...)` constants at the top of the file, applied as `className={styleName()}`.
- Don't write code comments: `pnpm check` strips them.
- The UI is pixel art, so keep everything on whole CSS pixels. The Shui font (`public/shui.woff`) is only sharp at multiples of 10px: use 20px for text and 30px for titles. It's built from `scripts/font/glyphs.txt` by `scripts/font/build.py`.
- Icons are text grids in `src/components/icon-sprites.ts`, drawn by `PixelIcon`. Frames and tiles are PNGs in `public/pixel`.
- Queries and the rules around them live in `src/data`. API routes, MCP tools and pages call those functions instead of querying the database themselves, and validate input at their own edge.
- Don't use `"use server"`. Client code writes through `/api`, which checks the session.
- Never touch `.envrc`.

## Database

- With `DATABASE_URL` unset, the app runs on PGlite, in-process Postgres stored in `./pglite`. Unit and e2e tests create their own databases, so there is nothing to start first.
- There are no migration files. `pnpm migrate` pushes `src/schema.ts` straight to the database and recreates the materialized views, and merging to `main` runs it against production. Say so in the PR when a schema change drops or renames a table or column.
- Production is Supabase. Keep `prepare: false` in `src/db.ts`: its transaction pooler breaks named prepared statements.
- `watering_summary` is a materialized view: call `refreshWateringSummary` in `src/data/plants.ts` after writing to `waterings`.

## Auth

- Sign-in is Google, limited to one allowed email in `src/auth.ts`. Dev, preview and test skip the check, so a working page there says nothing about production auth.
- `/mcp` uses OAuth 2.1 for Claude connectors. `src/oauth.ts` is a stateless authorization server: client IDs, codes and tokens are payloads signed with `AUTH_SECRET`, with no DB tables. Tokens can't be revoked individually; rotating `AUTH_SECRET` invalidates all of them, along with every browser session.

## MCP and GBIF

- The add-a-garden-plant flow that Claude follows is `ADD_GARDEN_PLANT_STEPS` in `src/api/mcp.ts`. It is both the server instructions and the `add_garden_plant` prompt.
- GBIF (`https://api.gbif.org/v1`, no key) supplies species names only. Don't use it for photos, because its occurrence search is rate limited; Claude finds those by web search in chat.

## Environment variables

| Variable | Needed for |
|---|---|
| `AUTH_SECRET` | Always. Signs session cookies and MCP tokens. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in only. |
| `DATABASE_URL` | An external Postgres. `pnpm migrate` writes to it when set. |
| `PGLITE_DIR` | A PGlite directory other than `./pglite`. |
| `VERCEL_ENV` | Set by Vercel (`preview`, `production`). |

## Workflow

Commit with [Conventional Commits](https://www.conventionalcommits.org/) (`feat: Add water scheduling`), using `feat`, `fix`, `refactor`, `style`, `test`, `docs` or `chore`. Rebase on `origin/main` before pushing.

In a cloud session, open a pull request after the first push of new code without waiting to be asked. Later pushes update that PR.
