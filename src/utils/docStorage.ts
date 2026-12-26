// Almacenamiento persistente en IndexedDB para documentos PDF e imágenes
// Complementa el almacenamiento en AWS/S3 para que el archivo siga visible tras recargar.

const DB_NAME = 'sigep_enapu_docs_db';
const STORE_NAME = 'verification_docs';
const DB_VERSION = 1;

const openDocsDb = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB no disponible'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Error abriendo IndexedDB'));
  });
};

export const saveFileDataByKey = async (key: string, dataUrl: string): Promise<void> => {
  try {
    const db = await openDocsDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(dataUrl, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Sin respaldo en localStorage
  }
};

export const loadFileDataByKey = async (key: string): Promise<string | null> => {
  try {
    const db = await openDocsDb();
    const result = await new Promise<string | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as string) || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (result) return result;
  } catch {
    // Sin respaldo en localStorage
  }

  return null;
};

export const saveVerificationFileData = async (userId: number, dataUrl: string): Promise<void> =>
  saveFileDataByKey(`doc_${userId}`, dataUrl);

export const loadVerificationFileData = async (userId: number): Promise<string | null> =>
  loadFileDataByKey(`doc_${userId}`);

export const saveVerificationSlotData = async (
  userId: number,
  slot: string,
  dataUrl: string
): Promise<void> => saveFileDataByKey(`doc_${userId}_${slot}`, dataUrl);

export const loadVerificationSlotData = async (
  userId: number,
  slot: string
): Promise<string | null> => loadFileDataByKey(`doc_${userId}_${slot}`);

export const saveFleetFileData = async (fleetDocKey: string, dataUrl: string): Promise<void> =>
  saveFileDataByKey(fleetDocKey, dataUrl);

export const loadFleetFileData = async (fleetDocKey: string): Promise<string | null> =>
  loadFileDataByKey(fleetDocKey);

export const dataUrlToBlobUrl = (dataUrl: string, forceMime?: string): string | null => {
  try {
    const parts = dataUrl.split(',');
    if (parts.length < 2) return null;
    const mimeMatch = parts[0].match(/:(.*?);/);
    const detectedMime = mimeMatch && mimeMatch[1] ? mimeMatch[1] : 'application/pdf';
    const mime =
      forceMime ||
      (detectedMime === 'application/octet-stream' ? 'application/pdf' : detectedMime);
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    const blob = new Blob([u8arr], { type: mime });
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
};
