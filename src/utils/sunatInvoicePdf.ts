import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

export interface SunatInvoicePdfItem {
  descripcion: string;
  unidad?: string;
  cantidad: number;
  tarifaUnitaria: number;
  importe: number;
}

export interface SunatInvoicePdfInput {
  serieNumero: string;
  fechaEmision: string;
  moneda: string;
  clienteNombre: string;
  clienteRuc?: string;
  naveNombre?: string;
  muelle?: string;
  terminal?: string;
  estadoCobranza: string;
  metodoPago?: string;
  referenciaPago?: string;
  subtotal: number;
  igv: number;
  total: number;
  items: SunatInvoicePdfItem[];
}

export interface SunatInvoicePdfResult {
  dataUrl: string;
  blob: Blob;
  filename: string;
}

const fmtMoney = (n: number): string =>
  (Number(n) || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export async function generateSunatInvoicePdf(
  input: SunatInvoicePdfInput
): Promise<SunatInvoicePdfResult> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  const moneda = (input.moneda || 'USD').toUpperCase();
  const serieParts = (input.serieNumero || 'F001-0000001').split('-');
  const serie = serieParts[0] || 'F001';
  const correlativo = serieParts[1] || '0000001';

  // 1. Cabecera Emisor (Izquierda)
  doc.setFillColor(12, 102, 228);
  doc.rect(margin, 14, 14, 14, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('EN', margin + 3.2, 23);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.text('ENAPU S.A.', margin + 18, 19);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('EMPRESA NACIONAL DE PUERTOS S.A.', margin + 18, 24);
  doc.text('Av. Contralmirante Raygada 111 - Callao, Perú', margin + 18, 28.5);
  doc.text('Sistema Portuario Nacional · Facturación Electrónica', margin + 18, 33);

  // 2. Recuadro RUC SUNAT (Derecha)
  const boxW = 66;
  const boxX = pageWidth - margin - boxW;
  doc.setDrawColor(12, 102, 228);
  doc.setLineWidth(0.6);
  doc.roundedRect(boxX, 13, boxW, 25, 2, 2);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('R.U.C. 20100003199', boxX + boxW / 2, 19, { align: 'center' });

  doc.setFillColor(239, 246, 255);
  doc.rect(boxX + 0.5, 21.5, boxW - 1, 7.5, 'F');
  doc.setTextColor(12, 102, 228);
  doc.setFontSize(9);
  doc.text('FACTURA ELECTRÓNICA', boxX + boxW / 2, 26.7, { align: 'center' });

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10.5);
  doc.text(`${serie}-${correlativo}`, boxX + boxW / 2, 34.5, { align: 'center' });

  // 3. Bloque Datos del Receptor / Operación
  let y = 45;
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentWidth, input.naveNombre ? 27 : 21, 2, 2, 'FD');

  doc.setFontSize(8.2);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.text('SEÑOR(ES):', margin + 4, y + 6);
  doc.text('R.U.C.:', margin + 122, y + 6);
  doc.text('FECHA EMISIÓN:', margin + 4, y + 12);
  doc.text('MONEDA:', margin + 78, y + 12);
  doc.text('ESTADO:', margin + 122, y + 12);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'normal');
  const clienteTrunc = doc.splitTextToSize(input.clienteNombre || 'CLIENTE PORTUARIO', 82)[0];
  doc.text(clienteTrunc, margin + 27, y + 6);
  doc.text(input.clienteRuc || '20000000000', margin + 138, y + 6);
  doc.text(input.fechaEmision || new Date().toISOString().split('T')[0], margin + 32, y + 12);
  doc.text(moneda, margin + 96, y + 12);

  const isCobrada = (input.estadoCobranza || '').toLowerCase() === 'cobrada';
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(isCobrada ? 22 : 194, isCobrada ? 163 : 65, isCobrada ? 74 : 12);
  doc.text(isCobrada ? 'LIQUIDADO' : 'FACTURADO', margin + 138, y + 12);

  if (input.naveNombre) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text('NAVE / MUELLE:', margin + 4, y + 18);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    const opLine = `${input.naveNombre}${input.muelle ? ` · ${input.muelle}` : ''}${input.terminal ? ` (${input.terminal})` : ''}`;
    doc.text(doc.splitTextToSize(opLine, 140)[0], margin + 33, y + 18);
  }

  if (isCobrada && input.metodoPago) {
    const payY = input.naveNombre ? y + 23.5 : y + 17.5;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(21, 128, 61);
    doc.text(
      `PAGO CONFIRMADO: ${input.metodoPago.toUpperCase()}${input.referenciaPago ? ` · Ref: ${input.referenciaPago}` : ''}`,
      margin + 4,
      payY
    );
  }

  // 4. Tabla de Ítems
  y += input.naveNombre ? 34 : 28;
  doc.setFillColor(12, 102, 228);
  doc.rect(margin, y, contentWidth, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('CANT.', margin + 3, y + 5.3);
  doc.text('UND', margin + 22, y + 5.3);
  doc.text('DESCRIPCIÓN DEL SERVICIO PORTUARIO', margin + 42, y + 5.3);
  doc.text('P. UNIT.', pageWidth - margin - 40, y + 5.3, { align: 'right' });
  doc.text('IMPORTE', pageWidth - margin - 3, y + 5.3, { align: 'right' });

  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);

  const itemsList =
    input.items.length > 0
      ? input.items
      : [
          {
            descripcion: 'Servicios Portuarios ENAPU S.A.',
            unidad: 'SERV',
            cantidad: 1,
            tarifaUnitaria: input.subtotal,
            importe: input.subtotal,
          },
        ];

  itemsList.forEach((item, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 8.5, 'F');
    }
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y + 8.5, pageWidth - margin, y + 8.5);

    doc.text(String(item.cantidad), margin + 3, y + 5.6);
    doc.text((item.unidad || 'UND').slice(0, 10), margin + 22, y + 5.6);
    const desc = doc.splitTextToSize(item.descripcion || 'Servicio', 85)[0];
    doc.text(desc, margin + 42, y + 5.6);
    doc.text(`${moneda} ${fmtMoney(item.tarifaUnitaria)}`, pageWidth - margin - 40, y + 5.6, { align: 'right' });
    doc.text(`${moneda} ${fmtMoney(item.importe)}`, pageWidth - margin - 3, y + 5.6, { align: 'right' });
    y += 8.5;
  });

  // 5. QR SUNAT + Cuadro de Totales
  y += 8;
  const qrPayload = `20100003199|01|${serie}|${correlativo}|${input.igv.toFixed(2)}|${input.total.toFixed(2)}|${input.fechaEmision}|6|${input.clienteRuc || '20000000000'}|`;
  try {
    const qrDataUrl = await QRCode.toDataURL(qrPayload, {
      width: 180,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    });
    doc.addImage(qrDataUrl, 'PNG', margin, y, 28, 28);
  } catch {
    // Continuar sin QR si falla canvas en entorno headless
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text('Representación Impresa de la Factura Electrónica', margin + 32, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Autorizado mediante Resolución de Intendencia SUNAT.', margin + 32, y + 11);
  doc.text('Consulte su comprobante en el portal ENAPU S.A. / SUNAT.', margin + 32, y + 15.5);

  const totW = 66;
  const totX = pageWidth - margin - totW;
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(totX, y, totW, 25, 2, 2);

  doc.setFontSize(8.2);
  doc.setTextColor(71, 85, 105);
  doc.text('OP. GRAVADA:', totX + 4, y + 6.5);
  doc.text(`${moneda} ${fmtMoney(input.subtotal)}`, totX + totW - 4, y + 6.5, { align: 'right' });

  doc.text('I.G.V. (18%):', totX + 4, y + 12.5);
  doc.text(`${moneda} ${fmtMoney(input.igv)}`, totX + totW - 4, y + 12.5, { align: 'right' });

  doc.setFillColor(239, 246, 255);
  doc.rect(totX + 0.5, y + 15.5, totW - 1, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(12, 102, 228);
  doc.text('TOTAL:', totX + 4, y + 21.5);
  doc.text(`${moneda} ${fmtMoney(input.total)}`, totX + totW - 4, y + 21.5, { align: 'right' });

  const blob = doc.output('blob');
  const dataUrl = doc.output('datauristring');
  const filename = `FACTURA_${serie}_${correlativo}.pdf`;

  return { dataUrl, blob, filename };
}
