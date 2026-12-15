window.WEDDING_MUSIC_TRACKS = [
  {
    id: 'canon-ivory',
    title: 'Canon in D — Piano & Harp Lembut',
    mood: 'Klasik Romantis • Tempo Pelan',
    bpm: 66,
    wave: 'triangle',
    notes: [
      [587.33, 293.66], [493.88, 293.66], [440.0, 220.0], [369.99, 220.0],
      [392.0, 196.0], [293.66, 196.0], [392.0, 246.94], [440.0, 220.0],
      [587.33, 293.66], [554.37, 220.0], [493.88, 246.94], [440.0, 185.0],
      [392.0, 196.0], [369.99, 146.83], [392.0, 196.0], [440.0, 220.0]
    ]
  },
  {
    id: 'serenade-senja',
    title: 'Serenade Senja — Akustik Hangat',
    mood: 'Intim & Syahdu • Nuansa Garden',
    bpm: 72,
    wave: 'sine',
    notes: [
      [523.25, 261.63], [659.25, 261.63], [587.33, 220.0], [493.88, 220.0],
      [440.0, 174.61], [523.25, 174.61], [493.88, 196.0], [392.0, 196.0],
      [523.25, 261.63], [783.99, 261.63], [659.25, 220.0], [587.33, 220.0],
      [523.25, 174.61], [440.0, 174.61], [392.0, 196.0], [523.25, 261.63]
    ]
  },
  {
    id: 'pelog-asmara',
    title: 'Pelog Asmara — Harmoni Nusantara',
    mood: 'Sakral & Tradisional Modern',
    bpm: 60,
    wave: 'sine',
    notes: [
      [523.25, 261.63], [554.37, 261.63], [659.25, 196.0], [783.99, 196.0],
      [830.61, 261.63], [783.99, 261.63], [659.25, 196.0], [554.37, 196.0],
      [523.25, 261.63], [659.25, 261.63], [783.99, 196.0], [659.25, 196.0],
      [554.37, 261.63], [523.25, 196.0], [392.0, 196.0], [523.25, 261.63]
    ]
  },
  {
    id: 'waltz-bahagia',
    title: 'Waltz Kebahagiaan — Music Box',
    mood: 'Manis & Puitis • Tempo 3/4',
    bpm: 78,
    wave: 'triangle',
    notes: [
      [659.25, 261.63], [523.25, 329.63], [587.33, 392.0],
      [659.25, 220.0], [523.25, 261.63], [440.0, 329.63],
      [523.25, 174.61], [440.0, 220.0], [493.88, 261.63],
      [587.33, 196.0], [493.88, 246.94], [392.0, 293.66]
    ]
  },
  {
    id: 'cahaya-suci',
    title: 'Cahaya Suci — Ambient Chimes',
    mood: 'Tenang & Elegan • Resepsi Malam',
    bpm: 56,
    wave: 'sine',
    notes: [
      [440.0, 220.0], [554.37, 220.0], [659.25, 164.81], [554.37, 164.81],
      [493.88, 196.0], [587.33, 196.0], [440.0, 146.83], [554.37, 146.83],
      [659.25, 220.0], [739.99, 220.0], [659.25, 164.81], [493.88, 164.81]
    ]
  },
  {
    id: 'none',
    title: 'Tanpa Musik Latar',
    mood: 'Hening tanpa audio otomatis',
    bpm: 60,
    wave: 'sine',
    notes: []
  }
];

window.WeddingMusicPlayer = (function () {
  let ctx = null;
  let timer = null;
  let audioEl = null;
  let currentId = null;
  let step = 0;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  function playNote(freq, duration, gainPeak, waveType) {
    const ac = ensureContext();
    if (!ac || !freq) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const filter = ac.createBiquadFilter();
    const gain = ac.createGain();

    osc.type = waveType || 'sine';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    if (audioEl) {
      audioEl.pause();
      audioEl = null;
    }
    currentId = null;
  }

  function playTrack(trackId, customUrl) {
    stop();
    if (trackId === 'none') return;

    if (trackId === 'custom' && customUrl) {
      audioEl = new Audio(customUrl);
      audioEl.loop = true;
      audioEl.volume = 0.65;
      audioEl.play().catch(() => {});
      currentId = 'custom';
      return;
    }

    const track = window.WEDDING_MUSIC_TRACKS.find((t) => t.id === trackId);
    if (!track || !track.notes.length) return;

    ensureContext();
    currentId = track.id;
    step = 0;
    const intervalMs = Math.round((60 / track.bpm) * 1000);

    const tick = () => {
      const pair = track.notes[step % track.notes.length];
      playNote(pair[0], (intervalMs / 1000) * 1.45, 0.09, track.wave);
      if (pair[1]) {
        playNote(pair[1], (intervalMs / 1000) * 1.9, 0.055, 'sine');
      }
      step++;
    };

    tick();
    timer = setInterval(tick, intervalMs);
  }

  return {
    play: playTrack,
    stop,
    getCurrentId: () => currentId
  };
})();
