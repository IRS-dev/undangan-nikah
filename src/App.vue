<script setup>
import { ref, reactive } from 'vue';
import NavBar from './components/NavBar.vue';
import HeroSection from './components/HeroSection.vue';
import MainWeddingSection from './components/MainWeddingSection.vue';
import TestimonialCarousel from './components/TestimonialCarousel.vue';
import DesignCatalogSection from './components/DesignCatalogSection.vue';
import VisionMissionSection from './components/VisionMissionSection.vue';
import PricingSection from './components/PricingSection.vue';
import SiteFooter from './components/SiteFooter.vue';
import BuilderWizard from './components/BuilderWizard.vue';
import PreviewModal from './components/PreviewModal.vue';
import PublishSuccessModal from './components/PublishSuccessModal.vue';

import { getWeddingTheme } from './data/themes';
import { WeddingMusicPlayer } from './data/music';
import { generateInvitationHtml } from './utils/generator';

const activeView = ref('landing'); // 'landing' | 'builder'
const builderInitialStep = ref(1);

const form = reactive({
  themeId: 'ivory-gold',
  musicId: 'married-life',
  customMusicUrl: '',
  groomNick: 'Budi',
  brideNick: 'Ani',
  slug: 'budi-dan-ani',
  weddingDate: '2026-12-26T09:00',
  heroImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
  verseText:
    'Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.',
  verseSource: 'QS. Ar-Rum: 21',
  groomPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
  groomFullName: 'Budi Santoso, S.Kom.',
  groomParents: 'Putra pertama Bapak Hendra Wijaya & Ibu Siti Aminah',
  groomIg: '@budisantoso',
  bridePhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
  brideFullName: 'Ani Kusuma Dewi, S.Pd.',
  brideParents: 'Putri kedua Bapak Rahmat Hidayat & Ibu Ratna Sari',
  brideIg: '@anikusuma',
  akadTitle: 'Akad Nikah',
  akadTime: 'Sabtu, 26 Desember 2026 • 08.00 – 10.00 WIB',
  akadVenue: 'Masjid Agung Al-Ikhlas',
  akadAddress: 'Jl. Merdeka Raya No. 45, Bandung, Jawa Barat',
  akadMaps: 'https://maps.google.com/?q=Masjid+Raya+Bandung',
  resepsiTitle: 'Resepsi Pernikahan',
  resepsiTime: 'Sabtu, 26 Desember 2026 • 11.00 – 14.00 WIB',
  resepsiVenue: 'Grand Ballroom Hotel Harmoni',
  resepsiAddress: 'Jl. Asia Afrika No. 88, Bandung, Jawa Barat',
  resepsiMaps: 'https://maps.google.com/?q=Jalan+Asia+Afrika+Bandung',
  gallery: [
    'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=80'
  ],
  enableRsvp: true,
  rsvpEndpointUrl: ''
});

const previewOpen = ref(false);
const previewHtml = ref('');
const previewLabel = ref('');

const successOpen = ref(false);
const publishedPagesUrl = ref('');
const publishedCommitUrl = ref('');

function openBuilder(step = 1) {
  builderInitialStep.value = step;
  activeView.value = 'builder';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goHome() {
  WeddingMusicPlayer.stop();
  activeView.value = 'landing';
}

function handleLandingSelectTheme(themeId) {
  form.themeId = themeId;
  openBuilder(2);
}

function openPreview(overrideThemeId) {
  WeddingMusicPlayer.stop();
  const data = { ...form, themeId: overrideThemeId || form.themeId };
  const theme = getWeddingTheme(data.themeId);
  previewLabel.value = `${theme.name} • ${data.groomNick} & ${data.brideNick}`;
  previewHtml.value = generateInvitationHtml(data);
  previewOpen.value = true;
}

function handlePublished(result) {
  publishedPagesUrl.value = result.pagesUrl;
  publishedCommitUrl.value = result.commitUrl || '';
  successOpen.value = true;
}
</script>

<template>
  <NavBar @open-builder="openBuilder" @go-home="goHome" />

  <main v-if="activeView === 'landing'">
    <HeroSection @open-builder="openBuilder" />
    <MainWeddingSection @preview-theme="openPreview" />
    <TestimonialCarousel />

    <section class="section designs" id="desain">
      <div class="container">
        <div class="section-header center">
          <span class="section-tag">Katalog Desain</span>
          <h2 class="section-title">Pilih Tema Undangan Sesuai Karakter Pernikahanmu</h2>
          <p class="section-desc">
            Setiap desain telah dilengkapi sampul tamu, ayat pernikahan, profil terpisah, countdown, lokasi maps, galeri, musik, serta RSVP.
          </p>
        </div>
        <DesignCatalogSection
          :selected-theme-id="form.themeId"
          :is-builder="false"
          @preview-theme="openPreview"
          @select-theme="handleLandingSelectTheme"
        />
      </div>
    </section>

    <VisionMissionSection />
    <PricingSection @open-builder="openBuilder" />
    <SiteFooter @open-builder="openBuilder" />
  </main>

  <BuilderWizard
    v-else
    :form="form"
    :initial-step="builderInitialStep"
    @back="goHome"
    @preview="openPreview"
    @published="handlePublished"
  />

  <PreviewModal
    :open="previewOpen"
    :html="previewHtml"
    :label="previewLabel"
    @close="previewOpen = false"
  />

  <PublishSuccessModal
    :open="successOpen"
    :pages-url="publishedPagesUrl"
    :commit-url="publishedCommitUrl"
    @close="successOpen = false"
  />
</template>
