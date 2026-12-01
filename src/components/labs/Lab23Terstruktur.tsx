import React, { useState, useEffect } from 'react';
import {
  Binary,
  GitBranch,
  Repeat,
  Search,
  ArrowUpDown,
  Stethoscope,
  Brain,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface Lab23Props {
  onComplete: () => void;
}

type Lab23Tab = 'array' | 'nested_if' | 'nested_loop' | 'searching' | 'sorting' | 'rule_based' | 'ml';

export const Lab23Terstruktur: React.FC<Lab23Props> = ({ onComplete }) => {
  const [activeTab, setActiveTab] = useState<Lab23Tab>('array');

  // 1. Array state
  const [arr, setArr] = useState<number[]>([10, 2, 30, 4, 15, 8]);
  const [idxA, setIdxA] = useState(1);
  const [idxB, setIdxB] = useState(3);

  // 2. Nested If state
  const [nilaiIf, setNilaiIf] = useState(85);
  const [hadirIf, setHadirIf] = useState(75);

  // 3. Nested Loop state
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(4);
  const [loopStep, setLoopStep] = useState(0);
  const [isPlayingLoop, setIsPlayingLoop] = useState(false);

  useEffect(() => {
    if (!isPlayingLoop) return;
    const total = rows * cols;
    if (loopStep >= total) {
      setIsPlayingLoop(false);
      onComplete();
      return;
    }
    const t = setTimeout(() => setLoopStep((prev) => prev + 1), 320);
    return () => clearTimeout(t);
  }, [isPlayingLoop, loopStep, rows, cols, onComplete]);

  // 4. Searching state
  const [searchTarget, setSearchTarget] = useState(56);
  const [isSortedArr, setIsSortedArr] = useState(true);
  const searchSource = isSortedArr ? [12, 18, 25, 34, 42, 56, 70, 88] : [42, 12, 70, 18, 56, 25, 88, 34];

  const computeSearchComparison = () => {
    const seqSteps: number[] = [];
    let seqFoundAt = -1;
    for (let i = 0; i < searchSource.length; i++) {
      seqSteps.push(searchSource[i]);
      if (searchSource[i] === searchTarget) {
        seqFoundAt = i;
        break;
      }
    }

    const binSteps: { mid: number; val: number; dir: string }[] = [];
    let binFoundAt = -1;
    let low = 0;
    let high = searchSource.length - 1;
    while (low <= high && binSteps.length < 10) {
      const mid = Math.floor((low + high) / 2);
      const val = searchSource[mid];
      if (val === searchTarget) {
        binSteps.push({ mid, val, dir: 'Cocok! Ditemukan' });
        binFoundAt = mid;
        break;
      } else if (val < searchTarget) {
        binSteps.push({ mid, val, dir: `${val} < ${searchTarget} → geser kanan` });
        low = mid + 1;
      } else {
        binSteps.push({ mid, val, dir: `${val} > ${searchTarget} → geser kiri` });
        high = mid - 1;
      }
    }
    return { seqSteps, seqFoundAt, binSteps, binFoundAt };
  };

  const searchStats = computeSearchComparison();

  // 5. Sorting state
  const [sortInputText, setSortInputText] = useState('6, 3, 8, 5, 2');
  const [sortAlgo, setSortAlgo] = useState<'selection' | 'insertion'>('selection');
  const [sortPassIdx, setSortPassIdx] = useState(0);

  const parsedSortArray = sortInputText
    .split(',')
    .map((x) => Number(x.trim()))
    .filter((x) => !Number.isNaN(x))
    .slice(0, 8);
  const baseSortArray = parsedSortArray.length >= 2 ? parsedSortArray : [6, 3, 8, 5, 2];

  const buildSortPasses = () => {
    const a = [...baseSortArray];
    const passes: { state: number[]; desc: string }[] = [
      { state: [...a], desc: 'Array awal sebelum pengurutan' },
    ];
    if (sortAlgo === 'selection') {
      for (let i = 0; i < a.length - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < a.length; j++) {
          if (a[j] < a[minIdx]) minIdx = j;
        }
        const temp = a[i];
        a[i] = a[minIdx];
        a[minIdx] = temp;
        passes.push({
          state: [...a],
          desc: `Pass ${i + 1}: Pilih nilai terkecil (${a[i]}) lalu tukar ke indeks ${i}`,
        });
      }
    } else {
      for (let i = 1; i < a.length; i++) {
        const key = a[i];
        let j = i - 1;
        while (j >= 0 && a[j] > key) {
          a[j + 1] = a[j];
          j--;
        }
        a[j + 1] = key;
        passes.push({
          state: [...a],
          desc: `Pass ${i}: Sisipkan angka ${key} pada posisi indeks ${j + 1}`,
        });
      }
    }
    return passes;
  };

  const sortPasses = buildSortPasses();
  const safeSortPassIdx = Math.min(sortPassIdx, sortPasses.length - 1);

  // 6. Rule-Based state
  const [suhu, setSuhu] = useState(38.2);
  const [batuk, setBatuk] = useState(true);
  const [sakitKepala, setSakitKepala] = useState(false);

  const getRuleDiagnosis = () => {
    if (suhu > 37.5) {
      if (batuk && sakitKepala) return 'Flu atau Infeksi Virus';
      if (batuk) return 'Demam dan Batuk';
      if (sakitKepala) return 'Demam Biasa';
      return 'Demam Ringan';
    }
    if (batuk && sakitKepala) return 'Kelelahan';
    if (batuk) return 'Batuk Ringan';
    if (sakitKepala) return 'Sakit Kepala Ringan';
    return 'Kondisi Sehat';
  };

  // 7. ML state
  const [tinggiInput, setTinggiInput] = useState(175);
  const predictedWeight = (-59.6 + 0.7 * tinggiInput).toFixed(1);
  const [buahUkuran, setBuahUkuran] = useState<'Kecil' | 'Sedang' | 'Besar'>('Kecil');
  const [buahRasa, setBuahRasa] = useState<'Manis' | 'Asam'>('Manis');

  // Textbook Naive Bayes dataset probabilities (Apel, Jeruk, Anggur)
  const calcBayesScores = () => {
    const pUkuran = {
      Kecil: { Apel: 0.33, Jeruk: 0.33, Anggur: 0.67 },
      Sedang: { Apel: 0.33, Jeruk: 0.67, Anggur: 0.33 },
      Besar: { Apel: 0.33, Jeruk: 0.0, Anggur: 0.0 },
    };
    const pRasa = {
      Manis: { Apel: 0.67, Jeruk: 0.0, Anggur: 1.0 },
      Asam: { Apel: 0.33, Jeruk: 1.0, Anggur: 0.0 },
    };
    const prior = 0.33;
    const apel = +(prior * pUkuran[buahUkuran].Apel * pRasa[buahRasa].Apel).toFixed(3);
    const jeruk = +(prior * pUkuran[buahUkuran].Jeruk * pRasa[buahRasa].Jeruk).toFixed(3);
    const anggur = +(prior * pUkuran[buahUkuran].Anggur * pRasa[buahRasa].Anggur).toFixed(3);

    let winner = 'Apel';
    if (jeruk >= apel && jeruk >= anggur) winner = 'Jeruk';
    if (anggur >= apel && anggur >= jeruk) winner = 'Anggur';
    return { apel, jeruk, anggur, winner };
  };
  const bayes = calcBayesScores();

  const tabs: { id: Lab23Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'array', label: '1. Array', icon: Binary },
    { id: 'nested_if', label: '2. Nested If', icon: GitBranch },
    { id: 'nested_loop', label: '3. Nested Loop', icon: Repeat },
    { id: 'searching', label: '4. Searching', icon: Search },
    { id: 'sorting', label: '5. Sorting', icon: ArrowUpDown },
    { id: 'rule_based', label: '6. Rule-Based', icon: Stethoscope },
    { id: 'ml', label: '7. Machine Learning', icon: Brain },
  ];

  const switchTab = (t: Lab23Tab) => {
    setActiveTab(t);
    onComplete();
  };

  return (
    <div className="space-y-5">
      {/* Navigation pills for the 7 indicators */}
      <div className="flex flex-wrap gap-2 bg-violet-50/70 dark:bg-violet-950/25 p-3 rounded-2xl border border-violet-200 dark:border-violet-800/60">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => switchTab(t.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                active
                  ? 'bg-violet-600 text-white shadow-md'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-violet-400'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. ARRAY SIMULATOR */}
      {activeTab === 'array' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
          <div>
            <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
              Simulasi Memori Array `A` (Ubah Nilai &amp; Uji Pengindeksan 0-based)
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ubah angka di dalam sel array, pilih dua indeks `i` dan `j`, dan lihat hasil operasi numerasinya secara instan.
            </p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {arr.map((val, idx) => {
              const selected = idx === idxA || idx === idxB;
              return (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border text-center space-y-1.5 ${
                    selected
                      ? 'bg-violet-50 dark:bg-violet-950/40 border-violet-500 ring-2 ring-violet-400/40'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <span className="block text-[11px] font-mono font-bold text-violet-600 dark:text-violet-400">
                    A[{idx}]
                  </span>
                  <input
                    type="number"
                    value={val}
                    onChange={(e) => {
                      const copy = [...arr];
                      copy[idx] = Number(e.target.value);
                      setArr(copy);
                      onComplete();
                    }}
                    className="w-full text-center py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 font-mono font-bold text-sm"
                  />
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <div>
              <label className="block font-semibold mb-1">Pilih Indeks Pertama (i):</label>
              <select
                value={idxA}
                onChange={(e) => setIdxA(Number(e.target.value))}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
              >
                {arr.map((_, i) => (
                  <option key={i} value={i}>
                    A[{i}] (= {arr[i]})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">Pilih Indeks Kedua (j):</label>
              <select
                value={idxB}
                onChange={(e) => setIdxB(Number(e.target.value))}
                className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
              >
                {arr.map((_, i) => (
                  <option key={i} value={i}>
                    A[{i}] (= {arr[i]})
                  </option>
                ))}
              </select>
            </div>
            <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 font-mono">
              <div className="text-emerald-800 dark:text-emerald-300 font-bold">
                A[{idxA}] + A[{idxB}] = {arr[idxA]} + {arr[idxB]} = {arr[idxA] + arr[idxB]}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                Total Semua = {arr.reduce((a, b) => a + b, 0)} · Genap = {arr.filter((x) => x % 2 === 0).length}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. NESTED IF SIMULATOR */}
      {activeTab === 'nested_if' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
          <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
            Simulasi Pengondisian Bertingkat (Nested If Kelulusan)
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Nilai Akademik: <strong className="text-violet-600">{nilaiIf}</strong> (Syarat Luar: &gt;= 75)
                </label>
                <input
                  type="range"
                  min={40}
                  max={100}
                  value={nilaiIf}
                  onChange={(e) => {
                    setNilaiIf(Number(e.target.value));
                    onComplete();
                  }}
                  className="w-full accent-violet-600 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Persentase Kehadiran: <strong className="text-emerald-600">{hadirIf}%</strong> (Syarat Dalam: &gt;= 80%)
                </label>
                <input
                  type="range"
                  min={50}
                  max={100}
                  value={hadirIf}
                  onChange={(e) => {
                    setHadirIf(Number(e.target.value));
                    onComplete();
                  }}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
              <div className="p-3 rounded-xl bg-slate-950 text-emerald-300 font-mono text-xs leading-relaxed">
                <div className={nilaiIf >= 75 ? 'text-emerald-300 font-bold' : 'text-slate-500'}>
                  if nilai ({nilaiIf}) &gt;= 75:  # {nilaiIf >= 75 ? 'TRUE' : 'FALSE'}
                </div>
                <div className={nilaiIf >= 75 && hadirIf >= 80 ? 'pl-4 text-emerald-300 font-bold' : 'pl-4 text-slate-500'}>
                  if kehadiran ({hadirIf}) &gt;= 80: status = &quot;Lulus&quot;
                </div>
                <div className={nilaiIf >= 75 && hadirIf < 80 ? 'pl-4 text-amber-300 font-bold' : 'pl-4 text-slate-500'}>
                  else: status = &quot;Tidak Lulus (Kehadiran Kurang)&quot;
                </div>
                <div className={nilaiIf < 75 ? 'text-rose-400 font-bold' : 'text-slate-500'}>
                  else: status = &quot;Tidak Lulus (Nilai Kurang)&quot;
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center items-center p-6 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-center space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Keputusan Jalur Nested If
              </span>
              <div
                className={`px-5 py-3 rounded-2xl text-sm sm:text-base font-extrabold border ${
                  nilaiIf >= 75 && hadirIf >= 80
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-400'
                    : nilaiIf >= 75
                    ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-400'
                    : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border-rose-400'
                }`}
              >
                {nilaiIf >= 75
                  ? hadirIf >= 80
                    ? 'LULUS (Kedua Syarat Terpenuhi)'
                    : 'TIDAK LULUS (Kehadiran Kurang)'
                  : 'TIDAK LULUS (Nilai Akademik Kurang)'}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {nilaiIf < 75
                  ? 'Pengecekan dalam (kehadiran) bahkan TIDAK DIEKSEKUSI karena syarat luar (nilai >= 75) sudah False!'
                  : 'Syarat luar lolos → program masuk memeriksa syarat dalam (kehadiran >= 80%).'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 3. NESTED LOOP ANIMATION */}
      {activeTab === 'nested_loop' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                Animasi Perulangan Bersarang (Nested Loop Tabel Perkalian `i × j`)
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Setiap 1 putaran Loop Luar (`i`), Loop Dalam (`j`) berputar penuh dari 1 sampai {cols}. Total eksekusi = {rows} × {cols} = {rows * cols} kali!
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setLoopStep(0);
                  setIsPlayingLoop(true);
                }}
                className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Jalankan Animasi</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlayingLoop(false);
                  setLoopStep(0);
                }}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold">Loop Luar Baris `i`: {rows}</label>
              <input
                type="range"
                min={1}
                max={5}
                value={rows}
                onChange={(e) => {
                  setIsPlayingLoop(false);
                  setLoopStep(0);
                  setRows(Number(e.target.value));
                }}
                className="w-full accent-violet-600 cursor-pointer"
              />
            </div>
            <div>
              <label className="font-semibold">Loop Dalam Kolom `j`: {cols}</label>
              <input
                type="range"
                min={1}
                max={5}
                value={cols}
                onChange={(e) => {
                  setIsPlayingLoop(false);
                  setLoopStep(0);
                  setCols(Number(e.target.value));
                }}
                className="w-full accent-emerald-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
            {Array.from({ length: rows * cols }).map((_, idx) => {
              const r = Math.floor(idx / cols) + 1;
              const c = (idx % cols) + 1;
              const visible = loopStep === 0 || idx < loopStep;
              const active = loopStep > 0 && idx === loopStep - 1;
              return (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl border text-center font-mono text-xs transition-all ${
                    active
                      ? 'bg-emerald-600 text-white border-emerald-500 scale-105 shadow'
                      : visible
                      ? 'bg-violet-50 dark:bg-violet-950/30 border-violet-200 dark:border-violet-800 text-slate-800 dark:text-slate-100'
                      : 'opacity-25 bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <span className="block text-[10px] opacity-75">
                    i={r}, j={c}
                  </span>
                  <strong>{r * c}</strong>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. SEARCHING SIMULATOR */}
      {activeTab === 'searching' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                Perbandingan Efisiensi Sequential Search vs Binary Search
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ubah target pencarian dan coba matikan mode &quot;Array Terurut&quot; untuk melihat mengapa Binary Search gagal pada data acak!
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-bold bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={isSortedArr}
                onChange={(e) => {
                  setIsSortedArr(e.target.checked);
                  onComplete();
                }}
                className="accent-violet-600"
              />
              <span>Array Sudah Terurut (Sorted)</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold">Pilih Target Dicari:</span>
            {[12, 25, 56, 88, 99].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => {
                  setSearchTarget(num);
                  onComplete();
                }}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold cursor-pointer ${
                  searchTarget === num
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {num}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {searchSource.map((v, i) => (
              <div
                key={i}
                className={`px-3 py-2 rounded-lg border font-mono text-xs ${
                  v === searchTarget
                    ? 'bg-emerald-100 dark:bg-emerald-950 border-emerald-500 font-bold text-emerald-800 dark:text-emerald-200'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                [{i}]: {v}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 space-y-2">
              <strong className="block text-blue-800 dark:text-blue-300">
                Sequential Search ({searchStats.seqSteps.length} langkah perbandingan)
              </strong>
              <p className="font-mono text-[11px]">
                Urutan dicek: {searchStats.seqSteps.join(' → ')}
              </p>
              <p className="font-semibold">
                Hasil: {searchStats.seqFoundAt >= 0 ? `Ditemukan di indeks ${searchStats.seqFoundAt}` : 'Tidak ditemukan'}
              </p>
            </div>

            <div
              className={`p-4 rounded-xl border space-y-2 ${
                !isSortedArr && searchStats.seqFoundAt >= 0 && searchStats.binFoundAt < 0
                  ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-300'
                  : 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
              }`}
            >
              <strong className="block text-emerald-800 dark:text-emerald-300">
                Binary Search ({searchStats.binSteps.length} langkah perbandingan)
              </strong>
              <ul className="space-y-1 font-mono text-[11px]">
                {searchStats.binSteps.map((s, i) => (
                  <li key={i}>
                    Step {i + 1}: mid[{s.mid}]={s.val} → {s.dir}
                  </li>
                ))}
              </ul>
              {!isSortedArr && searchStats.seqFoundAt >= 0 && searchStats.binFoundAt < 0 ? (
                <div className="flex items-start gap-1.5 text-rose-600 font-bold">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>GAGAL MENDETEKSI DATA! Binary Search tidak boleh dipakai pada array acak!</span>
                </div>
              ) : (
                <p className="font-semibold">
                  Hasil: {searchStats.binFoundAt >= 0 ? `Ditemukan di indeks ${searchStats.binFoundAt}` : 'Tidak ditemukan'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. SORTING SIMULATOR */}
      {activeTab === 'sorting' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                Simulasi Bertahap Selection Sort &amp; Insertion Sort
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ubah deret angka (pisah koma) dan telusuri langkah pengurutannya tahap demi tahap.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setSortAlgo('selection');
                  setSortPassIdx(0);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  sortAlgo === 'selection' ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                Selection Sort
              </button>
              <button
                type="button"
                onClick={() => {
                  setSortAlgo('insertion');
                  setSortPassIdx(0);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  sortAlgo === 'insertion' ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
                }`}
              >
                Insertion Sort
              </button>
            </div>
          </div>

          <input
            type="text"
            value={sortInputText}
            onChange={(e) => {
              setSortInputText(e.target.value);
              setSortPassIdx(0);
            }}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono text-sm"
            placeholder="Contoh: 6, 3, 8, 5, 2"
          />

          <div className="flex flex-wrap gap-2">
            {sortPasses[safeSortPassIdx].state.map((num, idx) => (
              <div
                key={idx}
                className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-950/60 border border-violet-300 dark:border-violet-700 flex items-center justify-center font-mono font-extrabold text-base text-violet-800 dark:text-violet-200"
              >
                {num}
              </div>
            ))}
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs font-medium">
            {sortPasses[safeSortPassIdx].desc}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safeSortPassIdx === 0}
              onClick={() => setSortPassIdx((p) => Math.max(0, p - 1))}
              className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              ← Mundur
            </button>
            <button
              type="button"
              disabled={safeSortPassIdx >= sortPasses.length - 1}
              onClick={() => {
                setSortPassIdx((p) => Math.min(sortPasses.length - 1, p + 1));
                onComplete();
              }}
              className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              Langkah Selanjutnya ({safeSortPassIdx + 1}/{sortPasses.length}) →
            </button>
          </div>
        </div>
      )}

      {/* 6. RULE-BASED SIMULATOR */}
      {activeTab === 'rule_based' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
          <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
            Simulasi Sistem Pakar Rule-Based: Diagnosa Kesehatan Buku Teks
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
              <div>
                <label className="block font-semibold mb-1">
                  Suhu Badan: <strong>{suhu.toFixed(1)}°C</strong> (Batas Demam &gt; 37.5°C)
                </label>
                <input
                  type="range"
                  min={36.0}
                  max={40.0}
                  step={0.1}
                  value={suhu}
                  onChange={(e) => {
                    setSuhu(Number(e.target.value));
                    onComplete();
                  }}
                  className="w-full accent-rose-600 cursor-pointer"
                />
              </div>
              <label className="flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={batuk}
                  onChange={(e) => {
                    setBatuk(e.target.checked);
                    onComplete();
                  }}
                  className="accent-violet-600"
                />
                <span>Gejala Batuk (&quot;ya&quot;)</span>
              </label>
              <label className="flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={sakitKepala}
                  onChange={(e) => {
                    setSakitKepala(e.target.checked);
                    onComplete();
                  }}
                  className="accent-violet-600"
                />
                <span>Gejala Sakit Kepala (&quot;ya&quot;)</span>
              </label>
            </div>

            <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col justify-center items-center text-center space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Hasil Aturan IF-THEN Deterministik
              </span>
              <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                {getRuleDiagnosis()}
              </span>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                Rule-Based selalu konsisten mengikuti aturan baku yang ditulis pakar/manusia tanpa memerlukan dataset latih.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 7. MACHINE LEARNING SIMULATOR */}
      {activeTab === 'ml' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-5">
          <div>
            <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
              Eksplorasi Machine Learning (Regresi Linear &amp; Klasifikasi Naive Bayes)
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Berbeda dengan Rule-Based yang ditulis manual, Machine Learning menghitung model pola matematis langsung dari dataset latih.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Linear Regression */}
            <div className="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-3 text-xs">
              <strong className="block text-sm text-indigo-900 dark:text-indigo-200">
                1. Regresi Linear: Model Buku Siswa (Y = -59.6 + 0.7X)
              </strong>
              <label className="block font-semibold">
                Tinggi Badan Siswa (X): <strong className="text-indigo-600">{tinggiInput} cm</strong>
              </label>
              <input
                type="range"
                min={145}
                max={190}
                value={tinggiInput}
                onChange={(e) => {
                  setTinggiInput(Number(e.target.value));
                  onComplete();
                }}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-700 font-mono">
                Y = -59.6 + (0.7 × {tinggiInput}) = <strong className="text-indigo-600 text-sm">{predictedWeight} kg</strong>
              </div>
            </div>

            {/* Naive Bayes Classifier */}
            <div className="p-4 rounded-xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 space-y-3 text-xs">
              <strong className="block text-sm text-teal-900 dark:text-teal-200">
                2. Naive Bayes: Klasifikasi Buah Buku Siswa
              </strong>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Ukuran Buah:</label>
                  <select
                    value={buahUkuran}
                    onChange={(e) => {
                      setBuahUkuran(e.target.value as 'Kecil' | 'Sedang' | 'Besar');
                      onComplete();
                    }}
                    className="w-full p-2 rounded-lg border border-teal-300 dark:border-teal-700 bg-white dark:bg-slate-900"
                  >
                    <option value="Kecil">Kecil</option>
                    <option value="Sedang">Sedang</option>
                    <option value="Besar">Besar</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Rasa Buah:</label>
                  <select
                    value={buahRasa}
                    onChange={(e) => {
                      setBuahRasa(e.target.value as 'Manis' | 'Asam');
                      onComplete();
                    }}
                    className="w-full p-2 rounded-lg border border-teal-300 dark:border-teal-700 bg-white dark:bg-slate-900"
                  >
                    <option value="Manis">Manis</option>
                    <option value="Asam">Asam</option>
                  </select>
                </div>
              </div>
              <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-teal-200 dark:border-teal-700 font-mono space-y-1">
                <div>P(Apel|data) = {bayes.apel} · P(Jeruk|data) = {bayes.jeruk} · P(Anggur|data) = {bayes.anggur}</div>
                <div className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1 pt-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Prediksi Kelas Terkuat: {bayes.winner.toUpperCase()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
