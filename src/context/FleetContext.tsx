import React, { createContext, useContext, useEffect, useState } from 'react';
import { ENDPOINTS } from '../config/api';
import { fetchWithTimeout } from '../utils/operacionesOffline';
import { AuthUser } from './AuthContext';

const FLEET_OFFLINE_CACHE_KEY = 'enapu_fleet_offline_cache_v1';

export interface FleetDocumentMeta {
  nombreArchivo: string;
  tipoArchivo: string;
  fechaSubida: string;
  storageKey?: string;
  url?: string;
  dataUrl?: string;
  creatorUserId?: number;
}

export interface NaveItem {
  id: number;
  imo: string;
  nombre: string;
  bandera: string;
  tipo: string;
  trb: string;
  estado: string;
  imagen_url?: string;
  flota_nombre?: string;
  empresa_id?: string;
  empresa_nombre?: string;
  propietario_usuario?: string;
  propietario_nombre?: string;
  propietario_correo?: string;
  propietario_dni?: string;
  propietario_telefono?: string;
  propietario_verificado?: boolean;
  fecha_creacion?: string;
  documento_pdf?: FleetDocumentMeta;
  es_propia?: boolean;
  placa_vehiculo?: string;
  chofer_nombre?: string;
  chofer_dni?: string;
  chofer_licencia?: string;
  chofer_telefono?: string;
  empresa_avituallamiento?: string;
  agencia_fluvial?: string;
}

export interface SolicitudFlota {
  id: number;
  naveId: number;
  flotaNombre: string;
  naveNombre: string;
  imo: string;
  tipo: string;
  bandera: string;
  trb: string;
  imagen_url?: string;
  empresaId: string;
  empresaNombre: string;
  solicitanteUsuario: string;
  solicitanteNombre: string;
  solicitanteCorreo?: string;
  solicitanteDni?: string;
  solicitanteTelefono?: string;
  solicitanteVerificado?: boolean;
  documento_pdf?: FleetDocumentMeta;
  mensaje?: string;
  fecha: string;
  fechaRevision?: string;
  fechaRespuesta?: string;
  estado: 'Pendiente' | 'Aceptada' | 'Rechazada';
  motivoRespuesta?: string;
  leida: boolean;
  origenPerfil?: boolean;
}

export interface EnviarFlotaPerfilInput {
  user: AuthUser;
  empresaId: string;
  empresaNombre: string;
  flotaNombre?: string;
  naveNombre?: string;
  imo?: string;
  tipoNave?: string;
  trb?: string;
  imagen_url?: string;
  documento_pdf: FleetDocumentMeta;
}

export interface RegistrarFlotaInput {
  nombre: string;
  imo: string;
  bandera: string;
  tipo: string;
  trb: string;
  estado?: string;
  imagen_url?: string;
  flota_nombre?: string;
  empresa_id?: string;
  empresa_nombre?: string;
  propietario_usuario?: string;
  propietario_nombre?: string;
  propietario_correo?: string;
  propietario_dni?: string;
  propietario_telefono?: string;
  propietario_verificado?: boolean;
  documento_pdf?: FleetDocumentMeta;
  mensaje?: string;
  es_propia?: boolean;
  creado_por_empresa_misma?: boolean;
}

export interface RecorridoPaso {
  puerto: string;
  fechaHora: string;
  estado: 'Completado' | 'Llegó';
  detalle: string;
}

export interface NotificacionLlegada {
  id: number;
  naveId: number;
  naveNombre: string;
  imo: string;
  flotaNombre: string;
  empresaId: string;
  empresaNombre: string;
  puertoOrigen: string;
  puertoDestino: string;
  muelle: string;
  fechaHoraLlegada: string;
  mensaje: string;
  leida: boolean;
  recorrido: RecorridoPaso[];
}

export interface RegistrarLlegadaInput {
  nave: NaveItem;
  puertoOrigen: string;
  puertoEscala?: string;
  puertoDestino: string;
  muelle?: string;
  mensaje?: string;
}

interface FleetContextType {
  naves: NaveItem[];
  solicitudes: SolicitudFlota[];
  llegadas: NotificacionLlegada[];
  syncingFleets: boolean;
  refreshFleetsFromDB: () => Promise<void>;
  registrarNaveOFlota: (input: RegistrarFlotaInput) => Promise<{ nave: NaveItem; solicitud?: SolicitudFlota }>;
  enviarFlotaPerfilAEmpresa: (input: EnviarFlotaPerfilInput) => SolicitudFlota;
  actualizarNave: (nave: NaveItem) => Promise<void>;
  eliminarNave: (id: number) => Promise<void>;
  responderSolicitudFlota: (
    solicitudId: number,
    decision: 'Aceptada' | 'Rechazada',
    motivo?: string
  ) => void;
  marcarSolicitudRevisada: (solicitudId: number) => void;
  aceptarFlotaExterna: (naveId: number, empresaId: string, empresaNombre: string) => void;
  rechazarFlotaExterna: (naveId: number, empresaId: string) => void;
  isFlotaExternaRechazada: (naveId: number, empresaId: string) => boolean;
  registrarLlegadaFlota: (input: RegistrarLlegadaInput) => NotificacionLlegada;
  marcarLlegadaLeida: (llegadaId: number) => void;
  getNotificacionesEmpresa: (user: AuthUser | null) => SolicitudFlota[];
  getLlegadasEmpresa: (user: AuthUser | null) => NotificacionLlegada[];
  getSolicitudesEnviadas: (user: AuthUser | null) => SolicitudFlota[];
  getPendingCountForUser: (user: AuthUser | null) => number;
}

