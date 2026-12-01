export type NavTab = 'home' | 'materi' | 'kuis' | 'game' | 'evaluasi' | 'profil';

export type SubMateriId = '2.1' | '2.2' | '2.3' | '2.4' | '2.5' | '2.6';

export type DifficultyLevel = 'Dasar' | 'Menengah' | 'Lanjut';

export type CompetencyTag = 'Literasi' | 'Numerasi' | 'HOTS C4' | 'HOTS C5' | 'HOTS C6' | 'Konseptual';

export interface MateriLatihanSoal {
  id: number;
  soal: string;
  pilihan: string[];
  kunci: number; // 0-based
  pembahasan: string;
  level: DifficultyLevel;
  kompetensi: CompetencyTag[];
  feedbackSalah?: string;
}

export interface ConceptCheck {
  id: string;
  pertanyaan: string;
  pilihan: string[];
  kunci: number;
  umpanBalikBenar: string;
  umpanBalikSalah: string;
}

export interface MateriItem {
  id: SubMateriId;
  code: string;
  title: string;
  subtitle: string;
  tujuan: string;
  indikator: string[];
  pemantik: {
    konteks: string;
    pertanyaan: string;
    petunjukBerpikir: string;
  };
  penerapanNyata: string[];
  penerapanPemrograman: string[];
  rangkumanPoin: string[];
  conceptCheck: ConceptCheck;
  materiContent: {
    ringkasan: string;
    subSections: {
      title: string;
      content: string;
      codeSnippet?: string;
      codeLanguage?: string;
      tableData?: {
        headers: string[];
        rows: string[][];
      };
      notes?: string;
    }[];
  };
  latihanSoal: MateriLatihanSoal[];
}

export interface KuisSoal {
  id: number;
  materiId: SubMateriId;
  indikatorKode: string; // '2.1.a' .. '2.6.c' (19 indikator total -> 38 soal)
  indikatorNama: string;
  level: DifficultyLevel;
  kompetensi: CompetencyTag;
  soal: string;
  pilihan: string[];
  kunci: number; // 0-based
  feedbackSalah: string;
  pembahasan: string;
}

// Evaluasi Types
export interface SoalBagianA {
  id: number;
  materiRef: SubMateriId;
  levelKognitif?: string;
  soal: string;
  pilihan: string[]; // 5 options: A, B, C, D, E
  kunci: number; // 0-based (0=A, 1=B, 2=C, 3=D, 4=E)
  pembahasan: string;
}

export interface SoalBagianB {
  id: number;
  materiRef: SubMateriId;
  levelKognitif?: string;
  soal: string;
  pilihan: string[]; // 4 or 5 options
  kunci: number[]; // Array of correct indices, e.g. [0, 2] or [1, 2, 3]
  pembahasan: string;
}

export interface SoalBagianC {
  id: number;
  materiRef: SubMateriId;
  levelKognitif?: string;
  pernyataan: string;
  kunci: boolean; // true = BENAR, false = SALAH
  pembahasan: string;
}

export interface MatchingPair {
  id: string;
  premis: string;
  jawabanTepat: string;
}

export interface SoalBagianD {
  id: number;
  materiRef: SubMateriId;
  levelKognitif?: string;
  judul: string;
  instruksi: string;
  items: MatchingPair[]; // 3 pasang pernyataan
  pilihanJawaban: string[]; // 3 opsi jawaban
  pembahasan: string;
}

export interface EvaluasiStudentIdentity {
  nama: string;
  noAbsen: string;
  kelas: 'X-3' | 'X-4';
}

export interface EvaluasiAnswers {
  bagianA: Record<number, number>;
  bagianB: Record<number, number[]>;
  bagianC: Record<number, boolean>;
  bagianD: Record<number, Record<string, string>>;
}

export interface EvaluasiResult {
  student: EvaluasiStudentIdentity;
  skorBagianA: number;
  skorBagianB: number;
  skorBagianC: number;
  skorBagianD: number;
  totalSkor: number;
  waktuPengerjaanDetik: number;
  submittedAt: string;
  predikat: string;
  tindakLanjut: string;
  penguasaanPerMateri?: Record<SubMateriId, { benar: number; total: number }>;
}

// Deep Learning & Adaptive State Types
export type LearnerProfileLevel = 'Belum Diuji' | 'Pemula' | 'Menengah' | 'Mahir';

export interface ReflectionEntry {
  materiId: SubMateriId;
  konsepDipahami: string;
  bagianSulit: string;
  penerapanNyata: string;
  strategiBelajar: string;
  tingkatPemahaman: number; // 1..5
  kesimpulan: string;
  updatedAt: string;
}

export interface MateriProgress {
  memahamiDone: boolean;
  mengaplikasiDone: boolean;
  merefleksiDone: boolean;
  latihanBenarIds: number[];
  latihanSalahIds: number[];
}

export interface LeaderboardEntry {
  id: string;
  teamName: string;
  opponentName: string;
  missionLabel: string;
  score: number;
  accuracy: number;
  badges: string[];
  playedAt: string;
}

export interface RuangMuridResource {
  id: string;
  kategori:
    | 'Video Pembelajaran'
    | 'Animasi'
    | 'Gim Edukasi'
    | 'Laboratorium Maya'
    | 'Latihan Soal'
    | 'Buku Bacaan Digital'
    | 'Buku Teks Pembelajaran';
  judul: string;
  deskripsi: string;
  url: string;
  materiTerkait: SubMateriId | 'Semua';
}

export interface AdaptiveLearningState {
  diagnosticCompleted: boolean;
  diagnosticAnswers: Record<SubMateriId, boolean>;
  learnerProfile: LearnerProfileLevel;
  materiProgress: Record<SubMateriId, MateriProgress>;
  reflections: Partial<Record<SubMateriId, ReflectionEntry>>;
  kuisMastery: Record<number, { answered: boolean; correct: boolean; retries: number }>;
  leaderboard: LeaderboardEntry[];
  ruangMuridLinks: RuangMuridResource[];
}
