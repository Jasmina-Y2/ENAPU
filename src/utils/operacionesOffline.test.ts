import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  SyncProgressInfo,
  applyPendingQueueToOpsList,
  enqueueOpsSyncAction,
  loadConsumosFromCache,
  loadOpsSyncQueue,
  removeTempConsumoFromSyncQueue,
  removeTempOpFromSyncQueue,
  saveConsumosToCache,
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
});
