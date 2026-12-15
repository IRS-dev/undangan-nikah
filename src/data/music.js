export const WEDDING_MUSIC_TRACKS = [
  {
    id: 'married-life',
    title: 'Married Life',
    artist: "Michael Giacchino — Disney Pixar's UP",
    mood: 'Hangat & Nostalgia • Instrumental Waltz',
    youtubeId: '2rn-vMbFglI'
  },
  {
    id: 'all-you-need-is-love',
    title: 'All You Need Is Love',
    artist: 'The Beatles',
    mood: 'Klasik Ceria & Ikonik • Remastered',
    youtubeId: 'nQ_9MtBzkLw'
  },
  {
    id: 'from-this-moment-on',
    title: 'From This Moment On',
    artist: 'Shania Twain',
    mood: 'Romantis & Sakral • Wedding Ballad',
    youtubeId: '-lxcJbHi1lY'
  },
  {
    id: 'all-of-me',
    title: 'All of Me',
    artist: 'John Legend',
    mood: 'Piano Ballad Penuh Makna • Pop Romantis',
    youtubeId: '450p7goxZqg'
  },
  {
    id: 'come-away-with-me',
    title: 'Come Away With Me',
    artist: 'Norah Jones',
    mood: 'Jazz Akustik Lembut • Intim & Syahdu',
    youtubeId: 'mvLDrx3YQ4Q'
  },
  {
    id: 'none',
    title: 'Tanpa Musik Latar',
    artist: 'Hening',
    mood: 'Tanpa audio otomatis saat undangan dibuka',
    youtubeId: ''
  }
];

export function extractYoutubeId(input) {
  if (!input) return '';
  const str = String(input).trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(str)) return str;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /[?&]v=([A-Za-z0-9_-]{11})/
  ];
  for (const re of patterns) {
    const m = str.match(re);
    if (m && m[1]) return m[1];
  }
  return '';
}

export function getMusicTrack(id) {
  return WEDDING_MUSIC_TRACKS.find((t) => t.id === id) || WEDDING_MUSIC_TRACKS[0];
}

let audioEl = null;

export const WeddingMusicPlayer = {
  stop() {
    if (audioEl) {
      audioEl.pause();
      audioEl = null;
    }
  },
  playMp3(url) {
    this.stop();
    if (!url) return;
    audioEl = new Audio(url);
    audioEl.loop = true;
    audioEl.volume = 0.65;
    audioEl.play().catch(() => {});
  }
};
