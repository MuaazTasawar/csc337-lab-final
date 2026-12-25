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

Both parts run on Vercel as two projects made from this repository.

1. **API** (`csc337-lab-api`): Root Directory `backend`. The Rust API runs as a Vercel Function through [`backend/api/index.rs`](backend/api/index.rs). Set `APP_ENV=production` and `JWT_SECRET` (output of `openssl rand -base64 32`).
2. **App** (`csc337-lab-final`): Root Directory is the repository root. Set these under Settings > Environment Variables:

| Variable | Value |
|---|---|
| `API_BASE_URL` | the API's URL, without a trailing slash |
| `NEXTAUTH_SECRET` | output of `openssl rand -base64 32` |

Or run `npx vercel deploy --prod` in `backend/`, then in the root folder.

**Known limit:** loans are kept in memory. They are cleared when Vercel stops an idle API or a new version is deployed. Under heavy traffic Vercel can also run two copies of the API, and each copy has its own loans. A real deployment needs a shared database. [`backend/Dockerfile`](backend/Dockerfile) and [`render.yaml`](render.yaml) run the API as one long-lived server instead, which avoids the second problem.
