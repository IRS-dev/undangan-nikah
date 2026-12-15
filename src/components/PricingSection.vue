<script setup>
const emit = defineEmits(['open-builder']);
</script>

<template>
  <section class="section pricing" id="harga">
    <div class="container">
      <div class="section-header center">
        <span class="section-tag">Pilihan Paket Harga</span>
        <h2 class="section-title">Transparan, Terjangkau, Tanpa Biaya Tersembunyi</h2>
        <p class="section-desc">
          Mulai buat undanganmu secara gratis langsung ke GitHub Pages atau pilih paket layanan lengkap sesuai kebutuhan acara.
        </p>
      </div>

      <div class="pricing-grid">
        <article class="price-card">
          <div class="price-head">
            <h3>Starter</h3>
            <p>Cocok untuk coba langsung &amp; deploy mandiri ke GitHub Pages.</p>
            <div class="price-amount"><span>Rp</span>0<small>/undangan</small></div>
          </div>
          <ul class="price-features">
            <li>Akses seluruh 4 tema desain elegan</li>
            <li>5 pilihan musik latar romantis bawaan</li>
            <li>Hero, Ayat, Foto Terpisah, Countdown &amp; Maps</li>
            <li>Galeri foto &amp; Formulir Ucapan + RSVP</li>
            <li>Auto-push ke <code>github.io/undangan-nikah/...</code></li>
            <li>Unduh file HTML mandiri kapan saja</li>
          </ul>
          <button type="button" class="btn btn-outline btn-full" @click="emit('open-builder', 1)">
            Mulai Gratis Sekarang
          </button>
        </article>

        <article class="price-card featured">
          <div class="popular-badge">Paling Populer</div>
          <div class="price-head">
            <h3>Sakral Premium</h3>
            <p>Untuk pasangan yang ingin fitur lengkap plus RSVP tersinkron cloud.</p>
            <div class="price-amount"><span>Rp</span>99.000<small>/aktif selamanya</small></div>
          </div>
          <ul class="price-features">
            <li>Semua fitur paket Starter</li>
            <li>Custom URL audio MP3 lagu favorit sendiri</li>
            <li>Sinkronisasi RSVP &amp; Ucapan ke Google Sheets</li>
            <li>Generator link nama tamu WhatsApp massal</li>
            <li>Optimasi kompresi foto galeri resolusi tinggi</li>
            <li>Dukungan revisi data &amp; tampilan kapan pun</li>
          </ul>
          <button type="button" class="btn btn-primary btn-full" @click="emit('open-builder', 1)">
            Pilih Paket Premium
          </button>
        </article>

        <article class="price-card">
          <div class="price-head">
            <h3>Royal Custom</h3>
            <p>Setup terima beres dengan domain pribadi &amp; publikasi otomatis.</p>
            <div class="price-amount"><span>Rp</span>249.000<small>/paket lengkap</small></div>
          </div>
          <ul class="price-features">
            <li>Semua fitur paket Sakral Premium</li>
            <li>Integrasi Cloudflare Worker publik tanpa token</li>
            <li>Bantuan sambungkan Custom Domain (.com / .id)</li>
            <li>Penyesuaian palet warna &amp; ornamen khusus</li>
            <li>Prioritas bantuan teknis sampai hari-H</li>
          </ul>
          <button type="button" class="btn btn-outline btn-full" @click="emit('open-builder', 1)">
            Buat dengan Royal Custom
          </button>
        </article>
      </div>
    </div>
  </section>
</template>
