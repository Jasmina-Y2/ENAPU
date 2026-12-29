import React from 'react';
import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  THEME_STORAGE_KEY,
  ThemeProvider,
  useTheme,
} from './ThemeContext';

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
  });
});
