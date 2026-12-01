import React, { useState } from 'react';
import {
  AdaptiveLearningState,
  LearnerProfileLevel,
  NavTab,
  RuangMuridResource,
  SubMateriId,
} from '../types';
import { DEFAULT_RUANG_MURID_LINKS } from '../utils/learningStore';
import { INDIKATOR_META_LIST } from '../data/kuisData';
import teacherAvatarImg from '../assets/images/teacher_avatar_1791197748746.jpg';
import {
  ExternalLink,
  BookOpen,
  School,
  Sparkles,
  GraduationCap,
  Compass,
  Layers,
  Users,
  Link2,
  CheckCircle2,
  RotateCcw,
  Info,
  Play,
  ClipboardCheck,
  ShieldAlert,
} from 'lucide-react';

interface ProfilGuruViewProps {
  adaptiveState: AdaptiveLearningState;
  onUpdateState: (updater: (prev: AdaptiveLearningState) => AdaptiveLearningState) => void;
  onNavigateTab: (tab: NavTab) => void;
  onSelectMateri: (id: SubMateriId) => void;
}

type GuideTab = 'panduan' | 'alignment' | 'skenario' | 'ruang-murid';

const ALIGNMENT_MATRIX = [
  {
    materi: '2.1 Algoritma Dasar',
    tujuan: 'Memahami, mengingat, dan menerapkan konsep serta bentuk algoritma dasar.',
    indikator: '2.1.a (Konsep & Ciri), 2.1.b (Narasi, Pseudocode, IPO, Flowchart)',
    lab: 'Lab 2.1: Susun Langkah Drag & Drop AP-K10-02/03 & Simulasi IPO',
    asesmen: 'Kuis 2.1 (4 soal), Evaluasi A#1-2, C#1-2, D#1',
    hots: 'Literasi, HOTS C4–C5',
  },
  {
    materi: '2.2 Flowchart & Logika',
    tujuan: 'Memahami dan menerapkan logika Sequence, Selection, dan Iteration dalam flowchart.',
    indikator: '2.2.a (Simbol ISO), 2.2.b (Sequence), 2.2.c (Selection), 2.2.d (Iteration)',
    lab: 'Lab 2.2: Pencocok Simbol, Susun Alur & Simulator Trace Kondisi',
    asesmen: 'Kuis 2.2 (8 soal), Evaluasi A#3-4, B#1, C#3-4, D#1',
    hots: 'Numerasi, HOTS C4',
  },
  {
    materi: '2.3 Terstruktur & AI',
    tujuan: 'Menerapkan array, nested control, searching, sorting, rule-based, dan dasar ML.',
    indikator: '2.3.a (Array), 2.3.b (Nested), 2.3.c (Searching), 2.3.d (Sorting), 2.3.e (Rule-Based), 2.3.f (ML)',
    lab: 'Lab 2.3: 7 Modul (Array, Nested If/Loop, Binary Search, Sorting, Regresi & Naive Bayes)',
    asesmen: 'Kuis 2.3 (12 soal), Evaluasi A#5-7, B#2-3, C#5-7, D#2-3',
    hots: 'Numerasi, Literasi Data, HOTS C4–C6',
  },
  {
    materi: '2.4 Pemrograman Teks',
    tujuan: 'Memahami siklus kerja pemrograman teks serta perangkat Colab & OnlineGDB.',
    indikator: '2.4.a (4 Tahapan), 2.4.b (Visual vs Teks), 2.4.c (Colab & OnlineGDB)',
    lab: 'Lab 2.4: Simulator Pipeline 4 Tahap & Deteksi Injeksi Kesalahan',
    asesmen: 'Kuis 2.4 (6 soal), Evaluasi A#8, B#4, C#8, D#4',
    hots: 'Literasi Digital, HOTS C4',
  },
  {
    materi: '2.5 Sintaks Dasar',
    tujuan: 'Menerapkan sintaks dasar variabel, I/O, percabangan, dan loop di C, Python, Java.',
    indikator: '2.5.a (Bahasa C), 2.5.b (Python), 2.5.c (Java)',
    lab: 'Lab 2.5: Komparator 3 Bahasa, Prediksi Output, Lengkapi Kode & Spotter Java',
    asesmen: 'Kuis 2.5 (6 soal), Evaluasi A#9, B#4, C#9, D#4',
    hots: 'Numerasi, HOTS C4–C5',
  },
  {
    materi: '2.6 Debugging',
    tujuan: 'Menganalisis dan memperbaiki Syntax Error, Logic Error, dan Runtime Error.',
    indikator: '2.6.a (Jenis Error & Strategi Debugging)',
    lab: 'Lab 2.6: Lab Investigasi Bug 3 Level (Dasar, Menengah, Lanjut) Before/After',
    asesmen: 'Kuis 2.6 (2 soal), Evaluasi A#10, B#5, C#10, D#5',
    hots: 'HOTS C4–C6 (Evaluasi & Perbaikan)',
  },
];

