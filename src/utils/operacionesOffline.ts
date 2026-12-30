export const OPS_CACHE_KEY = 'enapu_ops_offline_cache_v1';
export const OPS_CONSUMOS_CACHE_KEY = 'enapu_ops_consumos_cache_v1';
export const OPS_QUEUE_KEY = 'enapu_ops_sync_queue_v1';

export type OfflineSyncItemStatus = 'pending' | 'error';

export type OfflineOpAction =
  | {
      id: string;
      type: 'CREATE_OP';
      tempId: number;
      payloadBackend: Record<string, any>;
      localSnapshot?: Record<string, any>;
      naveToCreate?: {
        id_cliente?: number | null;
        nombre_nave: string;
        matricula: string;
        tipo_nave: string;
        trb?: number;
        bandera?: string;
      };
      createdAt: number;
      label: string;
      syncStatus?: OfflineSyncItemStatus;
      lastError?: string;
      retryCount?: number;
    }
  | {
      id: string;
      type: 'UPDATE_OP';
      opId: number;
      payloadBackend: Record<string, any>;
      createdAt: number;
      label: string;
      syncStatus?: OfflineSyncItemStatus;
      lastError?: string;
      retryCount?: number;
    }
  | {
      id: string;
      type: 'DELETE_OP';
      opId: number;
      createdAt: number;
      label: string;
      syncStatus?: OfflineSyncItemStatus;
      lastError?: string;
      retryCount?: number;
    }
  | {
      id: string;
      type: 'ADD_CONSUMO';
      tempConsumoId: number;
      opId: number;
      payloadBackend: {
        id_operacion: number;
        id_servicio: number;
        cantidad: number;
        tarifa_unitaria: number;
        observacion: string | null;
      };
      createdAt: number;
      label: string;
      syncStatus?: OfflineSyncItemStatus;
      lastError?: string;
      retryCount?: number;
    }
  | {
      id: string;
      type: 'DELETE_CONSUMO';
      opId: number;
      consumoId: number;
      createdAt: number;
      label: string;
      syncStatus?: OfflineSyncItemStatus;
      lastError?: string;
      retryCount?: number;
    };

export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 8000
): Promise<Response> {
  if (typeof AbortController === 'undefined') {
    return fetch(input, init);
  }
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, {
      ...init,
      signal: init.signal || controller.signal,
    });
  } finally {
    globalThis.clearTimeout(timer);
  }
}

export interface OpsOfflineCache {
  operaciones?: any[];
  terminales?: any[];
  muelles?: any[];
  naves?: any[];
  clientes?: any[];
  tiposCarga?: any[];
  estados?: any[];
  servicios?: any[];
  usuarios?: any[];
  cachedUserId?: number | null;
  userMuelleAccess?: {
    acceso_sedes: 'TODAS_SEDES' | 'MULTIPLES_SEDES' | 'SOLO_UNA_SEDE';
    id_terminal: number | null;
    sedesAsignadas: number[];
  } | null;
  cachedAt?: number;
}

export const OFFLINE_CACHE_UPDATED_EVENT = 'enapu:offline-cache-updated';

