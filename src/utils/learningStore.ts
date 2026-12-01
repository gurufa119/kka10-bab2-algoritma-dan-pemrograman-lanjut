import {
  AdaptiveLearningState,
  LearnerProfileLevel,
  MateriProgress,
  ReflectionEntry,
  RuangMuridResource,
  SubMateriId,
  LeaderboardEntry,
} from '../types';

const STORAGE_KEY = 'kka_bab2_mpi_adaptive_state_v1';

const ALL_MATERI_IDS: SubMateriId[] = ['2.1', '2.2', '2.3', '2.4', '2.5', '2.6'];

export const DEFAULT_RUANG_MURID_LINKS: RuangMuridResource[] = [
  {
    id: 'rm-video',
    kategori: 'Video Pembelajaran',
    judul: 'Video Penjelasan Logika Algoritma & Flowchart',
    deskripsi: 'Tonton video penjelasan visual konsep sequence, selection, dan looping di portal Rumah Pendidikan.',
    url: 'https://rumah.pendidikan.go.id/',
    materiTerkait: '2.2',
  },
  {
    id: 'rm-animasi',
    kategori: 'Animasi',
    judul: 'Animasi Cara Kerja Searching & Sorting',
    deskripsi: 'Visualisasi langkah perbandingan Binary Search, Selection Sort, dan Insertion Sort.',
    url: 'https://rumah.pendidikan.go.id/',
    materiTerkait: '2.3',
  },
  {
    id: 'rm-gim',
    kategori: 'Gim Edukasi',
    judul: 'Gim Tantangan Berpikir Komputasional',
    deskripsi: 'Latihan logika pemecahan masalah berbasis permainan edukatif di Ruang Murid.',
    url: 'https://rumah.pendidikan.go.id/',
    materiTerkait: '2.1',
  },
  {
    id: 'rm-lab',
    kategori: 'Laboratorium Maya',
    judul: 'Google Colab & OnlineGDB (Praktik Koding Teks)',
    deskripsi: 'Lingkungan praktikum daring untuk menulis dan mengeksekusi kode C, Python, dan Java.',
    url: 'https://colab.research.google.com/',
    materiTerkait: '2.4',
  },
  {
    id: 'rm-latihan',
    kategori: 'Latihan Soal',
    judul: 'Bank Latihan Soal Koding & Kecerdasan Artifisial',
    deskripsi: 'Pendalaman latihan soal mandiri per kompetensi pada platform Ruang Murid.',
    url: 'https://rumah.pendidikan.go.id/',
    materiTerkait: 'Semua',
  },
  {
    id: 'rm-bacaan',
    kategori: 'Buku Bacaan Digital',
    judul: 'Bacaan Pengayaan Etika & Penerapan AI Modern',
    deskripsi: 'Artikel bacaan literasi digital mengenai pemanfaatan Machine Learning di kehidupan nyata.',
    url: 'https://rumah.pendidikan.go.id/',
    materiTerkait: '2.3',
  },
  {
    id: 'rm-buku-teks',
    kategori: 'Buku Teks Pembelajaran',
    judul: 'Buku Siswa Koding & KA SMA Fase E (Kemdikbudristek 2025)',
    deskripsi: 'Rujukan buku teks resmi Bab 2 Algoritma dan Pemrograman Lanjut Kelas X.',
    url: 'https://buku.kemdikbud.go.id/',
    materiTerkait: 'Semua',
  },
];

function createEmptyProgress(): Record<SubMateriId, MateriProgress> {
  return {
    '2.1': { memahamiDone: false, mengaplikasiDone: false, merefleksiDone: false, latihanBenarIds: [], latihanSalahIds: [] },
    '2.2': { memahamiDone: false, mengaplikasiDone: false, merefleksiDone: false, latihanBenarIds: [], latihanSalahIds: [] },
    '2.3': { memahamiDone: false, mengaplikasiDone: false, merefleksiDone: false, latihanBenarIds: [], latihanSalahIds: [] },
    '2.4': { memahamiDone: false, mengaplikasiDone: false, merefleksiDone: false, latihanBenarIds: [], latihanSalahIds: [] },
    '2.5': { memahamiDone: false, mengaplikasiDone: false, merefleksiDone: false, latihanBenarIds: [], latihanSalahIds: [] },
    '2.6': { memahamiDone: false, mengaplikasiDone: false, merefleksiDone: false, latihanBenarIds: [], latihanSalahIds: [] },
  };
}

