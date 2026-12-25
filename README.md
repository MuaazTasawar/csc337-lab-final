# Shadowboard: CUI lab equipment loans

CSC337 Lab Final. **Muaaz Tasawar, FA23-BCS-050**, variant 0 (lab equipment / loan).

**Live site:** https://csc337-lab-final.vercel.app ([health check](https://csc337-lab-final.vercel.app/api/health))

A workshop shadow board shows what is missing at a glance: each tool hangs over its painted outline. This app does that for lab equipment. Units on loan leave an empty silhouette.

- **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS, TanStack Query, NextAuth, pino
- **API:** Rust (axum), in [`backend/`](backend)
- **Why each page is rendered the way it is:** [DECISIONS.md](DECISIONS.md)

## Run it

You need Node 20.9+ and Rust.

```bash
npm install
cp .env.example .env.local     # then fill in NEXTAUTH_SECRET
npm run api                    # terminal 1: API on :4000
npm run dev                    # terminal 2: app on :3000
```

Test users: `student1` / `pass1234` and `staff1` / `pass1234`.

## Tests

| Command | What it runs |
|---|---|
| `npm test` | Jest component tests, then the Playwright end-to-end tests |
| `npm run test:unit` | Jest and React Testing Library only |
| `npm run test:e2e` | Playwright only. It starts its own API and production build on ports 4100 and 3100 |
| `npm run test:api` | The Rust API's tests |

Playwright uses the installed Microsoft Edge. For another browser, set `PW_CHANNEL=chrome`.

## Health and logs

`GET /api/health` returns 200 when the API is reachable and 503 when it is not.

Every request gets an `x-correlation-id` (yours, if you send one). It is on the response, on every log line, and passed on to the Rust API, so one ID finds the whole request:

```bash
curl -i -H "x-correlation-id: exam-FA23-BCS-050" http://localhost:3000/api/health
```

Sample output is in [evidence/logs.txt](evidence/logs.txt).

## Deploy

1. **API on Render:** New > Web Service > Public Git Repository, and paste this repository's URL. Set Language to Docker, Root Directory to `backend` and Instance Type to Free. Add `APP_ENV=production` and a generated `JWT_SECRET`. ([`render.yaml`](render.yaml) describes the same service as a Blueprint, but Render asks for a card to use Blueprints.)
2. **App on Vercel:** import this repository, then add these under Settings > Environment Variables and deploy:

| Variable | Value |
|---|---|
| `API_BASE_URL` | the Render URL, without a trailing slash |
| `NEXTAUTH_SECRET` | output of `openssl rand -base64 32` |

Render's free plan puts the API to sleep after 15 idle minutes. The first request then takes up to a minute, and `/api/health` correctly says 503 until it wakes. Open the API's `/health` URL before a demo. Loans are kept in memory, so they are cleared when it sleeps.
