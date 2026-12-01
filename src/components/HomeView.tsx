import React, { useState } from 'react';
import {
  AdaptiveLearningState,
  NavTab,
  SubMateriId,
} from '../types';
import {
  computeMateriMasteryPercent,
  determineProfileLevel,
  getAdaptiveRecommendation,
  getMateriStatusLabel,
} from '../utils/learningStore';
import { MATERI_LIST } from '../data/materiData';
import heroBannerImg from '../assets/images/hero_algo_banner_1791197734901.jpg';
import {
  FileCode2,
  GitFork,
  Binary,
  Terminal,
  Code2,
  Bug,
  HelpCircle,
  Gamepad2,
  GraduationCap,
  UserCheck,
  ArrowRight,
  Sparkles,
  School,
  Clock,
  Layers,
  Compass,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  ExternalLink,
  BookOpen,
  PlayCircle,
  Film,
  FlaskConical,
  ClipboardList,
  BookText,
  ChevronDown,
  ChevronUp,
  Target,
  Brain,
  SlidersHorizontal,
} from 'lucide-react';

interface HomeViewProps {
  onNavigateTab: (tab: NavTab) => void;
  onSelectMateri: (id: SubMateriId) => void;
  adaptiveState: AdaptiveLearningState;
  onUpdateState: (updater: (prev: AdaptiveLearningState) => AdaptiveLearningState) => void;
}

interface DiagnosticQuestion {
  materiId: SubMateriId;
  topik: string;
  pertanyaan: string;
  pilihan: string[];
  kunci: number;
  umpanBalik: string;
}

const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    materiId: '2.1',
    topik: 'Algoritma Dasar',
    pertanyaan:
      'Manakah syarat utama sebuah algoritma agar dapat diselesaikan komputer dengan pasti?',
    pilihan: [
      'Memiliki jumlah langkah yang terbatas (finiteness) dan jelas (definiteness)',
      'Harus selalu ditulis langsung menggunakan bahasa mesin biner',
      'Tidak memerlukan data input maupun output',
      'Memiliki perulangan tanpa kondisi berhenti (infinite loop)',
    ],
    kunci: 0,
    umpanBalik:
      'Algoritma wajib memiliki langkah terbatas (finiteness), tidak ambigu (definiteness), masukan/keluaran jelas, dan efektif.',
  },
  {
    materiId: '2.2',
    topik: 'Flowchart & Logika',
    pertanyaan:
      'Pada flowchart, simbol belah ketupat (diamond) digunakan untuk merepresentasikan struktur logika...',
    pilihan: [
      'Proses perhitungan aritmatika biasa',
      'Titik awal (Start) dan akhir (End)',
      'Pengambilan keputusan bercabang (Selection / IF)',
      'Menampilkan teks hasil ke layar monitor',
    ],
    kunci: 2,
    umpanBalik:
      'Belah ketupat (Decision) mengevaluasi kondisi Ya/Tidak untuk percabangan dan pengontrol kondisi perulangan.',
  },
  {
    materiId: '2.3',
    topik: 'Terstruktur & AI',
    pertanyaan:
      'Diberikan array Nilai = [70, 85, 90, 95]. Berapakah nilai pada indeks Nilai[2]?',
    pilihan: ['70', '85', '90', '95'],
    kunci: 2,
    umpanBalik:
      'Indeks array dimulai dari 0: Nilai[0]=70, Nilai[1]=85, Nilai[2]=90, Nilai[3]=95.',
  },
  {
    materiId: '2.4',
    topik: 'Pemrograman Teks',
    pertanyaan:
      'Urutan siklus kerja pemrograman tekstual dari penulisan kode hingga tampil hasil adalah...',
    pilihan: [
      'Output -> Execute -> Compiler -> Source Code',
      'Source Code -> Compiler -> Execute -> Output',
      'Compiler -> Source Code -> Execute -> Output',
      'Source Code -> Output -> Execute -> Compiler',
    ],
    kunci: 1,
    umpanBalik:
      'Siklus kerja pemrograman tekstual: menulis Source Code → menerjemahkan via Compiler/Interpreter → Execute → Output.',
  },
  {
    materiId: '2.5',
    topik: 'Sintaks C, Python, Java',
    pertanyaan:
      'Manakah penulisan struktur kondisi IF yang tepat sesuai aturan sintaks bahasa Python?',
    pilihan: [
      'if (skor >= 75) then',
      'if skor >= 75:',
      'if skor >= 75;',
      'if (skor >= 75) {',
    ],
    kunci: 1,
    umpanBalik:
      'Python menggunakan tanda titik dua (:) di akhir baris kondisi IF dan menggunakan indentasi untuk blok isinya.',
  },
  {
    materiId: '2.6',
    topik: 'Debugging',
    pertanyaan:
      'Program berhasil dijalankan tanpa pesan eror merah, tetapi rumus luas segitiga tertulis (alas * tinggi) tanpa dibagi 2. Kesalahan ini tergolong...',
    pilihan: [
      'Syntax Error',
      'Runtime Error',
      'Logic Error',
      'Compiler Crash',
    ],
    kunci: 2,
    umpanBalik:
      'Logic Error terjadi saat kode valid secara tata bahasa dan berjalan lancar, namun alur logika atau rumusnya keliru.',
  },
];

