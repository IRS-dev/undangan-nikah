<script setup>
import { ref } from 'vue';

defineProps({
  open: { type: Boolean, default: false },
  html: { type: String, default: '' },
  label: { type: String, default: '' }
});

const emit = defineEmits(['close']);
const device = ref('mobile');
</script>

<template>
  <div v-if="open" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Preview Undangan" @click.self="emit('close')">
    <div class="preview-modal-shell">
      <div class="preview-modal-bar">
        <div class="preview-modal-title">
          <strong>Live Preview Undangan</strong>
          <span>{{ label }}</span>
        </div>
        <div class="preview-device-switch">
          <button type="button" class="device-btn" :class="{ active: device === 'mobile' }" @click="device = 'mobile'">
            HP (390px)
          </button>
          <button type="button" class="device-btn" :class="{ active: device === 'desktop' }" @click="device = 'desktop'">
            Desktop
          </button>
        </div>
        <button type="button" class="icon-btn" aria-label="Tutup preview" @click="emit('close')">✕</button>
      </div>
      <div class="preview-frame-stage" :class="device">
        <iframe :srcdoc="html" title="Preview Undangan Digital"></iframe>
      </div>
    </div>
  </div>
</template>
