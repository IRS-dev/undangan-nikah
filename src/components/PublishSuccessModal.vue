<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  pagesUrl: { type: String, default: '' },
  commitUrl: { type: String, default: '' }
});

const emit = defineEmits(['close']);
const guestName = ref('');
const copied = ref(false);

const guestUrl = computed(() => {
  const g = guestName.value.trim();
  return g ? `${props.pagesUrl}?to=${encodeURIComponent(g)}` : props.pagesUrl;
});

function copyUrl() {
  navigator.clipboard?.writeText(props.pagesUrl);
  copied.value = true;
  setTimeout(() => {
    copied.value = false;
  }, 1800);
}

function shareWhatsApp() {
  const g = guestName.value.trim();
  const text = `Kepada Yth. ${g || 'Bapak/Ibu/Saudara/i'},\n\nDengan memohon rahmat dan ridho-Nya, kami mengundang Anda untuk menghadiri pernikahan kami. Silakan buka tautan undangan digital berikut:\n${guestUrl.value}\n\nTerima kasih atas doa restunya.`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}
</script>

<template>
  <div v-if="open" class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Undangan Berhasil Dipublikasikan" @click.self="emit('close')">
    <div class="success-modal-card">
      <div class="success-icon">✓</div>
      <h2>Undangan Berhasil Di-Push ke <code>master</code>!</h2>
      <p>Folder undangan telah masuk ke repository GitHub kamu. GitHub Actions akan otomatis mempublikasikannya dalam <strong>30–60 detik</strong>.</p>

      <div class="success-link-box">
        <label>Link Undangan GitHub Pages:</label>
        <div class="copy-row">
          <input :value="pagesUrl" type="text" class="input" readonly />
          <button type="button" class="btn btn-primary btn-sm" @click="copyUrl">
            {{ copied ? 'Tersalin!' : 'Salin' }}
          </button>
        </div>
      </div>

      <div class="success-link-box">
        <label>Buat Link Khusus Nama Tamu (WhatsApp):</label>
        <div class="copy-row">
          <input v-model="guestName" type="text" class="input" placeholder="Contoh: Bapak Ahmad & Keluarga" />
          <button type="button" class="btn btn-outline btn-sm" @click="shareWhatsApp">Kirim WA</button>
        </div>
        <small class="field-hint">{{ guestUrl }}</small>
      </div>

      <div class="success-modal-actions">
        <a :href="pagesUrl" target="_blank" rel="noopener" class="btn btn-primary">Buka Link Undangan ↗</a>
        <a :href="commitUrl || '#'" target="_blank" rel="noopener" class="btn btn-outline">Lihat Commit di GitHub</a>
        <button type="button" class="btn btn-ghost" @click="emit('close')">Tutup</button>
      </div>
    </div>
  </div>
</template>
