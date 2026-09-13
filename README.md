# QuickWrite

Aplikasi catatan simple. Tulis note, kasih kategori: **idea**, **question**, **general**, atau **answer**. Multi-user — tiap orang login dan cuma bisa lihat catatannya sendiri.

## Stack

- React 19 + Vite
- Tailwind CSS v4
- Zustand (state management)
- React Router (HashRouter, biar cocok dengan static hosting)
- Supabase (Postgres + Auth + Row Level Security)
- Deploy: GitHub Pages via GitHub Actions

## Setup Lokal

1. Install dependencies:
   ```
   npm install
   ```
2. Bikin project di [supabase.com](https://supabase.com), lalu jalankan isi [`supabase/schema.sql`](supabase/schema.sql) di SQL editor project tersebut.
3. Copy `.env.example` jadi `.env`, isi dengan URL dan anon key project Supabase kamu:
   ```
   cp .env.example .env
   ```
4. Jalankan dev server:
   ```
   npm run dev
   ```

## Deploy

Repo ini deploy otomatis ke GitHub Pages tiap push ke `main` lewat [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

Sebelum push, set dua **repository secrets** di GitHub (Settings → Secrets and variables → Actions):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Aktifkan juga GitHub Pages dengan source **GitHub Actions** (Settings → Pages).

Aman menaruh anon key di client/secrets Actions karena akses data tetap dibatasi oleh Row Level Security di database — anon key doang gak bisa dipakai buat baca/tulis data user lain.
