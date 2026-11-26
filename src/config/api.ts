// ========================================================
// CONFIGURACIÓN DE LA API BACKEND (src/config/api.ts)
// Servidor Backend conectado a Neon PostgreSQL Cloud
// ========================================================

const getLocalHost = () => {
  if (typeof window === 'undefined') return 'localhost';
  return window.location.hostname || 'localhost';
};

// Detecta localhost, 127.0.0.1 y cualquier IP de red local (192.168.x.x, 10.x.x.x, etc.)
const isLocalOrLan = typeof window !== 'undefined' && (
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1' ||
  window.location.hostname.startsWith('192.168.') ||
  window.location.hostname.startsWith('10.') ||
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(window.location.hostname) ||
  window.location.hostname.endsWith('.local')
);

export const SERVER_URL = isLocalOrLan
  ? `http://${getLocalHost()}:3001`
  : (import.meta.env.VITE_SERVER_URL || "https://enapu-deno.llacuagrayce.deno.net");

export const API_BASE_URL = isLocalOrLan
  ? `http://${getLocalHost()}:3001/api`
  : (import.meta.env.VITE_API_BASE_URL || `${SERVER_URL}/api`);

// Endpoints exactos para cada uno de los módulos del sistema
export const ENDPOINTS = {
  LOGIN: `${API_BASE_URL}/usuario/login`,
  TERMINAL: `${API_BASE_URL}/terminal`,
  USUARIO: `${API_BASE_URL}/usuario`,
  ESTADO_OPERACION: `${API_BASE_URL}/estado_operacion`,
  TIPO_CARGA: `${API_BASE_URL}/tipo_carga`,
  CLIENTE: `${API_BASE_URL}/cliente`,
  NAVE: `${API_BASE_URL}/nave`,
  OPERACION_PORTUARIA: `${API_BASE_URL}/operacion_portuaria`,
  SERVICIO: `${API_BASE_URL}/servicio`,
  FACTURA: `${API_BASE_URL}/factura`,
  DETALLE_FACTURA: `${API_BASE_URL}/detalle_factura`,
  PLAYING_WITH_NEON: `${API_BASE_URL}/playing_with_neon`,
  MENU: `${API_BASE_URL}/menu`,
  UPLOAD: `${API_BASE_URL}/upload`,
  MUELLE: `${API_BASE_URL}/muelle`,
};

export default API_BASE_URL;
