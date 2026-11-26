import React, { createContext, useContext, useState, useEffect } from 'react';
import { ENDPOINTS } from '../config/api';

export type UserRole =
  | 'Administrador'
  | 'Jefe de Terminal'
  | 'Analista de Operaciones y Finanzas'
  | 'Operador de Muelle'
  | 'Operador'
  | 'Supervisor'
  | string;

export interface AuthUser {
  id_usuario: number;
  nombres_apellidos: string;
  nombre_usuario: string;
  correo: string;
  rol: UserRole;
  estado: string;
  id_terminal?: number;
  terminal_nombre?: string;
  foto_url?: string;
}

// Mapa de accesos por rol según PostgreSQL
export const ROLE_PERMISSIONS: Record<string, string[]> = {
  'Administrador': [
    '/dashboard',
    '/perfil',
    '/terminales',
    '/operaciones',
    '/naves',
    '/clientes',
    '/tipo_carga',
    '/estado_operacion',
    '/servicios',
    '/facturas',
    '/detalle_factura',
    '/usuarios',
  ],
  'Jefe de Terminal': [
    '/dashboard',
    '/perfil',
    '/terminales',
    '/operaciones',
    '/naves',
    '/clientes',
    '/tipo_carga',
    '/estado_operacion',
  ],
  'Analista de Operaciones y Finanzas': [
    '/dashboard',
    '/perfil',
    '/operaciones',
    '/clientes',
    '/servicios',
    '/facturas',
    '/detalle_factura',
  ],
  'Operador de Muelle': [
    '/dashboard',
    '/perfil',
    '/operaciones',
    '/naves',
    '/estado_operacion',
  ],
  'Operador': [
    '/dashboard',
    '/perfil',
    '/operaciones',
    '/naves',
    '/estado_operacion',
  ],
  'Supervisor': [
    '/dashboard',
    '/perfil',
    '/operaciones',
    '/naves',
    '/estado_operacion',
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
];

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; message: string; user?: AuthUser }>;
  logout: () => void;
  updateUserPhoto: (foto_url: string) => void;
  hasAccessToRoute: (routePath: string) => boolean;
  allowedRoutes: string[];
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  login: async () => ({ success: false, message: '' }),
  logout: () => {},
  updateUserPhoto: () => {},
  hasAccessToRoute: () => false,
  allowedRoutes: [],
});

const STORAGE_KEY = 'sigep_enapu_auth_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [userMenuPermisos, setUserMenuPermisos] = useState<Record<string, boolean>>({});

  const updateUserPhoto = (foto_url: string) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, foto_url };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));

      // Sincronizar permisos dinámicos y foto de perfil actualizada desde Neon DB
      if (user.id_usuario) {
        fetch(`${ENDPOINTS.MENU}/permisos/${user.id_usuario}`)
          .then((res) => res.json())
          .then((json) => {
            if (json.success && Array.isArray(json.data)) {
              const map: Record<string, boolean> = {};
              json.data.forEach((item: any) => {
                if (item.ruta) {
                  map[item.ruta] = item.puede_ver !== false;
                }
              });
              setUserMenuPermisos(map);
            }
          })
          .catch(() => {});

        // Refrescar foto_url desde Neon DB para sincronizar entre dispositivos
        fetch(`${ENDPOINTS.USUARIO}/${user.id_usuario}`)
          .then((res) => res.json())
          .then((json) => {
            if (json.success && json.data?.foto_url && json.data.foto_url !== user.foto_url) {
              setUser((prev) => {
                if (!prev) return null;
                const updated = { ...prev, foto_url: json.data.foto_url };
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
                return updated;
              });
            }
          })
          .catch(() => {});
      }
    } else {
      setUserMenuPermisos({});
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user?.id_usuario]);

  const allowedRoutes = user ? (ROLE_PERMISSIONS[user.rol] || ROLE_PERMISSIONS['Operador']) : [];

  const hasAccessToRoute = (routePath: string): boolean => {
    if (!user) return false;
    // Si la ruta es '/dashboard' o '/perfil', todos los usuarios autenticados tienen acceso
    if (routePath === '/dashboard' || routePath === '/perfil') return true;

    // Verificar si existen permisos configurados en Neon DB (tabla menu_usuario)
    if (Object.keys(userMenuPermisos).length > 0 && userMenuPermisos[routePath] !== undefined) {
      return userMenuPermisos[routePath];
    }

    const permissions = ROLE_PERMISSIONS[user.rol] || ROLE_PERMISSIONS['Operador'];
    return permissions.includes(routePath);
  };

  const login = async (username: string, password: string): Promise<{ success: boolean; message: string; user?: AuthUser }> => {
    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanUser || !cleanPass) {
      return { success: false, message: 'Ingrese su usuario y contraseña' };
    }

    // 1. Intento de autenticación contra la API Backend
    try {
      const response = await fetch(ENDPOINTS.LOGIN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUser, password: cleanPass }),
      });

      const json = await response.json();
      if (json.success && json.data) {
        setUser(json.data);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(json.data));
        return { success: true, message: `Bienvenido(a), ${json.data.nombres_apellidos}`, user: json.data };
      }
    } catch {
      // Si la API remota aún no tiene el endpoint /login o falla la red, procedemos con validación local sincronizada
    }

    // 2. Validación local contra los usuarios de PostgreSQL
    const found = POSTGRES_DEMO_USERS.find(
      (u) =>
        (u.nombre_usuario.toLowerCase() === cleanUser || u.correo.toLowerCase() === cleanUser) &&
        u.clave_hash === cleanPass
    );

    if (found) {
      const authData: AuthUser = {
        id_usuario: found.id_usuario,
        nombres_apellidos: found.nombres_apellidos,
        nombre_usuario: found.nombre_usuario,
        correo: found.correo,
        rol: found.rol,
        estado: found.estado,
        terminal_nombre: found.terminal_nombre,
        foto_url: (found as any).foto_url || undefined,
      };
      setUser(authData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));
      return { success: true, message: `Bienvenido(a), ${authData.nombres_apellidos}`, user: authData };
    }

    return { success: false, message: 'Usuario o contraseña incorrectos. Verifique sus credenciales.' };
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
        login,
        logout,
        updateUserPhoto,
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
