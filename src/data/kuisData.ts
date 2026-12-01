import { KuisSoal, SubMateriId } from '../types';

export interface IndikatorMeta {
  kode: string;
  materiId: SubMateriId;
  nama: string;
}

export const INDIKATOR_META_LIST: IndikatorMeta[] = [
  { kode: '2.1.a', materiId: '2.1', nama: 'Bentuk algoritma dasar & penerapannya secara sistematis' },
  { kode: '2.2.a', materiId: '2.2', nama: 'Logika urutan (Sequence logic) dalam flowchart' },
  { kode: '2.2.b', materiId: '2.2', nama: 'Logika seleksi/percabangan (Selection logic) dalam flowchart' },
  { kode: '2.2.c', materiId: '2.2', nama: 'Logika perulangan (Iteration/Looping logic) dalam flowchart' },
  { kode: '2.3.a', materiId: '2.3', nama: 'Struktur data Array dan pengaksesan indeks' },
  { kode: '2.3.b', materiId: '2.3', nama: 'Pengondisian bertingkat (Nested If)' },
  { kode: '2.3.c', materiId: '2.3', nama: 'Perulangan bersarang (Nested Loop)' },
  { kode: '2.3.d', materiId: '2.3', nama: 'Algoritma Pencarian (Sequential vs Binary Search)' },
  { kode: '2.3.e', materiId: '2.3', nama: 'Algoritma Pengurutan (Selection vs Insertion Sort)' },
  { kode: '2.3.f', materiId: '2.3', nama: 'Algoritma Rule-Based berbasis aturan logika' },
  { kode: '2.3.g', materiId: '2.3', nama: 'Algoritma Machine Learning (Decision Tree, Regresi, K-Means, Naive Bayes)' },
  { kode: '2.4.a', materiId: '2.4', nama: 'Konsep pemrograman teks, 4 siklus kerja, & pemrograman visual' },
  { kode: '2.4.b', materiId: '2.4', nama: 'Tool pemrograman teks daring (Google Colab & OnlineGDB)' },
  { kode: '2.5.a', materiId: '2.5', nama: 'Sintaks dasar pemrograman bahasa C' },
  { kode: '2.5.b', materiId: '2.5', nama: 'Sintaks dasar pemrograman bahasa Python' },
  { kode: '2.5.c', materiId: '2.5', nama: 'Sintaks dasar pemrograman bahasa Java' },
  { kode: '2.6.a', materiId: '2.6', nama: 'Analisis dan perbaikan kesalahan sintaks (Syntax Error)' },
  { kode: '2.6.b', materiId: '2.6', nama: 'Analisis dan perbaikan kesalahan logika (Logic Error)' },
  { kode: '2.6.c', materiId: '2.6', nama: 'Analisis dan perbaikan kesalahan runtime (Runtime Error)' },
];

