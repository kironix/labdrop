# LabDrop

Move a file, note or code snippet from a shared lab PC to your own device with a 6-digit PIN or QR code. No account. The PIN stops working at the open limit or expiry.

After opening, the receiver can reload the same tab for up to five minutes, capped at the original expiry. The tab saves only a temporary token in session storage. A path-scoped cookie tells the server-rendered page to wait for that token check. The cookie grants no access. Reloads do not spend another open or extend the deadline.

## Stack

- Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui (base-lyra)
- `qr-code-styling` for the branded QR
- The backend lives in [`../server`](../server): Express, MongoDB, Cloudflare R2, shiki. This app rewrites `/api/*` to `${API_URL}/api/v1/*`, while the browser transfers files directly with signed R2 URLs. Add the client origin to the bucket CORS rules described in the [server setup](../server/README.md#private-r2-storage)

## Run locally

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Start the API first (see `../server/README.md`). `API_URL` defaults to `http://localhost:8000`.

The file form displays the network quota from `/api/limits`. When you submit, the browser includes up to 32 header bytes per file in the request for upload URLs. The API checks file types and reserves the batch against the [upload policy](../server/README.md#upload-policy). If the quota is exhausted, the form keeps the selection and shows when to retry. Refresh older tabs after updating the API so they send the required headers.

## Layout

```
app/                      routes (pages in app/(routes))
components/ui             shadcn components
components/shared/*       feature components (home, sent, receive)
config/                   app config, limits, expiry and download options
hooks/  utils/  types/    client hooks, formatters, shared types
lib/api-client.ts         browser calls to /api
lib/server-api.ts         server component calls to the API, forwarding client IP headers
lib/schema                form schemas and language list
providers/                theme and toast providers
styles/globals.css        palette and fonts
```

## Brand

The code-cells mark lives in `lib/brand/mark.ts` and feeds the logo, the QR center and the app icons. After changing it, run `pnpm icons` to regenerate `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png` and `public/icon-*.png`.

## Deploy

1. Deploy `../server` first and set its variables.
2. Set `API_URL` to the server URL and `NEXT_PUBLIC_SITE_URL` to this site. A Vercel build fails without `API_URL`; elsewhere set `REQUIRE_API_URL=true` for the same check.
3. Allow the client origin in the R2 bucket CORS rules for PUT and GET. Recipients preview files directly from signed URLs and choose which files to download.
