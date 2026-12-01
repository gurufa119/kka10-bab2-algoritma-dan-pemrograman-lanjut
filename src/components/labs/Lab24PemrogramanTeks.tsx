import React, { useState } from 'react';
import { CheckCircle2, Play, Terminal, Cpu, AlertCircle } from 'lucide-react';

interface Lab24Props {
  onComplete: () => void;
}

interface ClassifyItem {
  id: string;
  sample: string;
  expected: 'Alami' | 'Pseudocode' | 'Source Code';
  reason: string;
}

const SNIPPETS: ClassifyItem[] = [
  {
    id: 'c1',
    sample: 'Buka aplikasi kalkulator di ponsel lalu masukkan angka panjang dan lebar ruang kelas.',
    expected: 'Alami',
    reason: 'Ditulis memakai kalimat bahasa sehari-hari manusia (Uraian Naratif).'
  },
  {
    id: 'c2',
    sample: 'IF suhu > 37.5 THEN OUTPUT "Demam" ELSE OUTPUT "Normal" ENDIF',
    expected: 'Pseudocode',
    reason: 'Memakai kata kunci semi-kode terstruktur tetapi tidak terikat sintaks kaku Python/C/Java.'
  },
  {
    id: 'c3',
    sample: 'suhu = float(input("Suhu: "))\nif suhu > 37.5:\n    print("Demam")',
    expected: 'Source Code',
    reason: 'Mengikuti sintaks resmi bahasa Python lengkap dengan `float(input())`, titik dua `:`, dan indentasi.'
  }
];

const PIPELINE_STAGES = [
  {
    id: 0,
    title: '1. Source Code',
    desc: 'Pemrogram menulis instruksi teks di editor atau notebook (file `.py`, `.c`, `.java`).',
    detail: 'Contoh: `print(10 + 5)` ditulis manusia dengan huruf alfabet yang mudah dibaca.'
  },
  {
    id: 1,
    title: '2. Compiler / Interpreter',
    desc: 'Mengecek tata bahasa (sintaks) lalu menerjemahkan kode teks menjadi instruksi mesin biner (0 dan 1).',
    detail: 'Jika ada typo seperti `pint()`, tahap ini menghentikan proses dan melaporkan SyntaxError!'
  },
  {
    id: 2,
    title: '3. Execute',
    desc: 'Prosesor CPU mengeksekusi instruksi mesin di memori RAM langkah demi langkah.',
    detail: 'ALU CPU menghitung `10 + 5 = 15`. Jika membagi dengan nol, terjadi Runtime Error di sini.'
  },
  {
    id: 3,
    title: '4. Output',
    desc: 'Hasil akhir eksekusi dikirim ke layar monitor terminal atau antarmuka pengguna.',
    detail: 'Console menampilkan angka `15` kepada pengguna.'
  }
];

