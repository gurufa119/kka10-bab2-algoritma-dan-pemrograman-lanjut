import React, { useState } from 'react';
import { CheckCircle2, Play, RotateCcw, AlertTriangle, GitFork, Repeat, ListOrdered } from 'lucide-react';

interface Lab22Props {
  onComplete: () => void;
}

type LogicMode = 'sequence' | 'selection' | 'looping';

interface SymbolDef {
  id: string;
  name: string;
  shape: string;
  correctFn: string;
}

const SYMBOLS: SymbolDef[] = [
  { id: 'oval', name: 'Terminator (Oval)', shape: '⬭', correctFn: 'Menandai Start / End program' },
  { id: 'io', name: 'Jajar Genjang (I/O)', shape: '▱', correctFn: 'Membaca Input atau menampilkan Output' },
  { id: 'process', name: 'Persegi Panjang (Proses)', shape: '▭', correctFn: 'Melakukan kalkulasi atau mengisi variabel' },
  { id: 'decision', name: 'Belah Ketupat (Decision)', shape: '◇', correctFn: 'Menguji syarat Ya/Tidak untuk bercabang' },
];

const FN_OPTIONS = [
  'Melakukan kalkulasi atau mengisi variabel',
  'Menandai Start / End program',
  'Menguji syarat Ya/Tidak untuk bercabang',
  'Membaca Input atau menampilkan Output',
];

