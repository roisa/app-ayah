/* Journey to Jannah – every word on screen, in English and Bahasa Indonesia.
   Wording rules (see README): Hasanat Tokens are "game rewards". Nothing here may say or imply
   that the game counts real pahala, that a child is more pious than another, or that finishing
   the game leads to Jannah. */
(function () {
  const MJ = window.MJ;
  MJ.TEXT = {
    en: {
      by: 'A Mo Games adventure', tapStart: 'Tap to start', tag: 'Help Baby Mo and Baby Ais walk to the masjid',
      legal: 'No ads · No data collected · Works offline',
      play: 'Play', map: 'World Map', settings: 'Settings', setT: 'For parents', ok: 'OK', back: 'Back', soon: 'Coming soon', locked: 'Locked',
      lockedS: 'Finish the level before this one first', level: 'Level', tokens: 'Hasanat Tokens',
      /* level intro */
      story: 'It is time to go to the masjid! Jump over every challenge on the way.', pickS: 'Who is walking to the masjid?', hMo: 'Baby Mo', hAis: 'Baby Ais', bismS: 'Say Bismillah before we start', bismB: 'Bismillah!', bism: 'Bismillah',
      /* hints in the first level */
      tMove: 'Hold the arrows to walk', tJump: 'Tap the big button to jump. Hold it longer to jump higher!', tBlock: 'Jump up under a gold block to get a token',
      tStomp: 'A Mischief Maker! Jump and land on top of it',
      tHorse: 'A horse! Walk to it to ride', gotHorse: 'You are riding! The horse runs fast and jumps high',
      tBow: 'Jump under the green block to get a bow', gotBow: 'A bow and arrows! Tap the new button to shoot', gotShield: 'A rainbow shield! Run into the Mischief Makers',
      tHat: 'Jump under the green block to get the special hat', gotHat: 'The special hat! Tap the new button to throw it. It comes back',
      tSwim: 'Jump into the water! Tap the jump button again and again to swim up',
      oops: 'Oops! Let us try again', checkpoint: 'Checkpoint!', masya: 'MasyaAllah!', alham: 'Alhamdulillah!',
      /* finish */
      done: 'You reached the masjid!', rewards: 'Game Rewards', rTok: 'Tokens', rStar: 'Stars', next: 'Next level', again: 'Play again', toMap: 'World map', dyk: 'Did you know?',
      /* pause */
      paused: 'Paused', resume: 'Keep playing', restart: 'Start level again', quit: 'Back to menu',
      /* worlds and levels */
      'W.1': 'Garden of Kindness', 'W.2': 'Village of Sharing', 'W.3': 'Shore of Patience', 'W.4': 'Mountain of Gratitude',
      'W.5': 'Forest of Compassion', 'W.6': 'Desert of Honesty', 'W.7': 'Sky of Courage', 'W.8': 'Night of Peace',
      'W.9': 'Fields of Hard Work', 'W.10': 'River of Calm', 'W.11': 'Orchard of Generosity', 'W.12': 'Market of Fairness', 'W.13': 'Volcano of Self-Control', 'W.14': 'Lava Fields of Forgiveness', 'W.15': 'Magma Cave of Carefulness', 'W.16': 'Moon of Wonder', 'W.17': 'Mars of Curiosity', 'W.18': 'Skyland of Hope', 'W.19': 'Zoo of Gentleness', 'W.20': 'Mine of Perseverance', 'W.21': 'Dinosaur Valley of Humility', 'W.22': 'Candy Land of Moderation', 'W.23': 'Island of Trust', 'W.24': 'Reef of Caring', 'W.25': 'Toy Room of Tidiness', 'W.26': 'Farm of Responsibility', 'W.27': 'Castle of Respect', 'W.28': 'Robot City of Teamwork',
      'L.1-1': 'The Welcome Garden', 'L.1-2': 'Stepping Stones', 'L.1-3': 'The Long Garden Walk', roadN: 'Road {n}',
      /* settings + parents */
      tSound: 'Sound effects', tMusic: 'Music', tVoice: 'Voice', pLang: 'Language',
      gateT: 'For grown-ups', gateS: 'Hold the button for 3 seconds', pProgress: 'Progress', tCalm: 'Calm mode (less movement)', tHints: 'Show hints',
      rLevels: 'Levels finished', rTime: 'Play time', min: 'min',
      pPrayer: 'Prayer pause', city: 'City', wait: 'Prayer pause lasts at least', today: 'Prayer times today', method: 'Kemenag RI method', preview: 'Preview the prayer pause',
      pAbout: 'About this game', aboutTok: 'Hasanat Tokens and stars are game rewards. The game never tells a child that it counts real pahala, and it never compares children.',
      aboutFoes: 'The Mischief Makers are silly pretend creatures. Landing on one, or hitting it with an arrow or the special hat, makes it pop and disappear. Sea animals in the swimming levels cannot be hit, only swum around. Touching one from the side first costs the horse, then the bow or hat, and only then a few tokens and a trip back to the last flag. There are no lives and no game over.',
      aboutJannah: 'The worlds are a pretend adventure land. The game does not show Jannah, and finishing it promises nothing about the hereafter. Only Allah knows our rewards.',
      aboutFacts: 'The "Did you know?" cards give their source. Please have them reviewed by someone you trust before relying on them.',
      /* The three skills (riding, archery, swimming): the owner will supply the exact wording and its
         source. Leave '' to show nothing; text put here appears in the parent area under "About this game". */
      skillsNote: '',
      pReset: 'Start over', resetS: 'This clears finished levels, stars and tokens on this device. It cannot be undone.', resetH: 'Hold for 3 seconds to reset progress', resetDone: 'Progress was reset',
      about: 'Journey to Jannah has no ads, no accounts, no chat and no purchases. Nothing your child does leaves this device.',
      /* prayer pause (same words as the other Mo games) */
      pray: 'Time to pray', lockT: 'It is time for {p}', lockB: "Let's stop for a moment and pray {p} first, at the masjid or at home. The garden will wait for you.",
      lockWait: 'The button opens in {m}', lockReady: 'Done praying? Tap the button.', prayed: 'I have prayed {p}', taq: 'Taqabbalallahu minna wa minkum',
      sayPray: 'It is time to pray {p}. Let us pray first.', nextP: 'Next prayer', customCity: 'Other (latitude, longitude)',
      'P.fajr': 'Fajr', 'P.dhuhr': 'Dhuhr', 'P.asr': 'Asr', 'P.maghrib': 'Maghrib', 'P.isha': 'Isha',
    },
    id: {
      by: 'Petualangan dari Mo Games', tapStart: 'Ketuk untuk mulai', tag: 'Bantu Baby Mo dan Baby Ais berjalan ke masjid',
      legal: 'Tanpa iklan · Tanpa pengumpulan data · Bisa offline',
      play: 'Main', map: 'Peta Dunia', settings: 'Pengaturan', setT: 'Untuk orang tua', ok: 'OK', back: 'Kembali', soon: 'Segera hadir', locked: 'Terkunci',
      lockedS: 'Selesaikan dulu level sebelumnya', level: 'Level', tokens: 'Koin Hasanat',
      story: 'Waktunya ke masjid! Lompati semua tantangan di jalan.', pickS: 'Siapa yang berjalan ke masjid?', hMo: 'Baby Mo', hAis: 'Baby Ais', bismS: 'Ucapkan Bismillah sebelum mulai', bismB: 'Bismillah!', bism: 'Bismillah',
      tMove: 'Tahan panah untuk berjalan', tJump: 'Ketuk tombol besar untuk melompat. Tahan lebih lama untuk melompat lebih tinggi!', tBlock: 'Lompat dari bawah balok emas untuk mendapat koin',
      tStomp: 'Ada Si Usil! Lompat dan mendarat di atasnya',
      tHorse: 'Ada kuda! Dekati untuk menungganginya', gotHorse: 'Kamu berkuda! Kuda berlari cepat dan melompat tinggi',
      tBow: 'Lompat dari bawah balok hijau untuk mendapat busur', gotBow: 'Busur dan panah! Ketuk tombol baru untuk memanah', gotShield: 'Perisai pelangi! Tabrak saja Si Usil',
      tHat: 'Lompat dari bawah balok hijau untuk mendapat peci istimewa', gotHat: 'Peci istimewa! Ketuk tombol baru untuk melemparnya. Peci akan kembali',
      tSwim: 'Lompat ke air! Ketuk tombol lompat berkali-kali untuk berenang ke atas',
      oops: 'Ups! Ayo coba lagi', checkpoint: 'Titik simpan!', masya: 'MasyaAllah!', alham: 'Alhamdulillah!',
      done: 'Sampai di masjid!', rewards: 'Hadiah Permainan', rTok: 'Koin', rStar: 'Bintang', next: 'Level berikutnya', again: 'Main lagi', toMap: 'Peta dunia', dyk: 'Tahukah kamu?',
      paused: 'Jeda', resume: 'Lanjut main', restart: 'Ulangi level', quit: 'Kembali ke menu',
      'W.1': 'Taman Kebaikan', 'W.2': 'Desa Berbagi', 'W.3': 'Pantai Kesabaran', 'W.4': 'Gunung Syukur',
      'W.5': 'Hutan Kasih Sayang', 'W.6': 'Gurun Kejujuran', 'W.7': 'Langit Keberanian', 'W.8': 'Malam Kedamaian',
      'W.9': 'Sawah Kerja Keras', 'W.10': 'Sungai Ketenangan', 'W.11': 'Kebun Kedermawanan', 'W.12': 'Pasar Keadilan', 'W.13': 'Gunung Api Menahan Diri', 'W.14': 'Padang Lava Memaafkan', 'W.15': 'Gua Magma Kehati-hatian', 'W.16': 'Bulan Kekaguman', 'W.17': 'Mars Rasa Ingin Tahu', 'W.18': 'Negeri Langit Harapan', 'W.19': 'Kebun Binatang Kelembutan', 'W.20': 'Tambang Ketekunan', 'W.21': 'Lembah Dinosaurus Rendah Hati', 'W.22': 'Negeri Permen Secukupnya', 'W.23': 'Pulau Amanah', 'W.24': 'Terumbu Kepedulian', 'W.25': 'Kamar Mainan Kerapian', 'W.26': 'Peternakan Tanggung Jawab', 'W.27': 'Istana Saling Hormat', 'W.28': 'Kota Robot Kerja Sama',
      'L.1-1': 'Taman Selamat Datang', 'L.1-2': 'Batu Loncatan', 'L.1-3': 'Jalan Taman yang Panjang', roadN: 'Jalan {n}',
      tSound: 'Efek suara', tMusic: 'Musik', tVoice: 'Suara', pLang: 'Bahasa',
      gateT: 'Untuk orang dewasa', gateS: 'Tahan tombol selama 3 detik', pProgress: 'Kemajuan', tCalm: 'Mode tenang (gerakan lebih sedikit)', tHints: 'Tampilkan petunjuk',
      rLevels: 'Level selesai', rTime: 'Waktu bermain', min: 'mnt',
      pPrayer: 'Jeda sholat', city: 'Kota', wait: 'Jeda sholat minimal', today: 'Jadwal sholat hari ini', method: 'Metode Kemenag RI', preview: 'Lihat contoh jeda sholat',
      pAbout: 'Tentang permainan ini', aboutTok: 'Koin Hasanat dan bintang adalah hadiah permainan. Permainan ini tidak pernah mengatakan bahwa ia menghitung pahala yang sebenarnya, dan tidak pernah membandingkan anak.',
      aboutFoes: 'Si Usil adalah makhluk pura-pura yang lucu. Jika diinjak dari atas, atau terkena panah atau peci istimewa, ia meletup dan hilang. Hewan laut di level berenang tidak bisa dikenai, hanya dihindari. Menyentuhnya dari samping pertama-tama menghilangkan kuda, lalu busur atau peci, dan baru setelah itu beberapa koin serta kembali ke bendera terakhir. Tidak ada nyawa dan tidak ada game over.',
      aboutJannah: 'Dunia dalam permainan ini adalah negeri petualangan pura-pura. Permainan ini tidak menggambarkan Jannah, dan menamatkannya tidak menjanjikan apa pun tentang akhirat. Hanya Allah yang mengetahui pahala kita.',
      aboutFacts: 'Kartu "Tahukah kamu?" mencantumkan sumbernya. Mohon diperiksa oleh orang yang Anda percaya sebelum dijadikan rujukan.',
      skillsNote: '',
      pReset: 'Mulai dari awal', resetS: 'Ini menghapus level yang selesai, bintang, dan koin di perangkat ini. Tidak bisa dibatalkan.', resetH: 'Tahan 3 detik untuk menghapus kemajuan', resetDone: 'Kemajuan sudah dihapus',
      about: 'Journey to Jannah tanpa iklan, tanpa akun, tanpa obrolan, dan tanpa pembelian. Apa pun yang dilakukan anak Anda tidak keluar dari perangkat ini.',
      pray: 'Waktunya sholat', lockT: 'Sudah masuk waktu {p}', lockB: 'Berhenti sebentar, ayo sholat {p} dulu, di masjid atau di rumah. Tamannya akan menunggumu.',
      lockWait: 'Tombol terbuka dalam {m}', lockReady: 'Sudah sholat? Ketuk tombolnya.', prayed: 'Aku sudah sholat {p}', taq: 'Taqabbalallahu minna wa minkum',
      sayPray: 'Waktunya sholat {p}. Ayo sholat dulu.', nextP: 'Sholat berikutnya', customCity: 'Lainnya (lintang, bujur)',
      'P.fajr': 'Subuh', 'P.dhuhr': 'Dzuhur', 'P.asr': 'Ashar', 'P.maghrib': 'Maghrib', 'P.isha': 'Isya',
    },
  };
})();
