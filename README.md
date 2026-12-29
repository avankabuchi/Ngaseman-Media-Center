# NGASEMAN AI MEDIA CENTER — Foundation v1.0

Fondasi awal aplikasi pengelolaan Instagram, Facebook, TikTok, dan YouTube.

## Stack
- Next.js App Router
- TypeScript
- Supabase Auth + PostgreSQL + Storage
- Vercel deployment
- OpenAI API (integrasi AI menyusul)

## Isi paket
- `supabase/migrations/001_initial_schema.sql`: skema database, enum, indeks, trigger, RLS, dan kebijakan Storage.
- `src/app`: halaman awal dashboard.
- `src/lib/supabase`: klien Supabase browser/server.
- `.env.example`: variabel lingkungan.
- `docs/`: rancangan role dan alur publikasi.

## Menjalankan proyek
1. Pasang Node.js versi LTS yang didukung Next.js.
2. Buat project Supabase.
3. Jalankan isi `supabase/migrations/001_initial_schema.sql` melalui SQL Editor Supabase.
4. Salin `.env.example` menjadi `.env.local`, lalu isi URL dan anon key Supabase.
5. Untuk project Ngaseman yang sudah dikonfigurasi, file `.env.local` telah disiapkan menggunakan Project URL dan Publishable Key yang diberikan. File ini tidak ikut di-commit karena masuk `.gitignore`.
6. Jalankan:
   ```bash
   npm install
   npm run dev
   ```
6. Buka `http://localhost:3000`.

## Penting sebelum produksi
- Buat akun Supabase dan Vercel milik institusi/pengelola yang berwenang.
- Jangan masukkan `SUPABASE_SECRET_KEY` atau OpenAI API key ke variabel `NEXT_PUBLIC_*`.
- Buat akun admin pertama, lalu ubah role-nya menjadi `admin` melalui Supabase SQL Editor setelah identitas diverifikasi.
- Skema ini belum menghubungkan API publikasi Meta/TikTok/YouTube. Koneksi resmi membutuhkan OAuth, izin aplikasi, dan kemungkinan proses review masing-masing platform.
- Aktifkan MFA untuk admin, batasi akses dashboard, dan lakukan uji RLS sebelum menyimpan data operasional.
- Jangan unggah materi yang memuat data pribadi WBP atau informasi keamanan internal tanpa otorisasi dan pemeriksaan.

## Bootstrap admin
Setelah pengguna pertama mendaftar melalui Supabase Auth, jalankan SQL berikut dengan UUID pengguna yang benar:
```sql
update public.profiles
set role = 'admin'
where id = 'UUID-PENGGUNA';
```
Jangan memberikan hak admin melalui form pendaftaran publik.


## Project Supabase Ngaseman

Project URL dan publishable key sudah diisikan pada `.env.local` untuk pengembangan lokal. Publishable key memang dirancang untuk penggunaan pada aplikasi klien, tetapi keamanan data tetap bergantung pada RLS. Jangan pernah memasukkan `sb_secret_...` ke variabel `NEXT_PUBLIC_*`.

Variabel Vercel yang perlu ditambahkan secara manual:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY` (hanya jika fitur server/admin membutuhkannya)
- `OPENAI_API_KEY` (saat fitur AI diaktifkan)

Database belum otomatis berubah hanya dengan mengisi environment variable. Jalankan migrasi SQL di `supabase/migrations/001_initial_schema.sql` melalui Supabase SQL Editor.
