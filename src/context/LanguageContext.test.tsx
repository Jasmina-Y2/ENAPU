import React from 'react';
import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  LANG_STORAGE_KEY,
  LanguageProvider,
  LanguageTogglePill,
  useLanguage,
} from './LanguageContext';

const TestProbe: React.FC = () => {
  const { language, t } = useLanguage();
  return (
    <div>
      <span data-testid="lang-code">{language}</span>
      <span data-testid="translated">{t('Operaciones Portuarias', 'Port Operations')}</span>
      <LanguageTogglePill />
    </div>
  );
};

describe('LanguageContext', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('inicia en español y cambia entre español e inglés persistiendo la preferencia', () => {
    render(
      <LanguageProvider>
        <TestProbe />
      </LanguageProvider>
    );

    expect(screen.getByTestId('lang-code')).toHaveTextContent('es');
    expect(screen.getByTestId('translated')).toHaveTextContent('Operaciones Portuarias');

    fireEvent.click(screen.getByRole('button', { name: 'EN · English' }));
    expect(screen.getByTestId('lang-code')).toHaveTextContent('en');
    expect(screen.getByTestId('translated')).toHaveTextContent('Port Operations');
    expect(localStorage.getItem(LANG_STORAGE_KEY)).toBe('en');
    expect(document.documentElement.lang).toBe('en');

    fireEvent.click(screen.getByRole('button', { name: 'ES · Español' }));
    expect(screen.getByTestId('lang-code')).toHaveTextContent('es');
    expect(localStorage.getItem(LANG_STORAGE_KEY)).toBe('es');
  });
});
