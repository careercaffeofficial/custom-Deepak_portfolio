# Architectural Portfolio & MongoDB CMS Template

A full-stack portfolio template inspired by an **Architectural Brutalist Dark** aesthetic (sharp 0px geometry, per-page color themes, `⌘K` Command Palette, Cards/List work explorer, AI workflow accordion, interactive SVG Competency Radar Chart, and full-screen Lightbox) paired with an **Admin CMS Panel** (`/admin`) backed by **MongoDB + GridFS**.

## Stack

- **Frontend:** React 19 + React Router 7 + Vite
- **Backend:** Node.js + Express 5 + Multer
- **Database & Media Storage:** MongoDB (`site_config`, `works`, `graphics`, `research` collections + GridFS `uploads` bucket for photos & Resume PDFs), with automatic local JSON fallback if MongoDB is not running
- **Auth:** Scrypt password hashing + HMAC-SHA256 signed HTTP-only session cookie

## MongoDB Setup

Copy `.env.example` to `.env` and set your local or MongoDB Atlas connection string:

```bash
cp .env.example .env
```

```env
MONGODB_URI=mongodb://127.0.0.1:27017/portfolio_cms
```

On first connection to an empty MongoDB database, the server automatically seeds starter portfolio content (or migrates any existing `data/portfolio.json`, `data/auth.json`, and `uploads/` files into MongoDB).

## Quick Start

```bash
npm install
npm run dev
```

- Public Portfolio: `http://localhost:5173`
- Admin Panel: `http://localhost:5173/admin` (default demo password: `admin123`)

## Production Build & Run

```bash
npm run build
npm start
```

Express serves the API, GridFS `/uploads/:filename` media assets, and the built Vite bundle on `http://localhost:3001` (or `process.env.PORT`).

## Environment Variables

- `PORT` — server port (default `3001`)
- `MONGODB_URI` — MongoDB connection string (local or Atlas)
- `REQUIRE_MONGODB` — set to `true` to require MongoDB on startup instead of falling back to local JSON
- `ADMIN_PASSWORD` — initial admin password before changing it in `/admin` (default `admin123`)
- `SESSION_SECRET` — HMAC signing secret for session cookies
# custom-Deepak_portfolio
# custom-Deepak_portfolio
# custom-Deepak_portfolio
