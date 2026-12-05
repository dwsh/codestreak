import type { Level } from './types';

/** Dunia 1: Pulau Langkah. Sequences first, then loops. */
export const LEVELS: Level[] = [
  { id: '1-1', world: 1, title: 'Langkah Pertama', goal: 'Gelindingkan Kotak ke permata, lalu ambil.', hint: 'Coba "Maju" dua kali, lalu "Ambil".',
    map: ['S.G'], startDir: 1, tray: ['move', 'collect'], par: 3 },
  { id: '1-2', world: 1, title: 'Lebih Jauh', goal: 'Permatanya sedikit lebih jauh.', hint: 'Hitung kotak di depanmu dulu.',
    map: ['S..G'], startDir: 1, tray: ['move', 'collect'], par: 4 },
  { id: '1-3', world: 1, title: 'Belokan', goal: 'Jalannya berbelok. Ikuti jalurnya!', hint: 'Belok kanan saat ujung jalan.',
    map: ['S..', '  .', '  G'], startDir: 1, tray: ['move', 'right', 'left', 'collect'], par: 6 },
  { id: '1-4', world: 1, title: 'Dua Permata', goal: 'Ambil kedua permata.', hint: 'Setiap permata perlu "Ambil" sendiri.',
    map: ['S.G.G'], startDir: 1, tray: ['move', 'right', 'left', 'collect'], par: 6 },
  { id: '1-5', world: 1, title: 'Jembatan Panjang', goal: 'Pakai "Ulangi" supaya programmu pendek.', hint: 'Ulangi 6 kali: Maju.',
    map: ['S.....G'], startDir: 1, tray: ['move', 'collect', 'repeat'], par: 3 },
  { id: '1-6', world: 1, title: 'Barisan Permata', goal: 'Ambil semua permata di jalur.', hint: 'Di dalam "Ulangi": Maju lalu Ambil.',
    map: ['SGGGG'], startDir: 1, tray: ['move', 'collect', 'repeat'], par: 3 },
  { id: '1-7', world: 1, title: 'Tangga', goal: 'Turuni tangga dan ambil permatanya.', hint: 'Cari pola yang berulang: maju, belok, maju, belok.',
    map: ['S.   ', ' ..  ', '  .. ', '   .G'], startDir: 1, tray: ['move', 'right', 'left', 'collect', 'repeat'], par: 7 },
  { id: '1-8', world: 1, title: 'Keliling Pulau', goal: 'Ambil permata di setiap sudut.', hint: 'Ulangi di dalam Ulangi!',
    map: ['S..G', '.  .', '.  .', 'G..G'], startDir: 1, tray: ['move', 'right', 'left', 'collect', 'repeat'], par: 5 },
];
