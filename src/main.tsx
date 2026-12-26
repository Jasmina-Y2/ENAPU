import React from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';
import { API_BASE_URL } from './config/api';

// Inyectar actor (nombre y rol) automáticamente en peticiones de mutación al backend
if (typeof window !== 'undefined' && typeof window.fetch === 'function') {
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    try {
      const url =
        typeof input === 'string'
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;

      if (url && url.startsWith(API_BASE_URL) && !url.includes('/notificacion_log')) {
        const rawUser = localStorage.getItem('sigep_enapu_auth_user');
        if (rawUser) {
          const parsed = JSON.parse(rawUser);
          const actorNombre =
            parsed?.nombres_apellidos || parsed?.razon_social || parsed?.nombre_usuario || '';
          const actorRol = parsed?.rol || parsed?.tipo_cuenta || '';
          if (actorNombre || actorRol) {
            const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
            if (actorNombre && !headers.has('X-Actor-Nombre')) {
              headers.set('X-Actor-Nombre', encodeURIComponent(String(actorNombre)));
            }
            if (actorRol && !headers.has('X-Actor-Rol')) {
              headers.set('X-Actor-Rol', encodeURIComponent(String(actorRol)));
            }
            return originalFetch(input, { ...init, headers });
          }
        }
      }
    } catch {
      // Continuar con fetch estándar si falla lectura de sesión
    }
    return originalFetch(input, init);
  };
}

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
