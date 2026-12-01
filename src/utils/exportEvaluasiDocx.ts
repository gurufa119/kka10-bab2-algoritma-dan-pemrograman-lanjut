import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  Packer,
  PageBreak,
  PageNumber,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
  convertMillimetersToTwip,
} from 'docx';
import {
  EVALUASI_BAGIAN_A,
  EVALUASI_BAGIAN_B,
  EVALUASI_BAGIAN_C,
  EVALUASI_BAGIAN_D,
} from '../data/evaluasiData';

const FONT_MAIN = 'Calibri';
const FONT_CODE = 'Consolas';
const COLOR_PRIMARY = '065F46'; // Emerald 800
const COLOR_ACCENT = '059669'; // Emerald 600
const COLOR_DARK = '0F172A'; // Slate 900
const COLOR_MUTED = '475569'; // Slate 600
const COLOR_BORDER = 'CBD5E1'; // Slate 300
const COLOR_HEADER_BG = 'ECFDF5'; // Emerald 50
const COLOR_SUBHEADER_BG = 'F1F5F9'; // Slate 100

// Total printable width on A4 (210mm) with 20mm left & right margins = 170mm
const CONTENT_WIDTH_TWIPS = convertMillimetersToTwip(170);

/**
 * Clean inline LaTeX markers and formatting so Word document renders crisp Unicode & Consolas code runs.
 */
function sanitizeLatexText(input: string): string {
  return input
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\bar\{Y\}/g, 'Ȳ')
    .replace(/\\bar\{X\}/g, 'X̄')
    .replace(/\\ge/g, '≥')
    .replace(/\\le/g, '≤')
    .replace(/\\times/g, '×')
    .replace(/\\neq/g, '≠')
    .replace(/\\rightarrow/g, '→')
    .replace(/\$([^$]+)\$/g, '$1')
    .replace(/->/g, '→');
}

/**
 * Convert text containing optional `inline code` backticks into formatted TextRun array.
 */
