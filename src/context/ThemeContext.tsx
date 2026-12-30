import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { ENDPOINTS } from '../config/api';
import { AuthUser, useAuth } from './AuthContext';

interface EnapuSystemBarsPlugin {
  setBarTheme(options: { dark: boolean }): Promise<void>;
}

const EnapuSystemBars = registerPlugin<EnapuSystemBarsPlugin>('EnapuSystemBars');

export type AppTheme = 'light' | 'dark';
export type RoleColorGroup = 'admin' | 'enapu' | 'empresa' | 'flota';
export type RoleColorMap = Record<RoleColorGroup, string>;

export const THEME_STORAGE_KEY = 'sigep_enapu_theme_v1';
export const ROLE_COLORS_STORAGE_KEY = 'sigep_enapu_role_colors_v1';

export const DEFAULT_ROLE_COLORS: RoleColorMap = {
  admin: '#0c66e4',
  enapu: '#0c66e4',
  empresa: '#059669',
  flota: '#ea580c',
};

export const ROLE_COLOR_PRESETS: ReadonlyArray<{ labelEs: string; labelEn: string; hex: string }> = [
  { labelEs: 'Azul ENAPU', labelEn: 'ENAPU Blue', hex: '#0c66e4' },
  { labelEs: 'Verde Esmeralda', labelEn: 'Emerald Green', hex: '#059669' },
  { labelEs: 'Naranja Marítimo', labelEn: 'Maritime Orange', hex: '#ea580c' },
  { labelEs: 'Morado', labelEn: 'Purple', hex: '#7c3aed' },
  { labelEs: 'Índigo', labelEn: 'Indigo', hex: '#4f46e5' },
  { labelEs: 'Turquesa', labelEn: 'Teal', hex: '#0d9488' },
  { labelEs: 'Carmesí', labelEn: 'Crimson', hex: '#dc2626' },
  { labelEs: 'Ámbar', labelEn: 'Amber', hex: '#d97706' },
];

interface ThemeContextType {
  theme: AppTheme;
  isDark: boolean;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
  roleColors: RoleColorMap;
  activeRoleGroup: RoleColorGroup;
  activePrimaryColor: string;
  canCustomizeRoleColors: boolean;
  savingRoleColors: boolean;
  updateRoleColors: (next: RoleColorMap) => Promise<boolean>;
  resetRoleColors: () => Promise<boolean>;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  isDark: false,
  setTheme: () => {},
  toggleTheme: () => {},
  roleColors: DEFAULT_ROLE_COLORS,
  activeRoleGroup: 'admin',
  activePrimaryColor: DEFAULT_ROLE_COLORS.admin,
  canCustomizeRoleColors: false,
  savingRoleColors: false,
  updateRoleColors: async () => false,
  resetRoleColors: async () => false,
});

function isValidHex(val?: unknown): val is string {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim());
}

function normalizeColorMap(raw: any): RoleColorMap {
  return {
    admin: isValidHex(raw?.admin) ? raw.admin.trim().toLowerCase() : DEFAULT_ROLE_COLORS.admin,
    enapu: isValidHex(raw?.enapu) ? raw.enapu.trim().toLowerCase() : DEFAULT_ROLE_COLORS.enapu,
    empresa: isValidHex(raw?.empresa) ? raw.empresa.trim().toLowerCase() : DEFAULT_ROLE_COLORS.empresa,
    flota: isValidHex(raw?.flota) ? raw.flota.trim().toLowerCase() : DEFAULT_ROLE_COLORS.flota,
  };
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 12;
  const g = parseInt(clean.slice(2, 4), 16) || 102;
  const b = parseInt(clean.slice(4, 6), 16) || 228;
  return { r, g, b };
}

function mixHex(hex: string, target: number, ratio: number): string {
  const { r, g, b } = hexToRgb(hex);
  const mr = Math.round(r + (target - r) * ratio);
  const mg = Math.round(g + (target - g) * ratio);
  const mb = Math.round(b + (target - b) * ratio);
  const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
  return `#${toHex(mr)}${toHex(mg)}${toHex(mb)}`;
}

export function resolveRoleColorGroup(user: AuthUser | null): RoleColorGroup {
  if (!user) return 'admin';
  const rolLower = (user.rol || '').trim().toLowerCase();
  if (rolLower === 'administrador' || rolLower === 'admin' || rolLower === 'superadmin') {
    return 'admin';
  }
  if (
    rolLower === 'empresa' ||
    user.tipo_cuenta === 'empresa' ||
    user.tipo_persona === 'JURIDICA'
  ) {
    return 'empresa';
  }
  if (
    rolLower === 'flota' ||
    rolLower === 'armador' ||
    user.tipo_cuenta === 'persona' ||
    user.tipo_persona === 'NATURAL'
  ) {
    return 'flota';
  }
  return 'enapu';
}

export function readStoredTheme(): AppTheme {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // Ignorar error de almacenamiento
  }
  return 'light';
}

