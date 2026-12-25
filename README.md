<div align="center">

<img src="src/app/icon.svg" width="72" alt="Shadowboard logo">

# Shadowboard

**Borrow lab equipment, and see at a glance what is still on the board.**

[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Rust](https://img.shields.io/badge/API-Rust_+_axum-B7410E?logo=rust)](backend)
[![Live on Vercel](https://img.shields.io/badge/Live-Vercel-000000?logo=vercel)](https://csc337-lab-final.vercel.app)

[**Live site**](https://csc337-lab-final.vercel.app) · [Health check](https://csc337-lab-final.vercel.app/api/health) · [Design decisions](DECISIONS.md)

<img src="evidence/live/01-home.png" width="900" alt="Shadowboard landing page: lab tools hanging on a yellow pegboard, with one empty outline">

</div>

## About

In a workshop, every tool hangs over its painted outline, so a missing one is obvious. Shadowboard does the same for university lab equipment: units out on loan leave an empty outline. Students request equipment, and lab staff approve, close or cancel each loan.

| | |
|---|---|
| **Author** | Muaaz Tasawar, FA23-BCS-050 |
| **Course** | CSC337 Advanced Web Technologies, COMSATS University Islamabad (Lab Final) |
| **Variant** | 0: lab equipment / loan. 409 means "not enough units left" |

### Try it

| Role | Username | Password | Can do |
|---|---|---|---|
| Student | `student1` | `pass1234` | Browse equipment, request loans, follow their status |
| Staff | `staff1` | `pass1234` | Confirm, complete or cancel any loan |

## Contents

[Features](#features) · [Screenshots](#screenshots) · [Architecture](#architecture) · [Getting started](#getting-started) · [Configuration](#configuration) · [API](#api) · [Testing](#testing) · [Monitoring](#monitoring) · [Deployment](#deployment) · [Known limits](#known-limits)

## Features

- **Instant loans.** A request appears in the list straight away and is rolled back if the API refuses it.
- **No overselling.** Checking and reserving stock is a single step, so two students cannot both get the last unit.
- **Clear refusals.** The API's own message appears under the form, for example "Not enough units left: you asked for 2, but 1 of 3 is available."
- **Role checks on the server.** The middleware, the page or Route Handler, and the API each check access.
- **Private access tokens.** The API token stays in an encrypted, http-only cookie that browser code cannot read.
- **A rendering strategy per page.** SSG, ISR, SSR and Client Components, each [with a reason](DECISIONS.md).
- **Traceable requests.** One correlation ID links the logs of the app and the API.
- **Works on phones and in dark mode.**

## Screenshots

<table>
  <tr>
    <td width="50%" valign="top"><img src="evidence/screenshots/02-equipment-list.png" alt="Equipment list with search and page numbers"><br><b>Equipment list</b> with search and pagination</td>
    <td width="50%" valign="top"><img src="evidence/screenshots/03-equipment-detail.png" alt="Raspberry Pi 4 detail page showing 1 of 3 available"><br><b>Detail page.</b> Empty outlines are units on loan</td>
  </tr>
  <tr>
    <td valign="top"><img src="evidence/screenshots/06-dashboard-409.png" alt="Student dashboard with a red message saying not enough units are left"><br><b>Student dashboard</b> after the API refused a loan</td>
    <td valign="top"><img src="evidence/screenshots/07-staff-desk.png" alt="Staff desk with loans to approve, out on loan and closed"><br><b>Staff desk</b></td>
  </tr>
  <tr>
    <td valign="top"><img src="evidence/screenshots/05-login.png" alt="Sign in page"><br><b>Sign in</b></td>
    <td valign="top"><img src="evidence/screenshots/04-custom-404.png" alt="Custom 404 page reading: Nothing hangs on this hook"><br><b>Custom 404 page</b></td>
  </tr>
</table>

<details>
<summary><b>Phone, dark mode</b></summary>
<br>
<img src="evidence/screenshots/08-phone-dark.png" width="300" alt="Student dashboard on a phone in dark mode">
</details>

## Architecture

```mermaid
flowchart LR
    B["Browser<br/>React + TanStack Query"]
    subgraph N["Next.js app"]
        P["proxy.ts<br/>correlation ID, redirects"]
        H["Pages and Route Handlers<br/>role check"]
        P --> H
    end
    A["Rust API<br/>token and role check,<br/>loan rules, in-memory store"]
    B -->|session cookie| P
    H -->|access token| A
```

The browser only talks to the Next.js app. Route Handlers add the access token and call the API.

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Data and forms | TanStack Query, Zod |
| Authentication | NextAuth, Credentials provider |
| API | Rust, axum |
| Logging | pino (app), tracing (API) |
| Testing | Jest, React Testing Library, Playwright, cargo test |

<details>
<summary><b>Project structure</b></summary>

```text
.
├── src/
│   ├── app/            Pages and Route Handlers
│   ├── components/     UI components
│   ├── lib/            API client, auth, queries, logging
│   └── proxy.ts        Middleware: correlation ID and redirects
├── backend/
│   ├── src/            API routes, loan rules, seed data
│   ├── api/index.rs    Entry point on Vercel
│   ├── tests/          API tests
│   └── Dockerfile
├── tests/
│   ├── unit/           Jest and React Testing Library
│   └── e2e/            Playwright
├── evidence/           Test output, logs and screenshots
└── DECISIONS.md        Why each page is rendered the way it is
```

</details>

## Getting started

You need [Node.js](https://nodejs.org) 20.9 or later and [Rust](https://rustup.rs).

```bash
git clone https://github.com/MuaazTasawar/csc337-lab-final.git
cd csc337-lab-final
npm install
cp .env.example .env.local
```

Put a value in `NEXTAUTH_SECRET` in `.env.local` (`openssl rand -base64 32` makes one). Then start both parts, each in its own terminal:

```bash
npm run api     # API on http://localhost:4000
```

```bash
npm run dev     # app on http://localhost:3000
```

The first `npm run api` compiles the API, so it takes a few minutes.

## Configuration

**App** (`.env.local`, or the Vercel project settings)

| Variable | Required | Purpose |
|---|---|---|
| `API_BASE_URL` | Yes | Address of the API, without a trailing slash |
| `NEXTAUTH_SECRET` | Yes | Encrypts the session cookie |
| `NEXTAUTH_URL` | Local only | Address of the app. Vercel sets it by itself |
| `LOG_LEVEL` | No | pino log level. Default `info` |

**API**

| Variable | Required | Purpose |
|---|---|---|
| `JWT_SECRET` | In production | Signs access tokens |
| `APP_ENV` | In production | With `production`, the API refuses to start without `JWT_SECRET` |
| `PORT` | No | Default `4000` |

Secrets are never committed. Only [`.env.example`](.env.example) is in the repository.

## API

Base path: `/api/v1`

| Method | Path | Access | Result |
|---|---|---|---|
| `POST` | `/auth/login` | Public | `accessToken` and `user` |
| `GET` | `/resources?page=&limit=&q=` | Public | `data` and `meta` |
| `GET` | `/resources/:id` | Public | One item, or 404 |
| `POST` | `/bookings` | Student | 201, 409 when there are not enough units, 422 when invalid |
| `GET` | `/bookings/mine` | Student | The student's own loans |
| `GET` | `/bookings` | Staff | All loans |
| `PATCH` | `/bookings/:id/status` | Staff | Changes the status, or 409 if the change is not allowed |

`GET /health`, outside the base path, reports whether the API is running.

A loan only moves forward:

```mermaid
stateDiagram-v2
    direction LR
    [*] --> pending
    pending --> confirmed
    confirmed --> completed
    pending --> cancelled
    confirmed --> cancelled
    completed --> [*]
    cancelled --> [*]
```

Completing or cancelling a loan returns its units to stock.

## Testing

| Command | Runs |
|---|---|
| `npm test` | Component tests, then end-to-end tests |
| `npm run test:unit` | Jest and React Testing Library |
| `npm run test:e2e` | Playwright, with its own API and production build on ports 4100 and 3100 |
| `npm run test:api` | The Rust API's tests, including a race for the last unit |
| `npm run lint` | ESLint |

Playwright uses the installed Microsoft Edge. Set `PW_CHANNEL=chrome` to use Chrome.

<details>
<summary><b>Output of <code>npm test</code></b></summary>
<br>
<img src="evidence/tests.png" alt="Terminal output of npm test: 4 component tests and 2 end-to-end tests pass">
</details>

## Monitoring

`GET /api/health` returns 200 when the API is reachable and 503 when it is not:

```json
{ "status": "ok", "uptime": 2, "timestamp": "2026-12-25T08:49:00.716Z", "dependencies": { "api": "up" } }
```

Every request has an `x-correlation-id`: yours if you send one, otherwise a new one. It is in the response header and in the log lines of both the app and the API.

```bash
curl -i -H "x-correlation-id: exam-FA23-BCS-050" https://csc337-lab-final.vercel.app/api/health
```

Sample logs are in [evidence/logs.txt](evidence/logs.txt).

## Deployment

The app and the API are two Vercel projects made from this repository.

| Project | Root directory | Variables |
|---|---|---|
| `csc337-lab-api` | `backend` | `APP_ENV=production`, `JWT_SECRET` |
| `csc337-lab-final` | repository root | `API_BASE_URL`, `NEXTAUTH_SECRET` |

Deploy the API first, because the app needs its address:

```bash
cd backend && npx vercel deploy --prod
cd .. && npx vercel deploy --prod
```

To run the API as one long-lived server instead, use [`backend/Dockerfile`](backend/Dockerfile) or [`render.yaml`](render.yaml).

## Known limits

- **Loans are kept in memory.** They are cleared when the API restarts, is redeployed, or is stopped after being idle.
- **Heavy traffic can split the data.** Vercel may run a second copy of the API, and each copy has its own loans and stock.

A shared PostgreSQL database would solve both.