function buildFormattedRuns(
  rawText: string,
  options?: {
    size?: number;
    bold?: boolean;
    italics?: boolean;
    color?: string;
  }
): TextRun[] {
  const cleaned = sanitizeLatexText(rawText);
  const size = options?.size ?? 21; // 10.5pt
  const color = options?.color ?? COLOR_DARK;
  const parts = cleaned.split(/(`[^`]+`)/g);

  return parts
    .filter((p) => p.length > 0)
    .map((part) => {
      if (part.startsWith('`') && part.endsWith('`')) {
        return new TextRun({
          text: part.slice(1, -1),
          font: FONT_CODE,
          size: size - 1,
          bold: options?.bold,
          color: '1E293B',
          shading: {
            type: ShadingType.CLEAR,
            fill: 'F1F5F9',
          },
        });
      }
      return new TextRun({
        text: part,
        font: FONT_MAIN,
        size,
        bold: options?.bold,
        italics: options?.italics,
        color,
      });
    });
}

function createMultilineParagraphs(
  rawText: string,
  options?: {
    prefix?: string;
    prefixBold?: boolean;
    size?: number;
    color?: string;
    indentLeft?: number;
    spacingAfter?: number;
  }
): Paragraph[] {
  const lines = rawText.split('\n');
  return lines.map((line, idx) => {
    const runs: TextRun[] = [];
    if (idx === 0 && options?.prefix) {
      runs.push(
        new TextRun({
          text: options.prefix,
          font: FONT_MAIN,
          size: options?.size ?? 21,
          bold: options?.prefixBold ?? true,
          color: options?.color ?? COLOR_DARK,
        })
      );
    }
    runs.push(
      ...buildFormattedRuns(line, {
        size: options?.size ?? 21,
        color: options?.color ?? COLOR_DARK,
      })
    );

    return new Paragraph({
      children: runs,
      indent: options?.indentLeft ? { left: options.indentLeft } : undefined,
      spacing: {
        before: 0,
        after: idx === lines.length - 1 ? (options?.spacingAfter ?? 80) : 40,
        line: 276, // 1.15 line spacing
      },
    });
  });
}

function createSectionBanner(title: string, subtitle: string): Paragraph[] {
  return [
    new Paragraph({
      children: [
        new TextRun({
          text: title,
          font: FONT_MAIN,
          size: 24, // 12pt
          bold: true,
          color: COLOR_PRIMARY,
        }),
      ],
      shading: {
        type: ShadingType.CLEAR,
        fill: COLOR_HEADER_BG,
      },
      border: {
        left: { style: BorderStyle.SINGLE, size: 24, color: COLOR_ACCENT },
        top: { style: BorderStyle.SINGLE, size: 4, color: 'A7F3D0' },
        bottom: { style: BorderStyle.SINGLE, size: 4, color: 'A7F3D0' },
        right: { style: BorderStyle.SINGLE, size: 4, color: 'A7F3D0' },
      },
      spacing: { before: 240, after: 60 },
      keepNext: true,
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: subtitle,
          font: FONT_MAIN,
          size: 19, // 9.5pt
          italics: true,
          color: COLOR_MUTED,
        }),
      ],
      spacing: { before: 0, after: 140 },
      keepNext: true,
    }),
  ];
}

function tableCellBorders(color = COLOR_BORDER) {
  return {
    top: { style: BorderStyle.SINGLE, size: 4, color },
    bottom: { style: BorderStyle.SINGLE, size: 4, color },
    left: { style: BorderStyle.SINGLE, size: 4, color },
    right: { style: BorderStyle.SINGLE, size: 4, color },
  };
}

function makeCell(
  paragraphs: Paragraph[],
  widthTwips: number,
  options?: {
    shading?: string;
    verticalAlign?:
      | typeof VerticalAlign.TOP
      | typeof VerticalAlign.CENTER
      | typeof VerticalAlign.BOTTOM;
  }
): TableCell {
  return new TableCell({
    width: { size: widthTwips, type: WidthType.DXA },
    margins: {
      top: 90,
      bottom: 90,
      left: 120,
      right: 120,
    },
    borders: tableCellBorders(),
    shading: options?.shading
      ? { type: ShadingType.CLEAR, fill: options.shading }
      : undefined,
    verticalAlign: options?.verticalAlign ?? VerticalAlign.TOP,
    children: paragraphs,
  });
}

function buildKopAndIdentity(): (Paragraph | Table)[] {
  const halfWidth = Math.floor(CONTENT_WIDTH_TWIPS / 2);

  const kopHeader = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 20 },
      children: [
        new TextRun({
          text: 'PEMERINTAH PROVINSI JAWA TENGAH · DINAS PENDIDIKAN DAN KEBUDAYAAN',
          font: FONT_MAIN,
          size: 18,
          bold: true,
          color: COLOR_MUTED,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 20 },
      children: [
        new TextRun({
          text: 'SMA NEGERI 1 KERSANA',
          font: FONT_MAIN,
          size: 28,
          bold: true,
          color: COLOR_DARK,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 120 },
      border: {
        bottom: { style: BorderStyle.DOUBLE, size: 12, color: COLOR_PRIMARY },
      },
      children: [
        new TextRun({
          text: 'NASKAH SOAL EVALUASI AKHIR BAB 2: ALGORITMA DAN PEMROGRAMAN LANJUT',
          font: FONT_MAIN,
          size: 22,
          bold: true,
          color: COLOR_PRIMARY,
        }),
      ],
    }),
  ];

  const metaTable = new Table({
    width: { size: CONTENT_WIDTH_TWIPS, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [halfWidth, CONTENT_WIDTH_TWIPS - halfWidth],
    rows: [
      new TableRow({
        children: [
          makeCell(
            [
              new Paragraph({
                spacing: { after: 30 },
                children: [
                  new TextRun({ text: 'Mata Pelajaran : ', font: FONT_MAIN, size: 19, bold: true }),
                  new TextRun({ text: 'Koding dan Kecerdasan Artifisial', font: FONT_MAIN, size: 19 }),
                ],
              }),
              new Paragraph({
                spacing: { after: 30 },
                children: [
                  new TextRun({ text: 'Fase / Kelas      : ', font: FONT_MAIN, size: 19, bold: true }),
                  new TextRun({ text: 'Fase E / Kelas X (X-3, X-4)', font: FONT_MAIN, size: 19 }),
                ],
              }),
              new Paragraph({
                spacing: { after: 0 },
                children: [
                  new TextRun({ text: 'Guru Pengampu : ', font: FONT_MAIN, size: 19, bold: true }),
                  new TextRun({ text: 'M. Faisal Abduh, M.Pd. (NIP 199104032020121014)', font: FONT_MAIN, size: 19 }),
                ],
              }),
            ],
            halfWidth,
            { shading: COLOR_SUBHEADER_BG }
          ),
          makeCell(
            [
              new Paragraph({
                spacing: { after: 30 },
                children: [
                  new TextRun({ text: 'Nama Siswa  : ..................................................', font: FONT_MAIN, size: 19 }),
                ],
              }),
              new Paragraph({
                spacing: { after: 30 },
                children: [
                  new TextRun({ text: 'No. Absen    : ....................   Kelas : X-3 / X-4', font: FONT_MAIN, size: 19 }),
                ],
              }),
              new Paragraph({
                spacing: { after: 0 },
                children: [
                  new TextRun({ text: 'Alokasi Waktu : ', font: FONT_MAIN, size: 19, bold: true }),
                  new TextRun({ text: '36 Menit   |   Skor Maks : 100', font: FONT_MAIN, size: 19 }),
                ],
              }),
            ],
            CONTENT_WIDTH_TWIPS - halfWidth,
            { shading: 'FFFFFF' }
          ),
        ],
      }),
    ],
  });

  const petunjukBox = new Paragraph({
    spacing: { before: 120, after: 140, line: 260 },
    shading: { type: ShadingType.CLEAR, fill: 'F8FAFC' },
    border: {
      top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
      left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
      right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
    },
    children: [
      new TextRun({
        text: 'Petunjuk & Bobot Penilaian: ',
        font: FONT_MAIN,
        size: 19,
        bold: true,
        color: COLOR_DARK,
      }),
      new TextRun({
        text: 'Kerjakan seluruh bagian soal secara berurutan (Bagian A: 10 PG × 3 poin = 30; Bagian B: 5 PG Kompleks × 4 poin = 20; Bagian C: 10 Benar/Salah × 2 poin = 20; Bagian D: 5 Menjodohkan × 6 poin = 30). Rumus Skor Akhir = 3×A + 4×B + 2×C + 6×D (Skor Maksimum 100).',
        font: FONT_MAIN,
        size: 19,
        color: COLOR_MUTED,
      }),
    ],
  });

  return [...kopHeader, metaTable, petunjukBox];
}

function buildBagianA(): Paragraph[] {
  const blocks: Paragraph[] = [
    ...createSectionBanner(
      'BAGIAN A. PILIHAN GANDA (10 SOAL)',
      'Pilihlah satu jawaban yang paling tepat (A, B, C, D, atau E). Bobot: 3 poin per soal (Maksimal 30 poin).'
    ),
  ];

  EVALUASI_BAGIAN_A.forEach((q, idx) => {
    blocks.push(
      ...createMultilineParagraphs(q.soal, {
        prefix: `${idx + 1}. [Materi ${q.materiRef}] `,
        prefixBold: true,
        size: 21,
        spacingAfter: 60,
      })
    );

    q.pilihan.forEach((opt, optIdx) => {
      const letter = String.fromCharCode(65 + optIdx);
      blocks.push(
        new Paragraph({
          indent: { left: 420 },
          spacing: { before: 0, after: optIdx === q.pilihan.length - 1 ? 140 : 40, line: 260 },
          children: [
            new TextRun({
              text: `${letter}. `,
              font: FONT_MAIN,
              size: 20,
              bold: true,
              color: COLOR_DARK,
            }),
            ...buildFormattedRuns(opt, { size: 20 }),
          ],
        })
      );
    });
  });

  return blocks;
}

function buildBagianB(): Paragraph[] {
  const blocks: Paragraph[] = [
    ...createSectionBanner(
      'BAGIAN B. PILIHAN GANDA KOMPLEKS (5 SOAL)',
      'Berilah tanda centang (✓) pada kotak pilihan jawaban yang BENAR (dapat lebih dari satu jawaban benar: 2, 3, atau 4 pilihan). Bobot: 4 poin per soal (Maksimal 20 poin).'
    ),
  ];

  EVALUASI_BAGIAN_B.forEach((q, idx) => {
    blocks.push(
      ...createMultilineParagraphs(q.soal, {
        prefix: `${idx + 1}. [Materi ${q.materiRef}] `,
        prefixBold: true,
        size: 21,
        spacingAfter: 60,
      })
    );

    q.pilihan.forEach((opt, optIdx) => {
      const letter = String.fromCharCode(65 + optIdx);
      blocks.push(
        new Paragraph({
          indent: { left: 420 },
          spacing: { before: 0, after: optIdx === q.pilihan.length - 1 ? 140 : 40, line: 260 },
          children: [
            new TextRun({
              text: `☐  ${letter}. `,
              font: FONT_MAIN,
              size: 20,
              bold: true,
              color: COLOR_DARK,
            }),
            ...buildFormattedRuns(opt, { size: 20 }),
          ],
        })
      );
    });
  });

  return blocks;
}

function buildBagianC(): (Paragraph | Table)[] {
  const colNo = 650;
  const colMat = 1050;
  const colBS = 1150;
  const colStmt = CONTENT_WIDTH_TWIPS - colNo - colMat - colBS * 2;

  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      makeCell(
        [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'No', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })],
        colNo,
        { shading: COLOR_HEADER_BG, verticalAlign: VerticalAlign.CENTER }
      ),
      makeCell(
        [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Materi', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })],
        colMat,
        { shading: COLOR_HEADER_BG, verticalAlign: VerticalAlign.CENTER }
      ),
      makeCell(
        [new Paragraph({ children: [new TextRun({ text: 'Pernyataan', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })],
        colStmt,
        { shading: COLOR_HEADER_BG, verticalAlign: VerticalAlign.CENTER }
      ),
      makeCell(
        [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Benar', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })],
        colBS,
        { shading: COLOR_HEADER_BG, verticalAlign: VerticalAlign.CENTER }
      ),
      makeCell(
        [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Salah', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })],
        colBS,
        { shading: COLOR_HEADER_BG, verticalAlign: VerticalAlign.CENTER }
      ),
    ],
  });

  const dataRows = EVALUASI_BAGIAN_C.map((q, idx) =>
    new TableRow({
      cantSplit: true,
      children: [
        makeCell(
          [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${idx + 1}`, font: FONT_MAIN, size: 20, bold: true })] })],
          colNo,
          { verticalAlign: VerticalAlign.CENTER }
        ),
        makeCell(
          [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: q.materiRef, font: FONT_MAIN, size: 19, color: COLOR_MUTED })] })],
          colMat,
          { verticalAlign: VerticalAlign.CENTER }
        ),
        makeCell(
          [new Paragraph({ spacing: { line: 260 }, children: buildFormattedRuns(q.pernyataan, { size: 20 }) })],
          colStmt,
          { verticalAlign: VerticalAlign.CENTER }
        ),
        makeCell(
          [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '☐', font: FONT_MAIN, size: 24 })] })],
          colBS,
          { verticalAlign: VerticalAlign.CENTER }
        ),
        makeCell(
          [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: '☐', font: FONT_MAIN, size: 24 })] })],
          colBS,
          { verticalAlign: VerticalAlign.CENTER }
        ),
      ],
    })
  );

  const table = new Table({
    width: { size: CONTENT_WIDTH_TWIPS, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    columnWidths: [colNo, colMat, colStmt, colBS, colBS],
    rows: [headerRow, ...dataRows],
  });

  return [
    ...createSectionBanner(
      'BAGIAN C. PERNYATAAN BENAR / SALAH (10 SOAL)',
      'Berilah tanda centang (✓) pada kolom BENAR atau SALAH sesuai dengan kebenaran pernyataan berikut. Bobot: 2 poin per soal (Maksimal 20 poin).'
    ),
    table,
  ];
}

