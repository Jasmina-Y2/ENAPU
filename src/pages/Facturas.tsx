import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar,
  IonBadge,
  IonSearchbar,
  IonButton,
  IonIcon,
  IonModal,
  IonInput,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonToast,
  IonSpinner,
  IonToggle,
} from '@ionic/react';
import {
  addOutline,
  refreshOutline,
  checkmarkCircleOutline,
  receiptOutline,
  trendingUpOutline,
  shieldCheckmarkOutline,
  chevronDownOutline,
  chevronForwardOutline,
  funnelOutline,
  cashOutline,
  businessOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
  calendarOutline,
  documentTextOutline,
  timeOutline,
  cloudUploadOutline,
  imageOutline,
  printOutline,
  downloadOutline,
  eyeOutline,
  copyOutline,
  closeCircleOutline,
  alertCircleOutline,
} from 'ionicons/icons';
import { CULQI_CONFIG, ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import PdfViewer from '../components/PdfViewer';
import {
  abrirCulqiCheckout,
  cobrarTokenCulqiEnBackend,
  isCulqiLiveMode,
} from '../utils/culqi';
import { generateSunatInvoicePdf, SunatInvoicePdfItem } from '../utils/sunatInvoicePdf';
import './Facturacion.css';

export type MetodoPagoFactura = 'Culqi' | 'Yape' | 'Transferencia';

const parseMetodoPagoFactura = (metodo?: string | null): MetodoPagoFactura => {
  const m = String(metodo || '').toLowerCase();
  if (m.includes('culqi')) return 'Culqi';
  if (m.includes('transfer')) return 'Transferencia';
  return 'Yape';
};

export interface Factura {
  id: number;
  id_operacion?: number;
  numero: string;
  cliente: string;
  fecha_emision: string;
  total: string;
  moneda: string;
  estado: string;
  subtotal?: number;
  igv?: number;
  total_num?: number;
  razon?: string;
  metodo_pago?: string;
  comprobante_pago_url?: string;
  referencia_pago?: string;
  pdf_url?: string;
  cliente_ruc?: string;
  id_terminal?: number;
  terminal_nombre?: string;
  sunat_estado?: string;
  sunat_doc_id?: string;
  sunat_xml_url?: string;
  sunat_cdr_url?: string;
  sunat_mensaje?: string;
  validacion_pago_estado?: string;
  validacion_pago_motivo?: string;
  validacion_pago_por?: string;
  validacion_pago_fecha?: string;
}

export interface ConsumoOperacionItem {
  id_consumo: number;
  id_operacion: number;
  id_servicio: number;
  servicio_descripcion: string;
  unidad_cobro?: string;
  cantidad: number;
  tarifa_unitaria: number;
  importe: number;
  hora_inicio?: string;
  hora_fin?: string | null;
  hasta_fin_operacion?: boolean;
  observacion?: string;
}

export interface OperacionPorFacturar {
  id_operacion: number;
  id_terminal: number;
  terminal: string;
  id_cliente: number;
  cliente: string;
  nave: string;
  matricula: string;
  tipo_nave: string;
  muelle: string;
  tipo_carga: string;
  estado: string;
  fecha_arribo: string;
  fecha_atraque: string;
  fecha_zarpe: string;
  toneladas: number;
  horas: number;
  idServicioMuelle: number;
  servicioMuelleNombre: string;
  tarifaMuelleHora: number;
  tarifaMuelleHoraPen?: number;
  costoMuelle: number;
  costoExtras: number;
  consumos: ConsumoOperacionItem[];
  subtotal: number;
  igv: number;
  total: number;
}

// Logotipos y fotos de perfil de empresas navieras y clientes
const CLIENT_LOGOS: Record<string, string> = {
  maersk: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=140&q=80',
  msc: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=140&q=80',
  mediterranean: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=140&q=80',
  sudamericana: 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=140&q=80',
  csav: 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=140&q=80',
  southern: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=140&q=80',
  copper: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=140&q=80',
  chinalco: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=140&q=80',
  minera: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=140&q=80',
  cosco: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=140&q=80',
  hapag: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=140&q=80',
};

const getClientLogo = (cliente: string): string => {
  const c = (cliente || '').toLowerCase();
  for (const [key, url] of Object.entries(CLIENT_LOGOS)) {
    if (c.includes(key)) return url;
  }
  return 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=140&q=80';
};

// Formateador de fecha estilo WhatsApp (ej: 12 DE ENERO DE 2026)
const formatFechaWhatsApp = (dateStr: string): string => {
  if (!dateStr) return 'FECHA NO REGISTRADA';
  try {
    const raw = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr;
    const parts = raw.split('-');
    if (parts.length === 3) {
      const year = parts[0];
      const monthIdx = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const meses = [
        'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
        'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'
      ];
      if (monthIdx >= 0 && monthIdx < 12) {
        return `${day} DE ${meses[monthIdx]} DE ${year}`;
      }
    }
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const meses = [
        'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
        'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'
      ];
      return `${d.getDate()} DE ${meses[d.getMonth()]} DE ${d.getFullYear()}`;
    }
  } catch {}
  return dateStr.toUpperCase();
};

const facturasDemoIniciales: Factura[] = [];

