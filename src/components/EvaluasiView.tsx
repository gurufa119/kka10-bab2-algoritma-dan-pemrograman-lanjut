import React, { useState, useEffect, useRef } from 'react';
import {
  EvaluasiStudentIdentity,
  EvaluasiAnswers,
  EvaluasiResult,
  SubMateriId,
} from '../types';
import {
  EVALUASI_BAGIAN_A,
  EVALUASI_BAGIAN_B,
  EVALUASI_BAGIAN_C,
  EVALUASI_BAGIAN_D,
} from '../data/evaluasiData';
import { MathView } from './MathView';
import {
  Timer,
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  Printer,
  RotateCcw,
  Send,
  FileText,
  Clock,
  School,
  Award,
  Download,
  BarChart3,
  FileSpreadsheet,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { downloadEvaluasiDocx } from '../utils/exportEvaluasiDocx';

const TOTAL_TIME_SECONDS = 36 * 60; // 36 menit = 2160 detik
const ALL_MATERI_IDS: SubMateriId[] = ['2.1', '2.2', '2.3', '2.4', '2.5', '2.6'];

export const EvaluasiView: React.FC = () => {
  // Screen: 'identity' | 'exam' | 'result'
  const [screen, setScreen] = useState<'identity' | 'exam' | 'result'>('identity');

  // Student Identity
  const [identity, setIdentity] = useState<EvaluasiStudentIdentity>({
    nama: '',
    noAbsen: '',
    kelas: 'X-3',
  });
  const [identityError, setIdentityError] = useState('');

  // Exam Answers
  const [answers, setAnswers] = useState<EvaluasiAnswers>({
    bagianA: {},
    bagianB: {},
    bagianC: {},
    bagianD: {},
  });

  // Current active sub-tab inside the exam
  const [examTab, setExamTab] = useState<'A' | 'B' | 'C' | 'D'>('A');

  // Timer
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME_SECONDS);
  const [timerActive, setTimerActive] = useState(false);
  const [autoSubmittedByTimer, setAutoSubmittedByTimer] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Inline confirmations (avoid browser alert/confirm in iframe)
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  // Result state
  const [result, setResult] = useState<EvaluasiResult | null>(null);
  const [isExportingDocx, setIsExportingDocx] = useState(false);

  const handleExportDocx = async () => {
    try {
      setIsExportingDocx(true);
      await downloadEvaluasiDocx();
    } finally {
      setIsExportingDocx(false);
    }
  };

  // Answer handlers
  const handleAnswerA = (soalId: number, optionIdx: number) => {
    setAnswers((prev) => ({
      ...prev,
      bagianA: { ...prev.bagianA, [soalId]: optionIdx },
    }));
  };

  const handleToggleB = (soalId: number, optionIdx: number) => {
    setAnswers((prev) => {
      const currentList = prev.bagianB[soalId] || [];
      const exists = currentList.includes(optionIdx);
      const updated = exists
        ? currentList.filter((idx) => idx !== optionIdx)
        : [...currentList, optionIdx].sort((a, b) => a - b);
      return {
        ...prev,
        bagianB: { ...prev.bagianB, [soalId]: updated },
      };
    });
  };

  const handleAnswerC = (soalId: number, val: boolean) => {
    setAnswers((prev) => ({
      ...prev,
      bagianC: { ...prev.bagianC, [soalId]: val },
    }));
  };

  const handleAnswerD = (soalId: number, itemId: string, targetJawaban: string) => {
    setAnswers((prev) => {
      const currentPairs = prev.bagianD[soalId] || {};
      return {
        ...prev,
        bagianD: {
          ...prev.bagianD,
          [soalId]: {
            ...currentPairs,
            [itemId]: targetJawaban,
          },
        },
      };
    });
  };

  // Submission calculation
  const calculateResult = (triggeredByTimer = false) => {
    const masteryMap: Record<SubMateriId, { benar: number; total: number }> = {
      '2.1': { benar: 0, total: 0 },
      '2.2': { benar: 0, total: 0 },
      '2.3': { benar: 0, total: 0 },
      '2.4': { benar: 0, total: 0 },
      '2.5': { benar: 0, total: 0 },
      '2.6': { benar: 0, total: 0 },
    };

    // Bagian A: 10 soal, bobot 3 poin per soal (max 30)
    let skorA = 0;
    EVALUASI_BAGIAN_A.forEach((q) => {
      masteryMap[q.materiRef].total += 1;
      if (answers.bagianA[q.id] === q.kunci) {
        skorA += 3;
        masteryMap[q.materiRef].benar += 1;
      }
    });

    // Bagian B: 5 soal, bobot 4 poin per soal (max 20)
    let skorB = 0;
    EVALUASI_BAGIAN_B.forEach((q) => {
      masteryMap[q.materiRef].total += 1;
      const userAns = answers.bagianB[q.id] || [];
      const isExactMatch =
        userAns.length === q.kunci.length && userAns.every((v) => q.kunci.includes(v));
      if (isExactMatch) {
        skorB += 4;
        masteryMap[q.materiRef].benar += 1;
      } else {
        const correctSelected = userAns.filter((v) => q.kunci.includes(v)).length;
        const wrongSelected = userAns.filter((v) => !q.kunci.includes(v)).length;
        if (wrongSelected === 0 && correctSelected > 0) {
          skorB += Math.round((correctSelected / q.kunci.length) * 4);
        }
      }
    });

    // Bagian C: 10 soal, bobot 2 poin per soal (max 20)
    let skorC = 0;
    EVALUASI_BAGIAN_C.forEach((q) => {
      masteryMap[q.materiRef].total += 1;
      if (answers.bagianC[q.id] === q.kunci) {
        skorC += 2;
        masteryMap[q.materiRef].benar += 1;
      }
    });

    // Bagian D: 5 soal, bobot 6 poin per soal (max 30) (tiap pasang benar bernilai 2 poin, 3 pasang x 2 = 6)
    let skorD = 0;
    EVALUASI_BAGIAN_D.forEach((q) => {
      const userPairs = answers.bagianD[q.id] || {};
      q.items.forEach((item) => {
        masteryMap[q.materiRef].total += 1;
        if (userPairs[item.id] === item.jawabanTepat) {
          skorD += 2;
          masteryMap[q.materiRef].benar += 1;
        }
      });
    });

    const total = Math.min(100, Math.round(skorA + skorB + skorC + skorD));
    const timeSpent = triggeredByTimer ? TOTAL_TIME_SECONDS : TOTAL_TIME_SECONDS - timeLeft;

    let predikat = 'Perlu Bimbingan Khusus';
    let tindakLanjut =
      'Disarankan untuk mempelajari kembali konsep dasar algoritma, diagram flowchart, dan logika pemrograman melalui pendampingan remedial guru.';

    if (total >= 85) {
      predikat = 'Sangat Baik (Mahir)';
      tindakLanjut =
        'Peserta didik menguasai algoritma dan pemrograman lanjut dengan sangat baik. Siap melanjutkan ke pembuatan proyek aplikasi dan tantangan logika tingkat tinggi.';
    } else if (total >= 75) {
      predikat = 'Baik (Tuntas)';
      tindakLanjut =
        'Peserta didik telah mencapai kriteria ketuntasan minimal (KKM 75). Pemahaman algoritma dan sintaks sudah baik, dapat diperkuat pada aspek debugging mendalam.';
    } else if (total >= 60) {
      predikat = 'Cukup (Perlu Penguatan)';
      tindakLanjut =
        'Peserta didik memahami garis besar materi, namun perlu latihan tambahan pada perulangan bertingkat dan perhitungan algoritma machine learning.';
    }

    const evaluationResult: EvaluasiResult = {
      student: identity,
      skorBagianA: skorA,
      skorBagianB: skorB,
      skorBagianC: skorC,
      skorBagianD: skorD,
      totalSkor: total,
      waktuPengerjaanDetik: timeSpent,
      submittedAt: new Date().toLocaleString('id-ID'),
      predikat,
      tindakLanjut,
      penguasaanPerMateri: masteryMap,
    };

    setAutoSubmittedByTimer(triggeredByTimer);
    setConfirmSubmitOpen(false);
    setResult(evaluationResult);
    setTimerActive(false);
    setScreen('result');

    if (total >= 75) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    }
  };

  // Timer Countdown Effect
  useEffect(() => {
    if (!timerActive) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerActive]);

  // Trigger auto submit when timer hits 0 while active
  useEffect(() => {
    if (timerActive && timeLeft === 0 && screen === 'exam') {
      calculateResult(true);
    }
  }, [timerActive, timeLeft, screen]);

  // Handle start exam
  const handleStartExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identity.nama.trim()) {
      setIdentityError('Harap masukkan Nama Lengkap Anda.');
      return;
    }
    if (!identity.noAbsen.trim()) {
      setIdentityError('Harap masukkan No. Absen Anda.');
      return;
    }

    setIdentityError('');
    setAutoSubmittedByTimer(false);
    setConfirmSubmitOpen(false);
    setConfirmResetOpen(false);
    setExamTab('A');
    setTimeLeft(TOTAL_TIME_SECONDS);
    setTimerActive(true);
    setScreen('exam');
  };

  // Format timer minutes and seconds
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleConfirmReset = () => {
    setScreen('identity');
    setAnswers({ bagianA: {}, bagianB: {}, bagianC: {}, bagianD: {} });
    setTimeLeft(TOTAL_TIME_SECONDS);
    setTimerActive(false);
    setAutoSubmittedByTimer(false);
    setConfirmResetOpen(false);
    setResult(null);
  };

  const handleDownloadStudentRecap = (format: 'txt' | 'csv') => {
    if (!result) return;
    const safeName = result.student.nama.trim().replace(/\s+/g, '_') || 'Siswa';
    const breakdown = result.penguasaanPerMateri;

    if (format === 'csv') {
      const headers = [
        'Nama',
        'No_Absen',
        'Kelas',
        'Waktu_Kumpul',
        'Durasi_Detik',
        'Skor_Bagian_A_Max30',
        'Skor_Bagian_B_Max20',
        'Skor_Bagian_C_Max20',
        'Skor_Bagian_D_Max30',
        'Total_Skor_Max100',
        'Predikat',
        'Materi_2_1',
        'Materi_2_2',
        'Materi_2_3',
        'Materi_2_4',
        'Materi_2_5',
        'Materi_2_6',
      ];
      const csvEscape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
      const materiCells = ALL_MATERI_IDS.map((id) => {
        const entry = breakdown?.[id];
        return entry && entry.total > 0 ? `${entry.benar}/${entry.total}` : '0/0';
      });
      const row = [
        result.student.nama,
        result.student.noAbsen,
        result.student.kelas,
        result.submittedAt,
        result.waktuPengerjaanDetik,
        result.skorBagianA,
        result.skorBagianB,
        result.skorBagianC,
        result.skorBagianD,
        result.totalSkor,
        result.predikat,
        ...materiCells,
      ].map(csvEscape);

      const content = `${headers.join(',')}\n${row.join(',')}\n`;
      const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Rekap_Evaluasi_Bab2_${result.student.kelas}_${safeName}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return;
    }

    const lines = [
      '====================================================================',
      'REKAP HASIL EVALUASI AKHIR BAB 2 - ALGORITMA & PEMROGRAMAN LANJUT',
      'Mata Pelajaran: Koding & Kecerdasan Artifisial · Fase E Kelas X',
      'SMA Negeri 1 Kersana · Guru: M. FAISAL ABDUH, M.Pd.',
      '====================================================================',
      `Nama Siswa         : ${result.student.nama}`,
      `Nomor Absen        : ${result.student.noAbsen}`,
      `Kelas              : ${result.student.kelas}`,
      `Waktu Pengumpulan  : ${result.submittedAt}`,
      `Durasi Pengerjaan  : ${formatTime(result.waktuPengerjaanDetik)}`,
      '',
      '--- RINCIAN SKOR ---',
      `Bagian A (PG)          : ${result.skorBagianA} / 30`,
      `Bagian B (PG Kompleks) : ${result.skorBagianB} / 20`,
      `Bagian C (Benar/Salah) : ${result.skorBagianC} / 20`,
      `Bagian D (Menjodohkan) : ${result.skorBagianD} / 30`,
      `TOTAL SKOR AKHIR       : ${result.totalSkor} / 100`,
      `Predikat Capaian       : ${result.predikat}`,
      '',
      '--- PENGUASAAN PER SUB-MATERI ---',
      ...ALL_MATERI_IDS.map((id) => {
        const item = breakdown?.[id];
        const pct = item && item.total > 0 ? Math.round((item.benar / item.total) * 100) : 0;
        return `Materi ${id} : ${item?.benar ?? 0} dari ${item?.total ?? 0} item tepat (${pct}%)`;
      }),
      '',
      '--- CATATAN TINDAK LANJUT ---',
      result.tindakLanjut,
      '====================================================================',
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_Evaluasi_Bab2_${result.student.kelas}_${safeName}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* 1. SCREEN: IDENTITY FORM */}
      {screen === 'identity' && (
        <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow-xl space-y-8">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
              <GraduationCap className="w-8 h-8" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              EVALUASI AKHIR BAB 2
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Mata Pelajaran Koding &amp; Kecerdasan Artifisial · SMA Negeri 1 Kersana
            </p>
          </div>

          {/* Rules / Breakdown Box */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-700/60 space-y-3 text-xs sm:text-sm">
            <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>Petunjuk &amp; Struktur Penilaian Evaluasi:</span>
            </h4>
            <ul className="space-y-1.5 text-slate-600 dark:text-slate-300">
              <li>• <strong>Waktu Pengerjaan:</strong> 36 Menit (Timer otomatis menutup soal saat waktu habis).</li>
              <li>• <strong>Bagian A (10 Soal PG):</strong> Bobot 3 poin/soal = Maks 30 Poin.</li>
              <li>• <strong>Bagian B (5 Soal PG Kompleks):</strong> Bobot 4 poin/soal = Maks 20 Poin.</li>
              <li>• <strong>Bagian C (10 Soal Benar/Salah):</strong> Bobot 2 poin/soal = Maks 20 Poin.</li>
              <li>• <strong>Bagian D (5 Soal Menjodohkan):</strong> Bobot 6 poin/soal (3 pasang/soal) = Maks 30 Poin.</li>
              <li className="pt-1 text-emerald-700 dark:text-emerald-400 font-bold">
                Rumus: <MathView text="$3 \times A + 4 \times B + 2 \times C + 6 \times D = 100$" /> Skor Maksimum
              </li>
            </ul>
          </div>

          {identityError && (
            <div className="p-3.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold flex items-center gap-2 border border-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{identityError}</span>
            </div>
          )}

          {/* Input Form */}
          <form onSubmit={handleStartExam} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                Nama Lengkap Siswa:
              </label>
              <input
                type="text"
                placeholder="Contoh: Muhammad Rizky Pratama"
                value={identity.nama}
                onChange={(e) => setIdentity({ ...identity, nama: e.target.value })}
                className="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Nomor Absen:
                </label>
                <input
                  type="number"
                  placeholder="Contoh: 18"
                  value={identity.noAbsen}
                  onChange={(e) => setIdentity({ ...identity, noAbsen: e.target.value })}
                  className="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Kelas (Fase E):
                </label>
                <select
                  value={identity.kelas}
                  onChange={(e) => setIdentity({ ...identity, kelas: e.target.value as 'X-3' | 'X-4' })}
                  className="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                >
                  <option value="X-3">Kelas X-3</option>
                  <option value="X-4">Kelas X-4</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-xl bg-emerald-600 text-white font-bold text-sm sm:text-base hover:bg-emerald-500 shadow-lg shadow-emerald-500/25 transition-all transform active:scale-98 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Mulai Pengerjaan Ujian (36 Menit)</span>
              <Send className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 text-center sm:text-left">
              Butuh versi cetak / arsip soal guru beserta kunci jawabannya?
            </div>
            <button
              type="button"
              onClick={handleExportDocx}
              disabled={isExportingDocx}
              className="px-4 py-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-bold text-xs hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-60 shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>{isExportingDocx ? 'Menyiapkan Word...' : 'Export Soal & Kunci (.docx A4)'}</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. SCREEN: EXAM IN PROGRESS */}
      {screen === 'exam' && (
        <div className="space-y-6">
          {/* Top Fixed Sticky Status Bar for Identity & Timer */}
          <div className="sticky top-16 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-md flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-sm shrink-0">
                {identity.kelas}
              </div>
              <div>
                <span className="block text-sm font-bold text-slate-900 dark:text-white truncate max-w-xs">
                  {identity.nama}
                </span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  No. Absen: {identity.noAbsen} · SMAN 1 Kersana
                </span>
              </div>
            </div>

            {/* Timer Badge and Current Tab Status */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                <span>Tab Aktif: Bagian {examTab}</span>
              </div>

              <div
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-mono font-bold text-sm sm:text-base ${
                  timeLeft < 300
                    ? 'bg-rose-50 border-rose-300 text-rose-600 animate-pulse'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white'
                }`}
              >
                <Timer className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{formatTime(timeLeft)}</span>
              </div>
            </div>
          </div>

          {/* Sub-Tab Navigation (Bagian A, B, C, D) */}
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-2xl overflow-x-auto text-xs sm:text-sm font-semibold">
            <button
              onClick={() => setExamTab('A')}
              className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                examTab === 'A'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Bagian A: Pilihan Ganda (10 Soal)
            </button>
            <button
              onClick={() => setExamTab('B')}
              className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                examTab === 'B'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Bagian B: Pilihan Ganda Kompleks (5 Soal)
            </button>
            <button
              onClick={() => setExamTab('C')}
              className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                examTab === 'C'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Bagian C: Benar / Salah (10 Soal)
            </button>
            <button
              onClick={() => setExamTab('D')}
              className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                examTab === 'D'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Bagian D: Menjodohkan (5 Soal / 15 Item)
            </button>
          </div>

          {/* TAB CONTENT: BAGIAN A (10 SOAL PG) */}
          {examTab === 'A' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-xs sm:text-sm text-blue-900 dark:text-blue-200">
                <strong>Petunjuk Bagian A:</strong> Pilihlah satu jawaban yang paling tepat dari pilihan A, B, C, D, atau E. Setiap soal bernilai <strong>3 poin</strong> (Maksimal 30 Poin).
              </div>

              {EVALUASI_BAGIAN_A.map((q, idx) => (
                <div
                  key={q.id}
                  className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold font-mono px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      Soal Bagian A #{idx + 1}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Materi {q.materiRef} · 3 Poin
                    </span>
                  </div>

                  <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed whitespace-pre-line">
                    <MathView text={q.soal} />
                  </div>

                  <div className="space-y-2">
                    {q.pilihan.map((pilihan, pIdx) => {
                      const huruf = String.fromCharCode(65 + pIdx);
                      const isSelected = answers.bagianA[q.id] === pIdx;
                      return (
                        <button
                          key={pIdx}
                          onClick={() => handleAnswerA(q.id, pIdx)}
                          className={`w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm flex items-start gap-3 transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-400'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                              isSelected
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-slate-400 text-slate-500'
                            }`}
                          >
                            {huruf}
                          </span>
                          <span className="leading-relaxed">
                            <MathView text={pilihan} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Navigation Footer for Tab A */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-4">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Selesai Bagian A? Lanjutkan ke Bagian B.
                </span>
                <button
                  onClick={() => {
                    setExamTab('B');
                    window.scrollTo({ top: 100, behavior: 'smooth' });
                  }}
                  className="px-5 py-2.5 rounded-xl bg-purple-600 text-white font-bold text-xs sm:text-sm hover:bg-purple-500 shadow-md transition-colors cursor-pointer flex items-center gap-2"
                >
                  <span>Lanjut ke Bagian B (PG Kompleks)</span>
                  <span>&rarr;</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB CONTENT: BAGIAN B (5 SOAL PG KOMPLEKS) */}
          {examTab === 'B' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900 text-xs sm:text-sm text-purple-900 dark:text-purple-200">
                <strong>Petunjuk Bagian B:</strong> Pilihlah <strong>2, 3, atau 4 jawaban yang benar</strong> dengan mencentang kotak pilihan. Setiap soal bernilai <strong>4 poin</strong> (Maksimal 20 Poin).
              </div>

              {EVALUASI_BAGIAN_B.map((q, idx) => {
                const selectedList = answers.bagianB[q.id] || [];
                return (
                  <div
                    key={q.id}
                    className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-mono px-2.5 py-1 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                        Soal Bagian B #{idx + 1}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Materi {q.materiRef} · 4 Poin (Centang Pilihan Benar)
                      </span>
                    </div>

                    <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                      <MathView text={q.soal} />
                    </div>

                    <div className="space-y-2">
                      {q.pilihan.map((pilihan, pIdx) => {
                        const isChecked = selectedList.includes(pIdx);
                        return (
                          <div
                            key={pIdx}
                            onClick={() => handleToggleB(q.id, pIdx)}
                            className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-start gap-3 transition-colors cursor-pointer ${
                              isChecked
                                ? 'bg-purple-50 dark:bg-purple-950/50 border-purple-500 text-purple-900 dark:text-purple-200 font-semibold'
                                : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-purple-400'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => {}}
                              className="mt-0.5 rounded text-purple-600 focus:ring-purple-500 cursor-pointer"
                            />
                            <span className="leading-relaxed">
                              <MathView text={pilihan} />
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Navigation Footer for Tab B */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-4">
                <button
                  onClick={() => {
                    setExamTab('A');
                    window.scrollTo({ top: 100, behavior: 'smooth' });
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <span>&larr;</span>
                  <span>Kembali ke Bagian A</span>
                </button>
                <button
                  onClick={() => {
                    setExamTab('C');
                    window.scrollTo({ top: 100, behavior: 'smooth' });
                  }}
                  className="px-5 py-2.5 rounded-xl bg-amber-600 text-white font-bold text-xs sm:text-sm hover:bg-amber-500 shadow-md transition-colors cursor-pointer flex items-center gap-2"
                >
                  <span>Lanjut ke Bagian C (Benar/Salah)</span>
                  <span>&rarr;</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB CONTENT: BAGIAN C (10 SOAL BENAR / SALAH) */}
          {examTab === 'C' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
                <strong>Petunjuk Bagian C:</strong> Tentukan apakah setiap pernyataan bernilai <strong>BENAR</strong> atau <strong>SALAH</strong>. Setiap pernyataan bernilai <strong>2 poin</strong> (Maksimal 20 Poin).
              </div>

              {EVALUASI_BAGIAN_C.map((q, idx) => {
                const userChoice = answers.bagianC[q.id];
                return (
                  <div
                    key={q.id}
                    className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-mono px-2.5 py-1 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                        Pernyataan Bagian C #{idx + 1}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Materi {q.materiRef} · 2 Poin
                      </span>
                    </div>

                    <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
                      <MathView text={q.pernyataan} />
                    </div>

                    <div className="flex items-center gap-4 pt-1">
                      <button
                        onClick={() => handleAnswerC(q.id, true)}
                        className={`flex-1 py-3 px-4 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                          userChoice === true
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-md'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-500'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>BENAR</span>
                      </button>

                      <button
                        onClick={() => handleAnswerC(q.id, false)}
                        className={`flex-1 py-3 px-4 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                          userChoice === false
                            ? 'bg-rose-600 text-white border-rose-600 shadow-md'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-rose-500'
                        }`}
                      >
                        <AlertCircle className="w-4 h-4" />
                        <span>SALAH</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Navigation Footer for Tab C */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-4">
                <button
                  onClick={() => {
                    setExamTab('B');
                    window.scrollTo({ top: 100, behavior: 'smooth' });
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <span>&larr;</span>
                  <span>Kembali ke Bagian B</span>
                </button>
                <button
                  onClick={() => {
                    setExamTab('D');
                    window.scrollTo({ top: 100, behavior: 'smooth' });
                  }}
                  className="px-5 py-2.5 rounded-xl bg-teal-600 text-white font-bold text-xs sm:text-sm hover:bg-teal-500 shadow-md transition-colors cursor-pointer flex items-center gap-2"
                >
                  <span>Lanjut ke Bagian D (Menjodohkan)</span>
                  <span>&rarr;</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB CONTENT: BAGIAN D (5 SOAL MENJODOHKAN) */}
          {examTab === 'D' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900 text-xs sm:text-sm text-teal-900 dark:text-teal-200">
                <strong>Petunjuk Bagian D:</strong> Jodohkan setiap pernyataan di kolom sebelah kiri dengan pilihan jawaban yang tepat pada dropdown di sebelah kanan. Terdapat 5 soal (masing-masing 3 pernyataan = total 15 pernyataan). Setiap soal bernilai <strong>6 poin</strong> (Maksimal 30 Poin).
              </div>

              {EVALUASI_BAGIAN_D.map((soalD, idx) => {
                const userPairs = answers.bagianD[soalD.id] || {};
                return (
                  <div
                    key={soalD.id}
                    className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-mono px-2.5 py-1 rounded bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300">
                        Soal Menjodohkan #{idx + 1}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Materi {soalD.materiRef} · 6 Poin (3 Pasangan)
                      </span>
                    </div>

                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        {soalD.judul}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {soalD.instruksi}
                      </p>
                    </div>

                    <div className="space-y-3 pt-2">
                      {soalD.items.map((item, itemIdx) => (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex flex-col md:flex-row md:items-center justify-between gap-3"
                        >
                          <div className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 md:max-w-md">
                            <span className="font-bold text-teal-600 mr-2">[{itemIdx + 1}]</span>
                            <MathView text={item.premis} />
                          </div>

                          <div className="shrink-0 w-full md:w-72">
                            <select
                              value={userPairs[item.id] || ''}
                              onChange={(e) => handleAnswerD(soalD.id, item.id, e.target.value)}
                              className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 font-medium focus:outline-none focus:ring-1 focus:ring-teal-500 cursor-pointer"
                            >
                              <option value="">-- Pilih Pasangan Jawaban --</option>
                              {soalD.pilihanJawaban.map((opsi, oIdx) => (
                                <option key={oIdx} value={opsi}>
                                  {opsi}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* Bottom Submit Confirmation Bar - HANYA DI TAB BAGIAN D */}
              <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent dark:from-emerald-950/40 dark:via-slate-900 border-2 border-emerald-500/40 shadow-lg space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setExamTab('C');
                          window.scrollTo({ top: 100, behavior: 'smooth' });
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-300 transition-colors cursor-pointer"
                      >
                        &larr; Kembali ke Bagian C
                      </button>
                      <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        Bagian Akhir (Bagian D)
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Sudah yakin dengan seluruh jawaban Anda dari Bagian A s.d. D?
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Nilai dan rapor digital akan langsung dihitung setelah Anda menekan tombol kumpulkan di bawah ini.
                    </p>
                  </div>

                  {!confirmSubmitOpen && (
                    <button
                      onClick={() => setConfirmSubmitOpen(true)}
                      className="px-6 py-3.5 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-500 shadow-xl shadow-emerald-500/30 transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0 hover:scale-105 active:scale-95"
                    >
                      <span>Kumpulkan Ujian Sekarang</span>
                      <Send className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {confirmSubmitOpen && (
                  <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Konfirmasi akhir: Kumpulkan seluruh jawaban Evaluasi (Bagian A, B, C, dan D) sekarang?
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setConfirmSubmitOpen(false)}
                        className="px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold cursor-pointer"
                      >
                        Periksa Kembali
                      </button>
                      <button
                        type="button"
                        onClick={() => calculateResult(false)}
                        className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                      >
                        Ya, Hitung Skor Sekarang
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. SCREEN: RESULT & REPORT CARD */}
      {screen === 'result' && result && (
        <div className="space-y-8 max-w-4xl mx-auto">
          {autoSubmittedByTimer && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs sm:text-sm font-semibold flex items-center gap-2.5">
              <Timer className="w-5 h-5 text-amber-600 shrink-0" />
              <span>Waktu pengerjaan 36 menit telah berakhir. Sistem telah menutup ujian dan menghitung nilai Anda secara otomatis.</span>
            </div>
          )}

          {/* Printable Report Card Container */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl space-y-8">
            {/* School & Subject Header */}
            <div className="text-center border-b border-slate-200 dark:border-slate-800 pb-6 space-y-2">
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">
                <School className="w-4 h-4" />
                <span>SMA NEGERI 1 KERSANA · JAWA TENGAH</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                RAPOR EVALUASI AKHIR BAB 2
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Mata Pelajaran: Koding dan Kecerdasan Artifisial (Fase E Kelas X)
              </p>
              <p className="text-xs text-slate-400">
                Guru Pengampu: M. FAISAL ABDUH, M.Pd. (NIP 199104032020121014)
              </p>
            </div>

            {/* Student Info Table */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-700/60 text-xs sm:text-sm">
              <div>
                <span className="block text-slate-400 text-[11px]">Nama Siswa:</span>
                <strong className="text-slate-900 dark:text-white text-base">{result.student.nama}</strong>
              </div>
              <div>
                <span className="block text-slate-400 text-[11px]">Nomor Absen &amp; Kelas:</span>
                <strong className="text-slate-900 dark:text-white text-base">
                  Absen {result.student.noAbsen} / {result.student.kelas}
                </strong>
              </div>
              <div>
                <span className="block text-slate-400 text-[11px]">Waktu Pengumpulan:</span>
                <span className="text-slate-700 dark:text-slate-300 font-medium">{result.submittedAt}</span>
                <span className="block text-[11px] text-slate-400">
                  Durasi: {formatTime(result.waktuPengerjaanDetik)}
                </span>
              </div>
            </div>

            {/* Score Summary Box */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900">
                <span className="block text-[11px] text-blue-700 dark:text-blue-300 font-semibold">Bagian A (PG)</span>
                <span className="text-2xl font-extrabold text-blue-800 dark:text-blue-200 tabular-nums">
                  {result.skorBagianA}
                </span>
                <span className="block text-[10px] text-blue-500">Maks 30</span>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900">
                <span className="block text-[11px] text-purple-700 dark:text-purple-300 font-semibold">Bagian B (Kompleks)</span>
                <span className="text-2xl font-extrabold text-purple-800 dark:text-purple-200 tabular-nums">
                  {result.skorBagianB}
                </span>
                <span className="block text-[10px] text-purple-500">Maks 20</span>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900">
                <span className="block text-[11px] text-amber-700 dark:text-amber-300 font-semibold">Bagian C (B/S)</span>
                <span className="text-2xl font-extrabold text-amber-800 dark:text-amber-200 tabular-nums">
                  {result.skorBagianC}
                </span>
                <span className="block text-[10px] text-amber-500">Maks 20</span>
              </div>

              <div className="p-4 rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900">
                <span className="block text-[11px] text-teal-700 dark:text-teal-300 font-semibold">Bagian D (Jodoh)</span>
                <span className="text-2xl font-extrabold text-teal-800 dark:text-teal-200 tabular-nums">
                  {result.skorBagianD}
                </span>
                <span className="block text-[10px] text-teal-500">Maks 30</span>
              </div>

              <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white shadow-lg">
                <span className="block text-[11px] text-emerald-100 font-bold uppercase">Total Skor</span>
                <span className="text-3xl font-black tabular-nums">{result.totalSkor}</span>
                <span className="block text-[10px] text-emerald-200">Skala 100</span>
              </div>
            </div>

            {/* Per-Materi Mastery Breakdown */}
            {result.penguasaanPerMateri && (
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 space-y-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <BarChart3 className="w-4 h-4 text-emerald-600" />
                  <span>Peta Penguasaan Kompetensi per Sub-Materi (2.1 – 2.6)</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                  {ALL_MATERI_IDS.map((mId) => {
                    const entry = result.penguasaanPerMateri?.[mId];
                    const pct =
                      entry && entry.total > 0 ? Math.round((entry.benar / entry.total) * 100) : 0;
                    return (
                      <div
                        key={mId}
                        className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-900 dark:text-white">Materi {mId}</span>
                          <span
                            className={
                              pct >= 75
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-amber-600 dark:text-amber-400'
                            }
                          >
                            {pct}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              pct >= 75 ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {entry?.benar ?? 0}/{entry?.total ?? 0} item tepat
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Predikat & Tindak Lanjut Guru */}
            <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-bold text-sm">
                <Award className="w-5 h-5 text-emerald-600" />
                <span>Kategori Capaian: {result.predikat}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <strong>Catatan &amp; Rekomendasi Tindak Lanjut:</strong> {result.tindakLanjut}
              </p>
            </div>

            {/* Actions: Print, Download Recap TXT/CSV, Export Word, and Retake */}
            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs sm:text-sm hover:opacity-90 transition-opacity flex items-center gap-2 cursor-pointer shadow"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Cetak Rapor (PDF)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadStudentRecap('txt')}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs sm:text-sm hover:bg-emerald-500 transition-colors flex items-center gap-2 cursor-pointer shadow"
                  >
                    <Download className="w-4 h-4" />
                    <span>Unduh Rekap Siswa (.txt)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadStudentRecap('csv')}
                    className="px-4 py-2.5 rounded-xl bg-teal-600 text-white font-bold text-xs sm:text-sm hover:bg-teal-500 transition-colors flex items-center gap-2 cursor-pointer shadow"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Unduh Rekap Excel (.csv)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportDocx}
                    disabled={isExportingDocx}
                    className="px-4 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs sm:text-sm hover:bg-blue-500 transition-colors flex items-center gap-2 cursor-pointer shadow disabled:opacity-60"
                  >
                    <Download className="w-4 h-4" />
                    <span>{isExportingDocx ? 'Menyiapkan...' : 'Soal & Kunci (.docx A4)'}</span>
                  </button>
                </div>

                {!confirmResetOpen && (
                  <button
                    onClick={() => setConfirmResetOpen(true)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs sm:text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Ulangi Evaluasi</span>
                  </button>
                )}
              </div>

              {confirmResetOpen && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Ulangi Evaluasi dari awal pengisian identitas? Skor saat ini akan dihapus dari layar.
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setConfirmResetOpen(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      onClick={handleConfirmReset}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Ya, Ulangi Ujian
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Comprehensive Answer Review Section (Bagian A, B, C, D) */}
            <div className="space-y-8 pt-6 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-600" />
                <span>Review Kunci Jawaban &amp; Pembahasan Lengkap (Bagian A – D)</span>
              </h3>

              {/* Review Bagian A */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Review Bagian A (Pilihan Ganda 1–10)
                </h4>
                {EVALUASI_BAGIAN_A.map((q, idx) => {
                  const userAns = answers.bagianA[q.id];
                  const isCorrect = userAns === q.kunci;
                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 text-xs sm:text-sm space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2 font-bold">
                        <span>
                          #{idx + 1} (M {q.materiRef}). <MathView text={q.soal} />
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-xs shrink-0 ${
                            isCorrect
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          {isCorrect ? 'Benar (+3)' : 'Salah (+0)'}
                        </span>
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 text-xs">
                        Jawaban Anda: {userAns !== undefined ? String.fromCharCode(65 + userAns) : 'Kosong'} · Kunci:{' '}
                        <strong>{String.fromCharCode(65 + q.kunci)}</strong>
                      </div>
                      <div className="text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200 dark:border-slate-700 text-xs">
                        <strong>Pembahasan:</strong> <MathView text={q.pembahasan} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Review Bagian B */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                  Review Bagian B (Pilihan Ganda Kompleks 1–5)
                </h4>
                {EVALUASI_BAGIAN_B.map((q, idx) => {
                  const userAns = answers.bagianB[q.id] || [];
                  const exact =
                    userAns.length === q.kunci.length && userAns.every((v) => q.kunci.includes(v));
                  const correctSelected = userAns.filter((v) => q.kunci.includes(v)).length;
                  const wrongSelected = userAns.filter((v) => !q.kunci.includes(v)).length;
                  const earned = exact
                    ? 4
                    : wrongSelected === 0 && correctSelected > 0
                    ? Math.round((correctSelected / q.kunci.length) * 4)
                    : 0;

                  const formatLetters = (list: number[]) =>
                    list.length > 0 ? list.map((i) => String.fromCharCode(65 + i)).join(', ') : 'Kosong';

                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 text-xs sm:text-sm space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2 font-bold">
                        <span>
                          #{idx + 1} (M {q.materiRef}). <MathView text={q.soal} />
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-xs shrink-0 ${
                            earned === 4
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : earned > 0
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          +{earned} / 4 Poin
                        </span>
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 text-xs">
                        Pilihan Anda: {formatLetters(userAns)} · Kunci Tepat:{' '}
                        <strong>{formatLetters(q.kunci)}</strong>
                      </div>
                      <div className="text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200 dark:border-slate-700 text-xs">
                        <strong>Pembahasan:</strong> <MathView text={q.pembahasan} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Review Bagian C */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Review Bagian C (Benar / Salah 1–10)
                </h4>
                {EVALUASI_BAGIAN_C.map((q, idx) => {
                  const userAns = answers.bagianC[q.id];
                  const isCorrect = userAns === q.kunci;
                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 text-xs sm:text-sm space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2 font-bold">
                        <span>
                          #{idx + 1} (M {q.materiRef}). <MathView text={q.pernyataan} />
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-xs shrink-0 ${
                            isCorrect
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          {isCorrect ? 'Benar (+2)' : 'Salah (+0)'}
                        </span>
                      </div>
                      <div className="text-slate-500 dark:text-slate-400 text-xs">
                        Jawaban Anda:{' '}
                        {userAns !== undefined ? (userAns ? 'BENAR' : 'SALAH') : 'Kosong'} · Kunci:{' '}
                        <strong>{q.kunci ? 'BENAR' : 'SALAH'}</strong>
                      </div>
                      <div className="text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200 dark:border-slate-700 text-xs">
                        <strong>Pembahasan:</strong> <MathView text={q.pembahasan} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Review Bagian D */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                  Review Bagian D (Menjodohkan 1–5 / 15 Pernyataan)
                </h4>
                {EVALUASI_BAGIAN_D.map((soalD) => {
                  const userPairs = answers.bagianD[soalD.id] || {};
                  const benarCount = soalD.items.filter(
                    (it) => userPairs[it.id] === it.jawabanTepat
                  ).length;
                  const earned = benarCount * 2;
                  return (
                    <div
                      key={soalD.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 text-xs sm:text-sm space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2 font-bold">
                        <span>
                          {soalD.judul} (Materi {soalD.materiRef})
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-xs shrink-0 ${
                            earned === 6
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                              : earned > 0
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                          }`}
                        >
                          +{earned} / 6 Poin
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {soalD.items.map((item, iIdx) => {
                          const userVal = userPairs[item.id] || 'Kosong';
                          const ok = userVal === item.jawabanTepat;
                          return (
                            <div
                              key={item.id}
                              className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2 font-semibold text-slate-800 dark:text-slate-200">
                                <span>
                                  [{iIdx + 1}] <MathView text={item.premis} />
                                </span>
                                <span className={ok ? 'text-emerald-600' : 'text-rose-600'}>
                                  {ok ? 'Tepat (+2)' : 'Belum Tepat (+0)'}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                Pilihan Anda: {userVal}
                              </div>
                              {!ok && (
                                <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                                  Pasangan Tepat: {item.jawabanTepat}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <div className="text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200 dark:border-slate-700 text-xs">
                        <strong>Pembahasan:</strong> <MathView text={soalD.pembahasan} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
