<script setup>
import { ref, computed, watch, onUnmounted } from 'vue';
import DesignCatalogSection from './DesignCatalogSection.vue';
import { WEDDING_MUSIC_TRACKS, WeddingMusicPlayer, extractYoutubeId, getMusicTrack } from '../data/music';
import { formatIndonesianDate, generateInvitationHtml } from '../utils/generator';
import { publishDirectToGitHub, publishViaWorker } from '../utils/githubPublisher';

const props = defineProps({
  form: { type: Object, required: true },
  initialStep: { type: Number, default: 1 }
});

const emit = defineEmits(['back', 'preview', 'published']);

const DEFAULT_GALLERY = [
  'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=80'
];

const VERSE_PRESETS = {
  arrum: {
    label: 'QS. Ar-Rum: 21',
    text: 'Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.',
    source: 'QS. Ar-Rum: 21'
  },
  adzdzariyat: {
    label: 'QS. Adz-Dzariyat: 49',
    text: 'Dan segala sesuatu Kami ciptakan berpasang-pasangan agar kamu mengingat (kebesaran Allah).',
    source: 'QS. Adz-Dzariyat: 49'
  },
  korintus: {
    label: '1 Korintus 13:4-7',
    text: 'Kasih itu sabar; kasih itu murah hati; ia tidak cemburu. Ia menutupi segala sesuatu, percaya segala sesuatu, mengharapkan segala sesuatu, sabar menanggung segala sesuatu.',
    source: '1 Korintus 13:4-7'
  },
  umum: {
    label: 'Kutipan Umum',
    text: 'Dua jiwa, satu janji, melangkah bersama menapaki perjalanan hidup dengan cinta, doa, dan rasa syukur.',
    source: 'Ungkapan Cinta'
  }
};

const currentStep = ref(props.initialStep || 1);
const previewYoutubeId = ref('');
const previewTrackLabel = ref('');
const customMusicApplied = ref(false);
const slugTouched = ref(false);

const DEFAULT_WORKER_URL = 'https://undangan-nikah.irsyadalyahya5.workers.dev/api/publish';

const publishMode = ref('worker');
const ghOwner = ref('IRS-dev');
const ghRepo = ref('undangan-nikah');
const ghBranch = ref('master');
const ghToken = ref(localStorage.getItem('sakinah_gh_token') || '');
const rememberToken = ref(true);
const workerEndpoint = ref(DEFAULT_WORKER_URL);

const isPublishing = ref(false);
const publishStatus = ref({ type: '', text: '' });

watch(
  () => props.initialStep,
  (val) => {
    currentStep.value = val || 1;
  }
);

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

watch(
  () => [props.form.groomNick, props.form.brideNick],
  ([groom, bride]) => {
    if (!slugTouched.value) {
      props.form.slug = slugify(`${groom}-dan-${bride}`) || 'pengantin';
    }
  }
);

const fullUrlPreview = computed(() => {
  const owner = (ghOwner.value || 'IRS-dev').trim().toLowerCase();
  const repo = (ghRepo.value || 'undangan-nikah').trim();
  const slug = slugify(props.form.slug || 'budi-dan-ani') || 'undangan';
  return `https://${owner}.github.io/${repo}/${slug}/`;
});