export function readStoredRoleColors(): RoleColorMap {
  try {
    const raw = localStorage.getItem(ROLE_COLORS_STORAGE_KEY);
    if (raw) {
      return normalizeColorMap(JSON.parse(raw));
    }
  } catch {
    // Ignorar error de almacenamiento
  }
  return { ...DEFAULT_ROLE_COLORS };
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [theme, setThemeState] = useState<AppTheme>(readStoredTheme);
  const [roleColors, setRoleColors] = useState<RoleColorMap>(readStoredRoleColors);
  const [savingRoleColors, setSavingRoleColors] = useState<boolean>(false);

  const activeRoleGroup = useMemo(
    () => (isAuthenticated ? resolveRoleColorGroup(user) : 'admin'),
    [isAuthenticated, user]
  );

  const canCustomizeRoleColors = Boolean(isAuthenticated && activeRoleGroup === 'admin');
  const activePrimaryColor = roleColors[activeRoleGroup] || DEFAULT_ROLE_COLORS.admin;

  // Cargar paleta de colores configurada por Administrador desde PostgreSQL
  useEffect(() => {
    if (typeof fetch !== 'function') return;
    let active = true;
    fetch(ENDPOINTS.CONFIG_COLORES)
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        if (json?.success && json.data) {
          const normalized = normalizeColorMap(json.data);
          setRoleColors(normalized);
          try {
            localStorage.setItem(ROLE_COLORS_STORAGE_KEY, JSON.stringify(normalized));
          } catch {}
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.id_usuario, isAuthenticated]);

  const setTheme = (nextTheme: AppTheme) => {
    setThemeState(nextTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {}
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const updateRoleColors = async (next: RoleColorMap): Promise<boolean> => {
    if (!canCustomizeRoleColors) return false;
    const normalized = normalizeColorMap(next);
    setRoleColors(normalized);
    try {
      localStorage.setItem(ROLE_COLORS_STORAGE_KEY, JSON.stringify(normalized));
    } catch {}

    setSavingRoleColors(true);
    try {
      const resp = await fetch(ENDPOINTS.CONFIG_COLORES, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...normalized,
          usuario_rol: user?.rol || 'Administrador',
          actualizado_por: user?.nombres_apellidos || user?.correo || 'Administrador',
        }),
      }).then((r) => r.json());
      if (resp?.success && resp.data) {
        const saved = normalizeColorMap(resp.data);
        setRoleColors(saved);
        try {
          localStorage.setItem(ROLE_COLORS_STORAGE_KEY, JSON.stringify(saved));
        } catch {}
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      setSavingRoleColors(false);
    }
  };

  const resetRoleColors = async (): Promise<boolean> => {
    return await updateRoleColors({ ...DEFAULT_ROLE_COLORS });
  };

  // Aplicar tema claro/oscuro y variables de color primario según rol
  useEffect(() => {
    const dark = theme === 'dark';
    const { r, g, b } = hexToRgb(activePrimaryColor);
    const shade = mixHex(activePrimaryColor, 0, 0.2);
    const tint = mixHex(activePrimaryColor, 255, 0.28);
    const soft = `rgba(${r}, ${g}, ${b}, ${dark ? '0.22' : '0.10'})`;
    const border = `rgba(${r}, ${g}, ${b}, ${dark ? '0.45' : '0.28'})`;

    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.classList.toggle('dark-theme', dark);
      root.setAttribute('data-theme', theme);
      root.setAttribute('data-role-theme', activeRoleGroup);
      root.style.colorScheme = theme;
      document.body.classList.toggle('dark-theme', dark);

      root.style.setProperty('--ion-color-primary', activePrimaryColor);
      root.style.setProperty('--ion-color-primary-rgb', `${r}, ${g}, ${b}`);
      root.style.setProperty('--ion-color-primary-shade', shade);
      root.style.setProperty('--ion-color-primary-tint', tint);

      root.style.setProperty('--enapu-primary', activePrimaryColor);
      root.style.setProperty('--enapu-primary-rgb', `${r}, ${g}, ${b}`);
      root.style.setProperty('--enapu-primary-shade', shade);
      root.style.setProperty('--enapu-primary-tint', tint);
      root.style.setProperty('--enapu-primary-soft', soft);
      root.style.setProperty('--enapu-primary-border', border);
    }

    if (Capacitor.isNativePlatform()) {
      if (Capacitor.getPlatform() === 'android') {
        void EnapuSystemBars.setBarTheme({ dark }).catch(() => {
          void StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => {});
          void StatusBar.setBackgroundColor({ color: dark ? '#0f172a' : '#ffffff' }).catch(() => {});
        });
      } else {
        void StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => {});
      }
    }
  }, [theme, activePrimaryColor, activeRoleGroup]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === 'dark',
        setTheme,
        toggleTheme,
        roleColors,
        activeRoleGroup,
        activePrimaryColor,
        canCustomizeRoleColors,
        savingRoleColors,
        updateRoleColors,
        resetRoleColors,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
