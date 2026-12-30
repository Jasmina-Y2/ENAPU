import React from 'react';
import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  DEFAULT_ROLE_COLORS,
  THEME_STORAGE_KEY,
  ThemeProvider,
  resolveRoleColorGroup,
  useTheme,
} from './ThemeContext';
import type { AuthUser } from './AuthContext';

const ThemeProbe: React.FC = () => {
  const { theme, isDark, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme-val">{theme}</span>
      <span data-testid="is-dark">{String(isDark)}</span>
      <button type="button" onClick={() => setTheme('dark')}>
        Oscuro
      </button>
      <button type="button" onClick={() => setTheme('light')}>
        Claro
      </button>
    </div>
  );
};

describe('ThemeContext', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark-theme');
    document.body.classList.remove('dark-theme');
  });

  it('inicia en tema claro y cambia entre tema oscuro y claro persistiendo en localStorage', () => {
    render(
      <ThemeProvider>
        <ThemeProbe />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-val')).toHaveTextContent('light');
    expect(screen.getByTestId('is-dark')).toHaveTextContent('false');
    expect(document.documentElement.classList.contains('dark-theme')).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Oscuro' }));
    expect(screen.getByTestId('theme-val')).toHaveTextContent('dark');
    expect(screen.getByTestId('is-dark')).toHaveTextContent('true');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(document.documentElement.classList.contains('dark-theme')).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Claro' }));
    expect(screen.getByTestId('theme-val')).toHaveTextContent('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(document.documentElement.classList.contains('dark-theme')).toBe(false);
    expect(document.documentElement.style.getPropertyValue('--enapu-primary')).toBe(
      DEFAULT_ROLE_COLORS.admin
    );
  });

  it('resuelve correctamente el grupo de color base según el rol', () => {
    const mkUser = (rol: string, extra: Partial<AuthUser> = {}): AuthUser => ({
      id_usuario: 1,
      nombres_apellidos: 'Test',
      nombre_usuario: 'test',
      correo: 'test@enapu.gob.pe',
      rol,
      estado: 'Activo',
      ...extra,
    });

    expect(resolveRoleColorGroup(null)).toBe('admin');
    expect(resolveRoleColorGroup(mkUser('Administrador'))).toBe('admin');
    expect(resolveRoleColorGroup(mkUser('Jefe de Terminal'))).toBe('enapu');
    expect(resolveRoleColorGroup(mkUser('Operador de Muelle'))).toBe('enapu');
    expect(resolveRoleColorGroup(mkUser('Empresa', { tipo_cuenta: 'empresa' }))).toBe('empresa');
    expect(resolveRoleColorGroup(mkUser('Flota', { tipo_cuenta: 'persona' }))).toBe('flota');
  });
});
