import React, { useState } from 'react';
import { Code2, CheckCircle2, XCircle, Eye, Bug } from 'lucide-react';

interface Lab25Props {
  onComplete: () => void;
}

type ConceptKey = 'hello' | 'ifelse' | 'loop';

const CONCEPTS: Record<ConceptKey, { label: string; c: string; python: string; java: string; note: string }> = {
  hello: {
    label: 'Cetak Output Dasar',
    c: '#include <stdio.h>\nint main() {\n    printf("Halo KKA!\\n");\n    return 0;\n}',
    python: '# Tanpa fungsi main wajib\nprint("Halo KKA!")',
    java: 'public class Halo {\n    public static void main(String[] args) {\n        System.out.println("Halo KKA!");\n    }\n}',
    note: 'C dan Java wajib punya titik masuk `main` serta titik koma (;), sedangkan Python langsung menulis `print()` tanpa `;`.'
  },
  ifelse: {
    label: 'Percabangan IF-ELSE',
    c: 'int nilai = 80;\nif (nilai >= 75) {\n    printf("Lulus");\n} else {\n    printf("Remedial");\n}',
    python: 'nilai = 80\nif nilai >= 75:\n    print("Lulus")\nelse:\n    print("Remedial")',
    java: 'int nilai = 80;\nif (nilai >= 75) {\n    System.out.println("Lulus");\n} else {\n    System.out.println("Remedial");\n}',
    note: 'C & Java membungkus syarat dengan `(...)` dan blok dengan `{ ... }`. Python memakai `:` dan indentasi menjorok ke dalam.'
  },
  loop: {
    label: 'Perulangan FOR 1..3',
    c: 'for (int i = 1; i <= 3; i++) {\n    printf("%d ", i);\n}',
    python: 'for i in range(1, 4):\n    print(i, end=" ")',
    java: 'for (int i = 1; i <= 3; i++) {\n    System.out.print(i + " ");\n}',
    note: 'Perhatikan `range(1, 4)` di Python berhenti sebelum 4 (menghasilkan 1, 2, 3), setara dengan `i <= 3` di C & Java.'
  }
};

