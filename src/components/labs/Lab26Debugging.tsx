import React, { useState } from 'react';
import { Bug, CheckCircle2, Play, RotateCcw, AlertTriangle } from 'lucide-react';

interface Lab26Props {
  onComplete: () => void;
}

interface DebugCase {
  id: string;
  level: 'Dasar' | 'Menengah' | 'Lanjut';
  title: string;
  language: string;
  lines: string[];
  bugLineIdx: number; // 0-based
  errorType: 'Syntax Error' | 'Runtime Error' | 'Logic Error';
  fixOptions: string[];
  correctFixIdx: number;
  beforeOutput: string;
  afterOutput: string;
  explanation: string;
}

const DEBUG_CASES: DebugCase[] = [
  {
    id: 'dbg-1',
    level: 'Dasar',
    title: 'Kasus 1: F-String Usia Siswa (AP-K10-10 Buku Teks)',
    language: 'Python',
    lines: [
      'nama = "Dina"',
      'usia = 16',
      'print(f"Usia {nama} adalah {} tahun", usia)',
      'print("Program selesai")',
    ],
    bugLineIdx: 2,
    errorType: 'Syntax Error',
    fixOptions: [
      'print(f"Usia {nama} adalah {usia} tahun")',
      'print("Usia nama adalah [] tahun", usia)',
      'pint(f"Usia {nama} adalah {} tahun")',
    ],
    correctFixIdx: 0,
    beforeOutput: 'SyntaxError: f-string: empty expression not allowed',
    afterOutput: 'Usia Dina adalah 16 tahun\nProgram selesai',
    explanation:
      'Dalam f-string Python, kurung kurawal `{}` tidak boleh dibiarkan kosong. Nama variabel `usia` harus ditulis langsung di dalam `{usia}` dan argumen di belakang koma dihapus.',
  },
  {
    id: 'dbg-2',
    level: 'Menengah',
    title: 'Kasus 2: Input String Dijumlahkan Angka',
    language: 'Python',
    lines: [
      'harga_buku = "25000"  # hasil input() berupa teks',
      'ongkir = 5000',
      'total_bayar = harga_buku + ongkir',
      'print("Total:", total_bayar)',
    ],
    bugLineIdx: 2,
    errorType: 'Runtime Error',
    fixOptions: [
      'total_bayar = str(harga_buku) + ongkir',
      'total_bayar = int(harga_buku) + ongkir',
      'total_bayar = harga_buku - ongkir',
    ],
    correctFixIdx: 1,
    beforeOutput: 'TypeError: can only concatenate str (not "int") to str (Program Crash!)',
    afterOutput: 'Total: 30000',
    explanation:
      'Saat program berjalan (runtime), Python gagal menggabungkan string `"25000"` dengan integer `5000`. Mengonversi ke `int(harga_buku)` menyelesaikan TypeError.',
  },
  {
    id: 'dbg-3',
    level: 'Lanjut',
    title: 'Kasus 3: Rata-Rata Nilai Salah Hitung',
    language: 'Python',
    lines: [
      'n1 = 80',
      'n2 = 90',
      'n3 = 70',
      'rata_rata = n1 + n2 + n3 / 3',
      'print("Rata-rata:", round(rata_rata, 1))',
    ],
    bugLineIdx: 3,
    errorType: 'Logic Error',
    fixOptions: [
      'rata_rata = n1 + n2 + n3 // 3',
      'rata_rata = (n1 + n2 + n3) / 3',
      'rata_rata = (n1 + n2) + n3 / 3',
    ],
    correctFixIdx: 1,
    beforeOutput: 'Rata-rata: 193.3  <-- (Salah! Seharusnya 80.0)',
    afterOutput: 'Rata-rata: 80.0  <-- (Akurat sesuai rumus matematis)',
    explanation:
      'Operator `/` didahulukan sebelum `+`, sehingga program menghitung `80 + 90 + (70/3) = 193.3` tanpa eror merah. Tanda kurung `(n1 + n2 + n3) / 3` memperbaiki logika perhitungan.',
  },
];

