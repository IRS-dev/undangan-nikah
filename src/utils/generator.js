import { getWeddingTheme } from '../data/themes.js';
import { WEDDING_MUSIC_TRACKS, extractYoutubeId } from '../data/music.js';

function escHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatIndonesianDate(isoString) {
  if (!isoString) return 'Sabtu, 26 Desember 2026';
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return isoString;
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(d);
}

export function generateInvitationHtml(data, options = {}) {
  const theme = getWeddingTheme(data.themeId);
  const p = theme.palette;
  const track = WEDDING_MUSIC_TRACKS.find((t) => t.id === data.musicId) || WEDDING_MUSIC_TRACKS[0];
  const formattedDate = formatIndonesianDate(data.weddingDate);
  const coupleTitle = `${data.groomNick} & ${data.brideNick}`;
  const targetIso = data.weddingDate
    ? new Date(data.weddingDate).toISOString()
    : new Date(Date.now() + 86400000 * 30).toISOString();

  const heroImg = options.heroPath || data.heroImage;
  const groomImg = options.groomPath || data.groomPhoto;
  const brideImg = options.bridePath || data.bridePhoto;
  const galleryList = (options.galleryPaths || data.gallery || []).filter(Boolean);

  const customYtId = data.musicId === 'custom' ? extractYoutubeId(data.customMusicUrl) : '';
  const resolvedYoutubeId =
    data.musicId === 'none'
      ? ''
      : data.musicId === 'custom'
        ? customYtId
        : track
          ? track.youtubeId
          : '2rn-vMbFglI';
  const resolvedTitle =
    data.musicId === 'custom'
      ? 'Musik Pilihan Pengantin'
      : track
        ? `${track.title} — ${track.artist}`
        : "Married Life — Michael Giacchino (Disney Pixar's UP)";

  const musicConfigJson = JSON.stringify({
    id: data.musicId || 'married-life',
    youtubeId: resolvedYoutubeId,
    customMp3Url: data.musicId === 'custom' && !customYtId ? data.customMusicUrl || '' : '',
    title: resolvedTitle
  }).replace(/<\/script>/gi, '<\\/script>');

  const rsvpConfigJson = JSON.stringify({
    enabled: data.enableRsvp !== false,
    endpoint: data.rsvpEndpointUrl || '',
    slug: data.slug || 'undangan',
    couple: coupleTitle
  }).replace(/<\/script>/gi, '<\\/script>');

  const galleryHtml = galleryList
    .map(
      (src, idx) => `
      <button type="button" class="gal-item" data-lightbox="${escHtml(src)}" aria-label="Lihat foto galeri ${idx + 1}">
        <img src="${escHtml(src)}" alt="Galeri ${escHtml(coupleTitle)} ${idx + 1}" loading="lazy" />
      </button>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Undangan Pernikahan ${escHtml(coupleTitle)}</title>
  <meta name="description" content="Undangan Pernikahan ${escHtml(data.groomFullName)} & ${escHtml(data.brideFullName)} — ${escHtml(formattedDate)}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: ${p.bg}; --surface: ${p.surface}; --surface-alt: ${p.surfaceAlt};
      --text: ${p.text}; --muted: ${p.muted}; --accent: ${p.accent};
      --accent-dark: ${p.accentDark}; --accent-text: ${p.accentText};
      --border: ${p.border}; --hero-overlay: ${p.heroOverlay};
      --font-display: 'Cormorant Garamond', Georgia, serif;
      --font-body: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body { margin: 0; font-family: var(--font-body); background: var(--bg); color: var(--text); line-height: 1.65; overflow-x: hidden; }
    body.locked { overflow: hidden; }
    img { max-width: 100%; display: block; }
    a { color: inherit; text-decoration: none; }
    .cover-gate { position: fixed; inset: 0; z-index: 100; display: flex; align-items: center; justify-content: center; text-align: center; color: #fff; background: #14110f; transition: opacity 0.8s ease, transform 0.8s ease; }
    .cover-gate.opened { opacity: 0; transform: translateY(-28px); pointer-events: none; }
    .cover-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .cover-shade { position: absolute; inset: 0; background: var(--hero-overlay); }
    .cover-inner { position: relative; z-index: 2; padding: 2rem 1.5rem; max-width: 540px; }
    .kicker { display: inline-block; font-size: 0.78rem; letter-spacing: 0.28em; text-transform: uppercase; color: #f0d7a0; margin-bottom: 0.75rem; }
    .cover-names { font-family: var(--font-display); font-size: clamp(3rem, 9vw, 4.8rem); font-weight: 600; line-height: 1.04; margin: 0 0 0.65rem; }
    .cover-date { font-size: 1rem; opacity: 0.92; margin: 0 0 1.8rem; }
    .guest-card { background: rgba(255,255,255,0.14); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.25); border-radius: 18px; padding: 1rem 1.4rem; margin-bottom: 1.6rem; }
    .guest-card small { display: block; font-size: 0.78rem; opacity: 0.85; margin-bottom: 0.25rem; }
    .guest-card strong { font-size: 1.15rem; font-weight: 600; }
    .btn-open { display: inline-flex; align-items: center; gap: 0.55rem; padding: 0.9rem 2rem; border-radius: 999px; border: none; background: linear-gradient(135deg, var(--accent), var(--accent-dark)); color: var(--accent-text); font-family: var(--font-body); font-weight: 700; font-size: 0.96rem; cursor: pointer; box-shadow: 0 14px 32px rgba(0,0,0,0.35); }
    .inv-hero { position: relative; min-height: 92vh; display: flex; align-items: flex-end; justify-content: center; text-align: center; color: #fff; padding: 4rem 1.5rem 4.5rem; overflow: hidden; }
    .inv-hero-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .inv-hero-overlay { position: absolute; inset: 0; background: var(--hero-overlay); }
    .inv-hero-content { position: relative; z-index: 2; max-width: 680px; }
    .inv-hero-content h1 { font-family: var(--font-display); font-size: clamp(3.1rem, 8vw, 5.2rem); font-weight: 600; line-height: 1.04; margin: 0 0 0.75rem; }
    .inv-hero-date { display: inline-block; padding: 0.48rem 1.25rem; border-radius: 999px; background: rgba(255,255,255,0.16); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,0.28); font-size: 0.95rem; margin-bottom: 1.5rem; }
    .wrap { width: min(920px, calc(100% - 2.2rem)); margin-inline: auto; }
    .sec { padding: 4.5rem 0; text-align: center; }
    .sec.alt { background: var(--surface-alt); }
    .sec-tag { display: inline-block; font-size: 0.75rem; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; color: var(--accent); margin-bottom: 0.5rem; }
    .sec-title { font-family: var(--font-display); font-size: clamp(2.1rem, 4.5vw, 3.1rem); font-weight: 600; margin: 0 0 1rem; line-height: 1.15; }
    .ornament { width: 64px; height: 2px; background: var(--accent); margin: 0 auto 2rem; opacity: 0.8; }
    .verse-card { background: var(--surface); border: 1px solid var(--border); border-radius: 26px; padding: 2.6rem 2rem; box-shadow: 0 18px 40px rgba(0,0,0,0.05); }
    .verse-quote { font-family: var(--font-display); font-style: italic; font-size: clamp(1.35rem, 2.8vw, 1.85rem); line-height: 1.55; margin: 0 0 1.1rem; }
    .verse-source { font-size: 0.9rem; font-weight: 700; letter-spacing: 0.08em; color: var(--accent); }
    .couple-grid { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 2rem; margin-top: 2rem; }
    .couple-card { background: var(--surface); border: 1px solid var(--border); border-radius: 26px; padding: 2rem 1.5rem; box-shadow: 0 14px 36px rgba(0,0,0,0.05); }
    .couple-photo { width: 180px; height: 220px; margin: 0 auto 1.35rem; border-radius: 999px 999px 24px 24px; overflow: hidden; border: 4px solid var(--border); }
    .couple-photo img { width: 100%; height: 100%; object-fit: cover; }
    .couple-role { font-size: 0.76rem; text-transform: uppercase; letter-spacing: 0.18em; color: var(--accent); font-weight: 700; }
    .couple-card h3 { font-family: var(--font-display); font-size: 2rem; margin: 0.3rem 0 0.5rem; line-height: 1.15; }
    .couple-parents { font-size: 0.9rem; color: var(--muted); margin: 0 0 0.8rem; }
    .couple-ig { display: inline-block; font-size: 0.82rem; font-weight: 600; color: var(--accent); padding: 0.32rem 0.85rem; border-radius: 999px; border: 1px solid var(--border); }
    .couple-amp { font-family: var(--font-display); font-size: 3.6rem; font-style: italic; color: var(--accent); line-height: 1; }
    .countdown-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.9rem; max-width: 560px; margin: 0 auto; }
    .cd-box { background: var(--surface); border: 1px solid var(--border); border-radius: 20px; padding: 1.35rem 0.75rem; }
    .cd-box strong { display: block; font-family: var(--font-display); font-size: 2.45rem; line-height: 1; color: var(--accent); }
    .cd-box span { font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.12em; color: var(--muted); }
    .events-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.5rem; margin-top: 2rem; }
    .event-card { background: var(--surface); border: 1px solid var(--border); border-radius: 24px; padding: 2rem 1.6rem; display: flex; flex-direction: column; align-items: center; }
    .event-card h3 { font-family: var(--font-display); font-size: 2rem; margin: 0 0 0.5rem; color: var(--accent); }
    .event-time { font-weight: 600; font-size: 0.95rem; margin: 0 0 0.7rem; }
    .event-venue { font-weight: 700; font-size: 1.05rem; margin: 0 0 0.35rem; }
    .event-addr { font-size: 0.9rem; color: var(--muted); margin: 0 0 1.35rem; flex: 1; }
    .btn-map { display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.65rem 1.3rem; border-radius: 999px; background: var(--accent); color: var(--accent-text); font-size: 0.86rem; font-weight: 600; }
    .gallery-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.9rem; margin-top: 2rem; }
    .gal-item { border: none; padding: 0; background: none; border-radius: 18px; overflow: hidden; aspect-ratio: 4 / 5; cursor: pointer; }
    .gal-item img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.45s ease; }
    .gal-item:hover img { transform: scale(1.06); }
    .rsvp-shell { max-width: 680px; margin: 0 auto; text-align: left; }
    .rsvp-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.8rem; margin-bottom: 1.5rem; text-align: center; }
    .stat-pill { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 0.9rem; }
    .stat-pill strong { display: block; font-family: var(--font-display); font-size: 1.9rem; line-height: 1; color: var(--accent); }
    .stat-pill span { font-size: 0.78rem; color: var(--muted); }
    .rsvp-form { background: var(--surface); border: 1px solid var(--border); border-radius: 24px; padding: 1.75rem; margin-bottom: 1.75rem; }
    .rsvp-field { margin-bottom: 1rem; }
    .rsvp-field label { display: block; font-size: 0.84rem; font-weight: 600; margin-bottom: 0.35rem; }
    .rsvp-input { width: 100%; font-family: var(--font-body); font-size: 0.93rem; padding: 0.75rem 0.95rem; border-radius: 12px; border: 1.5px solid var(--border); background: var(--bg); color: var(--text); }
    .rsvp-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.9rem; }
    .btn-submit { width: 100%; padding: 0.88rem; border-radius: 999px; border: none; background: linear-gradient(135deg, var(--accent), var(--accent-dark)); color: var(--accent-text); font-family: var(--font-body); font-weight: 700; font-size: 0.95rem; cursor: pointer; }
    .rsvp-notice { margin-top: 0.75rem; font-size: 0.84rem; color: var(--accent); text-align: center; min-height: 1.2em; }
    .wishes-list { display: grid; gap: 0.85rem; max-height: 440px; overflow-y: auto; padding-right: 4px; }
    .wish-item { background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 1.1rem 1.25rem; }
    .wish-top { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 0.4rem; }
    .wish-badge { font-size: 0.72rem; font-weight: 700; padding: 0.2rem 0.65rem; border-radius: 999px; background: var(--surface-alt); color: var(--accent); }
    .wish-item p { margin: 0 0 0.4rem; font-size: 0.92rem; }
    .wish-item small { font-size: 0.76rem; color: var(--muted); }
    .inv-footer { padding: 3.5rem 1.5rem 5rem; text-align: center; border-top: 1px solid var(--border); }
    .inv-footer h2 { font-family: var(--font-display); font-size: 2.5rem; margin: 0.5rem 0; }
    .inv-footer p { color: var(--muted); font-size: 0.9rem; margin: 0; }
    .music-dock { position: fixed; right: 18px; bottom: 18px; z-index: 80; display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
    .yt-mini-panel { width: 280px; background: var(--surface); border: 1px solid var(--border); border-radius: 16px; overflow: hidden; box-shadow: 0 18px 42px rgba(0,0,0,0.28); transition: opacity 0.25s ease, transform 0.25s ease; }
    .yt-mini-panel.compact { width: 1px; height: 1px; opacity: 0.01; pointer-events: none; position: absolute; right: 0; bottom: 0; }
    .yt-mini-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 12px; font-size: 0.76rem; font-weight: 600; border-bottom: 1px solid var(--border); }
    .yt-mini-head button { border: none; background: none; color: var(--muted); cursor: pointer; font-size: 0.85rem; }
    .yt-player-box { width: 280px; height: 158px; background: #000; }
    .music-bar-row { display: flex; align-items: center; gap: 8px; }
    .music-pill { display: inline-flex; align-items: center; gap: 8px; max-width: 220px; padding: 8px 13px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface); color: var(--text); font-size: 0.76rem; font-weight: 600; box-shadow: 0 10px 26px rgba(0,0,0,0.16); cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .music-fab { width: 52px; height: 52px; border-radius: 50%; border: 2px solid var(--border); background: var(--surface); color: var(--accent); font-size: 1.2rem; box-shadow: 0 12px 28px rgba(0,0,0,0.2); cursor: pointer; display: grid; place-items: center; flex: none; }
    .music-fab.spinning { animation: spin 6s linear infinite; }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    .lightbox { position: fixed; inset: 0; z-index: 150; background: rgba(0,0,0,0.88); display: none; place-items: center; padding: 1.5rem; }
    .lightbox.open { display: grid; }
    .lightbox img { max-height: 86vh; max-width: 92vw; border-radius: 14px; }
    @media (max-width: 720px) {
      .couple-grid, .events-grid, .rsvp-row-2 { grid-template-columns: 1fr; }
      .couple-amp { font-size: 2.4rem; }
      .gallery-grid { grid-template-columns: repeat(2, 1fr); }
      .countdown-grid { grid-template-columns: repeat(2, 1fr); }
    }
  </style>
</head>
<body class="locked">
  <div class="cover-gate" id="coverGate">
    <img src="${escHtml(heroImg)}" alt="Sampul ${escHtml(coupleTitle)}" class="cover-bg" />
    <div class="cover-shade"></div>
    <div class="cover-inner">
      <span class="kicker">The Wedding Of</span>
      <h1 class="cover-names">${escHtml(coupleTitle)}</h1>
      <p class="cover-date">${escHtml(formattedDate)}</p>
      <div class="guest-card">
        <small>Kepada Yth. Bapak/Ibu/Saudara/i</small>
        <strong id="guestNameLabel">Tamu Undangan</strong>
      </div>
      <button type="button" class="btn-open" id="openInviteBtn"><span>Buka Undangan</span></button>
    </div>
  </div>
  <header class="inv-hero">
    <img src="${escHtml(heroImg)}" alt="Foto Pernikahan ${escHtml(coupleTitle)}" class="inv-hero-img" />
    <div class="inv-hero-overlay"></div>
    <div class="inv-hero-content">
      <span class="kicker">Undangan Pernikahan</span>
      <h1>${escHtml(coupleTitle)}</h1>
      <div class="inv-hero-date">${escHtml(formattedDate)}</div>
    </div>
  </header>
  <section class="sec">
    <div class="wrap">
      <div class="verse-card">
        <span class="sec-tag">Doa &amp; Ayat Suci</span>
        <p class="verse-quote">“${escHtml(data.verseText)}”</p>
        <div class="verse-source">— ${escHtml(data.verseSource)} —</div>
      </div>
    </div>
  </section>
  <section class="sec alt">
    <div class="wrap">
      <span class="sec-tag">Mempelai</span>
      <h2 class="sec-title">Assalamu’alaikum &amp; Salam Bahagia</h2>
      <div class="ornament"></div>
      <div class="couple-grid">
        <article class="couple-card">
          <div class="couple-photo"><img src="${escHtml(groomImg)}" alt="${escHtml(data.groomFullName)}" /></div>
          <span class="couple-role">Mempelai Laki-laki</span>
          <h3>${escHtml(data.groomFullName)}</h3>
          <p class="couple-parents">${escHtml(data.groomParents)}</p>
          ${data.groomIg ? `<span class="couple-ig">${escHtml(data.groomIg)}</span>` : ''}
        </article>
        <div class="couple-amp">&amp;</div>
        <article class="couple-card">
          <div class="couple-photo"><img src="${escHtml(brideImg)}" alt="${escHtml(data.brideFullName)}" /></div>
          <span class="couple-role">Mempelai Perempuan</span>
          <h3>${escHtml(data.brideFullName)}</h3>
          <p class="couple-parents">${escHtml(data.brideParents)}</p>
          ${data.brideIg ? `<span class="couple-ig">${escHtml(data.brideIg)}</span>` : ''}
        </article>
      </div>
    </div>
  </section>
  <section class="sec">
    <div class="wrap">
      <span class="sec-tag">Menuju Hari Bahagia</span>
      <h2 class="sec-title">Hitung Mundur Acara</h2>
      <div class="ornament"></div>
      <div class="countdown-grid" id="countdownGrid" data-target="${escHtml(targetIso)}">
        <div class="cd-box"><strong id="cdDays">00</strong><span>Hari</span></div>
        <div class="cd-box"><strong id="cdHours">00</strong><span>Jam</span></div>
        <div class="cd-box"><strong id="cdMins">00</strong><span>Menit</span></div>
        <div class="cd-box"><strong id="cdSecs">00</strong><span>Detik</span></div>
      </div>
    </div>
  </section>
  <section class="sec alt">
    <div class="wrap">
      <span class="sec-tag">Waktu &amp; Lokasi</span>
      <h2 class="sec-title">Tempat Pelaksanaan</h2>
      <div class="ornament"></div>
      <div class="events-grid">
        <article class="event-card">
          <h3>${escHtml(data.akadTitle || 'Akad Nikah')}</h3>
          <p class="event-time">${escHtml(data.akadTime)}</p>
          <p class="event-venue">${escHtml(data.akadVenue)}</p>
          <p class="event-addr">${escHtml(data.akadAddress)}</p>
          ${data.akadMaps ? `<a class="btn-map" href="${escHtml(data.akadMaps)}" target="_blank" rel="noopener">Buka Google Maps ↗</a>` : ''}
        </article>
        <article class="event-card">
          <h3>${escHtml(data.resepsiTitle || 'Resepsi Pernikahan')}</h3>
          <p class="event-time">${escHtml(data.resepsiTime)}</p>
          <p class="event-venue">${escHtml(data.resepsiVenue)}</p>
          <p class="event-addr">${escHtml(data.resepsiAddress)}</p>
          ${data.resepsiMaps ? `<a class="btn-map" href="${escHtml(data.resepsiMaps)}" target="_blank" rel="noopener">Buka Google Maps ↗</a>` : ''}
        </article>
      </div>
    </div>
  </section>
  ${
    galleryList.length
      ? `<section class="sec"><div class="wrap"><span class="sec-tag">Momen Kebersamaan</span><h2 class="sec-title">Galeri Foto</h2><div class="ornament"></div><div class="gallery-grid">${galleryHtml}</div></div></section>`
      : ''
  }
  ${
    data.enableRsvp !== false
      ? `<section class="sec alt" id="ucapan"><div class="wrap"><span class="sec-tag">Buku Tamu Digital</span><h2 class="sec-title">Ucapan &amp; Konfirmasi Kehadiran</h2><div class="ornament"></div><div class="rsvp-shell"><div class="rsvp-stats"><div class="stat-pill"><strong id="statHadir">0</strong><span>Hadir</span></div><div class="stat-pill"><strong id="statRagu">0</strong><span>Masih Ragu</span></div><div class="stat-pill"><strong id="statTotal">0</strong><span>Total Ucapan</span></div></div><form class="rsvp-form" id="rsvpForm"><div class="rsvp-field"><label for="rsvpName">Nama Lengkap *</label><input id="rsvpName" class="rsvp-input" type="text" required placeholder="Masukkan nama Anda" /></div><div class="rsvp-row-2"><div class="rsvp-field"><label for="rsvpStatus">Konfirmasi Kehadiran *</label><select id="rsvpStatus" class="rsvp-input" required><option value="Hadir">InsyaAllah Hadir</option><option value="Masih Ragu">Masih Ragu</option><option value="Tidak Hadir">Berhalangan Hadir</option></select></div><div class="rsvp-field"><label for="rsvpGuests">Jumlah Tamu</label><select id="rsvpGuests" class="rsvp-input"><option value="1">1 Orang</option><option value="2" selected>2 Orang</option><option value="3">3 Orang</option><option value="4">4+ Orang</option></select></div></div><div class="rsvp-field"><label for="rsvpMessage">Ucapan &amp; Doa Restu *</label><textarea id="rsvpMessage" class="rsvp-input" rows="3" required placeholder="Tulis doa dan ucapan terbaik untuk kedua mempelai..."></textarea></div><button type="submit" class="btn-submit">Kirim Ucapan &amp; Konfirmasi</button><div class="rsvp-notice" id="rsvpNotice"></div></form><div class="wishes-list" id="wishesList"></div></div></div></section>`
      : ''
  }
  <footer class="inv-footer">
    <p>Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.</p>
    <h2>${escHtml(coupleTitle)}</h2>
    <p>Dibuat dengan Sakinah Digital (Vue 3) • GitHub Pages</p>
  </footer>
  <div class="music-dock" id="musicDock">
    <div class="yt-mini-panel compact" id="ytMiniPanel">
      <div class="yt-mini-head">
        <span id="ytTrackTitle">${escHtml(resolvedTitle)}</span>
        <button type="button" id="ytHideBtn" aria-label="Sembunyikan player">✕</button>
      </div>
      <div class="yt-player-box"><div id="ytPlayerMount"></div></div>
    </div>
    <div class="music-bar-row">
      <button type="button" class="music-pill" id="musicPill" title="Tampilkan / sembunyikan YouTube player">♪ ${escHtml(resolvedTitle)}</button>
      <button type="button" class="music-fab" id="musicFab" aria-label="Putar atau jeda musik">♪</button>
    </div>
  </div>
  <div class="lightbox" id="lightbox"><img id="lightboxImg" src="" alt="Preview Foto" /></div>
  <script>
    (function () {
      const MUSIC_CFG = ${musicConfigJson};
      const RSVP_CFG = ${rsvpConfigJson};
      const params = new URLSearchParams(window.location.search);
      const guest = params.get('to');
      if (guest) {
        const gEl = document.getElementById('guestNameLabel');
        if (gEl) gEl.textContent = guest;
        const nInput = document.getElementById('rsvpName');
        if (nInput) nInput.value = guest;
      }

      // Official YouTube IFrame Player API + MP3 fallback
      const musicDock = document.getElementById('musicDock');
      const musicFab = document.getElementById('musicFab');
      const musicPill = document.getElementById('musicPill');
      const ytMiniPanel = document.getElementById('ytMiniPanel');
      const ytHideBtn = document.getElementById('ytHideBtn');
      let ytPlayer = null, ytReady = false, wantAutoPlay = false, audioEl = null, playing = false;

      function setPlayingUi(isOn) {
        playing = isOn;
        if (musicFab) {
          musicFab.classList.toggle('spinning', isOn);
          musicFab.textContent = isOn ? '♫' : '♪';
        }
      }

      if (MUSIC_CFG.id === 'none' || (!MUSIC_CFG.youtubeId && !MUSIC_CFG.customMp3Url)) {
        if (musicDock) musicDock.style.display = 'none';
      } else if (MUSIC_CFG.youtubeId) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);

        window.onYouTubeIframeAPIReady = function () {
          ytPlayer = new window.YT.Player('ytPlayerMount', {
            width: '280',
            height: '158',
            videoId: MUSIC_CFG.youtubeId,
            playerVars: {
              autoplay: 0,
              loop: 1,
              playlist: MUSIC_CFG.youtubeId,
              playsinline: 1,
              rel: 0,
              modestbranding: 1
            },
            events: {
              onReady: function () {
                ytReady = true;
                if (wantAutoPlay) {
                  try { ytPlayer.setVolume(75); ytPlayer.playVideo(); } catch (e) {}
                }
              },
              onStateChange: function (ev) {
                if (ev.data === 1) setPlayingUi(true);
                else if (ev.data === 2 || ev.data === 0) setPlayingUi(false);
              }
            }
          });
        };
      }

      function startMusic() {
        if (MUSIC_CFG.id === 'none') return;
        if (MUSIC_CFG.youtubeId) {
          wantAutoPlay = true;
          if (ytReady && ytPlayer) {
            try { ytPlayer.setVolume(75); ytPlayer.playVideo(); setPlayingUi(true); } catch (e) {}
          }
          return;
        }
        if (MUSIC_CFG.customMp3Url) {
          if (!audioEl) {
            audioEl = new Audio(MUSIC_CFG.customMp3Url);
            audioEl.loop = true;
            audioEl.volume = 0.65;
          }
          audioEl.play().then(function () { setPlayingUi(true); }).catch(function () {});
        }
      }

      function stopMusic() {
        wantAutoPlay = false;
        if (MUSIC_CFG.youtubeId && ytReady && ytPlayer) {
          try { ytPlayer.pauseVideo(); } catch (e) {}
        }
        if (audioEl) audioEl.pause();
        setPlayingUi(false);
      }

      if (musicFab) {
        musicFab.addEventListener('click', function () {
          if (playing) stopMusic(); else startMusic();
        });
      }
      if (musicPill && ytMiniPanel) {
        musicPill.addEventListener('click', function () {
          if (MUSIC_CFG.youtubeId) ytMiniPanel.classList.toggle('compact');
          else if (playing) stopMusic(); else startMusic();
        });
      }
      if (ytHideBtn && ytMiniPanel) {
        ytHideBtn.addEventListener('click', function () {
          ytMiniPanel.classList.add('compact');
        });
      }
      const openBtn = document.getElementById('openInviteBtn'), gate = document.getElementById('coverGate');
      if (openBtn && gate) openBtn.addEventListener('click', function () { gate.classList.add('opened'); document.body.classList.remove('locked'); startMusic(); });
      const cdGrid = document.getElementById('countdownGrid');
      if (cdGrid) {
        const target = new Date(cdGrid.dataset.target).getTime();
        function updateCd() {
          const diff = Math.max(0, target - Date.now());
          document.getElementById('cdDays').textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
          document.getElementById('cdHours').textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2, '0');
          document.getElementById('cdMins').textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
          document.getElementById('cdSecs').textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
        }
        updateCd(); setInterval(updateCd, 1000);
      }
      const lb = document.getElementById('lightbox'), lbImg = document.getElementById('lightboxImg');
      document.querySelectorAll('[data-lightbox]').forEach(function (btn) {
        btn.addEventListener('click', function () { lbImg.src = btn.getAttribute('data-lightbox'); lb.classList.add('open'); });
      });
      if (lb) lb.addEventListener('click', function () { lb.classList.remove('open'); });
      if (RSVP_CFG.enabled) {
        const storageKey = 'rsvp_wishes_' + RSVP_CFG.slug;
        const defaultWishes = [
          { name: 'Keluarga Besar Hendra', status: 'Hadir', guests: '4', message: 'Selamat menempuh hidup baru! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.', time: 'Baru saja' },
          { name: 'Raka & Dinda', status: 'Hadir', guests: '2', message: 'Turut berbahagia untuk kalian berdua. InsyaAllah kami hadir tepat waktu!', time: '1 jam lalu' }
        ];
        function loadLocal() { try { const raw = localStorage.getItem(storageKey); return raw ? JSON.parse(raw) : defaultWishes; } catch (e) { return defaultWishes; } }
        function saveLocal(list) { try { localStorage.setItem(storageKey, JSON.stringify(list)); } catch (e) {} }
        function renderWishes(list) {
          const container = document.getElementById('wishesList'); if (!container) return;
          document.getElementById('statHadir').textContent = list.filter(function (w) { return w.status === 'Hadir'; }).length;
          document.getElementById('statRagu').textContent = list.filter(function (w) { return w.status === 'Masih Ragu'; }).length;
          document.getElementById('statTotal').textContent = list.length;
          container.innerHTML = list.map(function (w) {
            const safe = function (s) { return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); };
            return '<article class="wish-item"><div class="wish-top"><strong>' + safe(w.name) + '</strong><span class="wish-badge">' + safe(w.status) + ' • ' + safe(w.guests || 1) + ' org</span></div><p>' + safe(w.message) + '</p><small>' + safe(w.time || '') + '</small></article>';
          }).join('');
        }
        let wishes = loadLocal(); renderWishes(wishes);
        if (RSVP_CFG.endpoint) {
          fetch(RSVP_CFG.endpoint + '?slug=' + encodeURIComponent(RSVP_CFG.slug)).then(function (r) { return r.json(); }).then(function (json) {
            if (json && Array.isArray(json.wishes) && json.wishes.length) { wishes = json.wishes; saveLocal(wishes); renderWishes(wishes); }
          }).catch(function () {});
        }
        const form = document.getElementById('rsvpForm'), notice = document.getElementById('rsvpNotice');
        if (form) form.addEventListener('submit', function (e) {
          e.preventDefault();
          const entry = {
            slug: RSVP_CFG.slug,
            name: document.getElementById('rsvpName').value.trim(),
            status: document.getElementById('rsvpStatus').value,
            guests: document.getElementById('rsvpGuests').value,
            message: document.getElementById('rsvpMessage').value.trim(),
            time: new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date())
          };
          if (!entry.name || !entry.message) return;
          wishes = [entry].concat(wishes); saveLocal(wishes); renderWishes(wishes); form.reset();
          notice.textContent = 'Terima kasih! Ucapan dan konfirmasi kehadiran Anda telah tercatat.';
          if (RSVP_CFG.endpoint) fetch(RSVP_CFG.endpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(entry) }).catch(function () {});
        });
      }
    })();
  </script>
</body>
</html>`;
}
