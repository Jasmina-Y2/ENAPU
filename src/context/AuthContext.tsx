import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_BASE_URL, ENDPOINTS } from '../config/api';
import { trMsg } from './LanguageContext';

export type UserRole =
  | 'Administrador'
  | 'Jefe de Terminal'
  | 'Analista de Operaciones y Finanzas'
  | 'Operador de Muelle'
  | 'Operador'
  | 'Supervisor'
  | 'Empresa'
  | 'Flota'
  | 'Armador'
  | string;

export interface VerificacionDocItem {
  nombreArchivo: string;
  tipoArchivo: string;
  fechaSubida: string;
  url?: string;
  dataUrl?: string;
  almacenamiento?: 'AWS S3' | 'Local';
}

export interface VerificacionDoc {
  nombreArchivo: string;
  tipoArchivo: string;
  fechaSubida: string;
  url?: string;
  dataUrl?: string;
  almacenamiento?: 'AWS S3' | 'Local';
  comentario?: string;
  fichaRuc?: VerificacionDocItem;
  vigenciaPoder?: VerificacionDocItem;
  dniRepresentante?: VerificacionDocItem;
  codigoVerificacionSunarp?: string;
  checklistAdmin?: {
    rucValido: boolean;
    vigenciaValida: boolean;
    dniCoincide: boolean;
  };
}

export type TipoPersona = 'NATURAL' | 'JURIDICA' | 'ENAPU';

export interface AuthUser {
  id_usuario: number;
  id_persona?: number;
  nombres_apellidos: string;
  nombre_usuario: string;
  correo: string;
  rol: UserRole;
  estado: string;
  activado_por_enapu?: boolean;
  id_terminal?: number;
  terminal_nombre?: string;
  acceso_sedes?: string;
  sedes_asignadas?: number[];
  terminales_nombres?: string[];
  foto_url?: string;
  tipo_cuenta?: 'empresa' | 'persona' | 'interno';
  tipo_persona?: TipoPersona;
  tipo_documento?: string;
  numero_documento?: string;
  empresa_id?: string;
  empresa_nombre?: string;
  ruc?: string;
  razon_social?: string;
  nombre_comercial?: string;
  representante_legal?: string;
  telefono?: string;
  direccion_fiscal?: string;
  dni?: string;
  licencia_conducir?: string;
  empresa_proveedora?: string;
  documento_verificacion?: VerificacionDoc;
  verificacion_estado?: 'Sin enviar' | 'Enviado' | 'Revisado' | 'Aprobada' | 'Rechazada';
  verificacion_fecha?: string;
  verificacion_revision_fecha?: string;
  verificacion_respuesta_fecha?: string;
  verificacion_motivo?: string;
}

export interface EmpresaRegistrada {
  id: string;
  razon_social: string;
  nombre_comercial: string;
  ruc: string;
  representante_legal: string;
  correo: string;
  telefono: string;
  direccion_fiscal: string;
  terminal_nombre: string;
  owner_username: string;
  fecha_registro: string;
}

export interface RegisterEmpresaInput {
  razon_social: string;
  nombre_comercial?: string;
  ruc: string;
  representante_legal: string;
  correo: string;
  telefono: string;
  direccion_fiscal: string;
  terminal_nombre?: string;
  nombre_usuario: string;
  password: string;
}

export interface RegisterPersonaInput {
  nombres_apellidos: string;
  dni: string;
  correo: string;
  telefono: string;
  terminal_nombre?: string;
  nombre_usuario: string;
  password: string;
}

// Catálogo completo de menús visibles en el menú lateral para personal ENAPU
export const ENAPU_SIDEBAR_MENUS: Array<{ ruta: string; titulo: string; seccion: string }> = [
  { ruta: '/dashboard', titulo: 'Dashboard', seccion: 'Principal' },
  { ruta: '/perfil', titulo: 'Mi Perfil', seccion: 'Principal' },
  { ruta: '/solicitudes-flota', titulo: 'Notificaciones', seccion: 'Principal' },
  { ruta: '/terminales', titulo: 'Terminales Portuarios', seccion: 'ENAPU' },
  { ruta: '/clientes', titulo: 'Clientes y Flotas', seccion: 'Naviera' },
  { ruta: '/rutas-flotas', titulo: 'Recorridos de Naves', seccion: 'Naviera' },
  { ruta: '/operaciones', titulo: 'Operaciones Portuarias', seccion: 'Operaciones (SIO)' },
  { ruta: '/seguridad', titulo: 'Seguridad y Control de Acceso', seccion: 'Seguridad Portuaria' },
  { ruta: '/facturas', titulo: 'Facturación Portuaria', seccion: 'Finanzas y Facturación' },
  { ruta: '/tienda', titulo: 'Catálogo de Servicios', seccion: 'E-Commerce Portuario' },
  { ruta: '/usuarios', titulo: 'Usuarios, Empresas y Flotas', seccion: 'Comercial y Seguridad' },
  { ruta: '/servicios', titulo: 'Servicios y Tarifas', seccion: 'Configuración' },
  { ruta: '/tipo_carga', titulo: 'Tipos de Carga', seccion: 'Configuración' },
  { ruta: '/estado_operacion', titulo: 'Estados de Operación', seccion: 'Configuración' },
  { ruta: '/configuracion', titulo: 'Tema e Idioma', seccion: 'Configuración' },
  { ruta: '/ia', titulo: 'NAPI (IA)', seccion: 'Inteligencia Artificial' },
];

export const getDefaultMenusForRole = (rol: string): string[] => {
  const rolePerms = ROLE_PERMISSIONS[rol] || ROLE_PERMISSIONS['Operador'] || [];
  return ENAPU_SIDEBAR_MENUS.filter(
    (m) => m.ruta === '/perfil' || m.ruta === '/configuracion' || rolePerms.includes(m.ruta)
  ).map((m) => m.ruta);
};

// Mapa de accesos por rol según PostgreSQL
export const ROLE_PERMISSIONS: Record<string, string[]> = {
  'Administrador': [
    '/dashboard',
    '/perfil',
    '/terminales',
    '/operaciones',
    '/seguridad',
    '/naves',
    '/solicitudes-flota',
    '/clientes',
    '/rutas-flotas',
    '/tipo_carga',
    '/estado_operacion',
    '/servicios',
    '/facturas',
    '/detalle_factura',
    '/usuarios',
    '/tienda',
    '/ia',
  ],
  'Jefe de Terminal': [
    '/dashboard',
    '/perfil',
    '/terminales',
    '/operaciones',
    '/seguridad',
    '/naves',
    '/solicitudes-flota',
    '/clientes',
    '/rutas-flotas',
    '/tipo_carga',
    '/estado_operacion',
    '/tienda',
    '/ia',
  ],
  'Analista de Operaciones y Finanzas': [
    '/dashboard',
    '/perfil',
    '/operaciones',
    '/clientes',
    '/rutas-flotas',
    '/servicios',
    '/facturas',
    '/detalle_factura',
    '/tienda',
    '/ia',
  ],
  'Operador de Muelle': [
    '/dashboard',
    '/perfil',
    '/operaciones',
    '/seguridad',
    '/naves',
    '/solicitudes-flota',
    '/rutas-flotas',
    '/estado_operacion',
    '/tienda',
    '/ia',
  ],
  'Operador': [
    '/dashboard',
    '/perfil',
    '/operaciones',
    '/seguridad',
    '/naves',
    '/solicitudes-flota',
    '/rutas-flotas',
    '/estado_operacion',
    '/tienda',
    '/ia',
  ],
  'Supervisor': [
    '/dashboard',
    '/perfil',
    '/operaciones',
    '/seguridad',
    '/naves',
    '/solicitudes-flota',
    '/rutas-flotas',
    '/estado_operacion',
    '/tienda',
    '/ia',
  ],
  'Empresa': [
    '/perfil',
    '/validacion-empresa',
    '/mis-flotas',
    '/rutas-flotas',
    '/solicitudes-flota',
    '/facturas',
    '/tienda',
    '/ia',
  ],
  'Flota': [
    '/perfil',
    '/documento-flota',
    '/qr-flota',
    '/rutas-flotas',
    '/solicitudes-flota',
    '/facturas',
    '/tienda',
    '/ia',
  ],
  'Armador': [
    '/perfil',
    '/documento-flota',
    '/qr-flota',
    '/rutas-flotas',
    '/solicitudes-flota',
    '/facturas',
    '/tienda',
  ],
};

