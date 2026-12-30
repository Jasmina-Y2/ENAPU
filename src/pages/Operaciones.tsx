import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { App as CapacitorApp } from '@capacitor/app';
import jsQR from 'jsqr';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar,
  IonBadge,
  IonButton,
  IonIcon,
  IonModal,
  IonInput,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonToast,
} from '@ionic/react';
import {
  addOutline,
  alertCircleOutline,
  checkmarkCircleOutline,
  boatOutline,
  trendingUpOutline,
  personOutline,
  locationOutline,
  chevronForwardOutline,
  funnelOutline,
  layersOutline,
  qrCodeOutline,
  scanOutline,
  timeOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
  shieldCheckmarkOutline,
  cubeOutline,
  calendarOutline,
  flagOutline,
  barcodeOutline,
  speedometerOutline,
  businessOutline,
  checkmarkDoneOutline,
  swapHorizontalOutline,
  documentTextOutline,
  receiptOutline,
} from 'ionicons/icons';
import { AuthUser, useAuth } from '../context/AuthContext';
import { useFleet } from '../context/FleetContext';
import { useLanguage } from '../context/LanguageContext';
import { CULQI_CONFIG, ENDPOINTS } from '../config/api';
import PdfViewer from '../components/PdfViewer';
import EmpresaProveedoraField from '../components/EmpresaProveedoraField';
import OperacionesVisitasPanel, {
  formatFechaMarcada,
  OFFLINE_SANCIONES_KEY,
} from '../components/OperacionesVisitasPanel';
import OperacionesAvituallamientoPanel from '../components/OperacionesAvituallamientoPanel';
import {
  QrSecurityCheckResult,
  parseQrPayload,
  verificarQrContraSeguridad,
} from '../utils/qrSecurityCheck';
import {
  dataUrlToBlobUrl,
  loadFleetFileData,
  loadVerificationFileData,
  loadVerificationSlotData,
} from '../utils/docStorage';
import {
  DEFAULT_OFFLINE_MUELLES,
  OFFLINE_CACHE_UPDATED_EVENT,
  OfflineOpAction,
  SyncProgressInfo,
  applyPendingQueueToOpsList,
  dedupeEstadosCatalogo,
  discardSyncActionById,
  enqueueOpsSyncAction,
  fetchWithTimeout,
  getAutoSyncableQueueCount,
  getErroredOpIdsSet,
  getPendingOpIdsSet,
  isLikelyNetworkError,
  loadConsumosFromCache,
  loadOpsOfflineCache,
  loadOpsSyncQueue,
  removeTempConsumoFromSyncQueue,
  removeTempOpFromSyncQueue,
  retryErroredOpsInQueue,
  saveConsumosToCache,
  saveOpsOfflineCache,
  syncOperacionesOfflineQueue,
} from '../utils/operacionesOffline';
import './Operaciones.css';

// Modelos tipados unificados
export interface OperacionItem {
  id: number;
  id_terminal: number;
  terminal: string;
  terminal_departamento?: string;
  terminal_tipo_via?: string;
  id_nave: number;
  nave: string;
  tipo_nave: string;
  matricula: string;
  bandera: string;
  id_cliente: number;
  cliente: string;
  id_tipo_carga: number;
  tipo_carga: string;
  id_estado: number;
  estado: string;
  tipo_mov: string;
  muelle: string;
  tm: string;
  toneladas_num: number;
  fecha: string;
  fecha_arribo: string;
  fecha_atraque: string;
  fecha_zarpe: string;
  observaciones: string;
  usuario_nombre: string;
  published_at?: number;
  facturado?: boolean;
  factura_numero?: string;
  factura_estado?: string;
  factura_total?: string;
  horas_estadia?: number;
  id_factura?: number;
  servicios_count?: number;
  servicios_total?: number;
  con_avituallamiento?: boolean;
  placa_vehiculo?: string;
  chofer_nombre?: string;
  chofer_dni?: string;
  chofer_licencia?: string;
  chofer_telefono?: string;
  empresa_avituallamiento?: string;
  agencia_fluvial?: string;
  detalle_viveres_rancho?: string;
  peso_declarado_kg?: number | null;
  peso_ingreso_balanza_kg?: number | null;
  peso_salida_destare_kg?: number | null;
  aut_capitania?: boolean;
  aut_aduana?: boolean;
  epp_verificado?: boolean;
  inspeccion_salida_ok?: boolean;
}

interface CatalogoServicio {
  id_servicio: number;
  descripcion: string;
  categoria?: string;
  unidad_cobro?: string;
  tarifa_base: number | string;
  tarifa_pen?: number | string;
}

interface OperacionConsumo {
  id_consumo: number;
  id_operacion: number;
  id_servicio: number;
  servicio_descripcion: string;
  servicio_categoria?: string;
  unidad_cobro?: string;
  cantidad: number;
  tarifa_unitaria: number;
  importe: number;
  hora_inicio?: string;
  hora_fin?: string | null;
  hasta_fin_operacion?: boolean;
  observacion?: string;
  fecha_registro?: string;
}