export function getInitialAdaptiveState(): AdaptiveLearningState {
  const fallback: AdaptiveLearningState = {
    diagnosticCompleted: false,
    diagnosticAnswers: {
      '2.1': false,
      '2.2': false,
      '2.3': false,
      '2.4': false,
      '2.5': false,
      '2.6': false,
    },
    learnerProfile: 'Belum Diuji',
    materiProgress: createEmptyProgress(),
    reflections: {},
    kuisMastery: {},
    leaderboard: [],
    ruangMuridLinks: DEFAULT_RUANG_MURID_LINKS,
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AdaptiveLearningState>;
    return {
      ...fallback,
      ...parsed,
      materiProgress: {
        ...createEmptyProgress(),
        ...(parsed.materiProgress || {}),
      },
      ruangMuridLinks:
        Array.isArray(parsed.ruangMuridLinks) && parsed.ruangMuridLinks.length > 0
          ? parsed.ruangMuridLinks
          : DEFAULT_RUANG_MURID_LINKS,
    };
  } catch {
    return fallback;
  }
}

export function saveAdaptiveState(state: AdaptiveLearningState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function computeMateriMasteryPercent(
  materiId: SubMateriId,
  state: AdaptiveLearningState,
  totalLatihanCount = 3
): number {
  const prog = state.materiProgress[materiId];
  if (!prog) return 0;

  let score = 0;
  if (prog.memahamiDone) score += 25;
  if (prog.mengaplikasiDone) score += 30;
  if (prog.merefleksiDone) score += 20;

  const latihanRatio = Math.min(1, prog.latihanBenarIds.length / Math.max(1, totalLatihanCount));
  score += Math.round(latihanRatio * 25);

  if (state.diagnosticCompleted && state.diagnosticAnswers[materiId]) {
    score = Math.min(100, score + 5);
  }

  return Math.min(100, score);
}

export function getMateriStatusLabel(
  materiId: SubMateriId,
  state: AdaptiveLearningState
): {
  label: 'Menguasai' | 'Berkembang' | 'Perlu Penguatan' | 'Belum Mulai';
  tone: 'emerald' | 'blue' | 'amber' | 'slate';
} {
  const prog = state.materiProgress[materiId];
  const pct = computeMateriMasteryPercent(materiId, state);

  if (
    state.diagnosticCompleted &&
    !state.diagnosticAnswers[materiId] &&
    !prog.memahamiDone &&
    !prog.mengaplikasiDone
  ) {
    return { label: 'Perlu Penguatan', tone: 'amber' };
  }
  if (pct >= 80) return { label: 'Menguasai', tone: 'emerald' };
  if (pct >= 30 || prog.memahamiDone || prog.mengaplikasiDone) {
    return { label: 'Berkembang', tone: 'blue' };
  }
  if (prog.latihanSalahIds.length > prog.latihanBenarIds.length) {
    return { label: 'Perlu Penguatan', tone: 'amber' };
  }
  return { label: 'Belum Mulai', tone: 'slate' };
}

export function getAdaptiveRecommendation(state: AdaptiveLearningState): {
  targetMateri: SubMateriId;
  reason: string;
  mode: 'remedial' | 'lanjut' | 'mulai';
} {
  if (state.diagnosticCompleted) {
    // Prioritize first materi marked wrong in diagnostic that hasn't reached >=80% mastery
    const weakDiag = ALL_MATERI_IDS.find(
      (id) => !state.diagnosticAnswers[id] && computeMateriMasteryPercent(id, state) < 80
    );
    if (weakDiag) {
      return {
        targetMateri: weakDiag,
        reason: `Berdasarkan asesmen diagnostik awal & progresmu, konsep pada Materi ${weakDiag} masih perlu penguatan bertahap (Tahap Memahami → Lab Aplikasi).`,
        mode: 'remedial',
      };
    }
  }

  // Check if any materi has more wrong latihan than right
  const weakLatihan = ALL_MATERI_IDS.find((id) => {
    const p = state.materiProgress[id];
    return p.latihanSalahIds.length > 0 && p.latihanBenarIds.length === 0;
  });
  if (weakLatihan) {
    return {
      targetMateri: weakLatihan,
      reason: `Latihan pada Materi ${weakLatihan} menunjukkan miskonsepsi yang perlu diperbaiki. Pelajari kembali penjelasan & coba Lab Interaktif sebelum ke level Lanjut.`,
      mode: 'remedial',
    };
  }

  // Otherwise recommend first materi below 80% mastery
  const nextIncomplete = ALL_MATERI_IDS.find((id) => computeMateriMasteryPercent(id, state) < 80);
  if (nextIncomplete) {
    return {
      targetMateri: nextIncomplete,
      reason: `Lanjutkan alur belajar mendalammu pada Materi ${nextIncomplete} hingga tuntas Tahap Memahami, Mengaplikasi, dan Merefleksi.`,
      mode: state.diagnosticCompleted ? 'lanjut' : 'mulai',
    };
  }

  return {
    targetMateri: '2.6',
    reason: 'Luar biasa! Kamu sudah menguasai seluruh sub-materi 2.1–2.6. Tantang dirimu di Kuis Adaptif 38 Soal, Game Battle Coding, atau Evaluasi Akhir!',
    mode: 'lanjut',
  };
}

export function determineProfileLevel(answers: Record<SubMateriId, boolean>): LearnerProfileLevel {
  const correctCount = Object.values(answers).filter(Boolean).length;
  if (correctCount >= 5) return 'Mahir';
  if (correctCount >= 3) return 'Menengah';
  return 'Pemula';
}

export function downloadReflectionNotes(reflections: Partial<Record<SubMateriId, ReflectionEntry>>): void {
  const entries = ALL_MATERI_IDS.map((id) => reflections[id]).filter(
    (entry): entry is ReflectionEntry => Boolean(entry)
  );

  const lines: string[] = [
    '====================================================================',
    'CATATAN REFLEKSI BELAJAR MANDIRI (PEMBELAJARAN MENDALAM)',
    'BAB 2: ALGORITMA DAN PEMROGRAMAN LANJUT',
    'Koding dan Kecerdasan Artifisial · Fase E Kelas X · SMA Negeri 1 Kersana',
    `Diunduh pada: ${new Date().toLocaleString('id-ID')}`,
    '====================================================================',
    '',
  ];

  if (entries.length === 0) {
    lines.push('Belum ada catatan refleksi yang tersimpan.');
  } else {
    entries.forEach((entry) => {
      lines.push(`--- MATERI ${entry.materiId} (Diperbarui: ${entry.updatedAt}) ---`);
      lines.push(`1. Tingkat Pemahaman Diri   : ${entry.tingkatPemahaman} / 5`);
      lines.push(`2. Konsep Paling Dipahami   : ${entry.konsepDipahami || '-'}`);
      lines.push(`3. Bagian Masih Sulit       : ${entry.bagianSulit || '-'}`);
      lines.push(`4. Penerapan Kehidupan Nyata: ${entry.penerapanNyata || '-'}`);
      lines.push(`5. Strategi Belajar         : ${entry.strategiBelajar || '-'}`);
      lines.push(`6. Kesimpulan Pribadi       : ${entry.kesimpulan || '-'}`);
      lines.push('');
    });
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Catatan_Refleksi_Belajar_Bab2_KKA.txt';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function upsertLeaderboard(
  prev: LeaderboardEntry[],
  newEntry: LeaderboardEntry
): LeaderboardEntry[] {
  return [newEntry, ...prev]
    .sort((a, b) => b.score - a.score || b.accuracy - a.accuracy)
    .slice(0, 12);
}