// Usuarios registrados en la tabla 'usuario' de PostgreSQL para soporte híbrido online/offline
export const POSTGRES_DEMO_USERS = [
  {
    id_usuario: 1,
    nombre_usuario: 'admin',
    clave_hash: 'admin123',
    nombres_apellidos: 'Steven R. Cañete Ichillumpa',
    correo: 'scanete@enapu.gob.pe',
    rol: 'Administrador',
    estado: 'Activo',
    terminal_nombre: 'Sede Central Callao',
  },
  {
    id_usuario: 2,
    nombre_usuario: 'gerente',
    clave_hash: 'gerente123',
    nombres_apellidos: 'Yazmin G. Llacua Mallma',
    correo: 'yllacua@enapu.gob.pe',
    rol: 'Administrador',
    estado: 'Activo',
    terminal_nombre: 'Gerencia General ENAPU',
    foto_url: 'https://enapu-deno.llacuagrayce.deno.net/api/upload/file/avatars/user-2-1793938847208.jpg',
  },
  {
    id_usuario: 3,
    nombre_usuario: 'jefe_ilo',
    clave_hash: 'ilo123',
    nombres_apellidos: 'Ing. Carlos Mendoza Rivera',
    correo: 'cmendoza@enapu.gob.pe',
    rol: 'Jefe de Terminal',
    estado: 'Activo',
    terminal_nombre: 'Terminal Portuario Ilo',
  },
  {
    id_usuario: 4,
    nombre_usuario: 'jefe_iquitos',
    clave_hash: 'iquitos123',
    nombres_apellidos: 'Ing. Elena Vásquez Panduro',
    correo: 'evasquez@enapu.gob.pe',
    rol: 'Jefe de Terminal',
    estado: 'Activo',
    terminal_nombre: 'Terminal Portuario Iquitos',
  },
  {
    id_usuario: 5,
    nombre_usuario: 'jefe_yurimaguas',
    clave_hash: 'yuri123',
    nombres_apellidos: 'Lic. Fernando Ruiz Rios',
    correo: 'fruiz@enapu.gob.pe',
    rol: 'Jefe de Terminal',
    estado: 'Activo',
    terminal_nombre: 'Terminal Portuario Yurimaguas',
  },
  {
    id_usuario: 6,
    nombre_usuario: 'analista',
    clave_hash: 'analista123',
    nombres_apellidos: 'Econ. Roberto Sánchez Paredes',
    correo: 'rsanchez@enapu.gob.pe',
    rol: 'Analista de Operaciones y Finanzas',
    estado: 'Activo',
    terminal_nombre: 'Dirección de Finanzas y SIA',
  },
  {
    id_usuario: 7,
    nombre_usuario: 'operador_ilo',
    clave_hash: 'operador123',
    nombres_apellidos: 'Marcos R. Quispe Huamán',
    correo: 'mquispe@enapu.gob.pe',
    rol: 'Operador de Muelle',
    estado: 'Activo',
    terminal_nombre: 'Terminal Portuario de Ilo',
  },
  {
    id_usuario: 9,
    id_persona: 9,
    nombre_usuario: 'maersk',
    clave_hash: 'maersk123',
    nombres_apellidos: 'MAERSK PERU S.A.',
    correo: 'operaciones@maersk.pe',
    rol: 'Empresa',
    estado: 'Desactivado',
    activado_por_enapu: false,
    terminal_nombre: '',
    tipo_cuenta: 'empresa',
    tipo_persona: 'JURIDICA' as TipoPersona,
    tipo_documento: 'RUC',
    numero_documento: '20100123456',
    empresa_id: 'emp-maersk',
    empresa_nombre: 'MAERSK PERU S.A.',
    ruc: '20100123456',
    razon_social: 'MAERSK PERU S.A.',
    representante_legal: 'Gerencia Naviera Maersk',
    telefono: '01-6140000',
    direccion_fiscal: 'Av. Victor Andres Belaunde 147, Lima',
  },
  {
    id_usuario: 10,
    id_persona: 10,
    nombre_usuario: 'csav',
    clave_hash: 'csav123',
    nombres_apellidos: 'COMPAÑÍA SUDAMERICANA DE VAPORES S.A.',
    correo: 'flota@csav.pe',
    rol: 'Empresa',
    estado: 'Desactivado',
    activado_por_enapu: false,
    terminal_nombre: '',
    tipo_cuenta: 'empresa',
    tipo_persona: 'JURIDICA' as TipoPersona,
    tipo_documento: 'RUC',
    numero_documento: '20200456789',
    empresa_id: 'emp-csav',
    empresa_nombre: 'COMPAÑÍA SUDAMERICANA DE VAPORES S.A.',
    ruc: '20200456789',
    razon_social: 'COMPAÑÍA SUDAMERICANA DE VAPORES S.A.',
    representante_legal: 'Dirección Marítima CSAV',
    telefono: '01-4290010',
    direccion_fiscal: 'Av. Sáenz Peña 177, Callao',
  },
];

const DEFAULT_EMPRESAS: EmpresaRegistrada[] = [
  {
    id: 'emp-maersk',
    razon_social: 'MAERSK PERU S.A.',
    nombre_comercial: 'MAERSK PERU',
    ruc: '20100123456',
    representante_legal: 'Gerencia Naviera Maersk',
    correo: 'operaciones@maersk.pe',
    telefono: '01-6140000',
    direccion_fiscal: 'Av. Victor Andres Belaunde 147, Lima',
    terminal_nombre: 'Terminal Portuario de Ilo',
    owner_username: 'maersk',
    fecha_registro: '2026-01-10',
  },
  {
    id: 'emp-csav',
    razon_social: 'COMPAÑÍA SUDAMERICANA DE VAPORES S.A.',
    nombre_comercial: 'CSAV PERU',
    ruc: '20200456789',
    representante_legal: 'Dirección Marítima CSAV',
    correo: 'flota@csav.pe',
    telefono: '01-4290010',
    direccion_fiscal: 'Av. Sáenz Peña 177, Callao',
    terminal_nombre: 'Terminal Portuario de Ilo',
    owner_username: 'csav',
    fecha_registro: '2026-01-15',
  },
];

