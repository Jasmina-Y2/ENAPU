import React, { useEffect, useMemo, useState } from 'react';
import {
  IonIcon,
  IonLabel,
  IonModal,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonToast,
} from '@ionic/react';
import {
  alertCircleOutline,
  boatOutline,
  closeOutline,
  scaleOutline,
  searchOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { OFFLINE_SANCIONES_KEY, formatFechaMarcada } from './OperacionesVisitasPanel';
import '../pages/SeguridadPortuaria.css';

const OFFLINE_SEG_CATALOGS_KEY = 'enapu_seguridad_catalogs_v1';

interface SeguridadAvituallamiento {
  id_avituallamiento: number;
  id_terminal?: number | null;
  terminal_nombre?: string;
  agencia_fluvial: string;
  empresa_avituallamiento: string;
  nombre_nave: string;
  matricula_nave?: string;
  ubicacion_nave: string;
  embarcacion_transporte_bahia?: string;
  detalle_viveres_rancho: string;
  peso_declarado_kg: number;
  placa_vehiculo: string;
  propietario_vehiculo?: string;
  chofer_nombre: string;
  chofer_licencia: string;
  acompanantes?: string;
  aut_capitania: boolean;
  aut_aduana: boolean;
  factura_comercial_ref?: string;
  tiempo_estimado_bordo?: string;
  epp_verificado: boolean;
  peso_ingreso_balanza_kg?: number | null;
  peso_salida_destare_kg?: number | null;
  inspeccion_salida_ok: boolean;
  estado: string;
  observaciones?: string;
  fecha_registro: string;
  fecha_salida?: string | null;
}

interface NaveSuggestion {
  id: string;
  nombre: string;
  matricula: string;
  empresa: string;
}

interface OperacionesAvituallamientoPanelProps {
  openModalTrigger: number;
  onCountChange?: (total: number) => void;
}

const OperacionesAvituallamientoPanel: React.FC<OperacionesAvituallamientoPanelProps> = ({
  openModalTrigger,
  onCountChange,
}) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState<boolean>(false);
  const [items, setItems] = useState<SeguridadAvituallamiento[]>([]);
  const [sanciones, setSanciones] = useState<any[]>(() => {
    try {
      const raw = localStorage.getItem(OFFLINE_SANCIONES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [terminales, setTerminales] = useState<any[]>([]);
  const [catalogNaves, setCatalogNaves] = useState<any[]>([]);
  const [catalogClientes, setCatalogClientes] = useState<any[]>([]);
  const [catalogEmpresas, setCatalogEmpresas] = useState<any[]>([]);

  const [filterSeg, setFilterSeg] = useState<'todos' | 'encurso' | 'completados'>('todos');
  const [searchText, setSearchText] = useState<string>('');
  const [showModal, setShowModal] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [naveAcOpen, setNaveAcOpen] = useState<boolean>(false);

  const [destareTarget, setDestareTarget] = useState<SeguridadAvituallamiento | null>(null);
  const [destarePesoInput, setDestarePesoInput] = useState<string>('0');
  const [destareObsInput, setDestareObsInput] = useState<string>('');
  const [savingDestare, setSavingDestare] = useState<boolean>(false);

  const [toastMsg, setToastMsg] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const [avitForm, setAvitForm] = useState({
    id_terminal: user?.id_terminal ? String(user.id_terminal) : '',
    agencia_fluvial: '',
    empresa_avituallamiento: '',
    nombre_nave: '',
    matricula_nave: '',
    ubicacion_nave: 'Amarradero en Muelle',
    embarcacion_transporte_bahia: '',
    detalle_viveres_rancho: '',
    peso_declarado_kg: '250',
    placa_vehiculo: '',
    propietario_vehiculo: '',
    chofer_nombre: '',
    chofer_licencia: '',
    acompanantes: '',
    aut_capitania: true,
    aut_aduana: true,
    factura_comercial_ref: '',
    tiempo_estimado_bordo: '2 horas',
    epp_verificado: true,
    peso_ingreso_balanza_kg: '',
    observaciones: '',
  });

  const notify = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
  };

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const [avitRes, sancRes, termRes, naveRes, cliRes, empRes] = await Promise.all([
        fetch(`${ENDPOINTS.SEGURIDAD}/avituallamiento`).then((r) => r.json()).catch(() => null),
        fetch(`${ENDPOINTS.SEGURIDAD}/sanciones`).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.TERMINAL).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.NAVE).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.CLIENTE).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.EMPRESAS).then((r) => r.json()).catch(() => null),
      ]);

      if (avitRes?.success && Array.isArray(avitRes.data)) {
        setItems(avitRes.data);
        onCountChange?.(avitRes.data.length);
      }
      if (sancRes?.success && Array.isArray(sancRes.data)) {
        setSanciones(sancRes.data);
        try {
          localStorage.setItem(OFFLINE_SANCIONES_KEY, JSON.stringify(sancRes.data));
        } catch {}
      }
      if (termRes?.success && Array.isArray(termRes.data)) setTerminales(termRes.data);
      if (naveRes?.success && Array.isArray(naveRes.data)) setCatalogNaves(naveRes.data);
      if (cliRes?.success && Array.isArray(cliRes.data)) setCatalogClientes(cliRes.data);
      if (empRes?.success && Array.isArray(empRes.data)) setCatalogEmpresas(empRes.data);

      if (!naveRes?.data && !cliRes?.data) {
        try {
          const cached = JSON.parse(localStorage.getItem(OFFLINE_SEG_CATALOGS_KEY) || '{}');
          if (Array.isArray(cached.naves)) setCatalogNaves(cached.naves);
          if (Array.isArray(cached.clientes)) setCatalogClientes(cached.clientes);
          if (Array.isArray(cached.empresas)) setCatalogEmpresas(cached.empresas);
        } catch {}
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void cargarDatos();
  }, []);

  useEffect(() => {
    if (openModalTrigger > 0) {
      setShowModal(true);
    }
  }, [openModalTrigger]);

  const naveSuggestions = useMemo<NaveSuggestion[]>(() => {
    const seen = new Set<string>();
    const out: NaveSuggestion[] = [];
    for (const n of catalogNaves) {
      const nombre = String(n?.nombre_nave || '').trim();
      if (!nombre) continue;
      const key = `${nombre.toLowerCase()}|${String(n?.matricula || '').toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        id: `nav-${n?.id_nave ?? key}`,
        nombre,
        matricula: String(n?.matricula || '').trim(),
        empresa: String(n?.cliente_nombre || '').trim(),
      });
    }
    return out.sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [catalogNaves]);

  const filteredNaveSuggestions = useMemo(() => {
    const q = avitForm.nombre_nave.trim().toLowerCase();
    if (!q) return naveSuggestions.slice(0, 8);
    return naveSuggestions
      .filter(
        (n) =>
          n.nombre.toLowerCase().includes(q) ||
          n.matricula.toLowerCase().includes(q) ||
          n.empresa.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [avitForm.nombre_nave, naveSuggestions]);

  const empresaNames = useMemo(() => {
    const set = new Set<string>();
    for (const c of catalogClientes) {
      if (c?.razon_social) set.add(String(c.razon_social).trim());
    }
    for (const e of catalogEmpresas) {
      const n = e?.razon_social || e?.nombre_comercial;
      if (n) set.add(String(n).trim());
    }
    return Array.from(set).sort();
  }, [catalogClientes, catalogEmpresas]);

  const blockedAlert = useMemo(() => {
    const emp = avitForm.empresa_avituallamiento.trim().toLowerCase();
    const age = avitForm.agencia_fluvial.trim().toLowerCase();
    const nav = avitForm.nombre_nave.trim().toLowerCase();
    const mat = avitForm.matricula_nave.trim().toLowerCase();
    if (!emp && !age && !nav && !mat) return null;

    const match = sanciones.find((s) => {
      if (s?.estado !== 'Activa' || (!s.es_no_grata && !s.inhabilitado_ingreso)) return false;
      const doc = String(s.documento_identidad || '').trim().toLowerCase();
      const nom = String(s.nombre_sujeto || '').trim().toLowerCase();
      const er = String(s.empresa_relacionada || '').trim().toLowerCase();
      return (
        (mat && (doc === mat || nom === mat)) ||
        (nav && (nom === nav || doc === nav)) ||
        (emp && (nom === emp || er === emp)) ||
        (age && (nom === age || er === age))
      );
    });

    if (!match) return null;
    return {
      sancion: match,
      fechaMarcada: formatFechaMarcada(match.fecha_registro),
    };
  }, [avitForm.empresa_avituallamiento, avitForm.agencia_fluvial, avitForm.nombre_nave, avitForm.matricula_nave, sanciones]);

  const counts = useMemo(
    () => ({
      todos: items.length,
      encurso: items.filter((i) => i.estado !== 'Completado').length,
      completados: items.filter((i) => i.estado === 'Completado').length,
    }),
    [items]
  );

  const filteredItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return items.filter((item) => {
      if (filterSeg === 'encurso' && item.estado === 'Completado') return false;
      if (filterSeg === 'completados' && item.estado !== 'Completado') return false;
      if (!q) return true;
      return [
        item.empresa_avituallamiento,
        item.agencia_fluvial,
        item.nombre_nave,
        item.matricula_nave,
        item.placa_vehiculo,
        item.chofer_nombre,
        item.detalle_viveres_rancho,
        item.factura_comercial_ref,
      ]
        .map((v) => String(v || '').toLowerCase())
        .some((v) => v.includes(q));
    });
  }, [items, filterSeg, searchText]);

  const handleSubmitAvit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (blockedAlert) {
      notify(
        `Ingreso bloqueado: marcado en Lista No Grata el ${blockedAlert.fechaMarcada} (${blockedAlert.sancion.articulo_manual}).`
      );
      return;
    }

    setSubmitting(true);
    const termObj = terminales.find((x) => Number(x.id_terminal) === Number(avitForm.id_terminal));
    try {
      const resp = await fetch(`${ENDPOINTS.SEGURIDAD}/avituallamiento`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...avitForm,
          id_terminal: avitForm.id_terminal ? Number(avitForm.id_terminal) : null,
          terminal_nombre: termObj?.nombre || user?.terminal_nombre || 'Terminal Portuario',
        }),
      });
      const json = await resp.json().catch(() => null);
      if (!resp.ok || !json?.success) {
        notify(json?.message || 'No se pudo registrar el avituallamiento.');
        return;
      }

      setShowModal(false);
      setAvitForm((prev) => ({
        ...prev,
        empresa_avituallamiento: '',
        nombre_nave: '',
        matricula_nave: '',
        detalle_viveres_rancho: '',
        placa_vehiculo: '',
        chofer_nombre: '',
        chofer_licencia: '',
        acompanantes: '',
        factura_comercial_ref: '',
        peso_ingreso_balanza_kg: '',
        observaciones: '',
      }));
      notify(json.message || 'Avituallamiento y pesaje inicial registrados.');
      void cargarDatos();
    } catch {
      notify('Error de conexión al registrar avituallamiento.');
    } finally {
      setSubmitting(false);
    }
  };

  const openDestareModal = (item: SeguridadAvituallamiento) => {
    const suggested =
      item.peso_ingreso_balanza_kg !== null && item.peso_ingreso_balanza_kg !== undefined
        ? String(
            Math.max(0, Number(item.peso_ingreso_balanza_kg) - Number(item.peso_declarado_kg || 0))
          )
        : '0';
    setDestareTarget(item);
    setDestarePesoInput(suggested);
    setDestareObsInput(item.observaciones || '');
  };

  const handleConfirmDestare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destareTarget) return;
    setSavingDestare(true);
    try {
      const resp = await fetch(
        `${ENDPOINTS.SEGURIDAD}/avituallamiento/${destareTarget.id_avituallamiento}/estado`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            estado: 'Completado',
            peso_salida_destare_kg: Number(destarePesoInput) || 0,
            inspeccion_salida_ok: true,
            observaciones: destareObsInput.trim() || destareTarget.observaciones || null,
          }),
        }
      );
      if (resp.ok) {
        notify('Destare e inspección de salida registrados.');
        setDestareTarget(null);
        void cargarDatos();
      } else {
        notify('No se pudo registrar el destare.');
      }
    } catch {
      notify('Error de conexión al registrar el destare.');
    } finally {
      setSavingDestare(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    padding: '9px 12px',
    fontSize: '0.86rem',
    background: '#ffffff',
    color: '#0f172a',
    boxSizing: 'border-box',
  };

  return (
    <div style={{ paddingBottom: '32px' }}>
      <div className="pm-sec-search-row">
        <div className="pm-sec-search-input-wrap">
          <IonIcon icon={searchOutline} className="pm-sec-search-icon" />
          <input
            type="text"
            className="pm-sec-search-input"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Buscar por nave, empresa proveedora, placa o chofer..."
          />
          {searchText && (
            <button
              type="button"
              className="pm-sec-search-clear"
              onClick={() => setSearchText('')}
              title="Limpiar búsqueda"
            >
              <IonIcon icon={closeOutline} />
            </button>
          )}
        </div>
      </div>

      <IonSegment
        className="pm-sec-segment"
        value={filterSeg}
        onIonChange={(e) =>
          setFilterSeg((e.detail.value as 'todos' | 'encurso' | 'completados') || 'todos')
        }
      >
        <IonSegmentButton value="todos">
          <IonLabel>Todos ({counts.todos})</IonLabel>
        </IonSegmentButton>
        <IonSegmentButton value="encurso">
          <IonLabel>En Curso ({counts.encurso})</IonLabel>
        </IonSegmentButton>
        <IonSegmentButton value="completados">
          <IonLabel>Completados ({counts.completados})</IonLabel>
        </IonSegmentButton>
      </IonSegment>

      {loading && (
        <div style={{ textAlign: 'center', padding: '36px' }}>
          <IonSpinner name="crescent" color="primary" />
        </div>
      )}

      {!loading && filteredItems.length === 0 && (
        <div className="pm-sec-empty">
          No hay registros de avituallamiento ni control de balanza bajo este filtro.
        </div>
      )}

      {!loading && filteredItems.length > 0 && (
        <div className="pm-sec-grid">
          {filteredItems.map((a) => {
            const completado = a.estado === 'Completado';
            const ingresoKg =
              a.peso_ingreso_balanza_kg !== null && a.peso_ingreso_balanza_kg !== undefined
                ? Number(a.peso_ingreso_balanza_kg)
                : null;
            const destareKg =
              a.peso_salida_destare_kg !== null && a.peso_salida_destare_kg !== undefined
                ? Number(a.peso_salida_destare_kg)
                : null;
            const netoKg =
              ingresoKg !== null && destareKg !== null ? Math.max(0, ingresoKg - destareKg) : null;

            return (
              <article key={a.id_avituallamiento} className="pm-sec-card">
                <div className="pm-sec-header">
                  <div className="pm-sec-avatar-wrap">
                    <IonIcon icon={boatOutline} style={{ fontSize: '20px' }} />
                  </div>
                  <div className="pm-sec-title-block">
                    <div className="pm-sec-title-row">
                      <h3 className="pm-sec-title" title={`${a.nombre_nave} · ${a.empresa_avituallamiento}`}>
                        {a.nombre_nave}
                      </h3>
                    </div>
                    <div className="pm-sec-meta">
                      <span className="pm-sec-doc">{a.empresa_avituallamiento}</span>
                      <span>&bull;</span>
                      <span>Placa {a.placa_vehiculo}</span>
                    </div>
                  </div>
                </div>

                <div className="pm-sec-stats-bar">
                  <div className="pm-sec-stat-item">
                    <span className={`pm-sec-stat-value ${completado ? 'success' : 'primary'}`}>
                      {a.estado}
                    </span>
                    <span className="pm-sec-stat-label">Estado</span>
                  </div>
                  <div className="pm-sec-stat-divider" />
                  <div className="pm-sec-stat-item">
                    <span className="pm-sec-stat-value">
                      {ingresoKg !== null
                        ? `${ingresoKg.toLocaleString()} kg`
                        : `${Number(a.peso_declarado_kg || 0).toLocaleString()} kg`}
                    </span>
                    <span className="pm-sec-stat-label">
                      {ingresoKg !== null ? 'Balanza Ingreso' : 'Declarado'}
                    </span>
                  </div>
                  <div className="pm-sec-stat-divider" />
                  <div className="pm-sec-stat-item">
                    <span className="pm-sec-stat-value">
                      {destareKg !== null
                        ? `${destareKg.toLocaleString()} kg`
                        : 'Pendiente'}
                    </span>
                    <span className="pm-sec-stat-label">Destare Salida</span>
                  </div>
                </div>

                <div className="pm-sec-detail-box">
                  <div className="pm-sec-detail-motivo">{a.detalle_viveres_rancho}</div>
                  <div className="pm-sec-detail-sub">
                    Agencia: {a.agencia_fluvial} · Chofer: {a.chofer_nombre} ({a.chofer_licencia})
                  </div>
                  <div className="pm-sec-detail-sub">
                    {a.aut_capitania ? 'Capitanía OK' : 'Sin Capitanía'} ·{' '}
                    {a.aut_aduana ? 'Aduana OK' : 'Sin Aduana'} ·{' '}
                    {a.epp_verificado ? 'EPP OK' : 'Sin EPP'}
                    {netoKg !== null ? ` · Neto entregado: ${netoKg.toLocaleString()} kg` : ''}
                  </div>
                </div>

                <div className="pm-sec-footer">
                  {!completado ? (
                    <button
                      type="button"
                      className="pm-sec-btn-primary"
                      onClick={() => openDestareModal(a)}
                    >
                      <IonIcon icon={scaleOutline} />
                      <span>Registrar Destare y Salida</span>
                    </button>
                  ) : (
                    <div className="pm-sec-btn-outline" style={{ flex: 1, cursor: 'default' }}>
                      Inspección y Balanza Completadas
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* MODAL NUEVO AVITUALLAMIENTO */}
      <IonModal isOpen={showModal} onDidDismiss={() => setShowModal(false)}>
        <div
          style={{
            padding: 'calc(18px + var(--ion-safe-area-top, 0px)) 20px calc(24px + var(--ion-safe-area-bottom, 0px))',
            overflowY: 'auto',
            maxHeight: '100%',
            background: '#ffffff',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div>
              <h3 style={{ margin: 0, fontWeight: 800, color: '#0f172a', fontSize: '1.05rem' }}>
                Avituallamiento y Balanza (4.2.6)
              </h3>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                Registro operativo de víveres a nave y pesaje de ingreso en balanza
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowModal(false)}
              style={{ border: 'none', background: 'transparent', fontSize: '22px', cursor: 'pointer', color: '#64748b' }}
            >
              <IonIcon icon={closeOutline} />
            </button>
          </div>

          {blockedAlert && (
            <div
              style={{
                marginBottom: '12px',
                padding: '10px 12px',
                borderRadius: '8px',
                background: '#fef2f2',
                border: '1px solid #fca5a5',
                color: '#991b1b',
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
              }}
            >
              <IonIcon icon={alertCircleOutline} style={{ fontSize: '18px', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>Entidad en Lista No Grata desde {blockedAlert.fechaMarcada}</strong>
                <div>
                  {blockedAlert.sancion.articulo_manual}: {blockedAlert.sancion.motivo}
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmitAvit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {terminales.length > 0 && (
              <select
                style={inputStyle}
                value={avitForm.id_terminal}
                onChange={(e) => setAvitForm({ ...avitForm, id_terminal: e.target.value })}
              >
                <option value="">Terminal Portuario asignado</option>
                {terminales.map((t) => (
                  <option key={t.id_terminal} value={t.id_terminal}>
                    {t.nombre}
                  </option>
                ))}
              </select>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <input
                style={inputStyle}
                list="op-avit-empresas-list"
                required
                placeholder="Agencia Fluvial"
                value={avitForm.agencia_fluvial}
                onChange={(e) => setAvitForm({ ...avitForm, agencia_fluvial: e.target.value })}
              />
              <input
                style={inputStyle}
                list="op-avit-empresas-list"
                required
                placeholder="Empresa Proveedora"
                value={avitForm.empresa_avituallamiento}
                onChange={(e) => setAvitForm({ ...avitForm, empresa_avituallamiento: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div style={{ position: 'relative' }}>
                <input
                  style={inputStyle}
                  required
                  placeholder="Nombre de la Nave"
                  value={avitForm.nombre_nave}
                  onFocus={() => setNaveAcOpen(true)}
                  onBlur={() => setTimeout(() => setNaveAcOpen(false), 180)}
                  onChange={(e) => {
                    setAvitForm({ ...avitForm, nombre_nave: e.target.value });
                    setNaveAcOpen(true);
                  }}
                />
                {naveAcOpen && filteredNaveSuggestions.length > 0 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 4px)',
                      left: 0,
                      right: 0,
                      zIndex: 60,
                      background: '#ffffff',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      boxShadow: '0 10px 24px rgba(15, 23, 42, 0.14)',
                      maxHeight: '165px',
                      overflowY: 'auto',
                    }}
                  >
                    {filteredNaveSuggestions.map((nv) => (
                      <button
                        key={nv.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setAvitForm((prev) => ({
                            ...prev,
                            nombre_nave: nv.nombre,
                            matricula_nave: nv.matricula || prev.matricula_nave,
                            agencia_fluvial: prev.agencia_fluvial || nv.empresa,
                          }));
                          setNaveAcOpen(false);
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          background: '#ffffff',
                          border: 'none',
                          borderBottom: '1px solid #f1f5f9',
                          padding: '8px 10px',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>{nv.nombre}</div>
                        <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                          {nv.matricula || 'Sin matrícula'}{nv.empresa ? ` · ${nv.empresa}` : ''}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <input
                style={inputStyle}
                placeholder="Matrícula IMO"
                value={avitForm.matricula_nave}
                onChange={(e) => setAvitForm({ ...avitForm, matricula_nave: e.target.value })}
              />
            </div>

            <textarea
              style={{ ...inputStyle, minHeight: '68px' }}
              required
              placeholder="Detalle de víveres, rancho, agua e insumos..."
              value={avitForm.detalle_viveres_rancho}
              onChange={(e) => setAvitForm({ ...avitForm, detalle_viveres_rancho: e.target.value })}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <input
                style={inputStyle}
                required
                placeholder="Placa del vehículo"
                value={avitForm.placa_vehiculo}
                onChange={(e) => setAvitForm({ ...avitForm, placa_vehiculo: e.target.value })}
              />
              <input
                style={inputStyle}
                type="number"
                placeholder="Peso declarado (kg)"
                value={avitForm.peso_declarado_kg}
                onChange={(e) => setAvitForm({ ...avitForm, peso_declarado_kg: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <input
                style={inputStyle}
                required
                placeholder="Nombre del chofer"
                value={avitForm.chofer_nombre}
                onChange={(e) => setAvitForm({ ...avitForm, chofer_nombre: e.target.value })}
              />
              <input
                style={inputStyle}
                required
                placeholder="Licencia de conducir"
                value={avitForm.chofer_licencia}
                onChange={(e) => setAvitForm({ ...avitForm, chofer_licencia: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <input
                style={inputStyle}
                placeholder="Ref. Factura Comercial"
                value={avitForm.factura_comercial_ref}
                onChange={(e) => setAvitForm({ ...avitForm, factura_comercial_ref: e.target.value })}
              />
              <input
                style={inputStyle}
                type="number"
                placeholder="Peso ingreso Balanza (kg)"
                value={avitForm.peso_ingreso_balanza_kg}
                onChange={(e) => setAvitForm({ ...avitForm, peso_ingreso_balanza_kg: e.target.value })}
              />
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: '#0f172a' }}>
              <input
                type="checkbox"
                checked={avitForm.aut_capitania}
                onChange={(e) => setAvitForm({ ...avitForm, aut_capitania: e.target.checked })}
              />
              <span>Autorización escrita de Capitanía de Puerto (4.2.6.b)</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: '#0f172a' }}>
              <input
                type="checkbox"
                checked={avitForm.aut_aduana}
                onChange={(e) => setAvitForm({ ...avitForm, aut_aduana: e.target.checked })}
              />
              <span>Autorización de Aduana y Factura Comercial (4.2.6.c-d)</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: '#0f172a' }}>
              <input
                type="checkbox"
                checked={avitForm.epp_verificado}
                onChange={(e) => setAvitForm({ ...avitForm, epp_verificado: e.target.checked })}
              />
              <span>EPP completo verificado: casco, botines y guantes (4.2.6.g)</span>
            </label>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                style={{
                  padding: '9px 14px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#475569',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="pm-sec-btn-primary"
                style={{ flex: 'none', padding: '9px 18px' }}
              >
                {submitting ? 'Registrando...' : 'Registrar Avituallamiento'}
              </button>
            </div>
          </form>
        </div>
      </IonModal>

      {/* MODAL DESTARE DE SALIDA EN BALANZA */}
      <IonModal isOpen={Boolean(destareTarget)} onDidDismiss={() => setDestareTarget(null)}>
        {destareTarget && (
          <div style={{ padding: '22px', background: '#ffffff', height: '100%', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <h3 style={{ margin: 0, fontWeight: 800, color: '#0f172a', fontSize: '1.02rem' }}>
                  Registrar Destare y Salida
                </h3>
                <span style={{ fontSize: '0.76rem', color: '#64748b' }}>
                  {destareTarget.nombre_nave} &bull; Placa {destareTarget.placa_vehiculo}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDestareTarget(null)}
                style={{ border: 'none', background: 'transparent', fontSize: '22px', cursor: 'pointer', color: '#64748b' }}
              >
                <IonIcon icon={closeOutline} />
              </button>
            </div>

            <form onSubmit={handleConfirmDestare} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ padding: '10px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.8rem', color: '#334155' }}>
                <div><strong>Peso de ingreso en balanza:</strong> {destareTarget.peso_ingreso_balanza_kg ?? destareTarget.peso_declarado_kg} kg</div>
                <div><strong>Detalle:</strong> {destareTarget.detalle_viveres_rancho}</div>
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '4px' }}>
                  Peso de salida en balanza — Destare (kg)
                </label>
                <input
                  style={inputStyle}
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  value={destarePesoInput}
                  onChange={(e) => setDestarePesoInput(e.target.value)}
                />
              </div>

              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '4px' }}>
                  Observaciones de inspección de salida
                </label>
                <textarea
                  style={{ ...inputStyle, minHeight: '70px' }}
                  placeholder="Conformidad de salida tras entrega a la nave..."
                  value={destareObsInput}
                  onChange={(e) => setDestareObsInput(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button
                  type="button"
                  onClick={() => setDestareTarget(null)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    color: '#475569',
                    cursor: 'pointer',
                    fontWeight: 600,
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingDestare}
                  className="pm-sec-btn-primary"
                  style={{ flex: 'none', padding: '8px 18px' }}
                >
                  {savingDestare ? 'Guardando...' : 'Confirmar Salida'}
                </button>
              </div>
            </form>
          </div>
        )}
      </IonModal>

      <datalist id="op-avit-empresas-list">
        {empresaNames.map((emp) => (
          <option key={emp} value={emp} />
        ))}
      </datalist>

      <IonToast isOpen={showToast} message={toastMsg} duration={3200} onDidDismiss={() => setShowToast(false)} />
    </div>
  );
};

export default OperacionesAvituallamientoPanel;
