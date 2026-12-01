import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  GripVertical,
  Play,
  RotateCcw,
  StepForward,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';

interface Lab21Props {
  onComplete: () => void;
}

interface AlgoStep {
  id: string;
  text: string;
  stage: 'Input' | 'Proses' | 'Keputusan' | 'Output';
}

interface Scenario {
  id: 'sekolah' | 'ipo';
  title: string;
  goal: string;
  correctOrder: AlgoStep[];
  initialScrambled: AlgoStep[];
}

const SCENARIOS: Scenario[] = [
  {
    id: 'sekolah',
    title: 'Misi 1: Algoritma Berangkat ke Sekolah (AP-K10-02)',
    goal: 'Susun langkah algoritma dari bangun tidur hingga menentukan moda transportasi sekolah secara logis.',
    correctOrder: [
      { id: 's1', text: 'Bangun tidur dan memeriksa jam dinding (Input waktu bangun)', stage: 'Input' },
      { id: 's2', text: 'Mengecek apakah bangun tepat waktu atau terlambat', stage: 'Keputusan' },
      { id: 's3', text: 'Jika tepat waktu → sarapan tenang dan jalan kaki santai; jika terlambat → cek ketersediaan sepeda', stage: 'Proses' },
      { id: 's4', text: 'Jika ada sepeda → naik sepeda; jika tidak ada → berlari menuju sekolah', stage: 'Proses' },
      { id: 's5', text: 'Tiba di gerbang SMA Negeri 1 Kersana sebelum bel masuk (Output tujuan)', stage: 'Output' },
    ],
    initialScrambled: [
      { id: 's3', text: 'Jika tepat waktu → sarapan tenang dan jalan kaki santai; jika terlambat → cek ketersediaan sepeda', stage: 'Proses' },
      { id: 's1', text: 'Bangun tidur dan memeriksa jam dinding (Input waktu bangun)', stage: 'Input' },
      { id: 's5', text: 'Tiba di gerbang SMA Negeri 1 Kersana sebelum bel masuk (Output tujuan)', stage: 'Output' },
      { id: 's2', text: 'Mengecek apakah bangun tepat waktu atau terlambat', stage: 'Keputusan' },
      { id: 's4', text: 'Jika ada sepeda → naik sepeda; jika tidak ada → berlari menuju sekolah', stage: 'Proses' },
    ],
  },
  {
    id: 'ipo',
    title: 'Misi 2: Algoritma IPO Menghitung Rata-Rata Nilai (AP-K10-03)',
    goal: 'Susun langkah pemrosesan nilai 3 mata pelajaran mengikuti pola Input → Proses → Output yang sah.',
    correctOrder: [
      { id: 'i1', text: 'Input nilai Matematika, Bahasa Indonesia, dan Bahasa Inggris', stage: 'Input' },
      { id: 'i2', text: 'Proses: Jumlahkan ketiga nilai (Total = N1 + N2 + N3)', stage: 'Proses' },
      { id: 'i3', text: 'Proses: Bagi Total dengan 3 (Rata = Total / 3)', stage: 'Proses' },
      { id: 'i4', text: 'Output: Tampilkan nilai Rata-rata akhir ke layar pengguna', stage: 'Output' },
    ],
    initialScrambled: [
      { id: 'i3', text: 'Proses: Bagi Total dengan 3 (Rata = Total / 3)', stage: 'Proses' },
      { id: 'i4', text: 'Output: Tampilkan nilai Rata-rata akhir ke layar pengguna', stage: 'Output' },
      { id: 'i1', text: 'Input nilai Matematika, Bahasa Indonesia, dan Bahasa Inggris', stage: 'Input' },
      { id: 'i2', text: 'Proses: Jumlahkan ketiga nilai (Total = N1 + N2 + N3)', stage: 'Proses' },
    ],
  },
];

