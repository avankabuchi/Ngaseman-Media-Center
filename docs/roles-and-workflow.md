# Role dan alur kerja

## Role
- `admin`: konfigurasi sistem, pengelolaan pengguna/role, akun sosial, dan seluruh konten.
- `operator`: mengelola media, konten, caption, jadwal, dan permintaan persetujuan.
- `leadership`: akses baca untuk pemantauan dan laporan.

## Alur publikasi yang ditargetkan
1. Operator mengunggah aset dan memasukkan konteks kegiatan.
2. AI membuat draf caption terpisah untuk setiap platform.
3. Operator memeriksa fakta, privasi, izin publikasi, dan format.
4. Konten disiapkan untuk persetujuan sesuai SOP institusi.
5. Setelah disetujui, sistem membuat jadwal dan target per platform.
6. Worker server-side mengambil target yang jatuh tempo dan memanggil API resmi.
7. Setiap target menyimpan status, ID posting eksternal, URL, dan error.
8. Dashboard menampilkan hasil per platform dan notifikasi.

## Catatan keputusan
Permintaan awal menyebut publikasi otomatis. Untuk akun institusi, rancangan ini tetap mensyaratkan persetujuan/otorisasi sebelum jadwal publikasi aktif. Setelah persetujuan, proses distribusi berjalan otomatis. TikTok, Meta, dan YouTube memiliki persyaratan API serta batasan format/izin masing-masing.
