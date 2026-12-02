# LabDrop

Move a file, note or code snippet from a shared lab PC to your own device with a 6-digit PIN or QR code. No account. The drop is deleted after it is opened (1 or N times) or when it expires (10 min, 1 h, 24 h). See [PLAN.md](PLAN.md) for the full spec.

## Stack

- Next.js 16 (App Router, route handlers), React 19, Tailwind CSS 4, shadcn/ui (base-lyra)
- MongoDB via Mongoose: drops, plus fixed-window rate limits (TTL indexes)
- File storage, picked by env: Cloudinary (`raw` resources, `type: authenticated`, signed browser uploads, downloads streamed through the app so they keep their names), or S3-compatible storage with presigned URLs. With neither, development stores files under `.data/uploads` behind HMAC-signed URLs
- `shiki` for highlighting, `qr-code-styling` for the branded QR, `bcryptjs` for drop passwords

## Run locally

```bash
pnpm install
cp .env.example .env.local
mkdir -p .data/mongo && mongod --dbpath .data/mongo   # or point MONGODB_URI at any MongoDB
pnpm dev
```

With every variable empty, development uses `mongodb://127.0.0.1:27017/labdrop` and local-disk storage.

## Layout

```
app/                      routes (pages in app/(routes), API in app/(routes)/api)
components/ui             shadcn components
components/shared/*       feature components (home, sent, receive)
config/                   app config, limits, expiry and download options
hooks/  utils/  types/    client hooks, formatters, shared types
lib/                      server: drop service, Mongo models, storage drivers, rate limit, schemas
providers/                theme and toast providers
styles/globals.css        palette and fonts
```

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/drops` | Create a text drop, or a file drop that returns one presigned `PUT` per file |
| `POST` | `/api/drops/:code/finalize` | Sender confirms uploads finished (`x-destroy-token`) |
| `GET` | `/api/drops/:code` | Metadata: type, file names and sizes, lock state, opens left |
| `POST` | `/api/drops/:code/claim` | Check password, count one open, return text or 5-minute download links. Deletes the drop when used up |
| `DELETE` | `/api/drops/:code` | Sender destroys the drop early (`x-destroy-token`) |
| `GET` | `/api/cron/cleanup` | Purges expired drops and their objects (`Authorization: Bearer $CRON_SECRET`) |

Failed PIN lookups, wrong passwords and wrong destroy tokens share one limit: 10 per IP per 10 minutes. Creation is limited to 30 drops per IP per hour.

## Brand

The ticket mark lives in `lib/brand/mark.ts` and feeds the logo, the QR center and the app icons. After changing it, run `pnpm icons` to regenerate `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png` and `public/icon-*.png`.

## Deploy

1. Set `MONGODB_URI`, `APP_SECRET`, `CRON_SECRET`, `NEXT_PUBLIC_SITE_URL` and either the `CLOUDINARY_*` or the `S3_*` variables. Production refuses to store files without one of them.
2. Cloudinary: free plans cap raw files at 10 MB (`CLOUDINARY_MAX_FILE_MB`). Downloads pass through the app, so they count toward function bandwidth.
3. S3: bucket CORS must allow `PUT` and `GET` from the site origin with the `Content-Type` header, and add a lifecycle rule that deletes objects under `drops/` after 2 days.
4. `vercel.json` runs the cleanup cron daily. Each new drop also purges a small batch in the background.
