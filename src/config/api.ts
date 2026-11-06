// ========================================================
// CONFIGURACIÓN DE LA API BACKEND (src/config/api.ts)
// Servidor Backend desplegado en Deno Deploy
// ========================================================

export const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  "https://enapu-deno-2gfy4696me2e.llacuagrayce.deno.net";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  `${SERVER_URL}/api`;

// Endpoints exactos para cada uno de los 11 módulos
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
};

export default API_BASE_URL;
