# QuickWrite

Aplikasi catatan simple — tulis note, kasih kategori (`idea`, `question`, `general`, `answer`). Multi-user, tiap orang login dan cuma bisa lihat notes miliknya sendiri. Open source, deploy ke GitHub Pages.

Stack ini disamakan dengan pattern yang udah dipakai di project lain (`counterapp`, `todolist`): Vite SPA + Supabase client-side + GitHub Actions deploy dengan repo secrets.

## Tech Stack

| Layer | Pilihan | Kenapa |
|---|---|---|
| Frontend | React 19 + Vite | Ringan, dev cepat, gampang di-deploy sebagai static site |
| Routing | React Router (`HashRouter`) | Kompatibel dengan static hosting (GitHub Pages) tanpa perlu server rewrite rules |
| State | Zustand | Simpel buat auth state & notes CRUD, gak perlu Redux |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) | Dark mode built-in, konsisten sama project lain |
| Backend/DB | Supabase (Postgres) | DB + Auth dalam satu paket |
| Auth | Supabase Auth (email/password) | Multi-user tanpa bikin sistem auth sendiri |
| Data isolation | Row Level Security (RLS) di Postgres | User A gak bisa akses notes User B, dijamin di level DB — makanya anon key aman dipublish |
| Deployment | GitHub Pages + GitHub Actions | Auto-deploy tiap push ke `main`, gratis |
| Secrets | GitHub repository secrets (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) | Di-inject ke build lewat Actions, gak pernah ke-commit ke repo |
| Package manager | npm | Default, paling universal |

## Skema Database

Project Supabase-nya **dipakai bareng beberapa app lain** (counterapp, todolist, dll), jadi semua tabel quickwrite diprefix `quickwrite_` biar gak nabrak nama tabel app lain (misal `categories`/`notes` polos udah dipakai project lain).

Lihat [`supabase/schema.sql`](supabase/schema.sql) — dua tabel:
- `quickwrite_categories`: kategori per-user, dynamic (bisa ditambah/rename/hapus lewat UI "Kelola kategori"). 4 kategori starter (Idea/Question/General/Answer) di-seed otomatis di client (`useCategoryStore.fetchCategories`) begitu list kategori user kosong — jadi juga self-heal buat akun yang dibikin sebelum tabel ini ada.
- `quickwrite_notes`: title opsional, content wajib, `category_id` (FK ke `quickwrite_categories`, `on delete set null` — hapus kategori gak ikut hapus notenya).

RLS policy per operasi (select/insert/update/delete) di kedua tabel berbasis `auth.uid() = user_id`, trigger `updated_at` di `quickwrite_notes` (function `quickwrite_set_updated_at`, juga diprefix biar gak nabrak function app lain).

## Struktur Project

```
quickwrite/
├── src/
│   ├── App.jsx                  # routing (HashRouter)
│   ├── main.jsx
│   ├── index.css
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   └── Home.jsx             # list notes + filter kategori + modal
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── AppLogo.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── NoteCard.jsx
│   │   ├── NoteModal.jsx        # form create/edit, modal center (bukan bottom sheet)
│   │   ├── CategoryFilter.jsx   # murni filter, dynamic dari useCategoryStore
│   │   ├── CategoryBadge.jsx
│   │   └── CategoryManagerModal.jsx  # tambah/rename/hapus kategori, dibuka dari menu Navbar
│   ├── store/
│   │   ├── useAuthStore.js      # zustand: session, signIn/signUp/signOut
│   │   ├── useNoteStore.js      # zustand: fetch/add/update/delete notes (join category)
│   │   └── useCategoryStore.js  # zustand: fetch/add/update/delete categories + auto-seed default
│   └── lib/
│       ├── supabase.js          # client Supabase
│       ├── categories.js        # default categories & preset warna
│       ├── useDarkMode.js
│       └── formatDate.js
├── supabase/schema.sql
├── .github/workflows/deploy.yml
├── .env.example
├── vite.config.js               # base: '/quickwrite/'
├── README.md
└── LICENSE
```

Warna badge kategori: `idea` = kuning, `question` = biru, `general` = abu-abu, `answer` = hijau.

## Yang Perlu Disiapkan Manual

- Jalankan `supabase/schema.sql` di SQL editor project Supabase kamu (project baru atau yang udah ada, tabelnya aman diprefix)
- Isi `.env` lokal (copy dari `.env.example`) buat dev
- Set GitHub repository secrets `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY`, aktifkan GitHub Pages (source: GitHub Actions)

## Verifikasi

- `npm run dev` lokal, sign up user test
- Bikin note di tiap 4 kategori, cek filter tab jalan
- Edit & hapus note, cek persist setelah refresh
- Sign up user kedua di browser lain, pastikan gak bisa lihat notes user pertama (cek RLS)
- `npm run build` sebelum push ke production
