import QRCode from 'qrcode';

export interface SeguridadVisita {
  id_visita: number;
  codigo_visita: string;
  id_terminal?: number | null;
  terminal_nombre?: string;
  puerta_acceso: string;
  tipo_visitante: string;
  nombres_apellidos: string;
  documento_identidad: string;
  empresa_procedencia?: string | null;
  empresa_destino?: string | null;
  flota_destino?: string | null;
  id_cliente_destino?: number | null;
  id_nave_destino?: number | null;
  area_visitada: string;
  motivo_visita: string;
  autorizado_por: string;
  numero_pase?: string;
  estado_pase: string;
  placa_vehiculo?: string | null;
  numero_pase_vehiculo?: string | null;
  revisado_equipaje: boolean;
  foto_url?: string | null;
  observaciones?: string | null;
  qr_token?: string | null;
  fecha_uso_qr?: string | null;
  escaneado_por?: string | null;
  fecha_ingreso: string;
  fecha_salida?: string | null;
}

export const buildVisitQrPayload = (vis: SeguridadVisita): string =>
  JSON.stringify({
    codigo_visita: vis.codigo_visita,
    documento: vis.documento_identidad,
    nombre: vis.nombres_apellidos,
    pase: vis.numero_pase || '',
    estado: vis.estado_pase,
    empresa: vis.empresa_destino || vis.empresa_procedencia || '',
    flota: vis.flota_destino || '',
    token: vis.qr_token || '',
  });

export const generateVisitQrDataUrl = async (vis: SeguridadVisita): Promise<string> => {
  return QRCode.toDataURL(buildVisitQrPayload(vis), { width: 260, margin: 1 });
};

const drawWrappedText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
) => {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let currentY = y;
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = words[i];
      currentY += lineHeight;
      lineCount++;
      if (lineCount >= maxLines - 1) break;
    } else {
      line = testLine;
    }
  }
  if (line && lineCount < maxLines) {
    ctx.fillText(line, x, currentY);
  }
};

export const downloadVisitPassCard = async (vis: SeguridadVisita): Promise<void> => {
  const qrDataUrl = await generateVisitQrDataUrl(vis);

  const canvas = document.createElement('canvas');
  canvas.width = 560;
  canvas.height = 760;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    const fallbackLink = document.createElement('a');
    fallbackLink.href = qrDataUrl;
    fallbackLink.download = `Pase_Visita_${vis.codigo_visita}.png`;
    fallbackLink.click();
    return;
  }

  // Fondo blanco limpio
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Encabezado ENAPU
  ctx.fillStyle = '#0c4a6e';
  ctx.fillRect(0, 0, canvas.width, 108);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('ENAPU S.A. · PASE DE VISITA', 28, 46);

  ctx.fillStyle = '#bae6fd';
  ctx.font = '600 15px system-ui, -apple-system, sans-serif';
  ctx.fillText(vis.terminal_nombre || 'Terminal Portuario Autorizado', 28, 76);

  // Badge superior de Pase
  ctx.fillStyle = '#eff6ff';
  ctx.strokeStyle = '#bfdbfe';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(28, 126, 504, 62, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0c66e4';
  ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(`${vis.numero_pase || 'PASE ACTIVO'}`, 44, 158);
  ctx.fillStyle = '#475569';
  ctx.font = '600 13px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Código: ${vis.codigo_visita} · Estado: ${vis.estado_pase}`, 44, 178);

  // Datos del visitante
  const drawField = (label: string, val: string, x: number, y: number, w = 240) => {
    ctx.fillStyle = '#64748b';
    ctx.font = '700 12px system-ui, -apple-system, sans-serif';
    ctx.fillText(label.toUpperCase(), x, y);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
    drawWrappedText(ctx, val || 'No especificado', x, y + 20, w, 20, 2);
  };

  drawField('Visitante Autorizado', vis.nombres_apellidos, 28, 222, 504);
  drawField('Documento de Identidad', vis.documento_identidad, 28, 276, 235);
  drawField('Tipo de Visitante', vis.tipo_visitante, 290, 276, 235);

  const destino =
    [vis.empresa_destino || vis.empresa_procedencia, vis.flota_destino]
      .filter(Boolean)
      .join(' · ') || 'Visita Portuaria';
  drawField('Empresa o Flota Vinculada', destino, 28, 330, 504);
  drawField('Puerta de Ingreso', vis.puerta_acceso, 28, 384, 235);
  drawField('Área Visitada', vis.area_visitada, 290, 384, 235);

  // QR centrado
  const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = qrDataUrl;
  });

  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(148, 434, 264, 264, 12);
  ctx.fill();
  ctx.stroke();

  ctx.drawImage(qrImg, 160, 446, 240, 240);

  // Footer sello criptográfico
  ctx.fillStyle = '#334155';
  ctx.font = '700 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    `SELLO DIGITAL: ${vis.qr_token || 'SIGEP-ENAPU'}`,
    canvas.width / 2,
    724
  );
  ctx.fillStyle = '#64748b';
  ctx.font = '500 12px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    'Presente este pase en garita para validación QR en tiempo real',
    canvas.width / 2,
    744
  );

  const pngUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = pngUrl;
  link.download = `Pase_Visita_${vis.codigo_visita}.png`;
  link.click();
};
