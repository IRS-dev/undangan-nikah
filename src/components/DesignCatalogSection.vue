<script setup>
import { WEDDING_THEMES } from '../data/themes';

defineProps({
  selectedThemeId: { type: String, default: 'ivory-gold' },
  isBuilder: { type: Boolean, default: false }
});

const emit = defineEmits(['preview-theme', 'select-theme']);
</script>

<template>
  <div class="design-grid">
    <article
      v-for="theme in WEDDING_THEMES"
      :key="theme.id"
      class="design-card"
      :class="{ selected: isBuilder && selectedThemeId === theme.id }"
      @click="isBuilder && emit('select-theme', theme.id, false)"
    >
      <div class="design-thumb">
        <img :src="theme.previewImage" :alt="`Desain ${theme.name}`" loading="lazy" />
        <div class="design-thumb-overlay">
          <span class="design-tag">{{ theme.tag }}</span>
          <div class="design-swatch-row">
            <span class="design-mini-title">{{ theme.name }}</span>
            <div class="swatches">
              <span
                v-for="hex in theme.swatches"
                :key="hex"
                class="swatch"
                :style="{ background: hex }"
              ></span>
            </div>
          </div>
        </div>
      </div>
      <div class="design-body">
        <h3>{{ theme.name }}</h3>
        <p>{{ theme.description }}</p>
        <div class="design-actions">
          <button
            type="button"
            class="btn btn-outline btn-sm"
            @click.stop="emit('preview-theme', theme.id)"
          >
            Preview
          </button>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            @click.stop="emit('select-theme', theme.id, true)"
          >
            {{ isBuilder && selectedThemeId === theme.id ? '✓ Terpilih' : 'Pilih Desain' }}
          </button>
        </div>
      </div>
    </article>
  </div>
</template>