interface StoredRegisteredUser extends AuthUser {
  clave_hash: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  empresas: EmpresaRegistrada[];
  registeredAccounts: AuthUser[];
  homeRoute: string;
  getHomeRouteForUser: (u: AuthUser | null | undefined) => string;
  login: (username: string, password: string) => Promise<{ success: boolean; message: string; user?: AuthUser }>;
  loginWithBiometricOffline: (
    username: string,
    fallback?: Partial<AuthUser> & { nombre?: string }
  ) => Promise<{ success: boolean; message: string; user?: AuthUser }>;
  registerEmpresa: (input: RegisterEmpresaInput) => Promise<{ success: boolean; message: string; user?: AuthUser; empresa?: EmpresaRegistrada }>;
  registerPersona: (input: RegisterPersonaInput) => Promise<{ success: boolean; message: string; user?: AuthUser }>;
  logout: () => void;
  updateUserPhoto: (foto_url: string) => void;
  updateUserProfile: (patch: Partial<AuthUser>) => void;
  submitVerificationDocument: (doc: VerificacionDoc) => void;
  submitEmpresaVerificationRequest: (doc: VerificacionDoc, comentario?: string) => Promise<void>;
  updateUserEmpresaAffiliation: (empresaId: string, empresaNombre: string) => void;
  setAccountEstadoByAdmin: (id_usuario: number, nuevoEstado: 'Activo' | 'Inactivo') => void;
  setAccountDecisionByAdmin: (
    id_usuario: number,
    patch: {
      estado: string;
      activado_por_enapu: boolean;
      verificacion_estado: 'Aprobada' | 'Rechazada';
      verificacion_revision_fecha?: string;
      verificacion_respuesta_fecha?: string;
      verificacion_motivo?: string;
      documento_verificacion?: VerificacionDoc;
    }
  ) => void;
  refreshCurrentUser: () => Promise<void>;
  activateFlotaAccountByEmpresa: (params: {
    username?: string;
    userId?: number;
    empresaId: string;
    empresaNombre: string;
    activated: boolean;
  }) => Promise<void>;
  hasAccessToRoute: (routePath: string) => boolean;
  allowedRoutes: string[];
}

export const getHomeRouteForUser = (u: AuthUser | null | undefined): string => {
  if (!u) return '/login';
  if (u.tipo_cuenta === 'empresa' || u.rol === 'Empresa') return '/mis-flotas';
  if (u.tipo_cuenta === 'persona' || u.rol === 'Flota' || u.rol === 'Armador') return '/perfil';
  return '/dashboard';
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  empresas: DEFAULT_EMPRESAS,
  registeredAccounts: [],
  homeRoute: '/login',
  getHomeRouteForUser,
  login: async () => ({ success: false, message: '' }),
  loginWithBiometricOffline: async () => ({ success: false, message: '' }),
  registerEmpresa: async () => ({ success: false, message: '' }),
  registerPersona: async () => ({ success: false, message: '' }),
  logout: () => {},
  updateUserPhoto: () => {},
  updateUserProfile: () => {},
  submitVerificationDocument: () => {},
  submitEmpresaVerificationRequest: async () => {},
  updateUserEmpresaAffiliation: () => {},
  setAccountEstadoByAdmin: () => {},
  setAccountDecisionByAdmin: () => {},
  refreshCurrentUser: async () => {},
  activateFlotaAccountByEmpresa: async () => {},
  hasAccessToRoute: () => false,
  allowedRoutes: [],
});

const STORAGE_KEY = 'sigep_enapu_auth_user';
const OFFLINE_AUTH_CACHE_KEY = 'sigep_enapu_offline_credentials_v1';
const OFFLINE_PERMS_PREFIX = 'sigep_enapu_offline_perms_';
const SAVED_ACCOUNT_STORAGE_KEY = 'enapu_saved_account';

interface OfflineCredentialEntry {
  nombre_usuario: string;
  correo: string;
  passDigest?: string;
  user: AuthUser;
  updatedAt: number;
}

const computeOfflinePassDigest = async (identifier: string, password: string): Promise<string> => {
  const raw = `${identifier.trim().toLowerCase()}::${password}`;
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {}
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
};

