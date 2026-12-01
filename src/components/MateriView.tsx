import React, { useState, useEffect } from 'react';
import {
  AdaptiveLearningState,
  MateriItem,
  NavTab,
  ReflectionEntry,
  SubMateriId,
} from '../types';
import { MATERI_LIST } from '../data/materiData';
import { MathView } from './MathView';
import {
  computeMateriMasteryPercent,
  downloadReflectionNotes,
  getMateriStatusLabel,
} from '../utils/learningStore';
import { Lab21Algoritma } from './labs/Lab21Algoritma';
import { Lab22Flowchart } from './labs/Lab22Flowchart';
import { Lab23Terstruktur } from './labs/Lab23Terstruktur';
import { Lab24PemrogramanTeks } from './labs/Lab24PemrogramanTeks';
import { Lab25Sintaks } from './labs/Lab25Sintaks';
import { Lab26Debugging } from './labs/Lab26Debugging';
import {
  BookOpen,
  Target,
  CheckCircle2,
  Code,
  HelpCircle,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Layers,
  Lightbulb,
  FlaskConical,
  MessageSquareHeart,
  Download,
  Save,
  Compass,
  Award,
  ArrowRight,
  Globe,
  Cpu,
} from 'lucide-react';

interface MateriViewProps {
  activeMateriId: SubMateriId;
  setActiveMateriId: (id: SubMateriId) => void;
  adaptiveState: AdaptiveLearningState;
  onUpdateState: (updater: (prev: AdaptiveLearningState) => AdaptiveLearningState) => void;
  onNavigateTab: (tab: NavTab) => void;
}

type DeepLearningStage = 'memahami' | 'mengaplikasi' | 'merefleksi';

