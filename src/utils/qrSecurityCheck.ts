import { ENDPOINTS } from '../config/api';

export interface ParsedQrPayload {
  raw: string;
  idCliente: number | null;
  idNave: number | null;
  ruc: string;
  matricula: string;
  documento: string;
  codigoVisita: string;
  pase: string;
  nombre: string;
  empresa: string;
  naveNombre: string;
  tipoDetectado: 'nave' | 'empresa' | 'visita' | 'persona' | 'desconocido';
}

export interface SeguridadSancionItem {
  id_sancion: number;
  id_terminal?: number | null;
  terminal_nombre?: string;
  tipo_sujeto: string;
  nombre_sujeto: string;
  documento_identidad?: string;
  empresa_relacionada?: string;
  articulo_manual: string;
  gravedad: string;
  medida_aplicada: string;
  es_no_grata: boolean;
  inhabilitado_ingreso: boolean;
  estado: 'Activa' | 'Levantada' | string;
  denuncia_pnp?: string;
  foto_url?: string;
  motivo: string;
  registrado_por?: string;
  fecha_registro: string;
  fecha_levantamiento?: string;
  motivo_levantamiento?: string;
}

export interface QrSecurityCheckResult {
  status: 'bloqueado' | 'advertencia' | 'autorizado';
  sancionesActivas: SeguridadSancionItem[];
  sancionesHistorial: SeguridadSancionItem[];
  fechaMarcada: string;
  parsed: ParsedQrPayload;
  naveInfo: any | null;
  visitaInfo: any | null;
  clienteInfo: any | null;
  desdeCacheOffline: boolean;
}

export const OFFLINE_SANCIONES_KEY = 'enapu_offline_sanciones_v1';

