<script setup>
import { ref } from 'vue';

const emit = defineEmits(['open-builder', 'go-home']);
const menuOpen = ref(false);

function handleNavClick() {
  emit('go-home');
  menuOpen.value = false;
}
</script>

<template>
  <header class="navbar">
    <div class="container nav-inner">
      <a href="#beranda" class="brand" @click="handleNavClick">
        <span class="brand-mark" aria-hidden="true">✦</span>
        <span class="brand-text"><strong>Sakinah</strong><span>Digital</span></span>
      </a>

      <nav class="nav-links" :class="{ open: menuOpen }" aria-label="Navigasi utama">
        <a href="#beranda" @click="handleNavClick">Beranda</a>
        <a href="#main-wedding" @click="handleNavClick">Main Wedding</a>
        <a href="#testimoni" @click="handleNavClick">Testimoni</a>
        <a href="#desain" @click="handleNavClick">Desain</a>
        <a href="#visi-misi" @click="handleNavClick">Visi &amp; Misi</a>
        <a href="#harga" @click="handleNavClick">Harga</a>
      </nav>

      <div class="nav-actions">
        <button type="button" class="btn btn-primary btn-sm" @click="emit('open-builder', 1)">
          Buat Undangan
        </button>
        <button
          type="button"
          class="nav-toggle"
          aria-label="Buka menu"
          :aria-expanded="String(menuOpen)"
          @click="menuOpen = !menuOpen"
        >
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
  </header>
</template>