export const Lab22Flowchart: React.FC<Lab22Props> = ({ onComplete }) => {
  const [symbolMatches, setSymbolMatches] = useState<Record<string, string>>({});
  const [matchChecked, setMatchChecked] = useState(false);

  const [mode, setMode] = useState<LogicMode>('selection');

  // Flowchart slot verification for Selection
  const [slot1, setSlot1] = useState<string>('Input Nilai');
  const [slot2, setSlot2] = useState<string>('Decision: Nilai >= KKM?');
  const [slotCheckMsg, setSlotCheckMsg] = useState<string | null>(null);

  // Interactive simulator parameters
  const [n1, setN1] = useState(80);
  const [n2, setN2] = useState(90);
  const [n3, setN3] = useState(85);
  const [nilaiSiswa, setNilaiSiswa] = useState(82);
  const [kkm, setKkm] = useState(75);
  const [loopMax, setLoopMax] = useState(4);
  const [simTrace, setSimTrace] = useState<string[]>([]);

  const handleCheckSymbols = () => {
    setMatchChecked(true);
    const allCorrect = SYMBOLS.every((s) => symbolMatches[s.id] === s.correctFn);
    if (allCorrect) onComplete();
  };

  const verifyFlowchartOrder = () => {
    if (slot1 === 'Input Nilai' && slot2 === 'Decision: Nilai >= KKM?') {
      setSlotCheckMsg('valid');
      onComplete();
    } else {
      setSlotCheckMsg('invalid');
    }
  };

  const runSimulation = () => {
    const logs: string[] = ['[Terminator Oval] START program'];
    if (mode === 'sequence') {
      const jumlah = n1 + n2 + n3;
      const rata = (jumlah / 3).toFixed(2);
      logs.push(`[Jajar Genjang] Input Nilai: ${n1}, ${n2}, ${n3}`);
      logs.push(`[Persegi Panjang] Proses: Jumlah = ${n1} + ${n2} + ${n3} = ${jumlah}`);
      logs.push(`[Persegi Panjang] Proses: Rata2 = ${jumlah} / 3 = ${rata}`);
      logs.push(`[Jajar Genjang] Output: Rata-rata = ${rata}`);
    } else if (mode === 'selection') {
      const lulus = nilaiSiswa >= kkm;
      logs.push(`[Jajar Genjang] Input nilai = ${nilaiSiswa}, KKM = ${kkm}`);
      logs.push(`[Belah Ketupat] Decision: Apakah ${nilaiSiswa} >= ${kkm}? → ${lulus ? 'YA (True)' : 'TIDAK (False)'}`);
      logs.push(
        lulus
          ? '[Jajar Genjang] Jalur YA → Output: "SELAMAT, LULUS KKM"'
          : '[Jajar Genjang] Jalur TIDAK → Output: "BELUM LULUS (PERLU REMEDIAL)"'
      );
    } else {
      logs.push('[Persegi Panjang] Inisialisasi counter = 1, total = 0');
      for (let c = 1; c <= loopMax; c++) {
        logs.push(`[Belah Ketupat] Cek counter (${c}) <= ${loopMax}? → YA (Masuk Loop)`);
        logs.push(`[Persegi Panjang & Output] Cetak "Iterasi ke-${c}", counter = ${c + 1}`);
      }
      logs.push(`[Belah Ketupat] Cek counter (${loopMax + 1}) <= ${loopMax}? → TIDAK (Keluar Loop)`);
    }
    logs.push('[Terminator Oval] END program');
    setSimTrace(logs);
    onComplete();
  };

  return (
    <div className="space-y-6">
      {/* Aktivitas 1: Pasangkan Simbol Flowchart */}
      <div className="p-5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/60 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Aktivitas 1: Pasangkan Simbol Flowchart dengan Fungsinya
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Pilih fungsi yang paling tepat untuk setiap simbol standar ISO sebelum merakit diagram alir.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCheckSymbols}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow cursor-pointer"
          >
            Periksa Pasangan Simbol
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SYMBOLS.map((sym) => {
            const chosen = symbolMatches[sym.id] || '';
            const isCorrect = chosen === sym.correctFn;
            return (
              <div
                key={sym.id}
                className={`p-3.5 rounded-xl bg-white dark:bg-slate-900 border space-y-2 ${
                  matchChecked
                    ? isCorrect
                      ? 'border-emerald-500'
                      : 'border-rose-400'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center text-xl font-bold">
                    {sym.shape}
                  </span>
                  <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    {sym.name}
                  </span>
                </div>
                <select
                  value={chosen}
                  onChange={(e) => {
                    setMatchChecked(false);
                    setSymbolMatches((prev) => ({ ...prev, [sym.id]: e.target.value }));
                  }}
                  className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-100 cursor-pointer"
                >
                  <option value="">-- Pilih Fungsi Simbol --</option>
                  {FN_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {matchChecked && (
                  <p className={`text-[11px] font-semibold ${isCorrect ? 'text-emerald-600' : 'text-rose-500'}`}>
                    {isCorrect ? '✓ Pasangan tepat!' : '✗ Belum tepat, cocokkan bentuk dengan perannya.'}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Aktivitas 2: Lab Susun & Simulasi 3 Logika Flowchart */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              Aktivitas 2: Laboratorium Susun &amp; Simulasi Logika Flowchart
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pilih mode logika, ubah nilai kondisi secara langsung, dan amati perubahan alur eksekusi!
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setMode('sequence');
                setSimTrace([]);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                mode === 'sequence'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>Sequence</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('selection');
                setSimTrace([]);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                mode === 'selection'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <GitFork className="w-3.5 h-3.5" />
              <span>Selection (IF-ELSE)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('looping');
                setSimTrace([]);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                mode === 'looping'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>Looping (While)</span>
            </button>
          </div>
        </div>

        {/* Mode-specific controls & live visual diagram */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Left: Parameter & Susunan Builder */}
          <div className="space-y-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
            {mode === 'sequence' && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Ubah Masukan Nilai (Sequence Rata-Rata)
                </h4>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Nilai 1</label>
                    <input
                      type="number"
                      value={n1}
                      onChange={(e) => setN1(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Nilai 2</label>
                    <input
                      type="number"
                      value={n2}
                      onChange={(e) => setN2(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Nilai 3</label>
                    <input
                      type="number"
                      value={n3}
                      onChange={(e) => setN3(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {mode === 'selection' && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Susun Blok Utama &amp; Ubah Kondisi Percabangan
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Blok 1 (Setelah Start)</label>
                    <select
                      value={slot1}
                      onChange={(e) => {
                        setSlot1(e.target.value);
                        setSlotCheckMsg(null);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    >
                      <option value="Input Nilai">▱ Input Nilai</option>
                      <option value="Decision: Nilai >= KKM?">◇ Decision: Nilai &gt;= KKM?</option>
                      <option value="Output Lulus">▱ Output Lulus</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">Blok 2 (Setelah Blok 1)</label>
                    <select
                      value={slot2}
                      onChange={(e) => {
                        setSlot2(e.target.value);
                        setSlotCheckMsg(null);
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    >
                      <option value="Decision: Nilai >= KKM?">◇ Decision: Nilai &gt;= KKM?</option>
                      <option value="Input Nilai">▱ Input Nilai</option>
                      <option value="Output Lulus">▱ Output Lulus</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={verifyFlowchartOrder}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 dark:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Cek Susunan Flowchart
                  </button>
                  {slotCheckMsg === 'valid' && (
                    <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Susunan Benar!
                    </span>
                  )}
                  {slotCheckMsg === 'invalid' && (
                    <span className="text-xs font-bold text-rose-500 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Input harus sebelum Decision!
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700">
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">
                      Nilai Siswa: <strong className="text-emerald-600">{nilaiSiswa}</strong>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={nilaiSiswa}
                      onChange={(e) => setNilaiSiswa(Number(e.target.value))}
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold mb-1">
                      Batas KKM: <strong className="text-blue-600">{kkm}</strong>
                    </label>
                    <input
                      type="range"
                      min={50}
                      max={95}
                      value={kkm}
                      onChange={(e) => setKkm(Number(e.target.value))}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            {mode === 'looping' && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Atur Batas Perulangan (While Counter &lt;= N)
                </h4>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Batas Maksimal Perulangan (N): <strong className="text-emerald-600">{loopMax} kali</strong>
                  </label>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    value={loopMax}
                    onChange={(e) => setLoopMax(Number(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={runSimulation}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Jalankan Simulasi Alur Flowchart</span>
            </button>
          </div>

          {/* Right: Visual Flow Preview & Execution Trace */}
          <div className="space-y-3 bg-slate-950 text-slate-100 p-4 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
              <span>VISUALISASI ALUR LOGIKA ({mode.toUpperCase()})</span>
              <button
                type="button"
                onClick={() => setSimTrace([])}
                className="text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Live visual decision flow badge */}
            {mode === 'selection' && (
              <div className="flex flex-col items-center gap-1.5 py-2 text-xs">
                <div className="px-4 py-1 rounded-full bg-slate-800 border border-slate-600">START</div>
                <span className="text-slate-500">↓</span>
                <div className="px-4 py-1 bg-blue-950 border border-blue-700 -skew-x-12">
                  <span className="skew-x-12 inline-block">Input Nilai = {nilaiSiswa}</span>
                </div>
                <span className="text-slate-500">↓</span>
                <div className="px-4 py-1.5 bg-amber-950 border-2 border-amber-500 rounded-lg font-bold text-amber-300">
                  ◇ Apakah {nilaiSiswa} &gt;= {kkm} ?
                </div>
                <div className="grid grid-cols-2 gap-3 w-full pt-1">
                  <div
                    className={`p-2 rounded-lg border text-center transition-all ${
                      nilaiSiswa >= kkm
                        ? 'bg-emerald-900/70 border-emerald-400 text-emerald-200 font-bold ring-2 ring-emerald-400/50'
                        : 'bg-slate-900 border-slate-800 text-slate-500 opacity-50'
                    }`}
                  >
                    Jalur YA → Output: Lulus
                  </div>
                  <div
                    className={`p-2 rounded-lg border text-center transition-all ${
                      nilaiSiswa < kkm
                        ? 'bg-rose-900/70 border-rose-400 text-rose-200 font-bold ring-2 ring-rose-400/50'
                        : 'bg-slate-900 border-slate-800 text-slate-500 opacity-50'
                    }`}
                  >
                    Jalur TIDAK → Output: Remedial
                  </div>
                </div>
              </div>
            )}

            {/* Trace Log Output */}
            <div className="bg-slate-900 rounded-lg p-3 font-mono text-[11px] space-y-1 max-h-48 overflow-y-auto border border-slate-800">
              {simTrace.length === 0 ? (
                <span className="text-slate-500 italic">
                  Klik &quot;Jalankan Simulasi Alur Flowchart&quot; untuk melihat jejak langkah eksekusi komputer...
                </span>
              ) : (
                simTrace.map((line, i) => (
                  <div key={i} className="text-emerald-300">
                    {i + 1}. {line}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