function buildBagianD(): (Paragraph | Table)[] {
  const blocks: (Paragraph | Table)[] = [
    ...createSectionBanner(
      'BAGIAN D. MENJODOHKAN (5 PAKET × 3 PERNYATAAN = 15 PERNYATAAN)',
      'Pasangkan setiap premis di sebelah kiri dengan huruf pilihan jawaban yang paling tepat di sebelah kanan. Bobot: 6 poin per paket (2 poin per pasangan tepat, Maksimal 30 poin).'
    ),
  ];

  const colPremis = Math.floor(CONTENT_WIDTH_TWIPS * 0.42);
  const colAns = Math.floor(CONTENT_WIDTH_TWIPS * 0.12);
  const colChoice = CONTENT_WIDTH_TWIPS - colPremis - colAns;

  EVALUASI_BAGIAN_D.forEach((paket, pIdx) => {
    blocks.push(
      new Paragraph({
        spacing: { before: pIdx === 0 ? 40 : 180, after: 40 },
        keepNext: true,
        children: [
          new TextRun({
            text: `Paket ${paket.id} [Materi ${paket.materiRef}] — ${paket.judul}`,
            font: FONT_MAIN,
            size: 21,
            bold: true,
            color: COLOR_DARK,
          }),
        ],
      }),
      new Paragraph({
        spacing: { before: 0, after: 80 },
        keepNext: true,
        children: [
          new TextRun({
            text: paket.instruksi,
            font: FONT_MAIN,
            size: 19,
            italics: true,
            color: COLOR_MUTED,
          }),
        ],
      })
    );

    const headerRow = new TableRow({
      tableHeader: true,
      children: [
        makeCell(
          [new Paragraph({ children: [new TextRun({ text: 'Premis / Pernyataan', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })],
          colPremis,
          { shading: COLOR_HEADER_BG }
        ),
        makeCell(
          [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Jodoh', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })],
          colAns,
          { shading: COLOR_HEADER_BG }
        ),
        makeCell(
          [new Paragraph({ children: [new TextRun({ text: 'Pilihan Jawaban', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })],
          colChoice,
          { shading: COLOR_HEADER_BG }
        ),
      ],
    });

    const itemRows = paket.items.map((item, idx) => {
      const choiceLetter = String.fromCharCode(65 + idx);
      const choiceText = paket.pilihanJawaban[idx] ?? '';
      return new TableRow({
        cantSplit: true,
        children: [
          makeCell(
            [
              new Paragraph({
                spacing: { line: 260 },
                children: [
                  new TextRun({ text: `${idx + 1}. `, font: FONT_MAIN, size: 20, bold: true }),
                  ...buildFormattedRuns(item.premis, { size: 20 }),
                ],
              }),
            ],
            colPremis,
            { verticalAlign: VerticalAlign.CENTER }
          ),
          makeCell(
            [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: '( ...... )', font: FONT_MAIN, size: 20, color: COLOR_MUTED })],
              }),
            ],
            colAns,
            { verticalAlign: VerticalAlign.CENTER }
          ),
          makeCell(
            [
              new Paragraph({
                spacing: { line: 260 },
                children: [
                  new TextRun({ text: `${choiceLetter}. `, font: FONT_MAIN, size: 20, bold: true }),
                  ...buildFormattedRuns(choiceText, { size: 20 }),
                ],
              }),
            ],
            colChoice,
            { verticalAlign: VerticalAlign.CENTER }
          ),
        ],
      });
    });

    blocks.push(
      new Table({
        width: { size: CONTENT_WIDTH_TWIPS, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: [colPremis, colAns, colChoice],
        rows: [headerRow, ...itemRows],
      })
    );
  });

  return blocks;
}

function buildKunciJawaban(): (Paragraph | Table)[] {
  const blocks: (Paragraph | Table)[] = [
    new Paragraph({
      children: [new PageBreak()],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 40 },
      children: [
        new TextRun({
          text: 'KUNCI JAWABAN, PEMBAHASAN & PEDOMAN PENSKORAN',
          font: FONT_MAIN,
          size: 26,
          bold: true,
          color: COLOR_PRIMARY,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 160 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 8, color: COLOR_ACCENT },
      },
      children: [
        new TextRun({
          text: 'Evaluasi Akhir Bab 2: Algoritma dan Pemrograman Lanjut · Koding & Kecerdasan Artifisial Kelas X',
          font: FONT_MAIN,
          size: 19,
          color: COLOR_MUTED,
        }),
      ],
    }),
  ];

  // --- Kunci Bagian A ---
  const colNo = 650;
  const colMat = 1000;
  const colKey = 1400;
  const colExp = CONTENT_WIDTH_TWIPS - colNo - colMat - colKey;

  blocks.push(
    new Paragraph({
      spacing: { before: 120, after: 80 },
      keepNext: true,
      children: [
        new TextRun({
          text: '1. Kunci Jawaban & Pembahasan Bagian A (Pilihan Ganda — 3 Poin/Soal)',
          font: FONT_MAIN,
          size: 22,
          bold: true,
          color: COLOR_DARK,
        }),
      ],
    })
  );

  blocks.push(
    new Table({
      width: { size: CONTENT_WIDTH_TWIPS, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      columnWidths: [colNo, colMat, colKey, colExp],
      rows: [
        new TableRow({
          tableHeader: true,
          children: [
            makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'No', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })], colNo, { shading: COLOR_HEADER_BG }),
            makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Materi', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })], colMat, { shading: COLOR_HEADER_BG }),
            makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Kunci', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })], colKey, { shading: COLOR_HEADER_BG }),
            makeCell([new Paragraph({ children: [new TextRun({ text: 'Jawaban Benar & Pembahasan', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })], colExp, { shading: COLOR_HEADER_BG }),
          ],
        }),
        ...EVALUASI_BAGIAN_A.map((q, idx) => {
          const letter = String.fromCharCode(65 + q.kunci);
          const ansText = q.pilihan[q.kunci] ?? '';
          return new TableRow({
            cantSplit: true,
            children: [
              makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${idx + 1}`, font: FONT_MAIN, size: 19, bold: true })] })], colNo),
              makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: q.materiRef, font: FONT_MAIN, size: 19 })] })], colMat),
              makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: letter, font: FONT_MAIN, size: 20, bold: true, color: COLOR_PRIMARY })] })], colKey),
              makeCell(
                [
                  new Paragraph({
                    spacing: { after: 40, line: 250 },
                    children: [
                      new TextRun({ text: `${letter}. `, font: FONT_MAIN, size: 19, bold: true }),
                      ...buildFormattedRuns(ansText, { size: 19, bold: true }),
                    ],
                  }),
                  new Paragraph({
                    spacing: { line: 250 },
                    children: buildFormattedRuns(q.pembahasan, { size: 18, color: COLOR_MUTED }),
                  }),
                ],
                colExp
              ),
            ],
          });
        }),
      ],
    })
  );

  // --- Kunci Bagian B ---
  blocks.push(
    new Paragraph({
      spacing: { before: 220, after: 80 },
      keepNext: true,
      children: [
        new TextRun({
          text: '2. Kunci Jawaban & Pembahasan Bagian B (Pilihan Ganda Kompleks — 4 Poin/Soal)',
          font: FONT_MAIN,
          size: 22,
          bold: true,
          color: COLOR_DARK,
        }),
      ],
    })
  );

  blocks.push(
    new Table({
      width: { size: CONTENT_WIDTH_TWIPS, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      columnWidths: [colNo, colMat, colKey, colExp],
      rows: [
        new TableRow({
          tableHeader: true,
          children: [
            makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'No', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })], colNo, { shading: COLOR_HEADER_BG }),
            makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Materi', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })], colMat, { shading: COLOR_HEADER_BG }),
            makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Kunci', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })], colKey, { shading: COLOR_HEADER_BG }),
            makeCell([new Paragraph({ children: [new TextRun({ text: 'Pilihan Tepat & Pembahasan', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })], colExp, { shading: COLOR_HEADER_BG }),
          ],
        }),
        ...EVALUASI_BAGIAN_B.map((q, idx) => {
          const letters = q.kunci.map((k) => String.fromCharCode(65 + k)).join(', ');
          const selectedParagraphs = q.kunci.map(
            (k) =>
              new Paragraph({
                spacing: { after: 25, line: 240 },
                children: [
                  new TextRun({ text: `✓ ${String.fromCharCode(65 + k)}. `, font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY }),
                  ...buildFormattedRuns(q.pilihan[k] ?? '', { size: 19 }),
                ],
              })
          );
          selectedParagraphs.push(
            new Paragraph({
              spacing: { before: 40, line: 250 },
              children: [
                new TextRun({ text: 'Pembahasan: ', font: FONT_MAIN, size: 18, bold: true, color: COLOR_MUTED }),
                ...buildFormattedRuns(q.pembahasan, { size: 18, color: COLOR_MUTED }),
              ],
            })
          );

          return new TableRow({
            cantSplit: true,
            children: [
              makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${idx + 1}`, font: FONT_MAIN, size: 19, bold: true })] })], colNo),
              makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: q.materiRef, font: FONT_MAIN, size: 19 })] })], colMat),
              makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: letters, font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })], colKey),
              makeCell(selectedParagraphs, colExp),
            ],
          });
        }),
      ],
    })
  );

  // --- Kunci Bagian C ---
  blocks.push(
    new Paragraph({
      spacing: { before: 220, after: 80 },
      keepNext: true,
      children: [
        new TextRun({
          text: '3. Kunci Jawaban & Pembahasan Bagian C (Benar / Salah — 2 Poin/Soal)',
          font: FONT_MAIN,
          size: 22,
          bold: true,
          color: COLOR_DARK,
        }),
      ],
    })
  );

  blocks.push(
    new Table({
      width: { size: CONTENT_WIDTH_TWIPS, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      columnWidths: [colNo, colMat, colKey, colExp],
      rows: [
        new TableRow({
          tableHeader: true,
          children: [
            makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'No', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })], colNo, { shading: COLOR_HEADER_BG }),
            makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Materi', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })], colMat, { shading: COLOR_HEADER_BG }),
            makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Kunci', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })], colKey, { shading: COLOR_HEADER_BG }),
            makeCell([new Paragraph({ children: [new TextRun({ text: 'Pembahasan', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })], colExp, { shading: COLOR_HEADER_BG }),
          ],
        }),
        ...EVALUASI_BAGIAN_C.map((q, idx) =>
          new TableRow({
            cantSplit: true,
            children: [
              makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${idx + 1}`, font: FONT_MAIN, size: 19, bold: true })] })], colNo),
              makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: q.materiRef, font: FONT_MAIN, size: 19 })] })], colMat),
              makeCell(
                [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [
                      new TextRun({
                        text: q.kunci ? 'BENAR' : 'SALAH',
                        font: FONT_MAIN,
                        size: 19,
                        bold: true,
                        color: q.kunci ? COLOR_PRIMARY : 'BE123C',
                      }),
                    ],
                  }),
                ],
                colKey
              ),
              makeCell([new Paragraph({ spacing: { line: 250 }, children: buildFormattedRuns(q.pembahasan, { size: 18, color: COLOR_MUTED }) })], colExp),
            ],
          })
        ),
      ],
    })
  );

  // --- Kunci Bagian D ---
  const colPaket = 1350;
  const colPairs = CONTENT_WIDTH_TWIPS - colPaket;

  blocks.push(
    new Paragraph({
      spacing: { before: 220, after: 80 },
      keepNext: true,
      children: [
        new TextRun({
          text: '4. Kunci Jawaban & Pembahasan Bagian D (Menjodohkan — 6 Poin/Paket)',
          font: FONT_MAIN,
          size: 22,
          bold: true,
          color: COLOR_DARK,
        }),
      ],
    })
  );

  blocks.push(
    new Table({
      width: { size: CONTENT_WIDTH_TWIPS, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      columnWidths: [colPaket, colPairs],
      rows: [
        new TableRow({
          tableHeader: true,
          children: [
            makeCell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Paket', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })], colPaket, { shading: COLOR_HEADER_BG }),
            makeCell([new Paragraph({ children: [new TextRun({ text: 'Pasangan Jawaban Tepat & Pembahasan', font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY })] })], colPairs, { shading: COLOR_HEADER_BG }),
          ],
        }),
        ...EVALUASI_BAGIAN_D.map((paket) => {
          const pairParagraphs: Paragraph[] = paket.items.map((item, idx) => {
            const matchIndex = paket.pilihanJawaban.indexOf(item.jawabanTepat);
            const matchLetter = matchIndex >= 0 ? String.fromCharCode(65 + matchIndex) : '-';
            return new Paragraph({
              spacing: { after: 30, line: 250 },
              children: [
                new TextRun({ text: `${idx + 1}. `, font: FONT_MAIN, size: 19, bold: true }),
                ...buildFormattedRuns(item.premis, { size: 19, bold: true }),
                new TextRun({ text: `  →  [${matchLetter}] `, font: FONT_MAIN, size: 19, bold: true, color: COLOR_PRIMARY }),
                ...buildFormattedRuns(item.jawabanTepat, { size: 19 }),
              ],
            });
          });

          pairParagraphs.push(
            new Paragraph({
              spacing: { before: 40, line: 250 },
              children: [
                new TextRun({ text: 'Pembahasan: ', font: FONT_MAIN, size: 18, bold: true, color: COLOR_MUTED }),
                ...buildFormattedRuns(paket.pembahasan, { size: 18, color: COLOR_MUTED }),
              ],
            })
          );

          return new TableRow({
            cantSplit: true,
            children: [
              makeCell(
                [
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [new TextRun({ text: `Paket ${paket.id}`, font: FONT_MAIN, size: 19, bold: true })],
                  }),
                  new Paragraph({
                    alignment: AlignmentType.CENTER,
                    children: [new TextRun({ text: `(Materi ${paket.materiRef})`, font: FONT_MAIN, size: 17, color: COLOR_MUTED })],
                  }),
                ],
                colPaket
              ),
              makeCell(pairParagraphs, colPairs),
            ],
          });
        }),
      ],
    })
  );

  // --- Pedoman Penskoran ---
  blocks.push(
    new Paragraph({
      spacing: { before: 220, after: 60 },
      keepNext: true,
      children: [
        new TextRun({
          text: '5. Pedoman Penskoran & Kriteria Predikat',
          font: FONT_MAIN,
          size: 22,
          bold: true,
          color: COLOR_DARK,
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 0, after: 40, line: 260 },
      children: [
        new TextRun({
          text: '• Skor Maksimum = (10 × 3) + (5 × 4) + (10 × 2) + (5 × 6) = 30 + 20 + 20 + 30 = 100.',
          font: FONT_MAIN,
          size: 19,
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 0, after: 40, line: 260 },
      children: [
        new TextRun({
          text: '• Kriteria Predikat: 85–100 = Sangat Baik (Mahir); 75–84 = Baik (Tuntas / KKM ≥ 75); 60–74 = Cukup (Perlu Penguatan); < 60 = Perlu Bimbingan Khusus.',
          font: FONT_MAIN,
          size: 19,
        }),
      ],
    })
  );

  return blocks;
}

export function buildEvaluasiDocxDocument(): Document {
  return new Document({
    title: 'Evaluasi Akhir Bab 2 - Algoritma dan Pemrograman Lanjut',
    subject: 'Koding dan Kecerdasan Artifisial Fase E Kelas X',
    creator: 'M. Faisal Abduh, M.Pd.',
    description: 'Naskah Soal Evaluasi Akhir Bab 2 beserta Kunci Jawaban dan Pembahasan (A4 Portrait)',
    sections: [
      {
        properties: {
          page: {
            size: {
              width: convertMillimetersToTwip(210),
              height: convertMillimetersToTwip(297),
              orientation: PageOrientation.PORTRAIT,
            },
            margin: {
              top: convertMillimetersToTwip(18),
              bottom: convertMillimetersToTwip(18),
              left: convertMillimetersToTwip(20),
              right: convertMillimetersToTwip(20),
            },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: 'Evaluasi Bab 2: Algoritma & Pemrograman Lanjut · KKA Fase E · SMAN 1 Kersana',
                    font: FONT_MAIN,
                    size: 16,
                    italics: true,
                    color: COLOR_MUTED,
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                border: {
                  top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
                },
                spacing: { before: 60 },
                children: [
                  new TextRun({
                    text: 'Guru Pengampu: M. Faisal Abduh, M.Pd.  |  Halaman ',
                    font: FONT_MAIN,
                    size: 16,
                    color: COLOR_MUTED,
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT_MAIN,
                    size: 16,
                    bold: true,
                    color: COLOR_MUTED,
                  }),
                  new TextRun({
                    text: ' dari ',
                    font: FONT_MAIN,
                    size: 16,
                    color: COLOR_MUTED,
                  }),
                  new TextRun({
                    children: [PageNumber.TOTAL_PAGES],
                    font: FONT_MAIN,
                    size: 16,
                    bold: true,
                    color: COLOR_MUTED,
                  }),
                ],
              }),
            ],
          }),
        },
        children: [
          ...buildKopAndIdentity(),
          ...buildBagianA(),
          ...buildBagianB(),
          ...buildBagianC(),
          ...buildBagianD(),
          ...buildKunciJawaban(),
        ],
      },
    ],
  });
}

export async function downloadEvaluasiDocx(): Promise<void> {
  const doc = buildEvaluasiDocxDocument();
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Evaluasi_Bab2_Algoritma_Pemrograman_Lanjut_A4.docx';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
