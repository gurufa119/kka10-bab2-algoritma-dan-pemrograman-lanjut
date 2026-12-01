import React, { useState } from 'react';
import { INDIKATOR_META_LIST, KUIS_DATA } from '../data/kuisData';
import { AdaptiveLearningState, DifficultyLevel, NavTab, SubMateriId } from '../types';
import { MathView } from './MathView';
import {
  HelpCircle,
  CheckCircle,
  XCircle,
  RotateCcw,
  Check,
  Filter,
  BarChart3,
  BookOpen,
  RefreshCw,
  Compass,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface KuisViewProps {
  adaptiveState: AdaptiveLearningState;
  onUpdateState: (updater: (prev: AdaptiveLearningState) => AdaptiveLearningState) => void;
  onOpenMateri: (materiId: SubMateriId) => void;
  onNavigateTab: (tab: NavTab) => void;
}

const MATERI_LIST_IDS: SubMateriId[] = ['2.1', '2.2', '2.3', '2.4', '2.5', '2.6'];

export const KuisView: React.FC<KuisViewProps> = ({
  adaptiveState,
  onUpdateState,
  onOpenMateri,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [materiFilter, setMateriFilter] = useState<'all' | SubMateriId>('all');
  const [indikatorFilter, setIndikatorFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<'all' | DifficultyLevel>('all');
  const [showRecap, setShowRecap] = useState<boolean>(true);

  const visibleIndicators =
    materiFilter === 'all'
      ? INDIKATOR_META_LIST
      : INDIKATOR_META_LIST.filter((i) => i.materiId === materiFilter);

  const filteredQuestions = KUIS_DATA.filter((q) => {
    if (materiFilter !== 'all' && q.materiId !== materiFilter) return false;
    if (indikatorFilter !== 'all' && q.indikatorKode !== indikatorFilter) return false;
    if (levelFilter !== 'all' && q.level !== levelFilter) return false;
    return true;
  });

  const handleSelectOption = (soalId: number, optionIdx: number) => {
    if (selectedAnswers[soalId] !== undefined) return;

    const currentSoal = KUIS_DATA.find((q) => q.id === soalId);
    const isCorrect = Boolean(currentSoal && optionIdx === currentSoal.kunci);

    setSelectedAnswers((prev) => ({ ...prev, [soalId]: optionIdx }));

    onUpdateState((prev) => {
      const existing = prev.kuisMastery[soalId];
      return {
        ...prev,
        kuisMastery: {
          ...prev.kuisMastery,
          [soalId]: {
            answered: true,
            correct: isCorrect,
            retries: existing ? existing.retries : 0,
          },
        },
      };
    });

    if (isCorrect) {
      confetti({
        particleCount: 25,
        spread: 40,
        origin: { y: 0.7 },
      });
    }
  };

  const handleRetryQuestion = (soalId: number) => {
    setSelectedAnswers((prev) => {
      const copy = { ...prev };
      delete copy[soalId];
      return copy;
    });
    onUpdateState((prev) => {
      const existing = prev.kuisMastery[soalId];
      return {
        ...prev,
        kuisMastery: {
          ...prev.kuisMastery,
          [soalId]: {
            answered: false,
            correct: false,
            retries: (existing?.retries ?? 0) + 1,
          },
        },
      };
    });
  };

  const handleResetKuis = () => {
    if (window.confirm('Apakah Anda yakin ingin mengulang pengerjaan seluruh Kuis Adaptif?')) {
      setSelectedAnswers({});
      onUpdateState((prev) => ({
        ...prev,
        kuisMastery: {},
      }));
    }
  };

  // Compute statistics from adaptiveState.kuisMastery (persisted) merged with session selections
  const getIsAnswered = (id: number) =>
    selectedAnswers[id] !== undefined || adaptiveState.kuisMastery[id]?.answered;
  const getIsCorrect = (id: number) => {
    if (selectedAnswers[id] !== undefined) {
      const q = KUIS_DATA.find((item) => item.id === id);
      return Boolean(q && q.kunci === selectedAnswers[id]);
    }
    return Boolean(adaptiveState.kuisMastery[id]?.correct);
  };

  const totalAnswered = KUIS_DATA.filter((q) => getIsAnswered(q.id)).length;
  const correctCount = KUIS_DATA.filter((q) => getIsCorrect(q.id)).length;
  const wrongCount = totalAnswered - correctCount;

  // Material mastery breakdown
  const materiMasteryStats = MATERI_LIST_IDS.map((mId) => {
    const items = KUIS_DATA.filter((q) => q.materiId === mId);
    const done = items.filter((q) => getIsAnswered(q.id)).length;
    const correct = items.filter((q) => getIsCorrect(q.id)).length;
    const pct = items.length > 0 ? Math.round((correct / items.length) * 100) : 0;
    return { mId, total: items.length, done, correct, pct };
  });

  const weakMaterials = materiMasteryStats.filter((m) => m.done > 0 && m.pct < 70);

  return (
    <div className="space-y-6 pb-16">
      {/* Header Banner */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              <HelpCircle className="w-4 h-4" />
              <span>KUIS FORMATIF ADAPTIF · 38 SOAL (19 INDIKATOR × 2 SOAL)</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Kuis Diagnostik Indikator &amp; Tingkat Kesulitan
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Setiap pilihan memberi feedback diagnostik (alasan salah/benar), rekomendasi belajar ulang materi terkait, serta kesempatan mencoba kembali hingga tuntas.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/80 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700/80 shrink-0">
            <div className="text-center px-2">
              <span className="block text-[11px] text-slate-400">Terjawab</span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                {totalAnswered} / {KUIS_DATA.length}
              </span>
            </div>
            <div className="w-px h-8 bg-slate-200 dark:bg-slate-700" />
            <div className="text-center px-2">
              <span className="block text-[11px] text-emerald-600 dark:text-emerald-400">Benar</span>
              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {correctCount}
              </span>
            </div>
            <div className="w-px h-8 bg-slate-200 dark:bg-slate-700" />
            <div className="text-center px-2">
              <span className="block text-[11px] text-rose-500">Salah</span>
              <span className="text-sm font-bold text-rose-500 tabular-nums">
                {wrongCount}
              </span>
            </div>
            <button
              type="button"
              onClick={handleResetKuis}
              title="Reset Pengerjaan Kuis"
              className="p-2 ml-1 text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-white dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Visualisasi Penguasaan 6 Materi + Rekap Indikator */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
              <BarChart3 className="w-4 h-4 text-emerald-600" />
              <span>Visualisasi Penguasaan 6 Materi &amp; Rekap 19 Indikator</span>
            </div>
            <button
              type="button"
              onClick={() => setShowRecap(!showRecap)}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 cursor-pointer"
            >
              <span>{showRecap ? 'Sembunyikan' : 'Tampilkan'}</span>
              {showRecap ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {showRecap && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {materiMasteryStats.map((st) => (
                  <button
                    key={st.mId}
                    type="button"
                    onClick={() => {
                      setMateriFilter(st.mId);
                      setIndikatorFilter('all');
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      materiFilter === st.mId
                        ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold mb-1">
                      <span>Materi {st.mId}</span>
                      <span className="text-emerald-600 dark:text-emerald-400">{st.pct}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mb-1">
                      <div
                        className="h-full bg-emerald-500 transition-all"
                        style={{ width: `${st.pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-500">
                      {st.correct}/{st.total} soal tepat
                    </span>
                  </button>
                ))}
              </div>

              {/* 19 Indicator Pills Recap */}
              <div className="flex flex-wrap gap-1.5">
                {INDIKATOR_META_LIST.map((ind) => {
                  const qs = KUIS_DATA.filter((q) => q.indikatorKode === ind.kode);
                  const correctInInd = qs.filter((q) => getIsCorrect(q.id)).length;
                  const doneInInd = qs.filter((q) => getIsAnswered(q.id)).length;
                  const badgeStyle =
                    correctInInd === qs.length
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                      : doneInInd > 0
                      ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                      : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
                  return (
                    <button
                      key={ind.kode}
                      type="button"
                      title={ind.nama}
                      onClick={() => {
                        setMateriFilter(ind.materiId);
                        setIndikatorFilter(ind.kode);
                      }}
                      className={`px-2 py-1 rounded-lg border text-[11px] font-mono font-bold cursor-pointer ${badgeStyle}`}
                    >
                      {ind.kode} ({correctInInd}/{qs.length})
                    </button>
                  );
                })}
              </div>

              {/* Adaptive Re-study Recommendation Banner */}
              {weakMaterials.length > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200">
                    <Compass className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      <strong>Rekomendasi Adaptif:</strong> Materi{' '}
                      {weakMaterials.map((w) => w.mId).join(', ')} memiliki capaian di bawah 70%. Sebaiknya pelajari ulang sebelum melanjutkan level Lanjut.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenMateri(weakMaterials[0].mId)}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold cursor-pointer"
                  >
                    Pelajari Ulang Materi {weakMaterials[0].mId}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Multi-Filters: Materi, Indikator, Level Kesulitan */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="flex items-center gap-1.5 font-semibold text-slate-500 dark:text-slate-400 mb-1">
              <Filter className="w-3.5 h-3.5" />
              <span>Filter Materi:</span>
            </label>
            <select
              value={materiFilter}
              onChange={(e) => {
                setMateriFilter(e.target.value as 'all' | SubMateriId);
                setIndikatorFilter('all');
              }}
              className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <option value="all">Semua Materi (2.1 – 2.6 · 38 Soal)</option>
              {MATERI_LIST_IDS.map((id) => (
                <option key={id} value={id}>
                  Materi {id}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Filter Indikator (19 Indikator):
            </label>
            <select
              value={indikatorFilter}
              onChange={(e) => setIndikatorFilter(e.target.value)}
              className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <option value="all">Semua Indikator ({visibleIndicators.length})</option>
              {visibleIndicators.map((ind) => (
                <option key={ind.kode} value={ind.kode}>
                  [{ind.kode}] {ind.nama}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Level Kesulitan &amp; Kognitif:
            </label>
            <div className="flex gap-1.5">
              {(['all', 'Dasar', 'Menengah', 'Lanjut'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`flex-1 py-2 rounded-lg font-bold cursor-pointer border ${
                    levelFilter === lvl
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {lvl === 'all' ? 'Semua' : lvl}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Questions List */}
      <div className="space-y-5">
        {filteredQuestions.map((q) => {
          const userAnswer = selectedAnswers[q.id];
          const isAnswered = userAnswer !== undefined;
          const isCorrect = userAnswer === q.kunci;

          return (
            <div
              key={q.id}
              className={`p-6 rounded-2xl bg-white dark:bg-slate-900 border transition-all duration-200 ${
                isAnswered
                  ? isCorrect
                    ? 'border-emerald-400/80 dark:border-emerald-800/80 shadow-sm'
                    : 'border-rose-400/80 dark:border-rose-800/80 shadow-sm'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {/* Question Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-bold font-mono">
                    Soal #{q.id}
                  </span>
                  <span className="text-xs font-semibold text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded">
                    Indikator {q.indikatorKode} (Materi {q.materiId})
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    Level {q.level} · {q.kompetensi}
                  </span>
                </div>
                <span className="text-xs text-slate-400 italic">{q.indikatorNama}</span>
              </div>

              {/* Question Text */}
              <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed mb-4">
                <MathView text={q.soal} />
              </div>

              {/* Choices list */}
              <div className="space-y-2.5 mb-4">
                {q.pilihan.map((pilihan, pIdx) => {
                  const huruf = String.fromCharCode(65 + pIdx);
                  const isSelected = userAnswer === pIdx;

                  let optionClass =
                    'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-400 hover:bg-emerald-50/30';

                  if (isAnswered) {
                    if (pIdx === q.kunci) {
                      optionClass =
                        'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold';
                    } else if (isSelected && !isCorrect) {
                      optionClass =
                        'bg-rose-50 dark:bg-rose-950/60 border-rose-500 text-rose-900 dark:text-rose-200';
                    } else {
                      optionClass =
                        'opacity-60 bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={pIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(q.id, pIdx)}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm flex items-start gap-3 transition-all cursor-pointer ${optionClass}`}
                    >
                      <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                        {huruf}
                      </span>
                      <span className="leading-relaxed grow">
                        <MathView text={pilihan} />
                      </span>
                      {isAnswered && pIdx === q.kunci && <Check className="w-4 h-4 text-emerald-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Diagnostic Feedback & Branching Box */}
              {isAnswered && (
                <div
                  className={`p-4 rounded-xl text-xs sm:text-sm leading-relaxed border space-y-2.5 ${
                    isCorrect
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-slate-800 dark:text-slate-200'
                      : 'bg-rose-50/70 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                    <div className="flex items-center gap-2">
                      {isCorrect ? (
                        <>
                          <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-800 dark:text-emerald-300">
                            Jawaban Tepat! Kunci: ({String.fromCharCode(65 + q.kunci)})
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                          <span className="text-rose-800 dark:text-rose-300">
                            Belum Tepat. Kunci Benar: ({String.fromCharCode(65 + q.kunci)})
                          </span>
                        </>
                      )}
                    </div>

                    {!isCorrect && (
                      <button
                        type="button"
                        onClick={() => handleRetryQuestion(q.id)}
                        className="px-3 py-1 rounded-lg bg-white dark:bg-slate-800 border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-1 cursor-pointer hover:bg-rose-100"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Coba Ulang Soal Ini</span>
                      </button>
                    )}
                  </div>

                  {!isCorrect && (
                    <div className="p-3 rounded-lg bg-amber-100/60 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs">
                      <strong>Diagnosis Miskonsepsi:</strong> <MathView text={q.feedbackSalah} />
                    </div>
                  )}

                  <div className="text-slate-700 dark:text-slate-300">
                    <strong className="block text-slate-900 dark:text-white mb-1">Pembahasan Logika:</strong>
                    <MathView text={q.pembahasan} />
                  </div>

                  {!isCorrect && (
                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onOpenMateri(q.materiId)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Pelajari Ulang Konsep pada Materi {q.materiId} →</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
