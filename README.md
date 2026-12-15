# Sakinah Digital — Website Undangan Nikah (Vue 3 + Vite + GitHub Pages)

Aplikasi web pembuat undangan pernikahan digital yang dibangun dengan **Vue 3 (Composition API `<script setup>`) + Vite** dan ter-deploy otomatis ke **GitHub Pages** menggunakan **GitHub Actions** pada branch `master`.

- **Website Utama:** `https://irs-dev.github.io/undangan-nikah/`
- **Contoh Undangan Live:** `https://irs-dev.github.io/undangan-nikah/budi-dan-ani/`

## Arsitektur Vue 3 + Auto-Push `master`

- Komponen utama di `src/components/`:
  - `NavBar.vue`, `HeroSection.vue`, `MainWeddingSection.vue`, `TestimonialCarousel.vue`, `DesignCatalogSection.vue`, `VisionMissionSection.vue`, `PricingSection.vue`, `SiteFooter.vue`
  - `BuilderWizard.vue` (3 langkah: Pilih Desain → Pilih Musik → Isian Lengkap & Auto-Push)
  - `PreviewModal.vue` & `PublishSuccessModal.vue`
- Saat klik **Submit & Push ke Master**, file undangan otomatis di-commit ke **`public/<namapria-dan-namawanita>/index.html`** (+ aset gambar terkompresi) di branch `master`.
- Workflow `.github/workflows/deploy.yml` otomatis menjalankan `npm run build` dan menyalin seluruh isi `public/` ke `dist/` sehingga tautan `https://irs-dev.github.io/undangan-nikah/<namapria-dan-namawanita>/` langsung live!

## Menjalankan Lokal

```bash
npm install
npm run dev
```

## Build Produksi

```bash
npm run build
npm run preview
```
