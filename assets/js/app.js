(function () {
  const DEFAULT_GALLERY = [
    'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=80'
  ];

  const VERSE_PRESETS = {
    arrum: {
      text: 'Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.',
      source: 'QS. Ar-Rum: 21'
    },
    adzdzariyat: {
      text: 'Dan segala sesuatu Kami ciptakan berpasang-pasangan agar kamu mengingat (kebesaran Allah).',
      source: 'QS. Adz-Dzariyat: 49'
    },
    korintus: {
      text: 'Kasih itu sabar; kasih itu murah hati; ia tidak cemburu. Ia menutupi segala sesuatu, percaya segala sesuatu, mengharapkan segala sesuatu, sabar menanggung segala sesuatu.',
      source: '1 Korintus 13:4-7'
    },
    umum: {
      text: 'Dua jiwa, satu janji, melangkah bersama menapaki perjalanan hidup dengan cinta, doa, dan rasa syukur.',
      source: 'Ungkapan Cinta'
    }
  };

  const state = {
    selectedThemeId: 'ivory-gold',
    selectedMusicId: 'canon-ivory',
    customMusicUrl: '',
    currentStep: 1,
    publishMode: 'github-pat',
    heroImageData: null,
    groomPhotoData: null,
    bridePhotoData: null,
    gallery: [...DEFAULT_GALLERY],
    slugTouched: false,
    lastPublishedUrl: ''
  };

  // ==================== HELPERS ====================
  function slugify(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60);
  }

  function compressImageFile(file, maxWidth, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
        img.onload = () => {
          const scale = Math.min(1, (maxWidth || 1200) / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', quality || 0.78));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ==================== NAVBAR MOBILE ====================
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        showLanding();
        navLinks.classList.remove('open');
      });
    });
  }

  // ==================== TESTIMONIAL CAROUSEL ====================
  (function initCarousel() {
    const track = document.getElementById('testimonialTrack');
    const dotsWrap = document.getElementById('testimonialDots');
    const prevBtn = document.getElementById('testiPrev');
    const nextBtn = document.getElementById('testiNext');
    const viewport = document.getElementById('testimonialCarousel');
    if (!track || !dotsWrap) return;

    const slides = Array.from(track.children);
    let idx = 0;
    let autoTimer = null;

    dotsWrap.innerHTML = slides
      .map((_, i) => `<button type="button" class="carousel-dot ${i === 0 ? 'active' : ''}" data-slide="${i}" aria-label="Slide ${i + 1}"></button>`)
      .join('');

    const dots = Array.from(dotsWrap.querySelectorAll('.carousel-dot'));

    function goTo(newIdx) {
      idx = (newIdx + slides.length) % slides.length;
      track.style.transform = `translateX(-${idx * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    }

    function startAuto() {
      stopAuto();
      autoTimer = setInterval(() => goTo(idx + 1), 5500);
    }

    function stopAuto() {
      if (autoTimer) clearInterval(autoTimer);
    }

    prevBtn && prevBtn.addEventListener('click', () => { goTo(idx - 1); startAuto(); });
    nextBtn && nextBtn.addEventListener('click', () => { goTo(idx + 1); startAuto(); });
    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        goTo(Number(dot.dataset.slide));
        startAuto();
      });
    });

    if (viewport) {
      viewport.addEventListener('mouseenter', stopAuto);
      viewport.addEventListener('mouseleave', startAuto);
      let startX = 0;
      viewport.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
      viewport.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 45) {
          goTo(dx < 0 ? idx + 1 : idx - 1);
          startAuto();
        }
      });
    }

    startAuto();
  })();

  // ==================== DESIGN CARDS RENDERING ====================
  function createDesignCardHtml(theme, isBuilder) {
    const selected = state.selectedThemeId === theme.id;
    const swatchesHtml = theme.swatches
      .map((hex) => `<span class="swatch" style="background:${hex}"></span>`)
      .join('');

    return `
      <article class="design-card ${isBuilder && selected ? 'selected' : ''}" data-theme-card="${theme.id}">
        <div class="design-thumb">
          <img src="${theme.previewImage}" alt="Desain ${theme.name}" loading="lazy" />
          <div class="design-thumb-overlay">
            <span class="design-tag">${theme.tag}</span>
            <div class="design-swatch-row">
              <span class="design-mini-title">${theme.name}</span>
              <div class="swatches">${swatchesHtml}</div>
            </div>
          </div>
        </div>
        <div class="design-body">
          <h3>${theme.name}</h3>
          <p>${theme.description}</p>
          <div class="design-actions">
            <button type="button" class="btn btn-outline btn-sm" data-preview-theme="${theme.id}">Preview</button>
            <button type="button" class="btn ${selected && isBuilder ? 'btn-primary' : 'btn-primary'} btn-sm" data-select-theme="${theme.id}" data-mode="${isBuilder ? 'builder' : 'landing'}">
              ${isBuilder && selected ? '✓ Terpilih' : 'Pilih Desain'}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderDesignGrids() {
    const landingGrid = document.getElementById('landingDesignGrid');
    const builderGrid = document.getElementById('builderDesignGrid');
    const themes = window.WEDDING_THEMES || [];

    if (landingGrid) {
      landingGrid.innerHTML = themes.map((t) => createDesignCardHtml(t, false)).join('');
    }
    if (builderGrid) {
      builderGrid.innerHTML = themes.map((t) => createDesignCardHtml(t, true)).join('');
    }

    document.querySelectorAll('[data-preview-theme]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openPreviewModal(btn.dataset.previewTheme);
      });
    });

    document.querySelectorAll('[data-select-theme]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.selectedThemeId = btn.dataset.selectTheme;
        renderDesignGrids();
        if (btn.dataset.mode === 'landing') {
          openBuilder(2); // Langsung ke langkah Pilih Musik setelah pilih desain dari landing page!
        } else {
          setWizardStep(2);
        }
      });
    });

    if (builderGrid) {
      builderGrid.querySelectorAll('[data-theme-card]').forEach((card) => {
        card.addEventListener('click', () => {
          state.selectedThemeId = card.dataset.themeCard;
          renderDesignGrids();
        });
      });
    }
  }

  // ==================== MUSIC LIST RENDERING ====================
  function renderMusicList() {
    const listEl = document.getElementById('musicList');
    if (!listEl) return;
    const playingId = window.WeddingMusicPlayer.getCurrentId();

    listEl.innerHTML = (window.WEDDING_MUSIC_TRACKS || [])
      .map((track) => {
        const isSelected = state.selectedMusicId === track.id;
        const isPlaying = playingId === track.id;
        return `
          <div class="music-card ${isSelected ? 'selected' : ''}" data-music-id="${track.id}">
            <div class="music-info">
              ${
                track.id !== 'none'
                  ? `<button type="button" class="music-play-btn ${isPlaying ? 'playing' : ''}" data-play-music="${track.id}" aria-label="Putar ${track.title}">${isPlaying ? '■' : '▶'}</button>`
                  : `<div class="music-play-btn" style="opacity:0.45;cursor:default;">✕</div>`
              }
              <div>
                <strong>${track.title}</strong>
                <span>${track.mood}</span>
              </div>
            </div>
            <span class="music-badge">${isSelected ? 'Terpilih' : 'Pilih'}</span>
          </div>
        `;
      })
      .join('');

    listEl.querySelectorAll('[data-music-id]').forEach((card) => {
      card.addEventListener('click', () => {
        state.selectedMusicId = card.dataset.musicId;
        if (state.selectedMusicId === 'none') window.WeddingMusicPlayer.stop();
        renderMusicList();
      });
    });

    listEl.querySelectorAll('[data-play-music]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.playMusic;
        state.selectedMusicId = id;
        if (window.WeddingMusicPlayer.getCurrentId() === id) {
          window.WeddingMusicPlayer.stop();
        } else {
          window.WeddingMusicPlayer.play(id);
        }
        renderMusicList();
      });
    });
  }

  const useCustomMusicBtn = document.getElementById('useCustomMusicBtn');
  if (useCustomMusicBtn) {
    useCustomMusicBtn.addEventListener('click', () => {
      const url = document.getElementById('customMusicUrl').value.trim();
      if (!url) return;
      state.customMusicUrl = url;
      state.selectedMusicId = 'custom';
      window.WeddingMusicPlayer.play('custom', url);
      renderMusicList();
      useCustomMusicBtn.textContent = '✓ URL Dipakai';
      setTimeout(() => { useCustomMusicBtn.textContent = 'Pakai URL Ini'; }, 2000);
    });
  }

  // ==================== VIEW & WIZARD NAVIGATION ====================
  const landingView = document.getElementById('landingView');
  const builderView = document.getElementById('builderView');

  function openBuilder(step) {
    landingView.classList.add('hidden');
    builderView.classList.remove('hidden');
    setWizardStep(step || 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showLanding() {
    window.WeddingMusicPlayer.stop();
    builderView.classList.add('hidden');
    landingView.classList.remove('hidden');
  }

  function setWizardStep(stepNum) {
    state.currentStep = stepNum;
    if (stepNum !== 2) {
      window.WeddingMusicPlayer.stop();
      renderMusicList();
    }
    document.querySelectorAll('.wizard-panel').forEach((panel, i) => {
      panel.classList.toggle('active', i + 1 === stepNum);
    });
    document.querySelectorAll('.step-pill').forEach((pill) => {
      const s = Number(pill.dataset.step);
      pill.classList.toggle('active', s === stepNum);
      pill.classList.toggle('done', s < stepNum);
      pill.setAttribute('aria-selected', String(s === stepNum));
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-open-builder]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openBuilder(1);
    });
  });

  document.getElementById('backToLandingBtn')?.addEventListener('click', showLanding);
  document.getElementById('brandHomeBtn')?.addEventListener('click', () => showLanding());

  document.querySelectorAll('.step-pill').forEach((pill) => {
    pill.addEventListener('click', () => setWizardStep(Number(pill.dataset.step)));
  });

  document.querySelectorAll('[data-next-step]').forEach((btn) => {
    btn.addEventListener('click', () => setWizardStep(Number(btn.dataset.nextStep)));
  });

  document.querySelectorAll('[data-prev-step]').forEach((btn) => {
    btn.addEventListener('click', () => setWizardStep(Number(btn.dataset.prevStep)));
  });

  // ==================== FORM BINDINGS & UPLOADS ====================
  const groomNickEl = document.getElementById('groomNick');
  const brideNickEl = document.getElementById('brideNick');
  const slugEl = document.getElementById('urlSlug');
  const ghOwnerEl = document.getElementById('ghOwner');
  const ghRepoEl = document.getElementById('ghRepo');
  const fullUrlPreviewEl = document.getElementById('fullUrlPreview');
  const weddingDateEl = document.getElementById('weddingDate');
  const countdownTargetLabel = document.getElementById('countdownTargetLabel');

  function updateUrlPreview() {
    if (!state.slugTouched && groomNickEl && brideNickEl && slugEl) {
      const autoSlug = slugify(`${groomNickEl.value}-dan-${brideNickEl.value}`) || 'pengantin';
      slugEl.value = autoSlug;
    }
    const owner = (ghOwnerEl?.value || 'IRS-dev').trim().toLowerCase();
    const repo = (ghRepoEl?.value || 'undangan-nikah').trim();
    const slug = slugify(slugEl?.value || 'budi-dan-ani') || 'undangan';
    if (fullUrlPreviewEl) {
      fullUrlPreviewEl.textContent = `https://${owner}.github.io/${repo}/${slug}/`;
    }
  }

  function updateCountdownLabel() {
    if (!weddingDateEl || !countdownTargetLabel) return;
    const d = new Date(weddingDateEl.value);
    if (!isNaN(d.getTime())) {
      const dateStr = window.WeddingGenerator.formatIndonesianDate(weddingDateEl.value);
      const hh = String(d.getHours()).padStart(2, '0');
      const mm = String(d.getMinutes()).padStart(2, '0');
      countdownTargetLabel.textContent = `${dateStr} • ${hh}:${mm} WIB`;
    }
  }

  groomNickEl?.addEventListener('input', updateUrlPreview);
  brideNickEl?.addEventListener('input', updateUrlPreview);
  ghOwnerEl?.addEventListener('input', updateUrlPreview);
  ghRepoEl?.addEventListener('input', updateUrlPreview);
  slugEl?.addEventListener('input', () => {
    state.slugTouched = true;
    updateUrlPreview();
  });
  weddingDateEl?.addEventListener('input', updateCountdownLabel);

  // Verse Presets
  document.querySelectorAll('[data-verse-preset]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const preset = VERSE_PRESETS[chip.dataset.versePreset];
      if (!preset) return;
      document.getElementById('verseText').value = preset.text;
      document.getElementById('verseSource').value = preset.source;
    });
  });

  // Image Uploads (Hero, Groom, Bride)
  function bindSingleUpload(fileInputId, urlInputId, previewImgId, stateKey, maxWidth) {
    const fileInput = document.getElementById(fileInputId);
    const urlInput = document.getElementById(urlInputId);
    const previewImg = document.getElementById(previewImgId);

    fileInput?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const compressed = await compressImageFile(file, maxWidth, 0.78);
        state[stateKey] = compressed;
        if (previewImg) previewImg.src = compressed;
        if (urlInput) urlInput.value = `[Foto lokal siap upload: ${file.name}]`;
      } catch (err) {
        alert(err.message);
      }
    });

    urlInput?.addEventListener('input', () => {
      const val = urlInput.value.trim();
      if (val && !val.startsWith('[Foto lokal')) {
        state[stateKey] = null;
        if (previewImg) previewImg.src = val;
      }
    });
  }

  bindSingleUpload('heroImageInput', 'heroImageUrl', 'heroPreviewImg', 'heroImageData', 1280);
  bindSingleUpload('groomPhotoInput', 'groomPhotoUrl', 'groomPreviewImg', 'groomPhotoData', 720);
  bindSingleUpload('bridePhotoInput', 'bridePhotoUrl', 'bridePreviewImg', 'bridePhotoData', 720);

  // Gallery Uploads
  function renderGalleryGrid() {
    const grid = document.getElementById('galleryPreviewGrid');
    const countEl = document.getElementById('galleryCount');
    if (!grid) return;

    grid.innerHTML = state.gallery
      .map(
        (src, i) => `
        <div class="gallery-item-thumb">
          <img src="${src}" alt="Foto galeri ${i + 1}" />
          <button type="button" class="gallery-remove-btn" data-remove-gal="${i}" aria-label="Hapus foto">✕</button>
        </div>`
      )
      .join('');

    if (countEl) countEl.textContent = `${state.gallery.length} foto siap tampil`;

    grid.querySelectorAll('[data-remove-gal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.gallery.splice(Number(btn.dataset.removeGal), 1);
        renderGalleryGrid();
      });
    });
  }

  document.getElementById('galleryFilesInput')?.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 8);
    for (const file of files) {
      try {
        const compressed = await compressImageFile(file, 1080, 0.76);
        state.gallery.push(compressed);
      } catch (_) {}
    }
    e.target.value = '';
    renderGalleryGrid();
  });

  document.getElementById('resetGalleryBtn')?.addEventListener('click', () => {
    state.gallery = [...DEFAULT_GALLERY];
    renderGalleryGrid();
  });

  // Publish Mode Tabs & Saved Token
  const savedToken = localStorage.getItem('sakinah_gh_token') || '';
  const ghTokenEl = document.getElementById('ghToken');
  if (ghTokenEl && savedToken) ghTokenEl.value = savedToken;

  document.querySelectorAll('[data-publish-mode]').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.publishMode = tab.dataset.publishMode;
      document.querySelectorAll('[data-publish-mode]').forEach((t) => t.classList.toggle('active', t === tab));
      document.getElementById('patModeBox').classList.toggle('hidden', state.publishMode !== 'github-pat');
      document.getElementById('ghRepoFields').classList.toggle('hidden', state.publishMode !== 'github-pat');
      document.getElementById('workerModeBox').classList.toggle('hidden', state.publishMode !== 'worker');
    });
  });

  // Collect Invitation Form Data
  function collectFormData(overrideThemeId) {
    const groomNick = document.getElementById('groomNick').value.trim() || 'Budi';
    const brideNick = document.getElementById('brideNick').value.trim() || 'Ani';
    const slug = slugify(document.getElementById('urlSlug').value.trim() || `${groomNick}-dan-${brideNick}`) || 'undangan';

    return {
      themeId: overrideThemeId || state.selectedThemeId,
      musicId: state.selectedMusicId,
      customMusicUrl: state.customMusicUrl || document.getElementById('customMusicUrl').value.trim(),
      groomNick,
      brideNick,
      slug,
      weddingDate: document.getElementById('weddingDate').value,
      heroImage: state.heroImageData || document.getElementById('heroImageUrl').value.trim(),
      verseText: document.getElementById('verseText').value.trim(),
      verseSource: document.getElementById('verseSource').value.trim(),
      groomPhoto: state.groomPhotoData || document.getElementById('groomPhotoUrl').value.trim(),
      groomFullName: document.getElementById('groomFullName').value.trim(),
      groomParents: document.getElementById('groomParents').value.trim(),
      groomIg: document.getElementById('groomIg').value.trim(),
      bridePhoto: state.bridePhotoData || document.getElementById('bridePhotoUrl').value.trim(),
      brideFullName: document.getElementById('brideFullName').value.trim(),
      brideParents: document.getElementById('brideParents').value.trim(),
      brideIg: document.getElementById('brideIg').value.trim(),
      akadTitle: document.getElementById('akadTitle').value.trim(),
      akadTime: document.getElementById('akadTime').value.trim(),
      akadVenue: document.getElementById('akadVenue').value.trim(),
      akadAddress: document.getElementById('akadAddress').value.trim(),
      akadMaps: document.getElementById('akadMaps').value.trim(),
      resepsiTitle: document.getElementById('resepsiTitle').value.trim(),
      resepsiTime: document.getElementById('resepsiTime').value.trim(),
      resepsiVenue: document.getElementById('resepsiVenue').value.trim(),
      resepsiAddress: document.getElementById('resepsiAddress').value.trim(),
      resepsiMaps: document.getElementById('resepsiMaps').value.trim(),
      gallery: [...state.gallery],
      enableRsvp: document.getElementById('enableRsvp').checked,
      rsvpEndpointUrl: document.getElementById('rsvpEndpointUrl').value.trim()
    };
  }

  // ==================== PREVIEW MODAL ====================
  const previewModal = document.getElementById('previewModal');
  const previewIframe = document.getElementById('previewIframe');
  const previewStage = document.getElementById('previewStage');
  const previewThemeLabel = document.getElementById('previewThemeLabel');

  function openPreviewModal(overrideThemeId) {
    window.WeddingMusicPlayer.stop();
    const data = collectFormData(overrideThemeId);
    const theme = window.getWeddingTheme(data.themeId);
    if (previewThemeLabel) previewThemeLabel.textContent = `${theme.name} • ${data.groomNick} & ${data.brideNick}`;
    const html = window.WeddingGenerator.generateHtml(data);
    previewIframe.srcdoc = html;
    previewModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closePreviewModal() {
    previewModal.classList.add('hidden');
    previewIframe.srcdoc = '';
    document.body.style.overflow = '';
  }

  document.getElementById('previewBtn')?.addEventListener('click', () => openPreviewModal());
  document.getElementById('livePreviewTopBtn')?.addEventListener('click', () => openPreviewModal());
  document.getElementById('closePreviewBtn')?.addEventListener('click', closePreviewModal);
  previewModal?.addEventListener('click', (e) => {
    if (e.target === previewModal) closePreviewModal();
  });

  document.querySelectorAll('[data-device]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-device]').forEach((b) => b.classList.toggle('active', b === btn));
      previewStage.classList.toggle('mobile', btn.dataset.device === 'mobile');
      previewStage.classList.toggle('desktop', btn.dataset.device === 'desktop');
    });
  });

  // ==================== DOWNLOAD HTML ====================
  document.getElementById('downloadHtmlBtn')?.addEventListener('click', () => {
    const data = collectFormData();
    const html = window.WeddingGenerator.generateHtml(data);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.slug}-index.html`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // ==================== FILL SAMPLE DATA ====================
  document.getElementById('fillSampleBtn')?.addEventListener('click', () => {
    state.slugTouched = false;
    document.getElementById('groomNick').value = 'Rama';
    document.getElementById('brideNick').value = 'Shinta';
    document.getElementById('groomFullName').value = 'Rama Pratama, S.T.';
    document.getElementById('brideFullName').value = 'Shinta Maharani, S.Psi.';
    document.getElementById('groomParents').value = 'Putra pertama Bapak Suryanto & Ibu Lestari';
    document.getElementById('brideParents').value = 'Putri bungsu Bapak Darmawan & Ibu Kartika';
    updateUrlPreview();
    updateCountdownLabel();
  });

  // ==================== SUBMIT & AUTO-PUSH TO MASTER ====================
  const form = document.getElementById('invitationForm');
  const statusBox = document.getElementById('publishStatus');
  const submitBtn = document.getElementById('submitPublishBtn');

  function showStatus(type, msg) {
    statusBox.className = `publish-status ${type}`;
    statusBox.textContent = msg;
    statusBox.classList.remove('hidden');
  }

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = collectFormData();

    if (!data.groomNick || !data.brideNick || !data.slug) {
      showStatus('error', 'Mohon lengkapi nama pengantin pria, pengantin wanita, dan slug URL.');
      return;
    }

    submitBtn.disabled = true;
    const origHtml = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span>Memproses Push ke GitHub...</span>';

    try {
      let result;
      if (state.publishMode === 'worker') {
        const endpoint = document.getElementById('workerEndpoint').value.trim();
        if (!endpoint) throw new Error('Masukkan URL Cloudflare Worker Endpoint terlebih dahulu.');
        result = await window.GitHubPublisher.publishViaWorker(endpoint, data, (msg) => showStatus('info', msg));
      } else {
        const owner = document.getElementById('ghOwner').value.trim();
        const repo = document.getElementById('ghRepo').value.trim();
        const branch = document.getElementById('ghBranch').value.trim() || 'master';
        const token = document.getElementById('ghToken').value.trim();

        if (!token) {
          throw new Error('Masukkan GitHub Fine-Grained Token terlebih dahulu (atau klik "Unduh HTML" / "Preview Undangan" untuk coba tanpa token).');
        }

        if (document.getElementById('rememberToken').checked) {
          localStorage.setItem('sakinah_gh_token', token);
        } else {
          localStorage.removeItem('sakinah_gh_token');
        }

        result = await window.GitHubPublisher.publishDirectToGitHub(
          { owner, repo, branch, token },
          data,
          (msg) => showStatus('info', msg)
        );
      }

      showStatus('success', `Berhasil push ${result.filesCount || 1} file ke branch master! Link: ${result.pagesUrl}`);
      openSuccessModal(result.pagesUrl, result.commitUrl);
    } catch (err) {
      showStatus('error', `Gagal publish: ${err.message}`);
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = origHtml;
    }
  });

  // ==================== SUCCESS MODAL & WA SHARE ====================
  const successModal = document.getElementById('successModal');
  const publishedUrlInput = document.getElementById('publishedUrlInput');
  const guestNameInput = document.getElementById('guestNameInput');
  const guestUrlPreview = document.getElementById('guestUrlPreview');

  function openSuccessModal(pagesUrl, commitUrl) {
    state.lastPublishedUrl = pagesUrl;
    publishedUrlInput.value = pagesUrl;
    document.getElementById('openPublishedLink').href = pagesUrl;
    document.getElementById('openCommitLink').href = commitUrl || '#';
    guestNameInput.value = '';
    guestUrlPreview.textContent = pagesUrl;
    successModal.classList.remove('hidden');
  }

  guestNameInput?.addEventListener('input', () => {
    const guest = guestNameInput.value.trim();
    const url = guest ? `${state.lastPublishedUrl}?to=${encodeURIComponent(guest)}` : state.lastPublishedUrl;
    guestUrlPreview.textContent = url;
  });

  document.getElementById('copyPublishedUrlBtn')?.addEventListener('click', () => {
    navigator.clipboard?.writeText(publishedUrlInput.value);
    const btn = document.getElementById('copyPublishedUrlBtn');
    btn.textContent = 'Tersalin!';
    setTimeout(() => { btn.textContent = 'Salin'; }, 1800);
  });

  document.getElementById('shareWaBtn')?.addEventListener('click', () => {
    const guest = guestNameInput.value.trim();
    const url = guest ? `${state.lastPublishedUrl}?to=${encodeURIComponent(guest)}` : state.lastPublishedUrl;
    const text = `Kepada Yth. ${guest || 'Bapak/Ibu/Saudara/i'},\n\nDengan memohon rahmat dan ridho-Nya, kami mengundang Anda untuk menghadiri pernikahan kami. Silakan buka tautan undangan digital berikut:\n${url}\n\nTerima kasih atas doa restunya.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });

  document.getElementById('closeSuccessBtn')?.addEventListener('click', () => {
    successModal.classList.add('hidden');
  });

  // ==================== INIT ====================
  renderDesignGrids();
  renderMusicList();
  renderGalleryGrid();
  updateUrlPreview();
  updateCountdownLabel();
})();