const FleetContext = createContext<FleetContextType>({
  naves: [],
  solicitudes: [],
  llegadas: [],
  syncingFleets: false,
  refreshFleetsFromDB: async () => {},
  registrarNaveOFlota: async () => {
    throw new Error('FleetProvider not initialized');
  },
  enviarFlotaPerfilAEmpresa: () => {
    throw new Error('FleetProvider not initialized');
  },
  actualizarNave: async () => {},
  eliminarNave: async () => {},
  responderSolicitudFlota: () => {},
  marcarSolicitudRevisada: () => {},
  aceptarFlotaExterna: () => {},
  rechazarFlotaExterna: () => {},
  isFlotaExternaRechazada: () => false,
  registrarLlegadaFlota: () => {
    throw new Error('FleetProvider not initialized');
  },
  marcarLlegadaLeida: () => {},
  getNotificacionesEmpresa: () => [],
  getLlegadasEmpresa: () => [],
  getSolicitudesEnviadas: () => [],
  getPendingCountForUser: () => 0,
});

const loadCachedFleetData = (): {
  naves: NaveItem[];
  solicitudes: SolicitudFlota[];
  llegadas: NotificacionLlegada[];
} => {
  try {
    const raw = localStorage.getItem(FLEET_OFFLINE_CACHE_KEY);
    if (!raw) return { naves: [], solicitudes: [], llegadas: [] };
    const parsed = JSON.parse(raw);
    return {
      naves: Array.isArray(parsed?.naves) ? parsed.naves : [],
      solicitudes: Array.isArray(parsed?.solicitudes) ? parsed.solicitudes : [],
      llegadas: Array.isArray(parsed?.llegadas) ? parsed.llegadas : [],
    };
  } catch {
    return { naves: [], solicitudes: [], llegadas: [] };
  }
};

