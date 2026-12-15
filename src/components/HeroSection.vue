<script setup>
const emit = defineEmits(['open-builder']);
</script>

<template>
  <section class="hero" id="beranda">
    <div class="hero-bg-ornament" aria-hidden="true"></div>
    <div class="container hero-grid">
      <div class="hero-content">
        <div class="eyebrow">
          <span class="dot"></span>
          Vue 3 + GitHub Pages • Auto-Deploy Undangan Nikah
        </div>
        <h1 class="hero-title">
          Abadikan Momen Suci dalam <em>Undangan Digital</em> yang Berkelas
        </h1>
        <p class="hero-subtitle">
          Pilih desain eksklusif, atur musik romantis, lengkapi kisah &amp; galeri mempelai, lalu publikasikan langsung ke link cantik
          <code>irs-dev.github.io/undangan-nikah/nama-pengantin</code> hanya dalam beberapa menit.
        </p>
        <div class="hero-cta-group">
          <button type="button" class="btn btn-primary btn-lg" @click="emit('open-builder', 1)">
            <span>Buat Undangan</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M5 12h14M13 5l7 7-7 7" />
            </svg>
          </button>
          <a href="#desain" class="btn btn-outline btn-lg">Lihat Desain</a>
        </div>

        <div class="hero-metrics">
          <div class="metric">
            <strong>4+</strong>
            <span>Desain Premium</span>
          </div>
          <div class="metric-divider"></div>
          <div class="metric">
            <strong>5+</strong>
            <span>Musik Romantis</span>
          </div>
          <div class="metric-divider"></div>
          <div class="metric">
            <strong>Vue 3</strong>
            <span>Auto-Push GitHub</span>
          </div>
        </div>
      </div>

      <div class="hero-visual">
        <div class="hero-image-frame">
          <img
            src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80"
            alt="Pasangan pengantin dengan suasana pernikahan hangat dan elegan"
            class="hero-main-img"
            loading="eager"
          />
          <div class="hero-image-overlay"></div>
          <div class="hero-floating-card hero-card-top">
            <div class="fc-badge">Live GitHub Pages</div>
            <div class="fc-url">irs-dev.github.io/undangan-nikah/<strong>budi-dan-ani</strong></div>
          </div>
          <div class="hero-floating-card hero-card-bottom">
            <div class="fc-mini-couple">
              <img
                src="https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80"
                alt="Preview pasangan"
              />
              <div>
                <strong>Budi &amp; Ani</strong>
                <span>Sabtu, 26 Desember 2026</span>
              </div>
            </div>
            <a href="budi-dan-ani/index.html" target="_blank" rel="noopener" class="fc-pill">Lihat Contoh ↗</a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