export const DEFAULT_OFFLINE_MUELLES = [
  { id_muelle: 1, id_terminal: 1, nombre: 'Muelle 1', terminal_nombre: 'Terminal Portuario de Ilo', estado: 'Disponible' },
  { id_muelle: 2, id_terminal: 1, nombre: 'Muelle 2', terminal_nombre: 'Terminal Portuario de Ilo', estado: 'Disponible' },
  { id_muelle: 3, id_terminal: 2, nombre: 'Muelle Fluvial 1', terminal_nombre: 'Terminal Portuario de Iquitos', estado: 'Disponible' },
  { id_muelle: 4, id_terminal: 2, nombre: 'Muelle Fluvial 2', terminal_nombre: 'Terminal Portuario de Iquitos', estado: 'Disponible' },
  { id_muelle: 5, id_terminal: 3, nombre: 'Muelle Fluvial 1', terminal_nombre: 'Terminal Portuario de Yurimaguas', estado: 'Disponible' },
  { id_muelle: 6, id_terminal: 3, nombre: 'Muelle Fluvial 2', terminal_nombre: 'Terminal Portuario de Yurimaguas', estado: 'Disponible' },
  { id_muelle: 7, id_terminal: 4, nombre: 'Muelle 1', terminal_nombre: 'Terminal Portuario Huacho-Supe', estado: 'Disponible' },
  { id_muelle: 8, id_terminal: 5, nombre: 'Muelle 1', terminal_nombre: 'Terminal Portuario Callao', estado: 'Disponible' },
  { id_muelle: 9, id_terminal: 6, nombre: 'Muelle 1', terminal_nombre: 'Terminal Portuario Salaverry', estado: 'Disponible' },
  { id_muelle: 10, id_terminal: 7, nombre: 'Muelle Norte', terminal_nombre: 'Terminal Portuario de Arica', estado: 'Disponible' },
];

export function isLikelyNetworkError(err: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return true;
  }
  if (!err) return false;
  const msg = String((err as any)?.message || err).toLowerCase();
  const name = String((err as any)?.name || '').toLowerCase();
  return (
    name === 'typeerror' ||
    name === 'aborterror' ||
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('network request failed') ||
    msg.includes('load failed') ||
    msg.includes('aborted') ||
    msg.includes('timeout')
  );
}

export function loadOpsOfflineCache(): OpsOfflineCache | null {
  try {
    const raw = localStorage.getItem(OPS_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as OpsOfflineCache;
  } catch {
    return null;
  }
}

export function saveOpsOfflineCache(patch: Partial<OpsOfflineCache>): void {
  try {
    const prev = loadOpsOfflineCache() || {};
    const next: OpsOfflineCache = {
      ...prev,
      ...patch,
      cachedAt: Date.now(),
    };
    localStorage.setItem(OPS_CACHE_KEY, JSON.stringify(next));
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent(OFFLINE_CACHE_UPDATED_EVENT));
    }
  } catch {
    // Ignorar si supera cuota de almacenamiento
  }
}

export function dedupeEstadosCatalogo<T extends { id_estado: number; nombre: string }>(list: T[]): T[] {
  const seenIds = new Set<number>();
  const seenNames = new Set<string>();
  return list.filter((item) => {
    const idNum = Number(item.id_estado);
    const nameKey = (item.nombre || '').trim().toLowerCase();
    if (!nameKey || seenIds.has(idNum) || seenNames.has(nameKey)) return false;
    seenIds.add(idNum);
    seenNames.add(nameKey);
    return true;
  });
}