const countdownTargetLabel = computed(() => {
  const d = new Date(props.form.weddingDate);
  if (isNaN(d.getTime())) return 'Pilih tanggal pelaksanaan';
  const dateStr = formatIndonesianDate(props.form.weddingDate);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${dateStr} • ${hh}:${mm} WIB`;
});

function setStep(step) {
  currentStep.value = step;
  if (step !== 2) {
    WeddingMusicPlayer.stop();
    previewYoutubeId.value = '';
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handleSelectTheme(themeId, advance) {
  props.form.themeId = themeId;
  if (advance) setStep(2);
}

function selectMusic(trackId) {
  props.form.musicId = trackId;
  if (trackId === 'none') {
    WeddingMusicPlayer.stop();
    previewYoutubeId.value = '';
    previewTrackLabel.value = '';
  }
}

function togglePlayMusic(track) {
  props.form.musicId = track.id;
  WeddingMusicPlayer.stop();
  if (previewYoutubeId.value === track.youtubeId) {
    previewYoutubeId.value = '';
    previewTrackLabel.value = '';
  } else {
    previewYoutubeId.value = track.youtubeId;
    previewTrackLabel.value = `${track.title} — ${track.artist}`;
  }
}

function applyCustomMusic() {
  const url = (props.form.customMusicUrl || '').trim();
  if (!url) return;
  props.form.musicId = 'custom';
  const ytId = extractYoutubeId(url);
  if (ytId) {
    WeddingMusicPlayer.stop();
    previewYoutubeId.value = ytId;
    previewTrackLabel.value = 'Lagu Kustom YouTube';
  } else {
    previewYoutubeId.value = '';
    previewTrackLabel.value = '';
    WeddingMusicPlayer.playMp3(url);
  }
  customMusicApplied.value = true;
  setTimeout(() => {
    customMusicApplied.value = false;
  }, 2000);
}

const selectedTrackObj = computed(() => getMusicTrack(props.form.musicId));

function applyVerse(key) {
  const preset = VERSE_PRESETS[key];
  if (!preset) return;
  props.form.verseText = preset.text;
  props.form.verseSource = preset.source;
}

function compressImageFile(file, maxWidth = 1200, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleSingleImageUpload(event, fieldName, maxWidth) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    props.form[fieldName] = await compressImageFile(file, maxWidth, 0.78);
  } catch (err) {
    alert(err.message);
  }
}

async function handleGalleryUpload(event) {
  const files = Array.from(event.target.files || []).slice(0, 8);
  for (const file of files) {
    try {
      const compressed = await compressImageFile(file, 1080, 0.76);
      props.form.gallery.push(compressed);
    } catch (_) {}
  }
  event.target.value = '';
}

function removeGalleryItem(index) {
  props.form.gallery.splice(index, 1);
}

function resetGallery() {
  props.form.gallery = [...DEFAULT_GALLERY];
}

function fillSampleData() {
  slugTouched.value = false;
  props.form.groomNick = 'Rama';
  props.form.brideNick = 'Shinta';
  props.form.groomFullName = 'Rama Pratama, S.T.';
  props.form.brideFullName = 'Shinta Maharani, S.Psi.';
  props.form.groomParents = 'Putra pertama Bapak Suryanto & Ibu Lestari';
  props.form.brideParents = 'Putri bungsu Bapak Darmawan & Ibu Kartika';
}

function downloadHtml() {
  const html = generateInvitationHtml(props.form);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slugify(props.form.slug) || 'undangan'}-index.html`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function handleSubmitPublish() {
  const cleanSlug = slugify(props.form.slug || `${props.form.groomNick}-dan-${props.form.brideNick}`);
  if (!props.form.groomNick.trim() || !props.form.brideNick.trim() || !cleanSlug) {
    publishStatus.value = {
      type: 'error',
      text: 'Mohon lengkapi nama pengantin pria, pengantin wanita, dan slug URL.'
    };
    return;
  }

  props.form.slug = cleanSlug;
  isPublishing.value = true;
  publishStatus.value = { type: 'info', text: 'Memulai proses publikasi ke GitHub...' };

  try {
    let result;
    if (publishMode.value === 'worker') {
      if (!workerEndpoint.value.trim()) {
        throw new Error('Masukkan URL Cloudflare Worker Endpoint terlebih dahulu.');
      }
      result = await publishViaWorker(workerEndpoint.value.trim(), props.form, (text) => {
        publishStatus.value = { type: 'info', text };
      });
    } else {
      const token = ghToken.value.trim();
      if (!token) {
        throw new Error(
          'Masukkan GitHub Fine-Grained Token terlebih dahulu (atau klik "Preview Undangan" / "Unduh HTML" untuk coba tanpa token).'
        );
      }
      if (rememberToken.value) localStorage.setItem('sakinah_gh_token', token);
      else localStorage.removeItem('sakinah_gh_token');

      result = await publishDirectToGitHub(
        {
          owner: ghOwner.value.trim() || 'IRS-dev',
          repo: ghRepo.value.trim() || 'undangan-nikah',
          branch: ghBranch.value.trim() || 'master',
          token
        },
        props.form,
        (text) => {
          publishStatus.value = { type: 'info', text };
        }
      );
    }

    publishStatus.value = {
      type: 'success',
      text: `Berhasil push ${result.filesCount || 1} file ke public/${cleanSlug}/ di branch master! GitHub Actions akan mem-build dalam ~60 detik.`
    };
    emit('published', result);
  } catch (err) {
    publishStatus.value = { type: 'error', text: `Gagal publish: ${err.message}` };
  } finally {
    isPublishing.value = false;
  }
}

onUnmounted(() => {
  WeddingMusicPlayer.stop();
});
</script>

<template>
  <section class="builder-view" aria-label="Pembuat Undangan Pernikahan">
    <div class="container">
      <div class="builder-topbar">
        <button type="button" class="btn btn-ghost" @click="WeddingMusicPlayer.stop(); emit('back')">
          ← Kembali ke Beranda
        </button>
        <div class="builder-topbar-actions">
          <button type="button" class="btn btn-outline btn-sm" @click="fillSampleData">
            Isi Contoh Data
          </button>
          <button type="button" class="btn btn-outline btn-sm" @click="emit('preview')">
            Preview Live
          </button>
        </div>
      </div>

      <div class="builder-header">
        <span class="section-tag">Studio Pembuat Undangan • Vue 3</span>
        <h1>Rancang &amp; Publikasikan Undangan Pernikahanmu</h1>
        <p>Ikuti 3 langkah di bawah ini: pilih desain, pilih musik, lalu lengkapi isian undangan untuk langsung di-push ke branch <code>master</code>.</p>
      </div>

      <!-- STEPPER -->
      <div class="stepper" role="tablist" aria-label="Tahapan pembuatan undangan">
        <button
          type="button"
          class="step-pill"
          :class="{ active: currentStep === 1, done: currentStep > 1 }"
          role="tab"
          :aria-selected="String(currentStep === 1)"
          @click="setStep(1)"
        >
          <span class="step-num">1</span>
          <span class="step-label">Pilih Desain</span>
        </button>
        <div class="step-line"></div>
        <button
          type="button"
          class="step-pill"
          :class="{ active: currentStep === 2, done: currentStep > 2 }"
          role="tab"
          :aria-selected="String(currentStep === 2)"
          @click="setStep(2)"
        >
          <span class="step-num">2</span>
          <span class="step-label">Pilih Musik</span>
        </button>
        <div class="step-line"></div>
        <button
          type="button"
          class="step-pill"
          :class="{ active: currentStep === 3 }"
          role="tab"
          :aria-selected="String(currentStep === 3)"
          @click="setStep(3)"
        >
          <span class="step-num">3</span>
          <span class="step-label">Isian &amp; Publish</span>
        </button>
      </div>

      <!-- STEP 1: PILIH DESAIN -->
      <div v-show="currentStep === 1" class="wizard-panel active">
        <div class="panel-intro">
          <h2>Langkah 1: Pilih Desain Undangan</h2>
          <p>Klik salah satu kartu desain untuk menggunakannya. Kamu juga bisa melihat preview tampilannya kapan saja.</p>
        </div>

        <DesignCatalogSection
          :selected-theme-id="form.themeId"
          :is-builder="true"
          @preview-theme="(id) => emit('preview', id)"
          @select-theme="handleSelectTheme"
        />

        <div class="wizard-footer">
          <div></div>
          <button type="button" class="btn btn-primary btn-lg" @click="setStep(2)">
            Lanjut ke Pilih Musik →
          </button>
        </div>
      </div>

      <!-- STEP 2: PILIH MUSIK -->
      <div v-show="currentStep === 2" class="wizard-panel active">
        <div class="panel-intro">
          <h2>Langkah 2: Pilih Musik Latar Pernikahan</h2>
          <p>Pilih dari 5 lagu pernikahan ikonik lewat <strong>Embed Resmi YouTube</strong> (klik tombol ▶ untuk mendengarkan preview langsung), atau masukkan link YouTube / MP3 pilihanmu sendiri.</p>
        </div>

        <div v-if="previewYoutubeId" class="yt-preview-box">
          <div class="yt-preview-head">
            <div>
              <span class="yt-pill">YouTube Official Embed</span>
              <strong>{{ previewTrackLabel }}</strong>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" @click="previewYoutubeId = ''">Tutup Player ✕</button>
          </div>
          <div class="yt-iframe-wrap">
            <iframe
              :key="previewYoutubeId"
              :src="`https://www.youtube.com/embed/${previewYoutubeId}?autoplay=1&rel=0`"
              title="Preview Lagu Pernikahan"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowfullscreen
            ></iframe>
          </div>
        </div>

        <div class="music-list">
          <div
            v-for="track in WEDDING_MUSIC_TRACKS"
            :key="track.id"
            class="music-card"
            :class="{ selected: form.musicId === track.id }"
            @click="selectMusic(track.id)"
          >
            <div class="music-info">
              <button
                v-if="track.id !== 'none'"
                type="button"
                class="music-play-btn"
                :class="{ playing: previewYoutubeId === track.youtubeId }"
                :aria-label="`Putar ${track.title}`"
                @click.stop="togglePlayMusic(track)"
              >
                {{ previewYoutubeId === track.youtubeId ? '■' : '▶' }}
              </button>
              <div v-else class="music-play-btn" style="opacity: 0.45; cursor: default">✕</div>
              <div>
                <strong>{{ track.title }}</strong>
                <span class="music-artist">{{ track.artist }}</span>
                <span>{{ track.mood }}</span>
              </div>
            </div>
            <span class="music-badge">{{ form.musicId === track.id ? 'Terpilih' : 'Pilih' }}</span>
          </div>
        </div>

        <div class="custom-music-box">
          <label class="field-label" for="customMusicUrl">Atau Gunakan Link YouTube / Audio MP3 Sendiri (Opsional)</label>
          <div class="custom-music-row">
            <input
              id="customMusicUrl"
              v-model="form.customMusicUrl"
              type="url"
              class="input"
              placeholder="https://www.youtube.com/watch?v=... atau https://contoh.com/lagu.mp3"
            />
            <button type="button" class="btn btn-outline btn-sm" @click="applyCustomMusic">
              {{ customMusicApplied ? '✓ URL Dipakai' : 'Pakai URL Ini' }}
            </button>
          </div>
          <small class="field-hint">
            Lagu aktif saat ini: <strong>{{ form.musicId === 'custom' ? 'Link Kustom' : `${selectedTrackObj.title} — ${selectedTrackObj.artist}` }}</strong>.
          </small>
        </div>

        <div class="wizard-footer">
          <button type="button" class="btn btn-outline" @click="setStep(1)">← Kembali ke Desain</button>
          <button type="button" class="btn btn-primary btn-lg" @click="setStep(3)">
            Lanjut ke Isian Undangan →
          </button>
        </div>
      </div>

      <!-- STEP 3: ISIAN LENGKAP + AUTO-PUSH GITHUB -->
      <div v-show="currentStep === 3" class="wizard-panel active">
        <div class="panel-intro">
          <h2>Langkah 3: Isian Data Undangan &amp; Auto-Push ke GitHub</h2>
          <p>Lengkapi detail pengantin, ayat, foto terpisah, countdown, tempat pelaksanaan, galeri, serta formulir ucapan &amp; kehadiran.</p>
        </div>

        <form class="builder-form" novalidate @submit.prevent="handleSubmitPublish">
          <!-- 01. HERO, NAMA & TANGGAL -->
          <div class="form-card">
            <div class="form-card-head">
              <span class="form-badge">01</span>
              <div>
                <h3>Hero Image, Nama Pengantin &amp; Tanggal Pelaksanaan</h3>
                <p>Tampil di bagian sampul dan tajuk utama undangan serta menentukan alamat link GitHub Pages.</p>
              </div>
            </div>

            <div class="form-grid-2">
              <div class="field">
                <label class="field-label" for="groomNick">Nama Panggilan Pengantin Pria *</label>
                <input id="groomNick" v-model="form.groomNick" type="text" class="input" required />
              </div>
              <div class="field">
                <label class="field-label" for="brideNick">Nama Panggilan Pengantin Wanita *</label>
                <input id="brideNick" v-model="form.brideNick" type="text" class="input" required />
              </div>
            </div>

            <div class="form-grid-2">
              <div class="field">
                <label class="field-label" for="weddingDate">Tanggal &amp; Waktu Pelaksanaan (Hero &amp; Countdown) *</label>
                <input id="weddingDate" v-model="form.weddingDate" type="datetime-local" class="input" required />
              </div>
              <div class="field">
                <label class="field-label" for="urlSlug">URL Slug Undangan (Otomatis dari Nama Pengantin) *</label>
                <div class="slug-preview-input">
                  <span class="slug-prefix">.../undangan-nikah/</span>
                  <input
                    id="urlSlug"
                    v-model="form.slug"
                    type="text"
                    class="input"
                    required
                    @input="slugTouched = true"
                  />
                </div>
                <small class="field-hint">Link hasil: <strong>{{ fullUrlPreview }}</strong></small>
              </div>
            </div>

            <div class="field">
              <label class="field-label">Hero Image (Sampul Utama Undangan)</label>
              <div class="upload-row">
                <div class="upload-preview-box wide">
                  <img :src="form.heroImage" alt="Preview Hero Image" />
                </div>
                <div class="upload-controls">
                  <label class="btn btn-outline btn-sm file-btn">
                    Upload Foto Hero
                    <input type="file" accept="image/*" hidden @change="handleSingleImageUpload($event, 'heroImage', 1280)" />
                  </label>
                  <input
                    v-model="form.heroImage"
                    type="url"
                    class="input"
                    placeholder="Atau tempel URL gambar..."
                  />
                  <small class="field-hint">Foto yang diunggah otomatis dikompres agar ringan &amp; cepat dimuat di GitHub Pages.</small>
                </div>
              </div>
            </div>
          </div>

          <!-- 02. ISIAN AYAT -->
          <div class="form-card">
            <div class="form-card-head">
              <span class="form-badge">02</span>
              <div>
                <h3>Isian Ayat / Kutipan Pernikahan</h3>
                <p>Pilih template ayat yang tersedia atau tulis ayat &amp; doa pilihanmu sendiri.</p>
              </div>
            </div>

            <div class="verse-presets">
              <button
                v-for="(preset, key) in VERSE_PRESETS"
                :key="key"
                type="button"
                class="chip"
                @click="applyVerse(key)"
              >
                {{ preset.label }}
              </button>
            </div>

            <div class="field">
              <label class="field-label" for="verseText">Isi Ayat / Kutipan *</label>
              <textarea id="verseText" v-model="form.verseText" class="input textarea" rows="3" required></textarea>
            </div>
            <div class="field">
              <label class="field-label" for="verseSource">Sumber Ayat / Kutipan *</label>
              <input id="verseSource" v-model="form.verseSource" type="text" class="input" required />
            </div>
          </div>

          <!-- 03. FOTO PENGANTIN LAKI-LAKI & PEREMPUAN TERPISAH -->
          <div class="form-card">
            <div class="form-card-head">
              <span class="form-badge">03</span>
              <div>
                <h3>Foto &amp; Profil Pengantin (Laki-laki &amp; Perempuan Terpisah)</h3>
                <p>Unggah foto masing-masing mempelai secara terpisah beserta nama lengkap &amp; nama orang tua.</p>
              </div>
            </div>

            <div class="couple-split-grid">
              <div class="person-box">
                <h4>Mempelai Laki-laki</h4>
                <div class="person-photo-wrap">
                  <img :src="form.groomPhoto" alt="Foto Mempelai Laki-laki" />
                  <label class="btn btn-outline btn-sm file-btn">
                    Upload Foto Pria
                    <input type="file" accept="image/*" hidden @change="handleSingleImageUpload($event, 'groomPhoto', 720)" />
                  </label>
                </div>
                <div class="field">
                  <label class="field-label" for="groomPhotoUrl">URL Foto Pria</label>
                  <input id="groomPhotoUrl" v-model="form.groomPhoto" type="url" class="input" />
                </div>
                <div class="field">
                  <label class="field-label" for="groomFullName">Nama Lengkap Mempelai Pria *</label>
                  <input id="groomFullName" v-model="form.groomFullName" type="text" class="input" required />
                </div>
                <div class="field">
                  <label class="field-label" for="groomParents">Putra dari *</label>
                  <input id="groomParents" v-model="form.groomParents" type="text" class="input" required />
                </div>
                <div class="field">
                  <label class="field-label" for="groomIg">Instagram (Opsional)</label>
                  <input id="groomIg" v-model="form.groomIg" type="text" class="input" />
                </div>
              </div>

              <div class="person-box">
                <h4>Mempelai Perempuan</h4>
                <div class="person-photo-wrap">
                  <img :src="form.bridePhoto" alt="Foto Mempelai Perempuan" />
                  <label class="btn btn-outline btn-sm file-btn">
                    Upload Foto Wanita
                    <input type="file" accept="image/*" hidden @change="handleSingleImageUpload($event, 'bridePhoto', 720)" />
                  </label>
                </div>
                <div class="field">
                  <label class="field-label" for="bridePhotoUrl">URL Foto Wanita</label>
                  <input id="bridePhotoUrl" v-model="form.bridePhoto" type="url" class="input" />
                </div>
                <div class="field">
                  <label class="field-label" for="brideFullName">Nama Lengkap Mempelai Wanita *</label>
                  <input id="brideFullName" v-model="form.brideFullName" type="text" class="input" required />
                </div>
                <div class="field">
                  <label class="field-label" for="brideParents">Putri dari *</label>
                  <input id="brideParents" v-model="form.brideParents" type="text" class="input" required />
                </div>
                <div class="field">
                  <label class="field-label" for="brideIg">Instagram (Opsional)</label>
                  <input id="brideIg" v-model="form.brideIg" type="text" class="input" />
                </div>
              </div>
            </div>
          </div>

          <!-- 04. COUNTDOWN & TEMPAT PELAKSANAAN -->
          <div class="form-card">
            <div class="form-card-head">
              <span class="form-badge">04</span>
              <div>
                <h3>Countdown &amp; Tempat Pelaksanaan</h3>
                <p>Countdown otomatis mengikuti tanggal acara di atas. Lengkapi detail Akad Nikah &amp; Resepsi beserta link Google Maps.</p>
              </div>
            </div>

            <div class="countdown-banner-info">
              <span>⏱ Target Countdown Otomatis:</span>
              <strong>{{ countdownTargetLabel }}</strong>
            </div>

            <div class="couple-split-grid">
              <div class="person-box">
                <h4>Akad Nikah / Pemberkatan</h4>
                <div class="field">
                  <label class="field-label" for="akadTitle">Judul Acara 1</label>
                  <input id="akadTitle" v-model="form.akadTitle" type="text" class="input" />
                </div>
                <div class="field">
                  <label class="field-label" for="akadTime">Hari, Tanggal &amp; Jam *</label>
                  <input id="akadTime" v-model="form.akadTime" type="text" class="input" required />
                </div>
                <div class="field">
                  <label class="field-label" for="akadVenue">Nama Tempat / Gedung *</label>
                  <input id="akadVenue" v-model="form.akadVenue" type="text" class="input" required />
                </div>
                <div class="field">
                  <label class="field-label" for="akadAddress">Alamat Lengkap *</label>
                  <textarea id="akadAddress" v-model="form.akadAddress" class="input textarea" rows="2" required></textarea>
                </div>
                <div class="field">
                  <label class="field-label" for="akadMaps">Link Google Maps</label>
                  <input id="akadMaps" v-model="form.akadMaps" type="url" class="input" />
                </div>
              </div>

              <div class="person-box">
                <h4>Resepsi Pernikahan</h4>
                <div class="field">
                  <label class="field-label" for="resepsiTitle">Judul Acara 2</label>
                  <input id="resepsiTitle" v-model="form.resepsiTitle" type="text" class="input" />
                </div>
                <div class="field">
                  <label class="field-label" for="resepsiTime">Hari, Tanggal &amp; Jam *</label>
                  <input id="resepsiTime" v-model="form.resepsiTime" type="text" class="input" required />
                </div>
                <div class="field">
                  <label class="field-label" for="resepsiVenue">Nama Tempat / Gedung *</label>
                  <input id="resepsiVenue" v-model="form.resepsiVenue" type="text" class="input" required />
                </div>
                <div class="field">
                  <label class="field-label" for="resepsiAddress">Alamat Lengkap *</label>
                  <textarea id="resepsiAddress" v-model="form.resepsiAddress" class="input textarea" rows="2" required></textarea>
                </div>
                <div class="field">
                  <label class="field-label" for="resepsiMaps">Link Google Maps</label>
                  <input id="resepsiMaps" v-model="form.resepsiMaps" type="url" class="input" />
                </div>
              </div>
            </div>
          </div>

          <!-- 05. GALERI FOTO -->
          <div class="form-card">
            <div class="form-card-head">
              <span class="form-badge">05</span>
              <div>
                <h3>Galeri Foto Prewedding</h3>
                <p>Unggah beberapa foto sekaligus atau gunakan foto contoh Unsplash di bawah ini.</p>
              </div>
            </div>

            <div class="gallery-toolbar">
              <label class="btn btn-outline btn-sm file-btn">
                + Tambah Foto Galeri
                <input type="file" accept="image/*" multiple hidden @change="handleGalleryUpload" />
              </label>
              <button type="button" class="btn btn-ghost btn-sm" @click="resetGallery">
                Pakai Galeri Contoh
              </button>
              <span class="gallery-count">{{ form.gallery.length }} foto siap tampil</span>
            </div>

            <div class="gallery-preview-grid">
              <div v-for="(src, idx) in form.gallery" :key="idx" class="gallery-item-thumb">
                <img :src="src" :alt="`Foto galeri ${idx + 1}`" />
                <button
                  type="button"
                  class="gallery-remove-btn"
                  aria-label="Hapus foto"
                  @click="removeGalleryItem(idx)"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>

          <!-- 06. FORMULIR UCAPAN & KEHADIRAN (RSVP) -->
          <div class="form-card">
            <div class="form-card-head">
              <span class="form-badge">06</span>
              <div>
                <h3>Formulir Ucapan &amp; Kehadiran (RSVP)</h3>
                <p>Aktifkan buku tamu digital di halaman undangan. Jalan otomatis secara lokal, dan opsional bisa disambungkan ke Google Sheets gratis.</p>
              </div>
            </div>

            <label class="toggle-row">
              <input v-model="form.enableRsvp" type="checkbox" />
              <span>Tampilkan Formulir Ucapan &amp; Konfirmasi Kehadiran (Hadir / Tidak Hadir / Ragu)</span>
            </label>

            <div class="field" style="margin-top: 1rem">
              <label class="field-label" for="rsvpEndpointUrl">
                Google Apps Script Webhook URL (Opsional — untuk sinkronisasi RSVP publik ke Google Sheets)
              </label>
              <input
                id="rsvpEndpointUrl"
                v-model="form.rsvpEndpointUrl"
                type="url"
                class="input"
                placeholder="Kosongkan untuk mode lokal otomatis, atau tempel URL Web App Google Apps Script..."
              />
              <small class="field-hint">Script Google Sheets gratis tersedia di file <code>google-apps-script/rsvp.gs</code>.</small>
            </div>
          </div>

          <!-- 07. AUTO-PUSH KE GITHUB MASTER (VUE 3 + VITE) -->
          <div class="form-card github-publish-card">
            <div class="form-card-head">
              <span class="form-badge gold">GH</span>
              <div>
                <h3>Auto-Push ke GitHub Pages (Branch <code>master</code> • Vue 3 + Vite)</h3>
                <p>
                  Saat klik <strong>Submit &amp; Push ke Master</strong>, sistem otomatis commit folder
                  <code>public/{{ form.slug || 'nama-pengantin' }}/index.html</code> ke branch <code>master</code>
                  dan memicu GitHub Actions untuk mempublikasikannya ke <code>{{ fullUrlPreview }}</code>.
                </p>
              </div>
            </div>

            <div class="publish-mode-tabs">
              <button
                type="button"
                class="mode-tab"
                :class="{ active: publishMode === 'worker' }"
                @click="publishMode = 'worker'"
              >
                Cloudflare Worker (Otomatis Tanpa Token)
              </button>
              <button
                type="button"
                class="mode-tab"
                :class="{ active: publishMode === 'github-pat' }"
                @click="publishMode = 'github-pat'"
              >
                Direct GitHub API (Token Lokal)
              </button>
            </div>

            <div v-if="publishMode === 'worker'">
              <div class="countdown-banner-info" style="margin-bottom: 1rem">
                <span>⚡ Mode Otomatis Aktif (Tanpa Token)</span>
                <strong>Terhubung ke Cloudflare Worker <code>undangan-nikah</code></strong>
              </div>
              <div class="field">
                <label class="field-label" for="workerEndpoint">Cloudflare Worker Endpoint URL</label>
                <input
                  id="workerEndpoint"
                  v-model="workerEndpoint"
                  type="url"
                  class="input"
                  placeholder="https://undangan-nikah.irsyadalyahya5.workers.dev/api/publish"
                />
                <small class="field-hint">Langsung klik <strong>Submit &amp; Push ke Master</strong> — undangan akan otomatis di-commit ke branch <code>master</code> dan terbit di GitHub Pages tanpa perlu memasukkan token GitHub.</small>
              </div>
            </div>

            <div v-else>
              <div class="form-grid-3">
                <div class="field">
                  <label class="field-label" for="ghOwner">Username GitHub</label>
                  <input id="ghOwner" v-model="ghOwner" type="text" class="input" />
                </div>
                <div class="field">
                  <label class="field-label" for="ghRepo">Nama Repository</label>
                  <input id="ghRepo" v-model="ghRepo" type="text" class="input" />
                </div>
                <div class="field">
                  <label class="field-label" for="ghBranch">Branch Target</label>
                  <input id="ghBranch" v-model="ghBranch" type="text" class="input" />
                </div>
              </div>

              <div class="field">
                <label class="field-label" for="ghToken">GitHub Fine-Grained Personal Access Token (Contents: Read &amp; Write)</label>
                <input
                  id="ghToken"
                  v-model="ghToken"
                  type="password"
                  class="input"
                  placeholder="github_pat_... (hanya disimpan di browser kamu, tidak pernah masuk kode repo)"
                  autocomplete="off"
                />
                <div class="token-help-row">
                  <label class="checkbox-inline">
                    <input v-model="rememberToken" type="checkbox" />
                    <span>Ingat token di browser lokal ini</span>
                  </label>
                  <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">
                    Buat Fine-Grained Token di GitHub ↗
                  </a>
                </div>
              </div>
            </div>

            <div v-if="publishStatus.text" class="publish-status" :class="publishStatus.type">
              {{ publishStatus.text }}
            </div>
          </div>

          <!-- SUBMIT BAR -->
          <div class="wizard-footer submit-bar">
            <button type="button" class="btn btn-outline" @click="setStep(2)">← Kembali ke Musik</button>
            <div class="submit-actions">
              <button type="button" class="btn btn-outline" @click="emit('preview')">Preview Undangan</button>
              <button type="button" class="btn btn-outline" @click="downloadHtml">Unduh HTML</button>
              <button type="submit" class="btn btn-primary btn-lg" :disabled="isPublishing">
                <span>{{ isPublishing ? 'Memproses Push ke GitHub...' : 'Submit & Push ke Master' }}</span>
                <svg v-if="!isPublishing" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>
