import React, { useState } from 'react';
import { AdaptiveLearningState, LeaderboardEntry } from '../types';
import { upsertLeaderboard } from '../utils/learningStore';
import { MathView } from './MathView';
import {
  Trophy,
  RotateCcw,
  Flag,
  Car,
  Zap,
  Play,
  Check,
  X,
  Edit2,
  Award,
  Flame,
  Lightbulb,
  Target,
  ShieldCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface GameViewProps {
  adaptiveState: AdaptiveLearningState;
  onUpdateState: (updater: (prev: AdaptiveLearningState) => AdaptiveLearningState) => void;
}

type MissionId = 'all' | '2.1-2.2' | '2.3' | '2.4-2.6';

interface BattleQuestion {
  id: number;
  missionGroup: '2.1-2.2' | '2.3' | '2.4-2.6';
  level: 1 | 2 | 3;
  question: string;
  options: string[];
  correct: number;
  topic: string;
  feedback: string;
}

const BATTLE_QUESTIONS: BattleQuestion[] = [
  // 2.1 - 2.2 Logika & Flowchart
  {
    id: 1,
    missionGroup: '2.1-2.2',
    level: 1,
    question: 'Agar tidak ambigu (definiteness), instruksi algoritma menghitung luas segitiga yang benar harus dimulai dengan...',
    options: ['Langsung cetak hasil akhir', 'Input nilai alas dan tinggi terlebih dahulu', 'Menggambar oval End', 'Menggunakan variabel tanpa nilai'],
    correct: 1,
    topic: 'Materi 2.1 · IPO',
    feedback: 'Prinsip IPO mewajibkan Input (alas & tinggi) diterima sebelum Proses perhitungan dijalankan.'
  },
  {
    id: 2,
    missionGroup: '2.1-2.2',
    level: 2,
    question: 'Pada flowchart seleksi nilai `Nilai >= 75?`, jika input nilai adalah 74, jalur yang diambil dan simbol yang menampilkannya adalah...',
    options: ['Jalur Ya → Persegi Panjang', 'Jalur Tidak → Jajar Genjang Output "Remedial"', 'Jalur Ya → Belah Ketupat', 'Berhenti tanpa output'],
    correct: 1,
    topic: 'Materi 2.2 · Selection',
    feedback: '74 >= 75 bernilai False (Tidak), sehingga menuju jalur Tidak dan dicetak dengan simbol I/O Jajar Genjang.'
  },
  {
    id: 3,
    missionGroup: '2.1-2.2',
    level: 3,
    question: 'Sebuah loop `While counter <= 8` dimulai dari `counter = 2` dengan kenaikan `counter += 3`. Berapa kali blok loop dijalankan?',
    options: ['2 kali', '3 kali (counter = 2, 5, 8)', '4 kali', '6 kali'],
    correct: 1,
    topic: 'Materi 2.2 · Numerasi Loop',
    feedback: 'Nilai counter yang memenuhi <= 8 adalah 2, 5, dan 8 (3 kali). Saat menjadi 11, loop berhenti.'
  },
  {
    id: 4,
    missionGroup: '2.1-2.2',
    level: 2,
    question: 'Mengapa panah perulangan flowchart tidak boleh diarahkan kembali ke kotak inisialisasi `i = 1`?',
    options: ['Karena warna panah menjadi merah', 'Karena `i` terus direset ke 1 sehingga menyebabkan Infinite Loop', 'Karena simbol Oval hilang', 'Karena Java melarang angka 1'],
    correct: 1,
    topic: 'Materi 2.2 · Analisis HOTS',
    feedback: 'Mengarahkan kembali ke inisialisasi membuat variabel penghitung gagal bertambah menuju syarat berhenti.'
  },

  // 2.3 Terstruktur & AI
  {
    id: 5,
    missionGroup: '2.3',
    level: 1,
    question: 'Diberikan array `A = [14, 9, 22, 7]`. Berapakah hasil operasi `A[1] + A[2]`?',
    options: ['23', '31', '36', '16'],
    correct: 1,
    topic: 'Materi 2.3 · Array',
    feedback: 'Indeks dimulai dari 0: A[1] = 9 dan A[2] = 22. Maka 9 + 22 = 31.'
  },
  {
    id: 6,
    missionGroup: '2.3',
    level: 2,
    question: 'Untuk mencari NIM di antara 1.000 data terurut dengan jumlah perbandingan maksimal 10 langkah, algoritma yang dipilih adalah...',
    options: ['Sequential Search', 'Binary Search', 'Selection Sort', 'Linear Regression'],
    correct: 1,
    topic: 'Materi 2.3 · Searching',
    feedback: 'Binary Search membagi dua area pencarian tiap langkah: ⌈log2(1000)⌉ = 10 langkah pada data terurut.'
  },
  {
    id: 7,
    missionGroup: '2.3',
    level: 3,
    question: 'Pada Selection Sort array `[9, 4, 7, 2]`, bagaimana susunan array tepat setelah pass PERTAMA (ascending)?',
    options: ['[4, 9, 7, 2]', '[2, 4, 7, 9]', '[2, 9, 7, 4]', '[4, 7, 2, 9]'],
    correct: 2,
    topic: 'Materi 2.3 · Sorting Trace',
    feedback: 'Nilai terkecil (2) ditukar langsung dengan elemen paling depan indeks 0 (9), menghasilkan [2, 9, 7, 4].'
  },
  {
    id: 8,
    missionGroup: '2.3',
    level: 3,
    question: 'Model regresi linear `Y = -59.6 + 0.7X` memprediksi berat badan untuk tinggi `X = 180 cm` sebesar...',
    options: ['62.9 kg', '66.4 kg', '59.6 kg', '70.0 kg'],
    correct: 1,
    topic: 'Materi 2.3 · Machine Learning',
    feedback: 'Y = -59.6 + (0.7 × 180) = -59.6 + 126.0 = 66.4 kg.'
  },

  // 2.4 - 2.6 Pemrograman Teks, Sintaks & Debugging
  {
    id: 9,
    missionGroup: '2.4-2.6',
    level: 1,
    question: 'Urutan 4 tahap eksekusi pemrograman teks yang benar hingga menghasilkan tampilan layar adalah...',
    options: ['Execute → Source Code → Output → Compiler', 'Source Code → Compiler → Execute → Output', 'Output → Compiler → Source Code → Execute', 'Compiler → Execute → Source Code → Output'],
    correct: 1,
    topic: 'Materi 2.4 · Pemrograman Teks',
    feedback: 'Kode sumber (Source Code) diterjemahkan Compiler, dijalankan CPU (Execute), lalu tampil Output.'
  },
  {
    id: 10,
    missionGroup: '2.4-2.6',
    level: 2,
    question: 'Pada Python, baris `umur = input("Umur: "); print(2025 - umur)` memicu `TypeError`. Penyebab dan solusinya adalah...',
    options: ['Lupa titik koma `;`', '`input()` menghasilkan string, harus dibungkus `int(input("Umur: "))`', 'Angka 2025 tidak valid', 'Ganti `print` menjadi `printf`'],
    correct: 1,
    topic: 'Materi 2.5 · Type Casting',
    feedback: 'Nilai dari `input()` selalu bertipe string (`str`), perlu `int()` untuk operasi pengurangan aritmatika.'
  },
  {
    id: 11,
    missionGroup: '2.4-2.6',
    level: 3,
    question: 'Program menghitung rata-rata 80, 90, 70 memakai rumus `rata = a + b + c / 3` dan mencetak 193.3 tanpa eror merah. Ini termasuk...',
    options: ['Syntax Error karena kurang titik koma', 'Runtime Error karena division by zero', 'Logic Error akibat kesalahan prioritas tanda kurung `(a + b + c) / 3`', 'Hardware Error'],
    correct: 2,
    topic: 'Materi 2.6 · Debugging HOTS',
    feedback: 'Program berjalan mulus tanpa crash namun hasilnya keliru karena pembagian dikerjakan sebelum penjumlahan.'
  },
  {
    id: 12,
    missionGroup: '2.4-2.6',
    level: 2,
    question: 'Manakah penulisan struktur `IF` Bahasa Java yang benar tanpa Syntax Error?',
    options: ['`if x > 10: System.out.println("Lulus")`', '`if (x > 10) { System.out.println("Lulus"); }`', '`if (x > 10) printf("Lulus")`', '`if x > 10 then print("Lulus");`'],
    correct: 1,
    topic: 'Materi 2.5 · Sintaks Java',
    feedback: 'Java memakai kurung kondisi `(...)`, blok `{ ... }`, `System.out.println()`, dan titik koma `;`.'
  },
];

const MISSIONS: { id: MissionId; label: string; desc: string }[] = [
  { id: 'all', label: 'Misi Komplit Bab 2 (8 Soal/Tim)', desc: 'Campuran Logika, AI, Sintaks, & Debugging bertingkat' },
  { id: '2.1-2.2', label: 'Misi Logika & Flowchart (2.1–2.2)', desc: 'Fokus IPO, Sequence, Selection, dan Iteration' },
  { id: '2.3', label: 'Misi Algoritma & AI (2.3)', desc: 'Fokus Array, Searching, Sorting, & Regresi ML' },
  { id: '2.4-2.6', label: 'Misi Koding & Debugging (2.4–2.6)', desc: 'Fokus C/Python/Java & Analisis Bug' },
];

interface TeamBattleState {
  qIndex: number;
  pos: number; // 0..100m
  score: number;
  correctCount: number;
  answeredCount: number;
  streak: number;
  maxStreak: number;
  hintsLeft: number;
  hiddenOptions: number[];
  feedback: { type: 'correct' | 'wrong'; msg: string } | null;
  finished: boolean;
}

function initialTeamState(): TeamBattleState {
  return {
    qIndex: 0,
    pos: 0,
    score: 0,
    correctCount: 0,
    answeredCount: 0,
    streak: 0,
    maxStreak: 0,
    hintsLeft: 2,
    hiddenOptions: [],
    feedback: null,
    finished: false,
  };
}

export const GameView: React.FC<GameViewProps> = ({ adaptiveState, onUpdateState }) => {
  const [team1Name, setTeam1Name] = useState('Kelompok Algoritma');
  const [team2Name, setTeam2Name] = useState('Kelompok Kecerdasan AI');
  const [isEditingNames, setIsEditingNames] = useState(false);
  const [selectedMission, setSelectedMission] = useState<MissionId>('all');

  const [gameState, setGameState] = useState<'lobby' | 'playing' | 'finished'>('lobby');
  const [activeQuestions, setActiveQuestions] = useState<BattleQuestion[]>(BATTLE_QUESTIONS.slice(0, 8));
  const [t1, setT1] = useState<TeamBattleState>(initialTeamState());
  const [t2, setT2] = useState<TeamBattleState>(initialTeamState());
  const [winnerSummary, setWinnerSummary] = useState<{
    winnerName: string;
    reason: string;
    badges1: string[];
    badges2: string[];
  } | null>(null);

  const buildMissionQuestions = (mId: MissionId): BattleQuestion[] => {
    const pool = mId === 'all' ? BATTLE_QUESTIONS : BATTLE_QUESTIONS.filter((q) => q.missionGroup === mId);
    // Keep ordered by level 1 -> 2 -> 3 for progressive challenge
    return [...pool].sort((a, b) => a.level - b.level).slice(0, 8);
  };

  const startGame = () => {
    const qs = buildMissionQuestions(selectedMission);
    setActiveQuestions(qs);
    setT1(initialTeamState());
    setT2(initialTeamState());
    setWinnerSummary(null);
    setGameState('playing');
  };

  const computeBadges = (team: TeamBattleState): string[] => {
    const badges: string[] = [];
    const acc = team.answeredCount > 0 ? Math.round((team.correctCount / team.answeredCount) * 100) : 0;
    if (acc >= 85) badges.push('Logika Presisi');
    if (team.maxStreak >= 3) badges.push('Combo Master');
    if (team.hintsLeft >= 1 && team.correctCount >= 3) badges.push('Ahli Strategi');
    if (team.pos >= 100) badges.push('Finisher 100m');
    return badges;
  };

  const finalizeMatch = (finalT1: TeamBattleState, finalT2: TeamBattleState) => {
    const acc1 = finalT1.answeredCount > 0 ? Math.round((finalT1.correctCount / finalT1.answeredCount) * 100) : 0;
    const acc2 = finalT2.answeredCount > 0 ? Math.round((finalT2.correctCount / finalT2.answeredCount) * 100) : 0;

    // Strategy & accuracy weighted final score
    const total1 = finalT1.score + Math.round(acc1 * 0.5) + finalT1.pos;
    const total2 = finalT2.score + Math.round(acc2 * 0.5) + finalT2.pos;

    let winnerName = team1Name;
    let reason = `Unggul skor strategis (${total1} poin vs ${total2} poin) dengan akurasi ${acc1}%.`;
    if (total2 > total1) {
      winnerName = team2Name;
      reason = `Unggul skor strategis (${total2} poin vs ${total1} poin) dengan akurasi ${acc2}%.`;
    } else if (total1 === total2) {
      winnerName = acc1 >= acc2 ? team1Name : team2Name;
      reason = `Skor imbang (${total1}), ditentukan oleh ketepatan akurasi tertinggi.`;
    }

    const badges1 = computeBadges(finalT1);
    const badges2 = computeBadges(finalT2);

    const missionLabel = MISSIONS.find((m) => m.id === selectedMission)?.label || 'Battle Coding';

    const entry1: LeaderboardEntry = {
      id: `${Date.now()}-1`,
      teamName: team1Name,
      opponentName: team2Name,
      missionLabel,
      score: total1,
      accuracy: acc1,
      badges: badges1,
      playedAt: new Date().toLocaleTimeString('id-ID'),
    };
    const entry2: LeaderboardEntry = {
      id: `${Date.now()}-2`,
      teamName: team2Name,
      opponentName: team1Name,
      missionLabel,
      score: total2,
      accuracy: acc2,
      badges: badges2,
      playedAt: new Date().toLocaleTimeString('id-ID'),
    };

    onUpdateState((prev) => ({
      ...prev,
      leaderboard: upsertLeaderboard(upsertLeaderboard(prev.leaderboard, entry1), entry2),
    }));

    setWinnerSummary({ winnerName, reason, badges1, badges2 });
    setGameState('finished');
    confetti({ particleCount: 110, spread: 70, origin: { y: 0.6 } });
  };

  const handleUseHint = (teamNum: 1 | 2) => {
    const team = teamNum === 1 ? t1 : t2;
    const setTeam = teamNum === 1 ? setT1 : setT2;
    if (gameState !== 'playing' || team.hintsLeft <= 0 || team.hiddenOptions.length > 0 || team.feedback) return;

    const q = activeQuestions[team.qIndex];
    const wrongIndices = q.options
      .map((_, i) => i)
      .filter((i) => i !== q.correct)
      .slice(0, 2);

    setTeam((prev) => ({
      ...prev,
      hintsLeft: prev.hintsLeft - 1,
      hiddenOptions: wrongIndices,
    }));
  };

  const handleAnswer = (teamNum: 1 | 2, optionIdx: number) => {
    const team = teamNum === 1 ? t1 : t2;
    const setTeam = teamNum === 1 ? setT1 : setT2;
    const otherTeam = teamNum === 1 ? t2 : t1;

    if (gameState !== 'playing' || team.feedback !== null || team.finished) return;

    const q = activeQuestions[team.qIndex];
    const isCorrect = optionIdx === q.correct;
    const stepDistance = Math.ceil(100 / Math.max(4, activeQuestions.length));

    if (isCorrect) {
      const nextStreak = team.streak + 1;
      const levelPoints = q.level === 3 ? 30 : q.level === 2 ? 20 : 15;
      const comboBonus = nextStreak >= 2 ? nextStreak * 5 : 0;
      const newPos = Math.min(100, team.pos + stepDistance);

      const updated: TeamBattleState = {
        ...team,
        pos: newPos,
        score: team.score + levelPoints + comboBonus,
        correctCount: team.correctCount + 1,
        answeredCount: team.answeredCount + 1,
        streak: nextStreak,
        maxStreak: Math.max(team.maxStreak, nextStreak),
        feedback: {
          type: 'correct',
          msg: `Tepat! +${levelPoints + comboBonus} Poin (${q.feedback})`,
        },
      };
      setTeam(updated);

      setTimeout(() => {
        const isDone = newPos >= 100 || updated.qIndex + 1 >= activeQuestions.length;
        const afterDelay: TeamBattleState = {
          ...updated,
          feedback: null,
          hiddenOptions: [],
          qIndex: isDone ? updated.qIndex : updated.qIndex + 1,
          finished: isDone,
        };
        setTeam(afterDelay);

        if (isDone) {
          finalizeMatch(teamNum === 1 ? afterDelay : otherTeam, teamNum === 2 ? afterDelay : otherTeam);
        }
      }, 900);
    } else {
      const updated: TeamBattleState = {
        ...team,
        pos: Math.max(0, team.pos - 5),
        answeredCount: team.answeredCount + 1,
        streak: 0,
        feedback: {
          type: 'wrong',
          msg: `Kurang tepat (-5m). Analisis: ${q.feedback}`,
        },
      };
      setTeam(updated);

      setTimeout(() => {
        setTeam((prev) => ({ ...prev, feedback: null }));
      }, 1300);
    }
  };

  const renderTeamPanel = (teamNum: 1 | 2, name: string, team: TeamBattleState) => {
    const q = activeQuestions[team.qIndex];
    const isBlue = teamNum === 1;
    const acc = team.answeredCount > 0 ? Math.round((team.correctCount / team.answeredCount) * 100) : 100;

    return (
      <div
        className={`bg-white dark:bg-slate-900 border-2 ${
          isBlue ? 'border-blue-500/40' : 'border-emerald-500/40'
        } rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col justify-between relative overflow-hidden`}
      >
        {team.feedback && (
          <div
            className={`absolute inset-0 backdrop-blur-xs flex items-center justify-center z-10 p-4 ${
              team.feedback.type === 'correct' ? 'bg-emerald-500/20' : 'bg-rose-500/20'
            }`}
          >
            <div
              className={`max-w-sm p-4 rounded-2xl text-white font-bold text-xs sm:text-sm shadow-xl flex items-start gap-2.5 ${
                team.feedback.type === 'correct' ? 'bg-emerald-600' : 'bg-rose-600'
              }`}
            >
              {team.feedback.type === 'correct' ? (
                <Check className="w-5 h-5 shrink-0 mt-0.5" />
              ) : (
                <X className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <span>{team.feedback.msg}</span>
            </div>
          </div>
        )}

        <div>
          {/* Team Header + Strategy Badges */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-lg ${
                  isBlue ? 'bg-blue-600' : 'bg-emerald-600'
                } text-white flex items-center justify-center font-bold text-sm`}
              >
                {isBlue ? 'A' : 'B'}
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                  {name}
                </h3>
                <span className="text-[11px] text-slate-500 font-medium">
                  Soal {team.qIndex + 1}/{activeQuestions.length} · Level {q.level} · Akurasi {acc}%
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {team.streak >= 2 && (
                <span className="px-2 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 text-[11px] font-bold flex items-center gap-1">
                  <Flame className="w-3 h-3" />
                  Combo {team.streak}x
                </span>
              )}
              <span
                className={`font-mono font-bold text-sm sm:text-base ${
                  isBlue ? 'text-blue-600 dark:text-blue-400' : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {team.score} Poin
              </span>
            </div>
          </div>

          {/* Question Body */}
          <div
            className={`p-4 rounded-xl border mb-4 min-h-[88px] flex items-center ${
              isBlue
                ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-100 dark:border-blue-900/40'
                : 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/40'
            }`}
          >
            <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
              <MathView text={q.question} />
            </div>
          </div>

          {/* Options */}
          <div className="space-y-2">
            {q.options.map((option, idx) => {
              const hiddenByHint = team.hiddenOptions.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={team.feedback !== null || hiddenByHint}
                  onClick={() => handleAnswer(teamNum, idx)}
                  className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm font-medium flex items-center gap-3 transition-colors ${
                    hiddenByHint
                      ? 'opacity-25 line-through bg-slate-100 dark:bg-slate-800 border-slate-200 cursor-not-allowed'
                      : isBlue
                      ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-blue-50 hover:border-blue-500 dark:hover:bg-blue-950/40 text-slate-800 dark:text-slate-200 cursor-pointer'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-emerald-50 hover:border-emerald-500 dark:hover:bg-emerald-950/40 text-slate-800 dark:text-slate-200 cursor-pointer'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-md font-bold flex items-center justify-center text-xs shrink-0 ${
                      isBlue
                        ? 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300'
                        : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="grow">
                    <MathView text={option} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Taktik & Topik */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[11px]">
          <span className="text-slate-400">{q.topic}</span>
          <button
            type="button"
            disabled={team.hintsLeft <= 0 || team.hiddenOptions.length > 0 || team.feedback !== null}
            onClick={() => handleUseHint(teamNum)}
            className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 font-bold flex items-center gap-1 disabled:opacity-40 cursor-pointer"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Taktik 50:50 ({team.hintsLeft})</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Top Header Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              <Zap className="w-4 h-4" />
              <span>BATTLE CODING · GAME-BASED LEARNING MANDIRI 2 KELOMPOK</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Battle Coding: Arena Tantangan Logika &amp; Strategi
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Setiap tim berjalan mandiri tanpa saling menunggu. Kemenangan tidak hanya ditentukan kecepatan, tetapi oleh **ketepatan akurasi, combo analisis, dan strategi taktik 50:50**.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsEditingNames(!isEditingNames)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>{isEditingNames ? 'Simpan Nama' : 'Ubah Nama Tim'}</span>
            </button>
            <button
              type="button"
              onClick={startGame}
              className="px-4 py-2 text-xs sm:text-sm font-bold rounded-xl bg-emerald-600 text-white hover:bg-emerald-500 transition-colors shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{gameState === 'playing' ? 'Mulai Ulang Misi' : 'Mulai Battle'}</span>
            </button>
          </div>
        </div>

        {/* Custom Team Names */}
        {isEditingNames && (
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-blue-600 dark:text-blue-400 mb-1">
                Nama Kelompok 1 (Sisi Kiri / Biru):
              </label>
              <input
                type="text"
                value={team1Name}
                onChange={(e) => setTeam1Name(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-blue-50/50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg text-slate-900 dark:text-white font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-emerald-600 dark:text-emerald-400 mb-1">
                Nama Kelompok 2 (Sisi Kanan / Hijau):
              </label>
              <input
                type="text"
                value={team2Name}
                onChange={(e) => setTeam2Name(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-lg text-slate-900 dark:text-white font-semibold"
              />
            </div>
          </div>
        )}

        {/* Mission Selector */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <span className="block text-xs font-bold text-slate-500 mb-2 flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-emerald-600" />
            <span>Pilih Misi Pembelajaran:</span>
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {MISSIONS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMission(m.id)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  selectedMission === m.id
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-slate-900 dark:text-white'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                <span className="block text-xs font-bold">{m.label}</span>
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{m.desc}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Shared Race Progress Track */}
      <section className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl text-white">
        <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-4">
          <span>START LINE [0m]</span>
          <span className="font-bold text-amber-400 flex items-center gap-1">
            <Flag className="w-4 h-4 text-rose-500" />
            <span>FINISH LINE [100m] · SKOR AKURASI + STRATEGIS</span>
          </span>
        </div>

        {/* Lane 1 */}
        <div className="space-y-1 mb-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-blue-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
              {team1Name}
            </span>
            <span className="font-mono text-slate-300">
              {t1.pos}m · {t1.score} Poin · Combo {t1.streak}x
            </span>
          </div>
          <div className="h-10 bg-slate-900 rounded-xl relative border border-slate-800 flex items-center px-2 overflow-hidden">
            <div className="absolute inset-0 border-b border-dashed border-slate-700 pointer-events-none" />
            <div
              className="absolute transition-all duration-300 ease-out"
              style={{ left: `${Math.min(88, Math.max(2, t1.pos * 0.88))}%` }}
            >
              <div className="p-1.5 rounded-lg bg-blue-600 text-white shadow-lg shadow-blue-500/50">
                <Car className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>

        {/* Lane 2 */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-emerald-400 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              {team2Name}
            </span>
            <span className="font-mono text-slate-300">
              {t2.pos}m · {t2.score} Poin · Combo {t2.streak}x
            </span>
          </div>
          <div className="h-10 bg-slate-900 rounded-xl relative border border-slate-800 flex items-center px-2 overflow-hidden">
            <div className="absolute inset-0 border-b border-dashed border-slate-700 pointer-events-none" />
            <div
              className="absolute transition-all duration-300 ease-out"
              style={{ left: `${Math.min(88, Math.max(2, t2.pos * 0.88))}%` }}
            >
              <div className="p-1.5 rounded-lg bg-emerald-600 text-white shadow-lg shadow-emerald-500/50">
                <Car className="w-5 h-5" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Split Screen Battle Zone */}
      {gameState === 'playing' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {renderTeamPanel(1, team1Name, t1)}
          {renderTeamPanel(2, team2Name, t2)}
        </div>
      )}

      {/* Lobby */}
      {gameState === 'lobby' && (
        <div className="text-center py-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 max-w-2xl mx-auto shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
            <Trophy className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Siap Memulai Battle Coding Strategis?
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Soal tersusun bertahap dari Level 1 (Dasar) ke Level 3 (Analisis HOTS). Hindari menebak asal karena salah menjawab mengurangi jarak -5m dan memutus bonus Combo Akurasi! Manfaatkan Taktik 50:50 dengan bijak.
          </p>
          <button
            type="button"
            onClick={startGame}
            className="px-6 py-3 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-500 transition-colors shadow-lg cursor-pointer"
          >
            Mulai Battle Coding Sekarang
          </button>
        </div>
      )}

      {/* Victory Summary & Badges */}
      {gameState === 'finished' && winnerSummary && (
        <div className="bg-white dark:bg-slate-900 border-2 border-emerald-500 rounded-2xl p-8 max-w-3xl mx-auto shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-500 flex items-center justify-center mx-auto shadow">
              <Trophy className="w-8 h-8" />
            </div>
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">
              Pemenang Battle Coding Strategis
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Selamat Kepada {winnerSummary.winnerName}!
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {winnerSummary.reason}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {[
              { name: team1Name, team: t1, badges: winnerSummary.badges1 },
              { name: team2Name, team: t2, badges: winnerSummary.badges2 },
            ].map((item, idx) => {
              const acc =
                item.team.answeredCount > 0
                  ? Math.round((item.team.correctCount / item.team.answeredCount) * 100)
                  : 0;
              return (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2"
                >
                  <strong className="block text-sm text-slate-900 dark:text-white">{item.name}</strong>
                  <div className="font-mono text-slate-600 dark:text-slate-300">
                    Jarak: {item.team.pos}m · Poin Soal: {item.team.score} · Akurasi: {acc}% · Max Combo: {item.team.maxStreak}x
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.badges.length > 0 ? (
                      item.badges.map((b) => (
                        <span
                          key={b}
                          className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold text-[11px] flex items-center gap-1"
                        >
                          <Award className="w-3 h-3" /> {b}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400">Terus berlatih untuk meraih badge!</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={startGame}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs sm:text-sm hover:bg-emerald-500 transition-colors shadow-md inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Mainkan Misi Baru</span>
            </button>
          </div>
        </div>
      )}

      {/* Persistent Local Leaderboard */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span>Papan Peringkat Lokal Perangkat (Leaderboard Battle Coding)</span>
          </h3>
          {adaptiveState.leaderboard.length > 0 && (
            <button
              type="button"
              onClick={() => onUpdateState((prev) => ({ ...prev, leaderboard: [] }))}
              className="text-xs text-slate-400 hover:text-rose-500 cursor-pointer"
            >
              Bersihkan Riwayat
            </button>
          )}
        </div>

        {adaptiveState.leaderboard.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Belum ada catatan pertandingan tersimpan di perangkat ini. Selesaikan satu ronde Battle Coding untuk mencatat skor strategis dan badge tim!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-3 py-2 rounded-l-lg">#</th>
                  <th className="px-3 py-2">Nama Tim</th>
                  <th className="px-3 py-2">Misi</th>
                  <th className="px-3 py-2">Skor Strategis</th>
                  <th className="px-3 py-2">Akurasi</th>
                  <th className="px-3 py-2 rounded-r-lg">Badge</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {adaptiveState.leaderboard.slice(0, 6).map((row, idx) => (
                  <tr key={row.id}>
                    <td className="px-3 py-2 font-bold">{idx + 1}</td>
                    <td className="px-3 py-2 font-bold text-slate-900 dark:text-white">{row.teamName}</td>
                    <td className="px-3 py-2 text-slate-500">{row.missionLabel}</td>
                    <td className="px-3 py-2 font-mono font-bold text-emerald-600">{row.score}</td>
                    <td className="px-3 py-2 font-mono">{row.accuracy}%</td>
                    <td className="px-3 py-2">{row.badges.join(', ') || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
