import React, { useEffect, useMemo, useRef, useState } from 'react';
import { IonIcon, IonSpinner } from '@ionic/react';
import {
  alertCircleOutline,
  barChartOutline,
  calendarOutline,
  checkmarkCircleOutline,
  cloudDoneOutline,
  documentTextOutline,
  downloadOutline,
  layersOutline,
  refreshOutline,
  saveOutline,
  serverOutline,
  trendingDownOutline,
  trendingUpOutline,
} from 'ionicons/icons';
import Chart from 'chart.js/auto';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import {
  ExecutiveReportColumn,
  exportAdHocExcelCsv,
  exportAdHocExecutivePdf,
} from '../utils/executiveReportExport';

export type SemaforoColor = 'verde' | 'ambar' | 'rojo';

export interface BiTerminalMetaRow {
  id_terminal: number;
  terminal_nombre: string;
  operaciones: number;
  toneladas: number;
  ocupacion_pct: number;
  meta_ocupacion_pct: number;
  semaforo_ocupacion: SemaforoColor;
  estadia_prom_hrs: number;
  meta_estadia_hrs: number;
  semaforo_estadia: SemaforoColor;
  ingresos_usd: number;
  ingresos_pen: number;
  ingresos_equiv_usd: number;
  meta_ingresos_usd: number;
  cumplimiento_ingresos_pct: number;
  semaforo_ingresos: SemaforoColor;
  variacion_mes_pct: number;
  ingresos_mes_anterior_usd: number;
}

export interface BiPeriodicStats {
  dias: number;
  ingresos_usd: number;
  ingresos_pen: number;
  facturas_total: number;
  culqi_tx: number;
  culqi_monto: number;
  sunat_emitidas: number;
  sunat_pendientes: number;
  flota: {
    total: number;
    validadas: number;
    pendientes: number;
    rechazadas: number;
  };
}

export interface BiExcepcionItem {
  id: string;
  categoria: string;
  severidad: 'alta' | 'media';
  titulo: string;
  detalle: string;
  ruta: string;
}

export interface BiAnalyticsData {
  kpis_globales: {
    ocupacion_pct: number;
    meta_ocupacion_pct: number;
    semaforo_ocupacion: SemaforoColor;
    estadia_prom_hrs: number;
    meta_estadia_hrs: number;
    semaforo_estadia: SemaforoColor;
    ingresos_equiv_usd: number;
    meta_ingresos_usd: number;
    cumplimiento_ingresos_pct: number;
    semaforo_ingresos: SemaforoColor;
    variacion_mes_pct: number;
    toneladas_totales: number;
    operaciones_totales: number;
  };
  terminales_metas: BiTerminalMetaRow[];
  reporte_periodico: {
    semanal: BiPeriodicStats;
    mensual: BiPeriodicStats;
  };
  reporte_excepciones: BiExcepcionItem[];
  historico_mensual: Array<{
    periodo_mes: string;
    ingresos_usd: number;
    meta_ingresos_usd: number;
    toneladas: number;
    operaciones: number;
    origen: string;
  }>;
  snapshots_detalle: Array<{
    id_cierre: number;
    periodo_mes: string;
    id_terminal: number;
    terminal_nombre: string;
    operaciones: number;
    toneladas: string | number;
    ocupacion_pct: string | number;
    estadia_prom_hrs: string | number;
    ingresos_usd: string | number;
    meta_ingresos_usd: string | number;
    cerrado_por?: string;
  }>;
  powerbi_rows?: Array<{
    periodo_mes: string;
    id_terminal: number;
    terminal_nombre: string;
    operaciones: number;
    toneladas: string | number;
    ocupacion_pct: string | number;
    estadia_prom_hrs: string | number;
    ingresos_usd: string | number;
    ingresos_pen: string | number;
    meta_ingresos_usd: string | number;
    culqi_tx: number;
    sunat_emitidas: number;
    origen_datos?: string;
  }>;
  powerbi_diario_rows?: Array<{
    fecha: string;
    id_terminal: number;
    terminal_nombre: string;
    operaciones: number;
    toneladas: string | number;
    estadia_prom_hrs: string | number;
    ingresos_usd: string | number;
    ingresos_pen: string | number;
    culqi_tx: number;
    sunat_emitidas: number;
  }>;
  powerbi_mensual_rows?: Array<{
    periodo_mes: string;
    id_terminal: number;
    terminal_nombre: string;
    operaciones: number;
    toneladas: string | number;
    estadia_prom_hrs: string | number;
    ocupacion_pct: string | number;
    ingresos_usd: string | number;
    ingresos_pen: string | number;
    culqi_tx: number;
    sunat_emitidas: number;
    meta_ingresos_usd: string | number;
    meta_ocupacion_pct: string | number;
  }>;
  capa_bi: {
    postgres_version: string;
    esquema: string;
    objetos: Array<{ nombre: string; tipo: string; filas: number }>;
  };
}

export interface AdHocDatasetRow {
  fecha: string;
  terminal: string;
  cliente: string;
  nave: string;
  servicio: string;
  toneladas: number;
  estadia_hrs: number;
  moneda: string;
  monto: number;
  estado_cobranza: string;
  metodo_pago: string;
  sunat_estado: string;
}

const ALL_ADHOC_COLUMNS: ExecutiveReportColumn[] = [
  { key: 'fecha', label: 'Fecha' },
  { key: 'terminal', label: 'Terminal' },
  { key: 'cliente', label: 'Cliente' },
  { key: 'nave', label: 'Nave' },
  { key: 'servicio', label: 'Servicio' },
  { key: 'toneladas', label: 'Toneladas (TM)' },
  { key: 'estadia_hrs', label: 'Estadía (h)' },
  { key: 'moneda', label: 'Moneda' },
  { key: 'monto', label: 'Monto' },
  { key: 'estado_cobranza', label: 'Cobranza' },
  { key: 'metodo_pago', label: 'Método Pago' },
  { key: 'sunat_estado', label: 'APISUNAT' },
];

