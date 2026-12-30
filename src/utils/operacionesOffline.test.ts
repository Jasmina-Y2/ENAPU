import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  SyncProgressInfo,
  applyPendingQueueToOpsList,
  enqueueOpsSyncAction,
  loadConsumosFromCache,
  loadOpsOfflineCache,
  loadOpsSyncQueue,
  prefetchEnapuOfflineData,
  removeTempConsumoFromSyncQueue,
  removeTempOpFromSyncQueue,
  saveConsumosToCache,
  saveOpsOfflineCache,
  saveOpsSyncQueue,
  syncOperacionesOfflineQueue,
} from './operacionesOffline';

describe('operacionesOffline queue', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('sincroniza CREATE_OP seguido de UPDATE_OP y ADD_CONSUMO remapeando IDs temporales y reportando progreso', async () => {
    const tempOpId = -1001;
    const tempConsumoId = -2001;

    saveOpsSyncQueue([]);
    enqueueOpsSyncAction({
      id: 'a1',
      type: 'CREATE_OP',
      tempId: tempOpId,
      payloadBackend: { id_terminal: 1, id_nave: 5, muelle: 'Muelle 1' },
      createdAt: 1,
      label: 'Nave Demo',
    });
    enqueueOpsSyncAction({
      id: 'a2',
      type: 'UPDATE_OP',
      opId: tempOpId,
      payloadBackend: { id_estado: 4 },
      createdAt: 2,
      label: 'Nave Demo',
    });
    enqueueOpsSyncAction({
      id: 'a3',
      type: 'ADD_CONSUMO',
      tempConsumoId,
      opId: tempOpId,
      payloadBackend: {
        id_operacion: tempOpId,
        id_servicio: 3,
        cantidad: 10,
        tarifa_unitaria: 25,
        observacion: 'Sin señal',
      },
      createdAt: 3,
      label: 'Energía',
    });
    saveConsumosToCache(tempOpId, [{ id_consumo: tempConsumoId, id_operacion: tempOpId, importe: 250 }]);

    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      if (url === '/api/operacion_portuaria' && init?.method === 'POST') {
        return new Response(JSON.stringify({ success: true, data: { id_operacion: 88 } }), { status: 201 });
      }
      if (url === '/api/operacion_portuaria/88' && init?.method === 'PUT') {
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }
      if (url === '/api/operacion_servicio' && init?.method === 'POST') {
        const body = JSON.parse(String(init.body || '{}'));
        expect(body.id_operacion).toBe(88);
        return new Response(JSON.stringify({ success: true, data: { id_consumo: 501 } }), { status: 201 });
      }
      return new Response(JSON.stringify({ success: false }), { status: 400 });
    });
    vi.stubGlobal('fetch', fetchMock);

    const progressUpdates: SyncProgressInfo[] = [];
    const res = await syncOperacionesOfflineQueue(
      {
        OPERACION_PORTUARIA: '/api/operacion_portuaria',
        OPERACION_SERVICIO: '/api/operacion_servicio',
        NAVE: '/api/nave',
      },
      {
        onProgress: (info) => progressUpdates.push(info),
      }
    );

    expect(res.syncedCount).toBe(3);
    expect(res.remainingCount).toBe(0);
    expect(res.stoppedByNetwork).toBe(false);
    expect(loadOpsSyncQueue()).toEqual([]);
    expect(loadConsumosFromCache(88).length).toBe(1);
    expect(loadConsumosFromCache(88)[0].id_operacion).toBe(88);
    expect(progressUpdates.length).toBeGreaterThanOrEqual(4);
    expect(progressUpdates[progressUpdates.length - 1].percent).toBe(100);
  });

  it('conserva la operación en cola y en la vista si el servidor rechaza la subida (409/400)', async () => {
    const tempOpId = -3001;
    const tempConsumoId = -4001;
    const localSnapshot = { id: tempOpId, nave: 'B/M Pacífico', muelle: 'Muelle 1' };

    saveOpsSyncQueue([]);
    enqueueOpsSyncAction({
      id: 'e1',
      type: 'CREATE_OP',
      tempId: tempOpId,
      payloadBackend: { id_terminal: 1, id_nave: 5, muelle: 'Muelle 1' },
      localSnapshot,
      createdAt: 1,
      label: 'B/M Pacífico · Muelle 1',
    });
    enqueueOpsSyncAction({
      id: 'e2',
      type: 'ADD_CONSUMO',
      tempConsumoId,
      opId: tempOpId,
      payloadBackend: {
        id_operacion: tempOpId,
        id_servicio: 3,
        cantidad: 5,
        tarifa_unitaria: 10,
        observacion: null,
      },
      createdAt: 2,
      label: 'Agua',
    });

    const fetchMock = vi.fn(async () => {
      return new Response(
        JSON.stringify({ success: false, message: 'El muelle "Muelle 1" no está disponible.' }),
        { status: 409 }
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const res = await syncOperacionesOfflineQueue({
      OPERACION_PORTUARIA: '/api/operacion_portuaria',
      OPERACION_SERVICIO: '/api/operacion_servicio',
      NAVE: '/api/nave',
    });

    expect(res.syncedCount).toBe(0);
    expect(res.remainingCount).toBe(2);
    expect(res.failedMessages[0]).toContain('Muelle 1');

    const queue = loadOpsSyncQueue();
    expect(queue.length).toBe(2);
    expect(queue[0].syncStatus).toBe('error');
    expect(queue[0].lastError).toContain('Muelle 1');
    expect(queue[1].syncStatus).toBeUndefined();

    const merged = applyPendingQueueToOpsList<{ id: number; [k: string]: any }>([], undefined, queue);
    expect(merged.some((op) => op.id === tempOpId)).toBe(true);
  });

  it('elimina acciones locales pendientes sin llamar al servidor al borrar ítems temporales', () => {
    enqueueOpsSyncAction({
      id: 'c1',
      type: 'CREATE_OP',
      tempId: -55,
      payloadBackend: {},
      createdAt: 1,
      label: 'Temp',
    });
    enqueueOpsSyncAction({
      id: 'c2',
      type: 'ADD_CONSUMO',
      tempConsumoId: -77,
      opId: -55,
      payloadBackend: { id_operacion: -55, id_servicio: 1, cantidad: 1, tarifa_unitaria: 10, observacion: null },
      createdAt: 2,
      label: 'Consumo',
    });

    removeTempConsumoFromSyncQueue(-77);
    expect(loadOpsSyncQueue().length).toBe(1);

    removeTempOpFromSyncQueue(-55);
    expect(loadOpsSyncQueue()).toEqual([]);
  });

  it('precarga clientes, naves, muelles, terminales y operaciones solo cuando hay conexión y conserva caché sin señal', async () => {
    const endpoints = {
      HEALTH: '/api/health',
      TERMINAL: '/api/terminal',
      MUELLE: '/api/muelle',
      NAVE: '/api/nave',
      CLIENTE: '/api/cliente',
      TIPO_CARGA: '/api/tipo_carga',
      ESTADO_OPERACION: '/api/estado_operacion',
      OPERACION_PORTUARIA: '/api/operacion_portuaria',
      FACTURA: '/api/factura',
      USUARIO: '/api/usuario',
      SERVICIO: '/api/servicio',
      MENU: '/api/menu',
    };

    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        if (url === endpoints.HEALTH) return new Response(JSON.stringify({ ok: true }), { status: 200 });
        if (url === endpoints.TERMINAL) return new Response(JSON.stringify({ success: true, data: [{ id_terminal: 1, nombre: 'Ilo', num_muelles: 2 }] }), { status: 200 });
        if (url === endpoints.MUELLE) return new Response(JSON.stringify({ success: true, data: [{ id_muelle: 1, id_terminal: 1, nombre: 'Muelle 1', estado: 'Disponible' }] }), { status: 200 });
        if (url === endpoints.NAVE) return new Response(JSON.stringify({ success: true, data: [{ id_nave: 7, nombre_nave: 'Flota Pacífico', matricula: 'IMO-777' }] }), { status: 200 });
        if (url === endpoints.CLIENTE) return new Response(JSON.stringify({ success: true, data: [{ id_cliente: 3, razon_social: 'Naviera Gato', ruc: '20123456789' }] }), { status: 200 });
        if (url === endpoints.TIPO_CARGA) return new Response(JSON.stringify({ success: true, data: [{ id_tipo_carga: 1, descripcion: 'Contenedores' }] }), { status: 200 });
        if (url === endpoints.ESTADO_OPERACION) return new Response(JSON.stringify({ success: true, data: [{ id_estado: 1, nombre: 'En Atraque' }] }), { status: 200 });
        if (url === endpoints.SERVICIO) return new Response(JSON.stringify({ success: true, data: [{ id_servicio: 5, descripcion: 'Uso de Muelle', tarifa_base: 100 }] }), { status: 200 });
        if (url === endpoints.USUARIO) return new Response(JSON.stringify({ success: true, data: [{ id_usuario: 9, nombre_usuario: 'carlos' }] }), { status: 200 });
        if (url === endpoints.FACTURA) return new Response(JSON.stringify({ success: true, data: [] }), { status: 200 });
        if (url === endpoints.OPERACION_PORTUARIA) {
          return new Response(
            JSON.stringify({
              success: true,
              data: [{ id_operacion: 44, id_terminal: 1, terminal_nombre: 'Ilo', id_nave: 7, nombre_nave: 'Flota Pacífico', id_cliente: 3, cliente_nombre: 'Naviera Gato', id_tipo_carga: 1, id_estado: 1, estado_nombre: 'En Atraque', muelle: 'Muelle 1', toneladas: '500' }],
            }),
            { status: 200 }
          );
        }
        if (url === `${endpoints.MENU}/sedes/9`) {
          return new Response(
            JSON.stringify({ success: true, data: { usuario: { acceso_sedes: 'SOLO_UNA_SEDE', id_terminal: 1 }, sedesAsignadas: [1] } }),
            { status: 200 }
          );
        }
        return new Response(JSON.stringify({ success: false }), { status: 404 });
      })
    );

    const okOnline = await prefetchEnapuOfflineData({
      endpoints,
      user: { id_usuario: 9, rol: 'Operador', id_terminal: 1, nombres_apellidos: 'Carlos' },
    });
    expect(okOnline).toBe(true);

    const cacheAfterOnline = loadOpsOfflineCache();
    expect(cacheAfterOnline?.clientes?.length).toBe(1);
    expect(cacheAfterOnline?.naves?.length).toBe(1);
    expect(cacheAfterOnline?.muelles?.length).toBe(1);
    expect(cacheAfterOnline?.operaciones?.length).toBe(1);
    expect(cacheAfterOnline?.userMuelleAccess?.id_terminal).toBe(1);

    // Simular pérdida de internet: debe abortar sin sobrescribir ni vaciar el caché existente
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    const okOffline = await prefetchEnapuOfflineData({
      endpoints,
      user: { id_usuario: 9, rol: 'Operador', id_terminal: 1 },
    });
    expect(okOffline).toBe(false);
    expect(loadOpsOfflineCache()?.clientes?.length).toBe(1);
    expect(loadOpsOfflineCache()?.naves?.length).toBe(1);
    expect(loadOpsOfflineCache()?.muelles?.length).toBe(1);

    saveOpsOfflineCache({ cachedUserId: 9 });
    expect(loadOpsOfflineCache()?.cachedUserId).toBe(9);
  });
});