export const Lab26Debugging: React.FC<Lab26Props> = ({ onComplete }) => {
  const [caseIdx, setCaseIdx] = useState(0);
  const current = DEBUG_CASES[caseIdx];

  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedFix, setSelectedFix] = useState<number | null>(null);
  const [applied, setApplied] = useState(false);

  const resetCase = (idx: number) => {
    setCaseIdx(idx);
    setSelectedLine(null);
    setSelectedType('');
    setSelectedFix(null);
    setApplied(false);
  };

  const isLineCorrect = selectedLine === current.bugLineIdx;
  const isTypeCorrect = selectedType === current.errorType;
  const isFixCorrect = selectedFix === current.correctFixIdx;
  const allSolved = isLineCorrect && isTypeCorrect && isFixCorrect;

  const handleApplyFix = () => {
    setApplied(true);
    if (allSolved) {
      onComplete();
    }
  };

  return (
    <div className="space-y-5">
      {/* Level selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-rose-50/70 dark:bg-rose-950/25 p-4 rounded-2xl border border-rose-200 dark:border-rose-800/60">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bug className="w-4 h-4 text-rose-600" />
            <span>Laboratorium Debugging Bertingkat (3 Langkah Penyelidikan)</span>
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            (1) Klik baris yang salah → (2) Identifikasi jenis kesalahan → (3) Terapkan perbaikan dan bandingkan hasil sebelum vs sesudah!
          </p>
        </div>
        <div className="flex gap-1.5 shrink-0">
          {DEBUG_CASES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => resetCase(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                caseIdx === idx
                  ? 'bg-rose-600 text-white shadow'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {c.level}
            </button>
          ))}
        </div>
      </div>

      {/* Main Workbench */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-sm text-slate-900 dark:text-white">
            {current.title} ({current.language})
          </h4>
          <button
            type="button"
            onClick={() => resetCase(caseIdx)}
            className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Kasus</span>
          </button>
        </div>

        {/* Step 1: Click Buggy Line */}
        <div>
          <span className="block text-xs font-bold text-slate-500 mb-1.5">
            Langkah 1: Klik baris kode yang menjadi sumber masalah
          </span>
          <div className="rounded-xl overflow-hidden bg-slate-950 border border-slate-800 font-mono text-xs divide-y divide-slate-900">
            {current.lines.map((line, i) => {
              const displayLine =
                applied && allSolved && i === current.bugLineIdx
                  ? current.fixOptions[current.correctFixIdx]
                  : line;
              const isClicked = selectedLine === i;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setSelectedLine(i);
                    setApplied(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 flex items-center gap-3 cursor-pointer transition-colors ${
                    applied && allSolved && i === current.bugLineIdx
                      ? 'bg-emerald-900/60 text-emerald-200 font-bold'
                      : isClicked
                      ? i === current.bugLineIdx
                        ? 'bg-amber-900/50 text-amber-200'
                        : 'bg-rose-900/50 text-rose-200'
                      : 'text-slate-200 hover:bg-slate-900'
                  }`}
                >
                  <span className="text-slate-500 w-5">{i + 1}</span>
                  <span>{displayLine}</span>
                </button>
              );
            })}
          </div>
          {selectedLine !== null && (
            <p className={`text-xs font-semibold mt-1.5 ${isLineCorrect ? 'text-emerald-600' : 'text-rose-500'}`}>
              {isLineCorrect
                ? `✓ Tepat! Masalah berada pada baris ${selectedLine + 1}.`
                : `✗ Baris ${selectedLine + 1} berjalan normal. Periksa baris lainnya.`}
            </p>
          )}
        </div>

        {/* Step 2 & 3 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="block text-xs font-bold text-slate-500">
              Langkah 2: Identifikasi Jenis Kesalahan
            </span>
            {(['Syntax Error', 'Runtime Error', 'Logic Error'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setSelectedType(t);
                  setApplied(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                  selectedType === t
                    ? 'bg-violet-50 dark:bg-violet-950 border-violet-500 text-violet-800 dark:text-violet-200'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-bold text-slate-500">
              Langkah 3: Pilih Perbaikan Baris Kode
            </span>
            {current.fixOptions.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setSelectedFix(idx);
                  setApplied(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl border font-mono text-[11px] cursor-pointer ${
                  selectedFix === idx
                    ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-500 text-emerald-800 dark:text-emerald-200 font-bold'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleApplyFix}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow cursor-pointer"
        >
          <Play className="w-4 h-4" />
          <span>Uji Perbaikan &amp; Bandingkan Output Sebelum vs Sesudah</span>
        </button>

        {/* Before vs After Output Panel */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800">
            <strong className="block text-rose-700 dark:text-rose-300 mb-1">
              Output SEBELUM Diperbaiki:
            </strong>
            <pre className="font-mono text-[11px] whitespace-pre-wrap text-rose-900 dark:text-rose-200">
              {current.beforeOutput}
            </pre>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
            <strong className="block text-emerald-700 dark:text-emerald-300 mb-1">
              Output SESUDAH Diperbaiki:
            </strong>
            {applied && allSolved ? (
              <pre className="font-mono text-[11px] whitespace-pre-wrap text-emerald-900 dark:text-emerald-200">
                {current.afterOutput}
              </pre>
            ) : (
              <span className="text-[11px] text-slate-500 italic">
                Selesaikan ketiga langkah di atas dengan tepat lalu tekan tombol uji untuk melihat eksekusi bersihnya.
              </span>
            )}
          </div>
        </div>

        {applied && (
          <div
            className={`p-3.5 rounded-xl border text-xs flex items-start gap-2 ${
              allSolved
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-800 dark:text-emerald-200'
                : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 text-amber-800 dark:text-amber-200'
            }`}
          >
            {allSolved ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Debugging Sukses!</strong> {current.explanation}
                </div>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Cek Kembali Langkah Investigasimu:</strong>{' '}
                  {!isLineCorrect && 'Baris bug belum tepat. '}
                  {!isTypeCorrect && 'Klasifikasi jenis kesalahan belum tepat. '}
                  {!isFixCorrect && 'Perbaikan kode yang dipilih belum mengatasi akar bug.'}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
