# Contributing to LabDrop

Thank you for contributing to LabDrop. This document covers local setup, repository structure, checks, and deployment.

## Prerequisites

- [Bun](https://bun.sh/) (package manager and script runner)
- A running instance of the LabDrop API in [`../server`](../server) (see [`../server/CONTRIBUTING.md`](../server/CONTRIBUTING.md))

## Local Setup

```bash
bun install
cp .env.example .env.local
bun run dev
```

Open `http://localhost:3000`. `API_URL` defaults to `http://localhost:8000`, and Next.js rewrites `/api/*` to `${API_URL}/api/v1/*`.

The file form displays the active network quota from `/api/limits`. On submit, the browser includes up to 32 header bytes per file when requesting signed upload URLs. Refresh older tabs after updating the API so they send the required headers.

### Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `API_URL` | `http://localhost:8000` | Base URL of the LabDrop API server (rewrites `/api/*` to `/api/v1/*`) |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` | Canonical site URL used for metadata and OpenGraph tags |
| `REQUIRE_API_URL` | _(unset)_ | Set to `true` outside Vercel to fail builds when `API_URL` is missing |

## Stack

- **Framework**: Next.js 16 (App Router) & React 19
- **Language**: TypeScript 6
- **Styling & UI**: Tailwind CSS 4, shadcn/ui (`base-lyra`), `motion`, `lucide-react`, `sonner`
- **QR & Fonts**: `qr-code-styling`, `@fontsource-variable/onest`, `unbounded`, `jetbrains-mono`
- **Backend**: Express 5, MongoDB, Cloudflare R2, and `shiki` (in `../server`)

## Repository Structure

```text
app/                      routes (pages in app/(routes))
components/ui             shadcn components
components/shared/*       feature components (home, sent, receive)
config/                   app config, limits, expiry and download options
hooks/  utils/  types/    client hooks, formatters, shared types
lib/api-client.ts         browser calls to /api
lib/server-api.ts         server component calls forwarding client IP headers
lib/schema                form schemas and language list
providers/                theme and toast providers
styles/globals.css        palette and fonts
```

### Resume Session Flow

After a drop is claimed, the tab saves only the temporary resume token in `sessionStorage`. A path-scoped cookie tells the server-rendered page to wait for that token check — the cookie itself grants no access. Reloads do not consume another open or extend the deadline.

### Brand Assets

The code-cells mark lives in `lib/brand/mark.ts` and feeds the logo, the QR center, and the app icons. After editing it, run `bun run icons` to regenerate `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png`, and `public/icon-*.png`.

## Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Start the Next.js development server |
| `bun run build` | Build the production bundle |
| `bun run start` | Run the production server |
| `bun run lint` | Run ESLint |
| `bun run typecheck` | Type-check with `tsc --noEmit` |
| `bun run format` | Format TypeScript files with Prettier |
| `bun run icons` | Regenerate app icons from `lib/brand/mark.ts` |
| `bun run deploy` | Build and deploy to Vercel production |

## Contribution Workflow

1. Create a branch from `main`.
2. Keep changes focused on a single fix or feature.
3. Run the checks below before opening a pull request:

```bash
bun run format
bun run lint
bun run typecheck
bun run build
```

4. Check affected screens on desktop and mobile in both light and dark themes.
5. Open a pull request against `main` describing what changed, how you tested it, and include screenshots for visible UI changes.

## Deploy

1. Deploy [`../server`](../server) first and configure its environment variables.
2. Set `API_URL` to the deployed API URL and `NEXT_PUBLIC_SITE_URL` to this site. A Vercel build fails without `API_URL`; elsewhere set `REQUIRE_API_URL=true` for the same check.
3. Add the client origin to the R2 bucket CORS rules for `PUT` and `GET` (see [`../server/CONTRIBUTING.md#private-r2-storage`](../server/CONTRIBUTING.md#private-r2-storage)). Recipients preview files directly from signed URLs and choose which files to download.
