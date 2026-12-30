import { jsPDF } from 'jspdf';

export interface ExecutiveReportColumn {
  key: string;
  label: string;
}

export interface ExecutiveReportInput {
  title: string;
  subtitle: string;
  filtersSummary: string;
  columns: ExecutiveReportColumn[];
  rows: Array<Record<string, string | number>>;
  filenameBase: string;
}

function escapeCsvCell(val: unknown): string {
  const s = String(val ?? '');
  if (/[",\r\n;]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportAdHocExcelCsv(input: ExecutiveReportInput): void {
  const header = input.columns.map((c) => escapeCsvCell(c.label)).join(';');
  const bodyLines = input.rows.map((row) =>
    input.columns.map((c) => escapeCsvCell(row[c.key] ?? '')).join(';')
  );
  const csvContent = '\uFEFF' + [header, ...bodyLines].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${input.filenameBase}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function exportAdHocExecutivePdf(input: ExecutiveReportInput): void {
  const landscape = input.columns.length > 6;
  const doc = new jsPDF({
    orientation: landscape ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;
  const usableWidth = pageWidth - margin * 2;

  const drawHeader = () => {
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 24, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(input.title, margin, 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(191, 219, 254);
    doc.text(input.subtitle, margin, 17);

    doc.setTextColor(71, 85, 105);
    doc.setFontSize(8);
    doc.text(input.filtersSummary, margin, 30);
  };

  drawHeader();

  const colCount = Math.max(1, input.columns.length);
  const colWidth = usableWidth / colCount;
  let y = 35;

  const drawTableHead = () => {
    doc.setFillColor(12, 102, 228);
    doc.rect(margin, y, usableWidth, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    input.columns.forEach((col, i) => {
      const txt = col.label.slice(0, 20);
      doc.text(txt, margin + i * colWidth + 2, y + 5.3);
    });
    y += 8;
  };

  drawTableHead();

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);

  input.rows.forEach((row, idx) => {
    if (y > pageHeight - 16) {
      doc.addPage();
      drawHeader();
      y = 35;
      drawTableHead();
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
    }

    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, usableWidth, 7, 'F');
    }

    doc.setTextColor(15, 23, 42);
    input.columns.forEach((col, i) => {
      const raw = String(row[col.key] ?? '-');
      const maxChars = Math.max(8, Math.floor(colWidth / 1.9));
      const trimmed = raw.length > maxChars ? `${raw.slice(0, maxChars - 1)}…` : raw;
      doc.text(trimmed, margin + i * colWidth + 2, y + 4.8);
    });
    y += 7;
  });

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `SIGEP - ENAPU S.A. · ${new Date().toLocaleDateString('es-PE')} · Pág. ${p}/${totalPages}`,
      margin,
      pageHeight - 6
    );
  }

  doc.save(`${input.filenameBase}.pdf`);
}