const SemaforoBadge: React.FC<{ color: SemaforoColor; label?: string }> = ({ color, label }) => {
  const palette =
    color === 'verde'
      ? { dot: '#10b981', bg: 'rgba(16, 185, 129, 0.14)', text: '#059669' }
      : color === 'ambar'
        ? { dot: '#f59e0b', bg: 'rgba(245, 158, 11, 0.14)', text: '#d97706' }
        : { dot: '#ef4444', bg: 'rgba(239, 68, 68, 0.14)', text: '#dc2626' };

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        padding: '2px 8px',
        borderRadius: '999px',
        background: palette.bg,
        color: palette.text,
        fontSize: '0.7rem',
        fontWeight: 700,
      }}
    >
      <span
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          background: palette.dot,
        }}
      />
      <span>
        {label ||
          (color === 'verde' ? 'En meta' : color === 'ambar' ? 'Atención' : 'Crítico')}
      </span>
    </span>
  );
};

interface KpiExecutiveProps {
  biData: BiAnalyticsData | null;
  loadingBi: boolean;
  allowedTerminalIds: Set<number>;
  onSelectTerminal: (idTerminal: string) => void;
}

export const ExecutiveKpiPanel: React.FC<KpiExecutiveProps> = ({
  biData,
  loadingBi,
  allowedTerminalIds,
  onSelectTerminal,
}) => {
  const { t } = useLanguage();
  const { isDark } = useTheme();

  if (loadingBi && !biData) {
    return (
      <div style={{ textAlign: 'center', padding: '24px' }}>
        <IonSpinner name="crescent" color="primary" />
      </div>
    );
  }
  if (!biData) return null;

  const k = biData.kpis_globales;
  const rows = biData.terminales_metas.filter(
    (tm) => allowedTerminalIds.size === 0 || allowedTerminalIds.has(Number(tm.id_terminal))
  );

  const surface = isDark ? '#111827' : '#ffffff';
  const border = isDark ? '#1e293b' : '#e2e8f0';
  const subtle = isDark ? '#1e293b' : '#f8fafc';
  const titleColor = isDark ? '#f1f5f9' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#64748b';

  const varPositive = k.variacion_mes_pct >= 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '18px' }}>
      {/* 4 Tarjetas KPI Gerenciales con Semáforo */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '12px',
        }}
      >
        {/* 1. Ocupación Portuaria */}
        <div
          style={{
            background: surface,
            border: `1px solid ${border}`,
            borderRadius: '12px',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: muted, textTransform: 'uppercase' }}>
              {t('Ocupación Portuaria', 'Port Occupancy')}
            </span>
            <SemaforoBadge color={k.semaforo_ocupacion} />
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 800, color: titleColor }}>
            {k.ocupacion_pct}%
          </div>
          <div style={{ height: '6px', borderRadius: '999px', background: subtle, overflow: 'hidden' }}>
            <div
              style={{
                width: `${Math.min(100, Math.round((k.ocupacion_pct / Math.max(1, k.meta_ocupacion_pct)) * 100))}%`,
                height: '100%',
                background: 'var(--enapu-primary)',
              }}
            />
          </div>
          <div style={{ fontSize: '0.74rem', color: muted }}>
            {t('Meta:', 'Target:')} {k.meta_ocupacion_pct}%
          </div>
        </div>

        {/* 2. Estadía Promedio */}
        <div
          style={{
            background: surface,
            border: `1px solid ${border}`,
            borderRadius: '12px',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: muted, textTransform: 'uppercase' }}>
              {t('Estadía Promedio', 'Avg. Berth Stay')}
            </span>
            <SemaforoBadge color={k.semaforo_estadia} />
          </div>
          <div style={{ fontSize: '1.45rem', fontWeight: 800, color: titleColor }}>
            {k.estadia_prom_hrs} h
          </div>
          <div style={{ fontSize: '0.74rem', color: muted }}>
            {t('Meta máxima:', 'Max target:')} {k.meta_estadia_hrs} h
          </div>
        </div>

        {/* 3. Ingresos Ejecutados vs Meta */}
        <div
          style={{
            background: surface,
            border: `1px solid ${border}`,
            borderRadius: '12px',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: muted, textTransform: 'uppercase' }}>
              {t('Ingresos vs Meta', 'Revenue vs Budget')}
            </span>
            <SemaforoBadge color={k.semaforo_ingresos} />
          </div>
          <div style={{ fontSize: '1.38rem', fontWeight: 800, color: titleColor }}>
            ${k.ingresos_equiv_usd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', fontSize: '0.74rem' }}>
            <span style={{ color: muted }}>
              {t('Meta:', 'Budget:')} ${k.meta_ingresos_usd.toLocaleString('en-US', { maximumFractionDigits: 0 })} ({k.cumplimiento_ingresos_pct}%)
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                fontWeight: 700,
                color: varPositive ? '#059669' : '#dc2626',
              }}
            >
              <IonIcon icon={varPositive ? trendingUpOutline : trendingDownOutline} />
              {varPositive ? '+' : ''}{k.variacion_mes_pct}%
            </span>
          </div>
        </div>

        {/* 4. Tonelaje Movilizado */}
        <div
          style={{
            background: surface,
            border: `1px solid ${border}`,
            borderRadius: '12px',
            padding: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: muted, textTransform: 'uppercase' }}>
              {t('Carga Transferida', 'Cargo Moved')}
            </span>
            <span
              style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '999px',
                background: 'var(--enapu-primary-soft)',
                color: 'var(--enapu-primary)',
              }}
            >
              {k.operaciones_totales} ops
            </span>
          </div>
          <div style={{ fontSize: '1.42rem', fontWeight: 800, color: titleColor }}>
            {k.toneladas_totales.toLocaleString()} TM
          </div>
          <div style={{ fontSize: '0.74rem', color: muted }}>
            {t('Variación mensual:', 'MoM variation:')} {varPositive ? '+' : ''}{k.variacion_mes_pct}%
          </div>
        </div>
      </div>

      {/* Tabla Semáforo por Terminal */}
      {rows.length > 0 && (
        <div
          style={{
            background: surface,
            border: `1px solid ${border}`,
            borderRadius: '12px',
            padding: '14px 16px',
          }}
        >
          <div style={{ fontSize: '0.86rem', fontWeight: 800, color: titleColor, marginBottom: '10px' }}>
            {t('Metas vs Real por Terminal (clic para filtrar)', 'Targets vs Actual by Terminal (click to filter)')}
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${border}`, color: muted }}>
                  <th style={{ padding: '8px 6px' }}>{t('Terminal', 'Terminal')}</th>
                  <th style={{ padding: '8px 6px' }}>{t('Ocupación', 'Occupancy')}</th>
                  <th style={{ padding: '8px 6px' }}>{t('Estadía', 'Stay')}</th>
                  <th style={{ padding: '8px 6px' }}>{t('Real USD', 'Actual USD')}</th>
                  <th style={{ padding: '8px 6px' }}>{t('Meta USD', 'Budget USD')}</th>
                  <th style={{ padding: '8px 6px' }}>{t('Var. Mes', 'MoM %')}</th>
                  <th style={{ padding: '8px 6px' }}>{t('Estado', 'Status')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((tm) => (
                  <tr
                    key={tm.id_terminal}
                    onClick={() => onSelectTerminal(String(tm.id_terminal))}
                    style={{
                      borderBottom: `1px solid ${border}`,
                      cursor: 'pointer',
                    }}
                  >
                    <td style={{ padding: '8px 6px', fontWeight: 700, color: titleColor }}>
                      {tm.terminal_nombre.replace('Terminal Portuario de ', 'T.P. ').replace('Terminal Portuario ', 'T.P. ')}
                    </td>
                    <td style={{ padding: '8px 6px', color: titleColor }}>
                      {tm.ocupacion_pct}% <span style={{ color: muted }}>/ {tm.meta_ocupacion_pct}%</span>
                    </td>
                    <td style={{ padding: '8px 6px', color: titleColor }}>
                      {tm.estadia_prom_hrs}h <span style={{ color: muted }}>/ {tm.meta_estadia_hrs}h</span>
                    </td>
                    <td style={{ padding: '8px 6px', fontWeight: 700, color: titleColor }}>
                      ${tm.ingresos_equiv_usd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </td>
                    <td style={{ padding: '8px 6px', color: muted }}>
                      ${tm.meta_ingresos_usd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </td>
                    <td
                      style={{
                        padding: '8px 6px',
                        fontWeight: 700,
                        color: tm.variacion_mes_pct >= 0 ? '#059669' : '#dc2626',
                      }}
                    >
                      {tm.variacion_mes_pct >= 0 ? '+' : ''}{tm.variacion_mes_pct}%
                    </td>
                    <td style={{ padding: '8px 6px' }}>
                      <SemaforoBadge color={tm.semaforo_ingresos} label={`${tm.cumplimiento_ingresos_pct}%`} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

interface ReportsThreeLevelsProps {
  biData: BiAnalyticsData | null;
  adHocRows: AdHocDatasetRow[];
  filtersSummary: string;
  onNavigate: (ruta: string) => void;
}

export const ReportsThreeLevelsPanel: React.FC<ReportsThreeLevelsProps> = ({
  biData,
  adHocRows,
  filtersSummary,
  onNavigate,
}) => {
  const { t } = useLanguage();
  const { isDark } = useTheme();
  const [reportLevel, setReportLevel] = useState<'periodico' | 'excepciones' | 'adhoc'>('periodico');
  const [periodMode, setPeriodMode] = useState<'semanal' | 'mensual'>('mensual');
  const [selectedCols, setSelectedCols] = useState<string[]>([
    'fecha',
    'terminal',
    'cliente',
    'nave',
    'toneladas',
    'moneda',
    'monto',
    'estado_cobranza',
  ]);

  const toggleCol = (key: string) => {
    setSelectedCols((prev) =>
      prev.includes(key)
        ? prev.length > 1
          ? prev.filter((k) => k !== key)
          : prev
        : [...prev, key]
    );
  };

  const activeColumns = useMemo(
    () => ALL_ADHOC_COLUMNS.filter((c) => selectedCols.includes(c.key)),
    [selectedCols]
  );

  const surface = isDark ? '#111827' : '#ffffff';
  const border = isDark ? '#1e293b' : '#e2e8f0';
  const subtle = isDark ? '#1e293b' : '#f8fafc';
  const titleColor = isDark ? '#f1f5f9' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#64748b';

  const periodic = biData?.reporte_periodico?.[periodMode];
  const excepciones = biData?.reporte_excepciones || [];

  const handleExportPdf = () => {
    exportAdHocExecutivePdf({
      title: 'ENAPU S.A. - Reporte Ejecutivo Bajo Demanda',
      subtitle: 'Sistema de Información Gerencial (SIGEP)',
      filtersSummary,
      columns: activeColumns,
      rows: adHocRows.map((r) => ({ ...r })),
      filenameBase: `SIGEP_Reporte_Ejecutivo_${new Date().toISOString().slice(0, 10)}`,
    });
  };

  const handleExportExcel = () => {
    exportAdHocExcelCsv({
      title: 'ENAPU S.A. - Reporte Ejecutivo',
      subtitle: 'SIGEP',
      filtersSummary,
      columns: activeColumns,
      rows: adHocRows.map((r) => ({ ...r })),
      filenameBase: `SIGEP_Reporte_Excel_${new Date().toISOString().slice(0, 10)}`,
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Sub-selector de Nivel Gerencial */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {[
          { id: 'periodico', label: t('1. Periódico', '1. Periodic') },
          {
            id: 'excepciones',
            label: `${t('2. Excepciones', '2. Exceptions')} (${excepciones.length})`,
          },
          { id: 'adhoc', label: t('3. Constructor Ad-Hoc', '3. Ad-Hoc Builder') },
        ].map((item) => {
          const active = reportLevel === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setReportLevel(item.id as any)}
              style={{
                padding: '7px 14px',
                borderRadius: '999px',
                border: `1px solid ${active ? 'var(--enapu-primary)' : border}`,
                background: active ? 'var(--enapu-primary-soft)' : surface,
                color: active ? 'var(--enapu-primary)' : muted,
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* NIVEL 1: REPORTE PERIÓDICO AUTOMÁTICO */}
      {reportLevel === 'periodico' && (
      <div
        style={{
          background: surface,
          border: `1px solid ${border}`,
          borderRadius: '14px',
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IonIcon icon={calendarOutline} style={{ fontSize: '19px', color: 'var(--enapu-primary)' }} />
            <strong style={{ fontSize: '0.94rem', color: titleColor }}>
              {t('Nivel 1 · Reporte Periódico Automático', 'Level 1 · Automated Periodic Report')}
            </strong>
          </div>

          <div style={{ display: 'inline-flex', background: subtle, borderRadius: '8px', padding: '3px', border: `1px solid ${border}` }}>
            {(['semanal', 'mensual'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPeriodMode(m)}
                style={{
                  padding: '5px 11px',
                  borderRadius: '6px',
                  border: 'none',
                  background: periodMode === m ? 'var(--enapu-primary)' : 'transparent',
                  color: periodMode === m ? '#ffffff' : muted,
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {m === 'semanal' ? t('Semanal (7d)', 'Weekly (7d)') : t('Mensual (30d)', 'Monthly (30d)')}
              </button>
            ))}
          </div>
        </div>

        {periodic && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '10px' }}>
            <div style={{ background: subtle, border: `1px solid ${border}`, borderRadius: '10px', padding: '10px 12px' }}>
              <div style={{ fontSize: '0.7rem', color: muted, fontWeight: 700, textTransform: 'uppercase' }}>
                {t('Ingresos del Periodo', 'Period Revenue')}
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: titleColor, marginTop: '3px' }}>
                ${periodic.ingresos_usd.toLocaleString()} USD
              </div>
              <div style={{ fontSize: '0.74rem', color: muted }}>
                S/. {periodic.ingresos_pen.toLocaleString()} PEN
              </div>
            </div>

            <div style={{ background: subtle, border: `1px solid ${border}`, borderRadius: '10px', padding: '10px 12px' }}>
              <div style={{ fontSize: '0.7rem', color: muted, fontWeight: 700, textTransform: 'uppercase' }}>
                {t('Culqi v4', 'Culqi v4 Payments')}
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: titleColor, marginTop: '3px' }}>
                {periodic.culqi_tx} {t('pagos', 'txns')}
              </div>
              <div style={{ fontSize: '0.74rem', color: muted }}>
                ${periodic.culqi_monto.toLocaleString()} procesados
              </div>
            </div>

            <div style={{ background: subtle, border: `1px solid ${border}`, borderRadius: '10px', padding: '10px 12px' }}>
              <div style={{ fontSize: '0.7rem', color: muted, fontWeight: 700, textTransform: 'uppercase' }}>
                APISUNAT
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: titleColor, marginTop: '3px' }}>
                {periodic.sunat_emitidas} {t('emitidas', 'issued')}
              </div>
              <div style={{ fontSize: '0.74rem', color: muted }}>
                {periodic.sunat_pendientes} {t('por emitir', 'pending')}
              </div>
            </div>

            <div style={{ background: subtle, border: `1px solid ${border}`, borderRadius: '10px', padding: '10px 12px' }}>
              <div style={{ fontSize: '0.7rem', color: muted, fontWeight: 700, textTransform: 'uppercase' }}>
                {t('Estado de Flota', 'Fleet Status')}
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: titleColor, marginTop: '3px' }}>
                {periodic.flota.validadas} / {periodic.flota.total}
              </div>
              <div style={{ fontSize: '0.74rem', color: muted }}>
                {periodic.flota.pendientes} {t('pendientes', 'pending')}
              </div>
            </div>
          </div>
        )}
      </div>
      )}

      {/* NIVEL 2: REPORTES POR EXCEPCIÓN */}
      {reportLevel === 'excepciones' && (
      <div
        style={{
          background: surface,
          border: `1px solid ${border}`,
          borderRadius: '14px',
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IonIcon icon={alertCircleOutline} style={{ fontSize: '19px', color: '#dc2626' }} />
            <strong style={{ fontSize: '0.94rem', color: titleColor }}>
              {t('Nivel 2 · Reportes por Excepción', 'Level 2 · Exception Alerts')}
            </strong>
          </div>
          <span style={{ fontSize: '0.74rem', fontWeight: 700, color: muted }}>
            {excepciones.length} {t('alertas', 'alerts')}
          </span>
        </div>

        {excepciones.length === 0 ? (
          <div style={{ padding: '14px', textAlign: 'center', color: '#059669', fontSize: '0.84rem', fontWeight: 600 }}>
            <IonIcon icon={checkmarkCircleOutline} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
            {t('Sin desviaciones críticas registradas.', 'No critical exceptions detected.')}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {excepciones.map((exc) => (
              <div
                key={exc.id}
                onClick={() => onNavigate(exc.ruta)}
                style={{
                  background: subtle,
                  border: `1px solid ${exc.severidad === 'alta' ? 'rgba(239,68,68,0.35)' : border}`,
                  borderLeft: `4px solid ${exc.severidad === 'alta' ? '#dc2626' : '#f59e0b'}`,
                  borderRadius: '10px',
                  padding: '10px 12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: 700, color: titleColor }}>{exc.titulo}</div>
                  <div style={{ fontSize: '0.75rem', color: muted }}>{exc.detalle}</div>
                </div>
                <span
                  style={{
                    fontSize: '0.68rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    color: exc.severidad === 'alta' ? '#dc2626' : '#d97706',
                    flexShrink: 0,
                  }}
                >
                  {exc.severidad}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
      )}

      {/* NIVEL 3: CONSTRUCTOR AD-HOC CON EXPORTACIÓN PDF Y EXCEL */}
      {reportLevel === 'adhoc' && (
      <div
        style={{
          background: surface,
          border: `1px solid ${border}`,
          borderRadius: '14px',
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IonIcon icon={documentTextOutline} style={{ fontSize: '19px', color: 'var(--enapu-primary)' }} />
            <strong style={{ fontSize: '0.94rem', color: titleColor }}>
              {t('Nivel 3 · Constructor de Reporte Ad-Hoc', 'Level 3 · Ad-Hoc Report Builder')}
            </strong>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleExportExcel}
              style={{
                padding: '7px 12px',
                borderRadius: '8px',
                border: '1px solid #059669',
                background: 'rgba(16, 185, 129, 0.12)',
                color: '#059669',
                fontSize: '0.76rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                cursor: 'pointer',
              }}
            >
              <IonIcon icon={downloadOutline} />
              <span>{t('Exportar Excel', 'Export Excel')}</span>
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              style={{
                padding: '7px 12px',
                borderRadius: '8px',
                border: 'none',
                background: 'var(--enapu-primary)',
                color: '#ffffff',
                fontSize: '0.76rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                cursor: 'pointer',
              }}
            >
              <IonIcon icon={downloadOutline} />
              <span>{t('Exportar PDF Ejecutivo', 'Export Executive PDF')}</span>
            </button>
          </div>
        </div>

        {/* Selección de Columnas */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {ALL_ADHOC_COLUMNS.map((col) => {
            const checked = selectedCols.includes(col.key);
            return (
              <button
                key={col.key}
                type="button"
                onClick={() => toggleCol(col.key)}
                style={{
                  padding: '4px 10px',
                  borderRadius: '999px',
                  border: `1px solid ${checked ? 'var(--enapu-primary)' : border}`,
                  background: checked ? 'var(--enapu-primary-soft)' : subtle,
                  color: checked ? 'var(--enapu-primary)' : muted,
                  fontSize: '0.73rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {checked ? '✓ ' : '+ '}{col.label}
              </button>
            );
          })}
        </div>

        {/* Tabla Previa */}
        <div style={{ overflowX: 'auto', border: `1px solid ${border}`, borderRadius: '10px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: subtle, borderBottom: `1px solid ${border}`, color: muted }}>
                {activeColumns.map((col) => (
                  <th key={col.key} style={{ padding: '8px 10px', whiteSpace: 'nowrap' }}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {adHocRows.slice(0, 15).map((row, idx) => (
                <tr key={idx} style={{ borderBottom: `1px solid ${border}`, color: titleColor }}>
                  {activeColumns.map((col) => (
                    <td key={col.key} style={{ padding: '7px 10px', whiteSpace: 'nowrap' }}>
                      {String((row as any)[col.key] ?? '-')}
                    </td>
                  ))}
                </tr>
              ))}
              {adHocRows.length === 0 && (
                <tr>
                  <td colSpan={activeColumns.length} style={{ padding: '16px', textAlign: 'center', color: muted }}>
                    {t('Sin filas para los filtros actuales.', 'No rows for current filters.')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {adHocRows.length > 15 && (
          <div style={{ fontSize: '0.72rem', color: muted }}>
            {t(`Mostrando 15 de ${adHocRows.length} registros (la exportación incluye todos).`, `Showing 15 of ${adHocRows.length} rows (export includes all).`)}
          </div>
        )}
      </div>
      )}
    </div>
  );
};

export function downloadBiDatasetExcel(
  kind: 'diario' | 'mensual' | 'powerbi' | 'snapshots',
  bi: BiAnalyticsData
): void {
  const stamp = new Date().toISOString().slice(0, 10);
  if (kind === 'diario') {
    const rows = bi.powerbi_diario_rows || [];
    exportAdHocExcelCsv({
      title: 'ENAPU Resumen Diario',
      subtitle: 'bi.mv_resumen_diario_terminal',
      filtersSummary: 'BI',
      columns: [
        { key: 'fecha', label: 'Fecha' },
        { key: 'id_terminal', label: 'ID_Terminal' },
        { key: 'terminal_nombre', label: 'Terminal' },
        { key: 'operaciones', label: 'Operaciones' },
        { key: 'toneladas', label: 'Toneladas_TM' },
        { key: 'estadia_prom_hrs', label: 'Estadia_Prom_Hrs' },
        { key: 'ingresos_usd', label: 'Ingresos_USD' },
        { key: 'ingresos_pen', label: 'Ingresos_PEN' },
        { key: 'culqi_tx', label: 'Pagos_Culqi' },
        { key: 'sunat_emitidas', label: 'Emitidas_SUNAT' },
      ],
      rows: rows.map((r) => ({
        fecha: r.fecha,
        id_terminal: Number(r.id_terminal || 0),
        terminal_nombre: r.terminal_nombre,
        operaciones: Number(r.operaciones || 0),
        toneladas: Number(r.toneladas || 0),
        estadia_prom_hrs: Number(r.estadia_prom_hrs || 0),
        ingresos_usd: Number(r.ingresos_usd || 0),
        ingresos_pen: Number(r.ingresos_pen || 0),
        culqi_tx: Number(r.culqi_tx || 0),
        sunat_emitidas: Number(r.sunat_emitidas || 0),
      })),
      filenameBase: `ENAPU_BI_Diario_${stamp}`,
    });
    return;
  }

  if (kind === 'mensual') {
    const rows = bi.powerbi_mensual_rows || [];
    exportAdHocExcelCsv({
      title: 'ENAPU Resumen Mensual',
      subtitle: 'bi.mv_resumen_mensual_sede',
      filtersSummary: 'BI',
      columns: [
        { key: 'periodo_mes', label: 'Periodo' },
        { key: 'id_terminal', label: 'ID_Terminal' },
        { key: 'terminal_nombre', label: 'Terminal' },
        { key: 'operaciones', label: 'Operaciones' },
        { key: 'toneladas', label: 'Toneladas_TM' },
        { key: 'ocupacion_pct', label: 'Ocupacion_Pct' },
        { key: 'estadia_prom_hrs', label: 'Estadia_Prom_Hrs' },
        { key: 'ingresos_usd', label: 'Ingresos_USD' },
        { key: 'ingresos_pen', label: 'Ingresos_PEN' },
        { key: 'meta_ingresos_usd', label: 'Meta_Ingresos_USD' },
        { key: 'meta_ocupacion_pct', label: 'Meta_Ocupacion_Pct' },
      ],
      rows: rows.map((r) => ({
        periodo_mes: r.periodo_mes,
        id_terminal: Number(r.id_terminal || 0),
        terminal_nombre: r.terminal_nombre,
        operaciones: Number(r.operaciones || 0),
        toneladas: Number(r.toneladas || 0),
        ocupacion_pct: Number(r.ocupacion_pct || 0),
        estadia_prom_hrs: Number(r.estadia_prom_hrs || 0),
        ingresos_usd: Number(r.ingresos_usd || 0),
        ingresos_pen: Number(r.ingresos_pen || 0),
        meta_ingresos_usd: Number(r.meta_ingresos_usd || 0),
        meta_ocupacion_pct: Number(r.meta_ocupacion_pct || 0),
      })),
      filenameBase: `ENAPU_BI_Mensual_${stamp}`,
    });
    return;
  }

  if (kind === 'snapshots') {
    const rows = bi.snapshots_detalle || [];
    exportAdHocExcelCsv({
      title: 'ENAPU Cierres Mensuales',
      subtitle: 'bi.cierre_mensual',
      filtersSummary: 'BI',
      columns: [
        { key: 'periodo_mes', label: 'Periodo' },
        { key: 'id_terminal', label: 'ID_Terminal' },
        { key: 'terminal_nombre', label: 'Terminal' },
        { key: 'operaciones', label: 'Operaciones' },
        { key: 'toneladas', label: 'Toneladas_TM' },
        { key: 'ocupacion_pct', label: 'Ocupacion_Pct' },
        { key: 'estadia_prom_hrs', label: 'Estadia_Prom_Hrs' },
        { key: 'ingresos_usd', label: 'Ingresos_USD' },
        { key: 'meta_ingresos_usd', label: 'Meta_Ingresos_USD' },
        { key: 'cerrado_por', label: 'Cerrado_Por' },
      ],
      rows: rows.map((r) => ({
        periodo_mes: r.periodo_mes,
        id_terminal: Number(r.id_terminal || 0),
        terminal_nombre: r.terminal_nombre,
        operaciones: Number(r.operaciones || 0),
        toneladas: Number(r.toneladas || 0),
        ocupacion_pct: Number(r.ocupacion_pct || 0),
        estadia_prom_hrs: Number(r.estadia_prom_hrs || 0),
        ingresos_usd: Number(r.ingresos_usd || 0),
        meta_ingresos_usd: Number(r.meta_ingresos_usd || 0),
        cerrado_por: r.cerrado_por || 'Sistema BI',
      })),
      filenameBase: `ENAPU_BI_Cierres_Mensuales_${stamp}`,
    });
    return;
  }

  downloadPowerBiExcel(bi);
}

export function downloadPowerBiExcel(bi: BiAnalyticsData): void {
  const sourceRows =
    bi.powerbi_rows && bi.powerbi_rows.length > 0
      ? bi.powerbi_rows
      : bi.snapshots_detalle.map((s) => ({
          periodo_mes: s.periodo_mes,
          id_terminal: s.id_terminal,
          terminal_nombre: s.terminal_nombre,
          operaciones: s.operaciones,
          toneladas: Number(s.toneladas || 0),
          ocupacion_pct: Number(s.ocupacion_pct || 0),
          estadia_prom_hrs: Number(s.estadia_prom_hrs || 0),
          ingresos_usd: Number(s.ingresos_usd || 0),
          ingresos_pen: 0,
          meta_ingresos_usd: Number(s.meta_ingresos_usd || 0),
          culqi_tx: 0,
          sunat_emitidas: 0,
          origen_datos: 'Snapshot Cerrado',
        }));

  exportAdHocExcelCsv({
    title: 'ENAPU Power BI Dataset',
    subtitle: 'bi.v_powerbi_kpis',
    filtersSummary: 'Capa BI PostgreSQL',
    columns: [
      { key: 'periodo_mes', label: 'Periodo' },
      { key: 'id_terminal', label: 'ID_Terminal' },
      { key: 'terminal_nombre', label: 'Terminal' },
      { key: 'operaciones', label: 'Operaciones' },
      { key: 'toneladas', label: 'Toneladas_TM' },
      { key: 'ocupacion_pct', label: 'Ocupacion_Pct' },
      { key: 'estadia_prom_hrs', label: 'Estadia_Prom_Hrs' },
      { key: 'ingresos_usd', label: 'Ingresos_USD' },
      { key: 'ingresos_pen', label: 'Ingresos_PEN' },
      { key: 'meta_ingresos_usd', label: 'Meta_Ingresos_USD' },
      { key: 'culqi_tx', label: 'Pagos_Culqi' },
      { key: 'sunat_emitidas', label: 'Emitidas_SUNAT' },
      { key: 'origen_datos', label: 'Origen_Datos' },
    ],
    rows: sourceRows.map((r) => ({
      periodo_mes: r.periodo_mes,
      id_terminal: Number(r.id_terminal || 0),
      terminal_nombre: r.terminal_nombre,
      operaciones: Number(r.operaciones || 0),
      toneladas: Number(r.toneladas || 0),
      ocupacion_pct: Number(r.ocupacion_pct || 0),
      estadia_prom_hrs: Number(r.estadia_prom_hrs || 0),
      ingresos_usd: Number(r.ingresos_usd || 0),
      ingresos_pen: Number(r.ingresos_pen || 0),
      meta_ingresos_usd: Number(r.meta_ingresos_usd || 0),
      culqi_tx: Number(r.culqi_tx || 0),
      sunat_emitidas: Number(r.sunat_emitidas || 0),
      origen_datos: r.origen_datos || 'bi.v_powerbi_kpis',
    })),
    filenameBase: `ENAPU_PowerBI_DataMart_${new Date().toISOString().slice(0, 10)}`,
  });
}

interface BiLayerProps {
  biData: BiAnalyticsData | null;
  refreshingBi: boolean;
  savingSnapshot: boolean;
  onRefreshViews: () => void;
  onSaveSnapshot: () => void;
}

export const BiHistoryPanel: React.FC<BiLayerProps> = ({
  biData,
  refreshingBi,
  savingSnapshot,
  onRefreshViews,
  onSaveSnapshot,
}) => {
  const { t, language } = useLanguage();
  const { isDark } = useTheme();
  const histChartRef = useRef<HTMLCanvasElement | null>(null);
  const histChartInst = useRef<Chart | null>(null);

  const surface = isDark ? '#111827' : '#ffffff';
  const border = isDark ? '#1e293b' : '#e2e8f0';
  const subtle = isDark ? '#1e293b' : '#f8fafc';
  const titleColor = isDark ? '#f1f5f9' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#64748b';

  useEffect(() => {
    if (!histChartRef.current || !biData) return;
    const existing = Chart.getChart(histChartRef.current);
    if (existing) existing.destroy();
    if (histChartInst.current) {
      histChartInst.current.destroy();
      histChartInst.current = null;
    }

    const series = biData.historico_mensual || [];
    histChartInst.current = new Chart(histChartRef.current, {
      type: 'line',
      data: {
        labels: series.map((s) => s.periodo_mes),
        datasets: [
          {
            label: t('Ingresos Ejecutados (USD)', 'Actual Revenue (USD)'),
            data: series.map((s) => Math.round(s.ingresos_usd)),
            borderColor: '#0c66e4',
            backgroundColor: 'rgba(12, 102, 228, 0.14)',
            fill: true,
            tension: 0.3,
          },
          {
            label: t('Meta Presupuestada (USD)', 'Budget Target (USD)'),
            data: series.map((s) => Math.round(s.meta_ingresos_usd)),
            borderColor: '#10b981',
            borderDash: [5, 5],
            tension: 0.2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
        },
        scales: {
          y: {
            ticks: {
              callback: (v) => `$${Number(v) >= 1000 ? `${Number(v) / 1000}k` : v}`,
            },
          },
        },
      },
    });

    return () => {
      if (histChartInst.current) {
        histChartInst.current.destroy();
        histChartInst.current = null;
      }
    };
  }, [biData, language, t]);

  if (!biData) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Esquema Analítico y Vistas Materializadas */}
      <div
        style={{
          background: surface,
          border: `1px solid ${border}`,
          borderRadius: '14px',
          padding: '16px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <IonIcon icon={serverOutline} style={{ fontSize: '19px', color: 'var(--enapu-primary)' }} />
            <div>
              <div style={{ fontSize: '0.94rem', fontWeight: 800, color: titleColor }}>
                {t('Capa Analítica BI (Esquema PostgreSQL)', 'BI Analytical Layer (PostgreSQL Schema)')}
              </div>
              <div style={{ fontSize: '0.75rem', color: muted }}>
                {biData.capa_bi.postgres_version} &bull; {t('Listo para Chart.js y Power BI Desktop', 'Ready for Chart.js & Power BI Desktop')}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              disabled={refreshingBi}
              onClick={onRefreshViews}
              style={{
                padding: '7px 12px',
                borderRadius: '8px',
                border: `1px solid ${border}`,
                background: subtle,
                color: titleColor,
                fontSize: '0.76rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                cursor: 'pointer',
              }}
            >
              <IonIcon icon={refreshOutline} />
              <span>{refreshingBi ? t('Actualizando...', 'Refreshing...') : t('Refrescar', 'Refresh')}</span>
            </button>
            <button
              type="button"
              disabled={savingSnapshot}
              onClick={onSaveSnapshot}
              style={{
                padding: '7px 12px',
                borderRadius: '8px',
                border: 'none',
                background: 'var(--enapu-primary)',
                color: '#ffffff',
                fontSize: '0.76rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                cursor: 'pointer',
              }}
            >
              <IonIcon icon={saveOutline} />
              <span>{savingSnapshot ? t('Guardando...', 'Saving...') : t('Guardar Cierre', 'Save Snapshot')}</span>
            </button>
          </div>
        </div>

        {/* 4 BOTONES GRANDES DE DESCARGA EXCEL PARA POWER BI */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '12px' }}>
          {[
            {
              kind: 'diario' as const,
              title: t('Resumen Diario', 'Daily Summary'),
              source: 'bi.mv_resumen_diario_terminal',
              count: (biData.powerbi_diario_rows || biData.capa_bi.objetos[0])
                ? (biData.powerbi_diario_rows?.length ?? biData.capa_bi.objetos[0]?.filas ?? 0)
                : 0,
              accentHex: '#0c66e4',
              softBg: 'rgba(12, 102, 228, 0.10)',
              icon: calendarOutline,
            },
            {
              kind: 'mensual' as const,
              title: t('Resumen Mensual', 'Monthly Summary'),
              source: 'bi.mv_resumen_mensual_sede',
              count: biData.powerbi_mensual_rows?.length ?? biData.capa_bi.objetos[1]?.filas ?? 0,
              accentHex: '#7c3aed',
              softBg: 'rgba(124, 58, 237, 0.10)',
              icon: barChartOutline,
            },
            {
              kind: 'powerbi' as const,
              title: t('Consolidado Power BI', 'Power BI Model'),
              source: 'bi.v_powerbi_kpis',
              count: biData.powerbi_rows?.length ?? biData.capa_bi.objetos[2]?.filas ?? 0,
              accentHex: '#059669',
              softBg: 'rgba(5, 150, 105, 0.10)',
              icon: layersOutline,
            },
            {
              kind: 'snapshots' as const,
              title: t('Cierres Mensuales', 'Monthly Snapshots'),
              source: 'bi.cierre_mensual',
              count: biData.snapshots_detalle?.length ?? biData.capa_bi.objetos[3]?.filas ?? 0,
              accentHex: '#ea580c',
              softBg: 'rgba(234, 88, 12, 0.10)',
              icon: cloudDoneOutline,
            },
          ].map((btn) => (
            <button
              key={btn.kind}
              type="button"
              onClick={() => downloadBiDatasetExcel(btn.kind, biData)}
              style={{
                textAlign: 'left',
                background: subtle,
                border: `1px solid ${border}`,
                borderRadius: '14px',
                padding: '15px 16px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                transition: 'transform 0.12s ease, border-color 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', width: '100%' }}>
                <div
                  style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '10px',
                    background: btn.softBg,
                    color: btn.accentHex,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    flexShrink: 0,
                  }}
                >
                  <IonIcon icon={btn.icon} />
                </div>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '3px 9px',
                    borderRadius: '999px',
                    background: surface,
                    border: `1px solid ${border}`,
                    color: muted,
                  }}
                >
                  {btn.count} reg.
                </span>
              </div>

              <div>
                <div style={{ fontSize: '0.98rem', fontWeight: 800, color: titleColor }}>
                  {btn.title}
                </div>
                <div style={{ fontSize: '0.72rem', color: muted, marginTop: '2px' }}>
                  {btn.source}
                </div>
              </div>

              <div
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '9px',
                  background: btn.accentHex,
                  color: '#ffffff',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <IonIcon icon={downloadOutline} style={{ fontSize: '16px' }} />
                <span>{t('Descargar Excel', 'Download Excel')}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Evolución Histórica Mensual */}
      <div
        style={{
          background: surface,
          border: `1px solid ${border}`,
          borderRadius: '14px',
          padding: '16px 18px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <IonIcon icon={barChartOutline} style={{ fontSize: '18px', color: 'var(--enapu-primary)' }} />
          <strong style={{ fontSize: '0.92rem', color: titleColor }}>
            {t('Evolución Histórica de Ingresos vs Presupuesto', 'Historical Revenue vs Budget Trend')}
          </strong>
        </div>
        <div style={{ height: '240px', width: '100%' }}>
          <canvas ref={histChartRef} />
        </div>
      </div>

      {/* Tabla de Cierres Mensuales (Snapshots) */}
      <div
        style={{
          background: surface,
          border: `1px solid ${border}`,
          borderRadius: '14px',
          padding: '16px 18px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <IonIcon icon={cloudDoneOutline} style={{ fontSize: '18px', color: '#059669' }} />
          <strong style={{ fontSize: '0.92rem', color: titleColor }}>
            {t('Histórico de Cierres Mensuales (bi.cierre_mensual)', 'Monthly Closing Snapshots (bi.cierre_mensual)')}
          </strong>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${border}`, color: muted }}>
                <th style={{ padding: '8px 6px' }}>{t('Periodo', 'Period')}</th>
                <th style={{ padding: '8px 6px' }}>{t('Terminal', 'Terminal')}</th>
                <th style={{ padding: '8px 6px' }}>{t('Ops', 'Ops')}</th>
                <th style={{ padding: '8px 6px' }}>{t('Ocupación', 'Occ.')}</th>
                <th style={{ padding: '8px 6px' }}>{t('Ingresos USD', 'Revenue USD')}</th>
                <th style={{ padding: '8px 6px' }}>{t('Meta USD', 'Budget USD')}</th>
              </tr>
            </thead>
            <tbody>
              {biData.snapshots_detalle.slice(0, 18).map((s) => (
                <tr key={s.id_cierre} style={{ borderBottom: `1px solid ${border}`, color: titleColor }}>
                  <td style={{ padding: '7px 6px', fontWeight: 700 }}>{s.periodo_mes}</td>
                  <td style={{ padding: '7px 6px' }}>{s.terminal_nombre}</td>
                  <td style={{ padding: '7px 6px' }}>{s.operaciones}</td>
                  <td style={{ padding: '7px 6px' }}>{Number(s.ocupacion_pct).toFixed(1)}%</td>
                  <td style={{ padding: '7px 6px', fontWeight: 700 }}>
                    ${Number(s.ingresos_usd).toLocaleString()}
                  </td>
                  <td style={{ padding: '7px 6px', color: muted }}>
                    ${Number(s.meta_ingresos_usd).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