export const KUIS_DATA: KuisSoal[] = [
  // =========================================================
  // MATERI 2.1 — 1 Indikator (2 Soal)
  // =========================================================
  {
    id: 1,
    materiId: '2.1',
    indikatorKode: '2.1.a',
    indikatorNama: 'Bentuk algoritma dasar & penerapannya secara sistematis',
    level: 'Dasar',
    kompetensi: 'Konseptual',
    soal: 'Manakah di bawah ini yang merupakan ciri utama dari sebuah algoritma yang efektif dan dapat dieksekusi komputer?',
    pilihan: [
      'Setiap langkah memiliki arti ganda (ambigu) agar fleksibel',
      'Jumlah langkah pengerjaan tidak terhingga dan tidak pernah berhenti',
      'Memiliki awal (input jelas), langkah terdefinisi tidak ambigu (definiteness), dan berhenti menghasilkan solusi (finiteness)',
      'Hanya boleh ditulis menggunakan bahasa biner 0 dan 1',
      'Wajib menggunakan antarmuka grafis 3D'
    ],
    kunci: 2,
    feedbackSalah: 'Algoritma tidak boleh ambigu ataupun berjalan tanpa akhir. Komputer memerlukan instruksi pasti dan pasti berhenti setelah menghasilkan solusi.',
    pembahasan: 'Sesuai Materi 2.1 (Buku Siswa hal. 32), algoritma memiliki karakteristik utama: Input & Output valid, definiteness (langkah jelas tidak ambigu), finiteness (berhenti setelah langkah terbatas), dan efektivitas.'
  },
  {
    id: 2,
    materiId: '2.1',
    indikatorKode: '2.1.a',
    indikatorNama: 'Bentuk algoritma dasar & penerapannya secara sistematis',
    level: 'Menengah',
    kompetensi: 'Literasi',
    soal: 'Sebuah toko memberikan diskon 10% untuk total belanja di atas Rp100.000. Dalam format Tabel Input-Proses-Output (IPO), jika Budi belanja Rp150.000, urutan komponen IPO yang tepat adalah...',
    pilihan: [
      'Input: Rp135.000 | Proses: Diskon 10% | Output: Rp150.000',
      'Input: Total belanja Rp150.000 | Proses: Cek > 100.000 lalu hitung 150.000 - (10% × 150.000) | Output: Total bayar Rp135.000',
      'Input: Diskon 10% | Proses: Cetak struk | Output: Uang kembalian',
      'Input: Kasir toko | Proses: Membuka pintu | Output: Harga barang',
      'Input: Tidak ada | Proses: Pengurangan langsung | Output: Rp150.000'
    ],
    kunci: 1,
    feedbackSalah: 'Pastikan data awal (total belanja Rp150.000) diletakkan pada kolom Input, kalkulasi diskon pada kolom Proses, dan hasil bayar Rp135.000 pada Output.',
    pembahasan: 'Format IPO memisahkan data masukan ($\\text{belanja} = 150.000$), proses perhitungan ($150.000 - 15.000$), dan keluaran hasil akhir ($\\text{Rp135.000}$).'
  },

  // =========================================================
  // MATERI 2.2 — 3 Indikator (6 Soal)
  // =========================================================
  {
    id: 3,
    materiId: '2.2',
    indikatorKode: '2.2.a',
    indikatorNama: 'Logika urutan (Sequence logic) dalam flowchart',
    level: 'Dasar',
    kompetensi: 'Konseptual',
    soal: 'Dalam flowchart berlogika urutan (sequence) untuk menghitung nilai rata-rata 4 mata pelajaran, simbol persegi panjang berfungsi untuk...',
    pilihan: [
      'Menandakan awal dan akhir diagram',
      'Menerima input 4 nilai dari keyboard',
      'Melakukan operasi pemrosesan hitung `Jumlah = A+B+C+D` dan `Rata2 = Jumlah/4`',
      'Menguji apakah siswa lulus atau tidak',
      'Mengulang pembacaan nilai berkali-kali'
    ],
    kunci: 2,
    feedbackSalah: 'Bedakan simbol flowchart: Oval untuk Start/End, Jajar Genjang untuk Input/Output, dan Persegi Panjang khusus untuk Proses aritmatika/assignment.',
    pembahasan: 'Pada logika sequence (AP-K10-03), langkah perhitungan matematis ditempatkan pada simbol Proses (persegi panjang) setelah simbol Input (jajar genjang) dan sebelum Output (jajar genjang).'
  },
  {
    id: 4,
    materiId: '2.2',
    indikatorKode: '2.2.a',
    indikatorNama: 'Logika urutan (Sequence logic) dalam flowchart',
    level: 'Menengah',
    kompetensi: 'HOTS C4',
    soal: 'Seorang siswa menyusun flowchart sequence menghitung luas segitiga dengan urutan: (1) Start → (2) Proses `Luas = 0.5 * alas * tinggi` → (3) Input `alas, tinggi` → (4) Output `Luas` → (5) End. Mengapa urutan tersebut keliru secara logika sequence?',
    pilihan: [
      'Karena simbol End seharusnya berada di urutan pertama',
      'Karena proses perkalian mencoba menghitung variabel `alas` dan `tinggi` sebelum nilainya diterima melalui langkah Input',
      'Karena rumus luas segitiga harus memakai logika perulangan',
      'Karena hasil luas tidak perlu ditampilkan di Output',
      'Urutan tersebut sudah benar sepenuhnya'
    ],
    kunci: 1,
    feedbackSalah: 'Komputer mengeksekusi sequence dari atas ke bawah secara ketat. Jika rumus dijalankan sebelum langkah Input, nilai `alas` dan `tinggi` belum tersedia!',
    pembahasan: 'Logika urutan (sequence) bergantung mutlak pada keterurutan waktu eksekusi. Langkah Input (3) wajib mendahului langkah Proses (2) agar variabel memiliki nilai valid.'
  },
  {
    id: 5,
    materiId: '2.2',
    indikatorKode: '2.2.b',
    indikatorNama: 'Logika seleksi/percabangan (Selection logic) dalam flowchart',
    level: 'Dasar',
    kompetensi: 'Literasi',
    soal: 'Pada aktivitas AP-K10-02, jika bangun terlambat dan di rumah tersedia sepeda, algoritma percabangan yang benar akan memilih jalur...',
    pilihan: [
      'Berlari menuju sekolah tanpa sarapan',
      'Naik sepeda menuju sekolah',
      'Jalan kaki santai seperti saat bangun tepat waktu',
      'Berhenti di tengah alur tanpa tindakan',
      'Mengulang bangun tidur dari awal'
    ],
    kunci: 1,
    feedbackSalah: 'Cek dua syarat berurutan: (1) Apakah bangun tepat waktu? → Tidak (terlambat). (2) Apakah ada sepeda? → Ya! Ikuti panah "Ya" dari kondisi sepeda.',
    pembahasan: 'Berdasarkan struktur Selection pada AP-K10-02, jalur keterlambatan bercabang lagi memeriksa ketersediaan sepeda; karena tersedia, cabang "Ya" mengarahkan ke aksi naik sepeda.'
  },
  {
    id: 6,
    materiId: '2.2',
    indikatorKode: '2.2.b',
    indikatorNama: 'Logika seleksi/percabangan (Selection logic) dalam flowchart',
    level: 'Lanjut',
    kompetensi: 'HOTS C4',
    soal: 'Pada flowchart klasifikasi kalimat AP-K10-06, langkah Decision 1 mengecek akhiran tanda tanya (?). Jika input adalah kalimat "Apakah hari ini praktikum Python?!", apa yang akan terjadi jika Decision 1 hanya memeriksa karakter paling akhir?',
    pilihan: [
      'Langsung diklasifikasikan sebagai Kalimat Tanya pada Decision 1',
      'Lolos ke Decision 2 ("Apakah ada tanda seru (!)?") dan diklasifikasikan sebagai Kalimat Perintah karena karakter paling akhir adalah `!`',
      'Program mengalami Division by Zero',
      'Output menampilkan Kalimat Berita',
      'Flowchart berubah menjadi loop tak terbatas'
    ],
    kunci: 1,
    feedbackSalah: 'Perhatikan tanda baca paling akhir dari string `"Apakah hari ini praktikum Python?!"`: karakter terakhirnya adalah `!`, bukan `?`.',
    pembahasan: 'Analisis C4 alur flowchart: Jika Decision 1 memeriksa karakter terakhir `== "?"`, maka `"Apakah ... ?!"` bernilai False karena karakter akhirnya `!`, sehingga berlanjut ke Decision 2 dan masuk kategori tanda seru.'
  },
  {
    id: 7,
    materiId: '2.2',
    indikatorKode: '2.2.c',
    indikatorNama: 'Logika perulangan (Iteration/Looping logic) dalam flowchart',
    level: 'Dasar',
    kompetensi: 'Konseptual',
    soal: 'Perbedaan mendasar antara perulangan `While Do` dan `Repeat Until` (Do-While) terletak pada...',
    pilihan: [
      '`While Do` memeriksa kondisi di awal sebelum eksekusi blok, sedangkan `Repeat Until` mengeksekusi blok minimal 1 kali lalu memeriksa kondisi di akhir',
      '`While Do` hanya bisa digunakan di bahasa C',
      '`Repeat Until` tidak pernah berhenti meskipun syarat terpenuhi',
      '`While Do` tidak memakai simbol Decision di flowchart',
      'Keduanya tidak memiliki perbedaan perilaku sama sekali'
    ],
    kunci: 0,
    feedbackSalah: 'Perhatikan letak simbol Decision pada kedua jenis loop: satu di pintu masuk blok loop (pre-test), satunya di pintu keluar blok loop (post-test).',
    pembahasan: 'Materi 2.2 menguraikan bahwa `While Do` mengevaluasi kondisi terlebih dahulu (jika awalnya salah, blok tidak dijalankan sama sekali), sedangkan `Repeat Until` menjalankan blok minimal satu kali sebelum evaluasi kondisi.'
  },
  {
    id: 8,
    materiId: '2.2',
    indikatorKode: '2.2.c',
    indikatorNama: 'Logika perulangan (Iteration/Looping logic) dalam flowchart',
    level: 'Menengah',
    kompetensi: 'Numerasi',
    soal: 'Dalam flowchart perulangan dengan nilai awal `counter = 2`, syarat loop `counter <= 10`, dan pembaruan di dalam loop berupa `counter = counter + 2`, berapa kali isi blok loop dijalankan?',
    pilihan: [
      '4 kali',
      '5 kali',
      '6 kali',
      '8 kali',
      '10 kali'
    ],
    kunci: 1,
    feedbackSalah: 'Tuliskan deret nilai `counter` pada setiap pengecekan syarat `<= 10`: mulai dari 2, lalu +2 menjadi 4, 6, 8, 10, dan saat menjadi 12 syarat gagal.',
    pembahasan: 'Nilai `counter` yang memenuhi kondisi `<= 10` adalah $2, 4, 6, 8, 10$. Terdapat tepat 5 nilai sehingga blok perulangan dijalankan sebanyak 5 kali.'
  },

  // =========================================================
  // MATERI 2.3 — 7 Indikator (14 Soal)
  // =========================================================
  {
    id: 9,
    materiId: '2.3',
    indikatorKode: '2.3.a',
    indikatorNama: 'Struktur data Array dan pengaksesan indeks',
    level: 'Dasar',
    kompetensi: 'Numerasi',
    soal: 'Diberikan array `nilai = [80, 95, 75, 90, 85]`. Berapakah hasil operasi `nilai[0] + nilai[2]`?',
    pilihan: [
      '175',
      '170',
      '155',
      '165',
      '185'
    ],
    kunci: 2,
    feedbackSalah: 'Ingat! Indeks array selalu dimulai dari 0, bukan 1. Jadi `nilai[0] = 80` dan `nilai[2] = 75`.',
    pembahasan: 'Elemen `nilai[0] = 80`, `nilai[1] = 95`, `nilai[2] = 75`. Maka `80 + 75 = 155`.'
  },
  {
    id: 10,
    materiId: '2.3',
    indikatorKode: '2.3.a',
    indikatorNama: 'Struktur data Array dan pengaksesan indeks',
    level: 'Lanjut',
    kompetensi: 'HOTS C4',
    soal: 'Diketahui array `data = [12, 5, 8, 21, 14]`. Sebuah loop mengubah isi elemen: untuk setiap indeks `i`, jika `data[i] % 2 == 0` maka `data[i] = data[i] / 2`. Bagaimana isi akhir array `data`?',
    pilihan: [
      '[6, 5, 4, 21, 7]',
      '[12, 2.5, 8, 10.5, 14]',
      '[6, 2, 4, 10, 7]',
      '[12, 5, 8, 21, 14]',
      '[24, 5, 16, 21, 28]'
    ],
    kunci: 0,
    feedbackSalah: 'Periksa syarat `data[i] % 2 == 0` (sisa bagi 2 adalah nol = bilangan genap). Hanya angka genap (12, 8, 14) yang dibagi 2; angka ganjil (5, 21) tetap!',
    pembahasan: 'Angka genap adalah 12, 8, dan 14 $\\to$ menjadi 6, 4, dan 7. Angka ganjil (5 dan 21) tidak memenuhi kondisi sehingga nilainya tidak berubah: `[6, 5, 4, 21, 7]`.'
  },
  {
    id: 11,
    materiId: '2.3',
    indikatorKode: '2.3.b',
    indikatorNama: 'Pengondisian bertingkat (Nested If)',
    level: 'Menengah',
    kompetensi: 'HOTS C4',
    soal: 'Perhatikan kode Nested If kelulusan:\n```python\nif nilai >= 75:\n    if kehadiran >= 80:\n        status = "Lulus"\n    else:\n        status = "Remedial Kehadiran"\nelse:\n    status = "Remedial Akademik"\n```\nJika Riko mendapat `nilai = 88` dan `kehadiran = 75`, apakah status Riko?',
    pilihan: [
      'Lulus',
      'Remedial Kehadiran',
      'Remedial Akademik',
      'Lulus Bersyarat',
      'Program Error'
    ],
    kunci: 1,
    feedbackSalah: 'Telusuri cabang luar terlebih dahulu: `88 >= 75` bernilai True sehingga masuk ke dalam blok IF. Lalu di dalam, `75 >= 80` bernilai False sehingga memilih `else` dalam.',
    pembahasan: 'Kondisi luar terpenuhi (`88 >= 75`), namun kondisi dalam (`75 >= 80`) gagal, sehingga eksekusi jatuh pada blok `else` bagian dalam yaitu `"Remedial Kehadiran"`.'
  },
  {
    id: 12,
    materiId: '2.3',
    indikatorKode: '2.3.b',
    indikatorNama: 'Pengondisian bertingkat (Nested If)',
    level: 'Lanjut',
    kompetensi: 'HOTS C5',
    soal: 'Mengapa pada aturan penentuan predikat nilai (A $\\ge 90$, B $\\ge 75$, C $\\ge 60$, D selainnya), kita tidak boleh menempatkan pengecekan `if nilai >= 60:` di baris paling atas sebelum `elif nilai >= 90:`?',
    pilihan: [
      'Karena Python melarang angka 60 di baris pertama',
      'Karena nilai 95 juga memenuhi syarat `>= 60`, sehingga siswa bernilai 95 akan langsung terjebak mendapat predikat C',
      'Karena predikat A harus ditulis dengan huruf kecil',
      'Karena `elif` hanya boleh dipakai 1 kali',
      'Karena kondisi paling kecil lebih lambat dihitung CPU'
    ],
    kunci: 1,
    feedbackSalah: 'Uji dengan angka 95! Jika syarat teratas adalah `nilai >= 60`, apakah `95 >= 60` bernilai Benar? Ya, sehingga percabangan langsung berhenti dan tidak mengecek `>= 90`!',
    pembahasan: 'Dalam Nested If / `if-elif` rentang angka, batas harus disusun terurut (dari tertinggi ke terendah) agar nilai tinggi tidak langsung tertangkap oleh kondisi rentang di bawahnya.'
  },
  {
    id: 13,
    materiId: '2.3',
    indikatorKode: '2.3.c',
    indikatorNama: 'Perulangan bersarang (Nested Loop)',
    level: 'Dasar',
    kompetensi: 'Numerasi',
    soal: 'Perhatikan potongan Nested Loop berikut:\n```python\nfor i in range(4):\n    for j in range(3):\n        print("KKA")\n```\nBerapa kali kata `"KKA"` dicetak ke layar?',
    pilihan: [
      '4 kali',
      '3 kali',
      '7 kali',
      '12 kali',
      '64 kali'
    ],
    kunci: 3,
    feedbackSalah: 'Setiap 1 kali putaran loop luar (`i`), loop dalam (`j`) berputar penuh 3 kali. Karena `i` berputar 4 kali, totalnya dikalikan, bukan dijumlahkan!',
    pembahasan: 'Loop luar berjalan 4 kali ($i=0,1,2,3$) dan tiap putarannya menjalankan loop dalam sebanyak 3 kali ($j=0,1,2$). Total cetakan $= 4 \\times 3 = 12$ kali.'
  },
  {
    id: 14,
    materiId: '2.3',
    indikatorKode: '2.3.c',
    indikatorNama: 'Perulangan bersarang (Nested Loop)',
    level: 'Lanjut',
    kompetensi: 'Numerasi',
    soal: 'Berapakah nilai akhir variabel `hitung` setelah kode berikut selesai dieksekusi?\n```python\nhitung = 0\nfor i in range(1, 4):      # i = 1, 2, 3\n    for j in range(1, i+1):\n        hitung += 1\n```',
    pilihan: [
      '3',
      '6',
      '9',
      '12',
      '4'
    ],
    kunci: 1,
    feedbackSalah: 'Telusuri satu per satu: saat `i=1`, `j` berputar 1 kali; saat `i=2`, `j` berputar 2 kali; saat `i=3`, `j` berputar 3 kali.',
    pembahasan: 'Ini adalah nested loop segitiga: untuk `i=1` ada 1 iterasi, `i=2` ada 2 iterasi, `i=3` ada 3 iterasi. Total penambahan `hitung` $= 1 + 2 + 3 = 6$.'
  },
  {
    id: 15,
    materiId: '2.3',
    indikatorKode: '2.3.d',
    indikatorNama: 'Algoritma Pencarian (Sequential vs Binary Search)',
    level: 'Dasar',
    kompetensi: 'Numerasi',
    soal: 'Untuk mencari sebuah data di dalam array terurut berukuran $N = 100$ elemen, perbandingan maksimal Binary Search hanya 7 kali, sedangkan Sequential Search dapat mencapai...',
    pilihan: [
      '1 kali',
      '7 kali',
      '50 kali',
      '100 kali',
      '200 kali'
    ],
    kunci: 3,
    feedbackSalah: 'Sequential search mengecek elemen satu demi satu dari indeks 0 sampai akhir. Pada kasus terburuk (data di ujung atau tidak ada), seluruh $N$ elemen harus dicek.',
    pembahasan: 'Berdasarkan Tabel 2.1 Buku Siswa, kompleksitas worst-case Sequential Search adalah $O(N)$, sehingga untuk 100 data dibutuhkan hingga 100 langkah perbandingan.'
  },
  {
    id: 16,
    materiId: '2.3',
    indikatorKode: '2.3.d',
    indikatorNama: 'Algoritma Pencarian (Sequential vs Binary Search)',
    level: 'Menengah',
    kompetensi: 'HOTS C4',
    soal: 'Diberikan array terurut `[12, 18, 25, 34, 42, 56, 70]` dengan target pencarian `56`. Pada langkah PERTAMA algoritma Binary Search, elemen nilai tengah manakah yang diperiksa dan ke bagian mana pencarian dilanjutkan?',
    pilihan: [
      'Memeriksa `12`, lalu bergeser ke `18`',
      'Memeriksa elemen tengah `34`; karena `56 > 34`, area pencarian langsung dipersempit ke sub-array kanan `[42, 56, 70]`',
      'Memeriksa `70`, lalu mundur ke `56`',
      'Memeriksa `42`, lalu berhenti',
      'Memeriksa `25` dan mengulang dari awal'
    ],
    kunci: 1,
    feedbackSalah: 'Array berindeks 0..6 punya indeks tengah `(0 + 6) / 2 = 3`, yaitu angka `34`. Bandingkan target `56` dengan `34`!',
    pembahasan: 'Indeks tengah berada pada posisi ke-3 bernilai `34`. Karena target `56 > 34`, separuh kiri `[12, 18, 25, 34]` dibuang dan Binary Search hanya fokus pada separuh kanan `[42, 56, 70]`.'
  },
  {
    id: 17,
    materiId: '2.3',
    indikatorKode: '2.3.e',
    indikatorNama: 'Algoritma Pengurutan (Selection vs Insertion Sort)',
    level: 'Menengah',
    kompetensi: 'Numerasi',
    soal: 'Menggunakan algoritma **Selection Sort (ascending)** pada array awal `[6, 3, 8, 5, 2]`, bagaimanakah keadaan array tepat setelah pass (putaran) PERTAMA selesai?',
    pilihan: [
      '[3, 6, 8, 5, 2]',
      '[2, 3, 8, 5, 6]',
      '[2, 6, 3, 8, 5]',
      '[3, 5, 6, 8, 2]',
      '[2, 3, 5, 6, 8]'
    ],
    kunci: 1,
    feedbackSalah: 'Ingat cara Selection Sort: cari nilai paling kecil di seluruh array (`2` di indeks 4), lalu tukarkan langsung dengan posisi paling depan (`6` di indeks 0)!',
    pembahasan: 'Nilai minimum dari `[6, 3, 8, 5, 2]` adalah `2` pada indeks ke-4. Selection Sort menukar `2` dengan elemen indeks ke-0 (`6`), menghasilkan `[2, 3, 8, 5, 6]`.'
  },
  {
    id: 18,
    materiId: '2.3',
    indikatorKode: '2.3.e',
    indikatorNama: 'Algoritma Pengurutan (Selection vs Insertion Sort)',
    level: 'Lanjut',
    kompetensi: 'HOTS C5',
    soal: 'Sesuai Tabel 2.2 perbandingan pengurutan, manakah pernyataan evaluatif yang TEPAT mengenai keunggulan Selection Sort dibanding Insertion Sort ketika biaya pertukaran posisi (swap) di memori sangat mahal?',
    pilihan: [
      'Insertion Sort tidak pernah menggeser elemen',
      'Selection Sort hanya melakukan maksimal $N-1$ kali pertukaran (swap), jauh lebih hemat swap daripada Insertion Sort yang sering menggeser elemen',
      'Selection Sort tidak membutuhkan perulangan bersarang',
      'Insertion Sort hanya bisa mengurutkan bilangan desimal',
      'Selection Sort langsung membagi data menjadi dua bagian sama besar'
    ],
    kunci: 1,
    feedbackSalah: 'Insertion sort menyisipkan elemen dengan menggeser banyak angka ke kanan berulang kali, sedangkan Selection sort menunda penukaran hingga nilai minimum mutlak ditemukan di tiap putaran.',
    pembahasan: 'Pada Selection Sort, satu kali scan penuh hanya menghasilkan tepat 1 kali swap untuk menaruh nilai ekstrim di posisinya, sehingga total pertukaran maksimal hanya $N-1$.'
  },
  {
    id: 19,
    materiId: '2.3',
    indikatorKode: '2.3.f',
    indikatorNama: 'Algoritma Rule-Based berbasis aturan logika',
    level: 'Dasar',
    kompetensi: 'Literasi',
    soal: 'Pada sistem pakar Rule-Based diagnosa kesehatan di buku siswa, jika suhu pasien `38.2°C` (> 37.5), mengalami batuk (`"ya"`), tetapi TIDAK sakit kepala (`"tidak"`), maka keluarannya adalah...',
    pilihan: [
      'Flu atau Infeksi Virus',
      'Demam dan Batuk',
      'Demam biasa',
      'Kondisi sehat',
      'Kelelahan'
    ],
    kunci: 1,
    feedbackSalah: 'Suhu > 37.5 bernilai True, batuk == "ya" bernilai True, namun sakitkepala == "tidak". Cek cabang `ELSE IF batuk == "ya"` di bawah kondisi demam!',
    pembahasan: 'Sesuai pohon aturan diagnosa kesehatan (Materi 2.3 Sub-bagian 5): demam (`> 37.5`) disertai batuk tanpa sakit kepala menghasilkan kesimpulan `"Demam dan Batuk"`.'
  },
  {
    id: 20,
    materiId: '2.3',
    indikatorKode: '2.3.f',
    indikatorNama: 'Algoritma Rule-Based berbasis aturan logika',
    level: 'Lanjut',
    kompetensi: 'HOTS C5',
    soal: 'Dalam kasus apakah pendekatan algoritma **Rule-Based** LEBIH DISARANKAN dibanding melatih model Machine Learning yang rumit?',
    pilihan: [
      'Saat mengenali wajah ribuan orang di foto kamera pengawas',
      'Saat aturan keputusan sudah pasti, baku secara hukum/regulasi (seperti syarat kenaikan kelas & perhitungan tarif pajak), dan hasilnya harus dapat dijelaskan secara transparan',
      'Saat dataset berisi jutaan gambar medis tanpa rumus eksplisit',
      'Saat aturan selalu berubah acak setiap detik tanpa pola',
      'Saat sistem tidak memiliki aturan logika sama sekali'
    ],
    kunci: 1,
    feedbackSalah: 'Rule-based unggul bila aturan logikanya jelas, stabil, dan menuntut auditabilitas (setiap keputusan jelas alasan IF-THEN-nya).',
    pembahasan: 'Evaluasi C5: Untuk sistem dengan regulasi baku seperti syarat kelulusan atau kalkulasi tarif, Rule-Based 100% deterministik, transparan, dan tidak membutuhkan dataset pelatihan besar.'
  },
  {
    id: 21,
    materiId: '2.3',
    indikatorKode: '2.3.g',
    indikatorNama: 'Algoritma Machine Learning (Decision Tree, Regresi, K-Means, Naive Bayes)',
    level: 'Menengah',
    kompetensi: 'Numerasi',
    soal: 'Diketahui model Regresi Linear tinggi vs berat badan dari buku siswa: $Y = -59.6 + 0.7X$. Berapakah prediksi berat badan siswa dengan tinggi $X = 170\\text{ cm}$?',
    pilihan: [
      '52.4 kg',
      '59.4 kg',
      '62.9 kg',
      '66.0 kg',
      '119.0 kg'
    ],
    kunci: 1,
    feedbackSalah: 'Hitung substitusi dengan cermat: $0.7 \\times 170 = 119.0$, lalu kurangi dengan $-59.6$: $119.0 - 59.6 = ...$',
    pembahasan: '$Y = -59.6 + (0.7 \\times 170) = -59.6 + 119.0 = 59.4\\text{ kg}$.'
  },
  {
    id: 22,
    materiId: '2.3',
    indikatorKode: '2.3.g',
    indikatorNama: 'Algoritma Machine Learning (Decision Tree, Regresi, K-Means, Naive Bayes)',
    level: 'Lanjut',
    kompetensi: 'HOTS C4',
    soal: 'Pada klasifikasi buah Naive Bayes untuk fitur `(Ukuran=Kecil, Rasa=Manis)`, diperoleh skor probabilitas: Apel $= 0.072$, Jeruk $= 0$, Anggur $= 0.22$. Mengapa probabilitas kelas Jeruk bernilai `0`?',
    pilihan: [
      'Karena buah Jeruk paling mahal di pasar',
      'Karena di dalam dataset pelatihan tidak ada data Jeruk yang memiliki fitur kombinasi tersebut (probabilitas bersyarat salah satu atribut = 0), sehingga perkalian peluang menjadi 0',
      'Karena Naive Bayes tidak bisa memproses huruf J',
      'Karena ukuran data kurang dari 100 baris',
      'Karena algoritma K-Means menghapus kelas Jeruk'
    ],
    kunci: 1,
    feedbackSalah: 'Ingat rumus perkalian Naive Bayes: $P(\\text{Jeruk}|\\text{data}) = 0.33 \\times 0.33 \\times 0$. Mengapa faktor ketiganya bernilai 0?',
    pembahasan: 'Pada dataset buku siswa, dalam kategori Jeruk tidak ditemukan kemunculan rasa/ukuran yang sesuai dengan syarat data baru (frekuensi 0), sehingga probabilitas bersyaratnya nol dan membuat hasil kali total sama dengan $0$.'
  },

  // =========================================================
  // MATERI 2.4 — 2 Indikator (4 Soal)
  // =========================================================
  {
    id: 23,
    materiId: '2.4',
    indikatorKode: '2.4.a',
    indikatorNama: 'Konsep pemrograman teks, 4 siklus kerja, & pemrograman visual',
    level: 'Dasar',
    kompetensi: 'Konseptual',
    soal: 'Urutan 4 tahapan siklus kerja pemrograman berbasis teks yang benar dari awal penulisan hingga hasil terlihat adalah...',
    pilihan: [
      'Execute → Output → Source Code → Compiler',
      'Source Code → Compiler/Interpreter → Execute → Output',
      'Compiler → Source Code → Output → Execute',
      'Output → Compiler → Source Code → Execute',
      'Source Code → Output → Execute → Compiler'
    ],
    kunci: 1,
    feedbackSalah: 'Manusia menulis Source Code terlebih dahulu, lalu diterjemahkan oleh Compiler/Interpreter ke kode mesin sebelum dapat di-Execute untuk menghasilkan Output.',
    pembahasan: 'Sesuai Materi 2.4 (Buku Siswa hal. 72), alur kerja pemrograman tekstual berlangsung bertahap: (1) Source Code → (2) Compiler/Interpreter → (3) Execute → (4) Output.'
  },
  {
    id: 24,
    materiId: '2.4',
    indikatorKode: '2.4.a',
    indikatorNama: 'Konsep pemrograman teks, 4 siklus kerja, & pemrograman visual',
    level: 'Menengah',
    kompetensi: 'HOTS C5',
    soal: 'Mengapa pada jenjang SMA (Fase E), siswa beralih dari pemrograman visual blok (Scratch/Blockly) menuju pemrograman tekstual seperti Python, C, dan Java?',
    pilihan: [
      'Karena pemrograman visual tidak memiliki konsep perulangan sama sekali',
      'Karena pemrograman tekstual memberi kendali penuh atas sintaks, fleksibel untuk komputasi ilmiah & pustaka Machine Learning industri yang tidak tersedia pada blok visual',
      'Karena pemrograman visual hanya bisa dipakai di HP',
      'Karena pemrograman tekstual tidak membutuhkan logika algoritma',
      'Agar kode tidak pernah mengalami syntax error'
    ],
    kunci: 1,
    feedbackSalah: 'Pemrograman visual hebat untuk pengenalan logika awal, tetapi fiturnya terbatas oleh blok bawaan editor dan tidak memiliki pustaka industri seperti Scikit-Learn.',
    pembahasan: 'Pemrograman tekstual merupakan standar pengembangan perangkat lunak nyata dan kecerdasan artifisial karena fleksibilitas penulisan logika kompleks dan dukungan ekosistem pustaka profesional.'
  },
  {
    id: 25,
    materiId: '2.4',
    indikatorKode: '2.4.b',
    indikatorNama: 'Tool pemrograman teks daring (Google Colab & OnlineGDB)',
    level: 'Dasar',
    kompetensi: 'Literasi',
    soal: 'Salah satu keunggulan **Google Colab** untuk pembelajaran Koding dan Kecerdasan Artifisial kelas X di sekolah adalah...',
    pilihan: [
      'Menyimpan program hanya dalam ekstensi `.exe` untuk Windows XP',
      'Berbasis cloud di peramban (tanpa instalasi lokal), mengeksekusi kode Python per sel (`.ipynb`), dan sudah terpasang pustaka AI seperti Scikit-Learn',
      'Hanya dapat menjalankan kode bahasa C dan Assembly',
      'Tidak memerlukan koneksi internet sama sekali',
      'Otomatis mengganti sintaks C menjadi Java'
    ],
    kunci: 1,
    feedbackSalah: 'Google Colab adalah layanan notebook Jupyter di cloud Google yang memang dirancang untuk bahasa Python, pengolahan data, dan Machine Learning.',
    pembahasan: 'Google Colab berjalan di cloud server Google dengan format notebook `.ipynb`, memudahkan siswa melakukan praktikum Python & Scikit-Learn langsung lewat browser.'
  },
  {
    id: 26,
    materiId: '2.4',
    indikatorKode: '2.4.b',
    indikatorNama: 'Tool pemrograman teks daring (Google Colab & OnlineGDB)',
    level: 'Menengah',
    kompetensi: 'HOTS C4',
    soal: 'Jika kamu ingin menguji program bahasa C yang membutuhkan input keyboard interaktif sekaligus memasang `breakpoint` untuk menghentikan eksekusi pada baris ke-6 di browser tanpa instalasi, tool manakah yang paling tepat?',
    pilihan: [
      'Microsoft Excel',
      'OnlineGDB',
      'Scratch Offline Editor',
      'Google Slides',
      'Paint'
    ],
    kunci: 1,
    feedbackSalah: 'Ingat ciri tool praktikum daring: mana yang mendukung multi-bahasa (termasuk C, C++, Java) sekaligus fitur debugger & breakpoint di browser?',
    pembahasan: 'OnlineGDB adalah compiler sekaligus debugger daring multi-bahasa (C, C++, Java, Python) yang mendukung input terminal dan fitur breakpoint langkah demi langkah.'
  },

  // =========================================================
  // MATERI 2.5 — 3 Indikator (6 Soal)
  // =========================================================
  {
    id: 27,
    materiId: '2.5',
    indikatorKode: '2.5.a',
    indikatorNama: 'Sintaks dasar pemrograman bahasa C',
    level: 'Dasar',
    kompetensi: 'Konseptual',
    soal: 'Pada program dasar Bahasa C, pustaka `#include <stdio.h>` wajib disertakan di bagian atas kode agar program dapat menggunakan fungsi...',
    pilihan: [
      'Pengaturan grafis 3D',
      'Input dan Output standar seperti `printf()` dan `scanf()`',
      'Pembuatan tabel HTML otomatis',
      'Koneksi database MySQL',
      'Machine Learning K-Means'
    ],
    kunci: 1,
    feedbackSalah: '`stdio` adalah singkatan dari *Standard Input Output*. Tanpa header ini, compiler C tidak mengenali fungsi `printf` maupun `scanf`.',
    pembahasan: 'Header `<stdio.h>` menyediakan deklarasi fungsi input-output standar di bahasa C seperti `printf()` untuk mencetak teks dan `scanf()` untuk membaca masukan.'
  },
  {
    id: 28,
    materiId: '2.5',
    indikatorKode: '2.5.a',
    indikatorNama: 'Sintaks dasar pemrograman bahasa C',
    level: 'Menengah',
    kompetensi: 'HOTS C4',
    soal: 'Perhatikan potongan kode Bahasa C berikut:\n```c\n#include <stdio.h>\nint main() {\n    int Nilai = 80;\n    printf("%d", nilai);\n    return 0;\n}\n```\nMengapa kode tersebut gagal dikompilasi?',
    pilihan: [
      'Karena `return 0;` diletakkan di akhir fungsi',
      'Karena Bahasa C bersifat case-sensitive sehingga variabel `Nilai` dianggap berbeda dengan `nilai` yang belum dideklarasikan',
      'Karena tipe data `int` hanya boleh menampung angka di bawah 10',
      'Karena fungsi `main()` tidak boleh berisi `printf`',
      'Karena `#include` harus memakai titik koma'
    ],
    kunci: 1,
    feedbackSalah: 'Cek penulisan huruf kapital pada nama variabel di baris 3 (`Nilai`) dan baris 4 (`nilai`)!',
    pembahasan: 'Bahasa C (serta Python dan Java) bersifat **case-sensitive**, artinya huruf besar dan kecil dibedakan. Variabel `Nilai` tidak sama dengan `nilai`.'
  },
  {
    id: 29,
    materiId: '2.5',
    indikatorKode: '2.5.b',
    indikatorNama: 'Sintaks dasar pemrograman bahasa Python',
    level: 'Dasar',
    kompetensi: 'Numerasi',
    soal: 'Pada program menghitung tahun kelahiran di buku teks:\n```python\numur = int(input("Masukkan umur: "))\ntahunlahir = 2025 - umur\nprint(tahunlahir)\n```\nJika pengguna mengetik angka `16`, berapakah keluaran yang dicetak?',
    pilihan: [
      '2008',
      '2009',
      '2010',
      '"2025 - 16"',
      'Error tipe data'
    ],
    kunci: 1,
    feedbackSalah: 'Karena sudah dibungkus `int()`, input `"16"` berubah menjadi integer 16. Hitung `2025 - 16`.',
    pembahasan: 'Operasi aritmatika `2025 - 16` menghasilkan nilai integer `2009` yang kemudian dicetak oleh fungsi `print(tahunlahir)`.'
  },
  {
    id: 30,
    materiId: '2.5',
    indikatorKode: '2.5.b',
    indikatorNama: 'Sintaks dasar pemrograman bahasa Python',
    level: 'Menengah',
    kompetensi: 'HOTS C4',
    soal: 'Perhatikan kode Python berikut:\n```python\npanjang = 12\nlebar = 8\nif panjang == lebar:\n    print("Persegi")\nelse:\n    print("Persegi panjang")\n```\nApakah output yang tampil dan mengapa digunakan operator `==` bukan `=`?',
    pilihan: [
      'Output "Persegi"; tanda `=` berarti pembagian',
      'Output "Persegi panjang"; operator `==` digunakan untuk membandingkan kesamaan nilai, sedangkan `=` adalah operator pengisian nilai (assignment)',
      'Output "12 == 8"; tanda `==` hanya untuk string',
      'Terjadi SyntaxError karena Python butuh titik koma',
      'Output "True"'
    ],
    kunci: 1,
    feedbackSalah: 'Bandingkan `12 == 8` (False → masuk ke `else`). Ingat perbedaan fundamental antara assignment (`=`) dan comparison (`==`).',
    pembahasan: 'Karena `12 == 8` bernilai False, blok `else` dieksekusi mencetak `"Persegi panjang"`. Operator `==` wajib digunakan saat membandingkan kesamaan di dalam `if`.'
  },
  {
    id: 31,
    materiId: '2.5',
    indikatorKode: '2.5.c',
    indikatorNama: 'Sintaks dasar pemrograman bahasa Java',
    level: 'Dasar',
    kompetensi: 'Konseptual',
    soal: 'Di dalam bahasa pemrograman Java, seluruh kode program harus dibungkus di dalam blok `class`, dan titik awal eksekusi program dimulai dari metode...',
    pilihan: [
      '`def main():`',
      '`public static void main(String[] args)`',
      '`#include <stdio.h>`',
      '`start program()`',
      '`print("Halo")`'
    ],
    kunci: 1,
    feedbackSalah: 'Java adalah bahasa berorientasi objek yang memiliki entry point spesifik berbentuk `public static void main(String[] args)`.',
    pembahasan: 'Sesuai Materi 2.5 bagian Java, JVM mencari metode `public static void main(String[] args)` di dalam `class` utama untuk memulai eksekusi program.'
  },
  {
    id: 32,
    materiId: '2.5',
    indikatorKode: '2.5.c',
    indikatorNama: 'Sintaks dasar pemrograman bahasa Java',
    level: 'Lanjut',
    kompetensi: 'HOTS C4',
    soal: 'Seorang siswa menyimpan kode Java dengan deklarasi `public class HitungNilai { ... }` ke dalam nama file `tugas_kka.java`. Ketika dikompilasi oleh `javac`, compiler menolak file tersebut. Apa penyebabnya?',
    pilihan: [
      'Karena kata `public` dilarang pada Java',
      'Karena pada Java, nama file `.java` HARUS sama persis (termasuk kapitalisasinya) dengan nama `public class`-nya, yaitu `HitungNilai.java`',
      'Karena Java tidak mendukung huruf kapital di nama kelas',
      'Karena tanda garis bawah `_` dilarang di semua sistem operasi',
      'Karena file harus berekstensi `.py`'
    ],
    kunci: 1,
    feedbackSalah: 'Periksa kesesuaian nama `public class HitungNilai` dengan nama file `tugas_kka.java`. Di Java aturan nama file sangat ketat!',
    pembahasan: 'Aturan sintaks Java mewajibkan nama file sumber sama persis dengan nama `public class` di dalamnya (`HitungNilai.java`).'
  },

  // =========================================================
  // MATERI 2.6 — 3 Indikator (6 Soal)
  // =========================================================
  {
    id: 33,
    materiId: '2.6',
    indikatorKode: '2.6.a',
    indikatorNama: 'Analisis dan perbaikan kesalahan sintaks (Syntax Error)',
    level: 'Dasar',
    kompetensi: 'Literasi',
    soal: 'Perhatikan baris kode Python berikut:\n```python\nnilai = 85\nif nilai >= 75\n    print("Lulus")\n```\nSaat dijalankan, Python langsung menolak dengan pesan `SyntaxError: expected \':\'`. Perbaikan yang tepat adalah...',
    pilihan: [
      'Menambahkan tanda titik koma `;` setelah `print("Lulus")`',
      'Menambahkan tanda titik dua (`:`) di akhir kondisi `if nilai >= 75:`',
      'Mengganti `print` menjadi `printf`',
      'Menghapus spasi indentasi di depan `print`',
      'Mengubah `85` menjadi string `"85"`'
    ],
    kunci: 1,
    feedbackSalah: 'Baca pesan error-nya baik-baik: `expected \':\'` berarti Python mengharapkan tanda titik dua di ujung baris header `if`.',
    pembahasan: 'Dalam sintaks Python, setiap blok kontrol (`if`, `elif`, `else`, `for`, `while`) wajib diakhiri tanda titik dua (`:`) sebelum baris isi yang berindentasi.'
  },
  {
    id: 34,
    materiId: '2.6',
    indikatorKode: '2.6.a',
    indikatorNama: 'Analisis dan perbaikan kesalahan sintaks (Syntax Error)',
    level: 'Menengah',
    kompetensi: 'HOTS C4',
    soal: 'Manakah baris kode Bahasa Java di bawah ini yang mengandung **Syntax Error** dan akan ditolak sebelum dijalankan?',
    pilihan: [
      '`int x = 10;`',
      '`System.out.println("Belajar Koding");`',
      '`System.out.println("Nilai akhir: " + x)`',
      '`if (x > 5) { x = x + 1; }`',
      '`// Komentar satu baris`'
    ],
    kunci: 2,
    feedbackSalah: 'Periksa akhir setiap baris pernyataan non-blok pada Java—apakah semuanya sudah ditutup dengan tanda titik koma (`;`)?',
    pembahasan: 'Pilihan C kehilangan tanda titik koma (`;`) di akhir pemanggilan `System.out.println(...)`, sehingga compiler Java langsung melaporkan `SyntaxError: \';\' expected`.'
  },
  {
    id: 35,
    materiId: '2.6',
    indikatorKode: '2.6.b',
    indikatorNama: 'Analisis dan perbaikan kesalahan logika (Logic Error)',
    level: 'Menengah',
    kompetensi: 'Numerasi',
    soal: 'Program Python menghitung keliling persegi panjang menuliskan:\n```python\np = 10\nl = 5\nkeliling = 2 * p + l\nprint(keliling)\n```\nHasil yang tercetak adalah `25`, padahal seharusnya `30`. Bagaimana memperbaiki **Logic Error** ini?',
    pilihan: [
      'Mengubah `print(keliling)` menjadi `printf(keliling)`',
      'Menambahkan tanda kurung menjadi `keliling = 2 * (p + l)` agar penjumlahan `p + l` dikerjakan sebelum dikali 2',
      'Mengganti angka 2 menjadi 4',
      'Menambahkan `int()` pada angka 10',
      'Mengubah tanda `+` menjadi `-`'
    ],
    kunci: 1,
    feedbackSalah: 'Karena operator `*` lebih kuat daripada `+`, `2 * p + l` dihitung `(2 * 10) + 5 = 25`. Padahal rumus keliling persegi panjang adalah $2 \\times (p + l)$.',
    pembahasan: 'Kesalahan prioritas operator menyebabkan hasil salah meskipun program berjalan mulus tanpa error (Logic Error). Memberi tanda kurung `2 * (p + l)` menghasilkan $2 \\times 15 = 30$.'
  },
  {
    id: 36,
    materiId: '2.6',
    indikatorKode: '2.6.b',
    indikatorNama: 'Analisis dan perbaikan kesalahan logika (Logic Error)',
    level: 'Lanjut',
    kompetensi: 'HOTS C5',
    soal: 'Pada Studi Kasus Buku Siswa AP-K10-10:\n```python\nusia = int(input("Masukkan usia anda: "))\nprint(f"Usia anda adalah {} tahun", usia)\n```\nMengapa hasil output di layar tampak aneh (`Usia anda adalah {} tahun 16` atau error format), dan perbaikan f-string mana yang benar?',
    pilihan: [
      'Hapus inputnya saja dan cetak angka tetap',
      'Masukkan nama variabel ke dalam kurung kurawal f-string dan hapus argumen kedua: `print(f"Usia anda adalah {usia} tahun")`',
      'Ganti kurung kurawal `{}` menjadi kurung siku `[]`',
      'Tambahkan tanda titik koma di akhir `print`',
      'Ubah `int()` menjadi `str()` tanpa mengubah baris `print`'
    ],
    kunci: 1,
    feedbackSalah: 'Cara kerja `f-string` Python (`f"..."`) adalah menyisipkan nama variabel langsung di dalam `{nama_variabel}`, bukan membiarkan `{}` kosong lalu menaruh variabel setelah koma!',
    pembahasan: 'Sesuai perbaikan AP-K10-10 (Buku Siswa & Materi 2.6), f-string menyisipkan ekspresi/variabel langsung di dalam `{usia}` di dalam tanda kutip: `print(f"Usia anda adalah {usia} tahun")`.'
  },
  {
    id: 37,
    materiId: '2.6',
    indikatorKode: '2.6.c',
    indikatorNama: 'Analisis dan perbaikan kesalahan runtime (Runtime Error)',
    level: 'Dasar',
    kompetensi: 'Konseptual',
    soal: 'Program Python berikut ini lolos pemeriksaan awal, namun saat dijalankan tiba-tiba terhenti dengan pesan `TypeError: can only concatenate str (not "int") to str`:\n```python\na = "20"\nb = 10\nprint(a + b)\n```\nLangkah perbaikan yang benar agar mencetak hasil penjumlahan `30` adalah...',
    pilihan: [
      '`print(str(a) + b)`',
      '`print(int(a) + b)`',
      '`print("a + b")`',
      '`print(a - b)`',
      '`print(a * b)`'
    ],
    kunci: 1,
    feedbackSalah: 'Variabel `a` bertipe teks (`"20"`), sedangkan `b` bertipe bilangan bulat (`10`). Ubah `a` ke integer terlebih dahulu memakai `int(a)`.',
    pembahasan: 'Runtime Error berupa `TypeError` muncul karena Python tidak mengizinkan penggabungan langsung string dan integer dengan operator `+`. Menggunakan `int(a) + b` menghasilkan `30`.'
  },
  {
    id: 38,
    materiId: '2.6',
    indikatorKode: '2.6.c',
    indikatorNama: 'Analisis dan perbaikan kesalahan runtime (Runtime Error)',
    level: 'Lanjut',
    kompetensi: 'HOTS C5',
    soal: 'Seorang siswa menulis program kalkulator pembagian: `rata = total_skor / jumlah_siswa`. Program berjalan sempurna selama `jumlah_siswa > 0`, namun tiba-tiba crash (Runtime Error: ZeroDivisionError) saat ada kelas yang datanya masih `0` siswa. Penanganan preventif paling tepat adalah...',
    pilihan: [
      'Menghapus pembagian dari program selamanya',
      'Menambahkan validasi kondisi percabangan sebelum membagi: `if jumlah_siswa == 0: print("Belum ada data") else: rata = total_skor / jumlah_siswa`',
      'Mengubah tanda `/` menjadi `//` agar tidak error saat dibagi nol',
      'Memaksa `jumlah_siswa` diubah ke string `"0"`',
      'Menambahkan komentar `# jangan dibagi nol` agar compiler mencegahnya'
    ],
    kunci: 1,
    feedbackSalah: 'Baik pembagian `/` maupun `//` tetap menimbulkan `ZeroDivisionError` jika pembaginya nol! Komentar pun diabaikan mesin. Gunakan percabangan `if` untuk menjaga keamanan sebelum pembagian.',
    pembahasan: 'Pembagian dengan nol saat eksekusi memicu Runtime Error. Cara defensif paling tepat adalah mengecek penyebut dengan percabangan `if jumlah_siswa == 0:` sebelum melakukan operasi pembagian.'
  }
];