export const FleetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialFleetCache = loadCachedFleetData();
  const [naves, setNaves] = useState<NaveItem[]>(initialFleetCache.naves);
  const [solicitudes, setSolicitudes] = useState<SolicitudFlota[]>(initialFleetCache.solicitudes);
  const [rejectedExternalMap, setRejectedExternalMap] = useState<Record<string, number[]>>({});
  const [llegadas, setLlegadas] = useState<NotificacionLlegada[]>(initialFleetCache.llegadas);
  const [syncingFleets, setSyncingFleets] = useState<boolean>(false);

  useEffect(() => {
    try {
      if (naves.length > 0 || solicitudes.length > 0 || llegadas.length > 0) {
        localStorage.setItem(
          FLEET_OFFLINE_CACHE_KEY,
          JSON.stringify({ naves, solicitudes, llegadas, cachedAt: Date.now() })
        );
      }
    } catch {
      // Ignorar si supera cuota
    }
  }, [naves, solicitudes, llegadas]);

  const normStr = (v?: string | null): string =>
    (v || '').trim().toLowerCase().replace(/\s+/g, ' ');

  const refreshFleetsFromDB = async () => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return;
    }
    setSyncingFleets(true);
    try {
      const safeJson = (url: string) =>
        fetchWithTimeout(url, { cache: 'no-store' }, 7000)
          .then((r) => r.json())
          .catch(() => null);

      const [naveRes, usuRes, empRes, solRes, llegRes] = await Promise.all([
        safeJson(ENDPOINTS.NAVE),
        safeJson(ENDPOINTS.USUARIO),
        safeJson(ENDPOINTS.EMPRESAS),
        safeJson(ENDPOINTS.SOLICITUD_FLOTA),
        safeJson(`${ENDPOINTS.SOLICITUD_FLOTA}/llegadas/list`),
      ]);

      const dbNaves: any[] = naveRes?.success && Array.isArray(naveRes.data) ? naveRes.data : [];
      const dbUsuarios: any[] = usuRes?.success && Array.isArray(usuRes.data) ? usuRes.data : [];
      const dbEmpresas: any[] = empRes?.success && Array.isArray(empRes.data) ? empRes.data : [];
      const dbSolicitudes: SolicitudFlota[] = solRes?.success && Array.isArray(solRes.data) ? solRes.data : [];
      const dbLlegadas: NotificacionLlegada[] = llegRes?.success && Array.isArray(llegRes.data) ? llegRes.data : [];

      setSolicitudes(dbSolicitudes);
      setLlegadas(dbLlegadas);

      if (dbNaves.length === 0 && dbUsuarios.length === 0) return;

      const empresaUsers = dbUsuarios.filter(
        (u) => u.rol === 'Empresa' || u.tipo_cuenta === 'empresa' || u.tipo_persona === 'JURIDICA'
      );
      const flotaUsers = dbUsuarios.filter(
        (u) => u.rol === 'Flota' || u.rol === 'Armador' || u.tipo_cuenta === 'persona' || u.tipo_persona === 'NATURAL'
      );

      const resolveEmpresaMeta = (clienteNombre?: string) => {
        const clean = normStr(clienteNombre);
        if (!clean) return { empresa_id: undefined, empresa_nombre: undefined };
        const matchedUser = empresaUsers.find(
          (u) =>
            normStr(u.razon_social) === clean ||
            normStr(u.empresa_nombre) === clean ||
            normStr(u.nombres_apellidos) === clean ||
            normStr(u.nombre_comercial) === clean
        );
        const matchedEmp = dbEmpresas.find(
          (e) =>
            normStr(e.razon_social) === clean ||
            normStr(e.nombre_comercial) === clean
        );
        return {
          empresa_id: matchedUser?.empresa_id || matchedEmp?.id || (normStr(clienteNombre) === 'maersk peru s.a.' ? 'emp-maersk' : undefined),
          empresa_nombre: matchedUser?.empresa_nombre || matchedUser?.razon_social || matchedEmp?.razon_social || clienteNombre,
        };
      };

      setNaves((prev) => {
        const findLocalMatch = (
          idNave?: number,
          imo?: string,
          nombre?: string,
          empNombre?: string
        ): NaveItem | undefined => {
          const imoKey = normStr(imo);
          const nomKey = normStr(nombre);
          const empKey = normStr(empNombre);
          return prev.find(
            (p) =>
              (idNave && Number(p.id) === Number(idNave)) ||
              (imoKey && normStr(p.imo) === imoKey) ||
              (nomKey && normStr(p.nombre) === nomKey && (!empKey || normStr(p.empresa_nombre) === empKey))
          );
        };

        const mappedFromDb: NaveItem[] = dbNaves.map((row) => {
          const empMeta = resolveEmpresaMeta(row.cliente_nombre);
          const existingLocal = findLocalMatch(row.id_nave, row.matricula, row.nombre_nave, empMeta.empresa_nombre);
          const matClean = normStr(row.matricula);
          const matchedFlotaUser = flotaUsers.find((u) => {
            const dniVal = normStr(u.dni || u.numero_documento);
            if (dniVal && matClean && matClean.includes(dniVal)) return true;
            const uNom = normStr(u.nombres_apellidos);
            const rowNom = normStr(row.nombre_nave);
            if (
              uNom &&
              rowNom.includes(uNom) &&
              ((empMeta.empresa_id && u.empresa_id === empMeta.empresa_id) ||
                (empMeta.empresa_nombre && normStr(u.empresa_nombre) === normStr(empMeta.empresa_nombre)))
            ) {
              return true;
            }
            return false;
          });

          const finalEmpresaId = existingLocal?.empresa_id || empMeta.empresa_id || matchedFlotaUser?.empresa_id;
          const finalEmpresaNombre =
            existingLocal?.empresa_nombre || empMeta.empresa_nombre || matchedFlotaUser?.empresa_nombre || row.cliente_nombre || undefined;
          const trbFormatted =
            typeof row.trb === 'number' || /^\d+$/.test(String(row.trb || '').trim())
              ? `${Number(row.trb).toLocaleString()} TRB`
              : String(row.trb || existingLocal?.trb || '10,000 TRB');

          return {
            id: Number(row.id_nave),
            imo: row.matricula || existingLocal?.imo || `NAV-${row.id_nave}`,
            nombre: row.nombre_nave || existingLocal?.nombre || 'Nave Portuaria',
            bandera: row.bandera || existingLocal?.bandera || 'Perú',
            tipo: row.tipo_nave || existingLocal?.tipo || 'Portacontenedores',
            trb: trbFormatted,
            estado:
              existingLocal?.estado && existingLocal.estado !== 'Pendiente de Aprobación'
                ? existingLocal.estado
                : 'Operativo',
            imagen_url: row.imagen_url || existingLocal?.imagen_url || matchedFlotaUser?.foto_url || undefined,
            flota_nombre: existingLocal?.flota_nombre || row.nombre_nave || 'Flota Afiliada',
            empresa_id: finalEmpresaId,
            empresa_nombre: finalEmpresaNombre,
            propietario_usuario: existingLocal?.propietario_usuario || matchedFlotaUser?.nombre_usuario,
            propietario_nombre: existingLocal?.propietario_nombre || matchedFlotaUser?.nombres_apellidos,
            propietario_correo: existingLocal?.propietario_correo || matchedFlotaUser?.correo,
            propietario_dni: existingLocal?.propietario_dni || matchedFlotaUser?.dni || matchedFlotaUser?.numero_documento,
            propietario_telefono: existingLocal?.propietario_telefono || matchedFlotaUser?.telefono,
            propietario_verificado:
              existingLocal?.propietario_verificado ??
              Boolean(matchedFlotaUser && matchedFlotaUser.activado_por_enapu === true && matchedFlotaUser.estado === 'Activo'),
            fecha_creacion: existingLocal?.fecha_creacion,
            documento_pdf:
              (typeof row.documento_pdf === 'string'
                ? (() => { try { return JSON.parse(row.documento_pdf); } catch { return undefined; } })()
                : row.documento_pdf) ||
              existingLocal?.documento_pdf ||
              matchedFlotaUser?.documento_verificacion,
            placa_vehiculo: row.placa_vehiculo || existingLocal?.placa_vehiculo,
            chofer_nombre: row.chofer_nombre || existingLocal?.chofer_nombre || matchedFlotaUser?.nombres_apellidos,
            chofer_dni: row.chofer_dni || existingLocal?.chofer_dni || matchedFlotaUser?.dni || matchedFlotaUser?.numero_documento,
            chofer_licencia: row.chofer_licencia || existingLocal?.chofer_licencia || matchedFlotaUser?.licencia_conducir,
            chofer_telefono: row.chofer_telefono || existingLocal?.chofer_telefono || matchedFlotaUser?.telefono,
            empresa_avituallamiento: row.empresa_avituallamiento || existingLocal?.empresa_avituallamiento || matchedFlotaUser?.empresa_proveedora,
            agencia_fluvial: row.agencia_fluvial || existingLocal?.agencia_fluvial,
            es_propia: existingLocal?.es_propia,
          };
        });

        const mergedList: NaveItem[] = [...mappedFromDb];

        // Conservar flotas locales o pendientes que aún no estén en Neon /api/nave
        prev.forEach((localItem) => {
          const alreadyInDb = mappedFromDb.some(
            (dbItem) =>
              Number(dbItem.id) === Number(localItem.id) ||
              (localItem.imo && normStr(dbItem.imo) === normStr(localItem.imo)) ||
              (normStr(dbItem.nombre) === normStr(localItem.nombre) &&
                normStr(dbItem.empresa_nombre) === normStr(localItem.empresa_nombre))
          );
          if (!alreadyInDb) {
            mergedList.push(localItem);
          }
        });

        // Asegurar que toda cuenta Flota activada y afiliada a una empresa aparezca aunque no tenga fila en /api/nave
        flotaUsers.forEach((fu) => {
          if (!(fu.activado_por_enapu === true && fu.estado === 'Activo' && (fu.empresa_id || fu.empresa_nombre))) {
            return;
          }
          const dniVal = normStr(fu.dni || fu.numero_documento);
          const exists = mergedList.some(
            (item) =>
              (fu.nombre_usuario && normStr(item.propietario_usuario) === normStr(fu.nombre_usuario)) ||
              (dniVal && normStr(item.imo).includes(dniVal))
          );
          const docDigits = String(fu.dni || fu.numero_documento || fu.id_usuario).replace(/\D/g, '');
          if (!exists) {
            mergedList.unshift({
              id: 800000 + Number(fu.id_usuario || 0),
              imo: docDigits ? `IMO-${docDigits}` : `IMO-${fu.id_usuario}`,
              nombre: `Flota ${fu.nombres_apellidos}`,
              bandera: 'Perú',
              tipo: 'Flota Afiliada',
              trb: 'Flota Activa',
              estado: 'Operativo',
              imagen_url: fu.foto_url || undefined,
              flota_nombre: `Flota ${fu.nombres_apellidos}`,
              empresa_id: fu.empresa_id,
              empresa_nombre: fu.empresa_nombre,
              propietario_usuario: fu.nombre_usuario,
              propietario_nombre: fu.nombres_apellidos,
              propietario_correo: fu.correo,
              propietario_dni: fu.dni || fu.numero_documento,
              propietario_telefono: fu.telefono,
              propietario_verificado: true,
              fecha_creacion: fu.verificacion_respuesta_fecha || fu.verificacion_fecha,
              documento_pdf: fu.documento_verificacion,
            });
          }
        });

        return mergedList;
      });
    } catch {
      // Respaldo local intacto si el servidor no responde
    } finally {
      setSyncingFleets(false);
    }
  };

  useEffect(() => {
    void refreshFleetsFromDB();
  }, []);

  // Asegurar que toda solicitud Aceptada exista en naves como Operativo para la empresa
  useEffect(() => {
    const accepted = solicitudes.filter((s) => s.estado === 'Aceptada');
    if (accepted.length === 0) return;

    setNaves((prev) => {
      let changed = false;
      const next = prev.map((n) => {
        const match = accepted.find((s) => s.naveId === n.id);
        if (
          match &&
          (n.estado === 'Pendiente de Aprobación' ||
            n.empresa_id !== match.empresaId ||
            (!n.imagen_url && match.imagen_url) ||
            (!n.documento_pdf && match.documento_pdf))
        ) {
          changed = true;
          return {
            ...n,
            empresa_id: match.empresaId,
            empresa_nombre: match.empresaNombre,
            imagen_url: match.imagen_url || n.imagen_url,
            documento_pdf: match.documento_pdf || n.documento_pdf,
            estado: 'Operativo',
          };
        }
        return n;
      });

      const existingIds = new Set(next.map((n) => n.id));
      accepted.forEach((sol) => {
        if (!existingIds.has(sol.naveId)) {
          changed = true;
          next.unshift({
            id: sol.naveId,
            imo: sol.imo,
            nombre: sol.naveNombre,
            bandera: sol.bandera,
            tipo: sol.tipo,
            trb: sol.trb,
            estado: 'Operativo',
            imagen_url: sol.imagen_url,
            flota_nombre: sol.flotaNombre,
            empresa_id: sol.empresaId,
            empresa_nombre: sol.empresaNombre,
            propietario_usuario: sol.solicitanteUsuario,
            propietario_nombre: sol.solicitanteNombre,
            propietario_correo: sol.solicitanteCorreo,
            propietario_dni: sol.solicitanteDni,
            propietario_telefono: sol.solicitanteTelefono,
            propietario_verificado: true,
            fecha_creacion: sol.fecha,
            documento_pdf: sol.documento_pdf,
          });
        }
      });

      return changed ? next : prev;
    });
  }, [solicitudes]);

  const registrarNaveOFlota = async (
    input: RegistrarFlotaInput
  ): Promise<{ nave: NaveItem; solicitud?: SolicitudFlota }> => {
    const requiereAprobacionEmpresa =
      Boolean(input.empresa_id && input.empresa_nombre) && !input.creado_por_empresa_misma;

    const nuevaNave: NaveItem = {
      id: Date.now(),
      imo: input.imo.trim(),
      nombre: input.nombre.trim(),
      bandera: input.bandera.trim() || 'Perú',
      tipo: input.tipo.trim() || 'Portacontenedores',
      trb: input.trb.trim() || '10,000 TRB',
      estado: requiereAprobacionEmpresa ? 'Pendiente de Aprobación' : input.estado || 'Operativo',
      imagen_url: input.imagen_url,
      flota_nombre: input.flota_nombre?.trim() || (requiereAprobacionEmpresa ? 'Nueva Flota' : 'Nave Propia'),
      empresa_id: input.empresa_id,
      empresa_nombre: input.empresa_nombre,
      propietario_usuario: input.propietario_usuario,
      propietario_nombre: input.propietario_nombre,
      propietario_correo: input.propietario_correo,
      propietario_dni: input.propietario_dni,
      propietario_telefono: input.propietario_telefono,
      propietario_verificado: input.propietario_verificado,
      fecha_creacion: new Date().toISOString().split('T')[0],
      documento_pdf: input.documento_pdf,
      es_propia: input.es_propia,
    };

    const syncNaveToBackend = async (nave: NaveItem) => {
      try {
        let resolvedClienteId: number | null = null;
        if (nave.empresa_nombre) {
          try {
            const cliResp = await fetch(ENDPOINTS.CLIENTE).then((r) => r.json());
            if (cliResp && Array.isArray(cliResp.data)) {
              const targetName = nave.empresa_nombre.trim().toLowerCase();
              const found = cliResp.data.find(
                (c: any) =>
                  String(c.razon_social || '').toLowerCase() === targetName ||
                  String(c.razon_social || '').toLowerCase().includes(targetName)
              );
              if (found?.id_cliente) resolvedClienteId = Number(found.id_cliente);
            }
          } catch {
            // Continuar con null si no está disponible
          }
        }
        const trbNum = parseInt(String(nave.trb || '').replace(/[^0-9]/g, ''), 10) || 10000;
        await fetch(ENDPOINTS.NAVE, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id_cliente: resolvedClienteId,
            nombre_nave: nave.nombre,
            matricula: nave.imo || `FL-${nave.id}`,
            tipo_nave: nave.tipo || 'Portacontenedores',
            trb: trbNum,
            bandera: nave.bandera || 'Perú',
          }),
        });
      } catch {
        // Respaldo local garantizado
      }
    };

    if (!requiereAprobacionEmpresa) {
      await syncNaveToBackend(nuevaNave);
    }

    setNaves((prev) => [nuevaNave, ...prev]);

    if (requiereAprobacionEmpresa && input.empresa_id && input.empresa_nombre) {
      const nuevaSolicitud: SolicitudFlota = {
        id: Date.now() + 1,
        naveId: nuevaNave.id,
        flotaNombre: nuevaNave.flota_nombre || 'Nueva Flota',
        naveNombre: nuevaNave.nombre,
        imo: nuevaNave.imo,
        tipo: nuevaNave.tipo,
        bandera: nuevaNave.bandera,
        trb: nuevaNave.trb,
        imagen_url: nuevaNave.imagen_url,
        empresaId: input.empresa_id,
        empresaNombre: input.empresa_nombre,
        solicitanteUsuario: input.propietario_usuario || 'usuario',
        solicitanteNombre: input.propietario_nombre || 'Responsable de Flota',
        solicitanteCorreo: input.propietario_correo,
        solicitanteDni: input.propietario_dni,
        solicitanteTelefono: input.propietario_telefono,
        solicitanteVerificado: input.propietario_verificado,
        documento_pdf: input.documento_pdf,
        mensaje: input.mensaje?.trim() || undefined,
        fecha: new Date().toISOString().split('T')[0],
        estado: 'Pendiente',
        leida: false,
      };
      setSolicitudes((prev) => [nuevaSolicitud, ...prev]);
      void fetch(ENDPOINTS.SOLICITUD_FLOTA, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevaSolicitud),
      })
        .then((r) => r.json())
        .then((res) => {
          if (res?.success && res?.data) {
            setSolicitudes((prev) =>
              prev.map((s) => (s.id === nuevaSolicitud.id ? res.data : s))
            );
          }
        })
        .catch(() => {});
      return { nave: nuevaNave, solicitud: nuevaSolicitud };
    }

    return { nave: nuevaNave };
  };

  const enviarFlotaPerfilAEmpresa = (input: EnviarFlotaPerfilInput): SolicitudFlota => {
    const cleanFlotaNombre =
      input.flotaNombre?.trim() || `Flota ${input.user.nombres_apellidos}`;
    const cleanNaveNombre =
      input.naveNombre?.trim() || cleanFlotaNombre;
    const cleanImo =
      input.imo?.trim() ||
      (input.user.dni ? `IMO-${String(input.user.dni).replace(/\D/g, '')}` : `IMO-${input.user.id_usuario}`);
    const cleanTipo = input.tipoNave?.trim() || 'Flota Afiliada';
    const cleanTrb = input.trb?.trim() || 'Documentación Flota';
    const today = new Date().toISOString().split('T')[0];

    const existingOrigenPerfil = solicitudes.find(
      (s) =>
        s.origenPerfil &&
        s.solicitanteUsuario.toLowerCase() === input.user.nombre_usuario.toLowerCase()
    );

    if (existingOrigenPerfil) {
      const updatedSol: SolicitudFlota = {
        ...existingOrigenPerfil,
        flotaNombre: cleanFlotaNombre,
        naveNombre: cleanNaveNombre,
        imo: cleanImo,
        tipo: cleanTipo,
        trb: cleanTrb,
        imagen_url: input.imagen_url ?? existingOrigenPerfil.imagen_url,
        empresaId: input.empresaId,
        empresaNombre: input.empresaNombre,
        solicitanteNombre: input.user.nombres_apellidos,
        solicitanteCorreo: input.user.correo,
        solicitanteDni: input.user.dni,
        solicitanteTelefono: input.user.telefono,
        solicitanteVerificado: false,
        documento_pdf: input.documento_pdf,
        fecha: today,
        estado: 'Pendiente',
        motivoRespuesta: undefined,
        fechaRevision: undefined,
        fechaRespuesta: undefined,
        leida: false,
      };
      setSolicitudes((prev) => prev.map((s) => (s.id === existingOrigenPerfil.id ? updatedSol : s)));
      void fetch(ENDPOINTS.SOLICITUD_FLOTA, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...updatedSol,
          id_usuario_flota: input.user.id_usuario,
        }),
      })
        .then((r) => r.json())
        .then((res) => {
          if (res?.success && res?.data) {
            setSolicitudes((prev) =>
              prev.map((s) => (s.id === existingOrigenPerfil.id ? res.data : s))
            );
          }
        })
        .catch(() => {});
      setNaves((prev) =>
        prev.map((n) =>
          n.id === existingOrigenPerfil.naveId
            ? {
                ...n,
                nombre: cleanNaveNombre,
                flota_nombre: cleanFlotaNombre,
                imo: cleanImo,
                tipo: cleanTipo,
                trb: cleanTrb,
                imagen_url: input.imagen_url ?? n.imagen_url,
                empresa_id: input.empresaId,
                empresa_nombre: input.empresaNombre,
                documento_pdf: input.documento_pdf,
                estado: 'Pendiente de Aprobación',
              }
            : n
        )
      );
      return updatedSol;
    }

    const naveId = Date.now();
    const nuevaNave: NaveItem = {
      id: naveId,
      imo: cleanImo,
      nombre: cleanNaveNombre,
      bandera: 'Perú',
      tipo: cleanTipo,
      trb: cleanTrb,
      estado: 'Pendiente de Aprobación',
      imagen_url: input.imagen_url,
      flota_nombre: cleanFlotaNombre,
      empresa_id: input.empresaId,
      empresa_nombre: input.empresaNombre,
      propietario_usuario: input.user.nombre_usuario,
      propietario_nombre: input.user.nombres_apellidos,
      propietario_correo: input.user.correo,
      propietario_dni: input.user.dni,
      propietario_telefono: input.user.telefono,
      propietario_verificado: input.user.activado_por_enapu === true,
      fecha_creacion: today,
      documento_pdf: input.documento_pdf,
    };

    const nuevaSolicitud: SolicitudFlota = {
      id: naveId + 1,
      naveId,
      flotaNombre: cleanFlotaNombre,
      naveNombre: cleanNaveNombre,
      imo: cleanImo,
      tipo: cleanTipo,
      bandera: 'Perú',
      trb: cleanTrb,
      imagen_url: input.imagen_url,
      empresaId: input.empresaId,
      empresaNombre: input.empresaNombre,
      solicitanteUsuario: input.user.nombre_usuario,
      solicitanteNombre: input.user.nombres_apellidos,
      solicitanteCorreo: input.user.correo,
      solicitanteDni: input.user.dni,
      solicitanteTelefono: input.user.telefono,
      solicitanteVerificado: input.user.activado_por_enapu === true,
      documento_pdf: input.documento_pdf,
      mensaje: 'Documentación de flota enviada desde Perfil para afiliación y aceptación.',
      fecha: today,
      estado: 'Pendiente',
      leida: false,
      origenPerfil: true,
    };

    setNaves((prev) => [nuevaNave, ...prev]);
    setSolicitudes((prev) => [nuevaSolicitud, ...prev]);
    void fetch(ENDPOINTS.SOLICITUD_FLOTA, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...nuevaSolicitud,
        id_usuario_flota: input.user.id_usuario,
      }),
    })
      .then((r) => r.json())
      .then((res) => {
        if (res?.success && res?.data) {
          setSolicitudes((prev) =>
            prev.map((s) => (s.id === nuevaSolicitud.id ? res.data : s))
          );
        }
      })
      .catch(() => {});
    return nuevaSolicitud;
  };

  const actualizarNave = async (nave: NaveItem) => {
    try {
      const trbNum = parseInt(String(nave.trb || '').replace(/[^0-9]/g, ''), 10) || 10000;
      await fetch(`${ENDPOINTS.NAVE}/${nave.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre_nave: nave.nombre,
          matricula: nave.imo,
          tipo_nave: nave.tipo,
          trb: trbNum,
          bandera: nave.bandera,
        }),
      });
    } catch {
      // Actualización local reactiva
    }
    setNaves((prev) => prev.map((n) => (n.id === nave.id ? nave : n)));
  };

  const eliminarNave = async (id: number) => {
    try {
      await fetch(`${ENDPOINTS.NAVE}/${id}`, { method: 'DELETE' });
    } catch {
      // Eliminación local reactiva
    }
    setNaves((prev) => prev.filter((n) => n.id !== id));
  };

  const marcarSolicitudRevisada = (solicitudId: number) => {
    const today = new Date().toISOString().split('T')[0];
    setSolicitudes((prev) =>
      prev.map((s) =>
        s.id === solicitudId && !s.leida
          ? {
              ...s,
              leida: true,
              fechaRevision: s.fechaRevision || today,
            }
          : s
      )
    );
    void fetch(`${ENDPOINTS.SOLICITUD_FLOTA}/${solicitudId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ leida: true, fechaRevision: today }),
    }).catch(() => {});
  };

  const responderSolicitudFlota = (
    solicitudId: number,
    decision: 'Aceptada' | 'Rechazada',
    motivo?: string
  ) => {
    const today = new Date().toISOString().split('T')[0];
    const target = solicitudes.find((s) => s.id === solicitudId);
    setSolicitudes((prev) =>
      prev.map((s) =>
        s.id === solicitudId
          ? {
              ...s,
              estado: decision,
              motivoRespuesta: motivo?.trim() || undefined,
              leida: true,
              fechaRevision: s.fechaRevision || today,
              fechaRespuesta: today,
            }
          : s
      )
    );
    void fetch(`${ENDPOINTS.SOLICITUD_FLOTA}/${solicitudId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        estado: decision,
        motivoRespuesta: motivo?.trim() || null,
        leida: true,
        fechaRevision: target?.fechaRevision || today,
        fechaRespuesta: today,
        solicitanteVerificado: decision === 'Aceptada',
      }),
    }).catch(() => {});

    if (target) {
      setNaves((prev) => {
        const exists = prev.some((n) => n.id === target.naveId);
        if (exists) {
          return prev.map((n) =>
            n.id === target.naveId
              ? {
                  ...n,
                  empresa_id: target.empresaId,
                  empresa_nombre: target.empresaNombre,
                  imagen_url: target.imagen_url || n.imagen_url,
                  documento_pdf: target.documento_pdf || n.documento_pdf,
                  estado: decision === 'Aceptada' ? 'Operativo' : 'Rechazada',
                }
              : n
          );
        }
        if (decision === 'Aceptada') {
          const nuevaNaveAceptada: NaveItem = {
            id: target.naveId,
            imo: target.imo,
            nombre: target.naveNombre,
            bandera: target.bandera,
            tipo: target.tipo,
            trb: target.trb,
            estado: 'Operativo',
            imagen_url: target.imagen_url,
            flota_nombre: target.flotaNombre,
            empresa_id: target.empresaId,
            empresa_nombre: target.empresaNombre,
            propietario_usuario: target.solicitanteUsuario,
            propietario_nombre: target.solicitanteNombre,
            propietario_correo: target.solicitanteCorreo,
            propietario_dni: target.solicitanteDni,
            propietario_telefono: target.solicitanteTelefono,
            propietario_verificado: true,
            fecha_creacion: target.fecha,
            documento_pdf: target.documento_pdf,
          };
          return [nuevaNaveAceptada, ...prev];
        }
        return prev;
      });

      if (decision === 'Aceptada') {
        const existingLocal = naves.find((n) => n.id === target.naveId);
        const naveToSync: NaveItem = {
          id: target.naveId,
          imo: target.imo,
          nombre: target.naveNombre,
          bandera: target.bandera,
          tipo: target.tipo,
          trb: target.trb,
          estado: 'Operativo',
          imagen_url: target.imagen_url || existingLocal?.imagen_url,
          empresa_id: target.empresaId,
          empresa_nombre: target.empresaNombre,
        };
        const trbNum = parseInt(String(naveToSync.trb || '').replace(/[^0-9]/g, ''), 10) || 10000;
        (async () => {
          try {
            let resolvedClienteId: number | null = null;
            if (target.empresaNombre) {
              const cliResp = await fetch(ENDPOINTS.CLIENTE).then((r) => r.json()).catch(() => null);
              if (cliResp && Array.isArray(cliResp.data)) {
                const targetName = normStr(target.empresaNombre);
                const foundCli =
                  cliResp.data.find((c: any) => normStr(c.razon_social) === targetName) ||
                  cliResp.data.find((c: any) => normStr(c.razon_social).includes(targetName));
                if (foundCli?.id_cliente) resolvedClienteId = Number(foundCli.id_cliente);
              }
            }

            const existingNavesResp = await fetch(ENDPOINTS.NAVE).then((r) => r.json()).catch(() => null);
            const dbList: any[] = existingNavesResp?.success && Array.isArray(existingNavesResp.data) ? existingNavesResp.data : [];
            const matchedNave = dbList.find(
              (n) =>
                (naveToSync.imo && normStr(n.matricula) === normStr(naveToSync.imo)) ||
                normStr(n.nombre_nave) === normStr(naveToSync.nombre)
            );

            if (matchedNave?.id_nave) {
              await fetch(`${ENDPOINTS.NAVE}/${matchedNave.id_nave}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  id_cliente: resolvedClienteId ?? matchedNave.id_cliente ?? null,
                  nombre_nave: naveToSync.nombre,
                  matricula: naveToSync.imo || matchedNave.matricula,
                  tipo_nave: naveToSync.tipo || matchedNave.tipo_nave,
                  trb: trbNum,
                  bandera: naveToSync.bandera || 'Perú',
                }),
              });
            } else {
              await fetch(ENDPOINTS.NAVE, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  id_cliente: resolvedClienteId,
                  nombre_nave: naveToSync.nombre,
                  matricula: naveToSync.imo || `FL-${naveToSync.id}`,
                  tipo_nave: naveToSync.tipo || 'Portacontenedores',
                  trb: trbNum,
                  bandera: naveToSync.bandera || 'Perú',
                }),
              });
            }
            await refreshFleetsFromDB();
          } catch {}
        })();
      }
    }
  };

  const aceptarFlotaExterna = (naveId: number, empresaId: string, empresaNombre: string) => {
    setNaves((prev) =>
      prev.map((n) =>
        n.id === naveId
          ? {
              ...n,
              empresa_id: empresaId,
              empresa_nombre: empresaNombre,
              estado: 'Operativo',
            }
          : n
      )
    );
    setRejectedExternalMap((prev) => {
      const current = prev[empresaId] || [];
      return { ...prev, [empresaId]: current.filter((id) => id !== naveId) };
    });
  };

  const rechazarFlotaExterna = (naveId: number, empresaId: string) => {
    setRejectedExternalMap((prev) => {
      const current = prev[empresaId] || [];
      if (current.includes(naveId)) return prev;
      return { ...prev, [empresaId]: [...current, naveId] };
    });
  };

  const isFlotaExternaRechazada = (naveId: number, empresaId: string): boolean => {
    return (rejectedExternalMap[empresaId] || []).includes(naveId);
  };

  const buildDefaultRecorrido = (
    puertoOrigen: string,
    puertoDestino: string,
    muelle: string,
    puertoEscala?: string
  ): { fechaHoraLlegada: string; recorrido: RecorridoPaso[] } => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const formatDt = (d: Date) =>
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    const salidaDate = new Date(now.getTime() - 18 * 60 * 60 * 1000);
    const escalaDate = new Date(now.getTime() - 7 * 60 * 60 * 1000);
    const llegadaStr = formatDt(now);

    const pasos: RecorridoPaso[] = [
      {
        puerto: puertoOrigen,
        fechaHora: formatDt(salidaDate),
        estado: 'Completado',
        detalle: 'Zarpe inicial registrado',
      },
    ];
    if (puertoEscala && puertoEscala.trim() && puertoEscala.trim() !== puertoOrigen && puertoEscala.trim() !== puertoDestino) {
      pasos.push({
        puerto: puertoEscala.trim(),
        fechaHora: formatDt(escalaDate),
        estado: 'Completado',
        detalle: 'Escala intermedia en ruta',
      });
    }
    pasos.push({
      puerto: puertoDestino,
      fechaHora: llegadaStr,
      estado: 'Llegó',
      detalle: `Arribo confirmado (${muelle})`,
    });

    return { fechaHoraLlegada: llegadaStr, recorrido: pasos };
  };

  const registrarLlegadaFlota = (input: RegistrarLlegadaInput): NotificacionLlegada => {
    const muelleFinal = input.muelle?.trim() || 'Muelle 1-A';
    const { fechaHoraLlegada, recorrido } = buildDefaultRecorrido(
      input.puertoOrigen.trim() || 'Terminal Portuario del Callao',
      input.puertoDestino.trim() || 'Terminal Portuario de Ilo',
      muelleFinal,
      input.puertoEscala
    );

    const nuevaLlegada: NotificacionLlegada = {
      id: Date.now(),
      naveId: input.nave.id,
      naveNombre: input.nave.nombre,
      imo: input.nave.imo,
      flotaNombre: input.nave.flota_nombre || 'Flota',
      empresaId: input.nave.empresa_id || '',
      empresaNombre: input.nave.empresa_nombre || input.nave.propietario_nombre || 'Flota',
      puertoOrigen: input.puertoOrigen.trim() || 'Terminal Portuario del Callao',
      puertoDestino: input.puertoDestino.trim() || 'Terminal Portuario de Ilo',
      muelle: muelleFinal,
      fechaHoraLlegada,
      mensaje:
        input.mensaje?.trim() ||
        `La flota ${input.nave.flota_nombre || input.nave.nombre} llegó a ${input.puertoDestino}.`,
      leida: false,
      recorrido,
    };

    setLlegadas((prev) => [nuevaLlegada, ...prev]);
    void fetch(`${ENDPOINTS.SOLICITUD_FLOTA}/llegadas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nuevaLlegada),
    }).catch(() => {});
    return nuevaLlegada;
  };

  const marcarLlegadaLeida = (llegadaId: number) => {
    setLlegadas((prev) => prev.map((l) => (l.id === llegadaId ? { ...l, leida: true } : l)));
    void fetch(`${ENDPOINTS.SOLICITUD_FLOTA}/llegadas/${llegadaId}/leida`, {
      method: 'PUT',
    }).catch(() => {});
  };

  const matchesUserCompany = (
    user: AuthUser,
    empresaId?: string,
    empresaNombre?: string
  ): boolean => {
    if (user.empresa_id && empresaId && user.empresa_id === empresaId) return true;
    const targetName = normStr(empresaNombre);
    if (!targetName) return false;
    const candidates = [
      user.empresa_nombre,
      user.razon_social,
      user.nombres_apellidos,
      user.nombre_comercial,
    ]
      .map((v) => normStr(v))
      .filter(Boolean);
    return candidates.includes(targetName);
  };

  const getNotificacionesEmpresa = (user: AuthUser | null): SolicitudFlota[] => {
    if (!user) return [];
    if (user.rol === 'Administrador') return solicitudes;
    if (user.tipo_cuenta === 'empresa' || user.rol === 'Empresa') {
      return solicitudes.filter((s) => matchesUserCompany(user, s.empresaId, s.empresaNombre));
    }
    return [];
  };

  const getLlegadasEmpresa = (user: AuthUser | null): NotificacionLlegada[] => {
    if (!user) return [];
    if (user.rol === 'Administrador') return llegadas;
    if (user.tipo_cuenta === 'empresa' || user.rol === 'Empresa') {
      return llegadas.filter((l) => matchesUserCompany(user, l.empresaId, l.empresaNombre));
    }
    const myNaveIds = new Set(
      naves
        .filter(
          (n) =>
            n.propietario_usuario &&
            n.propietario_usuario.toLowerCase() === user.nombre_usuario.toLowerCase()
        )
        .map((n) => n.id)
    );
    return llegadas.filter((l) => myNaveIds.has(l.naveId));
  };

  const getSolicitudesEnviadas = (user: AuthUser | null): SolicitudFlota[] => {
    if (!user) return [];
    return solicitudes.filter(
      (s) => s.solicitanteUsuario.toLowerCase() === user.nombre_usuario.toLowerCase()
    );
  };

  const getPendingCountForUser = (user: AuthUser | null): number => {
    const unreadArrivals = getLlegadasEmpresa(user).filter((l) => !l.leida).length;
    const pendingReqs = getNotificacionesEmpresa(user).filter((s) => s.estado === 'Pendiente').length;
    return unreadArrivals + pendingReqs;
  };

  return (
    <FleetContext.Provider
      value={{
        naves,
        solicitudes,
        llegadas,
        syncingFleets,
        refreshFleetsFromDB,
        registrarNaveOFlota,
        enviarFlotaPerfilAEmpresa,
        actualizarNave,
        eliminarNave,
        responderSolicitudFlota,
        marcarSolicitudRevisada,
        aceptarFlotaExterna,
        rechazarFlotaExterna,
        isFlotaExternaRechazada,
        registrarLlegadaFlota,
        marcarLlegadaLeida,
        getNotificacionesEmpresa,
        getLlegadasEmpresa,
        getSolicitudesEnviadas,
        getPendingCountForUser,
      }}
    >
      {children}
    </FleetContext.Provider>
  );
};

export const useFleet = () => useContext(FleetContext);
export default FleetContext;
