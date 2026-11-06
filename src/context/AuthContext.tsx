import React, { createContext, useContext, useState, useEffect } from 'react';
import { ENDPOINTS } from '../config/api';

export type UserRole =
  | 'Administrador'
  | 'Jefe de Terminal'
  | 'Analista de Operaciones y Finanzas'
  | 'Operador'
  | string;

export interface AuthUser {
  id_usuario: number;
  nombres_apellidos: string;
  nombre_usuario: string;
  correo: string;
  rol: UserRole;
  estado: string;
  terminal_nombre?: string;
}

// Mapa de accesos por rol según PostgreSQL
export const ROLE_PERMISSIONS: Record<string, string[]> = {
  'Administrador': [
    '/dashboard',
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
    '/terminales',
    '/operaciones',
    '/naves',
    '/clientes',
    '/tipo_carga',
    '/estado_operacion',
  ],
  'Analista de Operaciones y Finanzas': [
    '/dashboard',
    '/operaciones',
    '/clientes',
    '/servicios',
    '/facturas',
    '/detalle_factura',
  ],
  'Operador': [
    '/dashboard',
    '/operaciones',
    '/naves',
    '/tipo_carga',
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
];

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  hasAccessToRoute: (routePath: string) => boolean;
  allowedRoutes: string[];
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAuthenticated: false,
  login: async () => ({ success: false, message: '' }),
  logout: () => {},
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

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  const allowedRoutes = user ? (ROLE_PERMISSIONS[user.rol] || ROLE_PERMISSIONS['Operador']) : [];

  const hasAccessToRoute = (routePath: string): boolean => {
    if (!user) return false;
    // Si la ruta es '/dashboard', todos los usuarios autenticados tienen acceso
    if (routePath === '/dashboard') return true;
    const permissions = ROLE_PERMISSIONS[user.rol] || ROLE_PERMISSIONS['Operador'];
    return permissions.includes(routePath);
  };

  const login = async (username: string, password: string): Promise<{ success: boolean; message: string }> => {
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
        return { success: true, message: `Bienvenido(a), ${json.data.nombres_apellidos}` };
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
      };
      setUser(authData);
      return { success: true, message: `Bienvenido(a), ${authData.nombres_apellidos}` };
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
