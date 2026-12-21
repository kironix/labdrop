<div align="center">
  <img src="app/icon.svg" alt="LabDrop" width="76" height="76" />

  <h1>LabDrop</h1>

  <p>
    Send files, notes and code from a shared lab PC to your own device.<br />
    Open with a 6-digit PIN or QR code — no account needed, burns at the open limit or expiry.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/React-19-20232a?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/6--digit_PIN-burns_on_limit-8b003d?style=flat-square" alt="6-digit PIN, burns on limit" />
    <img src="https://img.shields.io/badge/max_drop-25_MiB-5e554a?style=flat-square" alt="25 MiB max drop" />
  </p>

  <p>
    <a href="https://labdrop.kiron.dev">
      <img src="https://img.shields.io/badge/Open_LabDrop-labdrop.kiron.dev-8b003d?style=for-the-badge&labelColor=1f1b16" alt="Open LabDrop at labdrop.kiron.dev" height="36" />
    </a>
  </p>
</div>

---

## Features

- **No-account drops** — Move files, plain notes, or syntax-highlighted code snippets with a 6-digit PIN or branded QR code.
- **Burn after reading** — Choose an expiry (`10m`, `1h`, or `24h`), an open limit (`1`, `5`, or `10`), and an optional password. The PIN stops working as soon as either limit hits.
- **Safe same-tab reloads** — After opening a drop, the same tab can reload for up to 5 minutes (capped at drop expiry) without spending another open or extending the deadline.
- **Direct file transfers** — Upload and download files directly through signed Cloudflare R2 URLs while the API enforces limits and file-type checks.
- **Light & dark themes** — Built with accessible controls, live upload quota feedback, and responsive layouts.

## How It Works

1. Add files, a note, or a code snippet and pick an expiry, open limit, and optional password.
2. Share the generated 6-digit PIN or QR code with your phone or laptop.
3. Open the drop on the receiving device. The tab keeps a temporary resume token in `sessionStorage` so reloads within 5 minutes do not spend another open.
4. Once the open limit or expiry is reached — or the sender destroys it early — the PIN stops working.

[Open LabDrop](https://labdrop.kiron.dev) · [Contributing](CONTRIBUTING.md)

## Author

Built by [Toufiq Hasan Kiron](https://kiron.dev) ([@kiron0](https://github.com/kiron0)).