const RUANG_MURID_ICON_MAP = {
  'Video Pembelajaran': PlayCircle,
  Animasi: Film,
  'Gim Edukasi': Gamepad2,
  'Laboratorium Maya': FlaskConical,
  'Latihan Soal': ClipboardList,
  'Buku Bacaan Digital': BookText,
  'Buku Teks Pembelajaran': BookOpen,
};

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigateTab,
  onSelectMateri,
  adaptiveState,
  onUpdateState,
}) => {
  const [diagOpen, setDiagOpen] = useState(!adaptiveState.diagnosticCompleted);
  const [diagSelections, setDiagSelections] = useState<Partial<Record<SubMateriId, number>>>({});
  const [diagError, setDiagError] = useState('');
  const [showStoryboard, setShowStoryboard] = useState(false);

  const recommendation = getAdaptiveRecommendation(adaptiveState);
  const overallMastery = Math.round(
    MATERI_LIST.reduce((acc, m) => acc + computeMateriMasteryPercent(m.id, adaptiveState), 0) /
      MATERI_LIST.length
  );

  const handleSubmitDiagnostic = () => {
    const unanswered = DIAGNOSTIC_QUESTIONS.filter(
      (q) => diagSelections[q.materiId] === undefined
    );
    if (unanswered.length > 0) {
      setDiagError(`Masih ada ${unanswered.length} pertanyaan diagnostik yang belum dipilih.`);
      return;
    }

    setDiagError('');
    const resultMap: Record<SubMateriId, boolean> = {
      '2.1': false,
      '2.2': false,
      '2.3': false,
      '2.4': false,
      '2.5': false,
      '2.6': false,
    };

    DIAGNOSTIC_QUESTIONS.forEach((q) => {
      resultMap[q.materiId] = diagSelections[q.materiId] === q.kunci;
    });

    const profile = determineProfileLevel(resultMap);

    onUpdateState((prev) => ({
      ...prev,
      diagnosticCompleted: true,
      diagnosticAnswers: resultMap,
      learnerProfile: profile,
    }));
  };

  const handleResetDiagnostic = () => {
    setDiagSelections({});
    setDiagError('');
    setDiagOpen(true);
    onUpdateState((prev) => ({
      ...prev,
      diagnosticCompleted: false,
      learnerProfile: 'Belum Diuji',
      diagnosticAnswers: {
        '2.1': false,
        '2.2': false,
        '2.3': false,
        '2.4': false,
        '2.5': false,
        '2.6': false,
      },
    }));
  };

  const menuCards = [
    {
      id: 'materi-2.1',
      materiId: '2.1' as SubMateriId,
      title: 'MATERI 2.1',
      subtitle: 'Algoritma Dasar',
      desc: 'Pengertian, karakteristik, 4 bentuk penyajian: narasi, pseudocode, tabel IPO, dan flowchart beserta Lab susun algoritma.',
      icon: FileCode2,
      accent: 'from-blue-500 to-indigo-600',
      tag: 'Fondasi Logika',
      action: () => {
        onSelectMateri('2.1');
        onNavigateTab('materi');
      },
    },
    {
      id: 'materi-2.2',
      materiId: '2.2' as SubMateriId,
      title: 'MATERI 2.2',
      subtitle: 'Implementasi Logika Flowchart',
      desc: 'Simbol standar ISO, logika urutan (sequence), seleksi (selection), perulangan (looping) & simulator alur.',
      icon: GitFork,
      accent: 'from-emerald-500 to-teal-600',
      tag: 'Visual Flow',
      action: () => {
        onSelectMateri('2.2');
        onNavigateTab('materi');
      },
    },
    {
      id: 'materi-2.3',
      materiId: '2.3' as SubMateriId,
      title: 'MATERI 2.3',
      subtitle: 'Algoritma Terstruktur & AI',
      desc: 'Array, Nested If, Nested Loop, Searching, Sorting, Rule-Based & Machine Learning dengan Lab Virtual interaktif.',
      icon: Binary,
      accent: 'from-violet-500 to-purple-600',
      tag: 'Terstruktur & AI',
      action: () => {
        onSelectMateri('2.3');
        onNavigateTab('materi');
      },
    },
    {
      id: 'materi-2.4',
      materiId: '2.4' as SubMateriId,
      title: 'MATERI 2.4',
      subtitle: 'Pengenalan Pemrograman Teks',
      desc: '4 tahapan siklus kerja (Source-Compiler-Execute-Output), komparasi tekstual vs visual, Colab & OnlineGDB.',
      icon: Terminal,
      accent: 'from-amber-500 to-orange-600',
      tag: 'Lingkungan Koding',
      action: () => {
        onSelectMateri('2.4');
        onNavigateTab('materi');
      },
    },
    {
      id: 'materi-2.5',
      materiId: '2.5' as SubMateriId,
      title: 'MATERI 2.5',
      subtitle: 'Sintaks Dasar Pemrograman',
      desc: 'Aturan tata bahasa C, Python, dan Java disertai lab perbandingan kode, prediksi output, & pelacak eror.',
      icon: Code2,
      accent: 'from-cyan-500 to-blue-600',
      tag: 'C · Python · Java',
      action: () => {
        onSelectMateri('2.5');
        onNavigateTab('materi');
      },
    },
    {
      id: 'materi-2.6',
      materiId: '2.6' as SubMateriId,
      title: 'MATERI 2.6',
      subtitle: 'Analisis Kesalahan (Debugging)',
      desc: 'Menemukan & memperbaiki Syntax, Logic, dan Runtime Error melalui Lab Investigasi Bug 3 Level.',
      icon: Bug,
      accent: 'from-rose-500 to-red-600',
      tag: 'Troubleshooting',
      action: () => {
        onSelectMateri('2.6');
        onNavigateTab('materi');
      },
    },
    {
      id: 'kuis',
      title: 'KUIS ADAPTIF',
      subtitle: '38 Soal · 19 Indikator',
      desc: 'Kuis diagnostik per sub-materi & level (Dasar-Menengah-Lanjut) dengan umpan balik miskonsepsi dan branching.',
      icon: HelpCircle,
      accent: 'from-teal-500 to-emerald-600',
      tag: '19 Indikator',
      action: () => onNavigateTab('kuis'),
    },
    {
      id: 'game',
      title: 'GAME BATTLE CODING',
      subtitle: 'Balapan Strategis 2 Kelompok',
      desc: 'Arena split-screen 2 kelompok dengan misi per materi, Level 1-3, Hint 50:50, Combo, Lencana & Papan Skor.',
      icon: Gamepad2,
      accent: 'from-fuchsia-500 to-pink-600',
      tag: 'Versus & Strategi',
      action: () => onNavigateTab('game'),
    },
    {
      id: 'evaluasi',
      title: 'EVALUASI',
      subtitle: 'Uji Kompetensi Terstruktur',
      desc: 'Ujian akhir 36 menit (Bagian A, B, C, D = 30 soal, maks skor 100), review lengkap, unduh rekap & export .docx.',
      icon: GraduationCap,
      accent: 'from-amber-500 to-orange-600',
      tag: 'Timer 36 Menit',
      action: () => onNavigateTab('evaluasi'),
    },
    {
      id: 'profil',
      title: 'PROFIL & PANDUAN GURU',
      subtitle: 'M. Faisal Abduh, M.Pd.',
      desc: 'Identitas Pengampu, tautan CV, Panduan Guru TPACK, Peta Alignment, Skenario Uji Coba & Ruang Murid.',
      icon: UserCheck,
      accent: 'from-emerald-600 to-teal-700',
      tag: 'NIP 199104032020121014',
      action: () => onNavigateTab('profil'),
    },
  ];

  const diagCorrectCount = Object.values(adaptiveState.diagnosticAnswers).filter(Boolean).length;

  return (
    <div className="space-y-8 pb-16">
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-2xl border border-slate-800">
        <div className="absolute inset-0 opacity-25">
          <img
            src={heroBannerImg}
            alt="Hero Banner Algoritma dan Pemrograman"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-900/85 to-slate-900/50" />

        <div className="relative z-10 px-6 py-9 sm:px-12 sm:py-14 max-w-4xl space-y-5">
          <div className="flex flex-wrap items-center gap-3 text-emerald-400 font-semibold text-xs sm:text-sm tracking-wide">
            <School className="w-4 h-4" />
            <span>SMA NEGERI 1 KERSANA · FASE E KELAS X · MPI BERBASIS TPACK</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
            BAB 2 ALGORITMA DAN PEMROGRAMAN LANJUT
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Media Pembelajaran Interaktif mata pelajaran <strong>Koding dan Kecerdasan Artifisial</strong> dengan
            alur <strong>Pembelajaran Mendalam (Memahami · Mengaplikasi · Merefleksi)</strong>, laboratorium virtual
            interaktif, kuis diagnostik adaptif, hingga evaluasi terstruktur.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={() => {
                onSelectMateri(recommendation.targetMateri);
                onNavigateTab('materi');
              }}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-emerald-600/25 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>
                {adaptiveState.diagnosticCompleted
                  ? `Lanjutkan Jalur Adaptif (Materi ${recommendation.targetMateri})`
                  : `Mulai Belajar (Materi ${recommendation.targetMateri})`}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setDiagOpen((v) => !v)}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Target className="w-4 h-4 text-emerald-300" />
              <span>
                {adaptiveState.diagnosticCompleted
                  ? `Profil Awal: ${adaptiveState.learnerProfile} (${diagCorrectCount}/6)`
                  : 'Cek Kesiapan Awal (6 Soal)'}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 border-t border-slate-800/80 pt-4">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Guru Pengampu:</span>
              <strong className="text-white">M. FAISAL ABDUH, M.Pd.</strong>
            </div>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">NIP:</span>
              <span className="font-mono text-slate-200">199104032020121014</span>
            </div>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Progres Keseluruhan:</span>
              <span className="text-emerald-400 font-bold">{overallMastery}%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Apersepsi Quote / Intro Box */}
      <section className="bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent dark:from-emerald-950/30 dark:via-slate-900 border-l-4 border-emerald-600 dark:border-emerald-500 p-5 sm:p-6 rounded-2xl">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-emerald-600 text-white rounded-xl shadow-md shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
              Apersepsi Berkesadaran: Mengapa Kita Mempelajari Algoritma &amp; Pemrograman?
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              &ldquo;Setiap hari tanpa disadari, kita menjalankan algoritma: menentukan rute tercepat ke sekolah, menyalakan perangkat rumah tangga, menyusun jadwal belajar, hingga menerima rekomendasi video. Dengan memahami cara berpikir komputasional dan dasar kecerdasan artifisial, kalian bertransformasi dari sekadar pengguna menjadi pencipta solusi digital yang kritis dan bermakna.&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* Asesmen Diagnostik Awal & Rekomendasi Jalur Adaptif */}
      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 shrink-0">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Asesmen Diagnostik Awal &amp; Jalur Adaptif
                </h2>
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md ${
                    adaptiveState.learnerProfile === 'Mahir'
                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                      : adaptiveState.learnerProfile === 'Menengah'
                      ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                      : adaptiveState.learnerProfile === 'Pemula'
                      ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Profil: {adaptiveState.learnerProfile}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {recommendation.reason}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {adaptiveState.diagnosticCompleted && (
              <button
                onClick={handleResetDiagnostic}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Ulangi</span>
              </button>
            )}
            <button
              onClick={() => setDiagOpen((v) => !v)}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <span>{diagOpen ? 'Tutup Panel' : adaptiveState.diagnosticCompleted ? 'Lihat Hasil Diagnostik' : 'Buka 6 Soal Pemetaan'}</span>
              {diagOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {diagOpen && (
          <div className="p-5 sm:p-6 space-y-5">
            {!adaptiveState.diagnosticCompleted ? (
              <>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  Jawablah 6 pertanyaan singkat berikut (1 soal per sub-materi 2.1–2.6) agar sistem dapat memetakan titik awal belajarmu secara personal:
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {DIAGNOSTIC_QUESTIONS.map((q, qIdx) => (
                    <div
                      key={q.materiId}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">
                          #{qIdx + 1} · Materi {q.materiId} ({q.topik})
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                        {q.pertanyaan}
                      </p>
                      <div className="space-y-1.5">
                        {q.pilihan.map((opt, optIdx) => {
                          const selected = diagSelections[q.materiId] === optIdx;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() =>
                                setDiagSelections((prev) => ({
                                  ...prev,
                                  [q.materiId]: optIdx,
                                }))
                              }
                              className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-indigo-600 text-white border-indigo-600 font-semibold'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                              }`}
                            >
                              {String.fromCharCode(65 + optIdx)}. {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                {diagError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{diagError}</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSubmitDiagnostic}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold shadow-md transition-colors cursor-pointer flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Petakan Profil &amp; Jalur Belajarku</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                      Hasil Pemetaan Diagnostik: {diagCorrectCount} dari 6 Konsep Tepat · Kategori {adaptiveState.learnerProfile}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      {adaptiveState.learnerProfile === 'Pemula' &&
                        'Rekomendasi jalur: Pelajari materi secara berurutan mulai Tahap Memahami, gunakan panduan konsep nyata dan Latihan level Dasar sebelum ke Menengah.'}
                      {adaptiveState.learnerProfile === 'Menengah' &&
                        'Rekomendasi jalur: Perkuat konsep yang belum tepat lewat Lab Virtual Mengaplikasi dan tantangan latihan level Menengah serta Kuis Indikator.'}
                      {adaptiveState.learnerProfile === 'Mahir' &&
                        'Rekomendasi jalur: Fondasi konseptualmu sudah kuat! Fokuskan waktumu pada simulasi HOTS (C4–C6), Battle Coding Level 3, dan Evaluasi Sumatif.'}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      onSelectMateri(recommendation.targetMateri);
                      onNavigateTab('materi');
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shrink-0 cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Buka Materi {recommendation.targetMateri}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {DIAGNOSTIC_QUESTIONS.map((q) => {
                    const isRight = adaptiveState.diagnosticAnswers[q.materiId];
                    return (
                      <div
                        key={q.materiId}
                        onClick={() => {
                          onSelectMateri(q.materiId);
                          onNavigateTab('materi');
                        }}
                        className={`p-3.5 rounded-xl border text-xs space-y-1.5 cursor-pointer transition-all hover:shadow-md ${
                          isRight
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/70'
                            : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/70'
                        }`}
                      >
                        <div className="flex items-center justify-between font-bold">
                          <span className="text-slate-900 dark:text-white">
                            Materi {q.materiId} · {q.topik}
                          </span>
                          <span
                            className={
                              isRight
                                ? 'text-emerald-700 dark:text-emerald-300'
                                : 'text-amber-700 dark:text-amber-300'
                            }
                          >
                            {isRight ? 'Siap' : 'Perlu Penguatan'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                          {q.umpanBalik}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Progress Tracker across 6 Sub-Materi */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Peta Progres Belajar Mandiri (Materi 2.1 – 2.6)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Progres tersimpan otomatis di perambanmu berdasarkan penyelesaian Tahap Memahami, Mengaplikasi, Merefleksi, dan Latihan.
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
            Rata-rata: {overallMastery}%
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {MATERI_LIST.map((m) => {
            const pct = computeMateriMasteryPercent(m.id, adaptiveState);
            const status = getMateriStatusLabel(m.id, adaptiveState);
            const prog = adaptiveState.materiProgress[m.id];

            const toneClass =
              status.tone === 'emerald'
                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                : status.tone === 'blue'
                ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                : status.tone === 'amber'
                ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400';

            return (
              <button
                key={m.id}
                onClick={() => {
                  onSelectMateri(m.id);
                  onNavigateTab('materi');
                }}
                className="text-left p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 transition-all cursor-pointer space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">
                    {m.id}
                  </span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${toneClass}`}>
                    {status.label}
                  </span>
                </div>
                <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 truncate">
                  {m.title}
                </div>
                <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400">
                  <span>
                    {prog.memahamiDone ? 'M1✓' : 'M1·'} {prog.mengaplikasiDone ? 'M2✓' : 'M2·'}{' '}
                    {prog.merefleksiDone ? 'M3✓' : 'M3·'}
                  </span>
                  <span className="font-bold text-slate-700 dark:text-slate-300">{pct}%</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 10 Menu Icons Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Menu Pembelajaran Interaktif
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Pilih modul materi 3-tahap, kuis indikator adaptif, battle coding, evaluasi akhir, atau panduan guru.
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 rounded-lg">
            10 Menu Aktif
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {menuCards.map((card) => {
            const Icon = card.icon;
            const isRecommended = card.materiId === recommendation.targetMateri;

            return (
              <div
                key={card.id}
                onClick={card.action}
                className={`group relative flex flex-col justify-between p-5 rounded-2xl bg-white dark:bg-slate-900 border transition-all duration-200 cursor-pointer hover:shadow-xl hover:-translate-y-1 ${
                  isRecommended
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-md'
                    : 'border-slate-200 dark:border-slate-800 hover:border-emerald-500 shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${card.accent} flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                      {isRecommended ? 'Disarankan' : card.tag}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    {card.subtitle}
                  </p>

                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3">
                    {card.desc}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-semibold">
                  <span className="text-emerald-600 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform">
                    Buka Halaman
                  </span>
                  <ArrowRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Storyboard & Alur Pembelajaran 1 Pertemuan (TPACK) */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <button
          onClick={() => setShowStoryboard((v) => !v)}
          className="w-full p-5 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Alur Pembelajaran 1 Pertemuan (Pendahuluan – Inti – Penutup) &amp; Peta TPACK
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Panduan runtut agar pengalaman belajar berkesadaran, bermakna, dan menggembirakan di kelas maupun mandiri.
              </p>
            </div>
          </div>
          {showStoryboard ? (
            <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
          )}
        </button>

        {showStoryboard && (
          <div className="p-5 pt-0 border-t border-slate-100 dark:border-slate-800 space-y-5 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <span className="text-[11px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                  1. Pendahuluan (15 Menit)
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Orientasi Berkesadaran &amp; Diagnostik
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Murid membaca apersepsi kontekstual, memahami tujuan pembelajaran &amp; indikator capaian, lalu mengerjakan Asesmen Diagnostik 6 soal untuk memetakan jalur belajar adaptif.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <span className="text-[11px] font-bold uppercase text-blue-600 dark:text-blue-400">
                  2. Kegiatan Inti (60 Menit)
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Eksplorasi 3 Tahap &amp; Battle Coding
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Pada sub-materi target, murid menuntaskan <strong>Tahap Memahami</strong> (konsep + cek cepat), <strong>Tahap Mengaplikasi</strong> (Lab Simulator 2.1–2.6 &amp; latihan berjenjang HOTS), serta penguatan kolaboratif via Kuis Adaptif / Battle Coding.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <span className="text-[11px] font-bold uppercase text-purple-600 dark:text-purple-400">
                  3. Penutup (15 Menit)
                </span>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Refleksi, Evaluasi &amp; Pengayaan
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Murid mengisi jurnal <strong>Tahap Merefleksi</strong> (mengunduh catatan belajar), mengerjakan Evaluasi Sumatif 36 menit pada akhir bab, dan mengakses pengayaan Ruang Murid.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
              <div className="font-bold text-emerald-800 dark:text-emerald-300">
                Keterpaduan 7 Domain TPACK dalam MPI Bab 2:
              </div>
              <p className="leading-relaxed">
                <strong>CK</strong> (materi resmi Bab 2 &amp; AI), <strong>PK</strong> (alur Memahami–Mengaplikasi–Merefleksi + diferensiasi profil), <strong>TK</strong> (simulator web interaktif tanpa instalasi, kuis &amp; leaderboard), <strong>PCK</strong> (umpan balik miskonsepsi per indikator &amp; branching remedial), <strong>TCK</strong> (visualisasi flowchart, array, Regresi Linear, Naive Bayes, debugger), <strong>TPK</strong> (Battle Coding kolaboratif &amp; kontrol belajar mandiri), membentuk ekosistem belajar terpadu <strong>TPACK</strong>.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Sumber Belajar Tambahan: Ruang Murid (Rumah Pendidikan) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Sumber Belajar Tambahan: Ruang Murid (Rumah Pendidikan)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kurasi tautan eksternal 7 jenis sumber belajar Kemendikdasmen sebagai pengayaan mandiri di luar lab utama.
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('profil')}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer self-start sm:self-auto"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Atur Tautan oleh Guru</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {adaptiveState.ruangMuridLinks.map((res) => {
            const Icon = RUANG_MURID_ICON_MAP[res.kategori] || BookOpen;
            return (
              <a
                key={res.id}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-500 transition-all flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded">
                      <Icon className="w-3.5 h-3.5" />
                      <span>{res.kategori}</span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {res.materiTerkait === 'Semua' ? 'Bab 2' : `M ${res.materiTerkait}`}
                    </span>
                  </div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 leading-snug">
                    {res.judul}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {res.deskripsi}
                  </p>
                </div>

                <div className="flex items-center justify-between text-[11px] font-semibold text-teal-600 dark:text-teal-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span>Buka Tautan Eksternal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </a>
            );
          })}
        </div>
      </section>

      {/* Quick Overview Summary / Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 mb-2 text-blue-600 dark:text-blue-400">
            <Layers className="w-5 h-5" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">6 Lab Simulator Interaktif</h4>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Eksplorasi langsung algoritma dasar, alur flowchart, array &amp; Machine Learning, pipeline teks, sintaks C/Python/Java, dan debugging 3 level.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 mb-2 text-emerald-600 dark:text-emerald-400">
            <HelpCircle className="w-5 h-5" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">38 Soal Kuis Adaptif</h4>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Menjangkau 19 indikator kompetensi siswa (2 soal per indikator) dilengkapi diagnosis miskonsepsi dan tombol kembali ke materi terkait.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3 mb-2 text-indigo-600 dark:text-indigo-400">
            <Clock className="w-5 h-5" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">Evaluasi Terstruktur 36 Menit</h4>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Terdiri dari Bagian A, B, C, dan D (30 soal, bobot 100), review pembahasan lengkap, analisis per materi, unduh rekap CSV/TXT &amp; Word .docx.
          </p>
        </div>
      </section>
    </div>
  );
};
