# LabDrop — Self-Destructing Note & File Transfer

> **Zero-login, instant, burn-after-reading note, code, and file sharing between lab PCs and personal devices.**

---

## 1. Problem Statement
Students and developers frequently use shared university lab computers, library kiosks, or borrowed devices. Transferring a quick PDF, assignment code, or link to their own phone usually forces them to log into personal WhatsApp Web, Gmail, or Google Drive on a public machine—creating security risks (forgotten sessions, saved credentials) and unnecessary friction.

## 2. Proposed Solution
**LabDrop** is a lightweight web application that lets anyone drop a file, note, or code snippet without creating an account. It generates a **6-digit PIN** and a **QR code** that the recipient can scan or enter on another device. Once downloaded (or after a set expiration time), the content is **permanently deleted** from both the database and cloud storage.

---

## 3. Core Features

### Instant Drop (No Login Required)
- **File Upload:** Drag-and-drop single or multiple files (PDFs, images, archives, code files) up to a configurable size limit (e.g., 25 MB).
- **Text & Code Snippets:** Paste plain text, links, or code with automatic syntax highlighting and 1-click copy.
- **6-Digit PIN & QR Code:** Generates a short, easy-to-type 6-digit code alongside a scannable QR code and direct share link.

### Self-Destruct & Privacy Controls
- **Burn After Reading:** Option to auto-delete immediately after `1` download (or `N` downloads).
- **Custom Expiry (TTL):** Choose automatic expiration windows (`10 mins`, `1 hour`, `24 hours`).
- **Optional Password Protection:** Sender can attach a passphrase (stored as a `bcrypt` hash) required before viewing or downloading.
- **Manual Destroy:** Sender receives a temporary browser session token to revoke/delete the drop early.

### Security & Abuse Prevention
- **Brute-Force Rate Limiting:** Limits failed 6-digit PIN attempts per IP.
- **Randomized Storage Keys:** Files are stored under unguessable UUIDs rather than original filenames.
- **Automated Cleanup:** Expired drops and orphaned files are purged automatically via scheduled cleanup/TTL.

### Optional Admin / Analytics Panel
- Live counters for active drops, total destroyed drops, and storage usage.
- Ability to inspect metadata (without viewing password-locked content) and revoke flagged drops.

---

## 4. User Flow

1. **Sender (Lab PC):**
   - Opens LabDrop → drops a file or pastes a code snippet.
   - Picks expiry (`10m` / `1h`) and max downloads (`1` / `5`), optionally sets a password.
   - Clicks **Create Drop** → sees a **6-digit PIN** (e.g., `482-915`) and a **QR code**.
2. **Receiver (Phone / Personal Laptop):**
   - Scans the QR code (or opens LabDrop and enters `482-915`).
   - Enters password if locked → views snippet or downloads file.
3. **Self-Destruct:**
   - Download counter increments (`1/1`).
   - File and metadata are permanently deleted; revisiting the link shows *"This drop has expired or been destroyed."*

---

## 5. Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js (React), TypeScript, Tailwind CSS |
| **QR & Syntax** | `qrcode.react`, `shiki` or `highlight.js` |
| **Backend API** | Next.js Route Handlers (REST API) |
| **Database** | PostgreSQL (via Prisma / Drizzle) or MongoDB |
| **File Storage** | Cloudflare R2 / AWS S3 / Supabase Storage (presigned URLs) |
| **Rate Limiting** | Upstash Redis or in-memory/DB sliding window |

---

## 6. Database Schema (`drops` table)

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `UUID` (PK) | Internal unique identifier |
| `code` | `VARCHAR(6)` (Unique) | 6-digit lookup PIN |
| `type` | `ENUM('text', 'file')` | Content type |
| `textContent` | `TEXT` (Nullable) | Stored note or code snippet |
| `fileKey` | `STRING` (Nullable) | Object storage key |
| `fileName` | `STRING` (Nullable) | Original file name |
| `fileSize` | `INTEGER` (Nullable) | Size in bytes |
| `passwordHash` | `STRING` (Nullable) | Hashed optional passphrase |
| `maxDownloads` | `INTEGER` | Allowed downloads before deletion |
| `downloadCount` | `INTEGER` | Current download count |
| `destroyToken` | `STRING` | Token for sender early-delete |
| `expiresAt` | `TIMESTAMP` | Expiration timestamp |
| `createdAt` | `TIMESTAMP` | Creation timestamp |

---

## 7. API Endpoints

- `POST /api/drops` — Create a text drop or request a presigned upload URL for a file.
- `GET /api/drops/:code` — Fetch drop metadata (type, file name, size, whether password-protected, remaining downloads).
- `POST /api/drops/:code/claim` — Verify optional password, increment `downloadCount`, return content or presigned download URL, and delete if `downloadCount >= maxDownloads`.
- `DELETE /api/drops/:code` — Manually destroy a drop using `destroyToken`.