export const formatFechaSancionPeru = (raw?: string | Date | null): string => {
  if (!raw) return 'fecha registrada';
  const d = raw instanceof Date ? raw : new Date(raw);
  if (Number.isNaN(d.getTime())) return String(raw);
  return d.toLocaleString('es-PE', {
    timeZone: 'America/Lima',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const cleanAlphaNum = (s?: string | null): string =>
  String(s || '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();

export const parseQrPayload = (rawText: string): ParsedQrPayload => {
  const trimmed = String(rawText || '').trim();
  const base: ParsedQrPayload = {
    raw: trimmed,
    idCliente: null,
    idNave: null,
    ruc: '',
    matricula: '',
    documento: '',
    codigoVisita: '',
    pase: '',
    nombre: '',
    empresa: '',
    naveNombre: '',
    tipoDetectado: 'desconocido',
  };

  if (!trimmed) return base;

  try {
    const parsed = JSON.parse(trimmed);
    if (typeof parsed === 'number') {
      const numStr = String(parsed);
      if (numStr.length === 11) {
        base.ruc = numStr;
        base.documento = numStr;
        base.tipoDetectado = 'empresa';
      } else if (numStr.length === 8) {
        base.documento = numStr;
        base.tipoDetectado = 'persona';
      } else {
        base.idCliente = parsed;
      }
      return base;
    }

    if (parsed && typeof parsed === 'object') {
      if (parsed.id_cliente || parsed.id) base.idCliente = Number(parsed.id_cliente || parsed.id) || null;
      if (parsed.id_nave) base.idNave = Number(parsed.id_nave) || null;
      if (parsed.ruc) base.ruc = String(parsed.ruc).trim();
      if (parsed.matricula || parsed.imo) base.matricula = String(parsed.matricula || parsed.imo).trim();
      if (parsed.documento || parsed.dni || parsed.documento_identidad) {
        base.documento = String(parsed.documento || parsed.dni || parsed.documento_identidad).trim();
      }
      if (!base.documento && base.ruc) base.documento = base.ruc;
      if (parsed.codigo_visita) base.codigoVisita = String(parsed.codigo_visita).trim();
      if (parsed.pase || parsed.numero_pase) base.pase = String(parsed.pase || parsed.numero_pase).trim();
      if (parsed.nombre_nave || parsed.nave) base.naveNombre = String(parsed.nombre_nave || parsed.nave).trim();
      if (parsed.razon_social || parsed.empresa || parsed.empresa_procedencia) {
        base.empresa = String(parsed.razon_social || parsed.empresa || parsed.empresa_procedencia).trim();
      }
      if (parsed.nombre || parsed.nombres_apellidos || parsed.nombre_sujeto) {
        base.nombre = String(parsed.nombre || parsed.nombres_apellidos || parsed.nombre_sujeto).trim();
      }

      if (base.codigoVisita || base.pase) {
        base.tipoDetectado = 'visita';
      } else if (base.matricula || base.naveNombre || base.idNave) {
        base.tipoDetectado = 'nave';
      } else if (base.ruc || base.empresa) {
        base.tipoDetectado = 'empresa';
      } else if (base.documento || base.nombre) {
        base.tipoDetectado = 'persona';
      }
      return base;
    }

    if (typeof parsed === 'string') {
      return parseQrPayload(parsed);
    }
  } catch {
    // Texto plano
  }

  if (/^\d{11}$/.test(trimmed)) {
    base.ruc = trimmed;
    base.documento = trimmed;
    base.tipoDetectado = 'empresa';
    return base;
  }

  if (/^\d{8}$/.test(trimmed)) {
    base.documento = trimmed;
    base.tipoDetectado = 'persona';
    return base;
  }

  if (/^VIS-\d+/i.test(trimmed)) {
    base.codigoVisita = trimmed;
    base.tipoDetectado = 'visita';
    return base;
  }

  const matchRuc = trimmed.match(/(?:ruc[:\s#-]*)?([12]\d{10})/i);
  if (matchRuc) {
    base.ruc = matchRuc[1];
    base.documento = matchRuc[1];
  }

  const matchDni = trimmed.match(/(?:dni|doc|documento)[:\s#-]*(\d{8,10})/i);
  if (matchDni && !base.documento) {
    base.documento = matchDni[1];
  }

  const matchMat = trimmed.match(/(?:matricula|imo)[:\s#-]*([a-zA-Z0-9\s-]+)/i);
  if (matchMat) {
    base.matricula = matchMat[1].trim();
  } else if (/^(?:imo[\s-]*)?[0-9]{5,9}$/i.test(trimmed)) {
    base.matricula = trimmed;
  }

  const matchId = trimmed.match(/(?:id|cliente|id_cliente)[:#\s-]*(\d+)/i);
  if (matchId) {
    base.idCliente = Number(matchId[1]);
  }

  if (!base.ruc && !base.documento && !base.matricula && !base.idCliente) {
    base.nombre = trimmed;
  }

  if (base.matricula) base.tipoDetectado = 'nave';
  else if (base.ruc) base.tipoDetectado = 'empresa';
  else if (base.documento) base.tipoDetectado = 'persona';
  else if (base.nombre) base.tipoDetectado = 'persona';

  return base;
};

const dedupeSanciones = (items: SeguridadSancionItem[]): SeguridadSancionItem[] => {
  const seen = new Set<string>();
  const out: SeguridadSancionItem[] = [];
  for (const item of items) {
    if (!item) continue;
    const key = item.id_sancion
      ? `id:${item.id_sancion}`
      : `${cleanAlphaNum(item.nombre_sujeto)}|${cleanAlphaNum(item.documento_identidad)}|${item.estado}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
};

export const matchLocalSanctions = (
  parsed: ParsedQrPayload,
  pool: SeguridadSancionItem[]
): { activas: SeguridadSancionItem[]; historial: SeguridadSancionItem[] } => {
  const rawTokens = [
    parsed.documento,
    parsed.ruc,
    parsed.matricula,
    parsed.nombre,
    parsed.naveNombre,
    parsed.empresa,
    parsed.raw,
  ]
    .map((v) => String(v || '').trim().toLowerCase())
    .filter((v) => v.length >= 3);

  const alphaTokens = rawTokens.map((t) => cleanAlphaNum(t)).filter((t) => t.length >= 5);

  const matches = pool.filter((row) => {
    const fields = [row.documento_identidad, row.nombre_sujeto, row.empresa_relacionada]
      .map((f) => String(f || '').trim().toLowerCase())
      .filter((f) => f.length >= 3);

    for (const f of fields) {
      if (rawTokens.some((tk) => f === tk)) return true;
      const fAlpha = cleanAlphaNum(f);
      if (
        fAlpha.length >= 5 &&
        alphaTokens.some(
          (tkAlpha) =>
            fAlpha === tkAlpha ||
            (fAlpha.length >= 6 && tkAlpha.includes(fAlpha)) ||
            (tkAlpha.length >= 6 && fAlpha.includes(tkAlpha))
        )
      ) {
        return true;
      }
    }
    return false;
  });

  const clean = dedupeSanciones(matches);
  return {
    activas: clean.filter((s) => s.estado === 'Activa'),
    historial: clean.filter((s) => s.estado !== 'Activa'),
  };
};

export const verificarQrContraSeguridad = async (
  rawOrParsed: string | ParsedQrPayload,
  options?: {
    localSanciones?: SeguridadSancionItem[];
    extraNombre?: string;
    extraEmpresa?: string;
    extraMatricula?: string;
    extraDocumento?: string;
  }
): Promise<QrSecurityCheckResult> => {
  const baseParsed =
    typeof rawOrParsed === 'string' ? parseQrPayload(rawOrParsed) : rawOrParsed;

  const parsed: ParsedQrPayload = {
    ...baseParsed,
    nombre: baseParsed.nombre || options?.extraNombre || '',
    empresa: baseParsed.empresa || options?.extraEmpresa || '',
    matricula: baseParsed.matricula || options?.extraMatricula || '',
    documento: baseParsed.documento || options?.extraDocumento || baseParsed.ruc || '',
  };

  let offlinePool: SeguridadSancionItem[] = [];
  try {
    const rawCache = localStorage.getItem(OFFLINE_SANCIONES_KEY);
    if (rawCache) {
      const arr = JSON.parse(rawCache);
      if (Array.isArray(arr)) offlinePool = arr;
    }
  } catch {
    // Sin caché local
  }

  const combinedLocal = dedupeSanciones([
    ...(options?.localSanciones || []),
    ...offlinePool,
  ]);
  const localMatch = matchLocalSanctions(parsed, combinedLocal);

  let apiActivas: SeguridadSancionItem[] = [];
  let apiHistorial: SeguridadSancionItem[] = [];
  let naveInfo: any | null = null;
  let visitaInfo: any | null = null;
  let clienteInfo: any | null = null;
  let fechaApi = '';
  let desdeCacheOffline = true;

  if (typeof navigator === 'undefined' || navigator.onLine !== false) {
    try {
      const qs = new URLSearchParams({
        documento: parsed.documento || parsed.ruc || '',
        matricula: parsed.matricula || '',
        nombre: parsed.naveNombre || parsed.nombre || '',
        empresa: parsed.empresa || '',
        codigo_visita: parsed.codigoVisita || '',
      }).toString();

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/validar-acceso?${qs}`, {
        signal: controller.signal,
      });
      clearTimeout(timer);

      const json = await resp.json().catch(() => null);
      if (resp.ok && json?.success && json.data) {
        desdeCacheOffline = false;
        const data = json.data;
        if (Array.isArray(data.sancionesActivas)) {
          apiActivas = data.sancionesActivas;
        } else if (data.sancion) {
          apiActivas = [data.sancion];
        }
        if (Array.isArray(data.sancionesHistorial)) {
          apiHistorial = data.sancionesHistorial;
        }
        naveInfo = data.naveInfo || null;
        visitaInfo = data.visitaInfo || null;
        clienteInfo = data.clienteInfo || null;
        fechaApi = data.fecha_marcada || '';
      }
    } catch {
      // Usa coincidencia offline si la red falla
    }
  }

  const sancionesActivas = dedupeSanciones([...apiActivas, ...localMatch.activas]);
  const sancionesHistorial = dedupeSanciones([...apiHistorial, ...localMatch.historial]);

  const blocking = sancionesActivas.find((s) => s.es_no_grata || s.inhabilitado_ingreso);
  const primary = blocking || sancionesActivas[0] || null;

  const status: QrSecurityCheckResult['status'] = blocking
    ? 'bloqueado'
    : sancionesActivas.length > 0
      ? 'advertencia'
      : 'autorizado';

  const fechaMarcada =
    fechaApi || (primary ? formatFechaSancionPeru(primary.fecha_registro) : '');

  return {
    status,
    sancionesActivas,
    sancionesHistorial,
    fechaMarcada,
    parsed,
    naveInfo,
    visitaInfo,
    clienteInfo,
    desdeCacheOffline,
  };
};