const Facturas: React.FC = () => {
  const { user } = useAuth();
  const { t, tr } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const isEmpresa = user?.tipo_cuenta === 'empresa' || user?.rol === 'Empresa';
  const isFlota =
    user?.tipo_cuenta === 'persona' ||
    user?.rol === 'Flota' ||
    user?.rol === 'Armador';
  const isClienteOFlota = isEmpresa || isFlota;

  const [facturas, setFacturas] = useState<Factura[]>(facturasDemoIniciales);
  const [opsPorFacturar, setOpsPorFacturar] = useState<OperacionPorFacturar[]>([]);
  const [opTerminalsMap, setOpTerminalsMap] = useState<
    Record<number, { id_terminal: number; terminal_nombre: string }>
  >({});
  const [workerSedesConfig, setWorkerSedesConfig] = useState<{
    acceso_sedes: 'TODAS_SEDES' | 'MULTIPLES_SEDES' | 'SOLO_UNA_SEDE';
    id_terminal: number | null;
    terminal_nombre?: string;
    sedesAsignadas: number[];
  }>(() => ({
    acceso_sedes:
      user?.acceso_sedes === 'TODAS_SEDES'
        ? 'TODAS_SEDES'
        : user?.acceso_sedes === 'MULTIPLES_SEDES'
          ? 'MULTIPLES_SEDES'
          : user?.acceso_sedes === 'SOLO_UNA_SEDE'
            ? 'SOLO_UNA_SEDE'
            : user?.rol === 'Administrador' && !user?.id_terminal
              ? 'TODAS_SEDES'
              : 'SOLO_UNA_SEDE',
    id_terminal: user?.id_terminal ? Number(user.id_terminal) : null,
    terminal_nombre: user?.terminal_nombre,
    sedesAsignadas: Array.isArray(user?.sedes_asignadas)
      ? user.sedes_asignadas.map((n) => Number(n)).filter((n) => Number.isInteger(n) && n > 0)
      : [],
  }));
  const [opIdsDeMiFlota, setOpIdsDeMiFlota] = useState<number[]>([]);
  const [idEstadoFacturado, setIdEstadoFacturado] = useState<number>(5);
  const [idEstadoCompletado, setIdEstadoCompletado] = useState<number>(4);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterEstado, setFilterEstado] = useState<string>(isClienteOFlota ? 'pendiente' : 'por_facturar');
  const [showLiquidarOpModal, setShowLiquidarOpModal] = useState<boolean>(false);
  const [opParaFacturar, setOpParaFacturar] = useState<OperacionPorFacturar | null>(null);
  const [opFacturaSerie, setOpFacturaSerie] = useState<string>('');
  const [opFacturaMoneda, setOpFacturaMoneda] = useState<'USD' | 'PEN'>('USD');
  const [opFacturaEstadoCobro, setOpFacturaEstadoCobro] = useState<'Pendiente' | 'Cobrada'>('Pendiente');
  const [opMetodoPago, setOpMetodoPago] = useState<MetodoPagoFactura>('Culqi');
  const [opPayCurrency, setOpPayCurrency] = useState<'PEN' | 'USD'>('USD');
  const [opReferenciaPago, setOpReferenciaPago] = useState<string>('');
  const [opComprobanteUrl, setOpComprobanteUrl] = useState<string>('');
  const [servicePenRates, setServicePenRates] = useState<Record<number, number>>({});
  const [uploadingProof, setUploadingProof] = useState<boolean>(false);
  const [savingEditFactura, setSavingEditFactura] = useState<boolean>(false);
  const [emitiendoOpFactura, setEmitiendoOpFactura] = useState<boolean>(false);
  const [showPdfModal, setShowPdfModal] = useState<boolean>(false);
  const [pdfModalSrc, setPdfModalSrc] = useState<string>('');
  const [pdfModalTitle, setPdfModalTitle] = useState<string>('');
  const [pdfModalFilename, setPdfModalFilename] = useState<string>('factura_sunat.pdf');
  const [generatingPdf, setGeneratingPdf] = useState<boolean>(false);

  // Vista previa PDF embebida y liquidación directa en Detalle de Factura
  const [detailPdfSrc, setDetailPdfSrc] = useState<string>('');
  const [detailPdfFilename, setDetailPdfFilename] = useState<string>('factura_sunat.pdf');
  const [loadingDetailPdf, setLoadingDetailPdf] = useState<boolean>(false);
  const [detailPdfExpanded, setDetailPdfExpanded] = useState<boolean>(false);
  const [liqMetodoPago, setLiqMetodoPago] = useState<MetodoPagoFactura>('Culqi');
  const [liqPayCurrency, setLiqPayCurrency] = useState<'PEN' | 'USD'>('PEN');
  const [liqReferenciaPago, setLiqReferenciaPago] = useState<string>('');
  const [liqComprobanteUrl, setLiqComprobanteUrl] = useState<string>('');
  const [editPayCurrency, setEditPayCurrency] = useState<'PEN' | 'USD'>('PEN');
  const [liquidandoFactura, setLiquidandoFactura] = useState<boolean>(false);
  const [enviandoSunatId, setEnviandoSunatId] = useState<number | null>(null);
  const [validacionMotivo, setValidacionMotivo] = useState<string>('');
  const [validandoPago, setValidandoPago] = useState<boolean>(false);
  const [proofLightboxSrc, setProofLightboxSrc] = useState<string>('');

  // Estados de Modales
  const [selectedFactura, setSelectedFactura] = useState<Factura | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  // Formulario Crear
  const [formData, setFormData] = useState({
    numero: 'F001-0004924',
    cliente: 'MAERSK PERU S.A.',
    fecha_emision: new Date().toISOString().split('T')[0],
    moneda: 'USD',
    monto_total: '25400.00',
    estado: 'Pendiente',
  });

  // Formulario Editar
  const [editFormData, setEditFormData] = useState<Factura>({
    id: 0,
    numero: '',
    cliente: '',
    fecha_emision: '',
    total: '',
    moneda: 'USD',
    estado: 'Pendiente',
  });

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const mapBackendToFactura = (item: any): Factura => {
    const totalNum = Number(item.total || 0);
    const subtotalNum = Number(item.subtotal || totalNum / 1.18);
    const igvNum = Number(item.igv || totalNum - subtotalNum);
    const monedaStr = item.moneda || 'USD';

    const razonFactura =
      item.concepto ||
      item.razon ||
      item.descripcion ||
      item.servicio_descripcion ||
      (item.id_operacion ? `Operación Portuaria N° ${item.id_operacion}` : 'Servicios Portuarios y Tarifas ENAPU');

    return {
      id: Number(item.id_factura || item.id),
      id_operacion: item.id_operacion ? Number(item.id_operacion) : undefined,
      numero: item.serie_numero || item.numero || `F001-${String(item.id_factura).padStart(7, '0')}`,
      cliente: item.cliente_nombre || item.cliente || 'CLIENTE NAVIERO GENERAL',
      fecha_emision: item.fecha_emision ? String(item.fecha_emision).split('T')[0] : '2026-11-04',
      total: `${monedaStr} ${totalNum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      moneda: monedaStr,
      estado: item.estado_cobranza || item.estado || 'Pendiente',
      subtotal: subtotalNum,
      igv: igvNum,
      total_num: totalNum,
      razon: razonFactura,
      metodo_pago: item.metodo_pago || undefined,
      comprobante_pago_url: item.comprobante_pago_url || undefined,
      referencia_pago: item.referencia_pago || undefined,
      pdf_url: item.pdf_url || undefined,
      cliente_ruc: item.cliente_ruc || undefined,
      id_terminal: item.id_terminal ? Number(item.id_terminal) : undefined,
      terminal_nombre: item.terminal_nombre || undefined,
      sunat_estado: item.sunat_estado || undefined,
      sunat_doc_id: item.sunat_doc_id || undefined,
      sunat_xml_url: item.sunat_xml_url || undefined,
      sunat_cdr_url: item.sunat_cdr_url || undefined,
      sunat_mensaje: item.sunat_mensaje || undefined,
      validacion_pago_estado: item.validacion_pago_estado || undefined,
      validacion_pago_motivo: item.validacion_pago_motivo || undefined,
      validacion_pago_por: item.validacion_pago_por || undefined,
      validacion_pago_fecha: item.validacion_pago_fecha || undefined,
    };
  };

  const handleEmitirSunatApi = async (factura: Factura) => {
    if (enviandoSunatId) return;
    setEnviandoSunatId(factura.id);
    try {
      const resp = await fetch(`${ENDPOINTS.FACTURA}/${factura.id}/emitir-sunat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serie_numero: factura.numero,
          cliente_ruc: factura.cliente_ruc,
          cliente_nombre: factura.cliente,
        }),
      });
      const json = await resp.json().catch(() => ({}));
      const sunatData = json?.data || {};
      const patch: Partial<Factura> = {
        sunat_estado: sunatData.status || (json?.success ? 'ENVIADO' : 'ERROR'),
        sunat_doc_id: sunatData.documentId || factura.sunat_doc_id,
        sunat_xml_url: sunatData.xmlUrl || factura.sunat_xml_url,
        sunat_cdr_url: sunatData.cdrUrl || factura.sunat_cdr_url,
        sunat_mensaje: sunatData.message || json?.message,
        pdf_url: sunatData.pdfUrl || factura.pdf_url,
      };
      setFacturas((prev) => prev.map((f) => (f.id === factura.id ? { ...f, ...patch } : f)));
      if (selectedFactura?.id === factura.id) {
        setSelectedFactura({ ...selectedFactura, ...patch });
        if (sunatData.pdfUrl) {
          setDetailPdfSrc(sunatData.pdfUrl);
        }
      }
      notificar(json?.message || 'Respuesta recibida de APISUNAT.');
    } catch {
      notificar(tr("No se pudo conectar con el servicio APISUNAT en el backend."));
    } finally {
      setEnviandoSunatId(null);
    }
  };

  const handleConsultarSunatApi = async (factura: Factura) => {
    if (enviandoSunatId) return;
    setEnviandoSunatId(factura.id);
    try {
      const resp = await fetch(`${ENDPOINTS.FACTURA}/${factura.id}/consultar-sunat`);
      const json = await resp.json().catch(() => ({}));
      const sunatData = json?.data || {};
      const patch: Partial<Factura> = {
        sunat_estado: sunatData.status || factura.sunat_estado,
        sunat_xml_url: sunatData.xmlUrl || factura.sunat_xml_url,
        sunat_cdr_url: sunatData.cdrUrl || factura.sunat_cdr_url,
        sunat_mensaje: sunatData.message || json?.message,
        pdf_url: sunatData.pdfUrl || factura.pdf_url,
      };
      setFacturas((prev) => prev.map((f) => (f.id === factura.id ? { ...f, ...patch } : f)));
      if (selectedFactura?.id === factura.id) {
        setSelectedFactura({ ...selectedFactura, ...patch });
        if (sunatData.pdfUrl) {
          setDetailPdfSrc(sunatData.pdfUrl);
        }
      }
      notificar(`Estado APISUNAT: ${patch.sunat_estado || 'Consultado'}`);
    } catch {
      notificar(tr("Error consultando estado en APISUNAT."));
    } finally {
      setEnviandoSunatId(null);
    }
  };

  const uploadPdfToBackend = async (dataUrl: string, filename: string, keyId: number | string): Promise<string> => {
    try {
      const resp = await fetch(`${ENDPOINTS.UPLOAD}/documento/${keyId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64: dataUrl,
          filename,
          mimeType: 'application/pdf',
        }),
      }).then((r) => r.json());
      if (resp?.success && resp.url) {
        return String(resp.url);
      }
    } catch {}
    return dataUrl;
  };

  const resolveFacturaPdf = async (
    factura: Factura,
    forceRegenerate = false
  ): Promise<{ src: string; filename: string; uploadedUrl?: string }> => {
    const filename = `FACTURA_${factura.numero.replace(/[^a-zA-Z0-9-_]/g, '_')}.pdf`;
    if (!forceRegenerate && factura.pdf_url && factura.pdf_url.trim()) {
      return { src: factura.pdf_url, filename, uploadedUrl: factura.pdf_url };
    }

    let items: SunatInvoicePdfItem[] = [];
    let clienteRuc = factura.cliente_ruc;
    try {
      const detResp = await fetch(`${ENDPOINTS.FACTURA}/${factura.id}`).then((r) => r.json());
      if (detResp?.success && detResp.data) {
        if (detResp.data.cliente_ruc) clienteRuc = detResp.data.cliente_ruc;
        if (Array.isArray(detResp.data.detalles) && detResp.data.detalles.length > 0) {
          items = detResp.data.detalles.map((d: any) => ({
            descripcion: d.servicio_descripcion || 'Servicio Portuario ENAPU',
            unidad: d.unidad_cobro || 'UND',
            cantidad: Number(d.cantidad || 1),
            tarifaUnitaria: Number(d.tarifa_unitaria || 0),
            importe: Number(d.importe || 0),
          }));
        }
      }
    } catch {}

    const totalNum = factura.total_num ?? (parseFloat(factura.total.replace(/[^\d.]/g, '')) || 0);
    const subtotalNum = factura.subtotal ?? Math.round((totalNum / 1.18) * 100) / 100;
    const igvNum = factura.igv ?? Math.round((totalNum - subtotalNum) * 100) / 100;

    if (items.length === 0) {
      items = [
        {
          descripcion: factura.razon || 'Servicios Portuarios y Tarifas ENAPU S.A.',
          unidad: 'SERV',
          cantidad: 1,
          tarifaUnitaria: subtotalNum,
          importe: subtotalNum,
        },
      ];
    }

    const generated = await generateSunatInvoicePdf({
      serieNumero: factura.numero,
      fechaEmision: factura.fecha_emision,
      moneda: factura.moneda || 'USD',
      clienteNombre: factura.cliente,
      clienteRuc,
      estadoCobranza: factura.estado,
      metodoPago: factura.metodo_pago,
      referenciaPago: factura.referencia_pago,
      subtotal: subtotalNum,
      igv: igvNum,
      total: totalNum,
      items,
    });

    const uploadedUrl = await uploadPdfToBackend(
      generated.dataUrl,
      generated.filename,
      `fac-${factura.id}${forceRegenerate ? `-${Date.now()}` : ''}`
    );
    if (uploadedUrl.startsWith('http') && !forceRegenerate) {
      void fetch(`${ENDPOINTS.FACTURA}/${factura.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pdf_url: uploadedUrl }),
      }).catch(() => {});
      setFacturas((prev) =>
        prev.map((item) => (item.id === factura.id ? { ...item, pdf_url: uploadedUrl } : item))
      );
    }

    return {
      src: generated.dataUrl,
      filename: generated.filename,
      uploadedUrl: uploadedUrl.startsWith('http') ? uploadedUrl : undefined,
    };
  };

  const abrirVerPdfFactura = async (factura: Factura) => {
    setGeneratingPdf(true);
    try {
      const resolved = await resolveFacturaPdf(factura);
      setPdfModalSrc(resolved.src);
      setPdfModalTitle(`Factura Electrónica ${factura.numero}`);
      setPdfModalFilename(resolved.filename);
      setShowPdfModal(true);
    } catch {
      notificar(tr("No se pudo generar el PDF del comprobante."));
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handlePrintPdf = async (srcOverride?: string) => {
    const src = srcOverride || pdfModalSrc;
    if (!src) return;
    try {
      let printUrl = src;
      if (src.startsWith('data:')) {
        const resp = await fetch(src);
        const blob = await resp.blob();
        printUrl = URL.createObjectURL(blob);
      }
      const win = window.open(printUrl, '_blank');
      if (win) {
        win.addEventListener('load', () => {
          setTimeout(() => {
            try {
              win.focus();
              win.print();
            } catch {}
          }, 350);
        });
      } else {
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = printUrl;
        document.body.appendChild(iframe);
        iframe.onload = () => {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          setTimeout(() => iframe.remove(), 2000);
        };
      }
    } catch {
      notificar(tr("Usa el botón Descargar para imprimir el archivo PDF."));
    }
  };

  const handleDownloadPdf = (srcOverride?: string, filenameOverride?: string) => {
    const src = srcOverride || pdfModalSrc;
    if (!src) return;
    const a = document.createElement('a');
    a.href = src;
    a.download = filenameOverride || pdfModalFilename || 'FACTURA_ENAPU_SUNAT.pdf';
    a.target = '_blank';
    a.click();
  };

  const uploadPaymentProof = async (file: File, keyId: number | string): Promise<string> => {
    setUploadingProof(true);
    try {
      const dataUrl: string = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
        reader.readAsDataURL(file);
      });

      const resp = await fetch(`${ENDPOINTS.UPLOAD}/documento/${keyId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          base64: dataUrl,
          filename: file.name,
          mimeType: file.type || 'image/jpeg',
        }),
      }).then((r) => r.json());

      if (resp?.success && resp.url) {
        return String(resp.url);
      }
      return dataUrl;
    } finally {
      setUploadingProof(false);
    }
  };

  const calcularLiquidacionOp = (
    row: any,
    consumos: ConsumoOperacionItem[] = [],
    muelleSrv?: { id_servicio: number; descripcion: string; tarifa_base: number; tarifa_pen?: number }
  ): OperacionPorFacturar => {
    const fechaAtraque = row.fecha_atraque ? String(row.fecha_atraque).slice(0, 16) : '';
    const fechaZarpe = row.fecha_zarpe ? String(row.fecha_zarpe).slice(0, 16) : '';
    let horas = 1;
    if (fechaAtraque && fechaZarpe) {
      const tA = new Date(fechaAtraque).getTime();
      const tZ = new Date(fechaZarpe).getTime();
      if (!isNaN(tA) && !isNaN(tZ) && tZ > tA) {
        horas = Math.max(0.5, Math.round(((tZ - tA) / (1000 * 60 * 60)) * 10) / 10);
      }
    } else if (fechaAtraque) {
      const tA = new Date(fechaAtraque).getTime();
      const tNow = Date.now();
      if (!isNaN(tA) && tNow > tA) {
        horas = Math.max(0.5, Math.round(((tNow - tA) / (1000 * 60 * 60)) * 10) / 10);
      }
    }

    const idServicioMuelle = muelleSrv?.id_servicio || 1;
    const servicioMuelleNombre = muelleSrv?.descripcion || 'Uso de Muelle y Amarradero';
    const tarifaMuelleHora = muelleSrv?.tarifa_base ?? 45.5;
    const tarifaMuelleHoraPen =
      muelleSrv?.tarifa_pen !== undefined && muelleSrv?.tarifa_pen !== null
        ? Number(muelleSrv.tarifa_pen)
        : Math.round(tarifaMuelleHora * CULQI_CONFIG.usdToPenRate * 100) / 100;
    const hasMuelleInConsumos = consumos.some(
      (c) =>
        Number(c.id_servicio) === idServicioMuelle ||
        String(c.servicio_descripcion || '').toLowerCase().includes('uso de muelle')
    );

    const toneladas = parseFloat(row.toneladas) || 0;
    const costoMuelle = hasMuelleInConsumos
      ? 0
      : Math.round(horas * tarifaMuelleHora * 100) / 100;
    const costoExtras =
      Math.round(consumos.reduce((acc, c) => acc + (Number(c.importe) || 0), 0) * 100) / 100;
    const subtotal = Math.round((costoMuelle + costoExtras) * 100) / 100;
    const igv = Math.round(subtotal * 0.18 * 100) / 100;
    const total = Math.round((subtotal + igv) * 100) / 100;

    return {
      id_operacion: Number(row.id_operacion),
      id_terminal: Number(row.id_terminal || 1),
      terminal: row.terminal_nombre || 'Terminal Portuario ENAPU',
      id_cliente: Number(row.id_cliente || 1),
      cliente: row.cliente_nombre || 'Cliente Naviero',
      nave: row.nombre_nave || 'Nave Portuaria',
      matricula: row.matricula || 'S/M',
      tipo_nave: row.tipo_nave || 'Carga General',
      muelle: row.muelle || 'Muelle 1',
      tipo_carga: row.tipo_carga_nombre || 'Carga General',
      estado: row.estado_nombre || 'Completado',
      fecha_arribo: row.fecha_arribo ? String(row.fecha_arribo).slice(0, 16) : '',
      fecha_atraque: fechaAtraque,
      fecha_zarpe: fechaZarpe,
      toneladas,
      horas,
      idServicioMuelle,
      servicioMuelleNombre,
      tarifaMuelleHora,
      tarifaMuelleHoraPen,
      costoMuelle,
      costoExtras,
      consumos,
      subtotal,
      igv,
      total,
    };
  };

  const canWorkerAccessTerminal = (
    idTerminal?: number | null,
    terminalNombre?: string,
    cfg = workerSedesConfig
  ): boolean => {
    if (isClienteOFlota) return true;
    if (cfg.acceso_sedes === 'TODAS_SEDES') return true;
    const allowedIds = new Set<number>([
      ...cfg.sedesAsignadas,
      ...(cfg.id_terminal ? [Number(cfg.id_terminal)] : []),
    ]);
    if (idTerminal && allowedIds.size > 0) {
      return allowedIds.has(Number(idTerminal));
    }
    if (terminalNombre && cfg.terminal_nombre) {
      const a = terminalNombre.toLowerCase();
      const b = cfg.terminal_nombre.toLowerCase();
      if (a.includes(b) || b.includes(a)) return true;
    }
    return false;
  };

  const abrirLiquidarOperacion = (
    op: OperacionPorFacturar,
    cfg = workerSedesConfig
  ) => {
    if (!canWorkerAccessTerminal(op.id_terminal, op.terminal, cfg)) {
      notificar(`No tienes acceso para facturar operaciones de ${op.terminal || 'esa sede'}.`);
      return;
    }
    const correlativo = String(Math.floor(4925 + Math.random() * 5000)).padStart(7, '0');
    setOpParaFacturar(op);
    setOpFacturaSerie(`F001-${correlativo}`);
    setOpFacturaMoneda('USD');
    setOpPayCurrency('USD');
    setOpFacturaEstadoCobro('Pendiente');
    setOpMetodoPago('Culqi');
    setOpReferenciaPago('');
    setOpComprobanteUrl('');
    setShowLiquidarOpModal(true);
  };

  const cargarFacturas = async () => {
    setLoading(true);
    let baseList: Factura[] = [];
    let opsCompletadasList: OperacionPorFacturar[] = [];
    let latestSedesCfg = workerSedesConfig;
    const nextOpTerminalsMap: Record<number, { id_terminal: number; terminal_nombre: string }> = {};
    try {
      const [facRes, opsRes, estRes, consRes, srvRes, sedesRes] = await Promise.all([
        fetch(ENDPOINTS.FACTURA).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.OPERACION_PORTUARIA).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.ESTADO_OPERACION).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.OPERACION_SERVICIO).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.SERVICIO).then((r) => r.json()).catch(() => null),
        !isClienteOFlota && user?.id_usuario
          ? fetch(`${ENDPOINTS.MENU}/sedes/${user.id_usuario}`)
              .then((r) => r.json())
              .catch(() => null)
          : Promise.resolve(null),
      ]);

      if (sedesRes?.success && sedesRes.data?.usuario) {
        const sedesArr: number[] = Array.isArray(sedesRes.data.sedesAsignadas)
          ? sedesRes.data.sedesAsignadas
              .map((id: unknown) => Number(id))
              .filter((id: number) => Number.isInteger(id) && id > 0)
          : [];
        const rawAcceso =
          sedesRes.data.usuario.acceso_sedes ||
          (user?.rol === 'Administrador' && !sedesRes.data.usuario.id_terminal && sedesArr.length === 0
            ? 'TODAS_SEDES'
            : 'SOLO_UNA_SEDE');
        latestSedesCfg = {
          acceso_sedes:
            rawAcceso === 'TODAS_SEDES'
              ? 'TODAS_SEDES'
              : sedesArr.length > 1
                ? 'MULTIPLES_SEDES'
                : 'SOLO_UNA_SEDE',
          id_terminal: sedesRes.data.usuario.id_terminal
            ? Number(sedesRes.data.usuario.id_terminal)
            : user?.id_terminal
              ? Number(user.id_terminal)
              : null,
          terminal_nombre: sedesRes.data.usuario.terminal_nombre || user?.terminal_nombre,
          sedesAsignadas: sedesArr,
        };
        setWorkerSedesConfig(latestSedesCfg);
      }

      let muelleSrv: { id_servicio: number; descripcion: string; tarifa_base: number; tarifa_pen?: number } | undefined;
      if (srvRes?.success && Array.isArray(srvRes.data)) {
        const nextPenMap: Record<number, number> = {};
        srvRes.data.forEach((s: any) => {
          const idSrv = Number(s.id_servicio);
          const usdVal = Number(s.tarifa_base || 0);
          const penVal =
            s.tarifa_pen !== undefined && s.tarifa_pen !== null && s.tarifa_pen !== ''
              ? Number(s.tarifa_pen)
              : Math.round(usdVal * CULQI_CONFIG.usdToPenRate * 100) / 100;
          if (idSrv > 0) nextPenMap[idSrv] = penVal;
        });
        setServicePenRates(nextPenMap);
        const foundMuelle =
          srvRes.data.find((s: any) =>
            String(s.descripcion || '').toLowerCase().includes('uso de muelle')
          ) || srvRes.data.find((s: any) => Number(s.id_servicio) === 1);
        if (foundMuelle) {
          muelleSrv = {
            id_servicio: Number(foundMuelle.id_servicio),
            descripcion: String(foundMuelle.descripcion || 'Uso de Muelle y Amarradero'),
            tarifa_base: Number(foundMuelle.tarifa_base || 45.5),
            tarifa_pen:
              foundMuelle.tarifa_pen !== undefined && foundMuelle.tarifa_pen !== null
                ? Number(foundMuelle.tarifa_pen)
                : Math.round(Number(foundMuelle.tarifa_base || 45.5) * CULQI_CONFIG.usdToPenRate * 100) / 100,
          };
        }
      }

      const consumosByOp = new Map<number, ConsumoOperacionItem[]>();
      if (consRes?.success && Array.isArray(consRes.data)) {
        consRes.data.forEach((c: any) => {
          const idOp = Number(c.id_operacion);
          const item: ConsumoOperacionItem = {
            id_consumo: Number(c.id_consumo),
            id_operacion: idOp,
            id_servicio: Number(c.id_servicio),
            servicio_descripcion: c.servicio_descripcion || 'Servicio Portuario',
            unidad_cobro: c.unidad_cobro || 'Unidad',
            cantidad: Number(c.cantidad || 0),
            tarifa_unitaria: Number(c.tarifa_unitaria || 0),
            importe: Number(c.importe || 0),
            hora_inicio: c.hora_inicio ? String(c.hora_inicio).slice(0, 16) : '',
            hora_fin: c.hora_fin ? String(c.hora_fin).slice(0, 16) : null,
            hasta_fin_operacion: Boolean(c.hasta_fin_operacion),
            observacion: c.observacion || '',
          };
          const arr = consumosByOp.get(idOp) || [];
          arr.push(item);
          consumosByOp.set(idOp, arr);
        });
      }

      const backendFacOk = Boolean(facRes?.success && Array.isArray(facRes.data));
      if (backendFacOk) {
        baseList = facRes.data.map(mapBackendToFactura);
      }

      if (estRes?.success && Array.isArray(estRes.data)) {
        const facEst = estRes.data.find((e: any) =>
          String(e.nombre || '').toLowerCase().includes('factur')
        );
        if (facEst?.id_estado) {
          setIdEstadoFacturado(Number(facEst.id_estado));
        }
        const compEst = estRes.data.find((e: any) =>
          String(e.nombre || '').toLowerCase().includes('complet')
        );
        if (compEst?.id_estado) {
          setIdEstadoCompletado(Number(compEst.id_estado));
        }
      }

      const billedOpIds = new Set<number>(
        baseList
          .map((f) => Number(f.id_operacion || 0))
          .filter((id) => id > 0)
      );

      if (opsRes?.success && Array.isArray(opsRes.data)) {
        opsRes.data.forEach((row: any) => {
          const idOp = Number(row.id_operacion);
          const idTerm = Number(row.id_terminal || 0);
          if (idOp > 0 && idTerm > 0) {
            nextOpTerminalsMap[idOp] = {
              id_terminal: idTerm,
              terminal_nombre: String(row.terminal_nombre || ''),
            };
          }
        });
        if (isFlota && user) {
          const dniDoc = (user.dni || user.numero_documento || user.ruc || '').trim().toLowerCase();
          const nomFlota = (user.nombres_apellidos || '').trim().toLowerCase();
          const empFlota = (user.empresa_nombre || '').trim().toLowerCase();
          const matchedOpIds = opsRes.data
            .filter((row: any) => {
              const mat = String(row.matricula || '').toLowerCase();
              const nave = String(row.nombre_nave || '').toLowerCase();
              const cli = String(row.cliente_nombre || '').toLowerCase();
              return (
                (dniDoc && mat.includes(dniDoc)) ||
                (nomFlota && nave.includes(nomFlota)) ||
                (empFlota && (cli.includes(empFlota) || empFlota.includes(cli)))
              );
            })
            .map((row: any) => Number(row.id_operacion));
          setOpIdsDeMiFlota(matchedOpIds);
        } else {
          setOpIdsDeMiFlota([]);
        }

        opsCompletadasList = opsRes.data
          .filter((row: any) => {
            const estLow = String(row.estado_nombre || '').trim().toLowerCase();
            const opId = Number(row.id_operacion);
            const isReadyOrOrphanFacturado =
              estLow.includes('complet') || estLow.includes('factur');
            return isReadyOrOrphanFacturado && !billedOpIds.has(opId);
          })
          .map((row: any) =>
            calcularLiquidacionOp(row, consumosByOp.get(Number(row.id_operacion)) || [], muelleSrv)
          );
      }
    } catch {
      // Error de red
    } finally {
      setFacturas(baseList);
      setOpsPorFacturar(opsCompletadasList);
      setOpTerminalsMap(nextOpTerminalsMap);
      setLoading(false);

      const params = new URLSearchParams(location.search);
      const tabParam = params.get('tab');
      const opParam = Number(params.get('operacion') || 0);
      if (tabParam === 'por_facturar' && !isClienteOFlota) {
        setFilterEstado('por_facturar');
      }
      if (opParam > 0 && !isClienteOFlota) {
        const matched = opsCompletadasList.find((o) => o.id_operacion === opParam);
        if (matched) {
          abrirLiquidarOperacion(matched, latestSedesCfg);
        }
      }
    }
  };

  useEffect(() => {
    setFilterEstado(isClienteOFlota ? 'pendiente' : 'por_facturar');
  }, [isClienteOFlota]);

  useEffect(() => {
    void cargarFacturas();
  }, [location.pathname, location.search, user?.id_usuario, user?.empresa_nombre]);

  const getFacturaTotalNumero = (f: { total_num?: number; total?: string }): number => {
    if (typeof f.total_num === 'number' && Number.isFinite(f.total_num) && f.total_num > 0) {
      return f.total_num;
    }
    const parsed = Number(String(f.total || '').replace(/[^0-9.-]+/g, ''));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  };

  const calcularMontoEnMoneda = (
    monto: number,
    monedaOrigen = 'USD',
    monedaDestino: 'PEN' | 'USD' = 'PEN'
  ): number => {
    const src = String(monedaOrigen || 'USD').toUpperCase() === 'PEN' ? 'PEN' : 'USD';
    const dst = monedaDestino === 'USD' ? 'USD' : 'PEN';
    if (src === dst) {
      return Math.max(1, Number(monto.toFixed(2)));
    }
    if (src === 'USD' && dst === 'PEN') {
      return Math.max(1, Number((monto * CULQI_CONFIG.usdToPenRate).toFixed(2)));
    }
    return Math.max(1, Number((monto / CULQI_CONFIG.usdToPenRate).toFixed(2)));
  };

  const getOpFinancials = (op: OperacionPorFacturar, moneda: 'USD' | 'PEN') => {
    if (moneda === 'USD') {
      return {
        moneda: 'USD' as const,
        prefix: 'USD',
        tarifaMuelleHora: op.tarifaMuelleHora,
        costoMuelle: op.costoMuelle,
        consumos: op.consumos,
        costoExtras: op.costoExtras,
        subtotal: op.subtotal,
        igv: op.igv,
        total: op.total,
      };
    }
    const tarifaMuelleHoraPen =
      op.tarifaMuelleHoraPen !== undefined
        ? op.tarifaMuelleHoraPen
        : Math.round(op.tarifaMuelleHora * CULQI_CONFIG.usdToPenRate * 100) / 100;
    const costoMuellePen =
      op.costoMuelle > 0 ? Math.round(op.horas * tarifaMuelleHoraPen * 100) / 100 : 0;
    const consumosPen = op.consumos.map((c) => {
      const ratePen =
        servicePenRates[c.id_servicio] ??
        Math.round(c.tarifa_unitaria * CULQI_CONFIG.usdToPenRate * 100) / 100;
      const impPen = Math.round(c.cantidad * ratePen * 100) / 100;
      return {
        ...c,
        tarifa_unitaria: ratePen,
        importe: impPen,
      };
    });
    const costoExtrasPen =
      Math.round(consumosPen.reduce((acc, c) => acc + c.importe, 0) * 100) / 100;
    const subtotalPen = Math.round((costoMuellePen + costoExtrasPen) * 100) / 100;
    const igvPen = Math.round(subtotalPen * 0.18 * 100) / 100;
    const totalPen = Math.round((subtotalPen + igvPen) * 100) / 100;
    return {
      moneda: 'PEN' as const,
      prefix: 'S/',
      tarifaMuelleHora: tarifaMuelleHoraPen,
      costoMuelle: costoMuellePen,
      consumos: consumosPen,
      costoExtras: costoExtrasPen,
      subtotal: subtotalPen,
      igv: igvPen,
      total: totalPen,
    };
  };

  const ejecutarCobroCulqiFactura = async (opts: {
    titulo: string;
    monto: number;
    moneda?: string;
    payCurrency?: 'PEN' | 'USD';
    descripcion: string;
    cliente: string;
    serie: string;
  }) => {
    const payCurr: 'PEN' | 'USD' =
      opts.payCurrency || (String(opts.moneda || 'USD').toUpperCase() === 'PEN' ? 'PEN' : 'USD');
    const amountCharge = calcularMontoEnMoneda(opts.monto, opts.moneda || 'USD', payCurr);
    const tokenRes = await abrirCulqiCheckout({
      title: opts.titulo,
      amount: amountCharge,
      currency: payCurr,
    });
    return await cobrarTokenCulqiEnBackend({
      tokenId: tokenRes.tokenId,
      amount: amountCharge,
      currency_code: payCurr,
      email: tokenRes.email || user?.correo || 'pagos@enapu.gob.pe',
      description: opts.descripcion,
      metadata: {
        cliente: opts.cliente,
        serie: opts.serie,
        currency: payCurr,
      },
    });
  };

  const emitirSunatAutomatico = async (params: {
    idFactura: number;
    serieNumero: string;
    clienteNombre: string;
    clienteRuc?: string;
  }) => {
    try {
      const resp = await fetch(`${ENDPOINTS.FACTURA}/${params.idFactura}/emitir-sunat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serie_numero: params.serieNumero,
          cliente_nombre: params.clienteNombre,
          cliente_ruc: params.clienteRuc,
        }),
      });
      const json = await resp.json().catch(() => ({}));
      const data = json?.data || {};
      return {
        ok: Boolean(resp.ok && json?.success),
        status: String(data.status || (json?.success ? 'ENVIADO' : 'ERROR')),
        documentId: data.documentId ? String(data.documentId) : undefined,
        xmlUrl: data.xmlUrl ? String(data.xmlUrl) : undefined,
        cdrUrl: data.cdrUrl ? String(data.cdrUrl) : undefined,
        pdfUrl: data.pdfUrl ? String(data.pdfUrl) : undefined,
        message: String(data.message || json?.message || ''),
      };
    } catch {
      return null;
    }
  };

  const handleEmitirFacturaDeOperacion = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!opParaFacturar || emitiendoOpFactura) return;
    if (!canWorkerAccessTerminal(opParaFacturar.id_terminal, opParaFacturar.terminal)) {
      notificar(`No tienes permiso para facturar operaciones de ${opParaFacturar.terminal || 'esa sede'}.`);
      return;
    }
    if (!opFacturaSerie.trim()) {
      notificar(tr("Ingresa el número de serie de la factura."));
      return;
    }

    if (opFacturaEstadoCobro === 'Cobrada' && opMetodoPago !== 'Culqi' && !opComprobanteUrl) {
      notificar(tr("Debes subir la captura del pago para facturar como liquidada; también puedes pagar en línea con Culqi."));
      return;
    }

    setEmitiendoOpFactura(true);
    const fin = getOpFinancials(opParaFacturar, opFacturaMoneda);
    let referenciaPagoFinal = opReferenciaPago.trim();
    if (opFacturaEstadoCobro === 'Cobrada' && opMetodoPago === 'Culqi') {
      try {
        const chargeRes = await ejecutarCobroCulqiFactura({
          titulo: `ENAPU - ${opFacturaSerie.trim()}`,
          monto: fin.total,
          moneda: opFacturaMoneda,
          payCurrency: opPayCurrency,
          descripcion: `Factura ${opFacturaSerie.trim()} · ${opParaFacturar.nave}`,
          cliente: opParaFacturar.cliente,
          serie: opFacturaSerie.trim(),
        });
        referenciaPagoFinal = chargeRes.chargeId;
      } catch (err: any) {
        setEmitiendoOpFactura(false);
        notificar(err?.message || 'No se completó el cobro en línea con Culqi.');
        return;
      }
    }

    const fechaHoy = new Date().toISOString().split('T')[0];
    let idFacturaGenerada: number | null = null;
    let pdfUrlGenerada = '';
    let pdfDataUrlFallback = '';
    const pdfFilename = `FACTURA_${opFacturaSerie.trim()}.pdf`;

    const pdfItems: SunatInvoicePdfItem[] = [
      ...(fin.costoMuelle > 0
        ? [
            {
              descripcion: opParaFacturar.servicioMuelleNombre,
              unidad: 'HORA',
              cantidad: opParaFacturar.horas,
              tarifaUnitaria: fin.tarifaMuelleHora,
              importe: fin.costoMuelle,
            },
          ]
        : []),
      ...fin.consumos.map((c) => ({
        descripcion: c.servicio_descripcion,
        unidad: c.unidad_cobro || 'UND',
        cantidad: c.cantidad,
        tarifaUnitaria: c.tarifa_unitaria,
        importe: c.importe,
      })),
    ];

    const comprobanteFinal =
      opFacturaEstadoCobro === 'Cobrada' && opMetodoPago !== 'Culqi'
        ? opComprobanteUrl || null
        : null;

    let sunatResult: Awaited<ReturnType<typeof emitirSunatAutomatico>> = null;

    try {
      const respFac = await fetch(ENDPOINTS.FACTURA, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_operacion: opParaFacturar.id_operacion,
          id_cliente: opParaFacturar.id_cliente || 1,
          serie_numero: opFacturaSerie.trim(),
          fecha_emision: fechaHoy,
          moneda: opFacturaMoneda,
          subtotal: fin.subtotal,
          igv: fin.igv,
          total: fin.total,
          estado_cobranza: opFacturaEstadoCobro,
          metodo_pago: opFacturaEstadoCobro === 'Cobrada' ? `${opMetodoPago} (${opPayCurrency})` : null,
          comprobante_pago_url: comprobanteFinal,
          referencia_pago: opFacturaEstadoCobro === 'Cobrada' ? (referenciaPagoFinal || null) : null,
          pdf_url: null,
        }),
      }).then((r) => r.json());

      if (respFac?.success && respFac.data?.id_factura) {
        idFacturaGenerada = Number(respFac.data.id_factura);
        if (fin.costoMuelle > 0) {
          await fetch(ENDPOINTS.DETALLE_FACTURA, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id_factura: idFacturaGenerada,
              id_servicio: opParaFacturar.idServicioMuelle || 1,
              cantidad: opParaFacturar.horas,
              tarifa_unitaria: fin.tarifaMuelleHora,
              importe: fin.costoMuelle,
            }),
          }).catch(() => {});
        }

        for (const extra of fin.consumos) {
          await fetch(ENDPOINTS.DETALLE_FACTURA, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id_factura: idFacturaGenerada,
              id_servicio: extra.id_servicio,
              cantidad: extra.cantidad,
              tarifa_unitaria: extra.tarifa_unitaria,
              importe: extra.importe,
            }),
          }).catch(() => {});
        }

        // Enviar automáticamente a APISUNAT (XML UBL 2.1 + CDR + PDF oficial SUNAT)
        sunatResult = await emitirSunatAutomatico({
          idFactura: idFacturaGenerada,
          serieNumero: opFacturaSerie.trim(),
          clienteNombre: opParaFacturar.cliente,
        });
        if (sunatResult?.pdfUrl) {
          pdfUrlGenerada = sunatResult.pdfUrl;
        }
      }

      await fetch(`${ENDPOINTS.OPERACION_PORTUARIA}/${opParaFacturar.id_operacion}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_estado: idEstadoFacturado }),
      }).catch(() => {});
    } catch {
      // Respaldo local garantizado
    }

    if (!pdfUrlGenerada) {
      try {
        const pdfRes = await generateSunatInvoicePdf({
          serieNumero: opFacturaSerie.trim(),
          fechaEmision: fechaHoy,
          moneda: opFacturaMoneda,
          clienteNombre: opParaFacturar.cliente,
          naveNombre: opParaFacturar.nave,
          muelle: opParaFacturar.muelle,
          terminal: opParaFacturar.terminal,
          estadoCobranza: opFacturaEstadoCobro,
          metodoPago: opFacturaEstadoCobro === 'Cobrada' ? `${opMetodoPago} (${opPayCurrency})` : undefined,
          referenciaPago: opFacturaEstadoCobro === 'Cobrada' ? referenciaPagoFinal : undefined,
          subtotal: fin.subtotal,
          igv: fin.igv,
          total: fin.total,
          items: pdfItems,
        });
        pdfDataUrlFallback = pdfRes.dataUrl;
        pdfUrlGenerada = await uploadPdfToBackend(
          pdfRes.dataUrl,
          pdfRes.filename,
          `fac-${opParaFacturar.id_operacion}`
        );
        if (idFacturaGenerada && pdfUrlGenerada.startsWith('http')) {
          await fetch(`${ENDPOINTS.FACTURA}/${idFacturaGenerada}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ pdf_url: pdfUrlGenerada }),
          }).catch(() => {});
        }
      } catch {}
    }

    const totalFormatted = `${opFacturaMoneda} ${fin.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const nuevaFactura: Factura = {
      id: idFacturaGenerada || (Date.now() % 100000),
      id_operacion: opParaFacturar.id_operacion,
      numero: opFacturaSerie.trim(),
      cliente: opParaFacturar.cliente,
      fecha_emision: fechaHoy,
      total: totalFormatted,
      moneda: opFacturaMoneda,
      estado: opFacturaEstadoCobro,
      subtotal: fin.subtotal,
      igv: fin.igv,
      total_num: fin.total,
      razon: `Operación #${opParaFacturar.id_operacion} · ${opParaFacturar.nave} (${opParaFacturar.muelle})`,
      metodo_pago: opFacturaEstadoCobro === 'Cobrada' ? `${opMetodoPago} (${opPayCurrency})` : undefined,
      comprobante_pago_url: comprobanteFinal || undefined,
      referencia_pago: opFacturaEstadoCobro === 'Cobrada' ? (referenciaPagoFinal || undefined) : undefined,
      pdf_url: pdfUrlGenerada || pdfDataUrlFallback || undefined,
      sunat_estado: sunatResult?.status,
      sunat_doc_id: sunatResult?.documentId,
      sunat_xml_url: sunatResult?.xmlUrl,
      sunat_cdr_url: sunatResult?.cdrUrl,
      sunat_mensaje: sunatResult?.message,
      id_terminal: opParaFacturar.id_terminal,
      terminal_nombre: opParaFacturar.terminal,
    };

    setFacturas((prev) => [nuevaFactura, ...prev]);
    setOpsPorFacturar((prev) =>
      prev.filter((o) => o.id_operacion !== opParaFacturar.id_operacion)
    );
    setEmitiendoOpFactura(false);
    setShowLiquidarOpModal(false);
    setOpParaFacturar(null);
    if (location.search) {
      navigate('/facturas?tab=por_facturar', { replace: true });
    }
    notificar(
      sunatResult?.ok
        ? `Factura ${nuevaFactura.numero} emitida en APISUNAT (${sunatResult.status})`
        : sunatResult?.message || `Factura ${nuevaFactura.numero} emitida (${totalFormatted})`
    );
    if (pdfUrlGenerada || pdfDataUrlFallback) {
      setPdfModalSrc(pdfUrlGenerada || pdfDataUrlFallback);
      setPdfModalTitle(`Factura Electrónica ${nuevaFactura.numero}`);
      setPdfModalFilename(pdfFilename);
      setShowPdfModal(true);
    }
  };

  const abrirDetalle = (factura: Factura) => {
    setSelectedFactura(factura);
    setLiqMetodoPago(parseMetodoPagoFactura(factura.metodo_pago || 'Culqi'));
    setLiqPayCurrency(String(factura.moneda || 'USD').toUpperCase() === 'PEN' ? 'PEN' : 'USD');
    setLiqReferenciaPago(factura.referencia_pago || '');
    setLiqComprobanteUrl(factura.comprobante_pago_url || '');
    setValidacionMotivo('');
    setDetailPdfSrc('');
    setDetailPdfFilename(`FACTURA_${factura.numero.replace(/[^a-zA-Z0-9-_]/g, '_')}.pdf`);
    setDetailPdfExpanded(false);
    setShowDetailModal(true);

    setLoadingDetailPdf(true);
    void resolveFacturaPdf(factura)
      .then((res) => {
        setDetailPdfSrc(res.src);
        setDetailPdfFilename(res.filename);
      })
      .catch(() => {})
      .finally(() => setLoadingDetailPdf(false));
  };

  const handleLiquidarDesdeDetalle = async () => {
    if (!selectedFactura || liquidandoFactura) return;

    if (liqMetodoPago !== 'Culqi' && !liqComprobanteUrl) {
      notificar(tr("Debes subir la captura del pago para liquidar; también puedes pagar en línea con Culqi."));
      return;
    }

    setLiquidandoFactura(true);
    let referenciaFinal = liqReferenciaPago.trim();
    if (liqMetodoPago === 'Culqi') {
      try {
        const montoFactura = getFacturaTotalNumero(selectedFactura);
        const chargeRes = await ejecutarCobroCulqiFactura({
          titulo: `Factura ${selectedFactura.numero}`,
          monto: montoFactura,
          moneda: selectedFactura.moneda || 'USD',
          payCurrency: liqPayCurrency,
          descripcion: `Liquidación Factura ${selectedFactura.numero}`,
          cliente: selectedFactura.cliente,
          serie: selectedFactura.numero,
        });
        referenciaFinal = chargeRes.chargeId;
        setLiqReferenciaPago(referenciaFinal);
      } catch (err: any) {
        setLiquidandoFactura(false);
        notificar(err?.message || 'No se completó el cobro en línea con Culqi.');
        return;
      }
    }

    const comprobanteFinal = liqMetodoPago !== 'Culqi' ? liqComprobanteUrl || undefined : undefined;
    const requiereValidacion = Boolean(isClienteOFlota && liqMetodoPago !== 'Culqi');
    const estadoFinal = requiereValidacion ? 'En Validación' : 'Cobrada';
    const validacionEstadoFinal = requiereValidacion ? 'En Validación' : 'Aprobado';

    const nextFactura: Factura = {
      ...selectedFactura,
      estado: estadoFinal,
      metodo_pago: `${liqMetodoPago} (${liqPayCurrency})`,
      referencia_pago: referenciaFinal || undefined,
      comprobante_pago_url: comprobanteFinal,
      validacion_pago_estado: validacionEstadoFinal,
      validacion_pago_motivo: undefined,
      validacion_pago_por: requiereValidacion ? undefined : (user?.nombres_apellidos || user?.correo || 'ENAPU'),
    };

    try {
      const pdfRes = await resolveFacturaPdf(nextFactura, true);
      if (pdfRes.uploadedUrl) {
        nextFactura.pdf_url = pdfRes.uploadedUrl;
      }
      setDetailPdfSrc(pdfRes.src);
      setDetailPdfFilename(pdfRes.filename);

      await fetch(`${ENDPOINTS.FACTURA}/${selectedFactura.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serie_numero: nextFactura.numero,
          estado_cobranza: estadoFinal,
          moneda: nextFactura.moneda,
          metodo_pago: nextFactura.metodo_pago,
          comprobante_pago_url: comprobanteFinal || null,
          referencia_pago: referenciaFinal || null,
          pdf_url: nextFactura.pdf_url || null,
          validacion_pago_estado: validacionEstadoFinal,
          validacion_pago_motivo: null,
          validacion_pago_por: requiereValidacion ? null : (user?.nombres_apellidos || user?.correo || 'ENAPU'),
        }),
      });

      setFacturas((prev) => prev.map((f) => (f.id === nextFactura.id ? nextFactura : f)));
      setSelectedFactura(nextFactura);
      notificar(
        requiereValidacion
          ? t(
              `Constancia de ${nextFactura.numero} enviada para validación de ENAPU.`,
              `Receipt for ${nextFactura.numero} submitted for ENAPU review.`
            )
          : `Comprobante ${nextFactura.numero} marcado como Liquidado`
      );
    } catch {
      notificar(tr("No se pudo completar la liquidación."));
    } finally {
      setLiquidandoFactura(false);
    }
  };

  const handleValidarPagoFactura = async (accion: 'aprobar' | 'rechazar') => {
    if (!selectedFactura || validandoPago || isClienteOFlota) return;
    setValidandoPago(true);
    try {
      const observacionFinal =
        validacionMotivo.trim() ||
        (accion === 'rechazar'
          ? 'La captura enviada no pudo ser verificada como pago real. Sube una nueva constancia.'
          : 'Captura verificada correctamente por ENAPU.');

      const resp = await fetch(`${ENDPOINTS.FACTURA}/${selectedFactura.id}/validar-pago`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion,
          validado_por: user?.nombres_apellidos || user?.correo || 'Administrador ENAPU',
          usuario_rol: user?.rol || '',
          observacion: observacionFinal,
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        notificar(json?.message || t('No se pudo registrar la validación del pago.', 'Could not save payment review.'));
        return;
      }

      const updated: Factura = json?.data
        ? mapBackendToFactura(json.data)
        : {
            ...selectedFactura,
            estado: accion === 'aprobar' ? 'Cobrada' : 'Pendiente',
            validacion_pago_estado: accion === 'aprobar' ? 'Aprobado' : 'Rechazado',
            validacion_pago_motivo: accion === 'aprobar' ? undefined : observacionFinal,
            validacion_pago_por: user?.nombres_apellidos || user?.correo || 'Administrador ENAPU',
          };

      setFacturas((prev) => prev.map((f) => (f.id === updated.id ? updated : f)));
      setSelectedFactura(updated);
      setValidacionMotivo('');
      notificar(
        accion === 'aprobar'
          ? t(`Pago de ${updated.numero} aprobado y marcado como Liquidado.`, `Payment for ${updated.numero} approved and settled.`)
          : t(`Captura de ${updated.numero} rechazada; regresó a Facturado.`, `Proof for ${updated.numero} rejected; returned to Billed.`)
      );
    } catch {
      notificar(t('Error de conexión al validar la captura.', 'Connection error while reviewing proof.'));
    } finally {
      setValidandoPago(false);
    }
  };

  const abrirEditar = (factura: Factura) => {
    setEditFormData({
      ...factura,
      metodo_pago: factura.metodo_pago ? parseMetodoPagoFactura(factura.metodo_pago) : 'Culqi',
      comprobante_pago_url: factura.comprobante_pago_url || '',
      referencia_pago: factura.referencia_pago || '',
    });
    setEditPayCurrency(String(factura.moneda || 'USD').toUpperCase() === 'PEN' ? 'PEN' : 'USD');
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  // 1. CREAR / EMITIR FACTURA (POST)
  const handleCreateFactura = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.numero.trim() || !formData.cliente.trim()) {
      notificar(tr("Por favor complete el número y el cliente naviero"));
      return;
    }

    try {
      const totalNum = parseFloat(formData.monto_total) || 1000;
      const subtotalNum = totalNum / 1.18;
      const igvNum = totalNum - subtotalNum;

      const payload = {
        serie_numero: formData.numero.trim(),
        id_cliente: 1,
        fecha_emision: formData.fecha_emision,
        moneda: formData.moneda,
        subtotal: subtotalNum,
        igv: igvNum,
        total: totalNum,
        estado_cobranza: formData.estado,
      };

      const response = await fetch(ENDPOINTS.FACTURA, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const res = await response.json();
      let nuevaFactura: Factura = (res.success && res.data)
        ? mapBackendToFactura(res.data)
        : {
            id: Date.now(),
            numero: formData.numero,
            cliente: formData.cliente,
            fecha_emision: formData.fecha_emision,
            total: `${formData.moneda} ${totalNum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            moneda: formData.moneda,
            estado: formData.estado,
            subtotal: subtotalNum,
            igv: igvNum,
            total_num: totalNum,
          };

      let sunatResult: Awaited<ReturnType<typeof emitirSunatAutomatico>> = null;
      if (res?.success && res.data?.id_factura) {
        sunatResult = await emitirSunatAutomatico({
          idFactura: Number(res.data.id_factura),
          serieNumero: nuevaFactura.numero,
          clienteNombre: formData.cliente.trim(),
        });
        if (sunatResult) {
          nuevaFactura = {
            ...nuevaFactura,
            sunat_estado: sunatResult.status,
            sunat_doc_id: sunatResult.documentId,
            sunat_xml_url: sunatResult.xmlUrl,
            sunat_cdr_url: sunatResult.cdrUrl,
            sunat_mensaje: sunatResult.message,
            pdf_url: sunatResult.pdfUrl || nuevaFactura.pdf_url,
          };
        }
      }

      setFacturas([nuevaFactura, ...facturas]);
      notificar(
        sunatResult?.ok
          ? `Factura "${nuevaFactura.numero}" emitida en APISUNAT (${sunatResult.status})`
          : sunatResult?.message || `Factura "${nuevaFactura.numero}" emitida exitosamente`
      );
      setShowCreateModal(false);
      if (sunatResult?.pdfUrl) {
        setPdfModalSrc(sunatResult.pdfUrl);
        setPdfModalTitle(`Factura Electrónica ${nuevaFactura.numero}`);
        setPdfModalFilename(`FACTURA_${nuevaFactura.numero.replace(/[^a-zA-Z0-9-_]/g, '_')}.pdf`);
        setShowPdfModal(true);
      }
      setFormData({
        numero: `F001-${String(Math.floor(1000000 + Math.random() * 9000000))}`,
        cliente: 'MAERSK PERU S.A.',
        fecha_emision: new Date().toISOString().split('T')[0],
        moneda: 'USD',
        monto_total: '25400.00',
        estado: 'Pendiente',
      });
    } catch {
      const totalNum = parseFloat(formData.monto_total) || 1000;
      const nuevaFacturaLocal: Factura = {
        id: Date.now(),
        numero: formData.numero,
        cliente: formData.cliente,
        fecha_emision: formData.fecha_emision,
        total: `${formData.moneda} ${totalNum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        moneda: formData.moneda,
        estado: formData.estado,
        subtotal: totalNum / 1.18,
        igv: totalNum - (totalNum / 1.18),
        total_num: totalNum,
      };
      setFacturas([nuevaFacturaLocal, ...facturas]);
      notificar(`Factura "${nuevaFacturaLocal.numero}" guardada localmente`);
      setShowCreateModal(false);
    }
  };

  // 2. ACTUALIZAR FACTURA (PUT)
  const handleUpdateFactura = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (savingEditFactura) return;
    if (!editFormData.numero.trim() || !editFormData.cliente.trim()) {
      notificar(tr("Número de comprobante y cliente son requeridos"));
      return;
    }

    const isCobradaNext = editFormData.estado.toLowerCase() === 'cobrada';
    const metodoEdit = parseMetodoPagoFactura(editFormData.metodo_pago);
    if (isCobradaNext && metodoEdit !== 'Culqi' && !editFormData.comprobante_pago_url) {
      notificar(tr("Sube la captura del pago para guardar como Liquidado; también puedes pagar en línea con Culqi."));
      return;
    }

    setSavingEditFactura(true);
    let referenciaEditFinal = editFormData.referencia_pago?.trim() || '';
    if (isCobradaNext && metodoEdit === 'Culqi' && !referenciaEditFinal) {
      try {
        const chargeRes = await ejecutarCobroCulqiFactura({
          titulo: `Factura ${editFormData.numero.trim()}`,
          monto: getFacturaTotalNumero(editFormData),
          moneda: editFormData.moneda || 'USD',
          payCurrency: editPayCurrency,
          descripcion: `Liquidación Factura ${editFormData.numero.trim()}`,
          cliente: editFormData.cliente.trim(),
          serie: editFormData.numero.trim(),
        });
        referenciaEditFinal = chargeRes.chargeId;
      } catch (err: any) {
        setSavingEditFactura(false);
        notificar(err?.message || 'No se completó el cobro en línea con Culqi.');
        return;
      }
    }

    const totalNumEdit = getFacturaTotalNumero(editFormData);
    const monedaEditClean = String(editFormData.moneda || 'USD').toUpperCase() === 'PEN' ? 'PEN' : 'USD';
    const nextEditData: Factura = {
      ...editFormData,
      moneda: monedaEditClean,
      total:
        totalNumEdit > 0
          ? `${monedaEditClean} ${totalNumEdit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
          : editFormData.total,
      numero: editFormData.numero.trim(),
      metodo_pago: isCobradaNext ? `${metodoEdit} (${editPayCurrency})` : undefined,
      comprobante_pago_url:
        isCobradaNext && metodoEdit !== 'Culqi'
          ? editFormData.comprobante_pago_url || undefined
          : undefined,
      referencia_pago: isCobradaNext ? referenciaEditFinal || undefined : undefined,
    };

    try {
      const payload = {
        serie_numero: nextEditData.numero,
        estado_cobranza: nextEditData.estado,
        moneda: nextEditData.moneda,
        metodo_pago: nextEditData.metodo_pago ?? null,
        comprobante_pago_url: nextEditData.comprobante_pago_url ?? null,
        referencia_pago: nextEditData.referencia_pago ?? null,
      };

      await fetch(`${ENDPOINTS.FACTURA}/${nextEditData.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      setFacturas((prev) => prev.map((f) => (f.id === nextEditData.id ? nextEditData : f)));
      notificar(`Comprobante "${nextEditData.numero}" actualizado`);
      setShowEditModal(false);
      if (selectedFactura && selectedFactura.id === nextEditData.id) {
        setSelectedFactura(nextEditData);
      }
    } catch {
      setFacturas((prev) => prev.map((f) => (f.id === nextEditData.id ? nextEditData : f)));
      notificar(`Comprobante "${nextEditData.numero}" actualizado localmente`);
      setShowEditModal(false);
    } finally {
      setSavingEditFactura(false);
    }
  };

  // 3. ELIMINAR / ANULAR FACTURA (DELETE) y devolver operación a Por Facturar
  const handleDeleteFactura = async (id: number) => {
    const target = facturas.find((f) => f.id === id);
    try {
      await fetch(`${ENDPOINTS.FACTURA}/${id}`, {
        method: 'DELETE',
      });
    } catch {
      // Continuar limpieza local
    }

    if (target?.id_operacion) {
      await fetch(`${ENDPOINTS.OPERACION_PORTUARIA}/${target.id_operacion}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_estado: idEstadoCompletado }),
      }).catch(() => {});
    }

    setFacturas((prev) => prev.filter((f) => f.id !== id));
    notificar(
      target?.id_operacion
        ? 'Factura eliminada. La operación volvió a "Por Facturar".'
        : 'Comprobante eliminado del registro'
    );
    setShowDetailModal(false);
    await cargarFacturas();
  };

  // Trabajadores internos solo ven y facturan operaciones de sus sedes asignadas
  const visibleOpsPorFacturar = useMemo(() => {
    if (isClienteOFlota) return [];
    if (workerSedesConfig.acceso_sedes === 'TODAS_SEDES') return opsPorFacturar;
    return opsPorFacturar.filter((op) =>
      canWorkerAccessTerminal(op.id_terminal, op.terminal)
    );
  }, [opsPorFacturar, isClienteOFlota, workerSedesConfig]);

  // Trabajadores ven facturas de sus sedes asignadas; Empresa y Flota ven solo las propias
  const visibleFacturas = useMemo(() => {
    if (!isClienteOFlota) {
      if (workerSedesConfig.acceso_sedes === 'TODAS_SEDES') return facturas;
      return facturas.filter((f) => {
        const opMeta = f.id_operacion ? opTerminalsMap[Number(f.id_operacion)] : undefined;
        const termId = f.id_terminal || opMeta?.id_terminal;
        const termNom = f.terminal_nombre || opMeta?.terminal_nombre;
        return canWorkerAccessTerminal(termId, termNom);
      });
    }
    const candidates = [
      user?.empresa_nombre,
      user?.razon_social,
      user?.nombres_apellidos,
      user?.ruc,
      user?.dni,
      user?.numero_documento,
    ]
      .filter((v): v is string => Boolean(v && v.trim()))
      .map((v) => v.trim().toLowerCase());

    if (candidates.length === 0 && opIdsDeMiFlota.length === 0) return [];
    const fleetOpSet = new Set(opIdsDeMiFlota);
    return facturas.filter((f) => {
      if (f.id_operacion && fleetOpSet.has(Number(f.id_operacion))) return true;
      const cli = (f.cliente || '').toLowerCase();
      const raz = (f.razon || '').toLowerCase();
      return candidates.some((c) => cli.includes(c) || c.includes(cli) || raz.includes(c));
    });
  }, [facturas, isClienteOFlota, user, opIdsDeMiFlota, workerSedesConfig, opTerminalsMap]);

  const isFacturaEnValidacion = (f: Factura) => {
    const est = (f.estado || '').toLowerCase();
    const valEst = (f.validacion_pago_estado || '').toLowerCase();
    return (
      est === 'en validación' ||
      est === 'en validacion' ||
      est === 'por validar' ||
      valEst === 'en validación' ||
      valEst === 'en validacion'
    );
  };

  const isFacturaLiquidada = (f: Factura) => {
    if (isFacturaEnValidacion(f)) return false;
    const est = (f.estado || '').toLowerCase();
    return est === 'cobrada' || est === 'pagada' || est === 'pagado';
  };

  const countPorValidar = visibleFacturas.filter((f) => isFacturaEnValidacion(f)).length;
  const countCobradas = visibleFacturas.filter((f) => isFacturaLiquidada(f)).length;
  const countPendientes = visibleFacturas.filter(
    (f) => !isFacturaLiquidada(f) && !isFacturaEnValidacion(f)
  ).length;

  const filteredFacturas = visibleFacturas.filter((f) => {
    const matchesSearch =
      (f.cliente && f.cliente.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (f.razon && f.razon.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (f.estado && f.estado.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesEstado =
      (filterEstado === 'cobrada' && isFacturaLiquidada(f)) ||
      (filterEstado === 'por_validar' && isFacturaEnValidacion(f)) ||
      (filterEstado === 'pendiente' && !isFacturaLiquidada(f) && !isFacturaEnValidacion(f));

    return matchesSearch && matchesEstado;
  });

  const svgToDataUri = (svg: string) =>
    `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;

  const PAYMENT_METHOD_VISUALS: ReadonlyArray<{
    id: MetodoPagoFactura;
    label: string;
    badge: string;
    image: string;
  }> = [
    {
      id: 'Culqi',
      label: 'Culqi',
      badge: 'Online',
      image: svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 110">
          <rect width="240" height="110" fill="#f8fafc"/>
          <rect x="48" y="34" width="38" height="28" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
          <line x1="48" y1="43" x2="86" y2="43" stroke="#0c66e4" stroke-width="2.5"/>
          <circle cx="58" cy="54" r="2.5" fill="#94a3b8"/>
          <text x="98" y="54" fill="#0f172a" font-family="Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="-0.5">culqi</text>
          <text x="99" y="69" fill="#64748b" font-family="Arial, sans-serif" font-size="9" font-weight="700" letter-spacing="0.6">TARJETA Y YAPE</text>
        </svg>
      `),
    },
    {
      id: 'Yape',
      label: 'Yape',
      badge: 'Captura',
      image: svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 110">
          <rect width="240" height="110" fill="#f8fafc"/>
          <rect x="64" y="32" width="36" height="36" rx="10" fill="#0f172a"/>
          <path d="M74 42l6.5 9.5v6.5h3.8v-6.5l6.5-9.5h-4.3l-4.1 6.3L78.3 42H74z" fill="#ffffff"/>
          <text x="110" y="57" fill="#0f172a" font-family="Arial, sans-serif" font-size="22" font-weight="800" letter-spacing="-0.5">yape</text>
        </svg>
      `),
    },
    {
      id: 'Transferencia',
      label: 'Transferencia',
      badge: 'Captura',
      image: svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 110">
          <rect width="240" height="110" fill="#f8fafc"/>
          <g transform="translate(88, 22)" fill="none" stroke="#334155" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M32 4L6 16h52L32 4z" fill="#e2e8f0"/>
            <line x1="14" y1="22" x2="14" y2="38"/>
            <line x1="26" y1="22" x2="26" y2="38"/>
            <line x1="38" y1="22" x2="38" y2="38"/>
            <line x1="50" y1="22" x2="50" y2="38"/>
            <line x1="6" y1="42" x2="58" y2="42"/>
          </g>
          <text x="120" y="82" text-anchor="middle" fill="#475569" font-family="Arial, sans-serif" font-size="10.5" font-weight="700" letter-spacing="0.8">CUENTA BCP · CCI</text>
        </svg>
      `),
    },
  ];

  const copiarDatoPago = (valor: string, etiqueta: string) => {
    try {
      void navigator.clipboard?.writeText(valor);
      notificar(`${etiqueta} copiado`);
    } catch {}
  };

  const renderPaymentProofPanel = (opts: {
    metodo: string;
    onChangeMetodo: (val: MetodoPagoFactura) => void;
    referencia: string;
    onChangeReferencia: (val: string) => void;
    comprobanteUrl: string;
    onUploadFile: (file: File) => void;
    onClearProof: () => void;
    inputId: string;
    amountUsd?: number;
    moneda?: string;
    payCurrency?: 'PEN' | 'USD';
    onChangePayCurrency?: (c: 'PEN' | 'USD') => void;
  }) => {
    const metodoActual = parseMetodoPagoFactura(opts.metodo);
    const isCulqi = metodoActual === 'Culqi';
    const isTransfer = metodoActual === 'Transferencia';
    const payCurr: 'PEN' | 'USD' =
      opts.payCurrency || (String(opts.moneda || 'USD').toUpperCase() === 'PEN' ? 'PEN' : 'USD');
    const montoPagar =
      typeof opts.amountUsd === 'number' && opts.amountUsd > 0
        ? calcularMontoEnMoneda(opts.amountUsd, opts.moneda || 'USD', payCurr)
        : 0;
    const payPrefix = payCurr === 'PEN' ? 'S/' : 'USD';
    return (
      <div
        style={{
          padding: '14px 16px',
          background: '#ffffff',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        {opts.onChangePayCurrency && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '0.73rem', fontWeight: 700, color: '#475569' }}>
              {t('Moneda de pago', 'Payment currency')}
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {(['PEN', 'USD'] as const).map((curr) => {
                const activeCurr = payCurr === curr;
                return (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => opts.onChangePayCurrency?.(curr)}
                    style={{
                      padding: '7px 10px',
                      borderRadius: '8px',
                      border: activeCurr ? '1.5px solid #0c66e4' : '1px solid #cbd5e1',
                      background: activeCurr ? '#eff6ff' : '#f8fafc',
                      color: activeCurr ? '#0c66e4' : '#475569',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {curr === 'PEN' ? 'Soles (PEN · S/)' : t('Dólares (USD)', 'US Dollars (USD)')}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Selector minimalista por medio de pago */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: '8px',
          }}
        >
          {PAYMENT_METHOD_VISUALS.map((pm) => {
            const active = metodoActual === pm.id;
            return (
              <button
                key={pm.id}
                type="button"
                onClick={() => opts.onChangeMetodo(pm.id)}
                style={{
                  textAlign: 'left',
                  padding: 0,
                  borderRadius: '10px',
                  overflow: 'hidden',
                  border: active ? '1.5px solid #0c66e4' : '1px solid #e2e8f0',
                  background: active ? '#f8fafc' : '#ffffff',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div style={{ position: 'relative', width: '100%', height: '56px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                  <img
                    src={pm.image}
                    alt={pm.label}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      bottom: '5px',
                      left: '6px',
                      fontSize: '0.6rem',
                      fontWeight: 700,
                      color: active ? '#0c66e4' : '#475569',
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '5px',
                      padding: '1px 6px',
                    }}
                  >
                    {pm.badge}
                  </span>
                </div>
                <div style={{ padding: '7px 8px' }}>
                  <div
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: active ? '#0c66e4' : '#0f172a',
                      lineHeight: 1.2,
                    }}
                  >
                    {pm.label}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Datos según el medio elegido: Culqi online, Transferencia con captura o Yape con captura */}
        {isCulqi ? (
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '12px 13px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0f172a', textTransform: 'uppercase' }}>
                {tr("Pago Online Culqi")} </span>
              <span style={{ fontSize: '0.68rem', fontWeight: 600, color: '#475569', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '999px', padding: '2px 8px' }}>
                {isCulqiLiveMode() ? 'Producción' : 'Pruebas'}
              </span>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#475569', lineHeight: 1.45 }}>
              {tr("Se abrirá la pasarela oficial de Culqi para pagar con tarjeta Visa, Mastercard y Yape en línea sin subir captura.")} {montoPagar > 0 && (
                <>
                  {' '}
                  {tr("Monto:")} <strong style={{ color: '#0f172a' }}>{payPrefix} {montoPagar.toFixed(2)}</strong>.
                </>
              )}
            </div>
            {opts.referencia && (
              <div style={{ fontSize: '0.73rem', fontWeight: 700, color: '#0f172a' }}>
                {tr("Cargo registrado:")} {opts.referencia}
              </div>
            )}
          </div>
        ) : isTransfer ? (
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '12px 13px',
              display: 'flex',
              flexDirection: 'column',
              gap: '7px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0f172a', textTransform: 'uppercase' }}>
                {tr("Cuenta Corriente ENAPU S.A.")} </span>
              <span style={{ fontSize: '0.68rem', fontWeight: 600, color: '#475569', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '999px', padding: '2px 8px' }}>
                BCP
              </span>
            </div>

            <div style={{ fontSize: '0.76rem', color: '#475569' }}>
              {tr("Titular:")} <strong>Empresa Nacional de Puertos S.A.</strong> &bull; RUC <strong>20100003199</strong>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '7px 10px' }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.66rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>
                  {payCurr === 'USD' ? t('Cuenta Corriente USD', 'Checking Account USD') : tr("Cuenta Corriente")}
                </div>
                <strong style={{ fontSize: '0.84rem', color: '#0f172a', letterSpacing: '0.01em' }}>
                  {payCurr === 'USD' ? '191-00098765-1-12' : '191-00012345-6-78'}
                </strong>
                {montoPagar > 0 && (
                  <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, marginTop: '2px' }}>
                    {payPrefix} {montoPagar.toFixed(2)}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => copiarDatoPago(payCurr === 'USD' ? '191-00098765-1-12' : '191-00012345-6-78', 'N° de cuenta')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.71rem', fontWeight: 700, color: '#334155', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', flexShrink: 0 }}
              >
                <IonIcon icon={copyOutline} style={{ fontSize: '13px' }} />
                <span>{tr("Copiar")}</span>
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '7px 10px' }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.66rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{tr("CCI Interbancario")}</div>
                <strong style={{ fontSize: '0.82rem', color: '#0f172a', overflowWrap: 'anywhere' }}>002-191-000123456789-54</strong>
              </div>
              <button
                type="button"
                onClick={() => copiarDatoPago('002-191-000123456789-54', 'CCI')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.71rem', fontWeight: 700, color: '#334155', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', flexShrink: 0 }}
              >
                <IonIcon icon={copyOutline} style={{ fontSize: '13px' }} />
                <span>{tr("Copiar")}</span>
              </button>
            </div>
          </div>
        ) : (
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '10px',
              padding: '12px 13px',
              display: 'flex',
              flexDirection: 'column',
              gap: '7px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0f172a', textTransform: 'uppercase' }}>
                {tr("Yape Oficial ENAPU")} </span>
              <span style={{ fontSize: '0.68rem', fontWeight: 600, color: '#475569', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '999px', padding: '2px 8px' }}>
                {montoPagar > 0 ? `${payPrefix} ${montoPagar.toFixed(2)}` : 'Sin comisión'}
              </span>
            </div>

            <div style={{ fontSize: '0.76rem', color: '#475569' }}>
              {tr("Titular:")} <strong>{tr("ENAPU S.A. - Recaudación Portuaria")}</strong>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '7px 10px' }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.66rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{tr("Número Yape")}</div>
                <strong style={{ fontSize: '0.94rem', color: '#0f172a', letterSpacing: '0.03em' }}>987 654 321</strong>
              </div>
              <button
                type="button"
                onClick={() => copiarDatoPago('987654321', 'Número Yape')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.71rem', fontWeight: 700, color: '#334155', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '4px 8px', cursor: 'pointer', flexShrink: 0 }}
              >
                <IonIcon icon={copyOutline} style={{ fontSize: '13px' }} />
                <span>{tr("Copiar")}</span>
              </button>
            </div>
          </div>
        )}

        {!isCulqi && (
          <>
            <div
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '10px 12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              <label style={{ fontSize: '0.72rem', fontWeight: 600, color: '#475569' }}>
                {tr("N° de operación (opcional)")} </label>
              <input
                type="text"
                value={opts.referencia}
                onChange={(e) => opts.onChangeReferencia(e.target.value)}
                placeholder={
                  isTransfer
                    ? 'Ej. N° operación bancaria'
                    : 'Ej. N° operación Yape 491827'
                }
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  border: '1px solid #cbd5e1',
                  borderRadius: '8px',
                  padding: '8px 11px',
                  fontSize: '0.82rem',
                  background: '#ffffff',
                  color: '#0f172a',
                  outline: 'none',
                }}
              />
            </div>

            {opts.comprobanteUrl ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  background: '#ffffff',
                  border: '1px solid #bfdbfe',
                  borderRadius: '10px',
                  padding: '8px 10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  <img
                    src={opts.comprobanteUrl}
                    alt="Captura de pago"
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '8px',
                      objectFit: 'cover',
                      border: '1px solid #e2e8f0',
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a' }}>
                      {tr("Captura adjunta (")}{opts.metodo})
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#16a34a', fontWeight: 600 }}>
                      {tr("Lista para guardar en comprobante")} </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                  <label
                    htmlFor={opts.inputId}
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: '#0c66e4',
                      background: '#eff6ff',
                      border: '1px solid #bfdbfe',
                      borderRadius: '7px',
                      padding: '5px 9px',
                      cursor: 'pointer',
                    }}
                  >
                    {tr("Cambiar")} </label>
                  <button
                    type="button"
                    onClick={opts.onClearProof}
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: '#dc2626',
                      background: '#fef2f2',
                      border: '1px solid #fecaca',
                      borderRadius: '7px',
                      padding: '5px 9px',
                      cursor: 'pointer',
                    }}
                  >
                    {tr("Quitar")} </button>
                </div>
              </div>
            ) : (
              <div>
                <label
                  htmlFor={opts.inputId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    border: '1.5px dashed #cbd5e1',
                    background: '#f8fafc',
                    color: '#334155',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <IonIcon icon={cloudUploadOutline} style={{ fontSize: '18px' }} />
                  <span>
                    {uploadingProof
                      ? 'Subiendo captura...'
                      : `Subir captura de ${opts.metodo} (obligatorio)`}
                  </span>
                </label>
                <div style={{ fontSize: '0.71rem', color: '#64748b', fontWeight: 500, marginTop: '5px' }}>
                  {tr("Obligatorio adjuntar la captura para continuar; también puedes elegir Pago Online Culqi.")} </div>
              </div>
            )}
            <input
              id={opts.inputId}
              type="file"
              accept="image/*,.pdf"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) opts.onUploadFile(f);
                e.target.value = '';
              }}
            />
          </>
        )}
      </div>
    );
  };

  // Agrupamiento cronológico por fecha estilo WhatsApp
  const facturasAgrupadasPorFecha = useMemo(() => {
    const sorted = [...filteredFacturas].sort((a, b) => {
      const timeA = new Date(a.fecha_emision).getTime() || 0;
      const timeB = new Date(b.fecha_emision).getTime() || 0;
      return timeB - timeA;
    });

    const groups: { fechaKey: string; fechaLabel: string; items: Factura[] }[] = [];
    const map = new Map<string, Factura[]>();

    for (const f of sorted) {
      const key = f.fecha_emision ? f.fecha_emision.split('T')[0] : 'sin_fecha';
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key)!.push(f);
    }

    for (const [key, items] of map.entries()) {
      groups.push({
        fechaKey: key,
        fechaLabel: formatFechaWhatsApp(key),
        items,
      });
    }

    return groups;
  }, [filteredFacturas]);

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{t('Facturación Portuaria', 'Port Billing')}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div className="fact-page-container">
          {/* Segment de Estado: Por Facturar, Facturado (emitida) y Liquidado (pagada) */}
          <div style={{ marginBottom: '18px' }}>
            <IonSegment
              value={filterEstado}
              onIonChange={(e) => setFilterEstado((e.detail.value as string) || (isClienteOFlota ? 'pendiente' : 'por_facturar'))}
              style={{
                '--background': '#e2e8f0',
                borderRadius: '10px',
              } as React.CSSProperties}
            >
              {!isClienteOFlota && (
                <IonSegmentButton value="por_facturar">
                  <IonLabel>{t('Por Facturar', 'To Bill')} ({visibleOpsPorFacturar.length})</IonLabel>
                </IonSegmentButton>
              )}
              <IonSegmentButton value="pendiente">
                <IonLabel>{t('Facturado', 'Billed')} ({countPendientes})</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="por_validar">
                <IonLabel>{t('Por Validar', 'Review')} ({countPorValidar})</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="cobrada">
                <IonLabel>{t('Liquidado', 'Settled')} ({countCobradas})</IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </div>

          {!isClienteOFlota && countPorValidar > 0 && filterEstado !== 'por_validar' && (
            <button
              type="button"
              onClick={() => setFilterEstado('por_validar')}
              style={{
                width: '100%',
                marginBottom: '14px',
                padding: '10px 14px',
                borderRadius: '12px',
                background: '#fffbeb',
                border: '1px solid #fcd34d',
                color: '#92400e',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', fontWeight: 700 }}>
                <IonIcon icon={alertCircleOutline} style={{ fontSize: '18px', color: '#d97706', flexShrink: 0 }} />
                <span>
                  {t(
                    `Tienes ${countPorValidar} captura(s) de pago esperando validación.`,
                    `You have ${countPorValidar} payment screenshot(s) awaiting review.`
                  )}
                </span>
              </div>
              <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#b45309', flexShrink: 0 }}>
                {t('Revisar', 'Review')}
              </span>
            </button>
          )}

          {!isClienteOFlota && workerSedesConfig.acceso_sedes !== 'TODAS_SEDES' && (
            <div
              style={{
                marginBottom: '14px',
                padding: '9px 13px',
                borderRadius: '10px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                fontSize: '0.77rem',
                color: '#475569',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
                flexWrap: 'wrap',
              }}
            >
              <span>
                {t(
                  'Acceso limitado a tus sedes asignadas de ENAPU para consultar y emitir facturas.',
                  'Access limited to your assigned ENAPU branches to view and issue invoices.'
                )}
              </span>
              {workerSedesConfig.sedesAsignadas.length > 0 && (
                <strong style={{ color: '#0f172a' }}>
                  {workerSedesConfig.sedesAsignadas.length === 1 && workerSedesConfig.terminal_nombre
                    ? workerSedesConfig.terminal_nombre
                    : t(`${workerSedesConfig.sedesAsignadas.length} sedes autorizadas`, `${workerSedesConfig.sedesAsignadas.length} authorized branches`)}
                </strong>
              )}
            </div>
          )}

          {/* 3. Listado de Completados por Facturar y Comprobantes Emitidos */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
              <IonSpinner name="crescent" color="primary" />
              <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>{t('Cargando comprobantes...', 'Loading receipts...')}</p>
            </div>
          ) : filterEstado === 'por_facturar' && !isClienteOFlota ? (
            visibleOpsPorFacturar.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
                {workerSedesConfig.acceso_sedes !== 'TODAS_SEDES'
                  ? t(
                      'No hay operaciones completadas pendientes de facturar en tus sedes asignadas.',
                      'No completed operations pending billing in your assigned branches.'
                    )
                  : t('No hay operaciones completadas pendientes de facturar.', 'No completed operations pending billing.')}
              </div>
            ) : (
              <div className="fact-cards-stack">
                {visibleOpsPorFacturar.map((op) => {
                  const logo = getClientLogo(op.cliente);
                  const totalStr = op.total.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  });
                  return (
                    <div
                      className="fact-card-bonito is-por-facturar"
                      key={`op-fac-${op.id_operacion}`}
                      onClick={() => abrirLiquidarOperacion(op)}
                      title={tr("Toca para emitir factura de esta operación")}
                    >
                      <div className="fact-cb-left">
                        <div className="fact-cb-avatar-wrap">
                          <img
                            src={logo}
                            alt={op.cliente}
                            className="fact-cb-avatar"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=140&q=80';
                            }}
                          />
                        </div>
                        <div className="fact-cb-info">
                          <h3 className="fact-cb-client">{op.cliente}</h3>
                          <p className="fact-cb-reason">
                            {op.nave}
                            {op.terminal ? ` · ${op.terminal}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="fact-cb-right">
                        <div className="fact-cb-total-wrap">
                          <span className="fact-cb-currency">USD</span>
                          <span className="fact-cb-amount">{totalStr}</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            abrirLiquidarOperacion(op);
                          }}
                          style={{
                            marginTop: '6px',
                            background: '#0c66e4',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '6px',
                            padding: '6px 13px',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                          }}
                        >
                          <IonIcon icon={receiptOutline} style={{ fontSize: '14px' }} />
                          <span>{t('Facturar', 'Bill')}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : facturasAgrupadasPorFecha.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
              {t('No se encontraron comprobantes en esta vista.', 'No receipts found in this view.')}
            </div>
          ) : (
            <div className="fact-timeline">
              {facturasAgrupadasPorFecha.map((grupo) => (
                <div className="fact-date-group" key={grupo.fechaKey}>
                  {/* Línea divisoria estilo WhatsApp */}
                  <div className="wa-date-divider">
                    <span className="wa-date-badge">{grupo.fechaLabel}</span>
                  </div>

                  {/* Cards Bonitas debajo de la fecha según la base de datos */}
                  <div className="fact-cards-stack">
                    {grupo.items.map((f) => {
                      const logo = getClientLogo(f.cliente);
                      const isEnValidacion = isFacturaEnValidacion(f);
                      const isCobrada = isFacturaLiquidada(f);
                      const isRechazada =
                        !isCobrada &&
                        !isEnValidacion &&
                        (f.validacion_pago_estado || '').toLowerCase() === 'rechazado';
                      const cleanAmount = f.total.replace(/^(USD|PEN)\s*/i, '').trim();

                      return (
                        <div
                          className={`fact-card-bonito ${
                            isCobrada ? 'is-liquidado' : isEnValidacion ? 'is-por-validar' : 'is-facturado'
                          }`}
                          key={f.id}
                          onClick={() => abrirDetalle(f)}
                          title={tr("Toca para ver detalles, PDF y edición")}
                        >
                          {/* Lado izquierdo: Foto de perfil de la empresa + Cliente y Razón */}
                          <div className="fact-cb-left">
                            <div className="fact-cb-avatar-wrap">
                              <img
                                src={logo}
                                alt={f.cliente}
                                className="fact-cb-avatar"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=140&q=80';
                                }}
                              />
                            </div>
                            <div className="fact-cb-info">
                              <h3 className="fact-cb-client">{f.cliente}</h3>
                              <p className="fact-cb-reason">
                                {f.razon || 'Servicios Portuarios Integrales ENAPU'}
                                {f.metodo_pago ? ` · ${f.metodo_pago}` : ''}
                                {f.comprobante_pago_url ? ' · Con captura' : ''}
                              </p>
                            </div>
                          </div>

                          {/* Lado derecho: Total, Estado y botón único de Detalles */}
                          <div className="fact-cb-right">
                            <div className="fact-cb-total-wrap">
                              <span className="fact-cb-currency">{f.moneda}</span>
                              <span className="fact-cb-amount">{cleanAmount}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                              <div
                                className={`fact-cb-status ${
                                  isCobrada
                                    ? 'status-cobrada'
                                    : isEnValidacion
                                      ? 'status-validacion'
                                      : 'status-pendiente'
                                }`}
                              >
                                <IonIcon
                                  icon={
                                    isCobrada
                                      ? checkmarkCircleOutline
                                      : isEnValidacion
                                        ? alertCircleOutline
                                        : timeOutline
                                  }
                                  className="fact-cb-status-icon"
                                />
                                <span>
                                  {isCobrada
                                    ? t('Liquidado', 'Settled')
                                    : isEnValidacion
                                      ? t('Por Validar', 'Pending Review')
                                      : isRechazada
                                        ? t('Captura rechazada', 'Rejected')
                                        : t('Facturado', 'Billed')}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  abrirDetalle(f);
                                }}
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  background: '#eff6ff',
                                  color: '#0c66e4',
                                  border: '1px solid #bfdbfe',
                                  borderRadius: '8px',
                                  padding: '5px 10px',
                                  fontSize: '0.75rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                }}
                              >
                                <span>{tr("Detalles")}</span>
                                <IonIcon icon={chevronForwardOutline} style={{ fontSize: '14px' }} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 7. MODAL DETALLE DE FACTURA POR SECCIONES + PDF PREVIEW + LIQUIDAR */}
        <IonModal
          isOpen={showDetailModal}
          onDidDismiss={() => setShowDetailModal(false)}
          style={
            {
              '--width': '100%',
              '--height': '100%',
              '--max-width': '100%',
              '--max-height': '100%',
              '--border-radius': '0px',
            } as React.CSSProperties
          }
        >
          {selectedFactura && (() => {
            const isEnValidacion = isFacturaEnValidacion(selectedFactura);
            const isLiquidado = isFacturaLiquidada(selectedFactura);
            const isRechazada =
              !isLiquidado &&
              !isEnValidacion &&
              (selectedFactura.validacion_pago_estado || '').toLowerCase() === 'rechazado';
            return (
              <>
                <IonHeader className="ion-no-border">
                  <div className="fact-detail-header">
                    <div className="fact-detail-brand">
                      <img
                        src={getClientLogo(selectedFactura.cliente)}
                        alt={selectedFactura.cliente}
                        className="fact-detail-avatar"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=140&q=80';
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div className="fact-detail-sub">
                          Comprobante SUNAT &bull; SIA #{selectedFactura.id}
                        </div>
                        <h2 className="fact-detail-num">{selectedFactura.numero}</h2>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="fact-detail-close"
                      onClick={() => setShowDetailModal(false)}
                      aria-label={tr("Cerrar detalle")}
                    >
                      <IonIcon icon={closeOutline} />
                    </button>
                  </div>
                </IonHeader>

                <IonContent fullscreen style={{ '--background': '#f1f5f9' } as React.CSSProperties}>
                  <div className="fact-detail-sections">
                  {/* SECCIÓN 1: RESUMEN Y DATOS */}
                  <div className="fact-detail-section">
                    <div className="fact-detail-section-head">
                      <span className="fact-detail-section-title">{tr("1. Resumen de la Factura")}</span>
                      <span
                        className={`fact-cb-status ${
                          isLiquidado
                            ? 'status-cobrada'
                            : isEnValidacion
                              ? 'status-validacion'
                              : 'status-pendiente'
                        }`}
                      >
                        <IonIcon
                          icon={
                            isLiquidado
                              ? checkmarkCircleOutline
                              : isEnValidacion
                                ? alertCircleOutline
                                : timeOutline
                          }
                          className="fact-cb-status-icon"
                        />
                        <span>
                          {isLiquidado
                            ? t('Liquidado', 'Settled')
                            : isEnValidacion
                              ? t('Por Validar', 'Pending Review')
                              : t('Facturado', 'Billed')}
                        </span>
                      </span>
                    </div>

                    <div className={`fact-detail-hero ${isLiquidado ? 'is-liquidado' : 'is-facturado'}`}>
                      <div className="fact-detail-hero-top">
                        <span className="fact-detail-amount-label">
                          {isLiquidado
                            ? t('Total liquidado', 'Total settled')
                            : isEnValidacion
                              ? t('Pago enviado para validación', 'Payment pending review')
                              : t('Total facturado', 'Total billed')}
                        </span>
                        <span className="fact-detail-date">
                          <IonIcon icon={calendarOutline} style={{ fontSize: '14px' }} />
                          {selectedFactura.fecha_emision}
                        </span>
                      </div>
                      <div className="fact-detail-amount">{selectedFactura.total}</div>
                    </div>

                    <div className="fact-detail-grid">
                      <div className="fact-detail-cell">
                        <div className="fact-detail-cell-label">{tr("Cliente Naviero")}</div>
                        <div className="fact-detail-cell-val">{selectedFactura.cliente}</div>
                      </div>
                      <div className="fact-detail-cell">
                        <div className="fact-detail-cell-label">{tr("Concepto")}</div>
                        <div className="fact-detail-cell-val">
                          {selectedFactura.razon || 'Servicios Portuarios ENAPU'}
                        </div>
                      </div>
                      <div className="fact-detail-cell">
                        <div className="fact-detail-cell-label">{tr("Método de Pago")}</div>
                        <div className="fact-detail-cell-val">
                          {selectedFactura.metodo_pago || (isLiquidado ? 'Pagado' : 'Pendiente de pago')}
                        </div>
                      </div>
                      <div className="fact-detail-cell">
                        <div className="fact-detail-cell-label">{tr("Referencia")}</div>
                        <div className="fact-detail-cell-val">
                          {selectedFactura.referencia_pago
                            ? selectedFactura.referencia_pago
                            : selectedFactura.id_operacion
                              ? `Operación #${selectedFactura.id_operacion}`
                              : `Liquidación #${selectedFactura.id}`}
                        </div>
                      </div>
                    </div>

                    {selectedFactura.comprobante_pago_url && (
                      <div
                        style={{
                          background: isEnValidacion ? '#fffbeb' : isRechazada ? '#fef2f2' : '#f0fdf4',
                          border: `1px solid ${isEnValidacion ? '#fcd34d' : isRechazada ? '#fecaca' : '#bbf7d0'}`,
                          borderRadius: '12px',
                          padding: '12px 14px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                          <img
                            src={selectedFactura.comprobante_pago_url}
                            alt="Constancia de pago"
                            onClick={() => setProofLightboxSrc(selectedFactura.comprobante_pago_url || '')}
                            style={{
                              width: '48px',
                              height: '48px',
                              borderRadius: '8px',
                              objectFit: 'cover',
                              border: `1px solid ${isEnValidacion ? '#f59e0b' : '#86efac'}`,
                              flexShrink: 0,
                              cursor: 'pointer',
                            }}
                          />
                          <div style={{ minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                color: isEnValidacion ? '#92400e' : isRechazada ? '#b91c1c' : '#15803d',
                              }}
                            >
                              {tr("Captura de pago (")}{selectedFactura.metodo_pago || 'Comprobante'})
                            </div>
                            {selectedFactura.referencia_pago && (
                              <div style={{ fontSize: '0.73rem', color: '#475569' }}>
                                {tr("Ref:")} {selectedFactura.referencia_pago}
                              </div>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setProofLightboxSrc(selectedFactura.comprobante_pago_url || '')}
                          style={{
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            color: '#0c66e4',
                            background: '#ffffff',
                            border: '1px solid #bfdbfe',
                            borderRadius: '8px',
                            padding: '6px 10px',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            flexShrink: 0,
                          }}
                        >
                          <IonIcon icon={eyeOutline} style={{ fontSize: '14px' }} />
                          <span>{t('Ampliar captura', 'View proof')}</span>
                        </button>
                      </div>
                    )}

                    {!isClienteOFlota && isEnValidacion && (
                      <div
                        style={{
                          background: '#fffbeb',
                          border: '1px solid #fcd34d',
                          borderRadius: '12px',
                          padding: '14px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '18px', color: '#b45309' }} />
                          <strong style={{ fontSize: '0.86rem', color: '#78350f' }}>
                            {t('Validación de Captura de Pago', 'Payment Screenshot Review')}
                          </strong>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.78rem', color: '#92400e', lineHeight: 1.4 }}>
                          {t(
                            'Revisa la constancia subida por la empresa antes de aprobar la liquidación. Si la imagen es falsa o ilegible, recházala para que vuelva a Facturado.',
                            'Inspect the receipt uploaded by the company before approving settlement. Reject fake or unreadable proofs.'
                          )}
                        </p>
                        <IonInput
                          value={validacionMotivo}
                          onIonInput={(e) => setValidacionMotivo(e.detail.value ?? '')}
                          placeholder={t('Observación para aprobación o motivo de rechazo', 'Approval note or rejection reason')}
                          style={{
                            '--background': '#ffffff',
                            '--padding-start': '12px',
                            '--padding-end': '12px',
                            border: '1px solid #fde68a',
                            borderRadius: '8px',
                            fontSize: '0.82rem',
                          } as React.CSSProperties}
                        />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          <button
                            type="button"
                            disabled={validandoPago}
                            onClick={() => void handleValidarPagoFactura('aprobar')}
                            style={{
                              height: '40px',
                              borderRadius: '10px',
                              border: 'none',
                              background: '#16a34a',
                              color: '#ffffff',
                              fontWeight: 700,
                              fontSize: '0.82rem',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              cursor: 'pointer',
                            }}
                          >
                            <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '17px' }} />
                            <span>{validandoPago ? '...' : t('Aprobar Pago', 'Approve')}</span>
                          </button>
                          <button
                            type="button"
                            disabled={validandoPago}
                            onClick={() => void handleValidarPagoFactura('rechazar')}
                            style={{
                              height: '40px',
                              borderRadius: '10px',
                              border: '1px solid #fca5a5',
                              background: '#fef2f2',
                              color: '#b91c1c',
                              fontWeight: 700,
                              fontSize: '0.82rem',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              cursor: 'pointer',
                            }}
                          >
                            <IonIcon icon={closeCircleOutline} style={{ fontSize: '17px' }} />
                            <span>{t('Rechazar Captura', 'Reject')}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    {isClienteOFlota && isEnValidacion && (
                      <div
                        style={{
                          background: '#fffbeb',
                          border: '1px solid #fde68a',
                          borderRadius: '12px',
                          padding: '12px 14px',
                          fontSize: '0.8rem',
                          color: '#92400e',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                        }}
                      >
                        <IonIcon icon={alertCircleOutline} style={{ fontSize: '20px', color: '#d97706', flexShrink: 0 }} />
                        <span>
                          {t(
                            'Tu captura fue enviada correctamente y está siendo verificada por el personal autorizado de ENAPU antes de pasar a Liquidado.',
                            'Your screenshot was submitted and is being verified by authorized ENAPU staff before settling.'
                          )}
                        </span>
                      </div>
                    )}

                    {isRechazada && (
                      <div
                        style={{
                          background: '#fef2f2',
                          border: '1px solid #fecaca',
                          borderRadius: '12px',
                          padding: '12px 14px',
                          fontSize: '0.8rem',
                          color: '#991b1b',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '4px',
                        }}
                      >
                        <strong style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <IonIcon icon={closeCircleOutline} style={{ fontSize: '17px', color: '#dc2626' }} />
                          <span>{t('Captura anterior rechazada por ENAPU', 'Previous screenshot rejected by ENAPU')}</span>
                        </strong>
                        <span>
                          {selectedFactura.validacion_pago_motivo ||
                            t('Sube una captura válida y legible del pago realizado para volver a enviarla.', 'Upload a valid and clear receipt screenshot to submit again.')}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* SECCIÓN 2: COMPROBANTE PDF SUNAT CON ACORDEÓN (2DO LUGAR, SIEMPRE CERRADO AL INICIO) */}
                  <div
                    className="fact-detail-section"
                    style={{ gap: detailPdfExpanded ? '12px' : '0px' }}
                  >
                    <button
                      type="button"
                      onClick={() => setDetailPdfExpanded((prev) => !prev)}
                      aria-expanded={detailPdfExpanded}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        width: '100%',
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <span className="fact-detail-section-title">
                        {tr("2. Comprobante Electrónico (PDF)")} </span>
                      <span
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '8px',
                          background: '#eff6ff',
                          color: '#0c66e4',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '16px',
                          flexShrink: 0,
                        }}
                      >
                        <IonIcon icon={detailPdfExpanded ? chevronDownOutline : chevronForwardOutline} />
                      </span>
                    </button>

                    {detailPdfExpanded && (
                      <>
                        {detailPdfSrc && (
                          <div className="fact-pdf-mini-actions" style={{ justifyContent: 'flex-end' }}>
                            <button
                              type="button"
                              className="fact-pdf-mini-btn"
                              onClick={() => handleDownloadPdf(detailPdfSrc, detailPdfFilename)}
                            >
                              <IonIcon icon={downloadOutline} style={{ fontSize: '15px' }} />
                              <span>{tr("Descargar")}</span>
                            </button>
                            <button
                              type="button"
                              className="fact-pdf-mini-btn"
                              onClick={() => void handlePrintPdf(detailPdfSrc)}
                            >
                              <IonIcon icon={printOutline} style={{ fontSize: '15px' }} />
                              <span>{tr("Imprimir")}</span>
                            </button>
                            <button
                              type="button"
                              className="fact-pdf-mini-btn primary"
                              disabled={generatingPdf}
                              onClick={() => void abrirVerPdfFactura(selectedFactura)}
                            >
                              <IonIcon icon={eyeOutline} style={{ fontSize: '15px' }} />
                              <span>{tr("Ampliar")}</span>
                            </button>
                          </div>
                        )}

                        {loadingDetailPdf && !detailPdfSrc ? (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '28px 16px', background: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', color: '#64748b', fontSize: '0.84rem' }}>
                            <IonSpinner name="crescent" color="primary" />
                            <span>{tr("Generando vista previa del PDF...")}</span>
                          </div>
                        ) : detailPdfSrc ? (
                          <PdfViewer src={detailPdfSrc} maxHeight="420px" />
                        ) : (
                          <div style={{ padding: '18px', textAlign: 'center', background: '#f8fafc', borderRadius: '12px', color: '#64748b', fontSize: '0.82rem' }}>
                            {tr("No se pudo previsualizar el comprobante.")} </div>
                        )}

                        {!isClienteOFlota && (
                          <div
                            style={{
                              background: '#f8fafc',
                              border: '1px solid #e2e8f0',
                              borderRadius: '12px',
                              padding: '12px 14px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '8px',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a' }}>
                                {tr("Emisión Electrónica APISUNAT")} </span>
                              <span
                                style={{
                                  fontSize: '0.7rem',
                                  fontWeight: 700,
                                  color: '#475569',
                                  background: '#ffffff',
                                  border: '1px solid #e2e8f0',
                                  borderRadius: '999px',
                                  padding: '2px 8px',
                                }}
                              >
                                {selectedFactura.sunat_estado || 'Sin enviar'}
                              </span>
                            </div>

                            {selectedFactura.sunat_mensaje && (
                              <div style={{ fontSize: '0.75rem', color: '#475569' }}>
                                {selectedFactura.sunat_mensaje}
                              </div>
                            )}

                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className="fact-pdf-mini-btn primary"
                                disabled={enviandoSunatId === selectedFactura.id}
                                onClick={() => void handleEmitirSunatApi(selectedFactura)}
                              >
                                <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '15px' }} />
                                <span>
                                  {enviandoSunatId === selectedFactura.id ? 'Enviando...' : 'Enviar a SUNAT'}
                                </span>
                              </button>

                              {selectedFactura.sunat_doc_id && (
                                <button
                                  type="button"
                                  className="fact-pdf-mini-btn"
                                  disabled={enviandoSunatId === selectedFactura.id}
                                  onClick={() => void handleConsultarSunatApi(selectedFactura)}
                                >
                                  <IonIcon icon={refreshOutline} style={{ fontSize: '15px' }} />
                                  <span>{tr("Consultar CDR")}</span>
                                </button>
                              )}

                              {selectedFactura.sunat_xml_url && (
                                <a
                                  href={selectedFactura.sunat_xml_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="fact-pdf-mini-btn"
                                  style={{ textDecoration: 'none' }}
                                >
                                  XML
                                </a>
                              )}

                              {selectedFactura.sunat_cdr_url && (
                                <a
                                  href={selectedFactura.sunat_cdr_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="fact-pdf-mini-btn"
                                  style={{ textDecoration: 'none' }}
                                >
                                  CDR
                                </a>
                              )}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* SECCIÓN 3: LIQUIDAR COMPROBANTE CON CONSTANCIA DE PAGO (ESTILO OPERACIONES PORTUARIAS) */}
                  {!isLiquidado && !isEnValidacion && (
                    <div className="fact-detail-section" style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
                      <div
                        style={{
                          padding: '14px 16px 10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                        }}
                      >
                        <strong style={{ fontSize: '0.94rem', color: '#0f172a' }}>
                          {tr("3. Constancia de pago y liquidación")} </strong>
                        <span
                          style={{
                            fontSize: '0.73rem',
                            fontWeight: 700,
                            color: '#15803d',
                            background: '#dcfce7',
                            borderRadius: '999px',
                            padding: '3px 10px',
                          }}
                        >
                          {tr("Liquidar ahora")} </span>
                      </div>

                      {renderPaymentProofPanel({
                        metodo: liqMetodoPago,
                        onChangeMetodo: (val) => setLiqMetodoPago(val),
                        referencia: liqReferenciaPago,
                        onChangeReferencia: (val) => setLiqReferenciaPago(val),
                        comprobanteUrl: liqComprobanteUrl,
                        inputId: `detail-proof-upload-${selectedFactura.id}`,
                        amountUsd: getFacturaTotalNumero(selectedFactura),
                        moneda: selectedFactura.moneda,
                        payCurrency: liqPayCurrency,
                        onChangePayCurrency: (c) => setLiqPayCurrency(c),
                        onUploadFile: async (file) => {
                          const url = await uploadPaymentProof(file, selectedFactura.id || Date.now());
                          setLiqComprobanteUrl(url);
                        },
                        onClearProof: () => setLiqComprobanteUrl(''),
                      })}

                      <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: '8px', background: '#ffffff' }}>
                        <button
                          type="button"
                          className="fact-detail-btn fact-detail-btn-liquidar"
                          disabled={
                            liquidandoFactura ||
                            uploadingProof ||
                            (liqMetodoPago !== 'Culqi' && !liqComprobanteUrl)
                          }
                          onClick={() => void handleLiquidarDesdeDetalle()}
                        >
                          <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '18px' }} />
                          <span>
                            {liquidandoFactura
                              ? t('Procesando...', 'Processing...')
                              : liqMetodoPago === 'Culqi'
                                ? t('Pagar Online con Culqi y Liquidar', 'Pay Online with Culqi')
                                : isClienteOFlota
                                  ? t('Enviar Captura para Validación', 'Submit Receipt for Validation')
                                  : t('Confirmar Pago y Liquidar', 'Confirm Payment & Settle')}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ACCIONES DE EDICIÓN / ELIMINACIÓN BIEN ABAJO (solo personal ENAPU) */}
                  {!isClienteOFlota && (
                    <div className="fact-detail-secondary-actions" style={{ marginTop: '4px' }}>
                      <button
                        type="button"
                        className="fact-detail-btn fact-detail-btn-edit"
                        onClick={() => abrirEditar(selectedFactura)}
                      >
                        <IonIcon icon={createOutline} style={{ fontSize: '17px' }} />
                        <span>{tr("Editar")}</span>
                      </button>
                      <button
                        type="button"
                        className="fact-detail-btn fact-detail-btn-delete"
                        onClick={() => handleDeleteFactura(selectedFactura.id)}
                      >
                        <IonIcon icon={trashOutline} style={{ fontSize: '17px' }} />
                        <span>{tr("Eliminar")}</span>
                      </button>
                    </div>
                  )}
                  </div>
                </IonContent>
              </>
            );
          })()}
        </IonModal>

        {/* 8. MODAL EMITIR NUEVA FACTURA (+ Emitir Factura) */}
        <IonModal
          isOpen={showCreateModal}
          onDidDismiss={() => setShowCreateModal(false)}
          initialBreakpoint={0.85}
          breakpoints={[0, 0.6, 0.85, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid #e2e8f0', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#eff6ff', color: '#0c66e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                  <IonIcon icon={addOutline} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>{tr("Emitir Nueva Factura")}</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{tr("Generar comprobante tributario por servicios portuarios")}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowCreateModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleCreateFactura}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Número de Factura")}</label>
                    <IonInput
                      value={formData.numero}
                      placeholder="Ej. F001-0004924"
                      onIonInput={(e) => setFormData({ ...formData, numero: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Moneda")}</label>
                    <IonSelect
                      value={formData.moneda}
                      onIonChange={(e) => setFormData({ ...formData, moneda: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="USD">USD - Dólares Americanos</IonSelectOption>
                      <IonSelectOption value="PEN">PEN - Soles Peruanos</IonSelectOption>
                    </IonSelect>
                    {formData.moneda === 'USD' && (
                      <div style={{ fontSize: '0.71rem', color: '#475569', marginTop: '4px' }}>
                        {t(
                          `SUNAT emitirá en Soles (PEN · TC ${CULQI_CONFIG.usdToPenRate}).`,
                          `SUNAT will issue in Soles (PEN · Rate ${CULQI_CONFIG.usdToPenRate}).`
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Cliente Naviero / Empresa")}</label>
                  <IonInput
                    value={formData.cliente}
                    placeholder="Ej. MAERSK PERU S.A."
                    onIonInput={(e) => setFormData({ ...formData, cliente: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Monto Total")}</label>
                    <IonInput
                      type="number"
                      step="0.01"
                      value={formData.monto_total}
                      placeholder="Ej. 25400.00"
                      onIonInput={(e) => setFormData({ ...formData, monto_total: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Estado Cobranza")}</label>
                    <IonSelect
                      value={formData.estado}
                      onIonChange={(e) => setFormData({ ...formData, estado: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Pendiente">{tr("Facturado (Pendiente de Pago)")}</IonSelectOption>
                      <IonSelectOption value="Cobrada">{tr("Liquidado (Pagado)")}</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Fecha de Emisión")}</label>
                  <IonInput
                    type="date"
                    value={formData.fecha_emision}
                    onIonInput={(e) => setFormData({ ...formData, fecha_emision: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowCreateModal(false)} style={{ '--border-radius': '8px' }}>
                    {tr("Cancelar")} </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> {tr("Emitir Factura")} </IonButton>
                </div>
              </div>
            </form>
          </div>
        </IonModal>

        {/* 9. MODAL EDITAR FACTURA (DISEÑO MINIMALISTA + SWITCH + CAPTURA DE PAGO) */}
        <IonModal
          isOpen={showEditModal}
          onDidDismiss={() => setShowEditModal(false)}
          style={
            {
              '--width': '100%',
              '--height': '100%',
              '--max-width': '100%',
              '--max-height': '100%',
              '--border-radius': '0px',
            } as React.CSSProperties
          }
        >
          <IonHeader className="ion-no-border">
            <IonToolbar>
              <IonButtons slot="start">
                <IonButton color="medium" onClick={() => setShowEditModal(false)}>
                  {t('Cerrar', 'Close')}
                </IonButton>
              </IonButtons>
              <IonTitle>{t('Editar Factura', 'Edit Invoice')}</IonTitle>
              <IonButtons slot="end">
                <IonButton
                  color="primary"
                  disabled={
                    savingEditFactura ||
                    uploadingProof ||
                    (editFormData.estado.toLowerCase() === 'cobrada' &&
                      parseMetodoPagoFactura(editFormData.metodo_pago) !== 'Culqi' &&
                      !editFormData.comprobante_pago_url)
                  }
                  onClick={() => void handleUpdateFactura()}
                  style={{ fontWeight: 700 }}
                >
                  {savingEditFactura ? t('Guardando...', 'Saving...') : t('Guardar', 'Save')}
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>

          <IonContent fullscreen className="ion-padding" style={{ '--background': '#f1f5f9' } as React.CSSProperties}>
            <div style={{ maxWidth: '560px', margin: '8px auto', paddingBottom: '40px' }}>
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #cbd5e1',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  boxShadow: '0 6px 20px rgba(15, 23, 42, 0.05)',
                }}
              >
                {/* Cabecera empresa + N° factura */}
                <div
                  style={{
                    padding: '18px 20px',
                    borderBottom: '1px solid #f1f5f9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
                    <img
                      src={getClientLogo(editFormData.cliente)}
                      alt={editFormData.cliente}
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '11px',
                        objectFit: 'cover',
                        border: '1px solid #e2e8f0',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <input
                        type="text"
                        value={editFormData.cliente}
                        onChange={(e) => setEditFormData({ ...editFormData, cliente: e.target.value })}
                        aria-label={tr("Cliente Naviero")}
                        style={{
                          width: '100%',
                          border: 'none',
                          background: 'transparent',
                          fontSize: '1rem',
                          fontWeight: 700,
                          color: '#0f172a',
                          outline: 'none',
                          padding: 0,
                        }}
                      />
                      <div style={{ fontSize: '0.78rem', color: '#0c66e4', fontWeight: 700, marginTop: '2px' }}>
                        {editFormData.total}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      background: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderRadius: '9px',
                      padding: '5px 10px',
                    }}
                  >
                    <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b' }}>N°</span>
                    <input
                      type="text"
                      value={editFormData.numero}
                      onChange={(e) => setEditFormData({ ...editFormData, numero: e.target.value })}
                      aria-label={tr("Número de Factura")}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        color: '#0f172a',
                        width: '110px',
                        outline: 'none',
                      }}
                    />
                  </div>
                </div>

                {/* Switch bonito: Por Cobrar <-> Cobrada */}
                <div
                  style={{
                    padding: '14px 20px',
                    background: editFormData.estado.toLowerCase() === 'cobrada' ? '#f0fdf4' : '#fff7ed',
                    borderBottom: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    transition: 'background 0.2s ease',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0f172a' }}>
                        {tr("Estado")} </span>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          padding: '2px 9px',
                          borderRadius: '999px',
                          background: editFormData.estado.toLowerCase() === 'cobrada' ? '#dcfce7' : '#ffedd5',
                          color: editFormData.estado.toLowerCase() === 'cobrada' ? '#15803d' : '#c2410c',
                          border: editFormData.estado.toLowerCase() === 'cobrada' ? '1px solid #86efac' : '1px solid #fdba74',
                        }}
                      >
                        {editFormData.estado.toLowerCase() === 'cobrada' ? 'Liquidado' : 'Facturado'}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.73rem', color: '#64748b', marginTop: '2px' }}>
                      {editFormData.estado.toLowerCase() === 'cobrada'
                        ? 'Pagado y liquidado. Adjunta la captura si aplica.'
                        : 'Factura emitida pendiente de pago. Activa el switch para marcar como Liquidado.'}
                    </div>
                  </div>

                  <IonToggle
                    checked={editFormData.estado.toLowerCase() === 'cobrada'}
                    color="success"
                    onIonChange={(e) =>
                      setEditFormData({
                        ...editFormData,
                        estado: e.detail.checked ? 'Cobrada' : 'Pendiente',
                      })
                    }
                    aria-label={tr("Cambiar estado de cobro")}
                  />
                </div>

                <div style={{ padding: '12px 20px', background: '#ffffff', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                    {tr('Moneda')}
                  </span>
                  <div style={{ display: 'inline-flex', gap: '8px' }}>
                    {(['USD', 'PEN'] as const).map((curr) => {
                      const active = String(editFormData.moneda || 'USD').toUpperCase() === curr;
                      return (
                        <button
                          key={curr}
                          type="button"
                          onClick={() => setEditFormData({ ...editFormData, moneda: curr })}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '8px',
                            border: active ? '1.5px solid #0c66e4' : '1px solid #cbd5e1',
                            background: active ? '#eff6ff' : '#f8fafc',
                            color: active ? '#0c66e4' : '#475569',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {curr === 'USD' ? 'USD' : 'PEN (S/)'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Medio de pago cuando está Cobrada (Culqi online o Yape y Transferencia con captura) */}
                {editFormData.estado.toLowerCase() === 'cobrada' &&
                  renderPaymentProofPanel({
                    metodo: editFormData.metodo_pago || 'Culqi',
                    onChangeMetodo: (val) => setEditFormData({ ...editFormData, metodo_pago: val }),
                    referencia: editFormData.referencia_pago || '',
                    onChangeReferencia: (val) => setEditFormData({ ...editFormData, referencia_pago: val }),
                    comprobanteUrl: editFormData.comprobante_pago_url || '',
                    inputId: `edit-proof-upload-${editFormData.id}`,
                    amountUsd: getFacturaTotalNumero(editFormData),
                    moneda: editFormData.moneda,
                    payCurrency: editPayCurrency,
                    onChangePayCurrency: (c) => setEditPayCurrency(c),
                    onUploadFile: async (file) => {
                      const url = await uploadPaymentProof(file, editFormData.id || Date.now());
                      setEditFormData((prev) => ({ ...prev, comprobante_pago_url: url }));
                    },
                    onClearProof: () =>
                      setEditFormData((prev) => ({ ...prev, comprobante_pago_url: '' })),
                  })}

                <div style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: '#64748b' }}>
                  <span>{tr("Emisión:")} {editFormData.fecha_emision || '-'}</span>
                  <span>{editFormData.razon || 'Servicios Portuarios ENAPU'}</span>
                </div>
              </div>
            </div>
          </IonContent>
        </IonModal>

        {/* 9B. MODAL LIQUIDAR Y EMITIR FACTURA DESDE OPERACIÓN COMPLETADA */}
        <IonModal
          isOpen={showLiquidarOpModal && Boolean(opParaFacturar)}
          onDidDismiss={() => setShowLiquidarOpModal(false)}
          style={
            {
              '--width': '100%',
              '--height': '100%',
              '--max-width': '100%',
              '--max-height': '100%',
              '--border-radius': '0px',
            } as React.CSSProperties
          }
        >
          <IonHeader className="ion-no-border">
            <IonToolbar>
              <IonButtons slot="start">
                <IonButton color="medium" onClick={() => setShowLiquidarOpModal(false)}>
                  {t('Cerrar', 'Close')}
                </IonButton>
              </IonButtons>
              <IonTitle>{t('Emitir Factura', 'Issue Invoice')}</IonTitle>
              <IonButtons slot="end">
                <IonButton
                  color="primary"
                  disabled={
                    emitiendoOpFactura ||
                    uploadingProof ||
                    (opFacturaEstadoCobro === 'Cobrada' &&
                      opMetodoPago !== 'Culqi' &&
                      !opComprobanteUrl)
                  }
                  onClick={() => void handleEmitirFacturaDeOperacion()}
                  style={{ fontWeight: 700 }}
                >
                  {emitiendoOpFactura
                    ? 'Emitiendo...'
                    : opFacturaEstadoCobro === 'Cobrada' && opMetodoPago === 'Culqi'
                      ? 'Pagar con Culqi y Emitir'
                      : 'Emitir'}
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>

          <IonContent fullscreen className="ion-padding" style={{ '--background': '#f1f5f9' } as React.CSSProperties}>
            {opParaFacturar && (() => {
              const fin = getOpFinancials(opParaFacturar, opFacturaMoneda);
              return (
              <div style={{ maxWidth: '560px', margin: '8px auto', paddingBottom: '40px' }}>
                <div
                  style={{
                    background: '#ffffff',
                    border: '1px solid #cbd5e1',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    boxShadow: '0 6px 20px rgba(15, 23, 42, 0.05)',
                  }}
                >
                  {/* 1. Cabecera limpia: Empresa + Nave + Serie */}
                  <div
                    style={{
                      padding: '18px 20px',
                      borderBottom: '1px solid #f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
                      <img
                        src={getClientLogo(opParaFacturar.cliente)}
                        alt={opParaFacturar.cliente}
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '11px',
                          objectFit: 'cover',
                          border: '1px solid #e2e8f0',
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <h2 style={{ margin: 0, fontSize: '1.04rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {opParaFacturar.cliente}
                        </h2>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                          {opParaFacturar.nave} · {opParaFacturar.muelle}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: '9px',
                        padding: '5px 10px',
                      }}
                    >
                      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b' }}>N°</span>
                      <input
                        type="text"
                        value={opFacturaSerie}
                        onChange={(e) => setOpFacturaSerie(e.target.value)}
                        aria-label={tr("Número de serie")}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          color: '#0f172a',
                          width: '110px',
                          outline: 'none',
                        }}
                      />
                    </div>
                  </div>

                  {/* Selector de Moneda de Facturación: USD o Soles (PEN) */}
                  <div
                    style={{
                      padding: '12px 20px',
                      background: '#ffffff',
                      borderBottom: '1px solid #e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>
                      {t('Moneda de Facturación', 'Billing Currency')}
                    </span>
                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                      {(['USD', 'PEN'] as const).map((curr) => {
                        const activeCurr = opFacturaMoneda === curr;
                        return (
                          <button
                            key={curr}
                            type="button"
                            onClick={() => {
                              setOpFacturaMoneda(curr);
                              setOpPayCurrency(curr);
                            }}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '8px',
                              border: activeCurr ? '1.5px solid #0c66e4' : '1px solid #cbd5e1',
                              background: activeCurr ? '#eff6ff' : '#f8fafc',
                              color: activeCurr ? '#0c66e4' : '#475569',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {curr === 'USD' ? 'USD ($)' : 'Soles (PEN · S/)'}
                          </button>
                        );
                      })}
                    </div>
                    {opFacturaMoneda === 'USD' && (
                      <div style={{ width: '100%', fontSize: '0.72rem', color: '#475569', marginTop: '2px' }}>
                        {t(
                          `El comprobante electrónico SUNAT se emitirá en Soles (PEN · TC ${CULQI_CONFIG.usdToPenRate}).`,
                          `The SUNAT electronic invoice will be issued in Soles (PEN · Rate ${CULQI_CONFIG.usdToPenRate}).`
                        )}
                      </div>
                    )}
                  </div>

                  {/* 2. Switch bonito para Facturado / Liquidado */}
                  <div
                    style={{
                      padding: '13px 20px',
                      background: opFacturaEstadoCobro === 'Cobrada' ? '#f0fdf4' : '#fff7ed',
                      borderBottom: '1px solid #e2e8f0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      transition: 'background 0.2s ease',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0f172a' }}>
                          {tr("Estado")} </span>
                        <span
                          style={{
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            padding: '2px 9px',
                            borderRadius: '999px',
                            background: opFacturaEstadoCobro === 'Cobrada' ? '#dcfce7' : '#ffedd5',
                            color: opFacturaEstadoCobro === 'Cobrada' ? '#15803d' : '#c2410c',
                            border: opFacturaEstadoCobro === 'Cobrada' ? '1px solid #86efac' : '1px solid #fdba74',
                          }}
                        >
                          {opFacturaEstadoCobro === 'Cobrada' ? 'Liquidado' : 'Facturado'}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.73rem', color: '#64748b', marginTop: '2px' }}>
                        {opFacturaEstadoCobro === 'Cobrada'
                          ? 'Se registrará como Liquidado (pagado) al instante.'
                          : 'Se emitirá en estado Facturado hasta confirmar el pago.'}
                      </div>
                    </div>

                    <IonToggle
                      checked={opFacturaEstadoCobro === 'Cobrada'}
                      color="success"
                      onIonChange={(e) =>
                        setOpFacturaEstadoCobro(e.detail.checked ? 'Cobrada' : 'Pendiente')
                      }
                      aria-label={tr("Marcar como cobrada")}
                    />
                  </div>

                  {opFacturaEstadoCobro === 'Cobrada' &&
                    renderPaymentProofPanel({
                      metodo: opMetodoPago,
                      onChangeMetodo: (val) => setOpMetodoPago(val),
                      referencia: opReferenciaPago,
                      onChangeReferencia: (val) => setOpReferenciaPago(val),
                      comprobanteUrl: opComprobanteUrl,
                      inputId: `op-proof-upload-${opParaFacturar.id_operacion}`,
                      amountUsd: fin.total,
                      moneda: opFacturaMoneda,
                      payCurrency: opPayCurrency,
                      onChangePayCurrency: (c) => setOpPayCurrency(c),
                      onUploadFile: async (file) => {
                        const url = await uploadPaymentProof(file, opParaFacturar.id_operacion || Date.now());
                        setOpComprobanteUrl(url);
                      },
                      onClearProof: () => setOpComprobanteUrl(''),
                    })}

                  {/* 3. Conceptos limpios */}
                  <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {fin.costoMuelle > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1e293b' }}>
                            {opParaFacturar.servicioMuelleNombre}
                          </span>
                          <span style={{ fontSize: '0.71rem', fontWeight: 600, color: '#64748b', background: '#f1f5f9', padding: '2px 7px', borderRadius: '6px' }}>
                            {opParaFacturar.horas} h &times; {fin.prefix} {fin.tarifaMuelleHora.toFixed(2)}
                          </span>
                        </div>
                        <strong style={{ fontSize: '0.88rem', color: '#0f172a', flexShrink: 0 }}>
                          {fin.prefix} {fin.costoMuelle.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </strong>
                      </div>
                    )}

                    {fin.consumos.map((c) => (
                      <div key={c.id_consumo} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', paddingBottom: '8px', borderBottom: '1px solid #f1f5f9' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {c.servicio_descripcion}
                          </span>
                          <span style={{ fontSize: '0.71rem', fontWeight: 600, color: '#0c66e4', background: '#eff6ff', padding: '2px 7px', borderRadius: '6px', flexShrink: 0 }}>
                            &times; {c.cantidad}
                          </span>
                        </div>
                        <strong style={{ fontSize: '0.88rem', color: '#0c66e4', flexShrink: 0 }}>
                          {fin.prefix} {Number(c.importe).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </strong>
                      </div>
                    ))}

                    {/* 4. Totales */}
                    <div style={{ paddingTop: '6px', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#64748b' }}>
                        <span>{tr("Subtotal")}</span>
                        <span>{fin.prefix} {fin.subtotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#64748b' }}>
                        <span>IGV (18%)</span>
                        <span>{fin.prefix} {fin.igv.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                      <div
                        style={{
                          marginTop: '6px',
                          padding: '11px 14px',
                          borderRadius: '10px',
                          background: '#eff6ff',
                          border: '1px solid #bfdbfe',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0c66e4' }}>{tr("Total a Facturar")}</span>
                        <strong style={{ fontSize: '1.16rem', fontWeight: 800, color: '#0c66e4' }}>
                          {fin.prefix} {fin.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              );
            })()}
          </IonContent>
        </IonModal>

        {/* 9C. MODAL VISOR E IMPRESIÓN DE FACTURA ELECTRÓNICA PDF (SUNAT) */}
        <IonModal
          isOpen={showPdfModal && Boolean(pdfModalSrc)}
          onDidDismiss={() => setShowPdfModal(false)}
          style={
            {
              '--width': '100%',
              '--height': '100%',
              '--max-width': '100%',
              '--max-height': '100%',
              '--border-radius': '0px',
            } as React.CSSProperties
          }
        >
          <IonHeader className="ion-no-border">
            <div
              style={{
                background: '#ffffff',
                borderBottom: '1px solid #e2e8f0',
                paddingTop: 'var(--ion-safe-area-top, 0px)',
              }}
            >
              {/* Fila 1: Título completo sin superposición + botón cerrar */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  padding: '12px 16px 8px',
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      color: '#0c66e4',
                      textTransform: 'uppercase',
                      letterSpacing: '0.03em',
                    }}
                  >
                    {tr("Comprobante Electrónico SUNAT")} </div>
                  <div
                    style={{
                      fontSize: '1.02rem',
                      fontWeight: 800,
                      color: '#0f172a',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {pdfModalTitle || 'Factura Electrónica SUNAT'}
                  </div>
                </div>
                <button
                  type="button"
                  className="fact-detail-close"
                  onClick={() => setShowPdfModal(false)}
                  aria-label={tr("Cerrar visor PDF")}
                >
                  <IonIcon icon={closeOutline} />
                </button>
              </div>

              {/* Fila 2: Botones de Descargar e Imprimir siempre visibles sin taparse */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '10px',
                  padding: '4px 16px 12px',
                }}
              >
                <button
                  type="button"
                  className="fact-detail-btn fact-detail-btn-edit"
                  style={{ height: '40px' }}
                  onClick={() => handleDownloadPdf()}
                >
                  <IonIcon icon={downloadOutline} style={{ fontSize: '17px' }} />
                  <span>{tr("Descargar PDF")}</span>
                </button>
                <button
                  type="button"
                  className="fact-detail-btn fact-detail-btn-primary"
                  style={{ height: '40px' }}
                  onClick={() => void handlePrintPdf()}
                >
                  <IonIcon icon={printOutline} style={{ fontSize: '17px' }} />
                  <span>{tr("Imprimir")}</span>
                </button>
              </div>
            </div>
          </IonHeader>
          <IonContent fullscreen className="ion-padding" style={{ '--background': '#f1f5f9' } as React.CSSProperties}>
            <div style={{ maxWidth: '860px', margin: '0 auto' }}>
              <PdfViewer src={pdfModalSrc} maxHeight="calc(100vh - 150px)" />
            </div>
          </IonContent>
        </IonModal>

        {/* LIGHTBOX CAPTURA DE PAGO PARA REVISIÓN */}
        <IonModal
          isOpen={!!proofLightboxSrc}
          onDidDismiss={() => setProofLightboxSrc('')}
        >
          <IonHeader className="ion-no-border">
            <IonToolbar>
              <IonTitle>{t('Captura de Pago Subida', 'Uploaded Payment Proof')}</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setProofLightboxSrc('')}>
                  <IonIcon icon={closeOutline} />
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>
          <IonContent className="ion-padding" style={{ '--background': '#0f172a' } as React.CSSProperties}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '100%',
              }}
            >
              {proofLightboxSrc && (
                <img
                  src={proofLightboxSrc}
                  alt={t('Constancia de pago', 'Payment receipt')}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '80vh',
                    borderRadius: '12px',
                    objectFit: 'contain',
                    boxShadow: '0 12px 36px rgba(0, 0, 0, 0.45)',
                  }}
                />
              )}
            </div>
          </IonContent>
        </IonModal>

        {/* 10. TOAST NOTIFICACIÓN */}
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2500}
          position="bottom"
          color="primary"
        />
      </IonContent>
    </IonPage>
  );
};

export default Facturas;
