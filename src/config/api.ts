// ========================================================
// CONFIGURACIÓN DE LA API BACKEND (src/config/api.ts)
// Servidor Backend conectado a Neon PostgreSQL Cloud
// ========================================================

export const SERVER_URL =
  import.meta.env.VITE_SERVER_URL || 'https://enapu-deno.llacuagrayce.deno.net';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || `${SERVER_URL}/api`;

// Endpoints exactos para cada uno de los módulos del sistema
export const ENDPOINTS = {
  LOGIN: `${API_BASE_URL}/usuario/login`,
  REGISTRO: `${API_BASE_URL}/usuario/registro`,
  EMPRESAS: `${API_BASE_URL}/usuario/empresas`,
  PERSONA: `${API_BASE_URL}/persona`,
  TERMINAL: `${API_BASE_URL}/terminal`,
  USUARIO: `${API_BASE_URL}/usuario`,
  ESTADO_OPERACION: `${API_BASE_URL}/estado_operacion`,
  TIPO_CARGA: `${API_BASE_URL}/tipo_carga`,
  CLIENTE: `${API_BASE_URL}/cliente`,
  NAVE: `${API_BASE_URL}/nave`,
  RUTA_NAVE: `${API_BASE_URL}/ruta_nave`,
  OPERACION_PORTUARIA: `${API_BASE_URL}/operacion_portuaria`,
  OPERACION_SERVICIO: `${API_BASE_URL}/operacion_servicio`,
  SERVICIO: `${API_BASE_URL}/servicio`,
  FACTURA: `${API_BASE_URL}/factura`,
  DETALLE_FACTURA: `${API_BASE_URL}/detalle_factura`,
  PLAYING_WITH_NEON: `${API_BASE_URL}/playing_with_neon`,
  MENU: `${API_BASE_URL}/menu`,
  UPLOAD: `${API_BASE_URL}/upload`,
  MUELLE: `${API_BASE_URL}/muelle`,
  SOLICITUD_FLOTA: `${API_BASE_URL}/solicitud_flota`,
  PEDIDO: `${API_BASE_URL}/pedido`,
  DASHBOARD_RESUMEN: `${API_BASE_URL}/dashboard/resumen`,
  DASHBOARD_ALERTAS: `${API_BASE_URL}/dashboard/alertas`,
  DASHBOARD_BI: `${API_BASE_URL}/dashboard/bi`,
  DASHBOARD_BI_REFRESH: `${API_BASE_URL}/dashboard/bi/refresh`,
  DASHBOARD_BI_SNAPSHOT: `${API_BASE_URL}/dashboard/bi/snapshot`,
  HEALTH: `${API_BASE_URL}/health`,
  NOTIFICACION_LOG: `${API_BASE_URL}/notificacion_log`,
  IA_CHAT: `${API_BASE_URL}/ia/chat`,
  IA_STATUS: `${API_BASE_URL}/ia/status`,
  CULQI_CHARGE: `${API_BASE_URL}/pago/culqi`,
  CONFIG_COLORES: `${API_BASE_URL}/configuracion/colores`,
  SEGURIDAD: `${API_BASE_URL}/seguridad`,
};

const DEFAULT_CULQI_RSA_PUBLIC_KEY = `-----BEGIN PUBLIC KEY-----
MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQC33ljZDpMebJxFETXJ8G0eI7fz
Kg/1mZWM5mMuvsiCzp6ZR2nv43Vjrm/kStvygBVwLi4s0FDdXd6hslVd5G4BaoLy
UOQiGZkCLh1OZBQsZIqYyaKYWn+IvgEE8aWpB73BRHYpuwvpPJhsenJR4oy30gxb
DFloXLzw5yQi+8jPswIDAQAB
-----END PUBLIC KEY-----`;

export const CULQI_CONFIG = {
  publicKey: (import.meta.env.VITE_CULQI_PUBLIC_KEY || 'pk_test_V26UIPTOcIyVBHBv').trim(),
  chargeEndpoint:
    (import.meta.env.VITE_CULQI_CHARGE_ENDPOINT || '').trim() ||
    `${API_BASE_URL}/pago/culqi`,
  rsaId: (import.meta.env.VITE_CULQI_RSA_ID || '362add47-9fb5-4170-955c-20679b01e0bc').trim(),
  rsaPublicKey: (import.meta.env.VITE_CULQI_RSA_PUBLIC_KEY || DEFAULT_CULQI_RSA_PUBLIC_KEY).trim(),
  usdToPenRate: Number(import.meta.env.VITE_USD_TO_PEN_RATE) || 3.75,
};

export default API_BASE_URL;
