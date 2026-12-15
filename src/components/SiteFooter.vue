<script setup>
const emit = defineEmits(['open-builder']);
</script>

<template>
  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a href="#beranda" class="brand light">
            <span class="brand-mark">✦</span>
            <span class="brand-text"><strong>Sakinah</strong><span>Digital</span></span>
          </a>
          <p>
            Platform pembuat undangan pernikahan digital berbasis Vue 3 + Vite dengan desain elegan, musik romantis, RSVP interaktif, dan deployment otomatis langsung ke GitHub Pages.
          </p>
        </div>

        <div class="footer-col">
          <h4>Navigasi</h4>
          <a href="#beranda">Beranda</a>
          <a href="#main-wedding">Main Wedding</a>
          <a href="#testimoni">Testimoni</a>
          <a href="#desain">Katalog Desain</a>
          <a href="#visi-misi">Visi &amp; Misi</a>
          <a href="#harga">Harga</a>
        </div>

        <div class="footer-col">
          <h4>Fitur Builder</h4>
          <a href="#builder" @click.prevent="emit('open-builder', 1)">Buat Undangan Baru</a>
          <a href="budi-dan-ani/index.html" target="_blank" rel="noopener">Contoh Live: Budi &amp; Ani</a>
          <a href="#desain">4 Pilihan Tema</a>
          <a href="#harga">Paket &amp; Layanan</a>
        </div>

        <div class="footer-col">
          <h4>GitHub Deployment</h4>
          <p class="footer-meta">Stack: <code>Vue 3 + Vite + GitHub Actions</code></p>
          <p class="footer-meta">Repo: <code>IRS-dev/undangan-nikah</code> (<code>master</code>)</p>
          <p class="footer-meta">Format Link:<br /><code>irs-dev.github.io/undangan-nikah/pria-dan-wanita/</code></p>
        </div>
      </div>

      <div class="footer-bottom">
        <p>&copy; 2026 Sakinah Digital • Dibangun dengan Vue 3 oleh IRS-dev untuk GitHub Pages.</p>
        <p>Foto ilustrasi dari Unsplash.</p>
      </div>
    </div>
  </footer>
</template>
