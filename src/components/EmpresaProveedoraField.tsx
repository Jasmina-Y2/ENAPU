import React, { useEffect, useState } from 'react';
import { IonIcon } from '@ionic/react';
import { listOutline } from 'ionicons/icons';

export const EMPRESAS_PROVEEDORAS_COMUNES = [
  'Rancho Marino del Perú S.A.C.',
  'Proveedora Portuaria Amazónica S.A.C.',
  'Suministros Navales del Sur S.A.C.',
  'Logística Integral Portuaria S.R.L.',
  'Servicios Fluviales del Oriente S.A.C.',
  'Petróleos del Perú - Petroperú S.A.',
];

interface EmpresaProveedoraFieldProps {
  value: string;
  onChange: (nextValue: string) => void;
  extraOptions?: string[];
  selectClassName?: string;
  inputClassName?: string;
  style?: React.CSSProperties;
  placeholderSelect?: string;
  placeholderInput?: string;
}

const EmpresaProveedoraField: React.FC<EmpresaProveedoraFieldProps> = ({
  value,
  onChange,
  extraOptions = [],
  selectClassName,
  inputClassName,
  style,
  placeholderSelect = 'Seleccionar empresa proveedora...',
  placeholderInput = 'Escribir nombre de empresa proveedora...',
}) => {
  const options = Array.from(
    new Set(
      [...EMPRESAS_PROVEEDORAS_COMUNES, ...extraOptions]
        .map((v) => String(v || '').trim())
        .filter(Boolean)
    )
  );

  const trimmed = String(value || '').trim();
  const isKnownOption = trimmed !== '' && options.includes(trimmed);
  const [customMode, setCustomMode] = useState<boolean>(() => Boolean(trimmed && !isKnownOption));

  useEffect(() => {
    if (trimmed && !options.includes(trimmed)) {
      setCustomMode(true);
    }
  }, [trimmed]);

  const baseFieldStyle: React.CSSProperties = style || {
    width: '100%',
    boxSizing: 'border-box',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    padding: '9px 11px',
    fontSize: '0.86rem',
    color: '#0f172a',
    background: '#ffffff',
  };

  if (customMode) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', width: '100%' }}>
        <input
          type="text"
          autoFocus
          value={value}
          className={inputClassName}
          style={{ ...baseFieldStyle, flex: 1 }}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholderInput}
        />
        <button
          type="button"
          onClick={() => {
            setCustomMode(false);
            if (!options.includes(value.trim())) {
              onChange('');
            }
          }}
          title="Volver a la lista de empresas"
          style={{
            border: '1px solid #cbd5e1',
            background: '#f8fafc',
            color: '#475569',
            borderRadius: '6px',
            height: '38px',
            padding: '0 10px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.76rem',
            fontWeight: 600,
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <IonIcon icon={listOutline} style={{ fontSize: '15px' }} />
          <span>Lista</span>
        </button>
      </div>
    );
  }

  return (
    <select
      className={selectClassName}
      style={baseFieldStyle}
      value={isKnownOption ? trimmed : ''}
      onChange={(e) => {
        const next = e.target.value;
        if (next === '__OTROS__') {
          setCustomMode(true);
          onChange('');
        } else {
          onChange(next);
        }
      }}
    >
      <option value="">{placeholderSelect}</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
      <option value="__OTROS__">Otros (escribir manualmente)</option>
    </select>
  );
};

export default EmpresaProveedoraField;