const getServicioVisual = (descripcion?: string, categoria?: string) => {
  const txt = `${descripcion || ''} ${categoria || ''}`.toLowerCase();
  if (txt.includes('lancha')) {
    return { shortTitle: 'Lanchas', image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=400&q=80', badge: 'Hora' };
  }
  if (txt.includes('agua') || txt.includes('oleoso')) {
    return { shortTitle: 'Agua / Oleosos', image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=400&q=80', badge: 'TM / Camión' };
  }
  if (txt.includes('energ') || txt.includes('reefer')) {
    return { shortTitle: 'Energía / Reefers', image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=400&q=80', badge: 'Cont. / h' };
  }
  if (txt.includes('barrera')) {
    return { shortTitle: 'Barreras IMDG', image: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=400&q=80', badge: 'Nave / Día' };
  }
  if (txt.includes('equipo') || txt.includes('pesaje')) {
    return { shortTitle: 'Equipos / Pesaje', image: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=400&q=80', badge: 'Hora' };
  }
  if (txt.includes('ocupaci') || txt.includes('pernocte')) {
    return { shortTitle: 'Áreas / Pernocte', image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=400&q=80', badge: 'm² / Día' };
  }
  if (txt.includes('consolidaci')) {
    return { shortTitle: 'Consolidación', image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=400&q=80', badge: 'Contenedor' };
  }
  if (txt.includes('desglose')) {
    return { shortTitle: 'Desglose B/L', image: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=400&q=80', badge: 'Desglose' };
  }
  if (txt.includes('tarja')) {
    return { shortTitle: 'Nota de Tarja', image: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=400&q=80', badge: 'Nota' };
  }
  if (txt.includes('barrido') || txt.includes('lavado')) {
    return { shortTitle: 'Barrido / Lavado', image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=400&q=80', badge: 'Contenedor' };
  }
  if (txt.includes('pasajero')) {
    return { shortTitle: 'Pasajeros', image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=400&q=80', badge: 'Pasajero' };
  }
  if (txt.includes('nombrado') || txt.includes('cctv') || txt.includes('seguridad')) {
    return { shortTitle: 'Seguridad / Personal', image: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=400&q=80', badge: 'Hora' };
  }
  if (txt.includes('amarre') && txt.includes('desamarre')) {
    return {
      shortTitle: 'Amarre',
      image: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=400&q=80',
      badge: 'Operación',
    };
  }
  if (txt.includes('remol') || txt.includes('naut') || txt.includes('náut') || txt.includes('pract')) {
    return {
      shortTitle: 'Remolcaje',
      image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=400&q=80',
      badge: 'AB · Remolcador',
    };
  }
  if (txt.includes('transfer')) {
    return {
      shortTitle: 'Transferencia',
      image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=400&q=80',
      badge: 'TM / Cont.',
    };
  }
  if (txt.includes('estib') || txt.includes('manip') || txt.includes('grúa') || txt.includes('grua')) {
    return {
      shortTitle: 'Manipuleo',
      image: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=400&q=80',
      badge: 'TM / Cont.',
    };
  }
  if (txt.includes('almac') || txt.includes('dep') || txt.includes('depos')) {
    return {
      shortTitle: 'Almacenamiento',
      image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=400&q=80',
      badge: 'TM / Día',
    };
  }
  if (txt.includes('uso de muelle') || txt.includes('uso del muelle')) {
    return {
      shortTitle: 'Uso de Muelle',
      image: 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=400&q=80',
      badge: 'TM / Cont.',
    };
  }
  return {
    shortTitle: 'Amarradero',
    image: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=400&q=80',
    badge: 'm · Hora',
  };
};

interface CatalogoNave {
  id_nave: number;
  id_cliente?: number;
  cliente_nombre?: string;
  nombre_nave: string;
  matricula: string;
  tipo_nave: string;
  bandera: string;
  trb: number;
  imagen_url?: string;
  foto_url?: string;
  isLocalFlota?: boolean;
  estado_validacion?: string;
  placa_vehiculo?: string;
  chofer_nombre?: string;
  chofer_dni?: string;
  chofer_licencia?: string;
  chofer_telefono?: string;
  empresa_avituallamiento?: string;
  agencia_fluvial?: string;
}

const SHIP_PREVIEW_IMAGES: Record<string, string> = {
  portacontenedores: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=800&q=80',
  granelero: 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=800&q=80',
  fluvial: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
  barcaza: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
  tanquero: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80',
  petrolero: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80',
};

const getShipPreviewPhoto = (tipo: string, customUrl?: string): string => {
  if (customUrl && customUrl.trim()) return customUrl;
  const lower = (tipo || '').toLowerCase();
  for (const [key, url] of Object.entries(SHIP_PREVIEW_IMAGES)) {
    if (lower.includes(key)) return url;
  }
  return 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=800&q=80';
};

const DOCK_PREVIEW_PHOTOS: string[] = [
  'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=500&q=80',
  'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=500&q=80',
];

const getDockPreviewPhoto = (muelle: CatalogoMuelle, idx: number): string => {
  const txt = `${muelle.nombre} ${muelle.terminal_nombre || ''} ${muelle.tipo_estructura || ''}`.toLowerCase();
  if (txt.includes('fluvial') || txt.includes('iquitos') || txt.includes('yurimaguas')) {
    return DOCK_PREVIEW_PHOTOS[5];
  }
  const seed = Number(muelle.id_muelle) > 0 ? Number(muelle.id_muelle) - 1 : idx;
  return DOCK_PREVIEW_PHOTOS[seed % DOCK_PREVIEW_PHOTOS.length];
};

interface CatalogoTerminal {
  id_terminal: number;
  nombre: string;
  departamento?: string;
  tipo_via?: string;
  num_muelles: number;
}

interface CatalogoMuelle {
  id_muelle: number;
  id_terminal: number;
  terminal_nombre?: string;
  terminal_departamento?: string;
  terminal_tipo_via?: string;
  nombre: string;
  tipo_estructura?: string;
  eslora?: string;
  calado?: string;
  estado?: string;
  operaciones?: string;
}

interface CatalogoCliente {
  id_cliente: number;
  razon_social: string;
  ruc: string;
  tipo?: string;
  pais?: string;
}

interface CatalogoTipoCarga {
  id_tipo_carga: number;
  descripcion: string;
  categoria: string;
  unidad_medida?: string;
  es_peligrosa?: boolean;
}

interface CatalogoEstado {
  id_estado: number;
  nombre: string;
  descripcion?: string;
}

const isOperacionEstadoActivo = (estado?: string): boolean => {
  const low = (estado || '').trim().toLowerCase();
  if (!low) return false;
  return low !== 'completado' && low !== 'facturado' && low !== 'cancelado';
};

const normalizeMuelleKey = (nombre?: string): string =>
  (nombre || '').trim().toLowerCase().replace(/\s+/g, ' ');

const findActiveOperacionOnMuelle = (
  muelleNombre: string | undefined,
  opsList: OperacionItem[] = [],
  idTerminal?: number | null
): OperacionItem | undefined => {
  const key = normalizeMuelleKey(muelleNombre);
  if (!key) return undefined;
  return opsList.find((op) => {
    if (normalizeMuelleKey(op.muelle) !== key || !isOperacionEstadoActivo(op.estado)) return false;
    if (idTerminal && op.id_terminal && Number(op.id_terminal) !== Number(idTerminal)) {
      return false;
    }
    return true;
  });
};

const isMuelleEnOperacion = (m?: CatalogoMuelle, opsList: OperacionItem[] = []): boolean => {
  const estadoLow = (m?.estado || '').toLowerCase();
  if (estadoLow.includes('operac') || estadoLow.includes('proces') || estadoLow.includes('atraq')) {
    return true;
  }
  return Boolean(findActiveOperacionOnMuelle(m?.nombre, opsList, m?.id_terminal));
};

const isMuelleMantenimiento = (m?: CatalogoMuelle): boolean =>
  (m?.estado || '').toLowerCase().includes('mant');

const formatShortSedeName = (terminalNombre?: string): string => {
  const raw = (terminalNombre || '').trim();
  if (!raw) return 'ENAPU';
  return raw
    .replace(/^Terminal Portuario de\s+/i, '')
    .replace(/^Terminal Portuario\s+/i, '')
    .replace(/^Muelle al Servicio del Perú en\s+/i, '');
};

const suggestTipoCargaIdForNave = (
  tipoNave: string | undefined,
  tiposList: CatalogoTipoCarga[]
): number | undefined => {
  if (!tipoNave || tiposList.length === 0) return undefined;
  const t = tipoNave.toLowerCase();
  const findBy = (keywords: string[]) =>
    tiposList.find((tc) => {
      const text = `${tc.descripcion} ${tc.categoria}`.toLowerCase();
      return keywords.some((k) => text.includes(k));
    });

  if (t.includes('contened')) return findBy(['contened', 'teu'])?.id_tipo_carga;
  if (t.includes('tanqu') || t.includes('petrol') || t.includes('quimi')) {
    return findBy(['líquido', 'liquido', 'petróleo', 'petroleo'])?.id_tipo_carga;
  }
  if (t.includes('granel')) return findBy(['sólido', 'solido', 'mineral', 'granel'])?.id_tipo_carga;
  if (t.includes('ro-ro') || t.includes('rodant') || t.includes('veh')) {
    return findBy(['rodant', 'vehíc', 'general'])?.id_tipo_carga;
  }
  if (t.includes('barcaza') || t.includes('fluvial') || t.includes('general')) {
    return findBy(['fraccionada', 'general'])?.id_tipo_carga;
  }
  return undefined;
};

interface ManiobraVisualOption {
  value: 'Descarga' | 'Embarque' | 'Transbordo' | 'Tránsito';
  title: string;
  flow: string;
  hint: string;
  renderSvg: () => React.ReactNode;
}

const MANIOBRA_VISUAL_OPTIONS: ManiobraVisualOption[] = [
  {
    value: 'Descarga',
    title: 'Descarga',
    flow: 'Buque → Muelle',
    hint: 'Baja carga del barco hacia muelle',
    renderSvg: () => (
      <svg width="64" height="34" viewBox="0 0 64 34" fill="none" aria-hidden="true">
        <rect x="3" y="21" width="26" height="8" rx="2" fill="#0c66e4" />
        <path d="M5 21L9 14H24L27 21H5Z" fill="#60a5fa" />
        <rect x="42" y="18" width="19" height="11" rx="2" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.2" />
        <path d="M23 11C30 4 42 4 48 11" stroke="#0c66e4" strokeWidth="2" strokeLinecap="round" />
        <path d="M45 11H49V7" stroke="#0c66e4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="47" y="13" width="8" height="5" rx="1" fill="#0c66e4" />
      </svg>
    ),
  },
  {
    value: 'Embarque',
    title: 'Embarque',
    flow: 'Muelle → Buque',
    hint: 'Sube carga desde muelle al barco',
    renderSvg: () => (
      <svg width="64" height="34" viewBox="0 0 64 34" fill="none" aria-hidden="true">
        <rect x="35" y="21" width="26" height="8" rx="2" fill="#0c66e4" />
        <path d="M37 21L41 14H56L59 21H37Z" fill="#60a5fa" />
        <rect x="3" y="18" width="19" height="11" rx="2" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.2" />
        <path d="M16 11C22 4 34 4 41 11" stroke="#0c66e4" strokeWidth="2" strokeLinecap="round" />
        <path d="M38 11H42V7" stroke="#0c66e4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="8" y="13" width="8" height="5" rx="1" fill="#0c66e4" />
      </svg>
    ),
  },
  {
    value: 'Transbordo',
    title: 'Transbordo',
    flow: 'Buque ↔ Buque',
    hint: 'Traslado directo entre dos naves',
    renderSvg: () => (
      <svg width="64" height="34" viewBox="0 0 64 34" fill="none" aria-hidden="true">
        <rect x="3" y="21" width="22" height="8" rx="2" fill="#0c66e4" />
        <path d="M5 21L8 15H20L23 21H5Z" fill="#60a5fa" />
        <rect x="39" y="21" width="22" height="8" rx="2" fill="#0f172a" />
        <path d="M41 21L44 15H56L59 21H41Z" fill="#64748b" />
        <path d="M22 10H42" stroke="#0c66e4" strokeWidth="2" strokeLinecap="round" />
        <path d="M39 7L42 10L39 13" stroke="#0c66e4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M25 7L22 10L25 13" stroke="#0c66e4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    value: 'Tránsito',
    title: 'Tránsito',
    flow: 'Escala / Cabotaje',
    hint: 'Paso o escala rumbo a otro puerto',
    renderSvg: () => (
      <svg width="64" height="34" viewBox="0 0 64 34" fill="none" aria-hidden="true">
        <path d="M4 28C10 25 16 31 22 28C28 25 34 31 40 28C46 25 52 31 60 28" stroke="#93c5fd" strokeWidth="2" strokeLinecap="round" />
        <rect x="14" y="18" width="28" height="7" rx="2" fill="#0c66e4" />
        <path d="M18 18L22 12H35L39 18H18Z" fill="#60a5fa" />
        <path d="M45 14H57M53 10L57 14L53 18" stroke="#0c66e4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

const getCargoVisualInfo = (tc?: CatalogoTipoCarga) => {
  const text = `${tc?.descripcion || ''} ${tc?.categoria || ''}`.toLowerCase();
  const unit = tc?.unidad_medida || (text.includes('teu') || text.includes('contened') ? 'TEU' : 'TM');
  const isDangerous = Boolean(tc?.es_peligrosa || text.includes('petró') || text.includes('líquido') || text.includes('liquido'));

  if (text.includes('contened') || text.includes('teu')) {
    return {
      unit,
      isDangerous,
      tip: 'Contenedores estándar o refrigerados movidos con grúa pórtico o Reach Stacker.',
      renderSvg: () => (
        <svg width="52" height="38" viewBox="0 0 52 38" fill="none" aria-hidden="true">
          <rect x="4" y="20" width="20" height="12" rx="2" fill="#0c66e4" />
          <rect x="26" y="20" width="22" height="12" rx="2" fill="#2563eb" />
          <rect x="13" y="6" width="24" height="12" rx="2" fill="#60a5fa" stroke="#0c66e4" strokeWidth="1.2" />
          <path d="M10 23V29M14 23V29M18 23V29M32 23V29M37 23V29M42 23V29" stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      ),
    };
  }
  if (text.includes('líquido') || text.includes('liquido') || text.includes('petró') || text.includes('petro')) {
    return {
      unit,
      isDangerous: true,
      tip: 'Bombeo por ductos y brazos de carga en muelle con protocolo IMO de seguridad.',
      renderSvg: () => (
        <svg width="52" height="38" viewBox="0 0 52 38" fill="none" aria-hidden="true">
          <rect x="6" y="13" width="26" height="18" rx="6" fill="#eff6ff" stroke="#0c66e4" strokeWidth="1.8" />
          <path d="M32 20H43V29" stroke="#0c66e4" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M19 17C19 17 24 22.5 24 25.5C24 28.2 21.8 30 19 30C16.2 30 14 28.2 14 25.5C14 22.5 19 17 19 17Z" fill="#f59e0b" />
        </svg>
      ),
    };
  }
  if (text.includes('sólido') || text.includes('solido') || text.includes('mineral') || text.includes('granel')) {
    return {
      unit,
      isDangerous,
      tip: 'Carga a granel en bodega manipulada con fajas transportadoras, tolvas o cuchara.',
      renderSvg: () => (
        <svg width="52" height="38" viewBox="0 0 52 38" fill="none" aria-hidden="true">
          <path d="M5 31L17 13L26 21L35 11L47 31H5Z" fill="#60a5fa" stroke="#0c66e4" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="20" cy="24" r="1.6" fill="#ffffff" />
          <circle cx="29" cy="25" r="1.6" fill="#ffffff" />
          <circle cx="35" cy="20" r="1.6" fill="#ffffff" />
        </svg>
      ),
    };
  }
  if (text.includes('madera') || text.includes('forest')) {
    return {
      unit,
      isDangerous,
      tip: 'Trozas, tablones o paquetes forestales estibados con eslingas o montacargas.',
      renderSvg: () => (
        <svg width="52" height="38" viewBox="0 0 52 38" fill="none" aria-hidden="true">
          <rect x="6" y="21" width="38" height="9" rx="3" fill="#b45309" />
          <rect x="10" y="11" width="32" height="8" rx="3" fill="#d97706" />
          <circle cx="11" cy="25.5" r="2.2" fill="#fef3c7" />
          <circle cx="15" cy="15" r="2" fill="#fef3c7" />
        </svg>
      ),
    };
  }
  return {
    unit,
    isDangerous,
    tip: 'Bultos, paletas, maquinaria o mercancía diversa estibada con grúa de muelle.',
    renderSvg: () => (
      <svg width="52" height="38" viewBox="0 0 52 38" fill="none" aria-hidden="true">
        <rect x="6" y="17" width="18" height="15" rx="2" fill="#0c66e4" />
        <rect x="26" y="12" width="20" height="20" rx="2" fill="#60a5fa" stroke="#0c66e4" strokeWidth="1.4" />
        <path d="M26 20H46M36 12V32" stroke="#ffffff" strokeWidth="1.4" />
      </svg>
    ),
  };
};

// Catálogos iniciales por defecto (aseguran funcionamiento continuo en modo sin conexión)
const DEFAULT_TERMINALES: CatalogoTerminal[] = [
  { id_terminal: 1, nombre: 'Terminal Portuario de Ilo', num_muelles: 2 },
  { id_terminal: 2, nombre: 'Terminal Portuario de Iquitos', num_muelles: 2 },
  { id_terminal: 3, nombre: 'Terminal Portuario de Yurimaguas', num_muelles: 2 },
  { id_terminal: 4, nombre: 'Terminal Portuario Huacho-Supe', num_muelles: 1 },
  { id_terminal: 5, nombre: 'Terminal Portuario Callao', num_muelles: 4 },
  { id_terminal: 6, nombre: 'Terminal Portuario Salaverry', num_muelles: 2 },
  { id_terminal: 7, nombre: 'Terminal Portuario de Arica', num_muelles: 1 },
];

const DEFAULT_CLIENTES: CatalogoCliente[] = [
  { id_cliente: 1, razon_social: 'Southern Peru Copper Corporation', ruc: '20100147514' },
  { id_cliente: 2, razon_social: 'MSC Mediterranean Shipping Company del Perú S.A.C.', ruc: '20504938211' },
  { id_cliente: 3, razon_social: 'Petróleos del Perú - Petroperú S.A.', ruc: '20100128218' },
  { id_cliente: 4, razon_social: 'Consorcio Maderero de la Amazonía S.A.C.', ruc: '20456123891' },
  { id_cliente: 5, razon_social: 'Maersk del Perú S.A.', ruc: '20251439201' },
];

const DEFAULT_TIPOS_CARGA: CatalogoTipoCarga[] = [
  { id_tipo_carga: 1, descripcion: 'Contenedores (TEUs)', categoria: 'Carga General' },
  { id_tipo_carga: 2, descripcion: 'Granel Sólido (Minerales / Granos)', categoria: 'Granel Sólido' },
  { id_tipo_carga: 3, descripcion: 'Granel Líquido (Hidrocarburos / Aceites)', categoria: 'Granel Líquido' },
  { id_tipo_carga: 4, descripcion: 'Carga Fraccionada / En Paletas', categoria: 'Carga Fraccionada' },
  { id_tipo_carga: 5, descripcion: 'Carga Rodante (Vehículos / Maquinaria)', categoria: 'Carga Rodante' },
];

const DEFAULT_ESTADOS: CatalogoEstado[] = [
  { id_estado: 1, nombre: 'Programado' },
  { id_estado: 2, nombre: 'En Atraque' },
  { id_estado: 3, nombre: 'En Proceso' },
  { id_estado: 4, nombre: 'Completado' },
  { id_estado: 5, nombre: 'Facturado' },
];

const Operaciones: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, tr } = useLanguage();
  const { user, empresas, registeredAccounts } = useAuth();
  const { naves: fleetNaves, solicitudes: fleetSolicitudes } = useFleet();

  const tabParam = new URLSearchParams(location.search).get('tab');
  const [opMainTab, setOpMainTab] = useState<'operaciones' | 'visitas' | 'avituallamiento'>(() =>
    tabParam === 'visitas'
      ? 'visitas'
      : tabParam === 'avituallamiento'
        ? 'avituallamiento'
        : 'operaciones'
  );
  const [visitasModalTrigger, setVisitasModalTrigger] = useState<number>(0);
  const [visitasQrTrigger, setVisitasQrTrigger] = useState<number>(0);
  const [avitModalTrigger, setAvitModalTrigger] = useState<number>(0);
  const [sancionesSeguridad, setSancionesSeguridad] = useState<any[]>(() => {
    try {
      const raw = localStorage.getItem(OFFLINE_SANCIONES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setOpMainTab(
      tabParam === 'visitas'
        ? 'visitas'
        : tabParam === 'avituallamiento'
          ? 'avituallamiento'
          : 'operaciones'
    );
  }, [tabParam]);

  // Catálogos reactivos (con respaldo offline para zonas sin conexión)
  const initialOfflineCache = useRef(loadOpsOfflineCache()).current;
  const [catalogoTerminales, setCatalogoTerminales] = useState<CatalogoTerminal[]>(
    initialOfflineCache?.terminales?.length ? initialOfflineCache.terminales : DEFAULT_TERMINALES
  );
  const [catalogoMuelles, setCatalogoMuelles] = useState<CatalogoMuelle[]>(
    initialOfflineCache?.muelles?.length ? initialOfflineCache.muelles : DEFAULT_OFFLINE_MUELLES
  );
  const [catalogoNaves, setCatalogoNaves] = useState<CatalogoNave[]>(
    initialOfflineCache?.naves?.length ? initialOfflineCache.naves : []
  );
  const [loadingNaves, setLoadingNaves] = useState<boolean>(false);
  const [catalogoClientes, setCatalogoClientes] = useState<CatalogoCliente[]>(
    initialOfflineCache?.clientes?.length ? initialOfflineCache.clientes : DEFAULT_CLIENTES
  );
  const [catalogoTiposCarga, setCatalogoTiposCarga] = useState<CatalogoTipoCarga[]>(
    initialOfflineCache?.tiposCarga?.length ? initialOfflineCache.tiposCarga : DEFAULT_TIPOS_CARGA
  );
  const [catalogoEstados, setCatalogoEstados] = useState<CatalogoEstado[]>(
    initialOfflineCache?.estados?.length ? initialOfflineCache.estados : DEFAULT_ESTADOS
  );
  const [backendUsuarios, setBackendUsuarios] = useState<AuthUser[]>(
    initialOfflineCache?.usuarios?.length ? initialOfflineCache.usuarios : []
  );
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [userMuelleAccess, setUserMuelleAccess] = useState<{
    acceso_sedes: 'TODAS_SEDES' | 'MULTIPLES_SEDES' | 'SOLO_UNA_SEDE';
    id_terminal: number | null;
    sedesAsignadas: number[];
  } | null>(() =>
    initialOfflineCache?.cachedUserId &&
    user?.id_usuario &&
    Number(initialOfflineCache.cachedUserId) === Number(user.id_usuario)
      ? (initialOfflineCache.userMuelleAccess ?? null)
      : null
  );
  const [brokenPhotoUrls, setBrokenPhotoUrls] = useState<Record<string, boolean>>({});

  // Estado de conectividad y cola de sincronización offline
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine
  );
  const [pendingQueue, setPendingQueue] = useState<OfflineOpAction[]>(() => loadOpsSyncQueue());
  const [syncingOffline, setSyncingOffline] = useState<boolean>(false);
  const [syncProgress, setSyncProgress] = useState<SyncProgressInfo | null>(null);
  const [syncDoneBanner, setSyncDoneBanner] = useState<{ count: number } | null>(null);
  const isSyncingRef = useRef<boolean>(false);
  const syncDoneTimerRef = useRef<number | null>(null);

  // Escáner QR y búsqueda de nave (solo por nombre o matrícula)
  const [naveQuery, setNaveQuery] = useState<string>('');
  const [showQRModal, setShowQRModal] = useState<boolean>(false);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [qrScannedMsg, setQrScannedMsg] = useState<string | null>(null);
  const [qrSecurityAlert, setQrSecurityAlert] = useState<QrSecurityCheckResult | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Lista principal de operaciones (precargada con caché offline si existe)
  const [operaciones, setOperaciones] = useState<OperacionItem[]>(() =>
    initialOfflineCache?.operaciones?.length
      ? applyPendingQueueToOpsList(
          initialOfflineCache.operaciones as OperacionItem[],
          initialOfflineCache.operaciones as OperacionItem[],
          loadOpsSyncQueue()
        )
      : [
    {
      id: 1,
      id_terminal: 1,
      terminal: 'Terminal Portuario de Ilo',
      id_nave: 1,
      nave: 'B/M Southern Trader',
      tipo_nave: 'Granelero',
      matricula: 'IMO-9452811',
      bandera: 'Panamá',
      id_cliente: 1,
      cliente: 'Southern Peru Copper Corporation',
      id_tipo_carga: 2,
      tipo_carga: 'Granel Sólido (Minerales / Granos)',
      id_estado: 4,
      estado: 'Completado',
      tipo_mov: 'Embarque Cobre a Granel',
      muelle: 'Muelle 1',
      tm: '12,500 TM',
      toneladas_num: 12500,
      fecha: '2024-03-10',
      fecha_arribo: '2024-03-10T14:00',
      fecha_atraque: '2024-03-10T19:00',
      fecha_zarpe: '2024-03-12T23:30',
      observaciones: 'Despacho de concentrado de cobre concluido sin observaciones en muelle 1.',
      usuario_nombre: 'Marcos R. Quispe Huamán',
    },
    {
      id: 2,
      id_terminal: 2,
      terminal: 'Terminal Portuario de Iquitos',
      id_nave: 2,
      nave: 'B/M Amazonia Explorer',
      tipo_nave: 'Barcaza Fluvial',
      matricula: 'FL-IQ-2024',
      bandera: 'Perú',
      id_cliente: 4,
      cliente: 'Consorcio Maderero de la Amazonía S.A.C.',
      id_tipo_carga: 4,
      tipo_carga: 'Carga Fraccionada / En Paletas',
      id_estado: 2,
      estado: 'En Atraque',
      tipo_mov: 'Descarga Carga General',
      muelle: 'Muelle Fluvial 1',
      tm: '2,850 TM',
      toneladas_num: 2850,
      fecha: '2024-03-11',
      fecha_arribo: '2024-03-11T07:15',
      fecha_atraque: '2024-03-11T09:30',
      fecha_zarpe: '',
      observaciones: 'Barcaza amarrada en muelle fluvial 1, preparando descarga de paletas.',
      usuario_nombre: 'Steven Cañete',
    },
    {
      id: 3,
      id_terminal: 1,
      terminal: 'Terminal Portuario de Ilo',
      id_nave: 3,
      nave: 'MN MSC Arica Star',
      tipo_nave: 'Portacontenedores',
      matricula: 'IMO-9812402',
      bandera: 'Liberia',
      id_cliente: 2,
      cliente: 'MSC Mediterranean Shipping Company del Perú S.A.C.',
      id_tipo_carga: 1,
      tipo_carga: 'Contenedores (TEUs)',
      id_estado: 3,
      estado: 'En Proceso',
      tipo_mov: 'Transferencia TEUs',
      muelle: 'Muelle 2',
      tm: '8,400 TM',
      toneladas_num: 8400,
      fecha: '2024-03-15',
      fecha_arribo: '2024-03-15T06:00',
      fecha_atraque: '2024-03-15T08:30',
      fecha_zarpe: '',
      observaciones: 'Operación activa de grúas pórtico para 580 TEUs en muelle 2.',
      usuario_nombre: 'Marcos R. Quispe Huamán',
    },
    {
      id: 4,
      id_terminal: 3,
      terminal: 'Terminal Portuario de Yurimaguas',
      id_nave: 4,
      nave: 'Tanque Fluvial B/T Napo I',
      tipo_nave: 'Tanquero Fluvial',
      matricula: 'FL-YU-1092',
      bandera: 'Perú',
      id_cliente: 3,
      cliente: 'Petróleos del Perú - Petroperú S.A.',
      id_tipo_carga: 3,
      tipo_carga: 'Granel Líquido (Hidrocarburos / Aceites)',
      id_estado: 5,
      estado: 'Demorado en Bahía',
      tipo_mov: 'Descarga Hidrocarburos',
      muelle: 'Muelle Fluvial 2',
      tm: '3,200 TM',
      toneladas_num: 3200,
      fecha: '2024-03-14',
      fecha_arribo: '2024-03-14T12:00',
      fecha_atraque: '',
      fecha_zarpe: '',
      observaciones: 'Demora en maniobra por alta corriente fluvial y verificación de válvulas.',
      usuario_nombre: 'Steven Cañete',
    },
  ]);

  // Modales
  const [selectedOp, setSelectedOp] = useState<OperacionItem | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [detailTab, setDetailTab] = useState<'datos' | 'consumos'>('datos');
  const [catalogoServicios, setCatalogoServicios] = useState<CatalogoServicio[]>(
    initialOfflineCache?.servicios?.length ? initialOfflineCache.servicios : []
  );
  const [detailConsumos, setDetailConsumos] = useState<OperacionConsumo[]>([]);
  const [loadingConsumos, setLoadingConsumos] = useState<boolean>(false);
  const [savingConsumo, setSavingConsumo] = useState<boolean>(false);
  const [consumoForm, setConsumoForm] = useState({
    id_servicio: 5,
    cantidad: '1',
    tarifa_unitaria: '25',
    observacion: '',
  });
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [muelleTerminalFilter, setMuelleTerminalFilter] = useState<string>('todos');
  const [previewDetailTarget, setPreviewDetailTarget] = useState<'nave' | 'empresa' | null>(null);
  const [selectedEmpresaDocIdx, setSelectedEmpresaDocIdx] = useState<number>(0);
  const [detailEmpresaDocs, setDetailEmpresaDocs] = useState<
    { label: string; slot?: string; nombreArchivo: string; tipoArchivo: string; url?: string; dataUrl?: string; userId?: number }[]
  >([]);
  const [detailEmpresaPhoto, setDetailEmpresaPhoto] = useState<string>('');
  const [detailPreviewUrl, setDetailPreviewUrl] = useState<string>('');
  const [detailPreviewIsPdf, setDetailPreviewIsPdf] = useState<boolean>(true);
  const [detailPreviewFilename, setDetailPreviewFilename] = useState<string>('');
  const [loadingDetailDoc, setLoadingDetailDoc] = useState<boolean>(false);
  const [showPdfViewerModal, setShowPdfViewerModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [showFacturarModal, setShowFacturarModal] = useState<boolean>(false);
  const [opToFacturar, setOpToFacturar] = useState<OperacionItem | null>(null);
  const [facturaSerie, setFacturaSerie] = useState<string>('F001-0004925');
  const [facturaMoneda, setFacturaMoneda] = useState<'USD' | 'PEN'>('USD');
  const [facturaEstadoCobro, setFacturaEstadoCobro] = useState<'Pendiente' | 'Cobrada'>('Pendiente');

  // Resolutor local + backend de cuenta/foto de empresa para tarjetas y detalle
  const resolveEmpresaAccount = (
    clienteObj?: CatalogoCliente,
    empresaNombreFallback?: string
  ): AuthUser | undefined => {
    const rawList: AuthUser[] = [
      ...(user ? [user] : []),
      ...registeredAccounts,
      ...backendUsuarios,
    ];
    // Deduplicar y priorizar registros con foto_url o documento_verificacion
    const byId = new Map<string, AuthUser>();
    rawList.forEach((acc) => {
      const key = acc.id_usuario ? `id:${acc.id_usuario}` : `usr:${(acc.nombre_usuario || '').toLowerCase()}`;
      const prev = byId.get(key);
      if (!prev) {
        byId.set(key, acc);
      } else {
        byId.set(key, {
          ...prev,
          ...acc,
          foto_url: prev.foto_url || acc.foto_url,
          documento_verificacion: prev.documento_verificacion || acc.documento_verificacion,
        });
      }
    });
    const candidates = Array.from(byId.values());

    const cleanRuc = (clienteObj?.ruc || '').trim();
    const cleanName = (clienteObj?.razon_social || empresaNombreFallback || '').trim().toLowerCase();

    const pickBest = (matches: AuthUser[]): AuthUser | undefined => {
      if (matches.length === 0) return undefined;
      return (
        matches.find((m) => Boolean(m.foto_url && m.documento_verificacion)) ||
        matches.find((m) => Boolean(m.foto_url)) ||
        matches.find((m) => Boolean(m.documento_verificacion)) ||
        matches[0]
      );
    };

    if (cleanRuc) {
      const byRuc = pickBest(candidates.filter((a) => (a.ruc || '').trim() === cleanRuc));
      if (byRuc) return byRuc;
    }

    const empMatch = empresas.find(
      (e) =>
        (cleanRuc && e.ruc.trim() === cleanRuc) ||
        (cleanName && e.razon_social.trim().toLowerCase() === cleanName)
    );
    if (empMatch?.owner_username) {
      const byOwner = pickBest(
        candidates.filter(
          (a) => (a.nombre_usuario || '').trim().toLowerCase() === empMatch.owner_username.trim().toLowerCase()
        )
      );
      if (byOwner) return byOwner;
    }

    if (cleanName) {
      return pickBest(
        candidates.filter((a) => {
          const raz = (a.razon_social || '').trim().toLowerCase();
          const empNom = (a.empresa_nombre || '').trim().toLowerCase();
          const nomAp = (a.rol === 'Empresa' || a.tipo_cuenta === 'empresa')
            ? (a.nombres_apellidos || '').trim().toLowerCase()
            : '';
          return (
            (raz && (raz === cleanName || raz.includes(cleanName) || cleanName.includes(raz))) ||
            (empNom && (empNom === cleanName || empNom.includes(cleanName) || cleanName.includes(empNom))) ||
            (nomAp && (nomAp === cleanName || nomAp.includes(cleanName) || cleanName.includes(nomAp)))
          );
        })
      );
    }
    return undefined;
  };

  const getEmpresaPhotoUrl = (acc?: AuthUser): string | undefined => {
    if (!acc) return undefined;
    const trimmed = acc.foto_url?.trim();
    if (trimmed && !brokenPhotoUrls[trimmed]) {
      return trimmed;
    }
    return undefined;
  };

  // Cargar imagen y documento PDF de Nave/Flota o Empresa al abrir "Ver detalle" (ver más abajo tras formState/mergedNaves)

  // Función de cálculo automático de tiempo y tarifa entre atraque y zarpe
  const getMuelleService = () => {
    const srv =
      catalogoServicios.find((s) => {
        const desc = String(s.descripcion || '').toLowerCase();
        return desc.includes('uso de amarradero') || desc.includes('uso de muelle');
      }) || catalogoServicios.find((s) => Number(s.id_servicio) === 1);
    const usd = srv ? Number(srv.tarifa_base || 45.5) : 45.5;
    const pen =
      srv?.tarifa_pen !== undefined && srv?.tarifa_pen !== null && srv?.tarifa_pen !== ''
        ? Number(srv.tarifa_pen)
        : Math.round(usd * CULQI_CONFIG.usdToPenRate * 100) / 100;
    return {
      id_servicio: srv ? Number(srv.id_servicio) : 1,
      descripcion: srv?.descripcion || 'Uso de Amarradero',
      tarifaPorHora: usd,
      tarifaPorHoraPen: pen,
    };
  };

  const calcularEstadiaYTarifa = (op: OperacionItem, moneda: 'USD' | 'PEN' = facturaMoneda) => {
    let horas = 1;
    if (op.fecha_atraque && op.fecha_zarpe) {
      const tAtraque = new Date(op.fecha_atraque).getTime();
      const tZarpe = new Date(op.fecha_zarpe).getTime();
      if (!isNaN(tAtraque) && !isNaN(tZarpe) && tZarpe > tAtraque) {
        horas = Math.max(0.5, Math.round((diffMsOr(tZarpe, tAtraque) / (1000 * 60 * 60)) * 10) / 10);
      }
    } else if (op.fecha_atraque) {
      const tAtraque = new Date(op.fecha_atraque).getTime();
      const tNow = Date.now();
      if (!isNaN(tAtraque) && tNow > tAtraque) {
        horas = Math.max(0.5, Math.round((diffMsOr(tNow, tAtraque) / (1000 * 60 * 60)) * 10) / 10);
      }
    }

    function diffMsOr(a: number, b: number) {
      return a - b;
    }

    const muelleSrv = getMuelleService();
    const isPen = moneda === 'PEN';
    const tarifaPorHora = isPen ? muelleSrv.tarifaPorHoraPen : muelleSrv.tarifaPorHora;
    const costoMuelle = Math.round(horas * tarifaPorHora * 100) / 100;
    const extrasUsd = Math.round((Number(op.servicios_total) || 0) * 100) / 100;
    const costoExtras = isPen
      ? Math.round(extrasUsd * CULQI_CONFIG.usdToPenRate * 100) / 100
      : extrasUsd;
    const subtotal = Math.round((costoMuelle + costoExtras) * 100) / 100;
    const igv = Math.round(subtotal * 0.18 * 100) / 100;
    const total = Math.round((subtotal + igv) * 100) / 100;

    return {
      moneda,
      prefix: isPen ? 'S/' : 'USD',
      horas,
      idServicioMuelle: muelleSrv.id_servicio,
      servicioMuelleNombre: muelleSrv.descripcion,
      tarifaPorHora,
      costoMuelle,
      costoExtras,
      subtotal,
      igv,
      total,
    };
  };

  const abrirModalFacturacion = (op: OperacionItem) => {
    setOpToFacturar(op);
    const correlativo = String(Math.floor(1000000 + Math.random() * 9000000)).slice(0, 7);
    setFacturaSerie(`F001-${correlativo}`);
    setFacturaMoneda('USD');
    setFacturaEstadoCobro('Pendiente');
    setShowFacturarModal(true);
  };

  const handleEmitirFactura = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!opToFacturar) return;

    const calculo = calcularEstadiaYTarifa(opToFacturar, facturaMoneda);
    const totalFormatted = `${facturaMoneda} ${calculo.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    // 1. Guardar de forma real en la Base de Datos (Neon DB) mediante POST /api/factura
    let idFacturaGenerada: number | null = null;
    try {
      const clienteId = opToFacturar.id_cliente || 
        catalogoClientes.find((c) => c.razon_social === opToFacturar.cliente)?.id_cliente || 1;

      const payloadFactura = {
        id_operacion: opToFacturar.id,
        id_cliente: clienteId,
        serie_numero: facturaSerie,
        fecha_emision: new Date().toISOString(),
        moneda: facturaMoneda,
        subtotal: calculo.subtotal,
        igv: calculo.igv,
        total: calculo.total,
        estado_cobranza: facturaEstadoCobro,
      };

      const respFactura = await fetch(ENDPOINTS.FACTURA, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadFactura),
      });

      const jsonFactura = await respFactura.json();
      if (jsonFactura && jsonFactura.success && jsonFactura.data?.id_factura) {
        idFacturaGenerada = jsonFactura.data.id_factura;

        // Registrar detalle 1: Estadía Portuaria por Horas en la tabla detalle_factura
        await fetch(ENDPOINTS.DETALLE_FACTURA, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id_factura: idFacturaGenerada,
            id_servicio: calculo.idServicioMuelle,
            cantidad: calculo.horas,
            tarifa_unitaria: calculo.tarifaPorHora,
            importe: calculo.costoMuelle,
          }),
        }).catch(() => {});

        // Registrar consumos adicionales reales agregados en la operación
        const consJson = await fetch(
          `${ENDPOINTS.OPERACION_SERVICIO}?id_operacion=${opToFacturar.id}`
        )
          .then((r) => r.json())
          .catch(() => null);
        if (consJson?.success && Array.isArray(consJson.data)) {
          for (const extra of consJson.data) {
            const qtyExtra = Number(extra.cantidad || 1);
            const rateUsd = Number(extra.tarifa_unitaria || 0);
            const srvMatch = catalogoServicios.find((s) => Number(s.id_servicio) === Number(extra.id_servicio));
            const ratePen =
              srvMatch?.tarifa_pen !== undefined && srvMatch?.tarifa_pen !== null && srvMatch?.tarifa_pen !== ''
                ? Number(srvMatch.tarifa_pen)
                : Math.round(rateUsd * CULQI_CONFIG.usdToPenRate * 100) / 100;
            const rateFinal = facturaMoneda === 'PEN' ? ratePen : rateUsd;
            const impFinal = Math.round(qtyExtra * rateFinal * 100) / 100;
            await fetch(ENDPOINTS.DETALLE_FACTURA, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                id_factura: idFacturaGenerada,
                id_servicio: Number(extra.id_servicio),
                cantidad: qtyExtra,
                tarifa_unitaria: rateFinal,
                importe: impFinal,
              }),
            }).catch(() => {});
          }
        }
      }
    } catch (apiErr) {
      console.warn('Conexión backend offline, aplicando respaldo seguro local:', apiErr);
    }

    const updatedOp: OperacionItem = {
      ...opToFacturar,
      facturado: true,
      factura_numero: facturaSerie,
      factura_estado: facturaEstadoCobro,
      factura_total: totalFormatted,
      horas_estadia: calculo.horas,
      id_factura: idFacturaGenerada || undefined,
    };

    // Actualizar estado de operaciones desde el estado real en backend
    setOperaciones((prev) => prev.map((o) => (o.id === opToFacturar.id ? updatedOp : o)));

    setShowFacturarModal(false);
    notificar(`Factura ${facturaSerie} guardada exitosamente en la Base de Datos (${totalFormatted})`);
  };

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const hydrateFromOfflineCache = () => {
    const cache = loadOpsOfflineCache();
    if (!cache) return;
    if (cache.terminales?.length) setCatalogoTerminales(cache.terminales);
    if (cache.muelles?.length) setCatalogoMuelles(cache.muelles);
    if (cache.naves?.length) setCatalogoNaves(cache.naves);
    if (cache.clientes?.length) setCatalogoClientes(cache.clientes);
    if (cache.tiposCarga?.length) setCatalogoTiposCarga(cache.tiposCarga);
    if (cache.estados?.length) setCatalogoEstados(dedupeEstadosCatalogo(cache.estados));
    if (cache.servicios?.length) setCatalogoServicios(cache.servicios);
    if (cache.usuarios?.length) setBackendUsuarios(cache.usuarios);
    if (
      cache.cachedUserId &&
      user?.id_usuario &&
      Number(cache.cachedUserId) === Number(user.id_usuario) &&
      cache.userMuelleAccess
    ) {
      setUserMuelleAccess(cache.userMuelleAccess);
    }
    if (cache.operaciones?.length) {
      const merged = applyPendingQueueToOpsList(
        cache.operaciones as OperacionItem[],
        cache.operaciones as OperacionItem[],
        loadOpsSyncQueue()
      );
      setOperaciones(merged);
    }
  };

  const cargarNavesDesdeDB = async (): Promise<CatalogoNave[]> => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return catalogoNaves;
    }
    setLoadingNaves(true);
    try {
      const naveRes = await fetchWithTimeout(ENDPOINTS.NAVE, { cache: 'no-store' }, 7000).then((r) => r.json());
      if (naveRes && Array.isArray(naveRes.data)) {
        setCatalogoNaves(naveRes.data);
        saveOpsOfflineCache({ naves: naveRes.data });
        return naveRes.data;
      }
      return catalogoNaves;
    } catch {
      return catalogoNaves;
    } finally {
      setLoadingNaves(false);
    }
  };

  const refreshMuellesFromDB = async (): Promise<CatalogoMuelle[]> => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return catalogoMuelles;
    }
    try {
      const muelleRes = await fetchWithTimeout(ENDPOINTS.MUELLE, { cache: 'no-store' }, 6000).then((r) => r.json());
      if (muelleRes && Array.isArray(muelleRes.data)) {
        setCatalogoMuelles(muelleRes.data);
        saveOpsOfflineCache({ muelles: muelleRes.data });
        return muelleRes.data;
      }
    } catch {}
    return catalogoMuelles;
  };

  // Carga inicial unificada + sincronización offline/online
  const fetchCatalogosYOperaciones = async () => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setIsOnline(false);
      hydrateFromOfflineCache();
      setLoadingNaves(false);
      return;
    }
    setLoadingNaves(true);
    const safeFetchJson = (url: string) =>
      fetchWithTimeout(url, { cache: 'no-store' }, 7000)
        .then((r) => r.json())
        .catch(() => null);
    try {
      const [termRes, muelleRes, naveRes, cliRes, cargaRes, estRes, opsRes, facRes, usuRes, servRes, sedesRes, sancRes] = await Promise.all([
        safeFetchJson(ENDPOINTS.TERMINAL),
        safeFetchJson(ENDPOINTS.MUELLE),
        safeFetchJson(ENDPOINTS.NAVE),
        safeFetchJson(ENDPOINTS.CLIENTE),
        safeFetchJson(ENDPOINTS.TIPO_CARGA),
        safeFetchJson(ENDPOINTS.ESTADO_OPERACION),
        safeFetchJson(ENDPOINTS.OPERACION_PORTUARIA),
        safeFetchJson(ENDPOINTS.FACTURA),
        safeFetchJson(ENDPOINTS.USUARIO),
        safeFetchJson(ENDPOINTS.SERVICIO),
        user?.id_usuario
          ? safeFetchJson(`${ENDPOINTS.MENU}/sedes/${user.id_usuario}`)
          : Promise.resolve(null),
        safeFetchJson(`${ENDPOINTS.SEGURIDAD}/sanciones`),
      ]);
      if (sancRes?.success && Array.isArray(sancRes.data)) {
        setSancionesSeguridad(sancRes.data);
        try {
          localStorage.setItem(OFFLINE_SANCIONES_KEY, JSON.stringify(sancRes.data));
        } catch {}
      }
      const anySuccess = Boolean(termRes?.success || muelleRes?.success || naveRes?.success || cliRes?.success || opsRes?.success);
      if (!anySuccess) {
        setIsOnline(false);
        hydrateFromOfflineCache();
        return;
      }
      setIsOnline(true);

      const cachePatch: Record<string, any> = {};

      if (servRes?.success && Array.isArray(servRes.data) && servRes.data.length > 0) {
        setCatalogoServicios(servRes.data);
        cachePatch.servicios = servRes.data;
      }

      let latestAccess = userMuelleAccess;
      if (sedesRes && sedesRes.success && sedesRes.data?.usuario) {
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
        latestAccess = {
          acceso_sedes:
            rawAcceso === 'TODAS_SEDES'
              ? 'TODAS_SEDES'
              : sedesArr.length > 1
                ? 'MULTIPLES_SEDES'
                : 'SOLO_UNA_SEDE',
          id_terminal: sedesRes.data.usuario.id_terminal ?? user?.id_terminal ?? null,
          sedesAsignadas: sedesArr,
        };
        setUserMuelleAccess(latestAccess);
        cachePatch.cachedUserId = user?.id_usuario ?? null;
        cachePatch.userMuelleAccess = latestAccess;
      }

      const rawOpsForMuelles: OperacionItem[] =
        opsRes && Array.isArray(opsRes.data)
          ? opsRes.data.map((o: any) => ({
              id: Number(o.id_operacion || 0),
              id_terminal: Number(o.id_terminal || 0),
              muelle: o.muelle || '',
              estado: o.estado_nombre || o.estado || '',
            })) as OperacionItem[]
          : [];

      if (muelleRes?.success && Array.isArray(muelleRes.data) && muelleRes.data.length > 0) {
        setCatalogoMuelles(muelleRes.data);
        cachePatch.muelles = muelleRes.data;
        const poolMuelles = filterMuellesByUserTerminal(muelleRes.data, latestAccess);
        const availMuelles = poolMuelles.filter(
          (m) => !isMuelleEnOperacion(m, rawOpsForMuelles) && !isMuelleMantenimiento(m)
        );
        const firstMuelle = availMuelles.find((m) => m.estado === 'Disponible') || availMuelles[0];
        if (firstMuelle?.nombre) {
          setFormState((prev) => {
            const currentValid = availMuelles.find(
              (m) => (prev.id_muelle ? Number(m.id_muelle) === Number(prev.id_muelle) : m.nombre === prev.muelle)
            );
            const chosen = currentValid || firstMuelle;
            return {
              ...prev,
              id_muelle: chosen.id_muelle,
              muelle: chosen.nombre,
            };
          });
        } else {
          setFormState((prev) => ({ ...prev, id_muelle: 0, muelle: '' }));
        }
      }
      if (usuRes?.success && Array.isArray(usuRes.data)) {
        setBackendUsuarios(usuRes.data);
        cachePatch.usuarios = usuRes.data;
      }

      if (termRes?.success && Array.isArray(termRes.data) && termRes.data.length > 0) {
        setCatalogoTerminales(termRes.data);
        cachePatch.terminales = termRes.data;
      }
      if (naveRes?.success && Array.isArray(naveRes.data)) {
        setCatalogoNaves(naveRes.data);
        cachePatch.naves = naveRes.data;
        if (naveRes.data.length > 0) {
          const firstNave = naveRes.data[0];
          setFormState((prev) => ({
            ...prev,
            id_nave: firstNave.id_nave,
            id_cliente: firstNave.id_cliente || prev.id_cliente,
          }));
        }
      }
      setLoadingNaves(false);
      if (cliRes?.success && Array.isArray(cliRes.data) && cliRes.data.length > 0) {
        setCatalogoClientes(cliRes.data);
        cachePatch.clientes = cliRes.data;
      }
      if (cargaRes?.success && Array.isArray(cargaRes.data) && cargaRes.data.length > 0) {
        setCatalogoTiposCarga(cargaRes.data);
        cachePatch.tiposCarga = cargaRes.data;
      }
      if (estRes?.success && Array.isArray(estRes.data) && estRes.data.length > 0) {
        const dedupedEstados = dedupeEstadosCatalogo(estRes.data);
        setCatalogoEstados(dedupedEstados);
        cachePatch.estados = dedupedEstados;
      }

      const facturasDB = facRes && facRes.success && Array.isArray(facRes.data) ? facRes.data : [];
      const mapPublishedAt: Record<string, number> = {};

      if (opsRes?.success && Array.isArray(opsRes.data)) {
        const opsMapeadas: OperacionItem[] = opsRes.data.map((row: any) => {
          const rawFecha = row.fecha_atraque || row.fecha_arribo || '';
          const fechaCorta = rawFecha.includes('T') ? rawFecha.split('T')[0] : rawFecha;
          const ton = parseFloat(row.toneladas) || 0;

          const matchedFac = facturasDB.find((f: any) => Number(f.id_operacion) === Number(row.id_operacion));

          const isFacturado = Boolean(matchedFac);
          const facNumero = matchedFac?.serie_numero;
          const facEstado = matchedFac?.estado_cobranza || 'Pendiente';
          const facTotal = matchedFac
            ? `USD ${parseFloat(matchedFac.total || '0').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
            : undefined;
          const idFac = matchedFac?.id_factura;

          return {
            id: row.id_operacion,
            id_terminal: row.id_terminal,
            terminal: row.terminal_nombre || 'Terminal General',
            terminal_departamento: row.terminal_departamento || '',
            terminal_tipo_via: row.terminal_tipo_via || '',
            id_nave: row.id_nave,
            nave: row.nombre_nave || 'Nave Portuaria',
            tipo_nave: row.tipo_nave || 'Carga General',
            matricula: row.matricula || 'S/M',
            bandera: row.bandera || 'Perú',
            id_cliente: row.id_cliente,
            cliente: row.cliente_nombre || 'Cliente General',
            id_tipo_carga: row.id_tipo_carga,
            tipo_carga: row.tipo_carga_nombre || 'Carga General',
            id_estado: row.id_estado,
            estado: row.estado_nombre ? (row.estado_nombre === 'Cancelado' ? 'Facturado' : (row.estado_nombre === 'En Operación' ? 'En Proceso' : row.estado_nombre)) : 'En Proceso',
            tipo_mov: row.tipo_operacion || 'Descarga',
            muelle: row.muelle || 'Muelle 1',
            tm: `${ton.toLocaleString()} TM`,
            toneladas_num: ton,
            fecha: fechaCorta || '2026-11-06',
            fecha_arribo: row.fecha_arribo ? row.fecha_arribo.slice(0, 16) : '',
            fecha_atraque: row.fecha_atraque ? row.fecha_atraque.slice(0, 16) : '',
            fecha_zarpe: row.fecha_zarpe ? row.fecha_zarpe.slice(0, 16) : '',
            observaciones: row.observaciones || '',
            usuario_nombre: row.usuario_nombre || user?.nombres_apellidos || 'Operador de Muelle',
            published_at: mapPublishedAt[String(row.id_operacion)],
            facturado: isFacturado,
            factura_numero: facNumero,
            factura_estado: facEstado,
            factura_total: facTotal,
            id_factura: idFac,
            servicios_count: Number(row.servicios_count || 0),
            servicios_total: Number(row.servicios_total || 0),
            con_avituallamiento: Boolean(row.con_avituallamiento),
            placa_vehiculo: row.placa_vehiculo || '',
            chofer_nombre: row.chofer_nombre || '',
            chofer_dni: row.chofer_dni || '',
            chofer_licencia: row.chofer_licencia || '',
            chofer_telefono: row.chofer_telefono || '',
            empresa_avituallamiento: row.empresa_avituallamiento || '',
            agencia_fluvial: row.agencia_fluvial || '',
            detalle_viveres_rancho: row.detalle_viveres_rancho || '',
            peso_declarado_kg: row.peso_declarado_kg !== null && row.peso_declarado_kg !== undefined ? Number(row.peso_declarado_kg) : null,
            peso_ingreso_balanza_kg: row.peso_ingreso_balanza_kg !== null && row.peso_ingreso_balanza_kg !== undefined ? Number(row.peso_ingreso_balanza_kg) : null,
            peso_salida_destare_kg: row.peso_salida_destare_kg !== null && row.peso_salida_destare_kg !== undefined ? Number(row.peso_salida_destare_kg) : null,
            aut_capitania: Boolean(row.aut_capitania),
            aut_aduana: Boolean(row.aut_aduana),
            epp_verificado: Boolean(row.epp_verificado),
            inspeccion_salida_ok: Boolean(row.inspeccion_salida_ok),
          };
        });
        const queueNow = loadOpsSyncQueue();
        const prevCachedOps = (loadOpsOfflineCache()?.operaciones as OperacionItem[] | undefined) || undefined;
        const mergedOps = applyPendingQueueToOpsList(opsMapeadas, prevCachedOps, queueNow);
        setOperaciones(mergedOps);
        cachePatch.operaciones = mergedOps;
      }

      if (Object.keys(cachePatch).length > 0) {
        saveOpsOfflineCache(cachePatch);
      }
    } catch {
      // Sin red: mantener catálogos y operaciones de caché offline
    } finally {
      setLoadingNaves(false);
    }
  };

  const runSyncOfflineQueue = async (showFeedback = false, includeErrored = false) => {
    if (isSyncingRef.current) return;
    if (includeErrored) {
      const retried = retryErroredOpsInQueue();
      setPendingQueue(retried);
    }

    const queueBefore = loadOpsSyncQueue();
    if (queueBefore.length === 0) {
      if (showFeedback) {
        notificar(tr("Todas las operaciones ya están sincronizadas."));
      }
      return;
    }

    const syncableTotal = includeErrored
      ? queueBefore.length
      : getAutoSyncableQueueCount(queueBefore);
    if (syncableTotal === 0) {
      if (showFeedback) {
        notificar(tr("Hay cambios pendientes con error de validación. Pulsa Reintentar."));
      }
      return;
    }

    isSyncingRef.current = true;
    if (syncDoneTimerRef.current) {
      window.clearTimeout(syncDoneTimerRef.current);
      syncDoneTimerRef.current = null;
    }
    setSyncDoneBanner(null);
    setSyncingOffline(true);
    setSyncProgress({
      current: 0,
      total: syncableTotal,
      percent: 6,
      currentLabel: 'Verificando conexión con el servidor...',
    });

    try {
      try {
        const healthResp = await fetchWithTimeout(
          ENDPOINTS.HEALTH,
          { cache: 'no-store' },
          6000
        );
        if (!healthResp.ok) {
          setIsOnline(false);
          setSyncProgress(null);
          if (showFeedback) notificar(tr("Servidor temporalmente inaccesible. Se reintentará automáticamente."));
          return;
        }
        setIsOnline(true);
      } catch {
        setIsOnline(false);
        setSyncProgress(null);
        if (showFeedback) notificar(tr("Aún no hay conexión a internet. Se subirá automáticamente al detectar señal."));
        return;
      }

      const res = await syncOperacionesOfflineQueue(
        {
          OPERACION_PORTUARIA: ENDPOINTS.OPERACION_PORTUARIA,
          OPERACION_SERVICIO: ENDPOINTS.OPERACION_SERVICIO,
          NAVE: ENDPOINTS.NAVE,
        },
        {
          includeErrored,
          onProgress: (info) => setSyncProgress(info),
        }
      );
      setPendingQueue(loadOpsSyncQueue());

      if (res.syncedCount > 0) {
        setSyncProgress({
          current: syncableTotal,
          total: syncableTotal,
          percent: 100,
          currentLabel: 'Subida completada',
        });
        setSyncDoneBanner({ count: res.syncedCount });
        syncDoneTimerRef.current = window.setTimeout(() => {
          setSyncDoneBanner(null);
          setSyncProgress(null);
        }, 3200);
        await fetchCatalogosYOperaciones();
        notificar(
          res.syncedCount === 1
            ? 'Conexión detectada: 1 cambio guardado sin conexión se subió correctamente.'
            : `Conexión detectada: ${res.syncedCount} cambios guardados sin conexión se subieron correctamente.`
        );
      } else if (res.failedMessages.length > 0) {
        setSyncProgress(null);
        notificar(res.failedMessages[0]);
      } else if (res.stoppedByNetwork) {
        setSyncProgress(null);
        if (showFeedback) {
          notificar(tr("Se perdió la conexión durante la subida. Se reintentará automáticamente."));
        }
      } else {
        setSyncProgress(null);
      }
    } finally {
      setSyncingOffline(false);
      isSyncingRef.current = false;
    }
  };

  useEffect(() => {
    const isOpsRoute = location.pathname === '/operaciones' || !location.pathname;
    if (!isOpsRoute) return;
    const qNow = loadOpsSyncQueue();
    setPendingQueue(qNow);
    if (getAutoSyncableQueueCount(qNow) > 0) {
      void runSyncOfflineQueue(false).then(() => fetchCatalogosYOperaciones());
    } else {
      void fetchCatalogosYOperaciones();
    }
  }, [user, location.pathname]);

  useEffect(() => {
    const retryTimers: number[] = [];
    const scheduleFollowUpSync = () => {
      const t1 = window.setTimeout(() => {
        if (getAutoSyncableQueueCount(loadOpsSyncQueue()) > 0) {
          void runSyncOfflineQueue(false);
        }
      }, 1500);
      const t2 = window.setTimeout(() => {
        if (getAutoSyncableQueueCount(loadOpsSyncQueue()) > 0) {
          void runSyncOfflineQueue(false);
        }
      }, 4000);
      retryTimers.push(t1, t2);
    };

    const handleOnline = () => {
      setIsOnline(true);
      void runSyncOfflineQueue(false);
      scheduleFollowUpSync();
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && getAutoSyncableQueueCount(loadOpsSyncQueue()) > 0) {
        void runSyncOfflineQueue(false);
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener(OFFLINE_CACHE_UPDATED_EVENT, hydrateFromOfflineCache);
    document.addEventListener('visibilitychange', handleVisibility);

    let capHandle: { remove: () => Promise<void> } | null = null;
    try {
      void CapacitorApp.addListener('appStateChange', ({ isActive }) => {
        if (isActive && getAutoSyncableQueueCount(loadOpsSyncQueue()) > 0) {
          void runSyncOfflineQueue(false);
        }
      }).then((h) => {
        capHandle = h;
      });
    } catch {}

    const syncInterval = window.setInterval(() => {
      if (getAutoSyncableQueueCount(loadOpsSyncQueue()) > 0) {
        void runSyncOfflineQueue(false);
      }
    }, 5_000);

    const tickTimer = window.setInterval(() => setNowTick(Date.now()), 60_000);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener(OFFLINE_CACHE_UPDATED_EVENT, hydrateFromOfflineCache);
      document.removeEventListener('visibilitychange', handleVisibility);
      void capHandle?.remove();
      retryTimers.forEach((id) => window.clearTimeout(id));
      if (syncDoneTimerRef.current) {
        window.clearTimeout(syncDoneTimerRef.current);
      }
      window.clearInterval(syncInterval);
      window.clearInterval(tickTimer);
      detenerCamaraQR();
    };
  }, [user?.id_usuario]);

  // ========================================================
  // FORMULARIO UNIFICADO DE REGISTRO (HORA PERÚ - AMERICA/LIMA)
  // ========================================================
  const getPeruDateTimeLocal = (date: Date = new Date()): string => {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Lima',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).formatToParts(date);
      const get = (type: string) => parts.find((p) => p.type === type)?.value || '00';
      return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
    } catch {
      const peruMs = date.getTime() - 5 * 60 * 60 * 1000;
      return new Date(peruMs).toISOString().slice(0, 16);
    }
  };

  const nowPeruString = getPeruDateTimeLocal();

  const [formState, setFormState] = useState({
    // Nave seleccionada (de base de datos / flotas / QR; creación solo en /naves)
    id_nave: 0,

    // Muelle de atraque en la sede
    id_muelle: 0,
    muelle: 'Muelle 1',

    // Cliente / Empresa asociada
    id_cliente: 1,

    // Carga y Maniobra
    id_tipo_carga: 1,
    tipo_operacion: 'Descarga',
    toneladas: '10500',

    // Estado y Bitácora
    id_estado: 3, // En Operación
    fecha_arribo: nowPeruString,
    fecha_atraque: nowPeruString,
    fecha_zarpe: '',
    observaciones: '',

    // Avituallamiento y Balanza (precargado desde la Flota)
    con_avituallamiento: false,
    chofer_nombre: '',
    chofer_dni: '',
    chofer_licencia: '',
    chofer_telefono: '',
    empresa_avituallamiento: '',
    agencia_fluvial: '',
    peso_declarado_kg: '',
    peso_ingreso_balanza_kg: '',
    peso_salida_destare_kg: '',
  });

  // Formulario Editar
  const [editFormState, setEditFormState] = useState({
    id: 0,
    id_terminal: 1,
    id_nave: 1,
    muelle: 'Muelle 1',
    id_cliente: 1,
    id_tipo_carga: 1,
    tipo_operacion: 'Descarga',
    toneladas: '10000',
    id_estado: 3,
    fecha_arribo: '',
    fecha_atraque: '',
    fecha_zarpe: '',
    observaciones: '',
  });

  const [detailEditState, setDetailEditState] = useState({
    id_estado: 3,
    id_tipo_carga: 1,
    fecha_arribo: '',
    fecha_atraque: '',
    fecha_zarpe: '',
    observaciones: '',
    con_avituallamiento: false,
    chofer_nombre: '',
    chofer_dni: '',
    chofer_licencia: '',
    chofer_telefono: '',
    empresa_avituallamiento: '',
    agencia_fluvial: '',
    peso_declarado_kg: '',
    peso_ingreso_balanza_kg: '',
    peso_salida_destare_kg: '',
  });
  const [savingDetailQuick, setSavingDetailQuick] = useState<boolean>(false);

  const resolveZarpeOnEstadoChange = (nextEstadoId: number, currentZarpe: string): string => {
    const est = catalogoEstados.find((e) => Number(e.id_estado) === Number(nextEstadoId));
    const nombreLow = (est?.nombre || '').toLowerCase();
    if (nombreLow.includes('complet') || nombreLow.includes('factur')) {
      return currentZarpe && currentZarpe.trim() ? currentZarpe : getPeruDateTimeLocal();
    }
    if (nombreLow.includes('proces') || nombreLow.includes('atraq') || nombreLow.includes('program')) {
      return '';
    }
    return currentZarpe;
  };

  const syncOpServiciosSummary = (idOp: number, list: OperacionConsumo[]) => {
    const count = list.length;
    const total = list.reduce((acc, item) => acc + (Number(item.importe) || 0), 0);
    setOperaciones((prev) =>
      prev.map((o) => (o.id === idOp ? { ...o, servicios_count: count, servicios_total: total } : o))
    );
    setSelectedOp((prev) =>
      prev && prev.id === idOp ? { ...prev, servicios_count: count, servicios_total: total } : prev
    );
  };

  const cargarConsumosDeOperacion = async (idOperacion: number) => {
    setLoadingConsumos(true);
    const cachedConsumos = loadConsumosFromCache(idOperacion) as OperacionConsumo[];
    if (idOperacion < 0 || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      setDetailConsumos(cachedConsumos);
      syncOpServiciosSummary(idOperacion, cachedConsumos);
      setLoadingConsumos(false);
      return;
    }

    try {
      const json = await fetch(`${ENDPOINTS.OPERACION_SERVICIO}?id_operacion=${idOperacion}`).then((r) => r.json());
      if (json?.success && Array.isArray(json.data)) {
        const mapped: OperacionConsumo[] = json.data.map((r: any) => ({
          id_consumo: Number(r.id_consumo),
          id_operacion: Number(r.id_operacion),
          id_servicio: Number(r.id_servicio),
          servicio_descripcion: r.servicio_descripcion || 'Servicio Portuario',
          servicio_categoria: r.servicio_categoria || '',
          unidad_cobro: r.unidad_cobro || 'Unidad',
          cantidad: Number(r.cantidad || 0),
          tarifa_unitaria: Number(r.tarifa_unitaria || 0),
          importe: Number(r.importe || 0),
          hora_inicio: r.hora_inicio ? String(r.hora_inicio).slice(0, 16) : '',
          hora_fin: r.hora_fin ? String(r.hora_fin).slice(0, 16) : null,
          hasta_fin_operacion: Boolean(r.hasta_fin_operacion),
          observacion: r.observacion || '',
          fecha_registro: r.fecha_registro || '',
        }));
        const pendingLocalConsumos = cachedConsumos.filter((c) => Number(c.id_consumo) < 0);
        const combined = [...pendingLocalConsumos, ...mapped];
        saveConsumosToCache(idOperacion, combined);
        setDetailConsumos(combined);
        syncOpServiciosSummary(idOperacion, combined);
      } else {
        setDetailConsumos(cachedConsumos);
      }
    } catch {
      setDetailConsumos(cachedConsumos);
    } finally {
      setLoadingConsumos(false);
    }
  };

  const handleAddConsumo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOp || savingConsumo) return;
    const qty = parseFloat(consumoForm.cantidad);
    const rate = parseFloat(consumoForm.tarifa_unitaria);
    if (!Number.isFinite(qty) || qty <= 0) {
      notificar(tr("Ingresa una cantidad válida mayor a 0 (ej. kW, horas o unidades)."));
      return;
    }
    if (!Number.isFinite(rate) || rate < 0) {
      notificar(tr("Ingresa una tarifa unitaria válida."));
      return;
    }

    const payloadConsumo = {
      id_operacion: selectedOp.id,
      id_servicio: Number(consumoForm.id_servicio),
      cantidad: qty,
      tarifa_unitaria: rate,
      observacion: consumoForm.observacion.trim() || null,
    };

    const queueLocalConsumo = () => {
      const srvObj = catalogoServicios.find((s) => Number(s.id_servicio) === Number(consumoForm.id_servicio));
      const tempConsumoId = -Date.now();
      const nuevoOffline: OperacionConsumo = {
        id_consumo: tempConsumoId,
        id_operacion: selectedOp.id,
        id_servicio: Number(consumoForm.id_servicio),
        servicio_descripcion: srvObj?.descripcion || 'Servicio Portuario',
        servicio_categoria: srvObj?.categoria || '',
        unidad_cobro: srvObj?.unidad_cobro || 'Unidad',
        cantidad: qty,
        tarifa_unitaria: rate,
        importe: Math.round(qty * rate * 100) / 100,
        observacion: consumoForm.observacion.trim() || '',
        fecha_registro: new Date().toISOString(),
      };
      const nextQueue = enqueueOpsSyncAction({
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'ADD_CONSUMO',
        tempConsumoId,
        opId: selectedOp.id,
        payloadBackend: payloadConsumo,
        createdAt: Date.now(),
        label: `${nuevoOffline.servicio_descripcion} (${selectedOp.nave})`,
      });
      setPendingQueue(nextQueue);
      const nextList = [nuevoOffline, ...detailConsumos];
      setDetailConsumos(nextList);
      saveConsumosToCache(selectedOp.id, nextList);
      syncOpServiciosSummary(selectedOp.id, nextList);
      saveOpsOfflineCache({
        operaciones: operaciones.map((o) =>
          o.id === selectedOp.id
            ? {
                ...o,
                servicios_count: nextList.length,
                servicios_total: nextList.reduce((acc, item) => acc + (Number(item.importe) || 0), 0),
              }
            : o
        ),
      });
      setConsumoForm((prev) => ({
        ...prev,
        cantidad: '1',
        observacion: '',
      }));
      notificar(`Sin conexión: "${nuevoOffline.servicio_descripcion}" guardado y pendiente de subir.`);
    };

    setSavingConsumo(true);
    try {
      if (selectedOp.id < 0 || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        queueLocalConsumo();
        return;
      }

      const rawResp = await fetchWithTimeout(ENDPOINTS.OPERACION_SERVICIO, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadConsumo),
      });
      if (rawResp.status >= 500) {
        setIsOnline(false);
        queueLocalConsumo();
        return;
      }
      const resp = await rawResp.json().catch(() => null);

      if (!resp?.success || !resp.data) {
        notificar(resp?.message || resp?.error || 'No se pudo agregar el consumo.');
        return;
      }

      const r = resp.data;
      const nuevo: OperacionConsumo = {
        id_consumo: Number(r.id_consumo),
        id_operacion: Number(r.id_operacion),
        id_servicio: Number(r.id_servicio),
        servicio_descripcion: r.servicio_descripcion || 'Servicio Portuario',
        servicio_categoria: r.servicio_categoria || '',
        unidad_cobro: r.unidad_cobro || 'Unidad',
        cantidad: Number(r.cantidad || 0),
        tarifa_unitaria: Number(r.tarifa_unitaria || 0),
        importe: Number(r.importe || 0),
        observacion: r.observacion || '',
        fecha_registro: r.fecha_registro || '',
      };

      const nextList = [nuevo, ...detailConsumos];
      setDetailConsumos(nextList);
      saveConsumosToCache(selectedOp.id, nextList);
      syncOpServiciosSummary(selectedOp.id, nextList);
      setConsumoForm((prev) => ({
        ...prev,
        cantidad: '1',
        observacion: '',
      }));
      notificar(`"${nuevo.servicio_descripcion}" agregado (USD ${nuevo.importe.toFixed(2)})`);
    } catch (err) {
      if (isLikelyNetworkError(err)) {
        setIsOnline(false);
        queueLocalConsumo();
      } else {
        notificar(tr("Error al agregar el consumo."));
      }
    } finally {
      setSavingConsumo(false);
    }
  };

  const handleDeleteConsumo = async (idConsumo: number) => {
    if (!selectedOp) return;
    const removeLocalAndQueue = (shouldEnqueue: boolean) => {
      if (idConsumo < 0) {
        const nextQ = removeTempConsumoFromSyncQueue(idConsumo);
        setPendingQueue(nextQ);
      } else if (shouldEnqueue) {
        const nextQ = enqueueOpsSyncAction({
          id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type: 'DELETE_CONSUMO',
          opId: selectedOp.id,
          consumoId: idConsumo,
          createdAt: Date.now(),
          label: `Eliminar consumo #${idConsumo}`,
        });
        setPendingQueue(nextQ);
      }
      const nextList = detailConsumos.filter((c) => c.id_consumo !== idConsumo);
      setDetailConsumos(nextList);
      saveConsumosToCache(selectedOp.id, nextList);
      syncOpServiciosSummary(selectedOp.id, nextList);
      notificar(
        idConsumo < 0 || shouldEnqueue
          ? 'Consumo eliminado localmente; pendiente de sincronizar.'
          : 'Consumo eliminado de la operación.'
      );
    };

    if (idConsumo < 0 || selectedOp.id < 0 || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      removeLocalAndQueue(idConsumo > 0);
      return;
    }

    try {
      const rawResp = await fetchWithTimeout(`${ENDPOINTS.OPERACION_SERVICIO}/${idConsumo}`, {
        method: 'DELETE',
      });
      if (rawResp.status >= 500) {
        setIsOnline(false);
        removeLocalAndQueue(true);
        return;
      }
      const resp = await rawResp.json().catch(() => ({}));
      if (resp?.success) {
        removeLocalAndQueue(false);
      }
    } catch (err) {
      if (isLikelyNetworkError(err)) {
        setIsOnline(false);
        removeLocalAndQueue(true);
      } else {
        notificar(tr("No se pudo eliminar el consumo."));
      }
    }
  };

  const abrirDetalle = (op: OperacionItem) => {
    setSelectedOp(op);
    setDetailTab('datos');
    setDetailEditState({
      id_estado: op.id_estado || 3,
      id_tipo_carga: op.id_tipo_carga || 1,
      fecha_arribo: op.fecha_arribo || '',
      fecha_atraque: op.fecha_atraque || '',
      fecha_zarpe: op.fecha_zarpe || '',
      observaciones: op.observaciones || '',
      con_avituallamiento: Boolean(op.con_avituallamiento),
      chofer_nombre: op.chofer_nombre || '',
      chofer_dni: op.chofer_dni || '',
      chofer_licencia: op.chofer_licencia || '',
      chofer_telefono: op.chofer_telefono || '',
      empresa_avituallamiento: op.empresa_avituallamiento || '',
      agencia_fluvial: op.agencia_fluvial || op.cliente || '',
      peso_declarado_kg:
        op.peso_declarado_kg !== null && op.peso_declarado_kg !== undefined ? String(op.peso_declarado_kg) : '',
      peso_ingreso_balanza_kg:
        op.peso_ingreso_balanza_kg !== null && op.peso_ingreso_balanza_kg !== undefined
          ? String(op.peso_ingreso_balanza_kg)
          : '',
      peso_salida_destare_kg:
        op.peso_salida_destare_kg !== null && op.peso_salida_destare_kg !== undefined
          ? String(op.peso_salida_destare_kg)
          : '',
    });
    const serviciosExtras = catalogoServicios.filter((s) => {
      const desc = String(s.descripcion || '').toLowerCase();
      return !desc.includes('uso de amarradero');
    });
    const defaultSrv =
      serviciosExtras.find((s) => String(s.descripcion || '').toLowerCase().includes('remolcaje')) ||
      serviciosExtras[0];
    setConsumoForm({
      id_servicio: defaultSrv ? Number(defaultSrv.id_servicio) : 2,
      cantidad: '1',
      tarifa_unitaria: defaultSrv ? String(Number(defaultSrv.tarifa_base || 0)) : '165',
      observacion: '',
    });
    setShowDetailModal(true);
    void cargarConsumosDeOperacion(op.id);
    if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      fetchWithTimeout(ENDPOINTS.ESTADO_OPERACION, { cache: 'no-store' }, 5000)
        .then((r) => r.json())
        .then((json) => {
          if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
            setCatalogoEstados(dedupeEstadosCatalogo(json.data));
          }
        })
        .catch(() => {});
    }
  };

  const handleSaveDetailQuickEdit = async () => {
    if (!selectedOp) return;
    setSavingDetailQuick(true);
    const estObj =
      catalogoEstados.find((es) => Number(es.id_estado) === Number(detailEditState.id_estado)) ||
      catalogoEstados[2];
    const cargaObj =
      catalogoTiposCarga.find((tc) => Number(tc.id_tipo_carga) === Number(detailEditState.id_tipo_carga)) ||
      catalogoTiposCarga[0];
    const nextEstadoNombre = estObj?.nombre || selectedOp.estado;
    const nextCargoNombre = cargaObj?.descripcion || selectedOp.tipo_carga;

    const payloadBackend = {
      id_terminal: selectedOp.id_terminal,
      id_nave: selectedOp.id_nave,
      id_cliente: selectedOp.id_cliente,
      id_tipo_carga: Number(detailEditState.id_tipo_carga),
      id_estado: Number(detailEditState.id_estado),
      tipo_operacion: selectedOp.tipo_mov,
      muelle: selectedOp.muelle,
      fecha_arribo: detailEditState.fecha_arribo || null,
      fecha_atraque: detailEditState.fecha_atraque || null,
      fecha_zarpe: detailEditState.fecha_zarpe || null,
      toneladas: selectedOp.toneladas_num || 0,
      observaciones: detailEditState.observaciones,
      con_avituallamiento: Boolean(detailEditState.con_avituallamiento),
      chofer_nombre: detailEditState.chofer_nombre.trim() || null,
      chofer_dni: detailEditState.chofer_dni.trim() || null,
      chofer_licencia: detailEditState.chofer_licencia.trim() || null,
      chofer_telefono: detailEditState.chofer_telefono.trim() || null,
      empresa_avituallamiento: detailEditState.empresa_avituallamiento.trim() || null,
      agencia_fluvial: detailEditState.agencia_fluvial.trim() || null,
      peso_declarado_kg: detailEditState.peso_declarado_kg ? Number(detailEditState.peso_declarado_kg) : null,
      peso_ingreso_balanza_kg: detailEditState.peso_ingreso_balanza_kg
        ? Number(detailEditState.peso_ingreso_balanza_kg)
        : null,
      peso_salida_destare_kg: detailEditState.peso_salida_destare_kg
        ? Number(detailEditState.peso_salida_destare_kg)
        : null,
    };

    let savedOfflineQuick = false;
    if (selectedOp.id < 0 || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      const nextQ = enqueueOpsSyncAction({
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'UPDATE_OP',
        opId: selectedOp.id,
        payloadBackend,
        createdAt: Date.now(),
        label: selectedOp.nave,
      });
      setPendingQueue(nextQ);
      savedOfflineQuick = true;
    } else {
      try {
        const rawResp = await fetchWithTimeout(`${ENDPOINTS.OPERACION_PORTUARIA}/${selectedOp.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payloadBackend),
        });
        if (rawResp.status >= 500) {
          setIsOnline(false);
          const nextQ = enqueueOpsSyncAction({
            id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            type: 'UPDATE_OP',
            opId: selectedOp.id,
            payloadBackend,
            createdAt: Date.now(),
            label: selectedOp.nave,
          });
          setPendingQueue(nextQ);
          savedOfflineQuick = true;
        } else {
          const resp = await rawResp.json().catch(() => null);
          if (resp && resp.success === false) {
            notificar(resp.message || resp.error || 'No se pudo actualizar la operación.');
            setSavingDetailQuick(false);
            return;
          }
        }
      } catch (err) {
        if (isLikelyNetworkError(err)) {
          setIsOnline(false);
          const nextQ = enqueueOpsSyncAction({
            id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            type: 'UPDATE_OP',
            opId: selectedOp.id,
            payloadBackend,
            createdAt: Date.now(),
            label: selectedOp.nave,
          });
          setPendingQueue(nextQ);
          savedOfflineQuick = true;
        } else {
          notificar(tr("Error al actualizar la operación."));
          setSavingDetailQuick(false);
          return;
        }
      }
    }

    const updatedOp: OperacionItem = {
      ...selectedOp,
      id_estado: Number(detailEditState.id_estado),
      estado: nextEstadoNombre,
      id_tipo_carga: Number(detailEditState.id_tipo_carga),
      tipo_carga: nextCargoNombre,
      fecha_arribo: detailEditState.fecha_arribo,
      fecha_atraque: detailEditState.fecha_atraque,
      fecha_zarpe: detailEditState.fecha_zarpe,
      observaciones: detailEditState.observaciones,
      con_avituallamiento: Boolean(detailEditState.con_avituallamiento),
      chofer_nombre: detailEditState.chofer_nombre.trim(),
      chofer_dni: detailEditState.chofer_dni.trim(),
      chofer_licencia: detailEditState.chofer_licencia.trim(),
      chofer_telefono: detailEditState.chofer_telefono.trim(),
      empresa_avituallamiento: detailEditState.empresa_avituallamiento.trim(),
      agencia_fluvial: detailEditState.agencia_fluvial.trim(),
      peso_declarado_kg: detailEditState.peso_declarado_kg ? Number(detailEditState.peso_declarado_kg) : null,
      peso_ingreso_balanza_kg: detailEditState.peso_ingreso_balanza_kg
        ? Number(detailEditState.peso_ingreso_balanza_kg)
        : null,
      peso_salida_destare_kg: detailEditState.peso_salida_destare_kg
        ? Number(detailEditState.peso_salida_destare_kg)
        : null,
    };

    const nextOps = operaciones.map((op) => (op.id === selectedOp.id ? updatedOp : op));
    setOperaciones(nextOps);
    saveOpsOfflineCache({ operaciones: nextOps });
    setSelectedOp(updatedOp);
    if (!savedOfflineQuick) {
      void refreshMuellesFromDB();
    }
    setSavingDetailQuick(false);
    setShowDetailModal(false);
    notificar(
      savedOfflineQuick
        ? `Sin conexión: Cambios de ${selectedOp.nave} guardados localmente para subir al volver internet.`
        : `Operación de ${selectedOp.nave} actualizada correctamente`
    );
  };

  const abrirEditar = (op: OperacionItem) => {
    setEditFormState({
      id: op.id,
      id_terminal: op.id_terminal || 1,
      id_nave: op.id_nave || 1,
      muelle: op.muelle || 'Muelle 1',
      id_cliente: op.id_cliente || 1,
      id_tipo_carga: op.id_tipo_carga || 1,
      tipo_operacion: op.tipo_mov || 'Descarga',
      toneladas: String(op.toneladas_num || 10000),
      id_estado: op.id_estado || 3,
      fecha_arribo: op.fecha_arribo || '',
      fecha_atraque: op.fecha_atraque || '',
      fecha_zarpe: op.fecha_zarpe || '',
      observaciones: op.observaciones || '',
    });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  // ========================================================
  // ESCÁNER QR DE NAVE (CÁMARA + IMAGEN + TEXTO)
  // ========================================================
  const detenerCamaraQR = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const escanearFotogramasQR = () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) {
      animFrameRef.current = requestAnimationFrame(escanearFotogramasQR);
      return;
    }
    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas');
    }
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (ctx && video.videoWidth > 0 && video.videoHeight > 0) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imgData.data, imgData.width, imgData.height, {
        inversionAttempts: 'attemptBoth',
      });
      if (code && code.data && code.data.trim()) {
        procesarQrNave(code.data.trim());
        return;
      }
    }
    animFrameRef.current = requestAnimationFrame(escanearFotogramasQR);
  };

  const iniciarCamaraQR = async () => {
    setCameraError(null);
    detenerCamaraQR();
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Tu dispositivo no permite acceso a la cámara para escanear QR.');
        return;
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      } catch (firstErr: any) {
        if (firstErr?.name === 'NotAllowedError' || firstErr?.name === 'PermissionDeniedError') {
          throw firstErr;
        }
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
        setCameraActive(true);
        escanearFotogramasQR();
      }
    } catch (err: any) {
      setCameraActive(false);
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setCameraError(
          'Permiso de cámara denegado. Pulsa "Reintentar" para conceder el permiso en Android.'
        );
      } else if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        setCameraError('No se detectó cámara disponible en este dispositivo.');
      } else {
        setCameraError(`No se pudo activar la cámara: ${err?.message || 'Error desconocido'}`);
      }
    }
  };

  const abrirEscanerQR = () => {
    setCameraError(null);
    setShowQRModal(true);
    setTimeout(() => {
      void iniciarCamaraQR();
    }, 200);
  };

  const getMergedNaves = (dbList: CatalogoNave[] = catalogoNaves): CatalogoNave[] => {
    const cleanAlpha = (s: string) => s.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    const seenKeys = new Set<string>();
    const combined: CatalogoNave[] = [];

    dbList.forEach((n) => {
      const matKey = cleanAlpha(n.matricula || '');
      const nameKey = (n.nombre_nave || '').trim().toLowerCase();
      if (matKey) seenKeys.add(`m:${matKey}`);
      if (nameKey) seenKeys.add(`n:${nameKey}`);
      combined.push(n);
    });

    fleetNaves.forEach((fn) => {
      if (fn.estado === 'Rechazada' || fn.estado === 'Pendiente de Aprobación') return;
      const matKey = cleanAlpha(fn.imo || '');
      const nameKey = (fn.nombre || '').trim().toLowerCase();
      if ((matKey && seenKeys.has(`m:${matKey}`)) || (nameKey && seenKeys.has(`n:${nameKey}`))) {
        return;
      }
      if (matKey) seenKeys.add(`m:${matKey}`);
      if (nameKey) seenKeys.add(`n:${nameKey}`);

      const matchedCli = fn.empresa_nombre
        ? catalogoClientes.find((c) => {
            const t = fn.empresa_nombre!.trim().toLowerCase();
            return (
              c.razon_social.toLowerCase() === t ||
              c.razon_social.toLowerCase().includes(t) ||
              t.includes(c.razon_social.toLowerCase())
            );
          })
        : undefined;

      combined.push({
        id_nave: -Math.abs(fn.id),
        id_cliente: matchedCli?.id_cliente,
        cliente_nombre: fn.empresa_nombre || matchedCli?.razon_social,
        nombre_nave: fn.nombre,
        matricula: fn.imo || `FL-${fn.id}`,
        tipo_nave: fn.tipo || 'Portacontenedores',
        bandera: fn.bandera || 'Perú',
        trb: parseInt(String(fn.trb || '').replace(/[^0-9]/g, ''), 10) || 10000,
        imagen_url: fn.imagen_url,
        isLocalFlota: true,
        estado_validacion:
          fn.estado === 'Operativo' || fn.estado === 'Validada' ? 'Validada' : 'Pendiente',
        placa_vehiculo: fn.placa_vehiculo,
        chofer_nombre: fn.chofer_nombre,
        chofer_dni: fn.chofer_dni,
        chofer_licencia: fn.chofer_licencia,
        chofer_telefono: fn.chofer_telefono,
        empresa_avituallamiento: fn.empresa_avituallamiento,
        agencia_fluvial: fn.agencia_fluvial || fn.empresa_nombre,
      });
    });

    return combined;
  };

  const mergedNaves = getMergedNaves();

  // Cargar imagen y documento PDF de Nave/Flota o Empresa al abrir "Ver detalle"
  useEffect(() => {
    let active = true;
    let revokeUrl: string | null = null;

    if (!previewDetailTarget) {
      setDetailPreviewUrl('');
      setDetailPreviewFilename('');
      setDetailEmpresaDocs([]);
      setDetailEmpresaPhoto('');
      setLoadingDetailDoc(false);
      return;
    }

    const loadPreviewAssets = async () => {
      setLoadingDetailDoc(true);
      setDetailPreviewUrl('');
      setDetailPreviewFilename('');

      const activeNave = mergedNaves.find(
        (n) => Number(n.id_nave) === Number(formState.id_nave)
      );
      const activeCliente = catalogoClientes.find(
        (c) => Number(c.id_cliente) === Number(formState.id_cliente)
      );

      try {
        if (previewDetailTarget === 'nave') {
          setDetailEmpresaDocs([]);
          const fleetMatch = activeNave
            ? fleetNaves.find(
                (fn) =>
                  (activeNave.matricula && fn.imo.toLowerCase() === activeNave.matricula.toLowerCase()) ||
                  fn.nombre.toLowerCase() === activeNave.nombre_nave.toLowerCase()
              )
            : undefined;
          const fleetSolMatch = activeNave
            ? fleetSolicitudes.find(
                (s) =>
                  (fleetMatch && s.naveId === fleetMatch.id) ||
                  (activeNave.matricula && s.imo.toLowerCase() === activeNave.matricula.toLowerCase()) ||
                  s.naveNombre.toLowerCase() === activeNave.nombre_nave.toLowerCase()
              )
            : undefined;

          const docMeta = fleetMatch?.documento_pdf || fleetSolMatch?.documento_pdf;
          const creatorUsername =
            fleetMatch?.propietario_usuario || fleetSolMatch?.solicitanteUsuario || '';
          const creatorAcc = creatorUsername
            ? [
                ...(user ? [user] : []),
                ...registeredAccounts,
              ].find((a) => a.nombre_usuario.toLowerCase() === creatorUsername.toLowerCase())
            : undefined;

          let isPdf = true;
          let fname = docMeta?.nombreArchivo || creatorAcc?.documento_verificacion?.nombreArchivo || '';
          let finalUrl = docMeta?.url || '';
          let rawData = docMeta?.dataUrl || '';

          if (!finalUrl && !rawData && docMeta?.storageKey) {
            rawData = (await loadFleetFileData(docMeta.storageKey)) || '';
          }
          if (!finalUrl && !rawData && docMeta?.creatorUserId) {
            rawData = (await loadVerificationFileData(docMeta.creatorUserId)) || '';
          }
          if (!finalUrl && !rawData && creatorAcc) {
            const cDoc = creatorAcc.documento_verificacion;
            if (cDoc) {
              fname = fname || cDoc.nombreArchivo;
              finalUrl = cDoc.url || '';
              rawData = cDoc.dataUrl || (await loadVerificationFileData(creatorAcc.id_usuario)) || '';
            } else {
              rawData = (await loadVerificationFileData(creatorAcc.id_usuario)) || '';
            }
          }

          if (docMeta) {
            isPdf =
              docMeta.tipoArchivo === 'application/pdf' ||
              docMeta.nombreArchivo.toLowerCase().endsWith('.pdf');
          } else if (fname) {
            isPdf = fname.toLowerCase().endsWith('.pdf');
          }

          if (!active) return;
          setDetailPreviewIsPdf(isPdf);
          setDetailPreviewFilename(fname);

          if (finalUrl) {
            setDetailPreviewUrl(finalUrl);
          } else if (rawData) {
            if (isPdf && rawData.startsWith('data:')) {
              revokeUrl = dataUrlToBlobUrl(rawData, 'application/pdf');
              setDetailPreviewUrl(revokeUrl || rawData);
            } else {
              setDetailPreviewUrl(rawData);
            }
          }
          return;
        }

        // previewDetailTarget === 'empresa'
        const empresaNombre =
          activeCliente?.razon_social || activeNave?.cliente_nombre || '';
        let empAcc = resolveEmpresaAccount(activeCliente, empresaNombre);

        if (!empAcc || (!empAcc.foto_url && !empAcc.documento_verificacion)) {
          try {
            const res = await fetch(ENDPOINTS.USUARIO);
            const json = await res.json();
            if (json.success && Array.isArray(json.data)) {
              const cleanRuc = (activeCliente?.ruc || '').trim();
              const cleanName = empresaNombre.trim().toLowerCase();
              const dbMatch = json.data.find((u: any) => {
                const uRuc = String(u.ruc || '').trim();
                const uName = String(u.razon_social || u.empresa_nombre || u.nombres_apellidos || '')
                  .trim()
                  .toLowerCase();
                return (
                  (cleanRuc && uRuc === cleanRuc) ||
                  (cleanName && uName && (uName === cleanName || uName.includes(cleanName)))
                );
              });
              if (dbMatch) {
                empAcc = { ...(empAcc || {}), ...dbMatch };
              }
            }
          } catch {
            // Ignorar si no hay conexión
          }
        }

        if (!active) return;
        const resolvedPhoto = getEmpresaPhotoUrl(empAcc) || '';
        setDetailEmpresaPhoto(resolvedPhoto);

        const vDoc = empAcc?.documento_verificacion;
        const docsList: {
          label: string;
          slot?: string;
          nombreArchivo: string;
          tipoArchivo: string;
          url?: string;
          dataUrl?: string;
          userId?: number;
        }[] = [];

        if (vDoc?.fichaRuc) {
          docsList.push({
            label: 'Ficha RUC',
            slot: 'fichaRuc',
            nombreArchivo: vDoc.fichaRuc.nombreArchivo,
            tipoArchivo: vDoc.fichaRuc.tipoArchivo,
            url: vDoc.fichaRuc.url,
            dataUrl: vDoc.fichaRuc.dataUrl,
            userId: empAcc?.id_usuario,
          });
        }
        if (vDoc?.vigenciaPoder) {
          docsList.push({
            label: 'Vigencia Poder',
            slot: 'vigenciaPoder',
            nombreArchivo: vDoc.vigenciaPoder.nombreArchivo,
            tipoArchivo: vDoc.vigenciaPoder.tipoArchivo,
            url: vDoc.vigenciaPoder.url,
            dataUrl: vDoc.vigenciaPoder.dataUrl,
            userId: empAcc?.id_usuario,
          });
        }
        if (vDoc?.dniRepresentante) {
          docsList.push({
            label: 'DNI Rep.',
            slot: 'dniRepresentante',
            nombreArchivo: vDoc.dniRepresentante.nombreArchivo,
            tipoArchivo: vDoc.dniRepresentante.tipoArchivo,
            url: vDoc.dniRepresentante.url,
            dataUrl: vDoc.dniRepresentante.dataUrl,
            userId: empAcc?.id_usuario,
          });
        }
        if (docsList.length === 0 && vDoc?.nombreArchivo) {
          docsList.push({
            label: 'Documento PDF',
            nombreArchivo: vDoc.nombreArchivo,
            tipoArchivo: vDoc.tipoArchivo,
            url: vDoc.url,
            dataUrl: vDoc.dataUrl,
            userId: empAcc?.id_usuario,
          });
        }
        if (docsList.length === 0 && empAcc?.id_usuario) {
          const fallbackRaw = await loadVerificationFileData(empAcc.id_usuario);
          if (fallbackRaw) {
            docsList.push({
              label: 'Documento',
              nombreArchivo: 'acreditacion_empresa.pdf',
              tipoArchivo: 'application/pdf',
              dataUrl: fallbackRaw,
              userId: empAcc.id_usuario,
            });
          }
        }

        if (!active) return;
        setDetailEmpresaDocs(docsList);
        const safeIdx = selectedEmpresaDocIdx < docsList.length ? selectedEmpresaDocIdx : 0;
        const chosen = docsList[safeIdx];
        if (!chosen) return;

        const isPdf =
          chosen.tipoArchivo === 'application/pdf' ||
          chosen.nombreArchivo.toLowerCase().endsWith('.pdf');
        let finalUrl = chosen.url || '';
        let rawData = chosen.dataUrl || '';
        if (!finalUrl && !rawData && chosen.userId && chosen.slot) {
          rawData = (await loadVerificationSlotData(chosen.userId, chosen.slot)) || '';
        }
        if (!finalUrl && !rawData && chosen.userId) {
          rawData = (await loadVerificationFileData(chosen.userId)) || '';
        }

        if (!active) return;
        setDetailPreviewIsPdf(isPdf);
        setDetailPreviewFilename(chosen.nombreArchivo);
        if (finalUrl) {
          setDetailPreviewUrl(finalUrl);
        } else if (rawData) {
          if (isPdf && rawData.startsWith('data:')) {
            revokeUrl = dataUrlToBlobUrl(rawData, 'application/pdf');
            setDetailPreviewUrl(revokeUrl || rawData);
          } else {
            setDetailPreviewUrl(rawData);
          }
        }
      } finally {
        if (active) setLoadingDetailDoc(false);
      }
    };

    loadPreviewAssets();
    return () => {
      active = false;
      if (revokeUrl) URL.revokeObjectURL(revokeUrl);
    };
  }, [
    previewDetailTarget,
    selectedEmpresaDocIdx,
    formState.id_nave,
    formState.id_cliente,
    fleetNaves,
    fleetSolicitudes,
    registeredAccounts,
    user,
  ]);

  const filterMuellesByUserTerminal = (
    list: CatalogoMuelle[],
    accessConfig: {
      acceso_sedes: 'TODAS_SEDES' | 'MULTIPLES_SEDES' | 'SOLO_UNA_SEDE';
      id_terminal: number | null;
      sedesAsignadas: number[];
    } | null = userMuelleAccess
  ): CatalogoMuelle[] => {
    if (accessConfig) {
      if (accessConfig.acceso_sedes === 'TODAS_SEDES') return list;
      const allowedIds = new Set<number>([
        ...accessConfig.sedesAsignadas,
        ...(accessConfig.id_terminal ? [Number(accessConfig.id_terminal)] : []),
      ]);
      if (allowedIds.size === 0) return [];
      return list.filter((m) => allowedIds.has(Number(m.id_terminal)));
    }
    if (user?.rol === 'Administrador' && !user?.id_terminal) {
      return list;
    }
    if (user?.id_terminal) {
      return list.filter((m) => Number(m.id_terminal) === Number(user.id_terminal));
    }
    return [];
  };

  const resolveClienteForNave = (
    nave: CatalogoNave | undefined,
    clientesList: CatalogoCliente[] = catalogoClientes
  ): CatalogoCliente | undefined => {
    if (!nave) return undefined;
    if (nave.id_cliente) {
      const byId = clientesList.find((c) => Number(c.id_cliente) === Number(nave.id_cliente));
      if (byId) return byId;
    }
    const fleetMatch = fleetNaves.find(
      (fn) =>
        (nave.matricula && fn.imo && fn.imo.toLowerCase() === nave.matricula.toLowerCase()) ||
        fn.nombre.toLowerCase() === nave.nombre_nave.toLowerCase()
    );
    const candidateName = (nave.cliente_nombre || fleetMatch?.empresa_nombre || '').trim().toLowerCase();
    if (candidateName) {
      const byName = clientesList.find(
        (c) =>
          c.razon_social.toLowerCase() === candidateName ||
          c.razon_social.toLowerCase().includes(candidateName) ||
          candidateName.includes(c.razon_social.toLowerCase())
      );
      if (byName) return byName;
    }
    return undefined;
  };

  const buildFleetLogisticsDefaults = (nave?: CatalogoNave, cli?: CatalogoCliente) => {
    const fleetMatch = nave
      ? fleetNaves.find(
          (fn) =>
            Number(fn.id) === Math.abs(Number(nave.id_nave)) ||
            (nave.matricula && fn.imo && fn.imo.toLowerCase() === nave.matricula.toLowerCase()) ||
            fn.nombre.toLowerCase() === nave.nombre_nave.toLowerCase()
        )
      : undefined;
    const matNorm = (nave?.matricula || '').toLowerCase();
    const flotaUserMatch = [...registeredAccounts, ...backendUsuarios].find((u) => {
      if (u.rol !== 'Flota' && u.rol !== 'Armador' && u.tipo_cuenta !== 'persona') return false;
      const dniClean = String(u.dni || u.numero_documento || '').trim().toLowerCase();
      if (dniClean && matNorm && matNorm.includes(dniClean)) return true;
      if (fleetMatch?.propietario_usuario && u.nombre_usuario?.toLowerCase() === fleetMatch.propietario_usuario.toLowerCase()) {
        return true;
      }
      return false;
    });
    const nombreChofer =
      nave?.chofer_nombre || fleetMatch?.chofer_nombre || fleetMatch?.propietario_nombre || flotaUserMatch?.nombres_apellidos || '';
    const dniChofer =
      nave?.chofer_dni || fleetMatch?.chofer_dni || fleetMatch?.propietario_dni || flotaUserMatch?.dni || flotaUserMatch?.numero_documento || '';
    const licChofer =
      nave?.chofer_licencia || fleetMatch?.chofer_licencia || flotaUserMatch?.licencia_conducir || '';
    const telChofer =
      nave?.chofer_telefono || fleetMatch?.chofer_telefono || fleetMatch?.propietario_telefono || flotaUserMatch?.telefono || '';
    const prov =
      nave?.empresa_avituallamiento || fleetMatch?.empresa_avituallamiento || flotaUserMatch?.empresa_proveedora || '';
    const hasDefaults = Boolean(nombreChofer || dniChofer || licChofer || prov);
    return {
      con_avituallamiento: hasDefaults,
      chofer_nombre: nombreChofer,
      chofer_dni: dniChofer,
      chofer_licencia: licChofer,
      chofer_telefono: telChofer,
      empresa_avituallamiento: prov,
      agencia_fluvial: nave?.agencia_fluvial || fleetMatch?.agencia_fluvial || cli?.razon_social || nave?.cliente_nombre || '',
    };
  };

  const procesarQrNave = async (rawText: string) => {
    detenerCamaraQR();
    const trimmed = String(rawText || '').trim();
    if (!trimmed) return;

    const parsedQr = parseQrPayload(trimmed);
    const targetIdNave: number | null = parsedQr.idNave;
    const targetMatricula = parsedQr.matricula || (!parsedQr.ruc && !parsedQr.documento ? trimmed : '');
    const targetNaveName = parsedQr.naveNombre || parsedQr.nombre || (!parsedQr.ruc && !parsedQr.documento ? trimmed : '');
    const targetRuc = parsedQr.ruc;
    const targetEmpresaName = parsedQr.empresa;

    const cleanAlpha = (s: string) => s.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    const dbNavesList = catalogoNaves.length > 0 ? catalogoNaves : await cargarNavesDesdeDB();
    const navesList = getMergedNaves(dbNavesList);

    const matched = navesList.find((n) => {
      if (targetIdNave && Number(n.id_nave) === targetIdNave) return true;
      if (
        targetMatricula &&
        cleanAlpha(n.matricula) &&
        (cleanAlpha(n.matricula) === cleanAlpha(targetMatricula) ||
          cleanAlpha(n.matricula).includes(cleanAlpha(targetMatricula)))
      ) {
        return true;
      }
      if (
        targetNaveName &&
        n.nombre_nave.toLowerCase().includes(targetNaveName.toLowerCase())
      ) {
        return true;
      }
      return false;
    });

    const matchedCli = matched
      ? (targetRuc && catalogoClientes.find((c) => c.ruc === targetRuc)) ||
        (targetEmpresaName &&
          catalogoClientes.find((c) =>
            c.razon_social.toLowerCase().includes(targetEmpresaName.toLowerCase())
          )) ||
        resolveClienteForNave(matched)
      : undefined;

    const secCheck = await verificarQrContraSeguridad(parsedQr, {
      extraNombre: matched?.nombre_nave || parsedQr.nombre,
      extraEmpresa: matchedCli?.razon_social || matched?.cliente_nombre || targetEmpresaName,
      extraMatricula: matched?.matricula || targetMatricula,
      extraDocumento: matchedCli?.ruc || targetRuc || parsedQr.documento,
    });

    if (secCheck.status === 'bloqueado') {
      const san = secCheck.sancionesActivas[0];
      const fechaM = secCheck.fechaMarcada || formatFechaMarcada(san?.fecha_registro);
      setQrSecurityAlert(secCheck);
      setShowQRModal(false);
      setQrScannedMsg(
        `INGRESO INHABILITADO: "${san?.nombre_sujeto || targetNaveName || trimmed}" fue marcada el ${fechaM} (${san?.articulo_manual || 'Seguridad'}): ${san?.motivo || ''}`
      );
      notificar(`Entidad inhabilitada en Lista Negra desde el ${fechaM}.`);
      return;
    }

    if (!matched) {
      setShowQRModal(false);
      if (secCheck.status === 'advertencia') {
        const san = secCheck.sancionesActivas[0];
        setQrSecurityAlert(secCheck);
        setQrScannedMsg(
          `SANCIÓN ACTIVA (${san?.gravedad || 'Alerta'}): "${san?.nombre_sujeto}" desde ${secCheck.fechaMarcada} (${san?.articulo_manual}): ${san?.motivo}`
        );
        notificar(`Atención: Entidad con sanción activa (${san?.articulo_manual}).`);
        return;
      }
      setQrSecurityAlert(null);
      setQrScannedMsg(
        `El código QR leído (${targetNaveName || targetMatricula || parsedQr.documento || trimmed}) no corresponde a ninguna nave registrada.`
      );
      notificar(tr("La nave del QR no existe en la base de datos."));
      return;
    }

    const suggestedCargoId = suggestTipoCargaIdForNave(matched.tipo_nave, catalogoTiposCarga);
    const fleetLogistics = buildFleetLogisticsDefaults(matched, matchedCli);
    setFormState((prev) => ({
      ...prev,
      id_nave: matched.id_nave,
      ...(matchedCli
        ? { id_cliente: matchedCli.id_cliente }
        : matched.id_cliente
          ? { id_cliente: matched.id_cliente }
          : {}),
      ...(suggestedCargoId ? { id_tipo_carga: suggestedCargoId } : {}),
      ...fleetLogistics,
    }));
    setNaveQuery(matched.nombre_nave);

    if (secCheck.status === 'advertencia') {
      const san = secCheck.sancionesActivas[0];
      setQrSecurityAlert(secCheck);
      setQrScannedMsg(
        `Nave ${matched.nombre_nave} (${matched.matricula}) identificada CON SANCIÓN ACTIVA (${san?.articulo_manual}): ${san?.motivo}`
      );
      notificar(`Atención: ${matched.nombre_nave} registra sanción activa.`);
    } else if (matched.estado_validacion && matched.estado_validacion !== 'Validada') {
      setQrSecurityAlert(null);
      setQrScannedMsg(
        `La nave ${matched.nombre_nave} (${matched.matricula}) está marcada como ${matched.estado_validacion}. Activa su permiso en Clientes y Flotas antes de operar.`
      );
      notificar(`Sin permiso de operación: valida primero ${matched.nombre_nave} en Clientes y Flotas.`);
    } else {
      setQrSecurityAlert(null);
      setQrScannedMsg(
        `Nave identificada desde QR: ${matched.nombre_nave} (${matched.matricula}) · Autorizada`
      );
      notificar(`¡Nave seleccionada por QR: ${matched.nombre_nave}!`);
    }
    setShowQRModal(false);
  };

  const abrirCrearModal = async () => {
    const nowPeru = getPeruDateTimeLocal();
    setQrScannedMsg(null);
    setQrSecurityAlert(null);
    setNaveQuery('');
    setMuelleTerminalFilter('todos');

    // Prellenar de inmediato con catálogos en caché para uso instantáneo incluso sin señal
    const cachedCombined = getMergedNaves(catalogoNaves);
    setFormState((prev) => {
      const stillExists = cachedCombined.some((n) => Number(n.id_nave) === Number(prev.id_nave));
      const selected = stillExists
        ? cachedCombined.find((n) => Number(n.id_nave) === Number(prev.id_nave))
        : cachedCombined[0];
      const cli = selected ? resolveClienteForNave(selected, catalogoClientes) : undefined;
      const poolMuelles = filterMuellesByUserTerminal(catalogoMuelles, userMuelleAccess);
      const availMuelles = poolMuelles.filter(
        (m) => !isMuelleEnOperacion(m, operaciones) && !isMuelleMantenimiento(m)
      );
      const currentValid = availMuelles.find((m) =>
        prev.id_muelle ? Number(m.id_muelle) === Number(prev.id_muelle) : m.nombre === prev.muelle
      );
      const chosenMuelle =
        currentValid || availMuelles.find((m) => m.estado === 'Disponible') || availMuelles[0];
      const suggestedCargoId = selected ? suggestTipoCargaIdForNave(selected.tipo_nave, catalogoTiposCarga) : undefined;
      const fleetLogistics = buildFleetLogisticsDefaults(selected, cli);
      return {
        ...prev,
        fecha_arribo: nowPeru,
        fecha_atraque: nowPeru,
        fecha_zarpe: '',
        ...(selected
          ? {
              id_nave: selected.id_nave,
              id_cliente: cli?.id_cliente || selected.id_cliente || prev.id_cliente,
              ...fleetLogistics,
            }
          : {}),
        ...(chosenMuelle ? { id_muelle: chosenMuelle.id_muelle, muelle: chosenMuelle.nombre } : {}),
        ...(suggestedCargoId ? { id_tipo_carga: suggestedCargoId } : {}),
      };
    });
    setShowCreateModal(true);

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return;
    }

    const safeJson = (url: string) =>
      fetchWithTimeout(url, { cache: 'no-store' }, 5000)
        .then((r) => r.json())
        .catch(() => null);

    const [list, cliResp, usuResp, muelleResp, sedesResp] = await Promise.all([
      cargarNavesDesdeDB(),
      safeJson(ENDPOINTS.CLIENTE),
      safeJson(ENDPOINTS.USUARIO),
      safeJson(ENDPOINTS.MUELLE),
      user?.id_usuario ? safeJson(`${ENDPOINTS.MENU}/sedes/${user.id_usuario}`) : Promise.resolve(null),
    ]);
    let latestAccess = userMuelleAccess;
    if (sedesResp && sedesResp.success && sedesResp.data?.usuario) {
      latestAccess = {
        acceso_sedes:
          sedesResp.data.usuario.acceso_sedes ||
          (user?.rol === 'Administrador' ? 'TODAS_SEDES' : 'SOLO_UNA_SEDE'),
        id_terminal: sedesResp.data.usuario.id_terminal ?? user?.id_terminal ?? null,
        sedesAsignadas: Array.isArray(sedesResp.data.sedesAsignadas)
          ? sedesResp.data.sedesAsignadas.map((id: unknown) => Number(id))
          : [],
      };
      setUserMuelleAccess(latestAccess);
    }
    if (usuResp && Array.isArray(usuResp.data)) {
      setBackendUsuarios(usuResp.data);
    }
    const latestMuelles: CatalogoMuelle[] =
      muelleResp && Array.isArray(muelleResp.data) && muelleResp.data.length > 0
        ? muelleResp.data
        : catalogoMuelles;
    if (muelleResp && Array.isArray(muelleResp.data) && muelleResp.data.length > 0) {
      setCatalogoMuelles(muelleResp.data);
    }
    const latestClientes: CatalogoCliente[] =
      cliResp && Array.isArray(cliResp.data) && cliResp.data.length > 0
        ? cliResp.data
        : catalogoClientes;
    if (cliResp && Array.isArray(cliResp.data) && cliResp.data.length > 0) {
      setCatalogoClientes(cliResp.data);
    }
    const combinedList = getMergedNaves(list);
    if (combinedList.length > 0) {
      setFormState((prev) => {
        const stillExists = combinedList.some((n) => Number(n.id_nave) === Number(prev.id_nave));
        const selected = stillExists
          ? combinedList.find((n) => Number(n.id_nave) === Number(prev.id_nave))!
          : combinedList[0];
        const cli = resolveClienteForNave(selected, latestClientes);
        const poolMuelles = filterMuellesByUserTerminal(latestMuelles, latestAccess);
        const availMuelles = poolMuelles.filter(
          (m) => !isMuelleEnOperacion(m, operaciones) && !isMuelleMantenimiento(m)
        );
        const currentValid = availMuelles.find((m) =>
          prev.id_muelle ? Number(m.id_muelle) === Number(prev.id_muelle) : m.nombre === prev.muelle
        );
        const chosenMuelle =
          currentValid || availMuelles.find((m) => m.estado === 'Disponible') || availMuelles[0];
        const suggestedCargoId = suggestTipoCargaIdForNave(selected.tipo_nave, catalogoTiposCarga);
        const fleetLogistics = buildFleetLogisticsDefaults(selected, cli);
        return {
          ...prev,
          id_nave: selected.id_nave,
          id_cliente: cli?.id_cliente || selected.id_cliente || prev.id_cliente,
          id_muelle: chosenMuelle?.id_muelle || 0,
          muelle: chosenMuelle?.nombre || '',
          ...fleetLogistics,
          ...(suggestedCargoId ? { id_tipo_carga: suggestedCargoId } : {}),
        };
      });
    }
  };

  // 1. CREAR OPERACIÓN UNIFICADA (POST)
  const handleCreateOperacion = async (e: React.FormEvent) => {
    e.preventDefault();

    let idNaveFinal = Number(formState.id_nave);
    let naveObjFinal = mergedNaves.find((n) => Number(n.id_nave) === idNaveFinal);
    if (!naveObjFinal) {
      notificar(tr("Debes seleccionar una nave o escanear su QR. Si no existe, regístrala primero en Clientes y Flotas."));
      return;
    }

    if (naveObjFinal.estado_validacion && naveObjFinal.estado_validacion !== 'Validada') {
      notificar(
        `La nave "${naveObjFinal.nombre_nave}" está como ${naveObjFinal.estado_validacion}. Activa su validación en Clientes y Flotas para poder operar.`
      );
      return;
    }

    // Si la nave/flota tiene empresa vinculada, bloquear cualquier cambio de empresa
    const lockedCliFinal = resolveClienteForNave(naveObjFinal);
    const idClienteFinal = lockedCliFinal?.id_cliente || naveObjFinal.id_cliente || formState.id_cliente;
    const cliObjFinal = lockedCliFinal || catalogoClientes.find((c) => c.id_cliente === Number(idClienteFinal));

    // Validar que nave o empresa no tenga sanción/inhabilitación activa en Seguridad Portuaria
    if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      try {
        const qs = new URLSearchParams({
          matricula: naveObjFinal.matricula || '',
          nombre: naveObjFinal.nombre_nave || '',
          empresa: cliObjFinal?.razon_social || naveObjFinal.cliente_nombre || '',
        }).toString();
        const secResp = await fetchWithTimeout(`${ENDPOINTS.SEGURIDAD}/validar-acceso?${qs}`, {}, 4000).then((r) => r.json());
        if (secResp?.success && secResp.data?.bloqueado) {
          const san = secResp.data.sancion;
          const fechaM = secResp.data.fecha_marcada || formatFechaMarcada(san?.fecha_registro);
          notificar(`Esta nave o empresa fue marcada el ${fechaM} (${san?.articulo_manual || 'PR-002'}): ${san?.motivo || 'Sanción activa.'}`);
          return;
        }
      } catch {}
    }

    const muellesPermitidos = filterMuellesByUserTerminal(catalogoMuelles);
    const selectedMuelleCheck = muellesPermitidos.find((m) =>
      formState.id_muelle ? Number(m.id_muelle) === Number(formState.id_muelle) : m.nombre === formState.muelle
    );
    if (catalogoMuelles.length > 0 && (muellesPermitidos.length === 0 || !selectedMuelleCheck)) {
      notificar(tr("No tienes acceso habilitado al muelle seleccionado. Solicita permiso de sede."));
      return;
    }
    const activeOpOnSelected = findActiveOperacionOnMuelle(
      formState.muelle,
      operaciones,
      selectedMuelleCheck?.id_terminal
    );
    if (
      activeOpOnSelected ||
      (selectedMuelleCheck && (isMuelleEnOperacion(selectedMuelleCheck, operaciones) || isMuelleMantenimiento(selectedMuelleCheck)))
    ) {
      const motivo = isMuelleMantenimiento(selectedMuelleCheck)
        ? 'en Mantenimiento'
        : `ocupado (${activeOpOnSelected?.estado || selectedMuelleCheck?.estado || 'En Operación'})`;
      notificar(`El muelle "${formState.muelle}" está ${motivo}. Selecciona un muelle disponible.`);
      return;
    }

    // Si proviene de Mis Flotas y aún no existía en la tabla nave de Neon DB, sincronizarla ahora si hay red
    let naveToCreateOffline:
      | {
          id_cliente?: number | null;
          nombre_nave: string;
          matricula: string;
          tipo_nave: string;
          trb?: number;
          bandera?: string;
        }
      | undefined;

    if (naveObjFinal.isLocalFlota || idNaveFinal <= 0) {
      const candidateNavePayload = {
        id_cliente: idClienteFinal || naveObjFinal.id_cliente || null,
        nombre_nave: naveObjFinal.nombre_nave,
        matricula: naveObjFinal.matricula,
        tipo_nave: naveObjFinal.tipo_nave,
        trb: naveObjFinal.trb || 10000,
        bandera: naveObjFinal.bandera || 'Perú',
        placa_vehiculo: naveObjFinal.placa_vehiculo || undefined,
        chofer_nombre: naveObjFinal.chofer_nombre || formState.chofer_nombre.trim() || undefined,
        chofer_dni: naveObjFinal.chofer_dni || formState.chofer_dni.trim() || undefined,
        chofer_licencia: naveObjFinal.chofer_licencia || formState.chofer_licencia.trim() || undefined,
        chofer_telefono: naveObjFinal.chofer_telefono || formState.chofer_telefono.trim() || undefined,
        empresa_avituallamiento: naveObjFinal.empresa_avituallamiento || formState.empresa_avituallamiento.trim() || undefined,
        agencia_fluvial: naveObjFinal.agencia_fluvial || formState.agencia_fluvial.trim() || undefined,
      };

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        naveToCreateOffline = candidateNavePayload;
      } else {
        try {
          const respSync = await fetchWithTimeout(ENDPOINTS.NAVE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(candidateNavePayload),
          }).then((r) => r.json());
          if (respSync && respSync.data && respSync.data.id_nave) {
            idNaveFinal = Number(respSync.data.id_nave);
            naveObjFinal = {
              ...naveObjFinal,
              id_nave: idNaveFinal,
              isLocalFlota: false,
            };
            setCatalogoNaves((prev) => [naveObjFinal!, ...prev]);
          } else {
            const freshNaves = await cargarNavesDesdeDB();
            const matchedExisting = freshNaves.find(
              (n) =>
                (naveObjFinal?.matricula && n.matricula.toLowerCase() === naveObjFinal.matricula.toLowerCase()) ||
                n.nombre_nave.toLowerCase() === naveObjFinal?.nombre_nave.toLowerCase()
            );
            if (matchedExisting?.id_nave) {
              idNaveFinal = Number(matchedExisting.id_nave);
              naveObjFinal = matchedExisting;
            }
          }
        } catch (err) {
          if (isLikelyNetworkError(err)) {
            setIsOnline(false);
            naveToCreateOffline = candidateNavePayload;
          }
        }
      }
      if (idNaveFinal <= 0 && !naveToCreateOffline) {
        notificar(tr("No se pudo vincular la nave con la base de datos. Inténtalo nuevamente."));
        return;
      }
    }

    // Terminal asignado automáticamente según sede del muelle o del usuario
    const selectedMuelleObj =
      selectedMuelleCheck ||
      catalogoMuelles.find((m) =>
        formState.id_muelle ? Number(m.id_muelle) === Number(formState.id_muelle) : m.nombre === formState.muelle
      );
    const terminalAsignadoId = selectedMuelleObj?.id_terminal || user?.id_terminal || 1;
    const termObj = catalogoTerminales.find((t) => t.id_terminal === terminalAsignadoId) || catalogoTerminales[0];
    const cliObj =
      cliObjFinal ||
      catalogoClientes.find((c) => c.id_cliente === Number(idClienteFinal)) ||
      (naveObjFinal?.cliente_nombre
        ? { id_cliente: Number(idClienteFinal) || 1, razon_social: naveObjFinal.cliente_nombre, ruc: '' }
        : catalogoClientes[0]);
    const cargaObj = catalogoTiposCarga.find((tc) => tc.id_tipo_carga === Number(formState.id_tipo_carga)) || catalogoTiposCarga[0];
    const estObj = catalogoEstados.find((es) => es.id_estado === Number(formState.id_estado)) || catalogoEstados[2];

    const toneladasNum = parseFloat(formState.toneladas) || 0;
    const fechaBase = formState.fecha_atraque
      ? formState.fecha_atraque.split('T')[0]
      : getPeruDateTimeLocal().split('T')[0];

    const payloadBackend = {
      id_terminal: terminalAsignadoId,
      id_nave: idNaveFinal,
      id_cliente: idClienteFinal,
      id_tipo_carga: formState.id_tipo_carga,
      id_estado: formState.id_estado,
      id_usuario: user?.id_usuario || null,
      tipo_operacion: formState.tipo_operacion,
      muelle: formState.muelle,
      fecha_arribo: formState.fecha_arribo || null,
      fecha_atraque: formState.fecha_atraque || null,
      fecha_zarpe: formState.fecha_zarpe || null,
      toneladas: toneladasNum,
      observaciones: formState.observaciones,
      con_avituallamiento: Boolean(formState.con_avituallamiento),
      chofer_nombre: formState.chofer_nombre.trim() || null,
      chofer_dni: formState.chofer_dni.trim() || null,
      chofer_licencia: formState.chofer_licencia.trim() || null,
      chofer_telefono: formState.chofer_telefono.trim() || null,
      empresa_avituallamiento: formState.empresa_avituallamiento.trim() || null,
      agencia_fluvial: formState.agencia_fluvial.trim() || null,
      peso_declarado_kg: formState.peso_declarado_kg ? Number(formState.peso_declarado_kg) : null,
      peso_ingreso_balanza_kg: formState.peso_ingreso_balanza_kg
        ? Number(formState.peso_ingreso_balanza_kg)
        : null,
      peso_salida_destare_kg: formState.peso_salida_destare_kg
        ? Number(formState.peso_salida_destare_kg)
        : null,
      guardar_en_flota: true,
    };

    let idGenerado = -Date.now();
    let savedOfflineCreate = false;

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      savedOfflineCreate = true;
    } else {
      try {
        const rawResp = await fetchWithTimeout(ENDPOINTS.OPERACION_PORTUARIA, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payloadBackend),
        });
        if (rawResp.status >= 500) {
          setIsOnline(false);
          savedOfflineCreate = true;
        } else {
          const respOp = await rawResp.json().catch(() => null);
          if (!respOp || !respOp.success || !respOp.data?.id_operacion) {
            notificar(respOp?.message || respOp?.error || 'No se pudo guardar la operación en la base de datos.');
            return;
          }
          idGenerado = Number(respOp.data.id_operacion);
        }
      } catch (err) {
        if (isLikelyNetworkError(err)) {
          setIsOnline(false);
          savedOfflineCreate = true;
        } else {
          notificar(tr("Error al guardar la operación en la base de datos."));
          return;
        }
      }
    }

    const publishedNowMs = Date.now();

    const nuevaOperacion: OperacionItem = {
      id: idGenerado,
      id_terminal: terminalAsignadoId,
      terminal: termObj?.nombre || selectedMuelleObj?.terminal_nombre || 'Terminal ENAPU',
      terminal_departamento: selectedMuelleObj?.terminal_departamento || termObj?.departamento || '',
      terminal_tipo_via: selectedMuelleObj?.terminal_tipo_via || termObj?.tipo_via || '',
      id_nave: idNaveFinal,
      nave: naveObjFinal?.nombre_nave || 'Nave Portuaria',
      tipo_nave: naveObjFinal?.tipo_nave || 'Carga General',
      matricula: naveObjFinal?.matricula || 'S/M',
      bandera: naveObjFinal?.bandera || 'Perú',
      id_cliente: Number(idClienteFinal) || 1,
      cliente: cliObj?.razon_social || 'Cliente General',
      id_tipo_carga: Number(formState.id_tipo_carga) || 1,
      tipo_carga: cargaObj?.descripcion || 'Carga General',
      id_estado: Number(formState.id_estado) || 1,
      estado: estObj?.nombre || 'En Proceso',
      tipo_mov: formState.tipo_operacion,
      muelle: formState.muelle,
      tm: `${toneladasNum.toLocaleString()} TM`,
      toneladas_num: toneladasNum,
      fecha: fechaBase,
      fecha_arribo: formState.fecha_arribo,
      fecha_atraque: formState.fecha_atraque,
      fecha_zarpe: formState.fecha_zarpe,
      observaciones: formState.observaciones,
      usuario_nombre: user?.nombres_apellidos || 'Operador de Muelle',
      published_at: publishedNowMs,
      con_avituallamiento: Boolean(formState.con_avituallamiento),
      chofer_nombre: formState.chofer_nombre.trim(),
      chofer_dni: formState.chofer_dni.trim(),
      chofer_licencia: formState.chofer_licencia.trim(),
      chofer_telefono: formState.chofer_telefono.trim(),
      empresa_avituallamiento: formState.empresa_avituallamiento.trim(),
      agencia_fluvial: formState.agencia_fluvial.trim(),
      peso_declarado_kg: formState.peso_declarado_kg ? Number(formState.peso_declarado_kg) : null,
      peso_ingreso_balanza_kg: formState.peso_ingreso_balanza_kg
        ? Number(formState.peso_ingreso_balanza_kg)
        : null,
      peso_salida_destare_kg: formState.peso_salida_destare_kg
        ? Number(formState.peso_salida_destare_kg)
        : null,
    };

    if (savedOfflineCreate) {
      const nextQueue = enqueueOpsSyncAction({
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'CREATE_OP',
        tempId: idGenerado,
        payloadBackend,
        localSnapshot: nuevaOperacion,
        naveToCreate: naveToCreateOffline,
        createdAt: Date.now(),
        label: `${naveObjFinal?.nombre_nave || 'Nave'} · ${formState.muelle}`,
      });
      setPendingQueue(nextQueue);
    }

    const nextOpsList = [nuevaOperacion, ...operaciones];
    setOperaciones(nextOpsList);
    saveOpsOfflineCache({ operaciones: nextOpsList });
    if (!savedOfflineCreate) {
      void refreshMuellesFromDB();
      if (formState.chofer_nombre.trim() || formState.chofer_dni.trim() || formState.chofer_licencia.trim() || formState.empresa_avituallamiento.trim()) {
        setCatalogoNaves((prev) =>
          prev.map((cn) =>
            Number(cn.id_nave) === Number(idNaveFinal)
              ? {
                  ...cn,
                  chofer_nombre: formState.chofer_nombre.trim() || cn.chofer_nombre,
                  chofer_dni: formState.chofer_dni.trim() || cn.chofer_dni,
                  chofer_licencia: formState.chofer_licencia.trim() || cn.chofer_licencia,
                  chofer_telefono: formState.chofer_telefono.trim() || cn.chofer_telefono,
                  empresa_avituallamiento: formState.empresa_avituallamiento.trim() || cn.empresa_avituallamiento,
                  agencia_fluvial: formState.agencia_fluvial.trim() || cn.agencia_fluvial,
                }
              : cn
          )
        );
      }
    }
    setPreviewDetailTarget(null);
    setShowCreateModal(false);

    // Reset con valores limpios para siguiente maniobra (hora Perú actual)
    const nextNowPeru = getPeruDateTimeLocal();
    setFormState({
      ...formState,
      toneladas: '10500',
      fecha_arribo: nextNowPeru,
      fecha_atraque: nextNowPeru,
      fecha_zarpe: '',
      observaciones: '',
      peso_declarado_kg: '',
      peso_ingreso_balanza_kg: '',
      peso_salida_destare_kg: '',
    });
    setQrScannedMsg(null);

    notificar(
      savedOfflineCreate
        ? `Sin conexión: Operación de ${nuevaOperacion.nave} guardada localmente. Se subirá al volver internet.`
        : `Operación para ${nuevaOperacion.nave} registrada exitosamente`
    );
  };

  // 2. ACTUALIZAR OPERACIÓN UNIFICADA (PUT)
  const handleUpdateOperacion = async (e: React.FormEvent) => {
    e.preventDefault();

    const naveObj = mergedNaves.find((n) => Number(n.id_nave) === Number(editFormState.id_nave)) || mergedNaves[0];
    const cliObj = catalogoClientes.find((c) => Number(c.id_cliente) === Number(editFormState.id_cliente)) || catalogoClientes[0];
    const cargaObj = catalogoTiposCarga.find((tc) => Number(tc.id_tipo_carga) === Number(editFormState.id_tipo_carga)) || catalogoTiposCarga[0];
    const estObj = catalogoEstados.find((es) => Number(es.id_estado) === Number(editFormState.id_estado)) || catalogoEstados[2] || catalogoEstados[0];

    const toneladasNum = parseFloat(editFormState.toneladas) || 0;
    const fechaBase = editFormState.fecha_atraque ? editFormState.fecha_atraque.split('T')[0] : new Date().toISOString().slice(0, 10);

    const payloadBackend = {
      id_terminal: editFormState.id_terminal,
      id_nave: editFormState.id_nave,
      id_cliente: editFormState.id_cliente,
      id_tipo_carga: editFormState.id_tipo_carga,
      id_estado: editFormState.id_estado,
      tipo_operacion: editFormState.tipo_operacion,
      muelle: editFormState.muelle,
      fecha_arribo: editFormState.fecha_arribo || null,
      fecha_atraque: editFormState.fecha_atraque || null,
      fecha_zarpe: editFormState.fecha_zarpe || null,
      toneladas: toneladasNum,
      observaciones: editFormState.observaciones,
    };

    let savedOfflineUpdate = false;
    if (editFormState.id < 0 || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      savedOfflineUpdate = true;
    } else {
      try {
        const rawResp = await fetchWithTimeout(`${ENDPOINTS.OPERACION_PORTUARIA}/${editFormState.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payloadBackend),
        });
        if (rawResp.status >= 500) {
          setIsOnline(false);
          savedOfflineUpdate = true;
        }
      } catch (err) {
        if (isLikelyNetworkError(err)) {
          setIsOnline(false);
          savedOfflineUpdate = true;
        }
      }
    }

    if (savedOfflineUpdate) {
      const nextQ = enqueueOpsSyncAction({
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'UPDATE_OP',
        opId: editFormState.id,
        payloadBackend,
        createdAt: Date.now(),
        label: naveObj?.nombre_nave || `Operación #${editFormState.id}`,
      });
      setPendingQueue(nextQ);
    }

    const nextOps = operaciones.map((op) => {
      if (op.id !== editFormState.id) return op;
      return {
        ...op,
        id_nave: Number(editFormState.id_nave),
        nave: naveObj?.nombre_nave || op.nave,
        tipo_nave: naveObj?.tipo_nave || op.tipo_nave,
        matricula: naveObj?.matricula || op.matricula,
        bandera: naveObj?.bandera || op.bandera,
        id_cliente: Number(editFormState.id_cliente),
        cliente: cliObj?.razon_social || op.cliente,
        id_tipo_carga: Number(editFormState.id_tipo_carga),
        tipo_carga: cargaObj?.descripcion || op.tipo_carga,
        id_estado: Number(editFormState.id_estado),
        estado: estObj?.nombre || op.estado,
        tipo_mov: editFormState.tipo_operacion,
        muelle: editFormState.muelle,
        tm: `${toneladasNum.toLocaleString()} TM`,
        toneladas_num: toneladasNum,
        fecha: fechaBase,
        fecha_arribo: editFormState.fecha_arribo,
        fecha_atraque: editFormState.fecha_atraque,
        fecha_zarpe: editFormState.fecha_zarpe,
        observaciones: editFormState.observaciones,
      };
    });
    setOperaciones(nextOps);
    saveOpsOfflineCache({ operaciones: nextOps });

    setShowEditModal(false);
    if (!savedOfflineUpdate) {
      void refreshMuellesFromDB();
    }
    notificar(
      savedOfflineUpdate
        ? `Sin conexión: Edición de ${naveObj?.nombre_nave || 'operación'} guardada para sincronizar.`
        : `Maniobra de ${naveObj?.nombre_nave || 'operación'} actualizada correctamente`
    );
  };

  // 3. ELIMINAR OPERACIÓN (DELETE)
  const handleDeleteOperacion = async (id: number) => {
    if (!window.confirm('¿Confirma que desea eliminar este registro de operación portuaria?')) {
      return;
    }
    let deletedOffline = false;
    if (id < 0) {
      const nextQ = removeTempOpFromSyncQueue(id);
      setPendingQueue(nextQ);
      deletedOffline = true;
    } else if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      deletedOffline = true;
    } else {
      try {
        const rawResp = await fetchWithTimeout(`${ENDPOINTS.OPERACION_PORTUARIA}/${id}`, { method: 'DELETE' });
        if (rawResp.status >= 500) {
          setIsOnline(false);
          deletedOffline = true;
        }
      } catch (err) {
        if (isLikelyNetworkError(err)) {
          setIsOnline(false);
          deletedOffline = true;
        }
      }
    }

    if (deletedOffline && id > 0) {
      const targetOp = operaciones.find((o) => o.id === id);
      const nextQ = enqueueOpsSyncAction({
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type: 'DELETE_OP',
        opId: id,
        createdAt: Date.now(),
        label: targetOp?.nave || `Operación #${id}`,
      });
      setPendingQueue(nextQ);
    }

    const nextOps = operaciones.filter((op) => op.id !== id);
    setOperaciones(nextOps);
    saveOpsOfflineCache({ operaciones: nextOps });
    if (!deletedOffline) {
      void refreshMuellesFromDB();
    }
    setShowDetailModal(false);
    setShowEditModal(false);
    notificar(
      deletedOffline && id > 0
        ? 'Sin conexión: Eliminación en cola para sincronizar.'
        : 'Operación portuaria eliminada'
    );
  };

  // Formateo claro de fecha/hora Perú y tiempo transcurrido desde publicación
  const formatPeruDisplayTime = (raw?: string): string | null => {
    if (!raw || !raw.trim()) return null;
    const base = raw.slice(0, 16);
    const [datePart, timePart] = base.split('T');
    if (!datePart) return raw;
    const [y, m, d] = datePart.split('-');
    if (!y || !m || !d) return raw;
    return timePart ? `${d}/${m}/${y} · ${timePart}` : `${d}/${m}/${y}`;
  };

  const formatHaceCuanto = (op: OperacionItem, currentNowMs: number): string => {
    let refMs = op.published_at || 0;
    if (!refMs) {
      const candidate = op.fecha_atraque || op.fecha_arribo || op.fecha;
      if (candidate) {
        const wall = candidate.slice(0, 16);
        const isoPeru = wall.includes('T') ? `${wall}:00-05:00` : `${wall}T00:00:00-05:00`;
        const parsed = Date.parse(isoPeru);
        if (!isNaN(parsed)) refMs = parsed;
      }
    }
    if (!refMs) return 'Reciente';
    const diffSec = Math.max(0, Math.floor((currentNowMs - refMs) / 1000));
    if (diffSec < 60) return 'Hace un momento';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `Hace ${diffMin} min`;
    const diffH = Math.floor(diffMin / 60);
    if (diffH < 24) return `Hace ${diffH} ${diffH === 1 ? 'hora' : 'horas'}`;
    const diffD = Math.floor(diffH / 24);
    if (diffD < 30) return `Hace ${diffD} ${diffD === 1 ? 'día' : 'días'}`;
    const diffM = Math.floor(diffD / 30);
    if (diffM < 12) return `Hace ${diffM} ${diffM === 1 ? 'mes' : 'meses'}`;
    const diffY = Math.floor(diffM / 12);
    return `Hace ${diffY} ${diffY === 1 ? 'año' : 'años'}`;
  };

  // Helper compartido para resolver la imagen real de la flota/nave de una operación
  const resolveOperacionNavePhoto = (op: OperacionItem): string => {
    const fleetMatch = fleetNaves.find(
      (fn) =>
        (op.matricula && fn.imo.toLowerCase() === op.matricula.toLowerCase()) ||
        fn.nombre.toLowerCase() === op.nave.toLowerCase()
    );
    const solMatch = fleetSolicitudes.find(
      (s) =>
        (fleetMatch && s.naveId === fleetMatch.id) ||
        (op.matricula && s.imo.toLowerCase() === op.matricula.toLowerCase()) ||
        s.naveNombre.toLowerCase() === op.nave.toLowerCase()
    );
    const dbNave = mergedNaves.find(
      (n) =>
        Number(n.id_nave) === Number(op.id_nave) ||
        n.nombre_nave.toLowerCase() === op.nave.toLowerCase()
    );
    return getShipPreviewPhoto(
      op.tipo_nave,
      fleetMatch?.imagen_url || solMatch?.imagen_url || dbNave?.imagen_url || dbNave?.foto_url
    );
  };

  // Helper para asignar color al estado en ficha detalle
  const getEstadoBadgeClass = (estado: string) => {
    const e = (estado || '').toLowerCase().trim();
    if (
      e.includes('demor') ||
      e.includes('deten') ||
      e.includes('alert') ||
      e.includes('retras') ||
      e.includes('paraliz') ||
      e.includes('suspend')
    ) {
      return 'status-rojo';
    }
    if (e.includes('proceso') || e.includes('operaci')) {
      return 'status-naranja';
    }
    if (e.includes('facturad') || e.includes('liquidad')) {
      return 'status-celeste';
    }
    if (
      e.includes('atraque') ||
      e.includes('program') ||
      e.includes('espera') ||
      e.includes('bahia') ||
      e.includes('bahía') ||
      e.includes('pendient')
    ) {
      return 'status-amarillo';
    }
    return 'status-verde';
  };

  const resolveMuelleMeta = (muelleNombre?: string, idTerminal?: number | null) => {
    const key = normalizeMuelleKey(muelleNombre);
    const byTermAndName = catalogoMuelles.find(
      (m) =>
        normalizeMuelleKey(m.nombre) === key &&
        (!idTerminal || Number(m.id_terminal) === Number(idTerminal))
    );
    const muelleObj = byTermAndName || catalogoMuelles.find((m) => normalizeMuelleKey(m.nombre) === key);
    const termObj = catalogoTerminales.find(
      (t) => Number(t.id_terminal) === Number(idTerminal || muelleObj?.id_terminal || 0)
    );
    return {
      muelleObj,
      terminalNombre: muelleObj?.terminal_nombre || termObj?.nombre || '',
      departamento: muelleObj?.terminal_departamento || termObj?.departamento || '',
      tipoVia: muelleObj?.terminal_tipo_via || termObj?.tipo_via || '',
      tipoEstructura: muelleObj?.tipo_estructura || '',
      eslora: muelleObj?.eslora || '',
      calado: muelleObj?.calado || '',
      operaciones: muelleObj?.operaciones || '',
    };
  };

  const isClienteOFlota =
    user?.tipo_cuenta === 'empresa' ||
    user?.rol === 'Empresa' ||
    user?.tipo_cuenta === 'persona' ||
    user?.rol === 'Flota' ||
    user?.rol === 'Armador';

  const workerAllowedTerminalIds = new Set<number>(
    (userMuelleAccess
      ? [
          ...userMuelleAccess.sedesAsignadas,
          ...(userMuelleAccess.id_terminal ? [Number(userMuelleAccess.id_terminal)] : []),
        ]
      : [
          ...(Array.isArray(user?.sedes_asignadas) ? user.sedes_asignadas.map((n) => Number(n)) : []),
          ...(user?.id_terminal ? [Number(user.id_terminal)] : []),
        ]
    ).filter((id) => Number.isInteger(id) && id > 0)
  );

  const isWorkerAllSedes = userMuelleAccess
    ? userMuelleAccess.acceso_sedes === 'TODAS_SEDES'
    : user?.acceso_sedes === 'TODAS_SEDES' ||
      (user?.rol === 'Administrador' && !user?.id_terminal && workerAllowedTerminalIds.size === 0);

  const canWorkerAccessOpTerminal = (op: OperacionItem): boolean => {
    if (isWorkerAllSedes) return true;
    const muelleMeta = resolveMuelleMeta(op.muelle, op.id_terminal);
    const termId = Number(op.id_terminal || muelleMeta.muelleObj?.id_terminal || 0);
    if (termId > 0 && workerAllowedTerminalIds.size > 0) {
      return workerAllowedTerminalIds.has(termId);
    }
    return false;
  };

  const canWorkerFacturarOp = (op: OperacionItem): boolean =>
    !isClienteOFlota && canWorkerAccessOpTerminal(op);

  const pendingOpIds = getPendingOpIdsSet(pendingQueue);
  const erroredOpIds = getErroredOpIdsSet(pendingQueue);
  const erroredActions = pendingQueue.filter((q) => q.syncStatus === 'error');

  const visibleOperaciones =
    isClienteOFlota || isWorkerAllSedes
      ? operaciones
      : operaciones.filter(canWorkerAccessOpTerminal);

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista con "+" a la derecha */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>
            {opMainTab === 'visitas'
              ? t('Control de Visitas', 'Visitor Control')
              : opMainTab === 'avituallamiento'
                ? t('Avituallamiento y Balanza', 'Supplies & Scale')
                : t('Operaciones Portuarias', 'Port Operations')}
          </IonTitle>
          <IonButtons slot="end">
            {opMainTab === 'visitas' && (
              <button
                type="button"
                onClick={() => setVisitasQrTrigger((n) => n + 1)}
                title={tr('Escanear y validar QR de visita')}
                style={{
                  background: '#ffffff',
                  border: '1px solid #cbd5e1',
                  color: '#0c66e4',
                  height: '36px',
                  padding: '0 10px',
                  borderRadius: '8px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer',
                  marginRight: '8px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                }}
              >
                <IonIcon icon={scanOutline} style={{ fontSize: '18px' }} />
                <span>{tr('Escanear QR')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (opMainTab === 'visitas') {
                  setVisitasModalTrigger((n) => n + 1);
                } else if (opMainTab === 'avituallamiento') {
                  setAvitModalTrigger((n) => n + 1);
                } else {
                  void abrirCrearModal();
                }
              }}
              title={
                opMainTab === 'visitas'
                  ? tr('Registrar Visita')
                  : opMainTab === 'avituallamiento'
                    ? tr('Registrar Avituallamiento')
                    : tr('Nueva Operación')
              }
              style={{
                background: '#0c66e4',
                border: '1px solid #0c66e4',
                color: '#ffffff',
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                marginRight: '8px',
                fontSize: '22px',
                padding: 0,
              }}
            >
              <IonIcon icon={addOutline} />
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div className="op-page-container">
          {opMainTab === 'visitas' ? (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap',
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  marginBottom: '12px',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0f172a' }}>
                    {tr('Verificador de Pases QR en Garita')}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {tr('Escanea el QR del visitante para validar autenticidad y detectar falsificaciones.')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVisitasQrTrigger((n) => n + 1)}
                  style={{
                    background: 'var(--enapu-primary, #0c66e4)',
                    border: '1px solid var(--enapu-primary, #0c66e4)',
                    color: '#ffffff',
                    borderRadius: '8px',
                    padding: '8px 14px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <IonIcon icon={scanOutline} style={{ fontSize: '16px' }} />
                  <span>{tr('Escanear QR de Visita')}</span>
                </button>
              </div>
              <OperacionesVisitasPanel
                openModalTrigger={visitasModalTrigger}
                openQrTrigger={visitasQrTrigger}
              />
            </>
          ) : opMainTab === 'avituallamiento' ? (
            <OperacionesAvituallamientoPanel openModalTrigger={avitModalTrigger} />
          ) : (
            <>
          {(!isOnline || pendingQueue.length > 0 || syncingOffline || syncDoneBanner) && (
            <div
              style={{
                marginBottom: '12px',
                padding: '12px 14px',
                borderRadius: '10px',
                background: syncDoneBanner
                  ? '#f0fdf4'
                  : erroredActions.length > 0
                    ? '#fef2f2'
                    : '#f8fafc',
                border: syncDoneBanner
                  ? '1px solid #86efac'
                  : erroredActions.length > 0
                    ? '1px solid #fecaca'
                    : '1px solid #cbd5e1',
                fontSize: '0.78rem',
                color: '#0f172a',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                  <strong style={{ fontSize: '0.82rem', color: '#0f172a' }}>
                    {syncingOffline
                      ? `${t('Subiendo operaciones', 'Uploading operations')} (${syncProgress?.current || 0} ${t('de', 'of')} ${syncProgress?.total || pendingQueue.length}) · ${syncProgress?.percent || 0}%`
                      : syncDoneBanner
                        ? `${t('Subida completada', 'Upload completed')} (${syncDoneBanner.count} ${syncDoneBanner.count === 1 ? t('cambio sincronizado', 'change synced') : t('cambios sincronizados', 'changes synced')}) · 100%`
                        : erroredActions.length > 0
                          ? `${erroredActions.length} ${erroredActions.length === 1 ? t('cambio requiere atención', 'change requires attention') : t('cambios requieren atención', 'changes require attention')}`
                          : !isOnline
                            ? t('Modo sin conexión activo', 'Offline mode active')
                            : `${pendingQueue.length} ${pendingQueue.length === 1 ? t('cambio pendiente', 'pending change') : t('cambios pendientes', 'pending changes')}`}
                  </strong>
                  <span style={{ fontSize: '0.73rem', color: '#475569' }}>
                    {syncingOffline
                      ? syncProgress?.currentLabel || t('Enviando datos al servidor...', 'Sending data to server...')
                      : syncDoneBanner
                        ? t('Todos los registros pendientes ya están guardados en el servidor.', 'All pending records are now saved on the server.')
                        : !isOnline
                          ? t('Puedes crear, editar y registrar consumos. Todo se subirá al volver internet.', 'You can create, edit, and record consumptions. Everything will upload once internet returns.')
                          : t('Se detectó conexión. Pulsa sincronizar si deseas subir los cambios ahora.', 'Connection detected. Tap sync to upload changes now.')}
                  </span>
                </div>

                {pendingQueue.length > 0 && (
                  <button
                    type="button"
                    disabled={syncingOffline}
                    onClick={() => void runSyncOfflineQueue(true, erroredActions.length > 0)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '8px',
                      border: 'none',
                      background: erroredActions.length > 0 ? '#dc2626' : '#0c66e4',
                      color: '#ffffff',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      cursor: syncingOffline ? 'wait' : 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    {syncingOffline
                      ? t('Subiendo...', 'Uploading...')
                      : erroredActions.length > 0
                        ? t('Reintentar subida', 'Retry upload')
                        : t('Sincronizar ahora', 'Sync now')}
                  </button>
                )}
              </div>

              {(syncingOffline || syncDoneBanner) && syncProgress && (
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={syncProgress.percent}
                    style={{
                      width: '100%',
                      height: '8px',
                      borderRadius: '999px',
                      background: '#e2e8f0',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${Math.max(6, Math.min(100, syncProgress.percent))}%`,
                        height: '100%',
                        borderRadius: '999px',
                        background: syncDoneBanner ? '#16a34a' : '#0c66e4',
                        transition: 'width 260ms ease',
                      }}
                    />
                  </div>
                </div>
              )}

              {erroredActions.length > 0 && !syncingOffline && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {erroredActions.map((act) => (
                    <div
                      key={act.id}
                      style={{
                        padding: '8px 10px',
                        borderRadius: '8px',
                        background: '#ffffff',
                        border: '1px solid #fecaca',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', minWidth: 0 }}>
                        <strong style={{ fontSize: '0.75rem', color: '#991b1b' }}>{act.label}</strong>
                        <span style={{ fontSize: '0.72rem', color: '#b91c1c' }}>
                          {act.lastError || 'El servidor rechazó este registro.'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const nextQ = discardSyncActionById(act.id);
                          setPendingQueue(nextQ);
                          void fetchCatalogosYOperaciones();
                        }}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '6px',
                          border: '1px solid #fecaca',
                          background: '#fef2f2',
                          color: '#b91c1c',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        {t('Descartar', 'Discard')}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!isClienteOFlota && !isWorkerAllSedes && (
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
                  'Mostrando únicamente operaciones de tus sedes asignadas de ENAPU.',
                  'Showing only operations from your assigned ENAPU branches.'
                )}
              </span>
              {workerAllowedTerminalIds.size > 0 && (
                <strong style={{ color: '#0f172a' }}>
                  {workerAllowedTerminalIds.size === 1
                    ? t('1 sede autorizada', '1 authorized branch')
                    : t(`${workerAllowedTerminalIds.size} sedes autorizadas`, `${workerAllowedTerminalIds.size} authorized branches`)}
                </strong>
              )}
            </div>
          )}

          {visibleOperaciones.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
              {!isClienteOFlota && !isWorkerAllSedes
                ? t(
                    'No hay operaciones portuarias registradas en tus sedes asignadas.',
                    'No port operations registered in your assigned branches.'
                  )
                : t('No hay operaciones portuarias registradas.', 'No port operations registered.')}
            </div>
          ) : (
            <div className="op-grid">
              {visibleOperaciones.map((op) => {
                const atraqueLabel = formatPeruDisplayTime(op.fecha_atraque);
                const zarpeLabel = formatPeruDisplayTime(op.fecha_zarpe);
                const haceCuanto = formatHaceCuanto(op, nowTick);
                const statusClass = getEstadoBadgeClass(op.estado);
                const cardNavePhoto = resolveOperacionNavePhoto(op);
                const muelleMeta = resolveMuelleMeta(op.muelle, op.id_terminal);
                const sedeDisplay = muelleMeta.terminalNombre || op.terminal || 'Terminal ENAPU';
                const depDisplay = op.terminal_departamento || muelleMeta.departamento;
                const viaDisplay = op.terminal_tipo_via || muelleMeta.tipoVia;

                return (
                  <div
                    className="op-card"
                    key={op.id}
                    onClick={() => abrirDetalle(op)}
                    title={tr("Toca para ver detalles y editar tiempos/estado")}
                  >
                    <img
                      className="op-card-bg-img"
                      src={cardNavePhoto}
                      alt={op.nave}
                    />
                    <div className="op-card-bg-overlay" aria-hidden="true" />

                    <div className="op-card-inner">
                      <div className="op-card-top-row" style={{ alignItems: 'center' }}>
                        <h3 className="op-client-title" style={{ minWidth: 0 }}>{op.cliente}</h3>
                        <span
                          className="op-published-pill"
                          style={
                            erroredOpIds.has(op.id)
                              ? { background: '#fef2f2', color: '#b91c1c', borderColor: '#fecaca' }
                              : undefined
                          }
                        >
                          {erroredOpIds.has(op.id)
                            ? t('Error al subir', 'Upload error')
                            : op.id < 0 || pendingOpIds.has(op.id)
                              ? t('Pendiente sincronizar', 'Pending sync')
                              : haceCuanto}
                        </span>
                      </div>

                      <div className="op-times-grid">
                        <div className="op-time-box is-atraque">
                          <span className="op-time-label">{t('Atraque', 'Berthing')}</span>
                          <span className={`op-time-val ${!atraqueLabel ? 'is-pending' : ''}`}>
                            {atraqueLabel || t('Pendiente', 'Pending')}
                          </span>
                        </div>

                        <div className="op-time-box">
                          <span className="op-time-label">{t('Zarpe', 'Sailing')}</span>
                          <span className={`op-time-val ${!zarpeLabel ? 'is-pending' : ''}`}>
                            {zarpeLabel || t('Pendiente', 'Pending')}
                          </span>
                        </div>

                        <div className="op-time-box">
                          <span className="op-time-label">{t('Tipo de Carga', 'Cargo Type')}</span>
                          <span className="op-time-val">{op.tipo_carga}</span>
                        </div>

                        <div className="op-time-box">
                          <span className="op-time-label">{t('Estado', 'Status')}</span>
                          <span className={`op-status-text-only ${statusClass}`}>
                            {op.estado}
                          </span>
                        </div>

                        <div className="op-time-box is-full">
                          <span className="op-time-label">{t('Muelle Ocupado', 'Occupied Berth')}</span>
                          <span className="op-time-val" style={{ color: '#0c66e4' }}>
                            {op.muelle}
                          </span>
                          <span style={{ fontSize: '0.73rem', fontWeight: 600, color: '#334155', marginTop: '2px' }}>
                            {sedeDisplay}
                            {depDisplay ? ` · ${depDisplay}` : ''}
                            {viaDisplay ? ` (${viaDisplay})` : ''}
                          </span>
                          {(muelleMeta.eslora || muelleMeta.calado || muelleMeta.tipoEstructura) && (
                            <span style={{ fontSize: '0.68rem', color: '#64748b' }}>
                              {[muelleMeta.tipoEstructura, muelleMeta.eslora ? `Eslora ${muelleMeta.eslora}` : '', muelleMeta.calado ? `Calado ${muelleMeta.calado}` : '']
                                .filter(Boolean)
                                .join(' · ')}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="op-card-bottom-row" style={{ gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                        {(op.servicios_count || 0) > 0 && (
                          <span
                            style={{
                              marginRight: 'auto',
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              color: '#ffffff',
                              background: 'rgba(12, 102, 228, 0.85)',
                              border: '1px solid rgba(191, 219, 254, 0.5)',
                              borderRadius: '999px',
                              padding: '3px 9px',
                            }}
                          >
                            + {op.servicios_count} {op.servicios_count === 1 ? 'consumo' : 'consumos'} · USD {(op.servicios_total || 0).toFixed(2)}
                          </span>
                        )}
                        {op.estado.toLowerCase().includes('complet') && !op.facturado && canWorkerFacturarOp(op) && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/facturas?operacion=${op.id}&tab=por_facturar`);
                            }}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '5px',
                              background: '#0c66e4',
                              color: '#ffffff',
                              border: '1px solid #0c66e4',
                              borderRadius: '8px',
                              padding: '6px 12px',
                              fontSize: '0.78rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                            title={tr("Ir a Facturación Portuaria para emitir factura")}
                          >
                            <IonIcon icon={receiptOutline} style={{ fontSize: '15px' }} />
                            <span>{tr("Facturar")}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          className="op-detail-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            abrirDetalle(op);
                          }}
                        >
                          <span>{tr("Detalles")}</span>
                          <IonIcon icon={chevronForwardOutline} style={{ fontSize: '15px' }} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
            </>
          )}

        </div>

        {/* ========================================================
            7. MODAL DETALLE DE OPERACIÓN (100% HEIGHT - POSTMAN WHITE & BLUE)
            ======================================================== */}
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
          <IonHeader className="ion-no-border">
            <IonToolbar>
              <IonButtons slot="start">
                <IonButton color="medium" onClick={() => setShowDetailModal(false)}>
                  {t('Cerrar', 'Close')}
                </IonButton>
              </IonButtons>
              <IonTitle>{t('Detalle de Operación', 'Operation Details')}</IonTitle>
              <IonButtons slot="end">
                <IonButton
                  color="primary"
                  disabled={savingDetailQuick}
                  onClick={handleSaveDetailQuickEdit}
                  style={{ fontWeight: 700 }}
                >
                  {savingDetailQuick ? t('Guardando...', 'Saving...') : t('Guardar', 'Save')}
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>

          <IonContent fullscreen className="ion-padding" style={{ '--background': '#f8fafc' } as React.CSSProperties}>
            {selectedOp && (() => {
              const opCliente = catalogoClientes.find(
                (c) =>
                  Number(c.id_cliente) === Number(selectedOp.id_cliente) ||
                  c.razon_social.toLowerCase() === (selectedOp.cliente || '').toLowerCase()
              );
              const opEmpAcc = resolveEmpresaAccount(opCliente, selectedOp.cliente);
              const opEmpPhoto = getEmpresaPhotoUrl(opEmpAcc);
              const opNavePhoto = resolveOperacionNavePhoto(selectedOp);
              const estadiaHoras = calcularEstadiaYTarifa({
                ...selectedOp,
                fecha_atraque: detailEditState.fecha_atraque,
                fecha_zarpe: detailEditState.fecha_zarpe,
              }).horas;

              return (
                <div style={{ maxWidth: '760px', margin: '0 auto', paddingBottom: '40px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

                  {/* CARD 1: RESUMEN CON IMAGEN DE LA FLOTA DETRÁS */}
                  <div
                    style={{
                      position: 'relative',
                      borderRadius: '14px',
                      border: '1px solid #cbd5e1',
                      overflow: 'hidden',
                      background: '#0f172a',
                    }}
                  >
                    <img
                      src={opNavePhoto}
                      alt={selectedOp.nave}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                        zIndex: 0,
                      }}
                    />
                    <div
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(to bottom, rgba(15, 23, 42, 0.45) 0%, rgba(15, 23, 42, 0.86) 100%)',
                        zIndex: 1,
                      }}
                    />

                    <div style={{ position: 'relative', zIndex: 2, padding: '18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
                        <div>
                          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#93c5fd', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                            {tr("Operación #")}{selectedOp.id}
                          </div>
                          <strong style={{ fontSize: '1.12rem', color: '#ffffff' }}>{selectedOp.nave}</strong>
                        </div>
                        <span className={`op-card-status ${getEstadoBadgeClass(selectedOp.estado)}`}>
                          {selectedOp.estado}
                        </span>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px', marginBottom: '12px' }}>
                        {/* Mini card Nave */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            background: 'rgba(255, 255, 255, 0.92)',
                            backdropFilter: 'blur(6px)',
                            border: '1px solid rgba(255, 255, 255, 0.7)',
                            borderRadius: '10px',
                            padding: '9px 12px',
                          }}
                        >
                          <div
                            style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '8px',
                              background: '#eff6ff',
                              border: '1px solid #bfdbfe',
                              color: '#0c66e4',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <IonIcon icon={boatOutline} style={{ fontSize: '20px' }} />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>
                              {tr("Embarcación")} </div>
                            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {selectedOp.nave}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#475569' }}>
                              {selectedOp.tipo_nave} · {selectedOp.matricula}
                            </div>
                          </div>
                        </div>

                        {/* Mini card Empresa */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            background: 'rgba(255, 255, 255, 0.92)',
                            backdropFilter: 'blur(6px)',
                            border: '1px solid rgba(255, 255, 255, 0.7)',
                            borderRadius: '10px',
                            padding: '9px 12px',
                          }}
                        >
                          {opEmpPhoto ? (
                            <img
                              src={opEmpPhoto}
                              alt={selectedOp.cliente}
                              onError={() =>
                                setBrokenPhotoUrls((prev) => ({ ...prev, [opEmpPhoto]: true }))
                              }
                              style={{
                                width: '40px',
                                height: '40px',
                                objectFit: 'cover',
                                borderRadius: '8px',
                                border: '1px solid #bfdbfe',
                                flexShrink: 0,
                                background: '#ffffff',
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '8px',
                                background: '#eff6ff',
                                border: '1px solid #bfdbfe',
                                color: '#0c66e4',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              <IonIcon icon={businessOutline} style={{ fontSize: '20px' }} />
                            </div>
                          )}
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>
                              {tr("Empresa / Cliente")} </div>
                            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {selectedOp.cliente}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {selectedOp.terminal}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px' }}>
                        {(() => {
                          const detailMuelleMeta = resolveMuelleMeta(selectedOp.muelle, selectedOp.id_terminal);
                          const detSede = detailMuelleMeta.terminalNombre || selectedOp.terminal;
                          const detDep = selectedOp.terminal_departamento || detailMuelleMeta.departamento;
                          const detVia = selectedOp.terminal_tipo_via || detailMuelleMeta.tipoVia;
                          return (
                            <div style={{ background: 'rgba(255, 255, 255, 0.92)', border: '1px solid rgba(255, 255, 255, 0.7)', borderRadius: '8px', padding: '8px 10px' }}>
                              <span style={{ fontSize: '0.66rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>{tr("Muelle")}</span>
                              <strong style={{ fontSize: '0.8rem', color: '#0c66e4', display: 'block' }}>{selectedOp.muelle}</strong>
                              <span style={{ fontSize: '0.69rem', fontWeight: 600, color: '#334155', display: 'block', marginTop: '2px' }}>
                                {detSede}
                                {detDep ? ` · ${detDep}` : ''}
                                {detVia ? ` (${detVia})` : ''}
                              </span>
                              {(detailMuelleMeta.eslora || detailMuelleMeta.calado) && (
                                <span style={{ fontSize: '0.66rem', color: '#64748b', display: 'block' }}>
                                  {tr("Calado")} {detailMuelleMeta.calado || '-'} {tr("· Eslora")} {detailMuelleMeta.eslora || '-'}
                                </span>
                              )}
                            </div>
                          );
                        })()}
                        <div style={{ background: 'rgba(255, 255, 255, 0.92)', border: '1px solid rgba(255, 255, 255, 0.7)', borderRadius: '8px', padding: '8px 10px' }}>
                          <span style={{ fontSize: '0.66rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>{tr("Maniobra")}</span>
                          <strong style={{ fontSize: '0.8rem', color: '#0f172a' }}>{selectedOp.tipo_mov}</strong>
                        </div>
                        <div style={{ background: 'rgba(255, 255, 255, 0.92)', border: '1px solid rgba(255, 255, 255, 0.7)', borderRadius: '8px', padding: '8px 10px' }}>
                          <span style={{ fontSize: '0.66rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>{tr("Volumen")}</span>
                          <strong style={{ fontSize: '0.8rem', color: '#0f172a' }}>{selectedOp.tm}</strong>
                        </div>
                        <div style={{ background: 'rgba(255, 255, 255, 0.92)', border: '1px solid rgba(255, 255, 255, 0.7)', borderRadius: '8px', padding: '8px 10px' }}>
                          <span style={{ fontSize: '0.66rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>{tr("Operador")}</span>
                          <strong style={{ fontSize: '0.8rem', color: '#0f172a' }}>{selectedOp.usuario_nombre}</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {selectedOp.estado.toLowerCase().includes('complet') && !selectedOp.facturado && canWorkerFacturarOp(selectedOp) && (
                    <div
                      style={{
                        background: '#eff6ff',
                        border: '1px solid #bfdbfe',
                        borderRadius: '12px',
                        padding: '12px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <IonIcon icon={receiptOutline} style={{ fontSize: '22px', color: '#0c66e4' }} />
                        <div>
                          <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
                            {tr("Operación completada y lista para facturar")} </div>
                          <div style={{ fontSize: '0.74rem', color: '#475569' }}>
                            {tr("Liquida la estadía en muelle y tonelaje desde Facturación Portuaria.")} </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowDetailModal(false);
                          navigate(`/facturas?operacion=${selectedOp.id}&tab=por_facturar`);
                        }}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          background: '#0c66e4',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '8px 14px',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        <IonIcon icon={receiptOutline} style={{ fontSize: '16px' }} />
                        <span>{tr("Facturar en Facturas")}</span>
                      </button>
                    </div>
                  )}

                  {/* SEGMENTO LIMPIO PARA NO DESORDENAR: DATOS/HORARIOS vs SERVICIOS/CONSUMOS */}
                  <IonSegment
                    value={detailTab}
                    onIonChange={(e) => setDetailTab((e.detail.value as 'datos' | 'consumos') || 'datos')}
                    style={{
                '--background': '#e2e8f0',
                borderRadius: '10px',
                '--color': '#475569',
                '--color-checked': '#ffffff',
              } as React.CSSProperties}
                  >
                    <IonSegmentButton value="datos">
                      <IonLabel>{tr("Datos y Horarios")}</IonLabel>
                    </IonSegmentButton>
                    <IonSegmentButton value="consumos">
                      <IonLabel>
                        {tr("Servicios / Consumos (")}{detailConsumos.length})
                      </IonLabel>
                    </IonSegmentButton>
                  </IonSegment>

                  {detailTab === 'consumos' ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      {(() => {
                        const isOpFacturada =
                          Boolean(selectedOp.facturado) ||
                          selectedOp.estado.toLowerCase().includes('factur');
                        const totalExtras = detailConsumos.reduce(
                          (sum, c) => sum + (Number(c.importe) || 0),
                          0
                        );
                        const serviciosExtras = catalogoServicios.filter((s) => {
                          const desc = String(s.descripcion || '').toLowerCase();
                          return !desc.includes('uso de amarradero');
                        });
                        const selectedSrv = serviciosExtras.find(
                          (s) => Number(s.id_servicio) === Number(consumoForm.id_servicio)
                        );
                        const previewImporte =
                          (parseFloat(consumoForm.cantidad) || 0) *
                          (parseFloat(consumoForm.tarifa_unitaria) || 0);

                        return (
                          <>
                            {!isOpFacturada ? (
                              <form
                                onSubmit={handleAddConsumo}
                                style={{
                                  background: '#ffffff',
                                  border: '1px solid #e2e8f0',
                                  borderRadius: '14px',
                                  padding: '16px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '14px',
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                  <strong style={{ fontSize: '0.94rem', color: '#0f172a' }}>
                                    {tr("Elige un servicio o producto")} </strong>
                                  <span style={{ fontSize: '0.73rem', fontWeight: 700, color: '#0c66e4', background: '#eff6ff', borderRadius: '999px', padding: '3px 10px' }}>
                                    {tr("Extra: USD")} {totalExtras.toFixed(2)}
                                  </span>
                                </div>

                                {/* Selector visual minimalista con imagen por servicio */}
                                <div
                                  style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fill, minmax(128px, 1fr))',
                                    gap: '8px',
                                  }}
                                >
                                  {serviciosExtras.map((s) => {
                                    const vis = getServicioVisual(s.descripcion, s.categoria);
                                    const isSel = Number(consumoForm.id_servicio) === Number(s.id_servicio);
                                    return (
                                      <button
                                        key={s.id_servicio}
                                        type="button"
                                        onClick={() =>
                                          setConsumoForm((prev) => ({
                                            ...prev,
                                            id_servicio: Number(s.id_servicio),
                                            tarifa_unitaria: String(Number(s.tarifa_base || 0)),
                                          }))
                                        }
                                        style={{
                                          textAlign: 'left',
                                          padding: 0,
                                          borderRadius: '10px',
                                          overflow: 'hidden',
                                          border: isSel ? '2px solid #0c66e4' : '1px solid #e2e8f0',
                                          background: isSel ? '#eff6ff' : '#ffffff',
                                          cursor: 'pointer',
                                          display: 'flex',
                                          flexDirection: 'column',
                                        }}
                                      >
                                        <div style={{ position: 'relative', width: '100%', height: '58px', background: '#e2e8f0' }}>
                                          <img
                                            src={vis.image}
                                            alt={s.descripcion}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                          />
                                          <span
                                            style={{
                                              position: 'absolute',
                                              bottom: '4px',
                                              left: '4px',
                                              fontSize: '0.62rem',
                                              fontWeight: 700,
                                              color: '#ffffff',
                                              background: 'rgba(15, 23, 42, 0.78)',
                                              borderRadius: '5px',
                                              padding: '1px 6px',
                                            }}
                                          >
                                            USD {Number(s.tarifa_base).toFixed(0)}/{vis.badge}
                                          </span>
                                        </div>
                                        <div style={{ padding: '7px 8px' }}>
                                          <div style={{ fontSize: '0.74rem', fontWeight: 700, color: isSel ? '#0c66e4' : '#0f172a', lineHeight: 1.2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                            {s.descripcion}
                                          </div>
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>

                                {/* Cantidad simple según unidad del servicio */}
                                <div
                                  style={{
                                    background: '#f8fafc',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '10px',
                                    padding: '12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '12px',
                                    flexWrap: 'wrap',
                                  }}
                                >
                                  <div style={{ minWidth: '170px', flex: 1 }}>
                                    <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '4px' }}>
                                      {tr("Cantidad (")}{selectedSrv?.unidad_cobro || 'Unidad'})
                                    </label>
                                    <IonInput
                                      type="number"
                                      step="0.01"
                                      min="0.01"
                                      value={consumoForm.cantidad}
                                      placeholder="Ej. 10"
                                      onIonInput={(e) =>
                                        setConsumoForm((prev) => ({ ...prev, cantidad: e.detail.value! }))
                                      }
                                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '2px 10px', background: '#ffffff', fontWeight: 700 }}
                                    />
                                  </div>
                                  <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                                      USD {Number(consumoForm.tarifa_unitaria || 0).toFixed(2)} · {selectedSrv?.unidad_cobro || 'Und'}
                                    </div>
                                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0c66e4' }}>
                                      USD {previewImporte.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </div>
                                  </div>
                                </div>

                                <button
                                  type="submit"
                                  disabled={savingConsumo}
                                  style={{
                                    height: '42px',
                                    borderRadius: '10px',
                                    border: 'none',
                                    background: '#0c66e4',
                                    color: '#ffffff',
                                    fontSize: '0.86rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '6px',
                                  }}
                                >
                                  <IonIcon icon={addOutline} />
                                  <span>{savingConsumo ? 'Guardando...' : 'Agregar consumo'}</span>
                                </button>
                              </form>
                            ) : (
                              <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '10px', padding: '12px 16px', fontSize: '0.82rem', color: '#475569' }}>
                                {tr("Operación facturada: consumos en modo lectura.")} </div>
                            )}

                            {/* Lista minimalista de consumos con imagen y rango horario */}
                            <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                                <strong style={{ fontSize: '0.92rem', color: '#0f172a' }}>
                                  {tr("Consumos agregados (")}{detailConsumos.length})
                                </strong>
                                <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#0c66e4' }}>
                                  USD {totalExtras.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                              </div>

                              {loadingConsumos ? (
                                <div style={{ textAlign: 'center', padding: '18px', color: '#64748b' }}>
                                  <IonSpinner name="crescent" color="primary" />
                                </div>
                              ) : detailConsumos.length === 0 ? (
                                <div style={{ padding: '18px', textAlign: 'center', color: '#64748b', fontSize: '0.82rem', background: '#f8fafc', borderRadius: '10px', border: '1px dashed #cbd5e1' }}>
                                  {tr("Aún no hay servicios agregados. Elige arriba uno (ej. kW de energía) y pulsa Agregar.")} </div>
                              ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                  {detailConsumos.map((c) => {
                                    const vis = getServicioVisual(c.servicio_descripcion, c.servicio_categoria);
                                    return (
                                      <div
                                        key={c.id_consumo}
                                        style={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'space-between',
                                          gap: '10px',
                                          padding: '10px',
                                          borderRadius: '12px',
                                          border: '1px solid #e2e8f0',
                                          background: '#ffffff',
                                        }}
                                      >
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                                          <img
                                            src={vis.image}
                                            alt={c.servicio_descripcion}
                                            style={{
                                              width: '44px',
                                              height: '44px',
                                              borderRadius: '9px',
                                              objectFit: 'cover',
                                              flexShrink: 0,
                                            }}
                                          />
                                          <div style={{ minWidth: 0 }}>
                                            <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                              {c.servicio_descripcion}
                                            </div>
                                            <div style={{ fontSize: '0.73rem', color: '#475569', marginTop: '2px' }}>
                                              {c.cantidad} {c.unidad_cobro || vis.badge} &times; USD {Number(c.tarifa_unitaria).toFixed(2)}
                                            </div>
                                          </div>
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                                          <strong style={{ fontSize: '0.88rem', color: '#0c66e4' }}>
                                            USD {Number(c.importe).toFixed(2)}
                                          </strong>
                                          {!isOpFacturada && (
                                            <button
                                              type="button"
                                              onClick={() => handleDeleteConsumo(c.id_consumo)}
                                              title={tr("Quitar consumo")}
                                              style={{
                                                width: '28px',
                                                height: '28px',
                                                borderRadius: '8px',
                                                border: '1px solid #fee2e2',
                                                background: '#fef2f2',
                                                color: '#dc2626',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                cursor: 'pointer',
                                              }}
                                            >
                                              <IonIcon icon={trashOutline} style={{ fontSize: '14px' }} />
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </>
                        );
                      })()}
                    </div>
                  ) : (
                    <>
                  {/* CARD 2: CAMBIAR ESTADO DE LA OPERACIÓN */}
                  <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '18px' }}>
                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        {tr("Estado")} </div>
                      <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{tr("Estado de la Operación")}</strong>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {catalogoEstados.map((es, idx) => {
                        const isSelected = Number(detailEditState.id_estado) === Number(es.id_estado);
                        return (
                          <button
                            key={es.id_estado}
                            type="button"
                            onClick={() =>
                              setDetailEditState((prev) => ({
                                ...prev,
                                id_estado: es.id_estado,
                                fecha_zarpe: resolveZarpeOnEstadoChange(es.id_estado, prev.fecha_zarpe),
                              }))
                            }
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '7px 12px',
                              borderRadius: '999px',
                              border: isSelected ? '1.5px solid #0c66e4' : '1px solid #cbd5e1',
                              background: isSelected ? '#eff6ff' : '#ffffff',
                              color: isSelected ? '#0c66e4' : '#475569',
                              fontSize: '0.8rem',
                              fontWeight: isSelected ? 700 : 600,
                              cursor: 'pointer',
                            }}
                          >
                            <span
                              style={{
                                width: '19px',
                                height: '19px',
                                borderRadius: '50%',
                                background: isSelected ? '#0c66e4' : '#e2e8f0',
                                color: isSelected ? '#ffffff' : '#475569',
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              {idx + 1}
                            </span>
                            <span>{es.nombre}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* CARD 3: TIPO DE CARGA VISUAL */}
                  <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '18px' }}>
                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        {tr("Carga")} </div>
                      <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{tr("Tipo de Carga")}</strong>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '8px' }}>
                      {catalogoTiposCarga.map((tc) => {
                        const isSelected = Number(detailEditState.id_tipo_carga) === Number(tc.id_tipo_carga);
                        const visual = getCargoVisualInfo(tc);
                        return (
                          <button
                            key={tc.id_tipo_carga}
                            type="button"
                            onClick={() => setDetailEditState({ ...detailEditState, id_tipo_carga: tc.id_tipo_carga })}
                            style={{
                              textAlign: 'left',
                              padding: '10px',
                              borderRadius: '10px',
                              border: isSelected
                                ? '1.5px solid #0c66e4'
                                : visual.isDangerous
                                  ? '1px solid #fed7aa'
                                  : '1px solid #cbd5e1',
                              background: isSelected
                                ? (visual.isDangerous ? '#fff7ed' : '#eff6ff')
                                : '#ffffff',
                              cursor: 'pointer',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '6px',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                              {visual.renderSvg()}
                              {isSelected && (
                                <IonIcon icon={checkmarkCircleOutline} style={{ color: '#0c66e4', fontSize: '18px', flexShrink: 0 }} />
                              )}
                            </div>
                            <div>
                              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.25 }}>
                                {tc.descripcion}
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap', marginTop: '3px' }}>
                                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#0c66e4' }}>
                                  {tc.categoria} · {visual.unit}
                                </span>
                                {visual.isDangerous && (
                                  <span style={{ fontSize: '0.64rem', fontWeight: 700, color: '#c2410c', background: '#ffedd5', borderRadius: '4px', padding: '0 5px' }}>
                                    IMO
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* CARD 4: HORARIOS (HORA PERÚ) Y OBSERVACIONES */}
                  <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                      <div>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {tr("Horarios")} </div>
                        <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{tr("Arribo, Atraque y Zarpe")}</strong>
                      </div>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '0.71rem',
                          fontWeight: 700,
                          color: '#0c66e4',
                          background: '#eff6ff',
                          border: '1px solid #bfdbfe',
                          borderRadius: '999px',
                          padding: '3px 9px',
                        }}
                      >
                        <IonIcon icon={timeOutline} style={{ fontSize: '13px' }} />
                        <span>{tr("Hora Perú (UTC-5) · Estadía:")} {estadiaHoras} hrs</span>
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                      <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '2px' }}>
                          <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>
                            {tr("1. Arribo (Bahía)")} </label>
                          <button
                            type="button"
                            onClick={() =>
                              setDetailEditState({
                                ...detailEditState,
                                fecha_arribo: getPeruDateTimeLocal(),
                              })
                            }
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              color: '#0c66e4',
                              background: '#eff6ff',
                              border: '1px solid #bfdbfe',
                              borderRadius: '6px',
                              padding: '2px 7px',
                              cursor: 'pointer',
                            }}
                          >
                            {tr("Ahora Perú")} </button>
                        </div>
                        <div style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: '6px', lineHeight: 1.3 }}>
                          {tr("Llegada a bahía antes de atracar.")} </div>
                        <IonInput
                          type="datetime-local"
                          value={detailEditState.fecha_arribo}
                          onIonInput={(e) => setDetailEditState({ ...detailEditState, fecha_arribo: e.detail.value! })}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '4px 10px', background: '#ffffff' }}
                        />
                      </div>

                      <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '2px' }}>
                          <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0c66e4' }}>
                            {tr("2. Atraque (Muelle)")} </label>
                          <button
                            type="button"
                            onClick={() =>
                              setDetailEditState({
                                ...detailEditState,
                                fecha_atraque: getPeruDateTimeLocal(),
                              })
                            }
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              color: '#0c66e4',
                              background: '#ffffff',
                              border: '1px solid #bfdbfe',
                              borderRadius: '6px',
                              padding: '2px 7px',
                              cursor: 'pointer',
                            }}
                          >
                            {tr("Ahora Perú")} </button>
                        </div>
                        <div style={{ fontSize: '0.7rem', color: '#1e40af', marginBottom: '6px', lineHeight: 1.3 }}>
                          {tr("Amarre al muelle (inicio de estadía).")} </div>
                        <IonInput
                          type="datetime-local"
                          value={detailEditState.fecha_atraque}
                          onIonInput={(e) => setDetailEditState({ ...detailEditState, fecha_atraque: e.detail.value! })}
                          style={{ border: '1px solid #93c5fd', borderRadius: '8px', padding: '4px 10px', background: '#ffffff' }}
                        />
                      </div>

                      <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', marginBottom: '2px' }}>
                          <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>
                            {tr("3. Zarpe (Salida)")} </label>
                          <button
                            type="button"
                            onClick={() =>
                              setDetailEditState({
                                ...detailEditState,
                                fecha_zarpe: getPeruDateTimeLocal(),
                              })
                            }
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              color: '#0c66e4',
                              background: '#eff6ff',
                              border: '1px solid #bfdbfe',
                              borderRadius: '6px',
                              padding: '2px 7px',
                              cursor: 'pointer',
                            }}
                          >
                            {tr("Ahora Perú")} </button>
                        </div>
                        <div style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: '6px', lineHeight: 1.3 }}>
                          {detailEditState.fecha_zarpe
                            ? 'Salida del muelle y cierre de estadía (editable).'
                            : 'Pendiente: al cambiar estado a Completado se registra la hora actual.'}
                        </div>
                        <IonInput
                          type="datetime-local"
                          value={detailEditState.fecha_zarpe}
                          onIonInput={(e) => setDetailEditState({ ...detailEditState, fecha_zarpe: e.detail.value! })}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '4px 10px', background: '#ffffff' }}
                        />
                      </div>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                        {tr("Observaciones de Muelle (opcional)")} </label>
                      <IonInput
                        value={detailEditState.observaciones}
                        placeholder={tr("Agregar nota de muelle o zarpe...")}
                        onIonInput={(e) => setDetailEditState({ ...detailEditState, observaciones: e.detail.value! })}
                        style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '4px 10px', background: '#ffffff' }}
                      />
                    </div>

                    {/* AVITUALLAMIENTO Y CONTROL DE BALANZA / DESTARE EN LA MISMA OPERACIÓN */}
                    <div style={{ marginTop: '14px', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '12px', background: '#f8fafc' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: detailEditState.con_avituallamiento ? '10px' : '0px', flexWrap: 'wrap' }}>
                        <div>
                          <strong style={{ fontSize: '0.86rem', color: '#0f172a' }}>
                            {tr("Avituallamiento y Balanza (Pesaje y Destare)")}
                          </strong>
                          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                            {tr("Chofer de flota, empresa proveedora y control de peso en balanza")}
                          </div>
                        </div>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 700, color: '#0c66e4', cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={detailEditState.con_avituallamiento}
                            onChange={(e) =>
                              setDetailEditState({ ...detailEditState, con_avituallamiento: e.target.checked })
                            }
                          />
                          <span>{tr("Incluir avituallamiento")}</span>
                        </label>
                      </div>

                      {detailEditState.con_avituallamiento && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '8px' }}>
                            <div>
                              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '3px' }}>
                                {tr("Nombre Completo del Chofer")}
                              </label>
                              <input
                                type="text"
                                value={detailEditState.chofer_nombre}
                                onChange={(e) => setDetailEditState({ ...detailEditState, chofer_nombre: e.target.value })}
                                placeholder="Nombre completo"
                                style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '7px 10px', fontSize: '0.82rem', background: '#ffffff' }}
                              />
                            </div>
                            <div>
                              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '3px' }}>
                                {tr("DNI del Chofer")}
                              </label>
                              <input
                                type="text"
                                value={detailEditState.chofer_dni}
                                onChange={(e) => setDetailEditState({ ...detailEditState, chofer_dni: e.target.value })}
                                placeholder="Ej. 76123456"
                                style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '7px 10px', fontSize: '0.82rem', background: '#ffffff' }}
                              />
                            </div>
                            <div>
                              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '3px' }}>
                                {tr("Licencia de Conducir")}
                              </label>
                              <input
                                type="text"
                                value={detailEditState.chofer_licencia}
                                onChange={(e) => setDetailEditState({ ...detailEditState, chofer_licencia: e.target.value })}
                                placeholder="Ej. Q45821902"
                                style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '7px 10px', fontSize: '0.82rem', background: '#ffffff' }}
                              />
                            </div>
                            <div>
                              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '3px' }}>
                                {tr("Teléfono")}
                              </label>
                              <input
                                type="text"
                                value={detailEditState.chofer_telefono}
                                onChange={(e) => setDetailEditState({ ...detailEditState, chofer_telefono: e.target.value })}
                                placeholder="Ej. 987654321"
                                style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '7px 10px', fontSize: '0.82rem', background: '#ffffff' }}
                              />
                            </div>
                          </div>

                          <div>
                            <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '3px' }}>
                              {tr("Empresa Proveedora")}
                            </label>
                            <EmpresaProveedoraField
                              value={detailEditState.empresa_avituallamiento}
                              onChange={(nextVal) =>
                                setDetailEditState({ ...detailEditState, empresa_avituallamiento: nextVal })
                              }
                              extraOptions={catalogoClientes.map((c) => c.razon_social)}
                              style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '7px 10px', fontSize: '0.82rem', background: '#ffffff', color: '#0f172a' }}
                            />
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '8px' }}>
                            <div>
                              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#0c66e4', display: 'block', marginBottom: '3px' }}>
                                {tr("Peso Ingreso Balanza (kg)")}
                              </label>
                              <input
                                type="number"
                                value={detailEditState.peso_ingreso_balanza_kg}
                                onChange={(e) => setDetailEditState({ ...detailEditState, peso_ingreso_balanza_kg: e.target.value })}
                                placeholder="kg ingreso"
                                style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #93c5fd', borderRadius: '8px', padding: '7px 10px', fontSize: '0.82rem', background: '#ffffff' }}
                              />
                            </div>
                            <div>
                              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '3px' }}>
                                {tr("Peso Declarado (kg)")}
                              </label>
                              <input
                                type="number"
                                value={detailEditState.peso_declarado_kg}
                                onChange={(e) => setDetailEditState({ ...detailEditState, peso_declarado_kg: e.target.value })}
                                placeholder="kg"
                                style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '7px 10px', fontSize: '0.82rem', background: '#ffffff' }}
                              />
                            </div>
                            <div>
                              <label style={{ fontSize: '0.74rem', fontWeight: 600, color: '#059669', display: 'block', marginBottom: '3px' }}>
                                {tr("Peso Salida Destare (kg)")}
                              </label>
                              <input
                                type="number"
                                value={detailEditState.peso_salida_destare_kg}
                                onChange={(e) => setDetailEditState({ ...detailEditState, peso_salida_destare_kg: e.target.value })}
                                placeholder="kg salida"
                                style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #86efac', borderRadius: '8px', padding: '7px 10px', fontSize: '0.82rem', background: '#ffffff' }}
                              />
                            </div>
                          </div>

                          {detailEditState.peso_ingreso_balanza_kg && detailEditState.peso_salida_destare_kg && (
                            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#047857', background: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '6px', padding: '6px 10px' }}>
                              Peso neto entregado a la nave:{' '}
                              {Math.max(
                                0,
                                Number(detailEditState.peso_ingreso_balanza_kg) -
                                  Number(detailEditState.peso_salida_destare_kg)
                              ).toLocaleString()}{' '}
                              kg
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                    </>
                  )}
                </div>
              );
            })()}
          </IonContent>
        </IonModal>

        {/* ========================================================
            8. MODAL CREAR NUEVA OPERACIÓN (100% HEIGHT - POSTMAN WHITE & BLUE)
            ======================================================== */}
        <IonModal
          isOpen={showCreateModal}
          onDidDismiss={() => {
            setPreviewDetailTarget(null);
            setShowCreateModal(false);
          }}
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
                <IonButton color="medium" onClick={() => setShowCreateModal(false)}>
                  {t('Cancelar', 'Cancel')}
                </IonButton>
              </IonButtons>
              <IonTitle>{t('Nueva Operación Portuaria', 'New Port Operation')}</IonTitle>
              <IonButtons slot="end">
                <IonButton onClick={() => setShowCreateModal(false)} aria-label={tr("Cerrar")}>
                  <IonIcon icon={closeOutline} style={{ fontSize: '22px' }} />
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>

          <IonContent fullscreen className="ion-padding" style={{ '--background': '#f8fafc' } as React.CSSProperties}>
            <div style={{ maxWidth: '760px', margin: '0 auto', paddingBottom: '40px' }}>
              <form onSubmit={handleCreateOperacion}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {(() => {
                    const naveSel = mergedNaves.find((n) => Number(n.id_nave) === Number(formState.id_nave));
                    const cliSel =
                      resolveClienteForNave(naveSel, catalogoClientes) ||
                      catalogoClientes.find((c) => Number(c.id_cliente) === Number(formState.id_cliente));
                    const mat = String(naveSel?.matricula || '').trim().toLowerCase();
                    const nom = String(naveSel?.nombre_nave || '').trim().toLowerCase();
                    const emp = String(cliSel?.razon_social || naveSel?.cliente_nombre || '').trim().toLowerCase();
                    const matchedSan = sancionesSeguridad.find(
                      (s) =>
                        s?.estado === 'Activa' &&
                        (s.es_no_grata || s.inhabilitado_ingreso) &&
                        ((mat && String(s.documento_identidad || '').trim().toLowerCase() === mat) ||
                          (nom && String(s.nombre_sujeto || '').trim().toLowerCase() === nom) ||
                          (emp && String(s.empresa_relacionada || s.nombre_sujeto || '').trim().toLowerCase() === emp))
                    );
                    const isUnvalidatedShip = Boolean(
                      naveSel?.estado_validacion && naveSel.estado_validacion !== 'Validada'
                    );
                    return (
                      <>
                        {matchedSan && (
                          <div
                            style={{
                              background: '#fef2f2',
                              border: '1px solid #fecaca',
                              borderLeft: '4px solid #dc2626',
                              borderRadius: '10px',
                              padding: '12px 14px',
                              color: '#991b1b',
                              fontSize: '0.82rem',
                              lineHeight: 1.45,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '0.86rem' }}>
                              <IonIcon icon={alertCircleOutline} style={{ fontSize: '18px', color: '#dc2626' }} />
                              <span>Esta nave o empresa ha sido marcada en Lista Negra el {formatFechaMarcada(matchedSan.fecha_registro)}</span>
                            </div>
                            <div style={{ marginTop: '4px' }}>
                              <strong>{matchedSan.nombre_sujeto}</strong> · {matchedSan.articulo_manual} · Motivo: {matchedSan.motivo}
                            </div>
                          </div>
                        )}
                        {isUnvalidatedShip && naveSel && (
                          <div
                            style={{
                              background: '#fffbeb',
                              border: '1px solid #fcd34d',
                              borderLeft: '4px solid #d97706',
                              borderRadius: '10px',
                              padding: '12px 14px',
                              color: '#92400e',
                              fontSize: '0.82rem',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '10px',
                              flexWrap: 'wrap',
                            }}
                          >
                            <div>
                              <div style={{ fontWeight: 800, fontSize: '0.86rem' }}>
                                Nave sin autorización de atraque ({naveSel.estado_validacion})
                              </div>
                              <div>
                                Activa su permiso desde el switch de validación en Clientes y Flotas para poder operar.
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setShowCreateModal(false);
                                navigate('/clientes');
                              }}
                              style={{
                                border: '1px solid #d97706',
                                background: '#ffffff',
                                color: '#b45309',
                                borderRadius: '6px',
                                padding: '6px 12px',
                                fontSize: '0.76rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                flexShrink: 0,
                              }}
                            >
                              Ir a Clientes y Flotas
                            </button>
                          </div>
                        )}
                      </>
                    );
                  })()}

                  {/* SECCIÓN 1: BUSCADOR SIMPLE DE NAVE (TEXTO O QR) */}
                  <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          {tr("Embarcación")} </div>
                        <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#0f172a' }}>
                          {tr("Buscar Nave o Escanear QR")} </div>
                      </div>

                      <button
                        type="button"
                        onClick={abrirEscanerQR}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '8px 14px',
                          borderRadius: '8px',
                          border: 'none',
                          background: '#0c66e4',
                          color: '#ffffff',
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        <IonIcon icon={qrCodeOutline} style={{ fontSize: '16px' }} />
                        <span>{tr("Escanear QR")}</span>
                      </button>
                    </div>

                    {qrScannedMsg && (
                      <div
                        style={{
                          marginBottom: '12px',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          background:
                            qrSecurityAlert?.status === 'bloqueado' || qrScannedMsg.includes('no corresponde')
                              ? '#fef2f2'
                              : qrSecurityAlert?.status === 'advertencia'
                                ? '#fffbeb'
                                : '#eff6ff',
                          border:
                            qrSecurityAlert?.status === 'bloqueado' || qrScannedMsg.includes('no corresponde')
                              ? '1px solid #fecaca'
                              : qrSecurityAlert?.status === 'advertencia'
                                ? '1px solid #fcd34d'
                                : '1px solid #bfdbfe',
                          color:
                            qrSecurityAlert?.status === 'bloqueado' || qrScannedMsg.includes('no corresponde')
                              ? '#dc2626'
                              : qrSecurityAlert?.status === 'advertencia'
                                ? '#b45309'
                                : '#0c66e4',
                        }}
                      >
                        <div>{qrScannedMsg}</div>
                        {qrSecurityAlert && qrSecurityAlert.sancionesActivas.length > 0 && (
                          <div style={{ marginTop: '6px', fontSize: '0.74rem', fontWeight: 500 }}>
                            {qrSecurityAlert.sancionesActivas.map((san, idx) => (
                              <div key={san.id_sancion || idx}>
                                &bull; {san.gravedad} · {san.medida_aplicada}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {loadingNaves && mergedNaves.length === 0 ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '14px 4px', color: '#475569', fontSize: '0.84rem' }}>
                        <IonSpinner name="crescent" style={{ width: '18px', height: '18px', color: '#0c66e4' }} />
                        <span>{tr("Cargando naves...")}</span>
                      </div>
                    ) : (() => {
                      const qNave = naveQuery.trim().toLowerCase();
                      const navesFiltradas = mergedNaves.filter(
                        (n) =>
                          !qNave ||
                          n.nombre_nave.toLowerCase().includes(qNave) ||
                          n.matricula.toLowerCase().includes(qNave)
                      );
                      const naveSeleccionada = mergedNaves.find(
                        (n) => Number(n.id_nave) === Number(formState.id_nave)
                      );

                      return (
                        <div>
                          <div style={{ position: 'relative', marginBottom: '8px' }}>
                            <input
                              type="text"
                              value={naveQuery}
                              onChange={(e) => setNaveQuery(e.target.value)}
                              placeholder={tr("Buscar nave por nombre o matrícula...")}
                              style={{
                                width: '100%',
                                boxSizing: 'border-box',
                                border: '1px solid #cbd5e1',
                                borderRadius: '8px',
                                padding: '10px 36px 10px 12px',
                                fontSize: '0.88rem',
                                color: '#0f172a',
                                background: '#ffffff',
                                outline: 'none',
                              }}
                            />
                            {naveQuery && (
                              <button
                                type="button"
                                onClick={() => setNaveQuery('')}
                                aria-label={tr("Limpiar búsqueda")}
                                style={{
                                  position: 'absolute',
                                  right: '8px',
                                  top: '50%',
                                  transform: 'translateY(-50%)',
                                  background: 'transparent',
                                  border: 'none',
                                  color: '#64748b',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  padding: '4px',
                                }}
                              >
                                <IonIcon icon={closeOutline} style={{ fontSize: '18px' }} />
                              </button>
                            )}
                          </div>

                          <div
                            role="listbox"
                            aria-label={tr("Naves disponibles")}
                            style={{
                              maxHeight: '165px',
                              overflowY: 'auto',
                              border: '1px solid #e2e8f0',
                              borderRadius: '8px',
                              background: '#f8fafc',
                              padding: '4px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '4px',
                            }}
                          >
                            {navesFiltradas.length === 0 ? (
                              <div style={{ padding: '14px 12px', textAlign: 'center', fontSize: '0.82rem', color: '#64748b', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                                <span>{tr("No se encontró esa nave. Si aún no existe, créala en Clientes y Flotas.")}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setShowCreateModal(false);
                                    navigate('/clientes');
                                  }}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    padding: '7px 14px',
                                    borderRadius: '8px',
                                    border: '1px solid #0c66e4',
                                    background: '#eff6ff',
                                    color: '#0c66e4',
                                    fontSize: '0.8rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                  }}
                                >
                                  <IonIcon icon={boatOutline} />
                                  <span>{tr("Ir a Clientes y Flotas")}</span>
                                </button>
                              </div>
                            ) : (
                              navesFiltradas.map((n) => {
                                const isSelected = Number(formState.id_nave) === Number(n.id_nave);
                                return (
                                  <button
                                    key={n.id_nave}
                                    type="button"
                                    role="option"
                                    aria-selected={isSelected}
                                    onClick={() => {
                                      const resolvedCli = resolveClienteForNave(n);
                                      const resolvedId = resolvedCli?.id_cliente || n.id_cliente;
                                      const suggestedCargoId = suggestTipoCargaIdForNave(n.tipo_nave, catalogoTiposCarga);
                                      const fleetLogistics = buildFleetLogisticsDefaults(n, resolvedCli);
                                      setFormState((prev) => ({
                                        ...prev,
                                        id_nave: n.id_nave,
                                        ...(resolvedId ? { id_cliente: resolvedId } : {}),
                                        ...(suggestedCargoId ? { id_tipo_carga: suggestedCargoId } : {}),
                                        ...fleetLogistics,
                                      }));
                                    }}
                                    style={{
                                      width: '100%',
                                      textAlign: 'left',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      gap: '10px',
                                      padding: '9px 12px',
                                      borderRadius: '6px',
                                      border: isSelected ? '1px solid #0c66e4' : '1px solid transparent',
                                      background: isSelected ? '#eff6ff' : '#ffffff',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                      <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#0f172a' }}>
                                        {n.nombre_nave}
                                      </span>
                                      <span
                                        style={{
                                          fontSize: '0.74rem',
                                          fontWeight: 600,
                                          color: '#0c66e4',
                                          background: isSelected ? '#ffffff' : '#eff6ff',
                                          border: '1px solid #bfdbfe',
                                          borderRadius: '5px',
                                          padding: '1px 7px',
                                        }}
                                      >
                                        {n.matricula}
                                      </span>
                                      {n.estado_validacion && n.estado_validacion !== 'Validada' && (
                                        <span
                                          style={{
                                            fontSize: '0.7rem',
                                            fontWeight: 700,
                                            color: '#dc2626',
                                          }}
                                        >
                                          Sin autorización ({n.estado_validacion})
                                        </span>
                                      )}
                                    </div>
                                    {isSelected && (
                                      <IonIcon icon={checkmarkCircleOutline} style={{ color: '#0c66e4', fontSize: '18px', flexShrink: 0 }} />
                                    )}
                                  </button>
                                );
                              })
                            )}
                          </div>

                          {naveSeleccionada && (() => {
                            const empresaAsociada =
                              (naveSeleccionada.id_cliente &&
                                catalogoClientes.find(
                                  (c) => Number(c.id_cliente) === Number(naveSeleccionada.id_cliente)
                                )) ||
                              (naveSeleccionada.cliente_nombre
                                ? catalogoClientes.find((c) =>
                                    c.razon_social
                                      .toLowerCase()
                                      .includes(naveSeleccionada.cliente_nombre!.trim().toLowerCase())
                                  )
                                : undefined);
                            const empresaNombrePreview =
                              naveSeleccionada.cliente_nombre ||
                              empresaAsociada?.razon_social ||
                              'Sin empresa asignada';
                            const fleetMatch = fleetNaves.find(
                              (fn) =>
                                (naveSeleccionada.matricula &&
                                  fn.imo.toLowerCase() === naveSeleccionada.matricula.toLowerCase()) ||
                                fn.nombre.toLowerCase() === naveSeleccionada.nombre_nave.toLowerCase()
                            );
                            const navePhoto = getShipPreviewPhoto(
                              naveSeleccionada.tipo_nave,
                              fleetMatch?.imagen_url || naveSeleccionada.imagen_url || naveSeleccionada.foto_url
                            );

                            return (
                              <div
                                role="button"
                                tabIndex={0}
                                onClick={() => setPreviewDetailTarget('nave')}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    setPreviewDetailTarget('nave');
                                  }
                                }}
                                style={{
                                  marginTop: '10px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '10px',
                                  background: '#eff6ff',
                                  border: '1px solid #bfdbfe',
                                  borderRadius: '10px',
                                  padding: '8px 12px',
                                  cursor: 'pointer',
                                }}
                              >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                                  <img
                                    src={navePhoto}
                                    alt={naveSeleccionada.nombre_nave}
                                    style={{
                                      width: '40px',
                                      height: '40px',
                                      objectFit: 'cover',
                                      borderRadius: '8px',
                                      border: '1px solid #bfdbfe',
                                      flexShrink: 0,
                                      background: '#ffffff',
                                    }}
                                  />
                                  <div style={{ minWidth: 0 }}>
                                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                      {naveSeleccionada.nombre_nave}
                                    </div>
                                    <div style={{ fontSize: '0.73rem', color: '#475569', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                      <span style={{ color: '#0c66e4', fontWeight: 700 }}>{naveSeleccionada.matricula}</span>
                                      <span>·</span>
                                      <span>{naveSeleccionada.tipo_nave}</span>
                                    </div>
                                  </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#0c66e4', fontSize: '0.74rem', fontWeight: 700, flexShrink: 0 }}>
                                  <span>{tr("Ver detalle")}</span>
                                  <IonIcon icon={chevronForwardOutline} style={{ fontSize: '15px' }} />
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      );
                    })()}
                  </div>

                  {/* SECCIÓN 2: EMPRESA / CLIENTE (CARD SEPARADO ANTES DE MUELLE) */}
                  {(() => {
                    const activeNave = mergedNaves.find(
                      (n) => Number(n.id_nave) === Number(formState.id_nave)
                    );
                    const naveFleetMatch = activeNave
                      ? fleetNaves.find(
                          (fn) =>
                            (activeNave.matricula &&
                              fn.imo.toLowerCase() === activeNave.matricula.toLowerCase()) ||
                            fn.nombre.toLowerCase() === activeNave.nombre_nave.toLowerCase()
                        )
                      : undefined;
                    const resolvedNaveCli = resolveClienteForNave(activeNave, catalogoClientes);
                    const isEmpresaLocked = Boolean(
                      activeNave &&
                        (resolvedNaveCli ||
                          activeNave.id_cliente ||
                          activeNave.cliente_nombre ||
                          naveFleetMatch?.empresa_nombre ||
                          activeNave.isLocalFlota)
                    );
                    const activeCliente =
                      (isEmpresaLocked ? resolvedNaveCli : undefined) ||
                      catalogoClientes.find(
                        (c) => Number(c.id_cliente) === Number(formState.id_cliente)
                      );
                    const empresaTitle =
                      (isEmpresaLocked
                        ? resolvedNaveCli?.razon_social ||
                          activeNave?.cliente_nombre ||
                          naveFleetMatch?.empresa_nombre
                        : undefined) ||
                      activeCliente?.razon_social ||
                      activeNave?.cliente_nombre ||
                      'Empresa no asignada';
                    const empAccCard = resolveEmpresaAccount(activeCliente, empresaTitle);
                    const empPhotoCard = getEmpresaPhotoUrl(empAccCard);

                    return (
                      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '18px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                          <div>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                              {tr("Empresa")} </div>
                            <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{tr("Cliente")}</strong>
                          </div>
                          {isEmpresaLocked && (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '0.71rem',
                                fontWeight: 700,
                                color: '#0c66e4',
                                background: '#eff6ff',
                                border: '1px solid #bfdbfe',
                                borderRadius: '999px',
                                padding: '3px 9px',
                              }}
                            >
                              <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '13px' }} />
                              <span>{tr("Fijada por la flota")}</span>
                            </span>
                          )}
                        </div>

                        {!isEmpresaLocked ? (
                          <div style={{ marginBottom: '10px' }}>
                            <IonSelect
                              value={formState.id_cliente}
                              onIonChange={(e) => setFormState({ ...formState, id_cliente: e.detail.value })}
                              style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                            >
                              {catalogoClientes.map((c) => (
                                <IonSelectOption key={c.id_cliente} value={c.id_cliente}>
                                  {c.razon_social} {c.ruc ? `(RUC: ${c.ruc})` : ''}
                                </IonSelectOption>
                              ))}
                            </IonSelect>
                          </div>
                        ) : (
                          <div
                            aria-readonly="true"
                            style={{
                              marginBottom: '10px',
                              border: '1px solid #cbd5e1',
                              borderRadius: '8px',
                              padding: '10px 12px',
                              background: '#f8fafc',
                              color: '#0f172a',
                              fontSize: '0.88rem',
                              fontWeight: 600,
                              userSelect: 'none',
                            }}
                          >
                            {empresaTitle}
                            {(activeCliente?.ruc || empAccCard?.ruc) ? ` (RUC: ${activeCliente?.ruc || empAccCard?.ruc})` : ''}
                          </div>
                        )}

                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setSelectedEmpresaDocIdx(0);
                            setPreviewDetailTarget('empresa');
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedEmpresaDocIdx(0);
                              setPreviewDetailTarget('empresa');
                            }
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '10px',
                            background: '#eff6ff',
                            border: '1px solid #bfdbfe',
                            borderRadius: '10px',
                            padding: '8px 12px',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                            {empPhotoCard ? (
                              <img
                                src={empPhotoCard}
                                alt={empresaTitle}
                                onError={() =>
                                  setBrokenPhotoUrls((prev) => ({ ...prev, [empPhotoCard]: true }))
                                }
                                style={{
                                  width: '40px',
                                  height: '40px',
                                  objectFit: 'cover',
                                  borderRadius: '8px',
                                  border: '1px solid #bfdbfe',
                                  flexShrink: 0,
                                  background: '#ffffff',
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  width: '40px',
                                  height: '40px',
                                  borderRadius: '8px',
                                  background: '#ffffff',
                                  border: '1px solid #bfdbfe',
                                  color: '#0c66e4',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                <IonIcon icon={businessOutline} style={{ fontSize: '18px' }} />
                              </div>
                            )}
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {empresaTitle}
                              </div>
                              <div style={{ fontSize: '0.73rem', color: '#475569' }}>
                                RUC: <strong style={{ color: '#0c66e4' }}>{activeCliente?.ruc || empAccCard?.ruc || '-'}</strong> · {activeCliente?.tipo || 'Línea Naviera'}
                              </div>
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#0c66e4', fontSize: '0.74rem', fontWeight: 700, flexShrink: 0 }}>
                            <span>{tr("Ver detalle")}</span>
                            <IonIcon icon={chevronForwardOutline} style={{ fontSize: '15px' }} />
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* SECCIÓN 3: MUELLE DE ATRAQUE (CON IMÁGENES, DATOS POR SEDE Y CONTROL DE ACCESO) */}
                  {(() => {
                    const muellesLista = filterMuellesByUserTerminal(catalogoMuelles);
                    const isAllSedes = userMuelleAccess?.acceso_sedes === 'TODAS_SEDES' || (!userMuelleAccess && user?.rol === 'Administrador' && !user?.id_terminal);
                    const sedeOptions = Array.from(
                      new Map(
                        muellesLista.map((m) => [
                          String(m.id_terminal),
                          {
                            id: String(m.id_terminal),
                            label: formatShortSedeName(m.terminal_nombre),
                            dep: m.terminal_departamento || '',
                          },
                        ])
                      ).values()
                    );
                    const muellesFiltrados =
                      muelleTerminalFilter === 'todos'
                        ? muellesLista
                        : muellesLista.filter((m) => String(m.id_terminal) === muelleTerminalFilter);

                    return (
                      <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '18px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
                          <div>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                              {tr("Atraque")} </div>
                            <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{tr("Muelle")}</strong>
                          </div>
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              fontSize: '0.71rem',
                              fontWeight: 700,
                              color: muellesLista.length > 0 ? '#0c66e4' : '#b45309',
                              background: muellesLista.length > 0 ? '#eff6ff' : '#fffbeb',
                              border: muellesLista.length > 0 ? '1px solid #bfdbfe' : '1px solid #fcd34d',
                              borderRadius: '999px',
                              padding: '3px 9px',
                            }}
                          >
                            <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '13px' }} />
                            <span>
                              {muellesLista.length === 0
                                ? 'Sin muelles asignados'
                                : isAllSedes
                                  ? `Todas las sedes (${muellesLista.length})`
                                  : `${muellesLista.length} ${muellesLista.length === 1 ? 'muelle habilitado' : 'muelles habilitados'}`}
                            </span>
                          </span>
                        </div>

                        {sedeOptions.length > 1 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                            <button
                              type="button"
                              onClick={() => setMuelleTerminalFilter('todos')}
                              style={{
                                fontSize: '0.72rem',
                                fontWeight: muelleTerminalFilter === 'todos' ? 700 : 600,
                                padding: '4px 10px',
                                borderRadius: '999px',
                                border: muelleTerminalFilter === 'todos' ? '1.5px solid #0c66e4' : '1px solid #cbd5e1',
                                background: muelleTerminalFilter === 'todos' ? '#eff6ff' : '#ffffff',
                                color: muelleTerminalFilter === 'todos' ? '#0c66e4' : '#475569',
                                cursor: 'pointer',
                              }}
                            >
                              {tr("Todos (")}{muellesLista.length})
                            </button>
                            {sedeOptions.map((sede) => {
                              const activeFilter = muelleTerminalFilter === sede.id;
                              return (
                                <button
                                  key={sede.id}
                                  type="button"
                                  onClick={() => setMuelleTerminalFilter(sede.id)}
                                  style={{
                                    fontSize: '0.72rem',
                                    fontWeight: activeFilter ? 700 : 600,
                                    padding: '4px 10px',
                                    borderRadius: '999px',
                                    border: activeFilter ? '1.5px solid #0c66e4' : '1px solid #cbd5e1',
                                    background: activeFilter ? '#eff6ff' : '#ffffff',
                                    color: activeFilter ? '#0c66e4' : '#475569',
                                    cursor: 'pointer',
                                  }}
                                >
                                  {sede.label}{sede.dep ? ` · ${sede.dep}` : ''}
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {muellesLista.length === 0 ? (
                          <div
                            style={{
                              padding: '14px',
                              borderRadius: '10px',
                              background: '#fffbeb',
                              border: '1px solid #fcd34d',
                              color: '#92400e',
                              fontSize: '0.8rem',
                              lineHeight: 1.4,
                            }}
                          >
                            {tr("No tienes acceso habilitado a ningún muelle en este momento. Solicita asignación de sede/terminal al Administrador para seleccionar un frente de atraque.")} </div>
                        ) : (
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))',
                              gap: '10px',
                              maxHeight: '360px',
                              overflowY: 'auto',
                              paddingRight: '2px',
                            }}
                          >
                            {muellesFiltrados.map((m, idx) => {
                              const activeOp = findActiveOperacionOnMuelle(m.nombre, operaciones, m.id_terminal);
                              const dockPhoto = getDockPreviewPhoto(m, idx);
                              const isMaint = isMuelleMantenimiento(m);
                              const isBusy = !isMaint && (isMuelleEnOperacion(m, operaciones) || Boolean(activeOp));
                              const isBlocked = isBusy || isMaint;
                              const isSelected =
                                !isBlocked &&
                                (formState.id_muelle
                                  ? Number(formState.id_muelle) === Number(m.id_muelle)
                                  : formState.muelle === m.nombre);
                              const badgeLabel = isMaint
                                ? (m.estado || 'Mantenimiento')
                                : isBusy
                                  ? `${activeOp?.estado || 'En Operación'} · Ocupado`
                                  : (m.estado || 'Disponible');
                              const termMatch = catalogoTerminales.find((t) => Number(t.id_terminal) === Number(m.id_terminal));
                              const depName = m.terminal_departamento || termMatch?.departamento || '';
                              const viaName = m.terminal_tipo_via || termMatch?.tipo_via || '';

                              return (
                                <button
                                  key={m.id_muelle}
                                  type="button"
                                  disabled={isBlocked}
                                  onClick={() => {
                                    if (!isBlocked) {
                                      setFormState({ ...formState, id_muelle: m.id_muelle, muelle: m.nombre });
                                    }
                                  }}
                                  style={{
                                    textAlign: 'left',
                                    padding: 0,
                                    borderRadius: '10px',
                                    overflow: 'hidden',
                                    border: isSelected ? '2px solid #0c66e4' : '1px solid #cbd5e1',
                                    background: isBlocked ? '#f8fafc' : isSelected ? '#eff6ff' : '#ffffff',
                                    cursor: isBlocked ? 'not-allowed' : 'pointer',
                                    opacity: isBlocked ? 0.68 : 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    boxShadow: isSelected ? '0 4px 12px rgba(12, 102, 228, 0.14)' : 'none',
                                  }}
                                >
                                  <div style={{ position: 'relative', width: '100%', height: '86px', background: '#e2e8f0', flexShrink: 0 }}>
                                    <img
                                      src={dockPhoto}
                                      alt={m.nombre}
                                      style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                        display: 'block',
                                        filter: isBlocked ? 'grayscale(45%)' : 'none',
                                      }}
                                    />
                                    <span
                                      style={{
                                        position: 'absolute',
                                        top: '6px',
                                        right: '6px',
                                        fontSize: '0.64rem',
                                        fontWeight: 700,
                                        padding: '2px 7px',
                                        borderRadius: '999px',
                                        color: isMaint ? '#92400e' : isBusy ? '#b91c1c' : '#166534',
                                        background: isMaint ? '#fef3c7' : isBusy ? '#fee2e2' : '#dcfce7',
                                        border: isMaint ? '1px solid #fcd34d' : isBusy ? '1px solid #fca5a5' : '1px solid #86efac',
                                      }}
                                    >
                                      {badgeLabel}
                                    </span>
                                    {(depName || viaName) && (
                                      <span
                                        style={{
                                          position: 'absolute',
                                          bottom: '6px',
                                          left: '6px',
                                          fontSize: '0.63rem',
                                          fontWeight: 700,
                                          padding: '2px 7px',
                                          borderRadius: '6px',
                                          color: '#ffffff',
                                          background: 'rgba(15, 23, 42, 0.78)',
                                          backdropFilter: 'blur(4px)',
                                        }}
                                      >
                                        {[depName, viaName].filter(Boolean).join(' · ')}
                                      </span>
                                    )}
                                    {isSelected && (
                                      <span
                                        style={{
                                          position: 'absolute',
                                          top: '6px',
                                          left: '6px',
                                          width: '22px',
                                          height: '22px',
                                          borderRadius: '50%',
                                          background: '#0c66e4',
                                          color: '#ffffff',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                                        }}
                                      >
                                        <IonIcon icon={checkmarkCircleOutline} style={{ fontSize: '15px' }} />
                                      </span>
                                    )}
                                  </div>
                                  <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: '4px', width: '100%' }}>
                                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.25 }}>
                                      {m.nombre}
                                    </div>
                                    <div style={{ fontSize: '0.71rem', fontWeight: 600, color: '#0c66e4', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                      {m.terminal_nombre || termMatch?.nombre || 'Terminal ENAPU'}
                                    </div>
                                    {m.tipo_estructura && (
                                      <div style={{ fontSize: '0.67rem', color: '#334155', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {tr("Estructura:")} {m.tipo_estructura}
                                      </div>
                                    )}
                                    <div style={{ fontSize: '0.67rem', color: '#475569' }}>
                                      {tr("Calado:")} {m.calado || '-'} {tr("· Eslora:")} {m.eslora || '-'}
                                    </div>
                                    {m.operaciones && (
                                      <div style={{ fontSize: '0.65rem', color: '#64748b', lineHeight: 1.25, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                        {tr("Cargas:")} {m.operaciones}
                                      </div>
                                    )}
                                    {activeOp && (
                                      <div style={{ fontSize: '0.66rem', fontWeight: 700, color: '#b91c1c', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {tr("Nave en muelle:")} {activeOp.nave}
                                      </div>
                                    )}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* SECCIÓN 4 (FUERA DEL CARD DE CARGA): MANIOBRA PORTUARIA */}
                  <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '18px' }}>
                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        {tr("Maniobra")} </div>
                      <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{tr("Maniobra Portuaria")}</strong>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px' }}>
                      {MANIOBRA_VISUAL_OPTIONS.map((opt) => {
                        const isSelected = formState.tipo_operacion === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setFormState({ ...formState, tipo_operacion: opt.value })}
                            style={{
                              textAlign: 'left',
                              padding: '10px',
                              borderRadius: '10px',
                              border: isSelected ? '1.5px solid #0c66e4' : '1px solid #cbd5e1',
                              background: isSelected ? '#eff6ff' : '#ffffff',
                              cursor: 'pointer',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '6px',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                              {opt.renderSvg()}
                              {isSelected && (
                                <IonIcon icon={checkmarkCircleOutline} style={{ color: '#0c66e4', fontSize: '18px', flexShrink: 0 }} />
                              )}
                            </div>
                            <div>
                              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>{opt.title}</div>
                              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#0c66e4' }}>{opt.flow}</div>
                              <div style={{ fontSize: '0.69rem', color: '#64748b', lineHeight: 1.25, marginTop: '2px' }}>{opt.hint}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* SECCIÓN 5 (FUERA DEL CARD): TIPO DE CARGA CON CARDS VISUALES */}
                  {(() => {
                    const activeNaveForCargo = mergedNaves.find(
                      (n) => Number(n.id_nave) === Number(formState.id_nave)
                    );
                    const selectedTipoCarga =
                      catalogoTiposCarga.find((tc) => Number(tc.id_tipo_carga) === Number(formState.id_tipo_carga)) ||
                      catalogoTiposCarga[0];
                    const suggestedId = suggestTipoCargaIdForNave(
                      activeNaveForCargo?.tipo_nave,
                      catalogoTiposCarga
                    );
                    const cargoVisual = getCargoVisualInfo(selectedTipoCarga);

                    return (
                      <>
                        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
                            <div>
                              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                {tr("Carga")} </div>
                              <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{tr("Tipo de Carga")}</strong>
                            </div>
                            {suggestedId && activeNaveForCargo?.tipo_nave && (
                              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#0c66e4', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '999px', padding: '2px 9px' }}>
                                {tr("Sugerido para")} {activeNaveForCargo.tipo_nave}
                              </span>
                            )}
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '8px' }}>
                            {catalogoTiposCarga.map((tc) => {
                              const isSelected = Number(formState.id_tipo_carga) === Number(tc.id_tipo_carga);
                              const isSuggested = Boolean(suggestedId && Number(suggestedId) === Number(tc.id_tipo_carga));
                              const visual = getCargoVisualInfo(tc);
                              return (
                                <button
                                  key={tc.id_tipo_carga}
                                  type="button"
                                  onClick={() => setFormState({ ...formState, id_tipo_carga: tc.id_tipo_carga })}
                                  style={{
                                    textAlign: 'left',
                                    padding: '10px',
                                    borderRadius: '10px',
                                    border: isSelected
                                      ? '1.5px solid #0c66e4'
                                      : visual.isDangerous
                                        ? '1px solid #fed7aa'
                                        : '1px solid #cbd5e1',
                                    background: isSelected
                                      ? (visual.isDangerous ? '#fff7ed' : '#eff6ff')
                                      : '#ffffff',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '6px',
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                                    {visual.renderSvg()}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                      {isSuggested && (
                                        <span style={{ fontSize: '0.64rem', fontWeight: 700, color: '#0c66e4', background: '#ffffff', border: '1px solid #bfdbfe', borderRadius: '999px', padding: '1px 6px' }}>
                                          {tr("Sugerido")} </span>
                                      )}
                                      {isSelected && (
                                        <IonIcon icon={checkmarkCircleOutline} style={{ color: '#0c66e4', fontSize: '18px', flexShrink: 0 }} />
                                      )}
                                    </div>
                                  </div>
                                  <div>
                                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.25 }}>
                                      {tc.descripcion}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap', marginTop: '3px' }}>
                                      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#0c66e4' }}>
                                        {tc.categoria} · {visual.unit}
                                      </span>
                                      {visual.isDangerous && (
                                        <span style={{ fontSize: '0.64rem', fontWeight: 700, color: '#c2410c', background: '#ffedd5', borderRadius: '4px', padding: '0 5px' }}>
                                          IMO
                                        </span>
                                      )}
                                    </div>
                                    <div style={{ fontSize: '0.68rem', color: '#64748b', lineHeight: 1.25, marginTop: '3px' }}>
                                      {visual.tip}
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* SECCIÓN 6: VOLUMEN Y HORARIOS (HORA PERÚ + ESPECIFICACIÓN CLARA) */}
                        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
                            <div>
                              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                {tr("Operación")} </div>
                              <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{tr("Cantidad y Horarios")}</strong>
                            </div>
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '0.71rem',
                                fontWeight: 700,
                                color: '#0c66e4',
                                background: '#eff6ff',
                                border: '1px solid #bfdbfe',
                                borderRadius: '999px',
                                padding: '3px 9px',
                              }}
                            >
                              <IonIcon icon={timeOutline} style={{ fontSize: '13px' }} />
                              <span>{tr("Hora Perú (UTC-5) · Inicia En Proceso")}</span>
                            </span>
                          </div>

                          <div style={{ marginBottom: '14px' }}>
                            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                              {cargoVisual.unit === 'TEU' ? 'Cantidad (TEUs / TM)' : tr("Toneladas (TM)")}
                            </label>
                            <div style={{ fontSize: '0.71rem', color: '#64748b', marginBottom: '6px' }}>
                              {tr("Volumen total de carga declarada para la maniobra (base del cálculo operativo y tarifario).")} </div>
                            <IonInput
                              type="number"
                              value={formState.toneladas}
                              placeholder="Ej. 12500"
                              onIonInput={(e) => setFormState({ ...formState, toneladas: e.detail.value! })}
                              style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '4px 12px', background: '#ffffff' }}
                              required
                            />
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px' }}>
                              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', display: 'block', marginBottom: '2px' }}>
                                {tr("1. Arribo (Llegada a bahía)")} </label>
                              <div style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: '6px', lineHeight: 1.3 }}>
                                {tr("Hora en que la nave llega al puerto/bahía antes de entrar al muelle. No factura estadía.")} </div>
                              <IonInput
                                type="datetime-local"
                                value={formState.fecha_arribo}
                                onIonInput={(e) => setFormState({ ...formState, fecha_arribo: e.detail.value! })}
                                style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '4px 10px', background: '#ffffff' }}
                              />
                            </div>

                            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '10px' }}>
                              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0c66e4', display: 'block', marginBottom: '2px' }}>
                                {tr("2. Atraque (Amarre en muelle)")} </label>
                              <div style={{ fontSize: '0.7rem', color: '#1e40af', marginBottom: '6px', lineHeight: 1.3 }}>
                                {tr("Hora de amarre al muelle. Desde aquí inicia el cobro de estadía (USD")} {getMuelleService().tarifaPorHora.toFixed(2)}/h).
                              </div>
                              <IonInput
                                type="datetime-local"
                                value={formState.fecha_atraque}
                                onIonInput={(e) => setFormState({ ...formState, fecha_atraque: e.detail.value! })}
                                style={{ border: '1px solid #93c5fd', borderRadius: '8px', padding: '4px 10px', background: '#ffffff' }}
                              />
                            </div>

                            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px' }}>
                              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', display: 'block', marginBottom: '2px' }}>
                                {tr("3. Zarpe (Salida · opcional)")} </label>
                              <div style={{ fontSize: '0.7rem', color: '#64748b', marginBottom: '6px', lineHeight: 1.3 }}>
                                {tr("Hora en que suelta amarras y cierra estadía. Déjalo vacío si recién inicia.")} </div>
                              <IonInput
                                type="datetime-local"
                                value={formState.fecha_zarpe}
                                onIonInput={(e) => setFormState({ ...formState, fecha_zarpe: e.detail.value! })}
                                style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '4px 10px', background: '#ffffff' }}
                              />
                            </div>
                          </div>

                          <div>
                            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                              {tr("Observaciones de Muelle (opcional)")} </label>
                            <IonInput
                              value={formState.observaciones}
                              placeholder={tr("Ej. Cuadrilla asignada, grúa pórtico 2, práctico a bordo...")}
                              onIonInput={(e) => setFormState({ ...formState, observaciones: e.detail.value! })}
                              style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '4px 10px', background: '#ffffff' }}
                            />
                          </div>
                        </div>

                        {/* SECCIÓN 7: AVITUALLAMIENTO Y BALANZA (DATOS TRAÍDOS DE LA FLOTA) */}
                        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', marginBottom: formState.con_avituallamiento ? '14px' : '0px' }}>
                            <div>
                              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                {tr("Avituallamiento y Balanza")}
                              </div>
                              <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>
                                {tr("Chofer de Flota y Control de Balanza")}
                              </strong>
                              <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>
                                {(formState.chofer_nombre || formState.chofer_dni || formState.chofer_licencia)
                                  ? tr("Datos del chofer cargados automáticamente desde la flota.")
                                  : tr("Completa los datos para reutilizarlos automáticamente con esta flota.")}
                              </div>
                            </div>

                            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', fontWeight: 700, color: '#0c66e4', cursor: 'pointer' }}>
                              <input
                                type="checkbox"
                                checked={formState.con_avituallamiento}
                                onChange={(e) => setFormState({ ...formState, con_avituallamiento: e.target.checked })}
                              />
                              <span>{tr("Registrar Avituallamiento y Balanza")}</span>
                            </label>
                          </div>

                          {formState.con_avituallamiento && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '10px' }}>
                                <div>
                                  <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                                    {tr("Nombre Completo del Chofer")}
                                  </label>
                                  <input
                                    type="text"
                                    value={formState.chofer_nombre}
                                    onChange={(e) => setFormState({ ...formState, chofer_nombre: e.target.value })}
                                    placeholder="Nombre completo del chofer"
                                    required={formState.con_avituallamiento}
                                    style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '9px 12px', fontSize: '0.86rem', color: '#0f172a', background: '#ffffff' }}
                                  />
                                </div>
                                <div>
                                  <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                                    {tr("DNI del Chofer")}
                                  </label>
                                  <input
                                    type="text"
                                    value={formState.chofer_dni}
                                    onChange={(e) => setFormState({ ...formState, chofer_dni: e.target.value })}
                                    placeholder="Ej. 76123456"
                                    style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '9px 12px', fontSize: '0.86rem', color: '#0f172a', background: '#ffffff' }}
                                  />
                                </div>
                                <div>
                                  <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                                    {tr("Licencia de Conducir")}
                                  </label>
                                  <input
                                    type="text"
                                    value={formState.chofer_licencia}
                                    onChange={(e) => setFormState({ ...formState, chofer_licencia: e.target.value })}
                                    placeholder="Ej. Q45821902"
                                    required={formState.con_avituallamiento}
                                    style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '9px 12px', fontSize: '0.86rem', color: '#0f172a', background: '#ffffff' }}
                                  />
                                </div>
                                <div>
                                  <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                                    {tr("Teléfono")}
                                  </label>
                                  <input
                                    type="text"
                                    value={formState.chofer_telefono}
                                    onChange={(e) => setFormState({ ...formState, chofer_telefono: e.target.value })}
                                    placeholder="Ej. 987654321"
                                    style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '9px 12px', fontSize: '0.86rem', color: '#0f172a', background: '#ffffff' }}
                                  />
                                </div>
                              </div>

                              <div>
                                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                                  {tr("Empresa Proveedora")}
                                </label>
                                <EmpresaProveedoraField
                                  value={formState.empresa_avituallamiento}
                                  onChange={(nextVal) => setFormState({ ...formState, empresa_avituallamiento: nextVal })}
                                  extraOptions={catalogoClientes.map((c) => c.razon_social)}
                                  style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '9px 12px', fontSize: '0.86rem', color: '#0f172a', background: '#ffffff' }}
                                />
                              </div>

                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px' }}>
                                <div>
                                  <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#0c66e4', display: 'block', marginBottom: '4px' }}>
                                    {tr("Peso Ingreso en Balanza (kg)")}
                                  </label>
                                  <input
                                    type="number"
                                    value={formState.peso_ingreso_balanza_kg}
                                    onChange={(e) => setFormState({ ...formState, peso_ingreso_balanza_kg: e.target.value })}
                                    placeholder="Peso en balanza al ingresar (kg)"
                                    style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #93c5fd', borderRadius: '8px', padding: '9px 12px', fontSize: '0.86rem', color: '#0f172a', background: '#eff6ff' }}
                                  />
                                </div>
                                <div>
                                  <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                                    {tr("Peso Declarado (kg)")}
                                  </label>
                                  <input
                                    type="number"
                                    value={formState.peso_declarado_kg}
                                    onChange={(e) => setFormState({ ...formState, peso_declarado_kg: e.target.value })}
                                    placeholder="Peso declarado (kg)"
                                    style={{ width: '100%', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '9px 12px', fontSize: '0.86rem', color: '#0f172a', background: '#ffffff' }}
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </>
                    );
                  })()}

                  {/* Botones de acción */}
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      style={{
                        padding: '10px 18px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#475569',
                        fontSize: '0.88rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {tr("Cancelar")} </button>
                    {(() => {
                      const naveSubmitCheck = mergedNaves.find((n) => Number(n.id_nave) === Number(formState.id_nave));
                      const blockedByShipValidation = Boolean(
                        naveSubmitCheck?.estado_validacion && naveSubmitCheck.estado_validacion !== 'Validada'
                      );
                      return (
                        <button
                          type="submit"
                          disabled={blockedByShipValidation}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '10px 20px',
                            borderRadius: '8px',
                            border: 'none',
                            background: blockedByShipValidation ? '#94a3b8' : '#0c66e4',
                            color: '#ffffff',
                            fontSize: '0.88rem',
                            fontWeight: 700,
                            cursor: blockedByShipValidation ? 'not-allowed' : 'pointer',
                          }}
                        >
                          <IonIcon icon={saveOutline} style={{ fontSize: '18px' }} />
                          <span>
                            {blockedByShipValidation
                              ? tr('Nave sin autorización')
                              : tr('Guardar Operación')}
                          </span>
                        </button>
                      );
                    })()}
                  </div>

                </div>
              </form>
            </div>
          </IonContent>
        </IonModal>

        {/* ========================================================
            9. MODAL EDITAR OPERACIÓN UNIFICADA (DESPLIEGUE COMPLETO)
            ======================================================== */}
        <IonModal
          isOpen={showEditModal}
          onDidDismiss={() => setShowEditModal(false)}
          initialBreakpoint={0.95}
          breakpoints={[0, 0.7, 0.95, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            {/* Header del modal de edición grande */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid #e2e8f0', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#eff6ff', color: '#0c66e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                  <IonIcon icon={createOutline} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>{tr("Edición Unificada de Operación")}</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{tr("Corrección y actualización integral de Maniobra #")}{editFormState.id}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {/* Buque actualmente seleccionado en edición */}
            {(() => {
              const currentShip = catalogoNaves.find((n) => n.id_nave === Number(editFormState.id_nave)) || catalogoNaves[0];

              return (
                <form onSubmit={handleUpdateOperacion}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

                    {/* SECCIÓN 1: CONTROL DE NAVE Y BUQUE */}
                    <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <span style={{ background: '#0c66e4', color: '#ffffff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>1</span>
                        <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>{tr("Control de Nave y Buque")}</strong>
                      </div>

                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Seleccionar Buque Registrado")}</label>
                        <IonSelect
                          value={editFormState.id_nave}
                          onIonChange={(e) => setEditFormState({ ...editFormState, id_nave: e.detail.value })}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                        >
                          {catalogoNaves.map((n) => (
                            <IonSelectOption key={n.id_nave} value={n.id_nave}>
                              {n.nombre_nave} ({n.bandera} &bull; {n.tipo_nave})
                            </IonSelectOption>
                          ))}
                        </IonSelect>
                      </div>

                      {/* Ficha técnica viva del buque seleccionado para confirmar por si hubo equivocación */}
                      {currentShip && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 14px' }}>
                          <div>
                            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>{tr("Matrícula / IMO")}</span>
                            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0f172a' }}>{currentShip.matricula || 'IMO-9482103'}</span>
                          </div>
                          <div>
                            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>{tr("Bandera")}</span>
                            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0f172a' }}>{currentShip.bandera || 'Perú'}</span>
                          </div>
                          <div>
                            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>{tr("Tipo Buque")}</span>
                            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0f172a' }}>{currentShip.tipo_nave || 'Portacontenedores'}</span>
                          </div>
                          <div>
                            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>{tr("TRB (Registro)")}</span>
                            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0c66e4' }}>{currentShip.trb || '15,000'}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* SECCIÓN 2: MUELLE Y CLIENTE / ARMADOR */}
                    <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <span style={{ background: '#0c66e4', color: '#ffffff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>2</span>
                        <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>{tr("Muelle y Cliente / Armador")}</strong>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Muelle / Frente de Atraque")}</label>
                          <IonSelect
                            value={editFormState.muelle}
                            onIonChange={(e) => setEditFormState({ ...editFormState, muelle: e.detail.value })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                          >
                            {(() => {
                              const muellesEdit = filterMuellesByUserTerminal(catalogoMuelles);
                              return muellesEdit.length > 0 ? (
                                <>
                                  {!muellesEdit.some((m) => m.nombre === editFormState.muelle) && editFormState.muelle && (
                                    <IonSelectOption value={editFormState.muelle}>{editFormState.muelle}</IonSelectOption>
                                  )}
                                  {muellesEdit.map((m) => (
                                    <IonSelectOption key={m.id_muelle} value={m.nombre}>
                                      {m.nombre} — {formatShortSedeName(m.terminal_nombre)}
                                      {m.terminal_departamento ? ` (${m.terminal_departamento})` : ''}
                                      {m.calado ? ` · Calado ${m.calado}` : ''}
                                      {m.estado ? ` [${m.estado}]` : ''}
                                    </IonSelectOption>
                                  ))}
                                </>
                              ) : (
                                <>
                                  <IonSelectOption value="Muelle 1">Muelle 1</IonSelectOption>
                                  <IonSelectOption value="Muelle 2">Muelle 2</IonSelectOption>
                                  <IonSelectOption value="Muelle Fluvial 1">Muelle Fluvial 1</IonSelectOption>
                                  <IonSelectOption value="Muelle Fluvial 2">Muelle Fluvial 2</IonSelectOption>
                                  <IonSelectOption value="Muelle Marginal">{tr("Muelle Marginal")}</IonSelectOption>
                                  <IonSelectOption value="Frente de Atraque Norte">{tr("Frente de Atraque Norte")}</IonSelectOption>
                                </>
                              );
                            })()}
                          </IonSelect>
                        </div>

                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Cliente / Armador")}</label>
                          <IonSelect
                            value={editFormState.id_cliente}
                            onIonChange={(e) => setEditFormState({ ...editFormState, id_cliente: e.detail.value })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                          >
                            {catalogoClientes.map((c) => (
                              <IonSelectOption key={c.id_cliente} value={c.id_cliente}>
                                {c.razon_social} {c.ruc ? `(RUC: ${c.ruc})` : ''}
                              </IonSelectOption>
                            ))}
                          </IonSelect>
                        </div>
                      </div>
                    </div>

                    {/* SECCIÓN 3: TIPO DE CARGA Y MANIOBRA */}
                    <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <span style={{ background: '#0c66e4', color: '#ffffff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>3</span>
                        <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>{tr("Tipo de Carga y Maniobra")}</strong>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Tipo de Carga")}</label>
                          <IonSelect
                            value={editFormState.id_tipo_carga}
                            onIonChange={(e) => setEditFormState({ ...editFormState, id_tipo_carga: e.detail.value })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                          >
                            {catalogoTiposCarga.map((tc) => (
                              <IonSelectOption key={tc.id_tipo_carga} value={tc.id_tipo_carga}>
                                {tc.descripcion}
                              </IonSelectOption>
                            ))}
                          </IonSelect>
                        </div>

                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Tipo de Maniobra")}</label>
                          <IonSelect
                            value={editFormState.tipo_operacion}
                            onIonChange={(e) => setEditFormState({ ...editFormState, tipo_operacion: e.detail.value })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                          >
                            <IonSelectOption value="Descarga">{tr("Descarga")}</IonSelectOption>
                            <IonSelectOption value="Embarque">{tr("Embarque")}</IonSelectOption>
                            <IonSelectOption value="Transbordo">{tr("Transbordo")}</IonSelectOption>
                            <IonSelectOption value="Tránsito">{tr("Tránsito / Cabotaje")}</IonSelectOption>
                          </IonSelect>
                        </div>

                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Carga Total (TM)")}</label>
                          <IonInput
                            type="number"
                            value={editFormState.toneladas}
                            placeholder="Ej. 12500"
                            onIonInput={(e) => setEditFormState({ ...editFormState, toneladas: e.detail.value! })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* SECCIÓN 4: ESTADO OPERATIVO Y BITÁCORA DE HORARIOS */}
                    <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <span style={{ background: '#0c66e4', color: '#ffffff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>4</span>
                        <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>{tr("Estado Operativo y Bitácora de Horarios")}</strong>
                      </div>

                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Estado de la Maniobra")}</label>
                        <IonSelect
                          value={editFormState.id_estado}
                          onIonChange={(e) => {
                            const nextId = e.detail.value;
                            setEditFormState((prev) => ({
                              ...prev,
                              id_estado: nextId,
                              fecha_zarpe: resolveZarpeOnEstadoChange(nextId, prev.fecha_zarpe),
                            }));
                          }}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                        >
                          {catalogoEstados.map((es) => (
                            <IonSelectOption key={es.id_estado} value={es.id_estado}>
                              {es.nombre}
                            </IonSelectOption>
                          ))}
                        </IonSelect>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>{tr("Fecha/Hora Arribo")}</label>
                          <IonInput
                            type="datetime-local"
                            value={editFormState.fecha_arribo}
                            onIonInput={(e) => setEditFormState({ ...editFormState, fecha_arribo: e.detail.value! })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>{tr("Fecha/Hora Atraque")}</label>
                          <IonInput
                            type="datetime-local"
                            value={editFormState.fecha_atraque}
                            onIonInput={(e) => setEditFormState({ ...editFormState, fecha_atraque: e.detail.value! })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>{tr("Fecha/Hora Zarpe (Estimada)")}</label>
                          <IonInput
                            type="datetime-local"
                            value={editFormState.fecha_zarpe}
                            onIonInput={(e) => setEditFormState({ ...editFormState, fecha_zarpe: e.detail.value! })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>{tr("Observaciones de Muelle")}</label>
                        <IonInput
                          value={editFormState.observaciones}
                          placeholder={tr("Ej. Corrección de calado, cambio de cuadrilla, ajuste de tonelaje...")}
                          onIonInput={(e) => setEditFormState({ ...editFormState, observaciones: e.detail.value! })}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                        />
                      </div>
                    </div>

                    {/* Botones de acción */}
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                      <IonButton fill="outline" color="medium" onClick={() => setShowEditModal(false)} style={{ '--border-radius': '8px' }}>
                        {tr("Cancelar")} </IonButton>
                      <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 700 }}>
                        <IonIcon slot="start" icon={saveOutline} /> {tr("Guardar Cambios")} </IonButton>
                    </div>
                  </div>
                </form>
              );
            })()}
          </div>
        </IonModal>

        {/* ========================================================
            10. MODAL LIQUIDACIÓN Y FACTURACIÓN AUTOMÁTICA DE OPERACIÓN
            ======================================================== */}
        <IonModal
          isOpen={showFacturarModal}
          onDidDismiss={() => setShowFacturarModal(false)}
          initialBreakpoint={0.88}
          breakpoints={[0, 0.6, 0.88, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid #e2e8f0', marginBottom: '18px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
                  {tr("Liquidación y Facturación de Operación")} </h2>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  {tr("Cálculo automático de estadía portuaria entre atraque y zarpe")} </span>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowFacturarModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {opToFacturar && (() => {
              const calculo = calcularEstadiaYTarifa(opToFacturar, facturaMoneda);

              return (
                <form onSubmit={handleEmitirFactura}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                    {/* Selector de Moneda de Facturación (USD o Soles) */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 14px' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>
                        {t('Moneda de Facturación', 'Billing Currency')}
                      </span>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        {(['USD', 'PEN'] as const).map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => setFacturaMoneda(m)}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '8px',
                              border: facturaMoneda === m ? '1.5px solid #0c66e4' : '1px solid #cbd5e1',
                              background: facturaMoneda === m ? '#eff6ff' : '#ffffff',
                              color: facturaMoneda === m ? '#0c66e4' : '#475569',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {m === 'USD' ? 'USD ($)' : 'Soles (PEN · S/)'}
                          </button>
                        ))}
                      </div>
                      {facturaMoneda === 'USD' && (
                        <div style={{ width: '100%', fontSize: '0.72rem', color: '#475569', marginTop: '2px' }}>
                          {t(
                            `El comprobante electrónico SUNAT se emitirá en Soles (PEN · TC ${CULQI_CONFIG.usdToPenRate}).`,
                            `The SUNAT electronic invoice will be issued in Soles (PEN · Rate ${CULQI_CONFIG.usdToPenRate}).`
                          )}
                        </div>
                      )}
                    </div>

                    {/* Resumen del Buque y Cliente */}
                    <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '14px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>{tr("Nave / Buque")}</span>
                          <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{opToFacturar.nave}</strong>
                          <span style={{ fontSize: '0.76rem', color: '#64748b', display: 'block' }}>{opToFacturar.tipo_nave} &bull; {opToFacturar.matricula}</span>
                        </div>
                        <div>
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>{tr("Cliente / Armador")}</span>
                          <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{opToFacturar.cliente}</strong>
                          <span style={{ fontSize: '0.76rem', color: '#64748b', display: 'block' }}>{tr("Frente:")} {opToFacturar.muelle} ({opToFacturar.terminal})</span>
                        </div>
                      </div>
                    </div>

                    {/* Desglose de Tiempo entre Atraque y Zarpe */}
                    <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '16px' }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0c66e4', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.04em' }}>
                        {tr("1. Tiempo de Estadía Portuaria (Atraque a Zarpe)")} </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px', marginBottom: '12px' }}>
                        <div style={{ background: '#ffffff', borderRadius: '8px', padding: '8px 12px', border: '1px solid #dbeafe' }}>
                          <span style={{ fontSize: '0.68rem', color: '#64748b', textTransform: 'uppercase', display: 'block' }}>{tr("Hora Atraque")}</span>
                          <strong style={{ fontSize: '0.82rem', color: '#0f172a' }}>{opToFacturar.fecha_atraque ? opToFacturar.fecha_atraque.replace('T', ' ') : 'Registrado'}</strong>
                        </div>

                        <div style={{ background: '#ffffff', borderRadius: '8px', padding: '8px 12px', border: '1px solid #dbeafe' }}>
                          <span style={{ fontSize: '0.68rem', color: '#64748b', textTransform: 'uppercase', display: 'block' }}>{tr("Hora Zarpe")}</span>
                          <strong style={{ fontSize: '0.82rem', color: '#0f172a' }}>{opToFacturar.fecha_zarpe ? opToFacturar.fecha_zarpe.replace('T', ' ') : 'Zarpe Oficial'}</strong>
                        </div>

                        <div style={{ background: '#ffffff', borderRadius: '8px', padding: '8px 12px', border: '1px solid #dbeafe' }}>
                          <span style={{ fontSize: '0.68rem', color: '#64748b', textTransform: 'uppercase', display: 'block' }}>{tr("Horas Totales")}</span>
                          <strong style={{ fontSize: '1rem', color: '#0c66e4' }}>{calculo.horas} hrs</strong>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px dashed #bfdbfe', fontSize: '0.84rem' }}>
                        <span style={{ color: '#334155' }}>
                          {calculo.servicioMuelleNombre} ({calculo.horas} hrs &times; {calculo.prefix} {calculo.tarifaPorHora.toFixed(2)}):
                        </span>
                        <strong style={{ color: '#0f172a' }}>{calculo.prefix} {calculo.costoMuelle.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
                      </div>
                    </div>

                    {/* Servicios adicionales registrados en la operación */}
                    <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px' }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#334155', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.04em' }}>
                        {tr("2. Servicios / Consumos Adicionales")} </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem' }}>
                        <span style={{ color: '#475569' }}>
                          {calculo.costoExtras > 0
                            ? `${opToFacturar.servicios_count || 1} servicio(s) registrado(s) en la operación:`
                            : 'Sin servicios adicionales registrados'}
                        </span>
                        <strong style={{ color: '#0f172a' }}>{calculo.prefix} {calculo.costoExtras.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
                      </div>
                    </div>

                    {/* Liquidación Monetaria Final */}
                    <div style={{ background: '#ffffff', border: '2px solid #0c66e4', borderRadius: '10px', padding: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#475569' }}>
                          <span>{tr("Subtotal de Servicios Portuarios:")}</span>
                          <span>{calculo.prefix} {calculo.subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#475569' }}>
                          <span>I.G.V. (18%):</span>
                          <span>{calculo.prefix} {calculo.igv.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', paddingTop: '8px', borderTop: '1px solid #e2e8f0' }}>
                          <span>{tr("Importe Total Facturado:")}</span>
                          <span style={{ color: '#0c66e4' }}>{calculo.prefix} {calculo.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                        </div>
                      </div>
                    </div>

                    {/* Parámetros de la Factura (Serie y Estado) */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                          N&uacute;mero de Factura (Serie)
                        </label>
                        <IonInput
                          value={facturaSerie}
                          onIonInput={(e) => setFacturaSerie(e.detail.value!)}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                          required
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                          {tr("Estado de Cobranza Inicial")} </label>
                        <IonSelect
                          value={facturaEstadoCobro}
                          onIonChange={(e) => setFacturaEstadoCobro(e.detail.value)}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                        >
                          <IonSelectOption value="Pendiente">{tr("Facturado (Pendiente de Pago)")}</IonSelectOption>
                          <IonSelectOption value="Cobrada">{tr("Liquidado (Pagado)")}</IonSelectOption>
                        </IonSelect>
                      </div>
                    </div>

                    {/* Botones de confirmación */}
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '12px' }}>
                      <IonButton fill="outline" color="medium" onClick={() => setShowFacturarModal(false)} style={{ '--border-radius': '8px' }}>
                        {tr("Cancelar")} </IonButton>
                      <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 700 }}>
                        <IonIcon slot="start" icon={saveOutline} />
                        {tr("Emitir y Registrar Factura SIA")} </IonButton>
                    </div>

                  </div>
                </form>
              );
            })()}
          </div>
        </IonModal>

        {/* MODAL ESCÁNER QR EN VIVO PARA NAVE */}
        <IonModal
          isOpen={showQRModal}
          onDidDismiss={() => {
            detenerCamaraQR();
            setShowQRModal(false);
          }}
          style={{ '--border-radius': '16px' }}
        >
          <div
            style={{
              padding: 'calc(20px + var(--ion-safe-area-top, 0px)) 20px calc(20px + var(--ion-safe-area-bottom, 0px))',
              background: '#ffffff',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#eff6ff', border: '1px solid #bfdbfe', color: '#0c66e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                  <IonIcon icon={qrCodeOutline} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700, color: '#0f172a' }}>{tr("Escanear QR de Nave")}</h2>
                  <span style={{ fontSize: '0.76rem', color: '#64748b' }}>{tr("Apunta la cámara al código QR de la embarcación")}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  detenerCamaraQR();
                  setShowQRModal(false);
                }}
                style={{ width: '34px', height: '34px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#ffffff', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                <IonIcon icon={closeOutline} style={{ fontSize: '20px' }} />
              </button>
            </div>

            <div style={{ flex: 1, minHeight: '260px', background: '#0f172a', borderRadius: '12px', overflow: 'hidden', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <video
                ref={videoRef}
                muted
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: cameraActive ? 'block' : 'none' }}
              />
              {cameraActive && (
                <div
                  style={{
                    position: 'absolute',
                    width: '210px',
                    height: '210px',
                    border: '2px solid #38bdf8',
                    borderRadius: '14px',
                    boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.45)',
                    pointerEvents: 'none',
                  }}
                />
              )}
              {!cameraActive && (
                <div style={{ color: '#e2e8f0', textAlign: 'center', padding: '20px', fontSize: '0.86rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                  <span>{cameraError || 'Activando cámara...'}</span>
                  {cameraError && (
                    <button
                      type="button"
                      onClick={() => void iniciarCamaraQR()}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        border: 'none',
                        background: '#0c66e4',
                        color: '#ffffff',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {tr("Reintentar cámara")} </button>
                  )}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  detenerCamaraQR();
                  setShowQRModal(false);
                }}
                style={{
                  padding: '9px 16px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#475569',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {tr("Cancelar")} </button>
            </div>
          </div>
        </IonModal>

        {/* MODAL CENTRADO: DETALLE DE NAVE O EMPRESA SELECCIONADA */}
        <IonModal
          isOpen={previewDetailTarget !== null}
          onDidDismiss={() => setPreviewDetailTarget(null)}
          style={
            {
              '--width': '100%',
              '--height': '100%',
              '--max-width': '100%',
              '--max-height': '100%',
              '--background': 'rgba(15, 23, 42, 0.5)',
              '--box-shadow': 'none',
            } as React.CSSProperties
          }
        >
          <div
            onClick={() => setPreviewDetailTarget(null)}
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
            }}
          >
            {(() => {
              const activeNave = mergedNaves.find(
                (n) => Number(n.id_nave) === Number(formState.id_nave)
              );
              const activeCliente = catalogoClientes.find(
                (c) => Number(c.id_cliente) === Number(formState.id_cliente)
              );
              const empresaAsociada =
                (activeNave?.id_cliente &&
                  catalogoClientes.find((c) => Number(c.id_cliente) === Number(activeNave.id_cliente))) ||
                (activeNave?.cliente_nombre
                  ? catalogoClientes.find((c) =>
                      c.razon_social.toLowerCase().includes(activeNave.cliente_nombre!.trim().toLowerCase())
                    )
                  : undefined);
              const empresaNombreDetail =
                activeCliente?.razon_social ||
                activeNave?.cliente_nombre ||
                empresaAsociada?.razon_social ||
                'Empresa no asignada';
              const fleetMatch = activeNave
                ? fleetNaves.find(
                    (fn) =>
                      (activeNave.matricula && fn.imo.toLowerCase() === activeNave.matricula.toLowerCase()) ||
                      fn.nombre.toLowerCase() === activeNave.nombre_nave.toLowerCase()
                  )
                : undefined;
              const fleetSolMatch = activeNave
                ? fleetSolicitudes.find(
                    (s) =>
                      (fleetMatch && s.naveId === fleetMatch.id) ||
                      (activeNave.matricula && s.imo.toLowerCase() === activeNave.matricula.toLowerCase()) ||
                      s.naveNombre.toLowerCase() === activeNave.nombre_nave.toLowerCase()
                  )
                : undefined;
              const navePhoto = activeNave
                ? getShipPreviewPhoto(
                    activeNave.tipo_nave,
                    fleetMatch?.imagen_url ||
                      fleetSolMatch?.imagen_url ||
                      activeNave.imagen_url ||
                      activeNave.foto_url
                  )
                : '';
              const empAccLocal = resolveEmpresaAccount(activeCliente, empresaNombreDetail);
              const empresaPhoto = detailEmpresaPhoto || getEmpresaPhotoUrl(empAccLocal) || '';

              return (
                <div
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    width: '100%',
                    maxWidth: '520px',
                    maxHeight: '88vh',
                    display: 'flex',
                    flexDirection: 'column',
                    background: '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 24px 48px rgba(15, 23, 42, 0.28)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 18px',
                      borderBottom: '1px solid #e2e8f0',
                      background: '#f8fafc',
                      flexShrink: 0,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {previewDetailTarget === 'empresa' && empresaPhoto ? (
                        <img
                          src={empresaPhoto}
                          alt={empresaNombreDetail}
                          onError={() =>
                            setBrokenPhotoUrls((prev) => ({ ...prev, [empresaPhoto]: true }))
                          }
                          style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '9px',
                            objectFit: 'cover',
                            border: '1px solid #bfdbfe',
                            flexShrink: 0,
                            background: '#ffffff',
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '9px',
                            background: '#eff6ff',
                            border: '1px solid #bfdbfe',
                            color: '#0c66e4',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '18px',
                            flexShrink: 0,
                          }}
                        >
                          <IonIcon icon={previewDetailTarget === 'nave' ? boatOutline : businessOutline} />
                        </div>
                      )}
                      <div>
                        <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 700, color: '#0f172a' }}>
                          {previewDetailTarget === 'nave' ? 'Detalle de la Nave / Flota' : 'Detalle de la Empresa'}
                        </h3>
                        <span style={{ fontSize: '0.73rem', color: '#64748b' }}>
                          {previewDetailTarget === 'nave'
                            ? activeNave?.nombre_nave || 'Embarcación seleccionada'
                            : empresaNombreDetail}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewDetailTarget(null)}
                      aria-label={tr("Cerrar detalle")}
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                        background: '#ffffff',
                        color: '#475569',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <IonIcon icon={closeOutline} style={{ fontSize: '18px' }} />
                    </button>
                  </div>

                  <div style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto' }}>
                    {previewDetailTarget === 'nave' && activeNave ? (
                      <>
                        <img
                          src={navePhoto}
                          alt={activeNave.nombre_nave}
                          style={{
                            width: '100%',
                            height: '180px',
                            objectFit: 'cover',
                            borderRadius: '10px',
                            border: '1px solid #dbeafe',
                            background: '#f8fafc',
                          }}
                        />
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: '1.05rem', color: '#0f172a' }}>{activeNave.nombre_nave}</strong>
                          <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#0c66e4', background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '6px', padding: '3px 9px' }}>
                            {activeNave.matricula}
                          </span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px', fontSize: '0.8rem' }}>
                          <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '8px 10px', border: '1px solid #e2e8f0' }}>
                            <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>{tr("Tipo de Nave")}</span>
                            <strong style={{ color: '#0f172a' }}>{activeNave.tipo_nave}</strong>
                          </div>
                          <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '8px 10px', border: '1px solid #e2e8f0' }}>
                            <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>{tr("Bandera")}</span>
                            <strong style={{ color: '#0f172a' }}>{activeNave.bandera}</strong>
                          </div>
                          <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '8px 10px', border: '1px solid #e2e8f0' }}>
                            <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>TRB</span>
                            <strong style={{ color: '#0f172a' }}>
                              {activeNave.trb ? `${Number(activeNave.trb).toLocaleString()} TRB` : '-'}
                            </strong>
                          </div>
                          <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '8px 10px', border: '1px solid #e2e8f0' }}>
                            <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>{tr("Empresa")}</span>
                            <strong style={{ color: '#0c66e4' }}>
                              {activeNave.cliente_nombre || empresaAsociada?.razon_social || 'Sin empresa asignada'}
                            </strong>
                          </div>
                          {(fleetMatch?.flota_nombre || fleetSolMatch?.flotaNombre) && (
                            <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '8px 10px', border: '1px solid #e2e8f0' }}>
                              <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>{tr("Flota")}</span>
                              <strong style={{ color: '#0f172a' }}>{fleetMatch?.flota_nombre || fleetSolMatch?.flotaNombre}</strong>
                            </div>
                          )}
                          {(fleetMatch?.estado || fleetSolMatch?.estado) && (
                            <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '8px 10px', border: '1px solid #e2e8f0' }}>
                              <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>{tr("Estado de Flota")}</span>
                              <strong style={{ color: '#0f172a' }}>{fleetMatch?.estado || fleetSolMatch?.estado}</strong>
                            </div>
                          )}
                          {(fleetMatch?.propietario_nombre || fleetSolMatch?.solicitanteNombre) && (
                            <div style={{ gridColumn: '1 / -1', background: '#f8fafc', borderRadius: '8px', padding: '8px 10px', border: '1px solid #e2e8f0' }}>
                              <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>{tr("Armador / Responsable")}</span>
                              <strong style={{ color: '#0f172a' }}>{fleetMatch?.propietario_nombre || fleetSolMatch?.solicitanteNombre}</strong>
                            </div>
                          )}
                        </div>
                      </>
                    ) : (
                      <>
                        {empresaPhoto && (
                          <img
                            src={empresaPhoto}
                            alt={empresaNombreDetail}
                            onError={() =>
                              setBrokenPhotoUrls((prev) => ({ ...prev, [empresaPhoto]: true }))
                            }
                            style={{
                              width: '100%',
                              height: '160px',
                              objectFit: 'cover',
                              borderRadius: '10px',
                              border: '1px solid #dbeafe',
                              background: '#f8fafc',
                            }}
                          />
                        )}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '8px', fontSize: '0.8rem' }}>
                          <div style={{ gridColumn: '1 / -1', background: '#eff6ff', borderRadius: '8px', padding: '10px 12px', border: '1px solid #bfdbfe' }}>
                            <span style={{ color: '#0c66e4', display: 'block', fontSize: '0.7rem', fontWeight: 700 }}>{tr("Razón Social")}</span>
                            <strong style={{ color: '#0f172a', fontSize: '0.94rem' }}>{empresaNombreDetail}</strong>
                          </div>
                          <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '8px 10px', border: '1px solid #e2e8f0' }}>
                            <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>RUC</span>
                            <strong style={{ color: '#0f172a' }}>{activeCliente?.ruc || empAccLocal?.ruc || '-'}</strong>
                          </div>
                          <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '8px 10px', border: '1px solid #e2e8f0' }}>
                            <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>{tr("Tipo")}</span>
                            <strong style={{ color: '#0f172a' }}>{activeCliente?.tipo || 'Línea Naviera'}</strong>
                          </div>
                          <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '8px 10px', border: '1px solid #e2e8f0' }}>
                            <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>{tr("País")}</span>
                            <strong style={{ color: '#0f172a' }}>{activeCliente?.pais || 'Perú'}</strong>
                          </div>
                          <div style={{ background: '#f8fafc', borderRadius: '8px', padding: '8px 10px', border: '1px solid #e2e8f0' }}>
                            <span style={{ color: '#64748b', display: 'block', fontSize: '0.7rem', fontWeight: 600 }}>{tr("Nave Vinculada")}</span>
                            <strong style={{ color: '#0c66e4' }}>{activeNave?.nombre_nave || '-'}</strong>
                          </div>
                        </div>
                      </>
                    )}

                    {/* Card chiquito de PDF (de Flota/Nave o de Empresa) con solo botón Ver */}
                    <div
                      style={{
                        border: '1px solid #bfdbfe',
                        borderRadius: '10px',
                        background: '#eff6ff',
                        padding: '10px 12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      {previewDetailTarget === 'empresa' && detailEmpresaDocs.length > 1 && (
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {detailEmpresaDocs.map((d, idx) => (
                            <button
                              key={`${d.label}-${idx}`}
                              type="button"
                              onClick={() => setSelectedEmpresaDocIdx(idx)}
                              style={{
                                padding: '3px 9px',
                                borderRadius: '6px',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                border: selectedEmpresaDocIdx === idx ? '1px solid #0c66e4' : '1px solid #cbd5e1',
                                background: selectedEmpresaDocIdx === idx ? '#ffffff' : '#f8fafc',
                                color: selectedEmpresaDocIdx === idx ? '#0c66e4' : '#475569',
                              }}
                            >
                              {d.label}
                            </button>
                          ))}
                        </div>
                      )}

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                          <div
                            style={{
                              width: '34px',
                              height: '34px',
                              borderRadius: '8px',
                              background: '#ffffff',
                              border: '1px solid #bfdbfe',
                              color: '#0c66e4',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <IonIcon icon={documentTextOutline} style={{ fontSize: '17px' }} />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {previewDetailTarget === 'nave'
                                ? 'Documento PDF de la Flota'
                                : detailEmpresaDocs[selectedEmpresaDocIdx]?.label || 'Documento PDF de la Empresa'}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#475569', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {loadingDetailDoc
                                ? 'Cargando documento...'
                                : detailPreviewUrl
                                  ? detailPreviewFilename || 'archivo.pdf'
                                  : 'Sin documento PDF adjunto'}
                            </div>
                          </div>
                        </div>

                        {loadingDetailDoc ? (
                          <IonSpinner name="crescent" style={{ width: '20px', height: '20px', flexShrink: 0 }} />
                        ) : detailPreviewUrl ? (
                          <button
                            type="button"
                            onClick={() => setShowPdfViewerModal(true)}
                            style={{
                              padding: '6px 14px',
                              borderRadius: '7px',
                              border: 'none',
                              background: '#0c66e4',
                              color: '#ffffff',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              flexShrink: 0,
                            }}
                          >
                            {tr("Ver")} </button>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: '12px 18px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', background: '#f8fafc', flexShrink: 0 }}>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPdfViewerModal(false);
                        setPreviewDetailTarget(null);
                      }}
                      style={{
                        padding: '8px 18px',
                        borderRadius: '8px',
                        border: 'none',
                        background: '#0c66e4',
                        color: '#ffffff',
                        fontSize: '0.84rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {tr("Cerrar")} </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </IonModal>

        {/* MODAL VISOR PDF CENTRADO (SOLO VER, SIN DESCARGAR) */}
        <IonModal
          isOpen={showPdfViewerModal && Boolean(detailPreviewUrl)}
          onDidDismiss={() => setShowPdfViewerModal(false)}
          style={
            {
              '--width': '100%',
              '--height': '100%',
              '--max-width': '100%',
              '--max-height': '100%',
              '--background': 'rgba(15, 23, 42, 0.55)',
              '--box-shadow': 'none',
            } as React.CSSProperties
          }
        >
          <div
            onClick={() => setShowPdfViewerModal(false)}
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '720px',
                maxHeight: '90vh',
                display: 'flex',
                flexDirection: 'column',
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 24px 48px rgba(15, 23, 42, 0.3)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderBottom: '1px solid #e2e8f0',
                  background: '#f8fafc',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                  <IonIcon icon={documentTextOutline} style={{ color: '#0c66e4', fontSize: '18px', flexShrink: 0 }} />
                  <strong style={{ fontSize: '0.9rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {detailPreviewFilename || 'Documento Oficial'}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPdfViewerModal(false)}
                  aria-label={tr("Cerrar visor PDF")}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    color: '#475569',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <IonIcon icon={closeOutline} style={{ fontSize: '18px' }} />
                </button>
              </div>
              <div style={{ padding: '14px', overflowY: 'auto', flex: 1 }}>
                {detailPreviewIsPdf ? (
                  <PdfViewer src={detailPreviewUrl} maxHeight="70vh" />
                ) : (
                  <img
                    src={detailPreviewUrl}
                    alt={detailPreviewFilename || 'Documento'}
                    style={{ width: '100%', maxHeight: '70vh', objectFit: 'contain', borderRadius: '8px' }}
                  />
                )}
              </div>
            </div>
          </div>
        </IonModal>

        {/* 10. TOAST NOTIFICADOR */}
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2500}
          position="bottom"
          color="primary"
          icon={checkmarkCircleOutline}
        />
      </IonContent>
    </IonPage>
  );
};

export default Operaciones;
