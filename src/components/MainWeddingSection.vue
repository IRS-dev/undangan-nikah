<script setup>
const emit = defineEmits(['preview-theme']);
</script>

<template>
  <section class="section main-wedding" id="main-wedding">
    <div class="container">
      <div class="section-header center">
        <span class="section-tag">Main Wedding Experience</span>
        <h2 class="section-title">Semua Detail Pernikahan Tersusun Sempurna dalam Satu Tautan</h2>
        <p class="section-desc">
          Dirancang khusus dengan Vue 3 untuk kenyamanan tamu di ponsel maupun desktop — dari sampul personal hingga konfirmasi kehadiran.
        </p>
      </div>

      <div class="main-wedding-grid">
        <div class="mw-mockup">
          <div class="phone-frame">
            <div class="phone-notch"></div>
            <div class="phone-screen">
              <img
                src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80"
                alt="Tampilan undangan pernikahan digital di layar ponsel"
                class="phone-cover-img"
              />
              <div class="phone-overlay">
                <span class="phone-kicker">THE WEDDING OF</span>
                <h3>Budi &amp; Ani</h3>
                <p>26 • 12 • 2026</p>
                <div class="phone-countdown">
                  <div><strong>12</strong><span>Hari</span></div>
                  <div><strong>08</strong><span>Jam</span></div>
                  <div><strong>45</strong><span>Mnt</span></div>
                </div>
                <button type="button" class="phone-btn" @click="emit('preview-theme', 'ivory-gold')">
                  Preview Undangan
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="mw-features">
          <article class="mw-feature-card">
            <div class="mw-icon">01</div>
            <div>
              <h3>Hero Pengantin, Ayat &amp; Profil Terpisah</h3>
              <p>Tampilkan foto sampul utama, nama pasangan &amp; tanggal acara, ayat suci/kutipan pilihan, serta foto pengantin laki-laki dan perempuan secara terpisah lengkap dengan nama orang tua.</p>
            </div>
          </article>

          <article class="mw-feature-card">
            <div class="mw-icon">02</div>
            <div>
              <h3>Live Countdown &amp; Peta Tempat Pelaksanaan</h3>
              <p>Hitung mundur otomatis hingga hari bahagia, lengkap dengan detail Akad Nikah &amp; Resepsi beserta tombol navigasi langsung ke Google Maps.</p>
            </div>
          </article>

          <article class="mw-feature-card">
            <div class="mw-icon">03</div>
            <div>
              <h3>Galeri Momen &amp; Musik Latar Otomatis</h3>
              <p>Unggah rangkaian foto prewedding ke galeri interaktif lengkap dengan lightbox dan musik romantis yang mengalun lembut saat undangan dibuka.</p>
            </div>
          </article>

          <article class="mw-feature-card">
            <div class="mw-icon">04</div>
            <div>
              <h3>Formulir Ucapan, RSVP &amp; Auto-Push GitHub</h3>
              <p>Tamu dapat mengirim doa restu serta konfirmasi kehadiran. Saat kamu klik Submit, undangan otomatis di-push ke branch <code>master</code> dan langsung di-deploy via GitHub Actions.</p>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>