const loadOfflineCredentials = (): OfflineCredentialEntry[] => {
  try {
    const raw = localStorage.getItem(OFFLINE_AUTH_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveOfflineCredential = async (authUser: AuthUser, plainPassword?: string) => {
  try {
    const uKey = String(authUser.nombre_usuario || '').trim().toLowerCase();
    const eKey = String(authUser.correo || '').trim().toLowerCase();
    if (!uKey && !eKey) return;

    const list = loadOfflineCredentials();
    const existingIdx = list.findIndex(
      (item) =>
        (uKey && item.nombre_usuario === uKey) ||
        (eKey && item.correo === eKey) ||
        (authUser.id_usuario && item.user?.id_usuario === authUser.id_usuario)
    );

    let nextDigest = existingIdx >= 0 ? list[existingIdx].passDigest : undefined;
    if (plainPassword !== undefined && plainPassword.length > 0) {
      nextDigest = await computeOfflinePassDigest(uKey || eKey, plainPassword);
    }

    const entry: OfflineCredentialEntry = {
      nombre_usuario: uKey || eKey,
      correo: eKey || uKey,
      passDigest: nextDigest,
      user: authUser,
      updatedAt: Date.now(),
    };

    if (existingIdx >= 0) {
      list[existingIdx] = entry;
    } else {
      list.unshift(entry);
    }
    localStorage.setItem(OFFLINE_AUTH_CACHE_KEY, JSON.stringify(list.slice(0, 15)));
  } catch {
    // Ignorar si excede cuota
  }
};

const loadOfflinePerms = (idUsuario?: number): Record<string, boolean> => {
  if (!idUsuario) return {};
  try {
    const raw = localStorage.getItem(`${OFFLINE_PERMS_PREFIX}${idUsuario}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

const saveOfflinePerms = (idUsuario: number | undefined, map: Record<string, boolean>) => {
  if (!idUsuario) return;
  try {
    localStorage.setItem(`${OFFLINE_PERMS_PREFIX}${idUsuario}`, JSON.stringify(map));
  } catch {
    // Ignorar
  }
};

const isExternalRoleOrType = (u: Pick<AuthUser, 'tipo_cuenta' | 'rol'>): boolean =>
  u.tipo_cuenta === 'empresa' ||
  u.tipo_cuenta === 'persona' ||
  u.rol === 'Empresa' ||
  u.rol === 'Flota' ||
  u.rol === 'Armador';

const normalizeExternalAccountState = <T extends AuthUser>(u: T): T => {
  if (!isExternalRoleOrType(u)) return u;
  if (u.activado_por_enapu === true && u.estado === 'Activo') {
    return u;
  }
  return {
    ...u,
    estado: 'Desactivado',
    activado_por_enapu: false,
  };
};

const OFFLINE_EMPRESAS_KEY = 'enapu_offline_empresas_v1';
const OFFLINE_REGISTERED_USERS_KEY = 'enapu_offline_registered_users_v1';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return null;
      return normalizeExternalAccountState(JSON.parse(saved));
    } catch {
      return null;
    }
  });

  const [registeredUsers, setRegisteredUsers] = useState<StoredRegisteredUser[]>(() => {
    try {
      const raw = localStorage.getItem(OFFLINE_REGISTERED_USERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [empresas, setEmpresas] = useState<EmpresaRegistrada[]>(() => {
    try {
      const raw = localStorage.getItem(OFFLINE_EMPRESAS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_EMPRESAS;
    } catch {
      return DEFAULT_EMPRESAS;
    }
  });

  const [userMenuPermisos, setUserMenuPermisos] = useState<Record<string, boolean>>(() =>
    loadOfflinePerms(user?.id_usuario)
  );

  // Sincronizar empresas (Persona Jurídica) y cuentas reales desde Neon PostgreSQL solo cuando hay red
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return;
    }
    const fetchWithAbort = (url: string, ms = 6000) => {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? window.setTimeout(() => controller.abort(), ms) : null;
      return fetch(url, { signal: controller?.signal })
        .then((res) => res.json())
        .finally(() => {
          if (timer) window.clearTimeout(timer);
        });
    };

    fetchWithAbort(ENDPOINTS.EMPRESAS)
      .then((json) => {
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          setEmpresas((prev) => {
            const merged = new Map<string, EmpresaRegistrada>();
            json.data.forEach((emp: EmpresaRegistrada) => {
              merged.set(emp.ruc || emp.id, emp);
            });
            prev.forEach((emp) => {
              const key = emp.ruc || emp.id;
              if (!merged.has(key)) {
                merged.set(key, emp);
              }
            });
            const list = Array.from(merged.values());
            try {
              localStorage.setItem(OFFLINE_EMPRESAS_KEY, JSON.stringify(list));
            } catch {}
            return list;
          });
        }
      })
      .catch(() => {});

    fetchWithAbort(ENDPOINTS.USUARIO)
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          const list = json.data.map((u: any) => normalizeExternalAccountState({ ...u, clave_hash: '' }));
          setRegisteredUsers(list);
          try {
            localStorage.setItem(OFFLINE_REGISTERED_USERS_KEY, JSON.stringify(list));
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  const updateUserPhoto = (foto_url: string) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, foto_url };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignorar si excede cuota
      }
      setRegisteredUsers((prevReg) =>
        prevReg.map((u) => (u.id_usuario === prev.id_usuario ? { ...u, foto_url } : u))
      );
      return updated;
    });
  };

  const updateUserProfile = (patch: Partial<AuthUser>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...patch };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignorar
      }
      setRegisteredUsers((prevReg) =>
        prevReg.map((u) => (u.id_usuario === prev.id_usuario ? { ...u, ...patch } : u))
      );
      return updated;
    });
  };

  const sanitizeItemForStorage = (item?: VerificacionDoc['fichaRuc']) =>
    item
      ? {
          ...item,
          dataUrl: item.dataUrl && item.dataUrl.length <= 80_000 ? item.dataUrl : undefined,
        }
      : undefined;

  const sanitizeDocForStorage = (doc: VerificacionDoc): VerificacionDoc => ({
    ...doc,
    dataUrl: doc.dataUrl && doc.dataUrl.length <= 120_000 ? doc.dataUrl : undefined,
    fichaRuc: sanitizeItemForStorage(doc.fichaRuc),
    vigenciaPoder: sanitizeItemForStorage(doc.vigenciaPoder),
    dniRepresentante: sanitizeItemForStorage(doc.dniRepresentante),
  });

  const submitVerificationDocument = (doc: VerificacionDoc) => {
    // Evitar desbordar localStorage si el PDF/imagen está guardado en IndexedDB o backend
    const storageSafeDoc = sanitizeDocForStorage(doc);

    setUser((prev) => {
      if (!prev) return null;
      const isActivated = prev.activado_por_enapu === true && prev.estado === 'Activo';
      const updatedForState: AuthUser = {
        ...prev,
        documento_verificacion: doc,
        estado: isActivated ? 'Activo' : 'Desactivado',
        activado_por_enapu: isActivated,
      };
      const updatedForStorage: AuthUser = {
        ...updatedForState,
        documento_verificacion: storageSafeDoc,
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedForStorage));
      } catch {
        // Ignorar si excede cuota
      }
      setRegisteredUsers((prevReg) =>
        prevReg.map((u) =>
          u.id_usuario === prev.id_usuario
            ? {
                ...u,
                documento_verificacion: storageSafeDoc,
                estado: u.activado_por_enapu === true && u.estado === 'Activo' ? 'Activo' : 'Desactivado',
                activado_por_enapu: u.activado_por_enapu === true,
              }
            : u
        )
      );
      return updatedForState;
    });
  };

  const submitEmpresaVerificationRequest = async (doc: VerificacionDoc, comentario?: string) => {
    const today = new Date().toISOString().split('T')[0];
    const cleanComment = comentario?.trim() || undefined;
    const fullDoc: VerificacionDoc = {
      ...doc,
      comentario: cleanComment,
    };
    const storageSafeDoc = sanitizeDocForStorage(fullDoc);

    const currentId = user?.id_usuario;

    setUser((prev) => {
      if (!prev) return null;
      const updatedForState: AuthUser = {
        ...prev,
        estado: 'Desactivado',
        activado_por_enapu: false,
        documento_verificacion: fullDoc,
        verificacion_estado: 'Enviado',
        verificacion_fecha: today,
        verificacion_revision_fecha: undefined,
        verificacion_respuesta_fecha: undefined,
        verificacion_motivo: undefined,
      };
      const updatedForStorage: AuthUser = {
        ...updatedForState,
        documento_verificacion: storageSafeDoc,
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedForStorage));
      } catch {
        // Ignorar si excede cuota
      }
      setRegisteredUsers((prevReg) =>
        prevReg.map((u) =>
          u.id_usuario === prev.id_usuario
            ? {
                ...u,
                estado: 'Desactivado',
                activado_por_enapu: false,
                documento_verificacion: storageSafeDoc,
                verificacion_estado: 'Enviado',
                verificacion_fecha: today,
                verificacion_revision_fecha: undefined,
                verificacion_respuesta_fecha: undefined,
                verificacion_motivo: undefined,
              }
            : u
        )
      );
      return updatedForState;
    });

    if (currentId) {
      await fetch(`${ENDPOINTS.USUARIO}/${currentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          estado: 'Desactivado',
          activado_por_enapu: false,
          documento_verificacion: storageSafeDoc,
          verificacion_estado: 'Enviado',
          verificacion_fecha: today,
          verificacion_revision_fecha: null,
          verificacion_respuesta_fecha: null,
          verificacion_motivo: null,
        }),
      }).catch(() => {});
    }
  };

  const updateUserEmpresaAffiliation = (empresaId: string, empresaNombre: string) => {
    const currentId = user?.id_usuario;
    setUser((prev) => {
      if (!prev) return null;
      const updated: AuthUser = {
        ...prev,
        empresa_id: empresaId,
        empresa_nombre: empresaNombre,
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignorar si excede cuota
      }
      setRegisteredUsers((prevReg) =>
        prevReg.map((u) =>
          u.id_usuario === prev.id_usuario
            ? { ...u, empresa_id: empresaId, empresa_nombre: empresaNombre }
            : u
        )
      );
      return updated;
    });

    if (currentId) {
      fetch(`${ENDPOINTS.USUARIO}/${currentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ empresa_id: empresaId }),
      }).catch(() => {});
    }
  };

  const setAccountEstadoByAdmin = (id_usuario: number, nuevoEstado: 'Activo' | 'Inactivo') => {
    const isActivating = nuevoEstado === 'Activo';
    const estadoFinal = isActivating ? 'Activo' : 'Desactivado';
    setRegisteredUsers((prevReg) =>
      prevReg.map((u) =>
        u.id_usuario === id_usuario
          ? { ...u, estado: estadoFinal, activado_por_enapu: isActivating }
          : u
      )
    );
    setUser((prev) => {
      if (!prev || prev.id_usuario !== id_usuario) return prev;
      const updated = { ...prev, estado: estadoFinal, activado_por_enapu: isActivating };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignorar
      }
      return updated;
    });
  };

  const setAccountDecisionByAdmin = (
    id_usuario: number,
    patch: {
      estado: string;
      activado_por_enapu: boolean;
      verificacion_estado: 'Aprobada' | 'Rechazada';
      verificacion_revision_fecha?: string;
      verificacion_respuesta_fecha?: string;
      verificacion_motivo?: string;
      documento_verificacion?: VerificacionDoc;
    }
  ) => {
    const safeDoc = patch.documento_verificacion
      ? sanitizeDocForStorage(patch.documento_verificacion)
      : undefined;
    const applyPatch = <T extends AuthUser>(u: T): T => ({
      ...u,
      estado: patch.estado,
      activado_por_enapu: patch.activado_por_enapu,
      verificacion_estado: patch.verificacion_estado,
      verificacion_revision_fecha: patch.verificacion_revision_fecha ?? u.verificacion_revision_fecha,
      verificacion_respuesta_fecha: patch.verificacion_respuesta_fecha ?? u.verificacion_respuesta_fecha,
      verificacion_motivo: patch.verificacion_motivo,
      ...(safeDoc ? { documento_verificacion: safeDoc } : {}),
    });

    setRegisteredUsers((prevReg) =>
      prevReg.map((u) => (u.id_usuario === id_usuario ? applyPatch(u) : u))
    );
    setUser((prev) => {
      if (!prev || prev.id_usuario !== id_usuario) return prev;
      const updated = applyPatch(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignorar
      }
      return updated;
    });
  };

  const activateFlotaAccountByEmpresa = async (params: {
    username?: string;
    userId?: number;
    empresaId: string;
    empresaNombre: string;
    activated: boolean;
  }) => {
    const estadoFinal = params.activated ? 'Activo' : 'Desactivado';
    const userLower = (params.username || '').trim().toLowerCase();

    setRegisteredUsers((prevReg) =>
      prevReg.map((u) =>
        (params.userId && u.id_usuario === params.userId) ||
        (userLower && u.nombre_usuario.toLowerCase() === userLower)
          ? {
              ...u,
              estado: estadoFinal,
              activado_por_enapu: params.activated,
              empresa_id: params.activated ? params.empresaId : u.empresa_id,
              empresa_nombre: params.activated ? params.empresaNombre : u.empresa_nombre,
            }
          : u
      )
    );

    setUser((prev) => {
      if (!prev) return prev;
      const matches =
        (params.userId && prev.id_usuario === params.userId) ||
        (userLower && prev.nombre_usuario.toLowerCase() === userLower);
      if (!matches) return prev;
      const updated: AuthUser = {
        ...prev,
        estado: estadoFinal,
        activado_por_enapu: params.activated,
        empresa_id: params.activated ? params.empresaId : prev.empresa_id,
        empresa_nombre: params.activated ? params.empresaNombre : prev.empresa_nombre,
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignorar
      }
      return updated;
    });

    let targetId = params.userId;
    if (!targetId && userLower) {
      const localMatch = registeredUsers.find((u) => u.nombre_usuario.toLowerCase() === userLower);
      if (localMatch?.id_usuario) {
        targetId = localMatch.id_usuario;
      } else {
        try {
          const res = await fetch(ENDPOINTS.USUARIO);
          const json = await res.json();
          if (json.success && Array.isArray(json.data)) {
            const dbMatch = json.data.find(
              (u: any) => String(u.nombre_usuario || '').toLowerCase() === userLower
            );
            if (dbMatch?.id_usuario) targetId = dbMatch.id_usuario;
          }
        } catch {
          // Ignorar
        }
      }
    }

    if (targetId) {
      fetch(`${ENDPOINTS.USUARIO}/${targetId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          estado: estadoFinal,
          activado_por_enapu: params.activated,
          empresa_id: params.activated ? params.empresaId : undefined,
        }),
      }).catch(() => {});
    }
  };

  const registeredAccounts: AuthUser[] = registeredUsers.map(({ clave_hash: _ignored, ...rest }) => rest);

  const refreshCurrentUser = async () => {
    if (!user?.id_usuario) return;
    try {
      const res = await fetch(`${ENDPOINTS.USUARIO}/${user.id_usuario}`);
      const json = await res.json();
      if (json.success && json.data) {
        const db = json.data;
        setUser((prev) => {
          if (!prev) return null;
          const nextPhoto = db.foto_url || prev.foto_url;
          const nextEstado = db.estado || prev.estado;
          const nextActivado =
            typeof db.activado_por_enapu === 'boolean'
              ? db.activado_por_enapu
              : prev.activado_por_enapu;
          const nextVerifEstado = db.verificacion_estado || prev.verificacion_estado;
          const nextVerifMotivo =
            db.verificacion_motivo !== undefined
              ? db.verificacion_motivo || undefined
              : prev.verificacion_motivo;
          const nextDoc = db.documento_verificacion || prev.documento_verificacion;
          const nextSedes = Array.isArray(db.sedes_asignadas) ? db.sedes_asignadas : prev.sedes_asignadas;
          const nextTermNombres = Array.isArray(db.terminales_nombres) ? db.terminales_nombres : prev.terminales_nombres;
          const nextAccesoSedes = db.acceso_sedes || prev.acceso_sedes;
          const nextIdTerminal = db.id_terminal ?? prev.id_terminal;
          const nextTermNombre = db.terminal_nombre ?? prev.terminal_nombre;
          const nextNombres = db.nombres_apellidos || prev.nombres_apellidos;
          const nextDni = db.dni ?? db.numero_documento ?? prev.dni;
          const nextTelefono = db.telefono ?? prev.telefono;
          const nextLicencia = db.licencia_conducir ?? prev.licencia_conducir;
          const nextEmpProv = db.empresa_proveedora ?? prev.empresa_proveedora;
          if (
            nextPhoto === prev.foto_url &&
            nextEstado === prev.estado &&
            nextActivado === prev.activado_por_enapu &&
            nextVerifEstado === prev.verificacion_estado &&
            nextVerifMotivo === prev.verificacion_motivo &&
            db.verificacion_revision_fecha === prev.verificacion_revision_fecha &&
            db.verificacion_respuesta_fecha === prev.verificacion_respuesta_fecha &&
            (db.empresa_id || prev.empresa_id) === prev.empresa_id &&
            nextAccesoSedes === prev.acceso_sedes &&
            nextIdTerminal === prev.id_terminal &&
            nextTermNombre === prev.terminal_nombre &&
            nextNombres === prev.nombres_apellidos &&
            nextDni === prev.dni &&
            nextTelefono === prev.telefono &&
            nextLicencia === prev.licencia_conducir &&
            nextEmpProv === prev.empresa_proveedora &&
            JSON.stringify(nextSedes || []) === JSON.stringify(prev.sedes_asignadas || []) &&
            JSON.stringify(nextTermNombres || []) === JSON.stringify(prev.terminales_nombres || [])
          ) {
            return prev;
          }
          const updated: AuthUser = {
            ...prev,
            nombres_apellidos: nextNombres,
            dni: nextDni,
            numero_documento: db.numero_documento ?? nextDni ?? prev.numero_documento,
            telefono: nextTelefono,
            licencia_conducir: nextLicencia,
            empresa_proveedora: nextEmpProv,
            foto_url: nextPhoto,
            estado: nextEstado,
            activado_por_enapu: nextActivado,
            id_terminal: nextIdTerminal,
            terminal_nombre: nextTermNombre,
            acceso_sedes: nextAccesoSedes,
            sedes_asignadas: nextSedes,
            terminales_nombres: nextTermNombres,
            documento_verificacion: nextDoc,
            verificacion_estado: nextVerifEstado,
            verificacion_fecha: db.verificacion_fecha || prev.verificacion_fecha,
            verificacion_revision_fecha: db.verificacion_revision_fecha || prev.verificacion_revision_fecha,
            verificacion_respuesta_fecha: db.verificacion_respuesta_fecha || prev.verificacion_respuesta_fecha,
            verificacion_motivo: nextVerifMotivo,
            empresa_id: db.empresa_id || prev.empresa_id,
            empresa_nombre: db.empresa_nombre || prev.empresa_nombre,
          };
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          } catch {
            // Ignorar
          }
          void saveOfflineCredential(updated);
          return updated;
        });
      }
      if (!isExternalAccount(user)) {
        const permRes = await fetch(`${ENDPOINTS.MENU}/permisos/${user.id_usuario}`)
          .then((r) => r.json())
          .catch(() => null);
        if (permRes?.success && Array.isArray(permRes.data)) {
          const map: Record<string, boolean> = {};
          permRes.data.forEach((item: any) => {
            if (item.ruta && item.asignado === true) {
              map[item.ruta] = item.puede_ver === true;
            }
          });
          setUserMenuPermisos(map);
          saveOfflinePerms(user.id_usuario, map);
        }
      }
    } catch {
      // Ignorar si está sin conexión
    }
  };

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));

      // Sincronizar permisos dinámicos y foto de perfil actualizada desde Neon DB
      if (user.id_usuario) {
        if (!isExternalAccount(user)) {
          const cachedPerms = loadOfflinePerms(user.id_usuario);
          if (Object.keys(cachedPerms).length > 0) {
            setUserMenuPermisos(cachedPerms);
          }
          if (typeof navigator === 'undefined' || navigator.onLine !== false) {
            fetch(`${ENDPOINTS.MENU}/permisos/${user.id_usuario}`)
              .then((res) => res.json())
              .then((json) => {
                if (json.success && Array.isArray(json.data)) {
                  const map: Record<string, boolean> = {};
                  json.data.forEach((item: any) => {
                    if (item.ruta && item.asignado === true) {
                      map[item.ruta] = item.puede_ver !== false;
                    }
                  });
                  setUserMenuPermisos(map);
                  saveOfflinePerms(user.id_usuario, map);
                }
              })
              .catch(() => {});
          }
        } else {
          setUserMenuPermisos({});
        }

        // Refrescar estado de verificación / activación desde Neon DB solo cuando hay red
        if (typeof navigator === 'undefined' || navigator.onLine !== false) {
          refreshCurrentUser();
        }
      }
    } else {
      setUserMenuPermisos({});
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user?.id_usuario]);

  useEffect(() => {
    if (!user?.id_usuario) return;
    const origFetch = window.fetch.bind(window);
    window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      if (url.startsWith(API_BASE_URL)) {
        const headers = new Headers(
          init?.headers ?? (input instanceof Request ? input.headers : undefined)
        );
        if (!headers.has('X-Actor-Nombre') && user.nombres_apellidos) {
          headers.set('X-Actor-Nombre', encodeURIComponent(user.nombres_apellidos));
        }
        if (!headers.has('X-Actor-Rol') && user.rol) {
          headers.set('X-Actor-Rol', encodeURIComponent(user.rol));
        }
        return origFetch(input, { ...init, headers });
      }
      return origFetch(input, init);
    };
    return () => {
      window.fetch = origFetch;
    };
  }, [user?.id_usuario, user?.nombres_apellidos, user?.rol]);

  useEffect(() => {
    if (!user?.id_usuario) return;
    const onFocus = () => {
      refreshCurrentUser();
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [user?.id_usuario]);

  const allowedRoutes = user ? (ROLE_PERMISSIONS[user.rol] || ROLE_PERMISSIONS['Operador']) : [];
  const homeRoute = getHomeRouteForUser(user);

  const isExternalAccount = (u: AuthUser | null): boolean => {
    if (!u) return false;
    return (
      u.tipo_cuenta === 'empresa' ||
      u.tipo_cuenta === 'persona' ||
      u.rol === 'Empresa' ||
      u.rol === 'Flota' ||
      u.rol === 'Armador'
    );
  };

  const hasAccessToRoute = (routePath: string): boolean => {
    if (!user) return false;
    if (routePath === '/dashboard' && isExternalAccount(user)) return false;
    // Mis Flotas es exclusivo para cuentas de Empresa (Persona Jurídica)
    if (
      routePath === '/mis-flotas' &&
      user.rol !== 'Empresa' &&
      user.tipo_cuenta !== 'empresa' &&
      user.tipo_persona !== 'JURIDICA'
    ) {
      return false;
    }
    const permissions = ROLE_PERMISSIONS[user.rol] || ROLE_PERMISSIONS['Operador'];

    // Cuentas externas usan sus permisos estrictos de rol
    if (isExternalAccount(user)) {
      if (routePath === '/perfil' || routePath === '/configuracion') return true;
      return permissions.includes(routePath);
    }

    // Verificar si existen permisos explícitos configurados en Neon DB (tabla menu_usuario)
    if (Object.keys(userMenuPermisos).length > 0) {
      if (routePath === '/detalle_factura' && userMenuPermisos['/facturas'] !== undefined) {
        return userMenuPermisos['/facturas'];
      }
      if (routePath === '/configuracion') {
        return true;
      }
      if (userMenuPermisos[routePath] !== undefined) {
        return userMenuPermisos[routePath];
      }
    }

    if (routePath === '/perfil' || routePath === '/configuracion') return true;
    return permissions.includes(routePath);
  };

  const applyLoggedInUser = (authData: AuthUser, offlineMode = false) => {
    setUser(authData);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));
    } catch {}
    if (!isExternalAccount(authData) && authData.id_usuario) {
      const cachedPerms = loadOfflinePerms(authData.id_usuario);
      if (Object.keys(cachedPerms).length > 0) {
        setUserMenuPermisos(cachedPerms);
      }
    }
    return {
      success: true,
      message: offlineMode
        ? trMsg(
            `Sin conexión · Bienvenido(a), ${authData.nombres_apellidos}`,
            `Offline · Welcome, ${authData.nombres_apellidos}`
          )
        : trMsg(`Bienvenido(a), ${authData.nombres_apellidos}`, `Welcome, ${authData.nombres_apellidos}`),
      user: authData,
    };
  };

  const login = async (username: string, password: string): Promise<{ success: boolean; message: string; user?: AuthUser }> => {
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanUser || !cleanPass) {
      return { success: false, message: trMsg('Ingrese su usuario y contraseña', 'Please enter your username and password') };
    }

    // 1. Intento de autenticación contra la API Backend si hay red (con timeout para zonas sin señal)
    let backendErrorMsg: string | null = null;
    let serverRejectedAuth = false;
    if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? window.setTimeout(() => controller.abort(), 5000) : null;
      try {
        const response = await fetch(ENDPOINTS.LOGIN, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: cleanUser, password: cleanPass }),
          signal: controller?.signal,
        });

        const json = await response.json().catch(() => ({}));
        if (response.ok && json.success && json.data) {
          const authData = normalizeExternalAccountState(json.data as AuthUser);
          await saveOfflineCredential(authData, cleanPass);
          return applyLoggedInUser(authData, false);
        }
        if (response.status >= 400 && response.status < 500) {
          serverRejectedAuth = true;
          backendErrorMsg = json?.message || null;
        }
      } catch {
        // Sin conexión o servidor inalcanzable: usar validación offline en caché
      } finally {
        if (timer) window.clearTimeout(timer);
      }
    }

    if (serverRejectedAuth) {
      return {
        success: false,
        message: backendErrorMsg || trMsg('Usuario o contraseña incorrectos. Verifique sus credenciales.', 'Incorrect username or password. Please check your credentials.'),
      };
    }

    // 2. Respaldo offline contra credenciales guardadas de sesiones previas (misma contraseña)
    const offlineList = loadOfflineCredentials();
    for (const entry of offlineList) {
      const matchesUser = entry.nombre_usuario === cleanUser || entry.correo === cleanUser;
      if (!matchesUser) continue;
      const keyUsed = entry.nombre_usuario || cleanUser;
      const candidateDigest = await computeOfflinePassDigest(keyUsed, cleanPass);
      const emailDigest = await computeOfflinePassDigest(entry.correo || cleanUser, cleanPass);
      if (entry.passDigest && (entry.passDigest === candidateDigest || entry.passDigest === emailDigest)) {
        const authData = normalizeExternalAccountState(entry.user);
        return applyLoggedInUser(authData, true);
      }
    }

    // Respaldo adicional con cuenta recordada de acceso rápido (si aún no estaba en offlineList)
    try {
      const savedQuickRaw = localStorage.getItem(SAVED_ACCOUNT_STORAGE_KEY);
      if (savedQuickRaw) {
        const savedQuick = JSON.parse(savedQuickRaw);
        const qUser = String(savedQuick?.username || '').trim().toLowerCase();
        const qPass = String(savedQuick?.password || '');
        if (qUser && qUser === cleanUser && qPass === cleanPass) {
          const matchedCached = offlineList.find(
            (e) => e.nombre_usuario === qUser || e.correo === qUser
          );
          if (matchedCached) {
            const authData = normalizeExternalAccountState(matchedCached.user);
            await saveOfflineCredential(authData, cleanPass);
            return applyLoggedInUser(authData, true);
          }
        }
      }
    } catch {}

    // 3. Respaldo contra cuentas registradas localmente (Empresas y Personas/Armadores)
    const foundRegistered = registeredUsers.find(
      (u) =>
        (u.nombre_usuario.toLowerCase() === cleanUser || u.correo.toLowerCase() === cleanUser) &&
        u.clave_hash === cleanPass
    );

    if (foundRegistered) {
      const { clave_hash: _ignored, ...rawAuth } = foundRegistered;
      const authData = normalizeExternalAccountState(rawAuth);
      await saveOfflineCredential(authData, cleanPass);
      return applyLoggedInUser(authData, true);
    }

    // 4. Respaldo local contra los usuarios demo de PostgreSQL
    const found = POSTGRES_DEMO_USERS.find(
      (u) =>
        (u.nombre_usuario.toLowerCase() === cleanUser || u.correo.toLowerCase() === cleanUser) &&
        u.clave_hash === cleanPass
    );

    if (found) {
      const authData: AuthUser = normalizeExternalAccountState({
        id_usuario: found.id_usuario,
        id_persona: (found as any).id_persona,
        nombres_apellidos: found.nombres_apellidos,
        nombre_usuario: found.nombre_usuario,
        correo: found.correo,
        rol: found.rol,
        estado: found.estado,
        activado_por_enapu: (found as any).activado_por_enapu,
        terminal_nombre: found.terminal_nombre,
        foto_url: (found as any).foto_url || undefined,
        tipo_cuenta: (found as any).tipo_cuenta || 'interno',
        tipo_persona: (found as any).tipo_persona,
        tipo_documento: (found as any).tipo_documento,
        numero_documento: (found as any).numero_documento,
        empresa_id: (found as any).empresa_id,
        empresa_nombre: (found as any).empresa_nombre,
        ruc: (found as any).ruc,
        razon_social: (found as any).razon_social,
        representante_legal: (found as any).representante_legal,
        telefono: (found as any).telefono,
        direccion_fiscal: (found as any).direccion_fiscal,
      });
      await saveOfflineCredential(authData, cleanPass);
      return applyLoggedInUser(authData, true);
    }

    return {
      success: false,
      message:
        backendErrorMsg ||
        trMsg(
          'Sin conexión: verifica que hayas ingresado al menos una vez con internet o revisa tu contraseña.',
          'Offline: make sure you have signed in online at least once or check your password.'
        ),
    };
  };

  const loginWithBiometricOffline = async (
    username: string,
    fallback?: Partial<AuthUser> & { nombre?: string }
  ): Promise<{ success: boolean; message: string; user?: AuthUser }> => {
    const cleanUser = username.trim().toLowerCase();
    const offlineList = loadOfflineCredentials();
    const matched = offlineList.find(
      (e) => e.nombre_usuario === cleanUser || e.correo === cleanUser
    );
    if (matched) {
      return applyLoggedInUser(normalizeExternalAccountState(matched.user), true);
    }

    const demoMatch = POSTGRES_DEMO_USERS.find(
      (u) => u.nombre_usuario.toLowerCase() === cleanUser || u.correo.toLowerCase() === cleanUser
    );
    if (demoMatch) {
      const authData = normalizeExternalAccountState({
        id_usuario: demoMatch.id_usuario,
        id_persona: (demoMatch as any).id_persona,
        nombres_apellidos: demoMatch.nombres_apellidos,
        nombre_usuario: demoMatch.nombre_usuario,
        correo: demoMatch.correo,
        rol: demoMatch.rol,
        estado: demoMatch.estado,
        activado_por_enapu: (demoMatch as any).activado_por_enapu,
        terminal_nombre: demoMatch.terminal_nombre,
        foto_url: (demoMatch as any).foto_url || undefined,
        tipo_cuenta: (demoMatch as any).tipo_cuenta || 'interno',
      });
      return applyLoggedInUser(authData, true);
    }

    const regMatch = registeredUsers.find(
      (u) => u.nombre_usuario.toLowerCase() === cleanUser || u.correo.toLowerCase() === cleanUser
    );
    if (regMatch) {
      const { clave_hash: _ignored, ...rawAuth } = regMatch;
      return applyLoggedInUser(normalizeExternalAccountState(rawAuth), true);
    }

    if (fallback && (fallback.nombres_apellidos || fallback.nombre || cleanUser)) {
      const builtUser: AuthUser = normalizeExternalAccountState({
        id_usuario: Number(fallback.id_usuario || 1),
        nombres_apellidos: fallback.nombres_apellidos || fallback.nombre || cleanUser,
        nombre_usuario: cleanUser,
        correo: fallback.correo || (cleanUser.includes('@') ? cleanUser : `${cleanUser}@enapu.gob.pe`),
        rol: fallback.rol || 'Operador Portuario',
        estado: 'Activo',
        terminal_nombre: fallback.terminal_nombre,
        terminales_nombres: fallback.terminales_nombres,
        foto_url: fallback.foto_url,
        tipo_cuenta: fallback.tipo_cuenta || 'interno',
      });
      return applyLoggedInUser(builtUser, true);
    }

    return {
      success: false,
      message: trMsg(
        'No se encontró sesión guardada en este dispositivo para acceder sin conexión.',
        'No saved session found on this device for offline access.'
      ),
    };
  };

  const isDuplicateAccount = (username: string, correo: string): boolean => {
    const uLower = username.trim().toLowerCase();
    const cLower = correo.trim().toLowerCase();
    const existsInDemo = POSTGRES_DEMO_USERS.some(
      (u) => u.nombre_usuario.toLowerCase() === uLower || u.correo.toLowerCase() === cLower
    );
    const existsInReg = registeredUsers.some(
      (u) => u.nombre_usuario.toLowerCase() === uLower || u.correo.toLowerCase() === cLower
    );
    return existsInDemo || existsInReg;
  };

  const registerEmpresa = async (
    input: RegisterEmpresaInput
  ): Promise<{ success: boolean; message: string; user?: AuthUser; empresa?: EmpresaRegistrada }> => {
    const cleanUser = input.nombre_usuario.trim().toLowerCase();
    const cleanEmail = input.correo.trim().toLowerCase();
    const cleanRuc = input.ruc.trim();
    const cleanPass = input.password.trim();

    if (!input.razon_social.trim() || !cleanRuc || !input.representante_legal.trim() || !cleanEmail || !cleanUser || !cleanPass) {
      return {
        success: false,
        message: trMsg('Completa todos los campos obligatorios de la empresa.', 'Complete all required company fields.'),
      };
    }
    if (!/^\d{11}$/.test(cleanRuc)) {
      return {
        success: false,
        message: trMsg('El RUC de la empresa debe tener exactamente 11 dígitos.', 'Company Tax ID (RUC) must be exactly 11 digits.'),
      };
    }

    // 1. Registrar directamente en Neon PostgreSQL (tablas persona + usuario + cliente)
    try {
      const response = await fetch(ENDPOINTS.REGISTRO, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo_persona: 'JURIDICA',
          tipo_documento: 'RUC',
          numero_documento: cleanRuc,
          ruc: cleanRuc,
          razon_social: input.razon_social.trim(),
          nombre_comercial: input.nombre_comercial?.trim() || input.razon_social.trim(),
          representante_legal: input.representante_legal.trim(),
          correo: cleanEmail,
          telefono: input.telefono.trim(),
          direccion_fiscal: input.direccion_fiscal.trim(),
          nombre_usuario: cleanUser,
          clave_hash: cleanPass,
          rol: 'Empresa',
        }),
      });

      const json = await response.json();
      if (!response.ok || !json.success || !json.data) {
        return {
          success: false,
          message: json.message || trMsg('No se pudo registrar la empresa en la base de datos.', 'Could not register company in database.'),
        };
      }

      const authData = normalizeExternalAccountState(json.data as AuthUser);
      const nuevaEmpresa: EmpresaRegistrada = {
        id: authData.empresa_id || `emp-${authData.id_persona || authData.id_usuario}`,
        razon_social: authData.razon_social || input.razon_social.trim(),
        nombre_comercial: authData.nombre_comercial || input.nombre_comercial?.trim() || input.razon_social.trim(),
        ruc: cleanRuc,
        representante_legal: authData.representante_legal || input.representante_legal.trim(),
        correo: cleanEmail,
        telefono: authData.telefono || input.telefono.trim(),
        direccion_fiscal: authData.direccion_fiscal || input.direccion_fiscal.trim(),
        terminal_nombre: authData.terminal_nombre || input.terminal_nombre?.trim() || '',
        owner_username: cleanUser,
        fecha_registro: new Date().toISOString().split('T')[0],
      };

      setEmpresas((prev) => [nuevaEmpresa, ...prev.filter((e) => e.ruc !== cleanRuc)]);
      setUser(authData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));

      return {
        success: true,
        message:
          json.message ||
          trMsg(`Empresa "${nuevaEmpresa.razon_social}" registrada en Neon DB.`, `Company "${nuevaEmpresa.razon_social}" registered in Neon DB.`),
        user: authData,
        empresa: nuevaEmpresa,
      };
    } catch {
      // Respaldo local únicamente si el servidor backend no está conectado
    }

    if (isDuplicateAccount(cleanUser, cleanEmail)) {
      return {
        success: false,
        message: trMsg('El usuario o correo corporativo ya se encuentra registrado.', 'Username or corporate email is already registered.'),
      };
    }
    if (empresas.some((e) => e.ruc === cleanRuc)) {
      return {
        success: false,
        message: trMsg(`Ya existe una empresa registrada con el RUC ${cleanRuc}.`, `A company with Tax ID ${cleanRuc} is already registered.`),
      };
    }

    const empresaId = `emp-${Date.now()}`;
    const nuevaEmpresa: EmpresaRegistrada = {
      id: empresaId,
      razon_social: input.razon_social.trim(),
      nombre_comercial: input.nombre_comercial?.trim() || input.razon_social.trim(),
      ruc: cleanRuc,
      representante_legal: input.representante_legal.trim(),
      correo: cleanEmail,
      telefono: input.telefono.trim(),
      direccion_fiscal: input.direccion_fiscal.trim(),
      terminal_nombre: input.terminal_nombre?.trim() || '',
      owner_username: cleanUser,
      fecha_registro: new Date().toISOString().split('T')[0],
    };

    const newStoredUser: StoredRegisteredUser = {
      id_usuario: Date.now(),
      nombres_apellidos: nuevaEmpresa.razon_social,
      nombre_usuario: cleanUser,
      correo: cleanEmail,
      rol: 'Empresa',
      estado: 'Desactivado',
      activado_por_enapu: false,
      terminal_nombre: nuevaEmpresa.terminal_nombre,
      tipo_cuenta: 'empresa',
      tipo_persona: 'JURIDICA',
      tipo_documento: 'RUC',
      numero_documento: cleanRuc,
      empresa_id: empresaId,
      empresa_nombre: nuevaEmpresa.razon_social,
      ruc: cleanRuc,
      razon_social: nuevaEmpresa.razon_social,
      representante_legal: nuevaEmpresa.representante_legal,
      telefono: nuevaEmpresa.telefono,
      direccion_fiscal: nuevaEmpresa.direccion_fiscal,
      clave_hash: cleanPass,
    };

    setEmpresas((prev) => [nuevaEmpresa, ...prev]);
    setRegisteredUsers((prev) => [newStoredUser, ...prev]);

    const { clave_hash: _ignored, ...authData } = newStoredUser;
    setUser(authData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));

    return {
      success: true,
      message: trMsg(
        `Empresa "${nuevaEmpresa.razon_social}" registrada localmente (sin conexión al servidor).`,
        `Company "${nuevaEmpresa.razon_social}" registered locally (offline).`
      ),
      user: authData,
      empresa: nuevaEmpresa,
    };
  };

  const registerPersona = async (
    input: RegisterPersonaInput
  ): Promise<{ success: boolean; message: string; user?: AuthUser }> => {
    const cleanUser = input.nombre_usuario.trim().toLowerCase();
    const cleanEmail = input.correo.trim().toLowerCase();
    const cleanPass = input.password.trim();

    if (!input.nombres_apellidos.trim() || !input.dni.trim() || !cleanEmail || !cleanUser || !cleanPass) {
      return {
        success: false,
        message: trMsg('Completa todos los campos personales obligatorios.', 'Complete all required personal fields.'),
      };
    }

    // 1. Registrar directamente en Neon PostgreSQL (tablas persona + usuario)
    try {
      const response = await fetch(ENDPOINTS.REGISTRO, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo_persona: 'NATURAL',
          tipo_documento: 'DNI',
          numero_documento: input.dni.trim(),
          dni: input.dni.trim(),
          nombres_apellidos: input.nombres_apellidos.trim(),
          telefono: input.telefono.trim(),
          correo: cleanEmail,
          nombre_usuario: cleanUser,
          clave_hash: cleanPass,
          rol: 'Flota',
        }),
      });

      const json = await response.json();
      if (!response.ok || !json.success || !json.data) {
        return {
          success: false,
          message: json.message || trMsg('No se pudo registrar la cuenta en la base de datos.', 'Could not register account in database.'),
        };
      }

      const authData = normalizeExternalAccountState(json.data as AuthUser);
      setUser(authData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));

      return {
        success: true,
        message:
          json.message ||
          trMsg(`Cuenta de Flota "${authData.nombres_apellidos}" registrada en Neon DB.`, `Fleet account "${authData.nombres_apellidos}" registered in Neon DB.`),
        user: authData,
      };
    } catch {
      // Respaldo local únicamente si el servidor backend no está conectado
    }

    if (isDuplicateAccount(cleanUser, cleanEmail)) {
      return {
        success: false,
        message: trMsg('El usuario o correo ya se encuentra registrado.', 'Username or email is already registered.'),
      };
    }

    const newStoredUser: StoredRegisteredUser = {
      id_usuario: Date.now(),
      nombres_apellidos: input.nombres_apellidos.trim(),
      nombre_usuario: cleanUser,
      correo: cleanEmail,
      rol: 'Flota',
      estado: 'Desactivado',
      activado_por_enapu: false,
      terminal_nombre: input.terminal_nombre?.trim() || '',
      tipo_cuenta: 'persona',
      tipo_persona: 'NATURAL',
      tipo_documento: 'DNI',
      numero_documento: input.dni.trim(),
      dni: input.dni.trim(),
      telefono: input.telefono.trim(),
      clave_hash: cleanPass,
    };

    setRegisteredUsers((prev) => [newStoredUser, ...prev]);

    const { clave_hash: _ignored, ...authData } = newStoredUser;
    setUser(authData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));

    return {
      success: true,
      message: trMsg(
        `Cuenta de Flota "${authData.nombres_apellidos}" creada localmente (sin conexión al servidor).`,
        `Fleet account "${authData.nombres_apellidos}" created locally (offline).`
      ),
      user: authData,
    };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        empresas,
        registeredAccounts,
        homeRoute,
        getHomeRouteForUser,
        login,
        loginWithBiometricOffline,
        registerEmpresa,
        registerPersona,
        logout,
        updateUserPhoto,
        updateUserProfile,
        submitVerificationDocument,
        submitEmpresaVerificationRequest,
        updateUserEmpresaAffiliation,
        setAccountEstadoByAdmin,
        setAccountDecisionByAdmin,
        refreshCurrentUser,
        activateFlotaAccountByEmpresa,
        hasAccessToRoute,
        allowedRoutes,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