export const MateriView: React.FC<MateriViewProps> = ({
  activeMateriId,
  setActiveMateriId,
  adaptiveState,
  onUpdateState,
  onNavigateTab,
}) => {
  const currentMateri: MateriItem = MATERI_LIST.find((m) => m.id === activeMateriId) || MATERI_LIST[0];

  const [stage, setStage] = useState<DeepLearningStage>('memahami');
  const [showPemantikHint, setShowPemantikHint] = useState(false);
  const [conceptChoice, setConceptChoice] = useState<number | null>(null);
  const [expandedSegment, setExpandedSegment] = useState<number>(0);

  // Latihan soal state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showPembahasan, setShowPembahasan] = useState<Record<number, boolean>>({});
  const [levelFilter, setLevelFilter] = useState<'Semua' | 'Dasar' | 'Menengah' | 'Lanjut'>('Semua');

  // Reflection state synced with saved state when activeMateriId changes
  const savedReflection = adaptiveState.reflections[currentMateri.id];
  const [refKonsep, setRefKonsep] = useState(savedReflection?.konsepDipahami ?? '');
  const [refSulit, setRefSulit] = useState(savedReflection?.bagianSulit ?? '');
  const [refNyata, setRefNyata] = useState(savedReflection?.penerapanNyata ?? '');
  const [refStrategi, setRefStrategi] = useState(savedReflection?.strategiBelajar ?? '');
  const [refRating, setRefRating] = useState<number>(savedReflection?.tingkatPemahaman ?? 3);
  const [refKesimpulan, setRefKesimpulan] = useState(savedReflection?.kesimpulan ?? '');
  const [refSavedBanner, setRefSavedBanner] = useState(false);

  useEffect(() => {
    const ref = adaptiveState.reflections[currentMateri.id];
    setRefKonsep(ref?.konsepDipahami ?? '');
    setRefSulit(ref?.bagianSulit ?? '');
    setRefNyata(ref?.penerapanNyata ?? '');
    setRefStrategi(ref?.strategiBelajar ?? '');
    setRefRating(ref?.tingkatPemahaman ?? 3);
    setRefKesimpulan(ref?.kesimpulan ?? '');
    setRefSavedBanner(false);
    setConceptChoice(null);
    setShowPemantikHint(false);
    setExpandedSegment(0);
    setSelectedAnswers({});
    setShowPembahasan({});
  }, [currentMateri.id]);

  const progress = adaptiveState.materiProgress[currentMateri.id];
  const masteryPct = computeMateriMasteryPercent(
    currentMateri.id,
    adaptiveState,
    currentMateri.latihanSoal.length
  );
  const statusBadge = getMateriStatusLabel(currentMateri.id, adaptiveState);

  const markMemahamiDone = () => {
    if (progress.memahamiDone) return;
    onUpdateState((prev) => ({
      ...prev,
      materiProgress: {
        ...prev.materiProgress,
        [currentMateri.id]: {
          ...prev.materiProgress[currentMateri.id],
          memahamiDone: true,
        },
      },
    }));
  };

  const markMengaplikasiDone = () => {
    if (progress.mengaplikasiDone) return;
    onUpdateState((prev) => ({
      ...prev,
      materiProgress: {
        ...prev.materiProgress,
        [currentMateri.id]: {
          ...prev.materiProgress[currentMateri.id],
          mengaplikasiDone: true,
        },
      },
    }));
  };

  const handleConceptCheck = (optIdx: number) => {
    setConceptChoice(optIdx);
    if (optIdx === currentMateri.conceptCheck.kunci) {
      markMemahamiDone();
    }
  };

  const handleSelectAnswer = (soalId: number, index: number, kunci: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [soalId]: index }));
    const isCorrect = index === kunci;
    onUpdateState((prev) => {
      const cur = prev.materiProgress[currentMateri.id];
      const benarSet = new Set(cur.latihanBenarIds);
      const salahSet = new Set(cur.latihanSalahIds);
      if (isCorrect) {
        benarSet.add(soalId);
        salahSet.delete(soalId);
      } else if (!benarSet.has(soalId)) {
        salahSet.add(soalId);
      }
      return {
        ...prev,
        materiProgress: {
          ...prev.materiProgress,
          [currentMateri.id]: {
            ...cur,
            latihanBenarIds: Array.from(benarSet),
            latihanSalahIds: Array.from(salahSet),
          },
        },
      };
    });
  };

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: ReflectionEntry = {
      materiId: currentMateri.id,
      konsepDipahami: refKonsep,
      bagianSulit: refSulit,
      penerapanNyata: refNyata,
      strategiBelajar: refStrategi,
      tingkatPemahaman: refRating,
      kesimpulan: refKesimpulan,
      updatedAt: new Date().toLocaleString('id-ID'),
    };
    onUpdateState((prev) => ({
      ...prev,
      reflections: {
        ...prev.reflections,
        [currentMateri.id]: entry,
      },
      materiProgress: {
        ...prev.materiProgress,
        [currentMateri.id]: {
          ...prev.materiProgress[currentMateri.id],
          merefleksiDone: true,
        },
      },
    }));
    setRefSavedBanner(true);
  };

  const currentIndex = MATERI_LIST.findIndex((m) => m.id === currentMateri.id);
  const prevMateri = currentIndex > 0 ? MATERI_LIST[currentIndex - 1] : null;
  const nextMateri = currentIndex < MATERI_LIST.length - 1 ? MATERI_LIST[currentIndex + 1] : null;

  const filteredLatihan =
    levelFilter === 'Semua'
      ? currentMateri.latihanSoal
      : currentMateri.latihanSoal.filter((s) => s.level === levelFilter);

  const needsRemediation =
    (adaptiveState.diagnosticCompleted && !adaptiveState.diagnosticAnswers[currentMateri.id]) ||
    progress.latihanSalahIds.length > progress.latihanBenarIds.length ||
    refRating <= 2;

  return (
    <div className="space-y-6 pb-16">
      {/* Header Control Bar + Constructive Alignment Mastery */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              <Layers className="w-4 h-4" />
              <span>MPI PEMBELAJARAN MENDALAM · BAB 2</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  statusBadge.tone === 'emerald'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    : statusBadge.tone === 'blue'
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                    : statusBadge.tone === 'amber'
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {statusBadge.label} ({masteryPct}%)
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {currentMateri.code}: {currentMateri.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {currentMateri.subtitle}
            </p>
          </div>

          <div className="shrink-0">
            <label htmlFor="materi-select" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Navigasi Non-Linear (Pilih Materi):
            </label>
            <select
              id="materi-select"
              value={activeMateriId}
              onChange={(e) => {
                setActiveMateriId(e.target.value as SubMateriId);
                setStage('memahami');
              }}
              className="w-full sm:w-64 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none cursor-pointer"
            >
              {MATERI_LIST.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.code}: {item.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Adaptive Progress Meter */}
        <div className="space-y-1.5">
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
              style={{ width: `${masteryPct}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 gap-2">
            <span>
              Jejak Belajar: {progress.memahamiDone ? '✓ Memahami' : '○ Memahami'} ·{' '}
              {progress.mengaplikasiDone ? '✓ Lab Aplikasi' : '○ Lab Aplikasi'} ·{' '}
              {progress.latihanBenarIds.length}/{currentMateri.latihanSoal.length} Latihan ·{' '}
              {progress.merefleksiDone ? '✓ Refleksi' : '○ Refleksi'}
            </span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              Profil Adaptif: {adaptiveState.learnerProfile}
            </span>
          </div>
        </div>
      </div>

      {/* Adaptive Remedial / Challenge Banner */}
      {needsRemediation ? (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-800 flex items-start gap-3 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
          <Compass className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Arahan Jalur Adaptif (Penguatan Konsep):</strong> Sistem mendeteksi bagian ini masih memerlukan pemantapan konsep dasar. Mulailah dari <strong>Tahap 1 (Memahami)</strong>, selesaikan simulasi pada <strong>Tahap 2 (Mengaplikasi)</strong>, lalu kerjakan latihan mulai level <strong>Dasar</strong>.
          </div>
        </div>
      ) : (
        masteryPct >= 75 && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-300 dark:border-emerald-800 flex items-start gap-3 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200">
            <Award className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong>Siap Tantangan Lanjut!</strong> Kamu sudah menunjukkan penguasaan baik pada {currentMateri.code}. Coba latihan berlabel <strong>Lanjut (HOTS C4–C6)</strong> atau lanjutkan ke Kuis Adaptif.
            </div>
          </div>
        )
      )}

      {/* Tujuan & Indikator (Constructive Alignment Card) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-gradient-to-br from-emerald-50 to-teal-50/30 dark:from-emerald-950/40 dark:to-slate-900 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-sm sm:text-base mb-2">
            <Target className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h2>Tujuan Pembelajaran (Berkesadaran)</h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
            {currentMateri.tujuan}
          </p>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm sm:text-base mb-2">
            <CheckCircle2 className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <h2>Indikator Ketercapaian Kompetensi</h2>
          </div>
          <ul className="space-y-1.5">
            {currentMateri.indikator.map((ind, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                <span>{ind}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* 3-STAGE DEEP LEARNING STEPPER */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl">
        {[
          {
            id: 'memahami' as const,
            num: 'Tahap 1',
            label: 'MEMAHAMI',
            sub: 'Konsep & Pemantik',
            done: progress.memahamiDone,
            icon: BookOpen,
          },
          {
            id: 'mengaplikasi' as const,
            num: 'Tahap 2',
            label: 'MENGAPLIKASI',
            sub: 'Lab Simulasi & Latihan',
            done: progress.mengaplikasiDone,
            icon: FlaskConical,
          },
          {
            id: 'merefleksi' as const,
            num: 'Tahap 3',
            label: 'MEREFLEKSI',
            sub: 'Jurnal & Evaluasi Diri',
            done: progress.merefleksiDone,
            icon: MessageSquareHeart,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = stage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStage(tab.id)}
              className={`p-3 rounded-xl text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                active
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-md ring-1 ring-emerald-500/40'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-900/50'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  active
                    ? 'bg-emerald-600 text-white'
                    : tab.done
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {tab.num} {tab.done ? '✓' : ''}
                </span>
                <span className="block text-xs sm:text-sm font-extrabold truncate">{tab.label}</span>
                <span className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {tab.sub}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* =================================================================== */}
      {/* TAHAP 1: MEMAHAMI                                                   */}
      {/* =================================================================== */}
      {stage === 'memahami' && (
        <div className="space-y-6">
          {/* Pertanyaan Pemantik (Bermakna) */}
          <section className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-amber-50 via-orange-50/40 to-white dark:from-amber-950/30 dark:via-slate-900 dark:to-slate-900 border border-amber-200 dark:border-amber-800/60 space-y-3">
            <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-sm">
              <Lightbulb className="w-5 h-5 text-amber-500" />
              <span>1. Pertanyaan Pemantik (Konteks Dunia Nyata)</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {currentMateri.pemantik.konteks}
            </p>
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              &ldquo;{currentMateri.pemantik.pertanyaan}&rdquo;
            </div>
            <button
              type="button"
              onClick={() => setShowPemantikHint(!showPemantikHint)}
              className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
            >
              {showPemantikHint ? 'Sembunyikan Petunjuk Berpikir' : 'Lihat Petunjuk Berpikir →'}
            </button>
            {showPemantikHint && (
              <p className="text-xs text-slate-600 dark:text-slate-300 bg-amber-100/50 dark:bg-amber-950/50 p-3 rounded-xl">
                {currentMateri.pemantik.petunjukBerpikir}
              </p>
            )}
          </section>

          {/* Segmented Materials (Cognitive Load Control: step-by-step cards) */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base sm:text-lg">
                <BookOpen className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h2>2. Segmen Materi Bertahap (Segmenting &amp; Signaling)</h2>
              </div>
              <span className="text-xs text-slate-500">
                Klik setiap segmen untuk membuka detail secara bertahap
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed italic">
              <MathView text={currentMateri.materiContent.ringkasan} />
            </div>

            <div className="space-y-3">
              {currentMateri.materiContent.subSections.map((sec, idx) => {
                const isOpen = expandedSegment === idx;
                return (
                  <div
                    key={idx}
                    className={`rounded-2xl border transition-all ${
                      isOpen
                        ? 'border-emerald-400 dark:border-emerald-700 bg-white dark:bg-slate-900 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedSegment(isOpen ? -1 : idx)}
                      className="w-full text-left px-5 py-4 flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                          {sec.title}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                        {isOpen ? 'Tutup' : 'Pelajari'}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 space-y-4 border-t border-slate-100 dark:border-slate-800">
                        <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                          <MathView text={sec.content} />
                        </div>

                        {sec.tableData && (
                          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
                            <table className="w-full text-xs text-left">
                              <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
                                <tr>
                                  {sec.tableData.headers.map((h, hIdx) => (
                                    <th key={hIdx} className="px-4 py-2.5">
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-600 dark:text-slate-300">
                                {sec.tableData.rows.map((row, rIdx) => (
                                  <tr key={rIdx}>
                                    {row.map((cell, cIdx) => (
                                      <td key={cIdx} className="px-4 py-2.5 leading-relaxed">
                                        <MathView text={cell} />
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        {sec.codeSnippet && (
                          <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-200">
                            <div className="px-4 py-1.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-[11px] text-slate-400 font-mono">
                              <div className="flex items-center gap-2">
                                <Code className="w-3.5 h-3.5 text-emerald-400" />
                                <span>{sec.codeLanguage?.toUpperCase() || 'CODE'}</span>
                              </div>
                              <span>Contoh Sintaks Buku Teks</span>
                            </div>
                            <pre className="p-4 text-xs font-mono overflow-x-auto leading-relaxed text-emerald-300">
                              <code>{sec.codeSnippet}</code>
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Penerapan Kehidupan Sehari-hari vs Dunia Pemrograman */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Globe className="w-4 h-4 text-teal-600" />
                <span>3A. Penerapan di Kehidupan Nyata</span>
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {currentMateri.penerapanNyata.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-teal-500 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-blue-600" />
                <span>3B. Penerapan di Dunia Pemrograman</span>
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {currentMateri.penerapanPemrograman.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-blue-500 font-bold">•</span>
                    <span><MathView text={item} /></span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Mid-Material Concept Check (Cek Pemahaman Cepat) */}
          <section className="p-5 sm:p-6 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm sm:text-base font-bold text-emerald-900 dark:text-emerald-200">
                4. Pemeriksaan Pemahaman Tengah Materi (Cek Cepat)
              </h3>
              {progress.memahamiDone && (
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  ✓ Tahap Memahami Tuntas
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
              <MathView text={currentMateri.conceptCheck.pertanyaan} />
            </p>
            <div className="space-y-2">
              {currentMateri.conceptCheck.pilihan.map((opt, idx) => {
                const chosen = conceptChoice === idx;
                const isRight = idx === currentMateri.conceptCheck.kunci;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleConceptCheck(idx)}
                    className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm cursor-pointer transition-colors ${
                      conceptChoice !== null
                        ? isRight
                          ? 'bg-emerald-100 dark:bg-emerald-950 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold'
                          : chosen
                          ? 'bg-rose-100 dark:bg-rose-950 border-rose-400 text-rose-900 dark:text-rose-200'
                          : 'bg-white/70 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 opacity-70'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    <MathView text={opt} />
                  </button>
                );
              })}
            </div>
            {conceptChoice !== null && (
              <div
                className={`p-3 rounded-xl text-xs font-medium ${
                  conceptChoice === currentMateri.conceptCheck.kunci
                    ? 'bg-emerald-100/80 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-200'
                    : 'bg-rose-100/80 dark:bg-rose-900/40 text-rose-900 dark:text-rose-200'
                }`}
              >
                {conceptChoice === currentMateri.conceptCheck.kunci
                  ? currentMateri.conceptCheck.umpanBalikBenar
                  : currentMateri.conceptCheck.umpanBalikSalah}
              </div>
            )}
          </section>

          {/* Rangkuman Interaktif + Next Stage CTA */}
          <section className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              5. Rangkuman Inti Konsep {currentMateri.code}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {currentMateri.rangkumanPoin.map((poin, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700 dark:text-slate-200 leading-relaxed">
                    <MathView text={poin} />
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  markMemahamiDone();
                  setStage('mengaplikasi');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow cursor-pointer"
              >
                <span>Lanjut ke Tahap 2: Lab Aplikasi &amp; Latihan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAHAP 2: MENGAPLIKASI (Interactive Lab + Adaptive Tiered Exercises) */}
      {/* =================================================================== */}
      {stage === 'mengaplikasi' && (
        <div className="space-y-8">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FlaskConical className="w-5 h-5 text-emerald-600" />
                  <span>Laboratorium Praktik Interaktif ({currentMateri.code})</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ubah parameter, susun alur, atau uji debugging secara langsung untuk membangun pemahaman bermakna.
                </p>
              </div>
              {progress.mengaplikasiDone && (
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 shrink-0">
                  ✓ Eksplorasi Lab Tercatat
                </span>
              )}
            </div>

            {currentMateri.id === '2.1' && <Lab21Algoritma onComplete={markMengaplikasiDone} />}
            {currentMateri.id === '2.2' && <Lab22Flowchart onComplete={markMengaplikasiDone} />}
            {currentMateri.id === '2.3' && <Lab23Terstruktur onComplete={markMengaplikasiDone} />}
            {currentMateri.id === '2.4' && <Lab24PemrogramanTeks onComplete={markMengaplikasiDone} />}
            {currentMateri.id === '2.5' && <Lab25Sintaks onComplete={markMengaplikasiDone} />}
            {currentMateri.id === '2.6' && <Lab26Debugging onComplete={markMengaplikasiDone} />}
          </section>

          {/* Latihan Soal Bertingkat (Dasar, Menengah, Lanjut - Literasi, Numerasi, HOTS) */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base sm:text-lg">
                <HelpCircle className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <h2>Latihan Adaptif Bertingkat (Literasi, Numerasi &amp; HOTS)</h2>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['Semua', 'Dasar', 'Menengah', 'Lanjut'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      levelFilter === lvl
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              {filteredLatihan.map((soalItem, index) => {
                const userChoice = selectedAnswers[soalItem.id];
                const isRevealed = showPembahasan[soalItem.id];
                const isAnswered = userChoice !== undefined;
                const isCorrect = userChoice === soalItem.kunci;

                return (
                  <div
                    key={soalItem.id}
                    className="p-5 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                          Latihan #{index + 1} · Level {soalItem.level}
                        </span>
                        {soalItem.kompetensi.map((k) => (
                          <span
                            key={k}
                            className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold"
                          >
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
                      <MathView text={soalItem.soal} />
                    </div>

                    <div className="space-y-2">
                      {soalItem.pilihan.map((pilihan, pIdx) => {
                        const huruf = String.fromCharCode(65 + pIdx);
                        const isSelected = userChoice === pIdx;
                        let style =
                          'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-400';

                        if (isAnswered) {
                          if (pIdx === soalItem.kunci) {
                            style =
                              'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-semibold';
                          } else if (isSelected && !isCorrect) {
                            style =
                              'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-800 dark:text-rose-200';
                          }
                        }

                        return (
                          <button
                            key={pIdx}
                            type="button"
                            onClick={() => handleSelectAnswer(soalItem.id, pIdx, soalItem.kunci)}
                            className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-3 transition-colors cursor-pointer ${style}`}
                          >
                            <span className="font-bold text-slate-400 shrink-0">{huruf}.</span>
                            <span className="leading-relaxed">
                              <MathView text={pilihan} />
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && !isCorrect && soalItem.feedbackSalah && (
                      <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
                        <strong>Feedback Diagnostik:</strong> <MathView text={soalItem.feedbackSalah} />
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setShowPembahasan((prev) => ({
                            ...prev,
                            [soalItem.id]: !prev[soalItem.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900 cursor-pointer"
                      >
                        {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span>{isRevealed ? 'Tutup Pembahasan' : 'Lihat Pembahasan Lengkap'}</span>
                      </button>

                      {isAnswered && (
                        <span
                          className={`text-xs font-bold ${
                            isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                          }`}
                        >
                          {isCorrect
                            ? '✓ Benar!'
                            : `✗ Belum Tepat (Coba analisis petunjuk atau buka pembahasan)`}
                        </span>
                      )}
                    </div>

                    {isRevealed && (
                      <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-1">
                        <div className="font-bold text-emerald-800 dark:text-emerald-300">
                          Kunci: {String.fromCharCode(65 + soalItem.kunci)}
                        </div>
                        <div className="leading-relaxed">
                          <MathView text={soalItem.pembahasan} />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setStage('merefleksi');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow cursor-pointer"
              >
                <span>Lanjut ke Tahap 3: Refleksi Mendalam</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAHAP 3: MEREFLEKSI (7 Reflection Elements + Local Save + Download) */}
      {/* =================================================================== */}
      {stage === 'merefleksi' && (
        <form
          onSubmit={handleSaveReflection}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquareHeart className="w-5 h-5 text-emerald-600" />
                <span>Jurnal Refleksi Belajar Mandiri ({currentMateri.code})</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Catat pemahamanmu sendiri untuk membangun kesadaran belajar. Jawaban tersimpan di browser dan dapat diunduh sebagai catatan pribadi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => downloadReflectionNotes(adaptiveState.reflections)}
              className="px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Unduh Catatan Belajar (.txt)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                1. Konsep apa yang paling kamu pahami dari {currentMateri.title}?
              </label>
              <textarea
                rows={3}
                value={refKonsep}
                onChange={(e) => setRefKonsep(e.target.value)}
                placeholder="Contoh: Saya paling paham cara memisahkan Input, Proses, dan Output sebelum koding..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                2. Bagian mana yang masih terasa sulit atau membingungkan?
              </label>
              <textarea
                rows={3}
                value={refSulit}
                onChange={(e) => setRefSulit(e.target.value)}
                placeholder="Contoh: Saya masih sering tertukar antara indeks array dimulai dari 0 dan 1..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                3. Bagaimana contoh penerapan materi ini dalam keseharianmu?
              </label>
              <textarea
                rows={3}
                value={refNyata}
                onChange={(e) => setRefNyata(e.target.value)}
                placeholder="Contoh: Mengatur alur antrean atau memilih jalur alternatif berangkat sekolah..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                4. Strategi apa yang membantumu memecahkan soal / simulasi tadi?
              </label>
              <textarea
                rows={3}
                value={refStrategi}
                onChange={(e) => setRefStrategi(e.target.value)}
                placeholder="Contoh: Menelusuri alur langkah per langkah dengan angka contoh (dry run)..."
                className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
            <label className="block text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
              5. Penilaian Diri: Seberapa paham kamu terhadap {currentMateri.code}? ({refRating}/5)
            </label>
            <div className="flex flex-wrap gap-2">
              {[
                { val: 1, text: '1 · Masih Bingung' },
                { val: 2, text: '2 · Perlu Mengulang' },
                { val: 3, text: '3 · Cukup Paham' },
                { val: 4, text: '4 · Paham Baik' },
                { val: 5, text: '5 · Sangat Menguasai' },
              ].map((r) => (
                <button
                  key={r.val}
                  type="button"
                  onClick={() => setRefRating(r.val)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                    refRating === r.val
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {r.text}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              6. Kesimpulan Pribadi / Catatan Belajar:
            </label>
            <textarea
              rows={2}
              value={refKesimpulan}
              onChange={(e) => setRefKesimpulan(e.target.value)}
              placeholder="Tuliskan inti pelajaran yang ingin kamu ingat saat ujian nanti..."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs sm:text-sm"
            />
          </div>

          {/* 7. Rekomendasi Tindak Lanjut Otomatis */}
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm space-y-2">
            <strong className="block text-emerald-800 dark:text-emerald-300">
              7. Rekomendasi Tindak Lanjut Sistem Adaptif:
            </strong>
            <p className="text-slate-700 dark:text-slate-300">
              {refRating <= 2 || progress.latihanSalahIds.length > progress.latihanBenarIds.length
                ? `Berdasarkan penilaian dirimu (${refRating}/5) dan hasil latihan, disarankan membuka kembali Tahap 1 (Memahami) & mencoba ulang simulasi pada Tahap 2 sebelum beralih ke materi berikutnya.`
                : `Pemahamanmu pada ${currentMateri.code} sudah solid (${refRating}/5). Lanjutkan ke Kuis Adaptif Indikator untuk menguji konsistensi atau jelajahi sub-materi berikutnya!`}
            </p>
          </div>

          {refSavedBanner && (
            <div className="p-3 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Refleksi berhasil disimpan ke catatan belajar browser!</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Catatan Refleksi</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('kuis')}
              className="px-5 py-2.5 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-xs sm:text-sm font-bold cursor-pointer"
            >
              Uji Diri di Kuis Adaptif (38 Soal) →
            </button>
          </div>
        </form>
      )}

      {/* Prev / Next Materi Navigation Footer */}
      <div className="flex items-center justify-between pt-4">
        {prevMateri ? (
          <button
            type="button"
            onClick={() => {
              setActiveMateriId(prevMateri.id);
              setStage('memahami');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-500 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <div className="text-left">
              <span className="block text-[10px] text-slate-400">Sebelumnya</span>
              <span>
                {prevMateri.code}: {prevMateri.title}
              </span>
            </div>
          </button>
        ) : (
          <div />
        )}

        {nextMateri && (
          <button
            type="button"
            onClick={() => {
              setActiveMateriId(nextMateri.id);
              setStage('memahami');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-500 shadow-md transition-colors cursor-pointer"
          >
            <div className="text-right">
              <span className="block text-[10px] text-emerald-200">Selanjutnya</span>
              <span>
                {nextMateri.code}: {nextMateri.title}
              </span>
            </div>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
