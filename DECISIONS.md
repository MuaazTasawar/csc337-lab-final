# Decisions

Muaaz Tasawar, FA23-BCS-050. Last digit 0, 0 / 4 leaves 0, so this is **variant 0**: A = lab equipment, B = loan, and 409 means "not enough units left".

## Rendering strategy per page

| Page | Strategy | Reason |
|---|---|---|
| `/` | **SSG** (`dynamic = "force-static"`) | The text is the same for everyone and changes only when the code does. It is built once and served as a file. |
| `/resources` | **SSR** (`dynamic = "force-dynamic"`, fetch with `no-store`) | It depends on `?q=` and `?page=`, and the stock changes with every loan. A cached list would offer units that are already gone. |
| `/resources/[id]` | **ISR** (`revalidate = 60`, plus `generateStaticParams`) | Names and descriptions rarely change, so visitors get a cached page. It is rebuilt at most once a minute. Making or closing a loan also calls `revalidatePath`, so the stock updates at once. If the page is ever stale, the API still refuses the loan with 409. |
| `/dashboard` | **SSR shell + Client Component** (TanStack Query) | The page is private and needs the session, so it is never cached. The list and form need optimistic updates, loading states and refetching, which only work in the browser. |
| `/staff` | **SSR + Client Component** | It shows every student's loans, so it must never be cached, and the role is checked on the server before any data is fetched. The first list is rendered on the server and the buttons work in the browser. |
| `/login` | **SSG + Client Component** | The page is the same for everyone. Only the form needs JavaScript. |
| 404 pages | **SSG** (global), **ISR** (`/resources/[id]`) | Unknown ids return a real 404 status with a custom page. |

`npm run build` prints the result: `○` static, `●` prerendered with ISR, `ƒ` dynamic.

## Other choices

| Choice | Reason |
|---|---|
| The middleware file is `src/proxy.ts` | Next.js 16 renamed `middleware.ts` to `proxy.ts`. It does the same job, and it runs on Node.js, so pino works in it. |
| `cacheComponents` is off | When it is on, Next.js rejects the `revalidate` and `dynamic` page settings used above. |
| The nav reads the session in the browser | Reading cookies in the root layout would turn every page into SSR, and there would be no SSG or ISR left. |
| The browser never calls the API directly | It calls Route Handlers under `/api`, which add the access token on the server. The token stays in the encrypted, http-only session cookie and is not in the session object the browser can read. |
| Role checks happen three times | The proxy redirects, then the page or Route Handler checks again (`requireUser`), then the API checks its own token. `/api/staff/*` is not covered by the proxy redirect at all, so its own check is what protects it. |
| The form lets you ask for more than the stock | The stock rule belongs to the API. Stock can change between loading the page and pressing the button, so the 409 has to be handled anyway. |
| The API is written in Rust (axum) | The exam fixes the frontend stack but not the API's language. My midterm API used different URLs and email login, so I rebuilt its rules on the exam's `/api/v1` contract. |
| `GET /api/v1/bookings` (staff only) was added | The exam's table has no way for staff to list loans, and `/staff` needs one. My midterm had it as rule 3. |
| The API keeps data in memory | One lock makes "check stock, then reserve" a single step, so two students cannot both get the last unit (there is a test for this). The cost: loans are cleared when the API restarts. On Vercel, heavy traffic can also start a second copy of the API with its own loans, so the lock only holds within one copy. A real service would use PostgreSQL, as my midterm did. |