export function mapRawOperacionesToItems(
  opsRows: any[],
  facturasDB: any[] = [],
  fallbackUserName = 'Operador de Muelle'
): any[] {
  return opsRows.map((row: any) => {
    const rawFecha = row.fecha_atraque || row.fecha_arribo || '';
    const fechaCorta = rawFecha.includes('T') ? rawFecha.split('T')[0] : rawFecha;
    const ton = parseFloat(row.toneladas) || 0;
    const matchedFac = facturasDB.find((f: any) => Number(f.id_operacion) === Number(row.id_operacion));
    const isFacturado = Boolean(matchedFac);
    const facTotal = matchedFac
      ? `USD ${parseFloat(matchedFac.total || '0').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : undefined;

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
      estado: row.estado_nombre
        ? row.estado_nombre === 'Cancelado'
          ? 'Facturado'
          : row.estado_nombre === 'En Operación'
            ? 'En Proceso'
            : row.estado_nombre
        : 'En Proceso',
      tipo_mov: row.tipo_operacion || 'Descarga',
      muelle: row.muelle || 'Muelle 1',
      tm: `${ton.toLocaleString()} TM`,
      toneladas_num: ton,
      fecha: fechaCorta || '2026-11-06',
      fecha_arribo: row.fecha_arribo ? String(row.fecha_arribo).slice(0, 16) : '',
      fecha_atraque: row.fecha_atraque ? String(row.fecha_atraque).slice(0, 16) : '',
      fecha_zarpe: row.fecha_zarpe ? String(row.fecha_zarpe).slice(0, 16) : '',
      observaciones: row.observaciones || '',
      usuario_nombre: row.usuario_nombre || fallbackUserName,
      facturado: isFacturado,
      factura_numero: matchedFac?.serie_numero,
      factura_estado: matchedFac?.estado_cobranza || 'Pendiente',
      factura_total: facTotal,
      id_factura: matchedFac?.id_factura,
      servicios_count: Number(row.servicios_count || 0),
      servicios_total: Number(row.servicios_total || 0),
    };
  });
}

export async function checkBackendReachable(healthEndpoint: string, timeoutMs = 4000): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  try {
    const resp = await fetchWithTimeout(healthEndpoint, { cache: 'no-store' }, timeoutMs);
    return resp.ok;
  } catch {
    return false;
  }
}

export async function prefetchEnapuOfflineData(params: {
  endpoints: {
    HEALTH: string;
    TERMINAL: string;
    MUELLE: string;
    NAVE: string;
    CLIENTE: string;
    TIPO_CARGA: string;
    ESTADO_OPERACION: string;
    OPERACION_PORTUARIA: string;
    FACTURA: string;
    USUARIO: string;
    SERVICIO: string;
    MENU: string;
  };
  user?: {
    id_usuario?: number;
    rol?: string;
    id_terminal?: number;
    nombres_apellidos?: string;
  } | null;
}): Promise<boolean> {
  const onlineOk = await checkBackendReachable(params.endpoints.HEALTH, 4500);
  if (!onlineOk) return false;

  const safeJson = (url: string) =>
    fetchWithTimeout(url, { cache: 'no-store' }, 9000)
      .then((r) => r.json())
      .catch(() => null);

  const [termRes, muelleRes, naveRes, cliRes, cargaRes, estRes, opsRes, facRes, usuRes, servRes, sedesRes] =
    await Promise.all([
      safeJson(params.endpoints.TERMINAL),
      safeJson(params.endpoints.MUELLE),
      safeJson(params.endpoints.NAVE),
      safeJson(params.endpoints.CLIENTE),
      safeJson(params.endpoints.TIPO_CARGA),
      safeJson(params.endpoints.ESTADO_OPERACION),
      safeJson(params.endpoints.OPERACION_PORTUARIA),
      safeJson(params.endpoints.FACTURA),
      safeJson(params.endpoints.USUARIO),
      safeJson(params.endpoints.SERVICIO),
      params.user?.id_usuario ? safeJson(`${params.endpoints.MENU}/sedes/${params.user.id_usuario}`) : Promise.resolve(null),
    ]);

  const patch: Partial<OpsOfflineCache> = {};
  if (termRes?.success && Array.isArray(termRes.data) && termRes.data.length > 0) patch.terminales = termRes.data;
  if (muelleRes?.success && Array.isArray(muelleRes.data) && muelleRes.data.length > 0) patch.muelles = muelleRes.data;
  if (naveRes?.success && Array.isArray(naveRes.data)) patch.naves = naveRes.data;
  if (cliRes?.success && Array.isArray(cliRes.data) && cliRes.data.length > 0) patch.clientes = cliRes.data;
  if (cargaRes?.success && Array.isArray(cargaRes.data) && cargaRes.data.length > 0) patch.tiposCarga = cargaRes.data;
  if (estRes?.success && Array.isArray(estRes.data) && estRes.data.length > 0) {
    patch.estados = dedupeEstadosCatalogo(estRes.data);
  }
  if (servRes?.success && Array.isArray(servRes.data) && servRes.data.length > 0) patch.servicios = servRes.data;
  if (usuRes?.success && Array.isArray(usuRes.data)) patch.usuarios = usuRes.data;

  if (sedesRes?.success && sedesRes.data?.usuario) {
    const sedesArr: number[] = Array.isArray(sedesRes.data.sedesAsignadas)
      ? sedesRes.data.sedesAsignadas.map((id: unknown) => Number(id)).filter((id: number) => Number.isInteger(id) && id > 0)
      : [];
    const rawAcceso =
      sedesRes.data.usuario.acceso_sedes ||
      (params.user?.rol === 'Administrador' && !sedesRes.data.usuario.id_terminal && sedesArr.length === 0
        ? 'TODAS_SEDES'
        : 'SOLO_UNA_SEDE');
    patch.cachedUserId = params.user?.id_usuario ?? null;
    patch.userMuelleAccess = {
      acceso_sedes:
        rawAcceso === 'TODAS_SEDES'
          ? 'TODAS_SEDES'
          : sedesArr.length > 1
            ? 'MULTIPLES_SEDES'
            : 'SOLO_UNA_SEDE',
      id_terminal: sedesRes.data.usuario.id_terminal ?? params.user?.id_terminal ?? null,
      sedesAsignadas: sedesArr,
    };
  }

  if (opsRes?.success && Array.isArray(opsRes.data)) {
    const facturasDB = facRes?.success && Array.isArray(facRes.data) ? facRes.data : [];
    const mapped = mapRawOperacionesToItems(opsRes.data, facturasDB, params.user?.nombres_apellidos || 'Operador de Muelle');
    const prevCachedOps = loadOpsOfflineCache()?.operaciones;
    patch.operaciones = applyPendingQueueToOpsList(mapped, prevCachedOps, loadOpsSyncQueue());
  }

  if (Object.keys(patch).length > 0) {
    saveOpsOfflineCache(patch);
    return true;
  }
  return false;
}

export function loadAllConsumosCache(): Record<string, any[]> {
  try {
    const raw = localStorage.getItem(OPS_CONSUMOS_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function loadConsumosFromCache(opId: number): any[] {
  const all = loadAllConsumosCache();
  return Array.isArray(all[String(opId)]) ? all[String(opId)] : [];
}

export function saveConsumosToCache(opId: number, items: any[]): void {
  try {
    const all = loadAllConsumosCache();
    all[String(opId)] = items;
    localStorage.setItem(OPS_CONSUMOS_CACHE_KEY, JSON.stringify(all));
  } catch {
    // Ignorar si supera cuota
  }
}

function migrateConsumosCacheKey(oldOpId: number, newOpId: number): void {
  try {
    const all = loadAllConsumosCache();
    const oldKey = String(oldOpId);
    const newKey = String(newOpId);
    if (!Array.isArray(all[oldKey])) return;
    const prevNew = Array.isArray(all[newKey]) ? all[newKey] : [];
    const migrated = all[oldKey].map((c: any) => ({ ...c, id_operacion: newOpId }));
    const seen = new Set<number>();
    const combined: any[] = [];
    for (const item of [...migrated, ...prevNew]) {
      const idC = Number(item.id_consumo || 0);
      if (idC && seen.has(idC)) continue;
      if (idC) seen.add(idC);
      combined.push(item);
    }
    all[newKey] = combined;
    delete all[oldKey];
    localStorage.setItem(OPS_CONSUMOS_CACHE_KEY, JSON.stringify(all));
  } catch {
    // Ignorar
  }
}

export function loadOpsSyncQueue(): OfflineOpAction[] {
  try {
    const raw = localStorage.getItem(OPS_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOpsSyncQueue(queue: OfflineOpAction[]): void {
  try {
    if (queue.length === 0) {
      localStorage.removeItem(OPS_QUEUE_KEY);
    } else {
      localStorage.setItem(OPS_QUEUE_KEY, JSON.stringify(queue));
    }
  } catch {
    // Ignorar
  }
}

export function enqueueOpsSyncAction(action: OfflineOpAction): OfflineOpAction[] {
  const next = [...loadOpsSyncQueue(), action];
  saveOpsSyncQueue(next);
  return next;
}

export function removeTempOpFromSyncQueue(tempOpId: number): OfflineOpAction[] {
  const next = loadOpsSyncQueue().filter((item) => {
    if (item.type === 'CREATE_OP' && item.tempId === tempOpId) return false;
    if ('opId' in item && item.opId === tempOpId) return false;
    return true;
  });
  saveOpsSyncQueue(next);
  try {
    const all = loadAllConsumosCache();
    delete all[String(tempOpId)];
    localStorage.setItem(OPS_CONSUMOS_CACHE_KEY, JSON.stringify(all));
  } catch {}
  return next;
}

export function removeTempConsumoFromSyncQueue(tempConsumoId: number): OfflineOpAction[] {
  const next = loadOpsSyncQueue().filter(
    (item) => !(item.type === 'ADD_CONSUMO' && item.tempConsumoId === tempConsumoId)
  );
  saveOpsSyncQueue(next);
  return next;
}

export function getPendingOpIdsSet(queue: OfflineOpAction[]): Set<number> {
  const set = new Set<number>();
  for (const item of queue) {
    if (item.type === 'CREATE_OP') {
      set.add(item.tempId);
    } else if ('opId' in item) {
      set.add(item.opId);
    }
  }
  return set;
}

export function getErroredOpIdsSet(queue: OfflineOpAction[]): Set<number> {
  const set = new Set<number>();
  for (const item of queue) {
    if (item.syncStatus !== 'error') continue;
    if (item.type === 'CREATE_OP') {
      set.add(item.tempId);
    } else if ('opId' in item) {
      set.add(item.opId);
    }
  }
  return set;
}

export function getAutoSyncableQueueCount(queue: OfflineOpAction[]): number {
  const erroredTempOps = new Set<number>();
  for (const item of queue) {
    if (item.type === 'CREATE_OP' && item.syncStatus === 'error') {
      erroredTempOps.add(item.tempId);
    }
  }
  return queue.filter((item) => {
    if (item.syncStatus === 'error') return false;
    if ('opId' in item && item.opId < 0 && erroredTempOps.has(item.opId)) return false;
    return true;
  }).length;
}

export function retryErroredOpsInQueue(): OfflineOpAction[] {
  const next = loadOpsSyncQueue().map((item) =>
    item.syncStatus === 'error'
      ? { ...item, syncStatus: 'pending' as const, lastError: undefined }
      : item
  );
  saveOpsSyncQueue(next);
  return next;
}

export function discardSyncActionById(actionId: string): OfflineOpAction[] {
  const current = loadOpsSyncQueue();
  const target = current.find((a) => a.id === actionId);
  if (target?.type === 'CREATE_OP') {
    return removeTempOpFromSyncQueue(target.tempId);
  }
  const next = current.filter((a) => a.id !== actionId);
  saveOpsSyncQueue(next);
  return next;
}

export function applyPendingQueueToOpsList<T extends { id: number; [k: string]: any }>(
  serverOps: T[],
  cachedOps: T[] | undefined,
  queue: OfflineOpAction[]
): T[] {
  if (queue.length === 0) return serverOps;

  const map = new Map<number, T>();
  for (const op of serverOps) {
    map.set(op.id, op);
  }
  const cachedById = new Map<number, T>((cachedOps || []).map((o) => [o.id, o]));

  for (const act of queue) {
    if (act.type === 'CREATE_OP') {
      const localOp = cachedById.get(act.tempId) || (act.localSnapshot as T | undefined);
      if (localOp) {
        map.set(act.tempId, localOp);
      }
    } else if (act.type === 'UPDATE_OP') {
      const localOp = cachedById.get(act.opId);
      const existing = map.get(act.opId);
      if (localOp) {
        map.set(act.opId, localOp);
      } else if (existing) {
        map.set(act.opId, { ...existing, ...act.payloadBackend });
      }
    } else if (act.type === 'DELETE_OP') {
      map.delete(act.opId);
    } else if (act.type === 'ADD_CONSUMO' || act.type === 'DELETE_CONSUMO') {
      const cachedCon = loadConsumosFromCache(act.opId);
      const existing = map.get(act.opId);
      if (existing && cachedCon.length > 0) {
        const total = cachedCon.reduce((acc, c) => acc + (Number(c.importe) || 0), 0);
        map.set(act.opId, {
          ...existing,
          servicios_count: cachedCon.length,
          servicios_total: total,
        });
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    const aOffline = a.id < 0 ? 1 : 0;
    const bOffline = b.id < 0 ? 1 : 0;
    if (aOffline !== bOffline) return bOffline - aOffline;
    return Number(b.id) - Number(a.id);
  });
}

export interface SyncProgressInfo {
  current: number;
  total: number;
  percent: number;
  currentLabel: string;
}

export interface SyncQueueResult {
  syncedCount: number;
  failedMessages: string[];
  remainingCount: number;
  stoppedByNetwork: boolean;
}

function isTransientHttpStatus(status: number): boolean {
  return status === 408 || status === 429 || status === 502 || status === 503 || status === 504;
}

function applyRemapToRemaining(
  remaining: OfflineOpAction[],
  opIdMap: Map<number, number>,
  consumoIdMap: Map<number, number>
): OfflineOpAction[] {
  return remaining.map((act) => {
    if (act.type === 'UPDATE_OP' || act.type === 'DELETE_OP') {
      const mappedOp = opIdMap.get(act.opId);
      return mappedOp ? { ...act, opId: mappedOp } : act;
    }
    if (act.type === 'ADD_CONSUMO') {
      const mappedOp = opIdMap.get(act.opId);
      return mappedOp
        ? {
            ...act,
            opId: mappedOp,
            payloadBackend: { ...act.payloadBackend, id_operacion: mappedOp },
          }
        : act;
    }
    if (act.type === 'DELETE_CONSUMO') {
      const mappedOp = opIdMap.get(act.opId);
      const mappedCon = consumoIdMap.get(act.consumoId);
      return {
        ...act,
        opId: mappedOp ?? act.opId,
        consumoId: mappedCon ?? act.consumoId,
      };
    }
    return act;
  });
}

export async function syncOperacionesOfflineQueue(
  endpoints: {
    OPERACION_PORTUARIA: string;
    OPERACION_SERVICIO: string;
    NAVE: string;
  },
  options?: {
    includeErrored?: boolean;
    onProgress?: (info: SyncProgressInfo) => void;
  }
): Promise<SyncQueueResult> {
  const initialQueue = loadOpsSyncQueue();
  if (initialQueue.length === 0) {
    return { syncedCount: 0, failedMessages: [], remainingCount: 0, stoppedByNetwork: false };
  }

  let workingQueue = options?.includeErrored
    ? initialQueue.map((item) => ({ ...item, syncStatus: 'pending' as const, lastError: undefined }))
    : [...initialQueue];

  const totalPendingAtStart = workingQueue.filter((item) => item.syncStatus !== 'error').length;
  if (totalPendingAtStart === 0) {
    return {
      syncedCount: 0,
      failedMessages: [],
      remainingCount: workingQueue.length,
      stoppedByNetwork: false,
    };
  }

  let syncedCount = 0;
  let processedSteps = 0;
  const failedMessages: string[] = [];
  let stoppedByNetwork = false;
  const opIdMap = new Map<number, number>();
  const consumoIdMap = new Map<number, number>();
  const blockedTempOps = new Set<number>();

  const nextWorkingQueue: OfflineOpAction[] = [];

  for (let i = 0; i < workingQueue.length; i++) {
    const rawAction = workingQueue[i];
    const mappedAction = applyRemapToRemaining([rawAction], opIdMap, consumoIdMap)[0];

    if (mappedAction.syncStatus === 'error') {
      if (mappedAction.type === 'CREATE_OP') {
        blockedTempOps.add(mappedAction.tempId);
      }
      nextWorkingQueue.push(mappedAction);
      continue;
    }

    if ('opId' in mappedAction && mappedAction.opId < 0 && blockedTempOps.has(mappedAction.opId)) {
      nextWorkingQueue.push(mappedAction);
      continue;
    }

    processedSteps++;
    options?.onProgress?.({
      current: processedSteps,
      total: totalPendingAtStart,
      percent: Math.min(95, Math.max(8, Math.round(((processedSteps - 0.35) / totalPendingAtStart) * 100))),
      currentLabel: mappedAction.label,
    });

    const markAsErrored = (msg: string) => {
      failedMessages.push(msg);
      if (mappedAction.type === 'CREATE_OP') {
        blockedTempOps.add(mappedAction.tempId);
      }
      nextWorkingQueue.push({
        ...mappedAction,
        syncStatus: 'error',
        lastError: msg,
        retryCount: (mappedAction.retryCount || 0) + 1,
      });
    };

    try {
      if (mappedAction.type === 'CREATE_OP') {
        const payload = { ...mappedAction.payloadBackend };
        if (!(Number(payload.id_nave) > 0) && mappedAction.naveToCreate) {
          const naveResp = await fetchWithTimeout(endpoints.NAVE, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(mappedAction.naveToCreate),
          });
          if (isTransientHttpStatus(naveResp.status)) {
            stoppedByNetwork = true;
            nextWorkingQueue.push(mappedAction, ...applyRemapToRemaining(workingQueue.slice(i + 1), opIdMap, consumoIdMap));
            break;
          }
          const naveJson = await naveResp.json().catch(() => ({}));
          if (naveJson?.data?.id_nave) {
            payload.id_nave = Number(naveJson.data.id_nave);
          } else {
            const listJson = await fetchWithTimeout(endpoints.NAVE)
              .then((r) => r.json())
              .catch(() => ({}));
            const matchNave = Array.isArray(listJson?.data)
              ? listJson.data.find(
                  (n: any) =>
                    (mappedAction.naveToCreate?.matricula &&
                      String(n.matricula || '').toLowerCase() ===
                        mappedAction.naveToCreate.matricula.toLowerCase()) ||
                    String(n.nombre_nave || '').toLowerCase() ===
                      mappedAction.naveToCreate?.nombre_nave.toLowerCase()
                )
              : null;
            if (matchNave?.id_nave) {
              payload.id_nave = Number(matchNave.id_nave);
            }
          }
        }

        const resp = await fetchWithTimeout(endpoints.OPERACION_PORTUARIA, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (isTransientHttpStatus(resp.status)) {
          stoppedByNetwork = true;
          nextWorkingQueue.push(mappedAction, ...applyRemapToRemaining(workingQueue.slice(i + 1), opIdMap, consumoIdMap));
          break;
        }
        const json = await resp.json().catch(() => ({}));
        if (!resp.ok || !json?.success || !json?.data?.id_operacion) {
          markAsErrored(json?.message || json?.error || `No se pudo sincronizar "${mappedAction.label}"`);
          continue;
        }
        const realId = Number(json.data.id_operacion);
        opIdMap.set(mappedAction.tempId, realId);
        migrateConsumosCacheKey(mappedAction.tempId, realId);
        syncedCount++;
        continue;
      }

      if (mappedAction.type === 'UPDATE_OP') {
        const targetId = opIdMap.get(mappedAction.opId) ?? mappedAction.opId;
        const resp = await fetchWithTimeout(`${endpoints.OPERACION_PORTUARIA}/${targetId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(mappedAction.payloadBackend),
        });
        if (isTransientHttpStatus(resp.status)) {
          stoppedByNetwork = true;
          nextWorkingQueue.push(mappedAction, ...applyRemapToRemaining(workingQueue.slice(i + 1), opIdMap, consumoIdMap));
          break;
        }
        const json = await resp.json().catch(() => ({}));
        if (!resp.ok || json?.success === false) {
          markAsErrored(json?.message || json?.error || `No se pudo actualizar "${mappedAction.label}"`);
          continue;
        }
        syncedCount++;
        continue;
      }

      if (mappedAction.type === 'DELETE_OP') {
        const targetId = opIdMap.get(mappedAction.opId) ?? mappedAction.opId;
        const resp = await fetchWithTimeout(`${endpoints.OPERACION_PORTUARIA}/${targetId}`, {
          method: 'DELETE',
        });
        if (isTransientHttpStatus(resp.status)) {
          stoppedByNetwork = true;
          nextWorkingQueue.push(mappedAction, ...applyRemapToRemaining(workingQueue.slice(i + 1), opIdMap, consumoIdMap));
          break;
        }
        if (!resp.ok && resp.status !== 404) {
          const json = await resp.json().catch(() => ({}));
          markAsErrored(json?.message || json?.error || `No se pudo eliminar "${mappedAction.label}"`);
          continue;
        }
        syncedCount++;
        continue;
      }

      if (mappedAction.type === 'ADD_CONSUMO') {
        const targetOpId = opIdMap.get(mappedAction.opId) ?? mappedAction.opId;
        const resp = await fetchWithTimeout(endpoints.OPERACION_SERVICIO, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...mappedAction.payloadBackend,
            id_operacion: targetOpId,
          }),
        });
        if (isTransientHttpStatus(resp.status)) {
          stoppedByNetwork = true;
          nextWorkingQueue.push(mappedAction, ...applyRemapToRemaining(workingQueue.slice(i + 1), opIdMap, consumoIdMap));
          break;
        }
        const json = await resp.json().catch(() => ({}));
        if (!resp.ok || !json?.success) {
          markAsErrored(json?.message || json?.error || `No se pudo subir consumo "${mappedAction.label}"`);
          continue;
        }
        if (json?.data?.id_consumo) {
          consumoIdMap.set(mappedAction.tempConsumoId, Number(json.data.id_consumo));
        }
        syncedCount++;
        continue;
      }

      if (mappedAction.type === 'DELETE_CONSUMO') {
        const targetConsumoId = consumoIdMap.get(mappedAction.consumoId) ?? mappedAction.consumoId;
        const resp = await fetchWithTimeout(`${endpoints.OPERACION_SERVICIO}/${targetConsumoId}`, {
          method: 'DELETE',
        });
        if (isTransientHttpStatus(resp.status)) {
          stoppedByNetwork = true;
          nextWorkingQueue.push(mappedAction, ...applyRemapToRemaining(workingQueue.slice(i + 1), opIdMap, consumoIdMap));
          break;
        }
        if (!resp.ok && resp.status !== 404) {
          const json = await resp.json().catch(() => ({}));
          markAsErrored(json?.message || json?.error || `No se pudo eliminar consumo "${mappedAction.label}"`);
          continue;
        }
        syncedCount++;
        continue;
      }
    } catch (err) {
      if (isLikelyNetworkError(err)) {
        stoppedByNetwork = true;
        nextWorkingQueue.push(mappedAction, ...applyRemapToRemaining(workingQueue.slice(i + 1), opIdMap, consumoIdMap));
        break;
      }
      markAsErrored(`Error al sincronizar "${mappedAction.label}"`);
    }
  }

  saveOpsSyncQueue(nextWorkingQueue);

  if (syncedCount > 0) {
    options?.onProgress?.({
      current: totalPendingAtStart,
      total: totalPendingAtStart,
      percent: 100,
      currentLabel: 'Sincronización completada',
    });
  }

  return {
    syncedCount,
    failedMessages,
    remainingCount: nextWorkingQueue.length,
    stoppedByNetwork,
  };
}