export const Lab24PemrogramanTeks: React.FC<Lab24Props> = ({ onComplete }) => {
  const [classifications, setClassifications] = useState<Record<string, string>>({});
  const [activeStage, setActiveStage] = useState(0);
  const [injectTypo, setInjectTypo] = useState(false);

  const [toolChoice, setToolChoice] = useState<Record<string, string>>({
    colab: '',
    onlinegdb: ''
  });

  const handleClassify = (id: string, val: string) => {
    const next = { ...classifications, [id]: val };
    setClassifications(next);
    if (SNIPPETS.every((s) => next[s.id] === s.expected)) {
      onComplete();
    }
  };

  return (
    <div className="space-y-6">
      {/* Aktivitas 1: Simulator Siklus 4 Tahap Pemrograman Teks */}
      <div className="p-5 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Cpu className="w-4 h-4 text-amber-600" />
              <span>Aktivitas 1: Simulasi Siklus 4 Tahap Pemrograman Teks</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Klik setiap tahap atau aktifkan simulasi kesalahan sintaks untuk melihat bagaimana komputer memproses kode teks!
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={injectTypo}
              onChange={(e) => {
                setInjectTypo(e.target.checked);
                if (e.target.checked && activeStage > 1) setActiveStage(1);
              }}
              className="accent-rose-600"
            />
            <span>Simulasikan Typo (`pint(10+5)`)</span>
          </label>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {PIPELINE_STAGES.map((st) => {
            const blocked = injectTypo && st.id >= 2;
            const isActive = activeStage === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  if (!blocked) {
                    setActiveStage(st.id);
                    onComplete();
                  }
                }}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  blocked
                    ? 'opacity-45 bg-slate-100 dark:bg-slate-900 border-dashed border-rose-300 cursor-not-allowed'
                    : isActive
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-amber-500'
                }`}
              >
                <span className="block text-xs font-bold">{st.title}</span>
                <span className={`block text-[11px] mt-1 ${isActive ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'}`}>
                  {blocked ? 'Tertahan Compiler!' : st.desc}
                </span>
              </button>
            );
          })}
        </div>

        <div className={`p-4 rounded-xl border text-xs sm:text-sm ${
          injectTypo && activeStage === 1
            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 text-rose-800 dark:text-rose-200'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
        }`}>
          {injectTypo && activeStage === 1 ? (
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>
                <strong>Tahap Compiler/Interpreter Gagal!</strong> Karena tertulis `pint(10+5)`, penerjemah menghentikan pipeline sebelum tahap Execute &amp; Output sempat berjalan.
              </span>
            </div>
          ) : (
            <div>
              <strong>Status ({PIPELINE_STAGES[activeStage].title}):</strong> {PIPELINE_STAGES[activeStage].detail}
            </div>
          )}
        </div>
      </div>

      {/* Aktivitas 2: Membedakan Bahasa Sehari-hari, Pseudocode, dan Source Code */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
        <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-600" />
          <span>Aktivitas 2: Klasifikasikan Bahasa Sehari-hari vs Pseudocode vs Source Code</span>
        </h3>

        <div className="space-y-3">
          {SNIPPETS.map((item) => {
            const chosen = classifications[item.id];
            const isCorrect = chosen === item.expected;
            return (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2.5"
              >
                <pre className="p-3 rounded-lg bg-slate-950 text-emerald-300 text-xs font-mono whitespace-pre-wrap">
                  {item.sample}
                </pre>
                <div className="flex flex-wrap items-center gap-2">
                  {(['Alami', 'Pseudocode', 'Source Code'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleClassify(item.id, opt)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border transition-colors ${
                        chosen === opt
                          ? isCorrect
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {opt === 'Alami' ? 'Bahasa Sehari-hari' : opt}
                    </button>
                  ))}
                  {chosen && (
                    <span className={`text-xs font-semibold ml-1 ${isCorrect ? 'text-emerald-600' : 'text-rose-500'}`}>
                      {isCorrect ? `✓ Benar! ${item.reason}` : '✗ Kurang tepat, cek struktur kata kunci & simbol sintaksnya.'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Aktivitas 3: Pemilihan Tool Lingkungan Pemrograman */}
      <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Play className="w-4 h-4 text-blue-600" />
          <span>Aktivitas 3: Kenali Peran Tool Pemrograman Daring</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
            <strong className="block text-sm text-slate-900 dark:text-white">Google Colab (.ipynb)</strong>
            <select
              value={toolChoice.colab}
              onChange={(e) => {
                setToolChoice((prev) => ({ ...prev, colab: e.target.value }));
                if (e.target.value === 'ml') onComplete();
              }}
              className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 cursor-pointer"
            >
              <option value="">-- Pilih Fungsi Utama --</option>
              <option value="ml">Notebook Python berbasis Cloud per sel, unggul untuk Data Science &amp; Scikit-Learn</option>
              <option value="c_only">Compiler offline khusus bahasa C dan Assembly</option>
            </select>
            {toolChoice.colab === 'ml' && (
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Tepat!
              </span>
            )}
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
            <strong className="block text-sm text-slate-900 dark:text-white">OnlineGDB</strong>
            <select
              value={toolChoice.onlinegdb}
              onChange={(e) => {
                setToolChoice((prev) => ({ ...prev, onlinegdb: e.target.value }));
                if (e.target.value === 'multi') onComplete();
              }}
              className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 cursor-pointer"
            >
              <option value="">-- Pilih Fungsi Utama --</option>
              <option value="multi">Compiler &amp; debugger online multi-bahasa (C, C++, Java, Python) dengan terminal &amp; breakpoint</option>
              <option value="design">Aplikasi desain grafis untuk menggambar poster</option>
            </select>
            {toolChoice.onlinegdb === 'multi' && (
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Tepat!
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
