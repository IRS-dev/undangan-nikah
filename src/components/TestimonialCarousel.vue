<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { TESTIMONIALS } from '../data/testimonials';

const currentIndex = ref(0);
let timer = null;
let touchStartX = 0;

function goTo(index) {
  currentIndex.value = (index + TESTIMONIALS.length) % TESTIMONIALS.length;
}

function next() {
  goTo(currentIndex.value + 1);
  restartAuto();
}

function prev() {
  goTo(currentIndex.value - 1);
  restartAuto();
}

function startAuto() {
  stopAuto();
  timer = setInterval(() => goTo(currentIndex.value + 1), 5500);
}

function stopAuto() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

function restartAuto() {
  startAuto();
}

function onTouchStart(e) {
  touchStartX = e.touches[0].clientX;
}

function onTouchEnd(e) {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 45) {
    if (dx < 0) next();
    else prev();
  }
}

onMounted(startAuto);
onUnmounted(stopAuto);
</script>

<template>
  <section class="section testimonials" id="testimoni">
    <div class="container">
      <div class="section-header-row">
        <div>
          <span class="section-tag">Testimoni Pasangan</span>
          <h2 class="section-title">Cerita Bahagia dari Mereka yang Telah Menggunakan</h2>
        </div>
        <div class="carousel-controls">
          <button type="button" class="icon-btn" aria-label="Testimoni sebelumnya" @click="prev">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <button type="button" class="icon-btn" aria-label="Testimoni berikutnya" @click="next">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <div
        class="carousel-viewport"
        tabindex="0"
        aria-roledescription="carousel"
        aria-label="Testimoni pasangan"
        @mouseenter="stopAuto"
        @mouseleave="startAuto"
        @touchstart.passive="onTouchStart"
        @touchend="onTouchEnd"
      >
        <div class="carousel-track" :style="{ transform: `translateX(-${currentIndex * 100}%)` }">
          <article v-for="(item, i) in TESTIMONIALS" :key="i" class="testimonial-card">
            <div class="testi-photo">
              <img :src="item.photo" :alt="`Pasangan ${item.couple}`" loading="lazy" />
            </div>
            <div class="testi-body">
              <div class="stars" aria-label="5 dari 5 bintang">★★★★★</div>
              <blockquote>“{{ item.quote }}”</blockquote>
              <div class="testi-author">
                <strong>{{ item.couple }}</strong>
                <span>{{ item.meta }}</span>
              </div>
            </div>
          </article>
        </div>
      </div>

      <div class="carousel-dots" role="tablist" aria-label="Pilih slide testimoni">
        <button
          v-for="(_, i) in TESTIMONIALS"
          :key="i"
          type="button"
          class="carousel-dot"
          :class="{ active: currentIndex === i }"
          :aria-label="`Slide ${i + 1}`"
          @click="goTo(i); restartAuto();"
        ></button>
      </div>
    </div>
  </section>
</template>