export const Lab21Algoritma: React.FC<Lab21Props> = ({ onComplete }) => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const currentScenario = SCENARIOS[scenarioIdx];

  const [steps, setSteps] = useState<AlgoStep[]>(currentScenario.initialScrambled);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [simStep, setSimStep] = useState<number>(-1);
  const [checkResult, setCheckResult] = useState<'idle' | 'valid' | 'invalid'>('idle');
  const [bestAlgoChoice, setBestAlgoChoice] = useState<number | null>(null);

  const switchScenario = (idx: number) => {
    setScenarioIdx(idx);
    setSteps(SCENARIOS[idx].initialScrambled);
    setSimStep(-1);
    setCheckResult('idle');
  };

  const moveStep = (from: number, to: number) => {
    if (to < 0 || to >= steps.length) return;
    const copy = [...steps];
    const [removed] = copy.splice(from, 1);
    copy.splice(to, 0, removed);
    setSteps(copy);
    setCheckResult('idle');
    setSimStep(-1);
  };

  const handleVerifyAndSimulate = () => {
    const isCorrect = steps.every((s, i) => s.id === currentScenario.correctOrder[i].id);
    setCheckResult(isCorrect ? 'valid' : 'invalid');
    setSimStep(0);
    if (isCorrect) {
      onComplete();
    }
  };

  const handleNextSimStep = () => {
    if (simStep < steps.length - 1) {
      setSimStep((prev) => prev + 1);
    } else {
      setSimStep(-1);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Scenario Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-blue-50/70 dark:bg-blue-950/30 p-4 rounded-2xl border border-blue-200 dark:border-blue-800/60">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            Lab Interaktif 2.1: Susun &amp; Simulasikan Algoritma
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Seret (drag-and-drop) atau gunakan tombol panah atas/bawah untuk mengurutkan langkah algoritma, lalu jalankan simulasi alur langkah demi langkah!
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {SCENARIOS.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => switchScenario(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                scenarioIdx === idx
                  ? 'bg-blue-600 text-white shadow'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              Misi {idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Mission Box */}
      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
            {currentScenario.title}
          </span>
          <button
            type="button"
            onClick={() => switchScenario(scenarioIdx)}
            className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Acak Ulang</span>
          </button>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">{currentScenario.goal}</p>

        {/* Draggable / Reorderable Steps */}
        <div className="space-y-2.5 pt-1">
          {steps.map((step, idx) => {
            const isActiveSim = simStep === idx;
            const matchesExpected = step.id === currentScenario.correctOrder[idx].id;

            return (
              <div
                key={step.id}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null && dragIndex !== idx) {
                    moveStep(dragIndex, idx);
                  }
                  setDragIndex(null);
                }}
                className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all cursor-grab active:cursor-grabbing ${
                  isActiveSim
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 ring-2 ring-emerald-400/50'
                    : checkResult === 'invalid' && !matchesExpected
                    ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800'
                    : checkResult === 'valid'
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                }`}
              >
                <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <div className="grow">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 mr-2">
                    {step.stage}
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100">
                    {step.text}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveStep(idx, idx - 1)}
                    aria-label="Naikkan langkah"
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-30 hover:bg-blue-100 dark:hover:bg-blue-900 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === steps.length - 1}
                    onClick={() => moveStep(idx, idx + 1)}
                    aria-label="Turunkan langkah"
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 disabled:opacity-30 hover:bg-blue-100 dark:hover:bg-blue-900 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Simulation Controls */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleVerifyAndSimulate}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>Periksa Urutan &amp; Mulai Simulasi</span>
          </button>

          {simStep >= 0 && (
            <button
              type="button"
              onClick={handleNextSimStep}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow cursor-pointer"
            >
              <StepForward className="w-4 h-4" />
              <span>
                {simStep < steps.length - 1
                  ? `Langkah Simulasi Berikutnya (${simStep + 1}/${steps.length})`
                  : 'Selesai Simulasi'}
              </span>
            </button>
          )}
        </div>

        {checkResult === 'valid' && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200 flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong>Urutan Algoritma Valid &amp; Efektif!</strong> Alur berjalan sistematis dari{' '}
              <em>Input → Proses/Keputusan → Output</em> tanpa langkah melompat. Tekan &quot;Langkah Simulasi Berikutnya&quot; untuk menelusuri alurnya satu per satu.
            </div>
          </div>
        )}

        {checkResult === 'invalid' && (
          <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-xs sm:text-sm text-rose-800 dark:text-rose-200 flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <strong>Urutan Belum Runtut!</strong> Perhatikan kartu yang ditandai merah: pastikan data dimasukkan (<strong>Input</strong>) sebelum diproses/dievaluasi (<strong>Proses/Keputusan</strong>), dan hasil (<strong>Output</strong>) berada di akhir.
            </div>
          </div>
        )}
      </div>

      {/* Tantangan HOTS: Pilih Algoritma Terbaik */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
          <Sparkles className="w-4 h-4" />
          <span>TANTANGAN EVALUASI (HOTS C5): PILIH ALGORITMA TERBAIK</span>
        </div>
        <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
          Kantin SMAN 1 Kersana ingin membuat mesin kasir otomatis yang memberi potongan Rp5.000 jika total belanja minimal Rp50.000. Algoritma mana yang PALING TEPAT dan tidak ambigu?
        </p>
        <div className="space-y-2">
          {[
            'Algoritma A: Jika belanja banyak, kurangi harga sedikit lalu cetak struk.',
            'Algoritma B: Input total_belanja → IF total_belanja >= 50000 THEN bayar = total_belanja - 5000 ELSE bayar = total_belanja → Output bayar.',
            'Algoritma C: Langsung cetak bayar = total_belanja - 5000 untuk semua pembeli tanpa syarat.',
          ].map((opt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setBestAlgoChoice(i);
                if (i === 1) onComplete();
              }}
              className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm cursor-pointer transition-colors ${
                bestAlgoChoice === i
                  ? i === 1
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold'
                    : 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-900 dark:text-rose-200'
                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
        {bestAlgoChoice !== null && (
          <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
            {bestAlgoChoice === 1
              ? '✓ Tepat! Algoritma B memenuhi definiteness (batas >= 50000 jelas), ada cabang ELSE untuk di bawah 50000, dan alur IPO-nya lengkap.'
              : '✗ Periksa kembali: Algoritma A ambigu ("banyak" & "sedikit" tidak terukur), sedangkan Algoritma C keliru memberi diskon untuk belanja di bawah Rp50.000.'}
          </p>
        )}
      </div>
    </div>
  );
};