export const Lab25Sintaks: React.FC<Lab25Props> = ({ onComplete }) => {
  const [concept, setConcept] = useState<ConceptKey>('ifelse');
  const [predictAnswer, setPredictAnswer] = useState<number | null>(null);
  const [blank1, setBlank1] = useState('');
  const [blank2, setBlank2] = useState('');
  const [spotLine, setSpotLine] = useState<number | null>(null);

  const blankCorrect = blank1 === ':' && blank2 === 'int';

  return (
    <div className="space-y-6">
      {/* 1. Komparator 3 Bahasa (C, Python, Java) */}
      <div className="p-5 rounded-2xl bg-cyan-50/50 dark:bg-cyan-950/20 border border-cyan-200 dark:border-cyan-800/60 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Code2 className="w-4 h-4 text-cyan-600" />
              <span>Aktivitas 1: Bandingkan Konsep Sama dalam C, Python, &amp; Java</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Pilih topik logika untuk membandingkan perbedaan sintaks ketiga bahasa secara berdampingan.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(CONCEPTS) as ConceptKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setConcept(key);
                  onComplete();
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  concept === key
                    ? 'bg-cyan-600 text-white shadow'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {CONCEPTS[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {[
            { title: 'Bahasa C', code: CONCEPTS[concept].c, color: 'text-sky-300' },
            { title: 'Bahasa Python', code: CONCEPTS[concept].python, color: 'text-emerald-300' },
            { title: 'Bahasa Java', code: CONCEPTS[concept].java, color: 'text-amber-300' },
          ].map((lang) => (
            <div key={lang.title} className="rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
              <div className="px-3 py-1.5 bg-slate-900 border-b border-slate-800 text-[11px] font-bold text-slate-300">
                {lang.title}
              </div>
              <pre className={`p-3 text-xs font-mono overflow-x-auto leading-relaxed ${lang.color}`}>
                {lang.code}
              </pre>
            </div>
          ))}
        </div>

        <p className="text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 p-3 rounded-xl border border-cyan-200 dark:border-cyan-800">
          <strong>Poin Kunci Perbandingan:</strong> {CONCEPTS[concept].note}
        </p>
      </div>

      {/* 2. Prediksi Output & Lengkapi Sintaks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <Eye className="w-4 h-4" />
            <span>AKTIVITAS 2: PREDIKSI KELUARAN PROGRAM</span>
          </div>
          <pre className="p-3 rounded-xl bg-slate-950 text-emerald-300 text-xs font-mono overflow-x-auto">
{`x = 4
y = 3
for i in range(2):
    x = x + y
print(x)`}
          </pre>
          <div className="grid grid-cols-2 gap-2">
            {[7, 10, 12, 14].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  setPredictAnswer(val);
                  if (val === 10) onComplete();
                }}
                className={`p-2.5 rounded-xl border font-mono text-xs font-bold cursor-pointer ${
                  predictAnswer === val
                    ? val === 10
                      ? 'bg-emerald-50 dark:bg-emerald-950 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-50 dark:bg-rose-950 border-rose-400 text-rose-700 dark:text-rose-300'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                Output: {val}
              </button>
            ))}
          </div>
          {predictAnswer !== null && (
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {predictAnswer === 10
                ? '✓ Tepat! Iterasi 1: x = 4 + 3 = 7. Iterasi 2: x = 7 + 3 = 10.'
                : '✗ Hitung ulang: loop range(2) berjalan 2 kali (i=0 dan i=1), setiap kali x ditambah 3.'}
            </p>
          )}
        </div>

        {/* Lengkapi Kode */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 dark:text-blue-400">
            <Code2 className="w-4 h-4" />
            <span>AKTIVITAS 3: LENGKAPI SINTAKS PYTHON</span>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950 text-slate-100 font-mono text-xs space-y-2">
            <div>
              umur ={' '}
              <select
                value={blank2}
                onChange={(e) => {
                  setBlank2(e.target.value);
                  if (blank1 === ':' && e.target.value === 'int') onComplete();
                }}
                className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-600"
              >
                <option value="">[?]</option>
                <option value="int">int</option>
                <option value="str">str</option>
                <option value="printf">printf</option>
              </select>
              (input(&quot;Umur: &quot;))
            </div>
            <div>
              if umur &gt;= 17
              <select
                value={blank1}
                onChange={(e) => {
                  setBlank1(e.target.value);
                  if (e.target.value === ':' && blank2 === 'int') onComplete();
                }}
                className="px-1.5 py-0.5 ml-1 rounded bg-slate-800 text-amber-300 border border-slate-600"
              >
                <option value="">[?]</option>
                <option value=";">;</option>
                <option value=":">:</option>
                <option value="{">{`{`}</option>
              </select>
            </div>
            <div className="pl-4 text-emerald-300">print(&quot;Sudah cukup umur membuat KTP&quot;)</div>
          </div>

          {blank1 && blank2 && (
            <div className={`text-xs font-bold flex items-center gap-1.5 ${blankCorrect ? 'text-emerald-600' : 'text-rose-500'}`}>
              {blankCorrect ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Sintaks Lengkap &amp; Valid! `int()` mengonversi input menjadi angka, `:` menutup header `if`.</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" />
                  <span>Belum tepat! Di Python perbandingan angka memerlukan `int(...)` dan header `if` diakhiri titik dua `:`.</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 3. Spot the Syntax Error */}
      <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-rose-600 dark:text-rose-400">
          <Bug className="w-4 h-4" />
          <span>AKTIVITAS 4: KLIK BARIS YANG SALAH SINTAKSNYA (BAHASA JAVA)</span>
        </div>
        <div className="rounded-xl overflow-hidden bg-slate-950 border border-slate-800 font-mono text-xs divide-y divide-slate-900">
          {[
            'public class CekSkor {',
            '    public static void main(String[] args) {',
            '        int skor = 90;',
            '        System.out.println("Skor Anda: " + skor)',
            '    }',
            '}',
          ].map((line, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setSpotLine(i);
                if (i === 3) onComplete();
              }}
              className={`w-full text-left px-4 py-2 flex items-center gap-3 cursor-pointer transition-colors ${
                spotLine === i
                  ? i === 3
                    ? 'bg-emerald-900/60 text-emerald-200'
                    : 'bg-rose-900/60 text-rose-200'
                  : 'text-slate-300 hover:bg-slate-900'
              }`}
            >
              <span className="text-slate-500 w-5">{i + 1}</span>
              <span>{line}</span>
            </button>
          ))}
        </div>
        {spotLine !== null && (
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {spotLine === 3
              ? '✓ Tepat sekali! Baris 4 lupa tanda titik koma (;) di akhir perintah `System.out.println(...)`.'
              : `✗ Baris ${spotLine + 1} sudah benar secara sintaks Java. Periksa baris yang belum ditutup titik koma (;).`}
          </p>
        )}
      </div>
    </div>
  );
};
