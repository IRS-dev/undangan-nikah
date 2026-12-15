export const WEDDING_THEMES = [
  {
    id: 'ivory-gold',
    name: 'Ivory Royal Gold',
    tag: 'Klasik & Mewah',
    description:
      'Nuansa gading hangat dengan aksen emas champagne dan tipografi serif klasik yang tak lekang waktu.',
    previewImage:
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80',
    swatches: ['#FAF6EE', '#C49A45', '#2B221D'],
    palette: {
      bg: '#FAF6EE',
      surface: '#FFFFFF',
      surfaceAlt: '#F3EBDC',
      text: '#2B221D',
      muted: '#6D5E53',
      accent: '#B98E3A',
      accentDark: '#8F6A23',
      accentText: '#FFFFFF',
      border: 'rgba(185, 142, 58, 0.28)',
      heroOverlay: 'linear-gradient(180deg, rgba(28,21,15,0.34) 0%, rgba(28,21,15,0.78) 100%)',
      isDark: false
    }
  },
  {
    id: 'botanical-sage',
    name: 'Botanical Sage',
    tag: 'Natural & Minimalis',
    description:
      'Perpaduan hijau sage lembut dan krem organik untuk suasana garden wedding yang sejuk dan syahdu.',
    previewImage:
      'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1000&q=80',
    swatches: ['#F4F7F3', '#567562', '#203128'],
    palette: {
      bg: '#F4F7F3',
      surface: '#FFFFFF',
      surfaceAlt: '#E7EFE8',
      text: '#203128',
      muted: '#536A5D',
      accent: '#567562',
      accentDark: '#3D5647',
      accentText: '#FFFFFF',
      border: 'rgba(86, 117, 98, 0.25)',
      heroOverlay: 'linear-gradient(180deg, rgba(20,34,26,0.32) 0%, rgba(20,34,26,0.78) 100%)',
      isDark: false
    }
  },
  {
    id: 'midnight-emerald',
    name: 'Midnight Emerald',
    tag: 'Elegan Gelap',
    description:
      'Kemewahan hijau zamrud gelap berpadu sentuhan emas lembut untuk kesan resepsi malam yang eksklusif.',
    previewImage:
      'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1000&q=80',
    swatches: ['#10211B', '#D4AF63', '#F5EFE4'],
    palette: {
      bg: '#10211B',
      surface: '#172E26',
      surfaceAlt: '#1E3A30',
      text: '#F5EFE4',
      muted: '#B8C4BC',
      accent: '#D4AF63',
      accentDark: '#B89142',
      accentText: '#14201B',
      border: 'rgba(212, 175, 99, 0.3)',
      heroOverlay: 'linear-gradient(180deg, rgba(8,18,14,0.38) 0%, rgba(8,18,14,0.88) 100%)',
      isDark: true
    }
  },
  {
    id: 'dusty-rose',
    name: 'Dusty Rose Romance',
    tag: 'Romantis & Puitis',
    description:
      'Sentuhan merah muda lembut dan mutiara hangat yang memancarkan keanggunan feminin dan penuh kasih.',
    previewImage:
      'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1000&q=80',
    swatches: ['#FDF7F8', '#B86B77', '#352226'],
    palette: {
      bg: '#FDF7F8',
      surface: '#FFFFFF',
      surfaceAlt: '#F8EAED',
      text: '#352226',
      muted: '#7B5C62',
      accent: '#B86B77',
      accentDark: '#924D58',
      accentText: '#FFFFFF',
      border: 'rgba(184, 107, 119, 0.26)',
      heroOverlay: 'linear-gradient(180deg, rgba(42,20,26,0.3) 0%, rgba(42,20,26,0.78) 100%)',
      isDark: false
    }
  }
];

export function getWeddingTheme(id) {
  return WEDDING_THEMES.find((t) => t.id === id) || WEDDING_THEMES[0];
}