export const ProfilGuruView: React.FC<ProfilGuruViewProps> = ({
  adaptiveState,
  onUpdateState,
  onNavigateTab,
  onSelectMateri,
}) => {
  const [activeGuideTab, setActiveGuideTab] = useState<GuideTab>('panduan');
  const [draftLinks, setDraftLinks] = useState<RuangMuridResource[]>(
    adaptiveState.ruangMuridLinks
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const handleLinkChange = (id: string, field: 'judul' | 'url' | 'deskripsi', value: string) => {
    setSavedNotice(false);
    setDraftLinks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleSaveRuangMurid = () => {
    onUpdateState((prev) => ({
      ...prev,
      ruangMuridLinks: draftLinks,
    }));
    setSavedNotice(true);
  };

  const handleResetRuangMurid = () => {
    setDraftLinks(DEFAULT_RUANG_MURID_LINKS);
    onUpdateState((prev) => ({
      ...prev,
      ruangMuridLinks: DEFAULT_RUANG_MURID_LINKS,
    }));
    setSavedNotice(true);
  };

  const handleSimulateProfile = (
    profile: LearnerProfileLevel,
    answers: Record<SubMateriId, boolean>,
    targetMateri: SubMateriId
  ) => {
    onUpdateState((prev) => ({
      ...prev,
      diagnosticCompleted: true,
      learnerProfile: profile,
      diagnosticAnswers: answers,
    }));
    onSelectMateri(targetMateri);
    onNavigateTab('materi');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16">
      {/* Main Profile Card */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow-xl overflow-hidden relative">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
          {/* Avatar Portrait */}
          <div className="relative shrink-0">
            <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden shadow-2xl border-4 border-emerald-500/30">
              <img
                src={teacherAvatarImg}
                alt="M. Faisal Abduh, M.Pd."
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-emerald-600 text-white p-2 rounded-xl shadow-lg">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>

          {/* Details */}
          <div className="space-y-4 text-center md:text-left grow">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-semibold mb-2">
                <School className="w-3.5 h-3.5" />
                <span>SMA Negeri 1 Kersana · Brebes, Jawa Tengah</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                M. FAISAL ABDUH, M.Pd.
              </h1>
              <p className="text-sm font-mono text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                NIP. 199104032020121014
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Guru Pengampu Mata Pelajaran <strong>Matematika</strong> dan{' '}
              <strong>Koding &amp; Kecerdasan Artifisial</strong> di SMA Negeri 1 Kersana.
              Berkomitmen menghadirkan pembelajaran komputasional berbasis TPACK yang mendalam,
              melatih cara berpikir kritis, analitis, logis, serta berdaya cipta dalam menyongsong
              era kecerdasan artifisial.
            </p>

            {/* External Link Button to CV */}
            <div className="pt-2">
              <a
                href="https://gurufa119.github.io/cv"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs sm:text-sm font-bold shadow-lg shadow-emerald-500/25 hover:from-emerald-500 hover:to-teal-500 transition-all hover:scale-105 active:scale-98 cursor-pointer"
              >
                <span>Kunjungi Tautan CV Pendidik</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <span className="block text-[11px] text-slate-400 mt-1.5">
                Tautan resmi portofolio dan riwayat profesional di https://gurufa119.github.io/cv
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights & Dedication Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400 font-bold text-base">
            <BookOpen className="w-5 h-5" />
            <h3>Fokus Pembelajaran Matematika &amp; Koding</h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Menghubungkan ketelitian logika matematika dengan algoritma komputasi modern. Melatih
            peserta didik Fase E agar mampu merancang algoritma, menyusun flowchart, menulis kode
            terstruktur, dan memahami model machine learning.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-3 text-teal-600 dark:text-teal-400 font-bold text-base">
            <Sparkles className="w-5 h-5" />
            <h3>Visi Edukasi Kecerdasan Artifisial</h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Membekali murid dengan etika koding dan ketahanan mental menghadapi eror (
            <em>learning from errors</em>). Memanfaatkan media interaktif, lab virtual browser,
            Google Colab, dan OnlineGDB untuk pengalaman belajar yang adaptif dan menyenangkan.
          </p>
        </div>
      </section>

      {/* PANDUAN GURU & PERANGKAT FASILITATOR TPACK */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Perangkat Fasilitator Pembelajaran Mendalam
              </span>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                Panduan Guru, Peta TPACK &amp; Pengaturan Sumber Belajar
              </h2>
            </div>
            <span className="text-xs font-semibold px-3 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 self-start sm:self-auto">
              19 Indikator · 6 Lab · Evaluasi A4
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveGuideTab('panduan')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeGuideTab === 'panduan'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Panduan Kelas &amp; Alur</span>
            </button>

            <button
              onClick={() => setActiveGuideTab('alignment')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeGuideTab === 'alignment'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Peta TPACK &amp; Alignment</span>
            </button>

            <button
              onClick={() => setActiveGuideTab('skenario')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeGuideTab === 'skenario'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>3 Skenario Uji Coba Murid</span>
            </button>

            <button
              onClick={() => setActiveGuideTab('ruang-murid')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                activeGuideTab === 'ruang-murid'
                  ? 'bg-emerald-600 text-white shadow'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Tautan Ruang Murid</span>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* TAB 1: PANDUAN KELAS */}
          {activeGuideTab === 'panduan' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                    Langkah 1 · Pendahuluan (15 Menit)
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Ajak murid membuka halaman <strong>HOME</strong>, membaca apersepsi kontekstual,
                    lalu mengerjakan <strong>Asesmen Diagnostik Awal (6 Soal)</strong> untuk
                    mengetahui profil kesiapan belajar masing-masing (Pemula / Menengah / Mahir).
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase">
                    Langkah 2 · Inti Pembelajaran (60 Menit)
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Murid membuka sub-materi target melalui alur 3 tahap:{' '}
                    <strong>Memahami</strong> (pemantik + konsep + cek cepat),{' '}
                    <strong>Mengaplikasi</strong> (praktik di Lab Interaktif 2.1–2.6 &amp; latihan
                    berjenjang), dan diskusi kelompok melalui <strong>Battle Coding</strong>.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase">
                    Langkah 3 · Penutup &amp; Evaluasi (15 Menit)
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Murid mengisi jurnal <strong>Merefleksi</strong> dan mengunduh catatan `.txt`.
                    Pada akhir bab, guru mengaktifkan <strong>Evaluasi 36 Menit</strong> dan meminta
                    murid mengunduh file Rekap Hasil (`.csv` / `.txt` / PDF) untuk dikumpulkan.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ClipboardCheck className="w-4 h-4 text-emerald-600" />
                  <span>Strategi Diferensiasi &amp; Tindak Lanjut Berdasarkan Profil Murid</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 space-y-1.5">
                    <div className="font-bold text-amber-800 dark:text-amber-300">
                      Profil Pemula (Diagnostik 0–2)
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      Dampingi menggunakan simulasi bertahap (Lab 2.1 IPO, Lab 2.2 simbol dasar),
                      arahkan ke soal level <strong>Dasar</strong>, dan aktifkan penguatan melalui
                      umpan balik miskonsepsi pada Kuis Adaptif.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/70 space-y-1.5">
                    <div className="font-bold text-blue-800 dark:text-blue-300">
                      Profil Menengah (Diagnostik 3–4)
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      Fokuskan pada topik yang belum tuntas di Lab 2.3 (Binary Search, Sorting, ML)
                      dan Lab 2.5 (Sintaks 3 Bahasa), lalu uji ketepatan via Kuis Level Menengah dan
                      Battle Coding Level 2.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 space-y-1.5">
                    <div className="font-bold text-emerald-800 dark:text-emerald-300">
                      Profil Mahir (Diagnostik 5–6)
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                      Berikan tantangan soal <strong>Lanjut (HOTS C5–C6)</strong>, Lab Debugging 2.6
                      Level Lanjut, Battle Coding Level 3, serta eksplorasi proyek lanjutan di Google
                      Colab melalui tautan Ruang Murid.
                    </p>
                  </div>
                </div>
              </div>

              {/* Transparent Static Hosting Architecture Notice */}
              <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-start gap-3 text-xs">
                <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <div className="space-y-1 text-slate-600 dark:text-slate-300">
                  <strong className="text-slate-900 dark:text-white block">
                    Catatan Teknis Pengumpulan Hasil Siswa (Static Web / GitHub Pages):
                  </strong>
                  <p className="leading-relaxed">
                    Website ini dirancang berjalan murni di sisi peramban siswa (static site tanpa
                    database server pusat) sehingga cepat dan dapat di-hosting gratis di GitHub
                    Pages. Progres belajar, refleksi, dan leaderboard tersimpan di{' '}
                    <code>localStorage</code> perangkat masing-masing. Untuk rekap nilai kelas,
                    siswa cukup menekan tombol <strong>Unduh Rekap Siswa (.csv / .txt)</strong> atau{' '}
                    <strong>Cetak Rapor (PDF)</strong> setelah menyelesaikan Evaluasi lalu
                    mengunggahnya ke Google Classroom / LMS sekolah.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PETA TPACK & CONSTRUCTIVE ALIGNMENT */}
          {activeGuideTab === 'alignment' && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                <strong className="text-emerald-800 dark:text-emerald-300 block">
                  Constructive Alignment &amp; Pemetaan 19 Indikator Kompetensi:
                </strong>
                <span>
                  Setiap Tujuan Pembelajaran selaras langsung dengan aktivitas Lab Interaktif, 38
                  soal Kuis Adaptif ({INDIKATOR_META_LIST.length} indikator × 2 soal), serta 30
                  butir soal Evaluasi Sumatif.
                </span>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                      <th className="p-3 font-bold border-b border-slate-200 dark:border-slate-700">
                        Sub-Materi
                      </th>
                      <th className="p-3 font-bold border-b border-slate-200 dark:border-slate-700">
                        Tujuan &amp; Indikator
                      </th>
                      <th className="p-3 font-bold border-b border-slate-200 dark:border-slate-700">
                        Aktivitas Lab MPI
                      </th>
                      <th className="p-3 font-bold border-b border-slate-200 dark:border-slate-700">
                        Pemetaan Asesmen &amp; HOTS
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {ALIGNMENT_MATRIX.map((row) => (
                      <tr key={row.materi} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="p-3 font-bold text-slate-900 dark:text-white align-top whitespace-nowrap">
                          {row.materi}
                        </td>
                        <td className="p-3 text-slate-600 dark:text-slate-300 align-top space-y-1">
                          <div className="font-semibold text-slate-800 dark:text-slate-200">
                            {row.tujuan}
                          </div>
                          <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                            Indikator: {row.indikator}
                          </div>
                        </td>
                        <td className="p-3 text-slate-600 dark:text-slate-300 align-top">
                          {row.lab}
                        </td>
                        <td className="p-3 text-slate-600 dark:text-slate-300 align-top space-y-1">
                          <div>{row.asesmen}</div>
                          <span className="inline-block px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold">
                            {row.hots}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: 3 SKENARIO UJI COBA PENGGUNA */}
          {activeGuideTab === 'skenario' && (
            <div className="space-y-4">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                Gunakan 3 skenario berikut untuk menguji kelancaran alur adaptif, branching remedial,
                dan tantangan lanjutan di kelas sebelum pembelajaran dimulai:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200">
                      Skenario 1 · Murid Pemula
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Skor Diagnostik Rendah (1/6 Benar)
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Murid hanya menguasai konsep 2.1, kesulitan pada 2.2–2.6. Sistem mengarahkan ke{' '}
                      <strong>Materi 2.2</strong> dengan banner penguatan bertahap, memprioritaskan
                      latihan level <strong>Dasar</strong> dan Lab Simbol Flowchart.
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      handleSimulateProfile(
                        'Pemula',
                        {
                          '2.1': true,
                          '2.2': false,
                          '2.3': false,
                          '2.4': false,
                          '2.5': false,
                          '2.6': false,
                        },
                        '2.2'
                      )
                    }
                    className="w-full py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Simulasikan Profil Pemula</span>
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                      Skenario 2 · Murid Menengah
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Skor Diagnostik Sedang (4/6 Benar)
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Murid menguasai 2.1, 2.2, 2.4, 2.5, tetapi perlu penguatan pada{' '}
                      <strong>Materi 2.3 (AI &amp; Searching/Sorting)</strong> dan 2.6. Rekomendasi
                      membuka Lab Virtual 2.3 &amp; Kuis Level Menengah.
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      handleSimulateProfile(
                        'Menengah',
                        {
                          '2.1': true,
                          '2.2': true,
                          '2.3': false,
                          '2.4': true,
                          '2.5': true,
                          '2.6': false,
                        },
                        '2.3'
                      )
                    }
                    className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Simulasikan Profil Menengah</span>
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200">
                      Skenario 3 · Murid Mahir
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Skor Diagnostik Tinggi (6/6 Benar)
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      Murid menguasai seluruh pemetaan konsep awal. Sistem menampilkan banner{' '}
                      <strong>Jalur Pengayaan HOTS (C5–C6)</strong>, mengarahkan ke Lab Debugging
                      2.6 Level Lanjut dan Battle Coding Level 3.
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      handleSimulateProfile(
                        'Mahir',
                        {
                          '2.1': true,
                          '2.2': true,
                          '2.3': true,
                          '2.4': true,
                          '2.5': true,
                          '2.6': true,
                        },
                        '2.6'
                      )
                    }
                    className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Simulasikan Profil Mahir</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: EDITOR TAUTAN RUANG MURID */}
          {activeGuideTab === 'ruang-murid' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                <span>
                  Fitur ini mengelola <strong>tautan eksternal kurasi guru</strong> menuju portal
                  Ruang Murid (Rumah Pendidikan Kemendikdasmen), Google Colab, atau buku teks
                  digital. Tidak ada integrasi API resmi langsung ke sistem internal Ruang Murid;
                  perubahan tautan disimpan secara lokal di peramban.
                </span>
              </div>

              <div className="space-y-3">
                {draftLinks.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-12 gap-3 items-start"
                  >
                    <div className="md:col-span-3 space-y-1">
                      <span className="inline-block text-[11px] font-bold text-teal-700 dark:text-teal-300 bg-teal-100 dark:bg-teal-950 px-2 py-0.5 rounded">
                        {item.kategori}
                      </span>
                      <div className="text-[11px] text-slate-400">
                        Materi: {item.materiTerkait}
                      </div>
                    </div>
                    <div className="md:col-span-4 space-y-1">
                      <label className="block text-[10px] font-bold uppercase text-slate-400">
                        Judul Sumber
                      </label>
                      <input
                        type="text"
                        value={item.judul}
                        onChange={(e) => handleLinkChange(item.id, 'judul', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200"
                      />
                    </div>
                    <div className="md:col-span-5 space-y-1">
                      <label className="block text-[10px] font-bold uppercase text-slate-400">
                        URL Tautan Eksternal
                      </label>
                      <input
                        type="url"
                        value={item.url}
                        onChange={(e) => handleLinkChange(item.id, 'url', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleResetRuangMurid}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset ke Tautan Default</span>
                </button>

                <div className="flex items-center gap-3">
                  {savedNotice && (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Tersimpan!</span>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveRuangMurid}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow cursor-pointer"
                  >
                    Simpan Pengaturan Tautan
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* School Information Footprint */}
      <section className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs text-slate-500 dark:text-slate-400 text-center space-y-1">
        <p className="font-semibold text-slate-700 dark:text-slate-300">
          SMA Negeri 1 Kersana · Jl. Raya Kersana - Cigedog, Kersana, Brebes, Jawa Tengah
        </p>
        <p>
          Media Pembelajaran Interaktif Bab 2 Algoritma dan Pemrograman Lanjut · Kurikulum Koding
          &amp; Kecerdasan Artifisial 2025
        </p>
      </section>
    </div>
  );
};
