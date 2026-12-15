# Sakinah Digital — Website Undangan Nikah & Auto-Deploy GitHub Pages

Website pembuat undangan pernikahan digital yang siap di-deploy ke **GitHub Pages** (`https://irs-dev.github.io/undangan-nikah/`), lengkap dengan **auto-push ke branch `master`** untuk menghasilkan tautan khusus setiap pasangan:

`https://irs-dev.github.io/undangan-nikah/namapria-dan-namawanita/`

## Fitur Utama

### 1. Landing Page
- **Hero Section**: Tombol **Buat Undangan** di kiri dan **Hero Image** di kanan dengan preview tautan live.
- **Main Wedding**: Showcase tampilan mobile dan keunggulan undangan digital.
- **Testimoni (Carousel)**: Carousel interaktif dengan foto pasangan dari Unsplash.
- **Katalog Desain (Card)**: 4 desain tema (*Ivory Royal Gold*, *Botanical Sage*, *Midnight Emerald*, *Dusty Rose Romance*) lengkap dengan tombol Preview & Pilih Desain.
- **Visi & Misi**, **Paket Harga**, dan **Footer**.

### 2. Alur Kerja "Buat Undangan" (3 Langkah)
1. **Pilih Desain** dari 4 tema kartu elegan.
2. **Pilih Musik** (5 melodi romantis bawaan bebas hak cipta dengan tombol preview audio + opsi custom URL MP3).
3. **Isian Lengkap Undangan**:
   - Hero Image, Nama Pengantin & Tanggal Pelaksanaan
   - Isian Ayat (dengan preset ayat pernikahan)
   - Foto Pengantin Laki-laki & Perempuan (terpisah) + profil & nama orang tua
   - Countdown otomatis menuju hari-H
   - Tempat Pelaksanaan (Akad & Resepsi + Google Maps)
   - Galeri Foto (multi-upload terkompresi otomatis + Lightbox)
   - Formulir Ucapan & Kehadiran (RSVP)

## Cara Mengaktifkan Auto-Push ke Branch `master`

### Mode 1 — Langsung dari GitHub Pages (Token Lokal)
1. Buka [GitHub Fine-Grained Personal Access Tokens](https://github.com/settings/personal-access-tokens/new).
2. Pilih **Only select repositories** → pilih `IRS-dev/undangan-nikah`.
3. Pada **Repository permissions**, ubah **Contents** menjadi **Read and write**.
4. Salin token dan tempel di bagian **Auto-Push ke GitHub Pages** pada Langkah 3 Builder.
5. Token **hanya disimpan di browser lokal kamu** (`localStorage`) dan tidak pernah masuk ke kode repository.
6. Klik **Submit & Push ke Master** → folder `<namapria-dan-namawanita>/index.html` (+ gambar terkompresi) otomatis di-commit ke branch `master` dan langsung live di GitHub Pages dalam 30–60 detik!

### Mode 2 — Publik Tanpa Token via Cloudflare Worker (Opsional)
Jika ingin **pengunjung umum** bisa klik Submit dan otomatis ter-push ke `master` tanpa memasukkan token:
1. Deploy file `cloudflare-worker/worker.js` di [Cloudflare Workers](https://workers.cloudflare.com/) (gratis).
2. Set Secret `GITHUB_TOKEN`, `GITHUB_OWNER=IRS-dev`, `GITHUB_REPO=undangan-nikah`, `GITHUB_BRANCH=master`.
3. Pilih tab **Cloudflare Worker (Mode Publik)** di Langkah 3 lalu masukkan URL Worker kamu.

### Sinkronisasi RSVP Publik ke Google Sheets (Gratis & Opsional)
1. Buat Google Sheet baru di `sheets.new`, buka **Extensions → Apps Script**, tempel isi file `google-apps-script/rsvp.gs`.
2. Deploy sebagai **Web App** (Access: *Anyone*), lalu tempel URL-nya pada kolom RSVP Webhook di Builder.
