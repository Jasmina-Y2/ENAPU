import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonLabel,
  IonMenuButton,
  IonModal,
  IonPage,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import {
  addCircleOutline,
  boatOutline,
  checkmarkDoneOutline,
  closeOutline,
  createOutline,
  downloadOutline,
  funnelOutline,
  locationOutline,
  notificationsOutline,
  pulseOutline,
  qrCodeOutline,
  refreshOutline,
  shieldCheckmarkOutline,
  timeOutline,
  trashOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { NotificacionLlegada, useFleet } from '../context/FleetContext';
import {
  SeguridadVisita,
  downloadVisitPassCard,
  generateVisitQrDataUrl,
} from '../utils/visitPassCard';

export interface NotificacionLogItem {
  id_log: number;
  accion: string;
  modulo: string;
  entidad_id?: string | null;
  titulo: string;
  descripcion?: string | null;
  usuario_nombre?: string | null;
  usuario_rol?: string | null;
  metodo_http?: string | null;
  ruta_api?: string | null;
  datos_json?: string | null;
  leida: boolean;
  fecha_registro: string;
}

const getAccionStyle = (accion: string) => {
  const a = (accion || '').toUpperCase();
  if (a === 'CREAR') {
    return {
      label: 'Creación',
      bg: '#ecfdf5',
      color: '#059669',
      icon: addCircleOutline,
    };
  }
  if (a === 'EDITAR') {
    return {
      label: 'Edición',
      bg: '#eff6ff',
      color: '#0c66e4',
      icon: createOutline,
    };
  }
  if (a === 'ELIMINAR') {
    return {
      label: 'Eliminación',
      bg: '#fef2f2',
      color: '#dc2626',
      icon: trashOutline,
    };
  }
  return {
    label: 'Movimiento',
    bg: '#f1f5f9',
    color: '#475569',
    icon: pulseOutline,
  };
};

const formatLogShortDate = (iso?: string): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleString('es-PE', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

const SolicitudesFlota: React.FC = () => {
  const { user } = useAuth();
  const { t, tr } = useLanguage();
  const location = useLocation();
  const { getLlegadasEmpresa, marcarLlegadaLeida, naves: fleetNaves } = useFleet();

  const isAdmin =
    user?.rol === 'Administrador' ||
    user?.rol === 'ADMIN' ||
    user?.rol === 'SuperAdmin';

  const [mainTab, setMainTab] = useState<'log' | 'pases' | 'arribos'>(
    isAdmin ? 'log' : 'pases'
  );

  useEffect(() => {
    if (!isAdmin && mainTab === 'log') {
      setMainTab('pases');
    }
  }, [isAdmin, mainTab]);

  const activeTab: 'log' | 'pases' | 'arribos' =
    !isAdmin && mainTab === 'log' ? 'pases' : mainTab;

  const [logItems, setLogItems] = useState<NotificacionLogItem[]>([]);
  const [unreadLogCount, setUnreadLogCount] = useState<number>(0);
  const [loadingLog, setLoadingLog] = useState<boolean>(false);
  const [accionFilter, setAccionFilter] = useState<string>('TODOS');
  const [logSearch, setLogSearch] = useState<string>('');
  const [selectedLog, setSelectedLog] = useState<NotificacionLogItem | null>(null);

  const [pasesVisita, setPasesVisita] = useState<SeguridadVisita[]>([]);
  const [dbNaves, setDbNaves] = useState<any[]>([]);
  const [loadingPases, setLoadingPases] = useState<boolean>(false);
  const [selectedPase, setSelectedPase] = useState<SeguridadVisita | null>(null);
  const [selectedPaseQrImg, setSelectedPaseQrImg] = useState<string>('');

  const [selectedLlegada, setSelectedLlegada] = useState<NotificacionLlegada | null>(null);
  const [filterTab, setFilterTab] = useState<'todas' | 'no_leidas'>('todas');

  const cargarPasesVisita = async () => {
    setLoadingPases(true);
    try {
      const [visRes, navesRes] = await Promise.all([
        fetch(`${ENDPOINTS.SEGURIDAD}/visitas`).then((r) => r.json()).catch(() => null),
        fetch(ENDPOINTS.NAVE).then((r) => r.json()).catch(() => null),
      ]);
      if (visRes?.success && Array.isArray(visRes.data)) {
        setPasesVisita(visRes.data);
      }
      if (navesRes?.success && Array.isArray(navesRes.data)) {
        setDbNaves(navesRes.data);
      }
    } catch {
      // Sin conexión
    } finally {
      setLoadingPases(false);
    }
  };

  const cargarNotificacionesLog = async () => {
    if (!isAdmin) return;
    setLoadingLog(true);
    try {
      const resp = await fetch(`${ENDPOINTS.NOTIFICACION_LOG}?limit=200`).then((r) => r.json());
      if (resp?.success && Array.isArray(resp.data)) {
        setLogItems(resp.data);
        setUnreadLogCount(Number(resp.unreadCount || 0));
      }
    } catch {
      // Sin conexión
    } finally {
      setLoadingLog(false);
    }
  };

  useEffect(() => {
    if (location.pathname === '/solicitudes-flota') {
      void cargarPasesVisita();
      if (isAdmin) {
        void cargarNotificacionesLog();
      } else {
        setLogItems([]);
        setUnreadLogCount(0);
      }
    }
  }, [location.pathname, isAdmin]);

  const marcarLogLeida = async (item: NotificacionLogItem) => {
    setSelectedLog(item);
    if (!item.leida) {
      setLogItems((prev) =>
        prev.map((x) => (x.id_log === item.id_log ? { ...x, leida: true } : x))
      );
      setUnreadLogCount((c) => Math.max(0, c - 1));
      try {
        await fetch(`${ENDPOINTS.NOTIFICACION_LOG}/${item.id_log}/leer`, {
          method: 'PUT',
        });
      } catch {}
    }
  };

  const marcarTodasLogsLeidas = async () => {
    setLogItems((prev) => prev.map((x) => ({ ...x, leida: true })));
    setUnreadLogCount(0);
    try {
      await fetch(`${ENDPOINTS.NOTIFICACION_LOG}/leer-todas`, { method: 'PUT' });
    } catch {}
  };

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return logItems.filter((item) => {
      if (accionFilter !== 'TODOS' && item.accion.toUpperCase() !== accionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.titulo.toLowerCase().includes(q) ||
        item.modulo.toLowerCase().includes(q) ||
        (item.usuario_nombre || '').toLowerCase().includes(q)
      );
    });
  }, [logItems, accionFilter, logSearch]);

  const misPasesVisita = useMemo(() => {
    if (isAdmin) return pasesVisita;
    const norm = (s?: string | null) => String(s || '').trim().toLowerCase();
    const userEmpresa = norm(user?.empresa_nombre);
    const userNombre = norm(user?.nombres_apellidos);
    const userUsername = norm(user?.nombre_usuario);
    const userDoc = norm(user?.dni || user?.numero_documento || user?.ruc);

    const misNaves = new Set<string>();
    fleetNaves.forEach((fn) => {
      if (
        (userUsername && norm(fn.propietario_usuario) === userUsername) ||
        (userDoc && norm(fn.propietario_dni) === userDoc) ||
        (userNombre && norm(fn.propietario_nombre) === userNombre) ||
        (userEmpresa && norm(fn.empresa_nombre) === userEmpresa)
      ) {
        if (fn.nombre) misNaves.add(norm(fn.nombre));
        if (fn.flota_nombre) misNaves.add(norm(fn.flota_nombre));
      }
    });
    dbNaves.forEach((n) => {
      const cli = norm(n.cliente_nombre);
      const nom = norm(n.nombre_nave);
      if ((userEmpresa && cli === userEmpresa) || (userDoc && norm(n.matricula).includes(userDoc))) {
        if (nom) misNaves.add(nom);
      }
    });

    const tokens = Array.from(
      new Set([userEmpresa, userNombre, userUsername, userDoc, ...Array.from(misNaves)].filter(Boolean))
    );

    if (tokens.length === 0) return [];
    return pasesVisita.filter((p) => {
      const empDest = norm(p.empresa_destino || p.empresa_procedencia);
      const flDest = norm(p.flota_destino);
      const visDoc = norm(p.documento_identidad);
      const visNom = norm(p.nombres_apellidos);
      return tokens.some(
        (tk) =>
          (empDest && (empDest.includes(tk) || tk.includes(empDest))) ||
          (flDest && (flDest.includes(tk) || tk.includes(flDest))) ||
          (visDoc && visDoc === tk) ||
          (visNom && (visNom.includes(tk) || tk.includes(visNom)))
      );
    });
  }, [pasesVisita, isAdmin, user, fleetNaves, dbNaves]);

  const abrirPaseQrModal = async (vis: SeguridadVisita) => {
    setSelectedPase(vis);
    try {
      const qr = await generateVisitQrDataUrl(vis);
      setSelectedPaseQrImg(qr);
    } catch {
      setSelectedPaseQrImg('');
    }
  };

  const llegadas = getLlegadasEmpresa(user);
  const unreadCount = useMemo(() => llegadas.filter((item) => !item.leida).length, [llegadas]);
  const visibleLlegadas = useMemo(
    () => (filterTab === 'no_leidas' ? llegadas.filter((item) => !item.leida) : llegadas),
    [llegadas, filterTab]
  );

  const abrirRecorrido = (item: NotificacionLlegada) => {
    if (!item.leida) {
      marcarLlegadaLeida(item.id);
    }
    setSelectedLlegada({ ...item, leida: true });
  };

  const marcarTodasLeidas = () => {
    llegadas.forEach((item) => {
      if (!item.leida) {
        marcarLlegadaLeida(item.id);
      }
    });
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{t('Notificaciones', 'Notifications')}</IonTitle>
          <IonButtons slot="end">
            {activeTab === 'pases' && (
              <button
                type="button"
                onClick={() => void cargarPasesVisita()}
                title={tr("Actualizar pases")}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#475569',
                  padding: '6px 10px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  fontSize: '20px',
                }}
              >
                <IonIcon icon={refreshOutline} />
              </button>
            )}
            {activeTab === 'log' && unreadLogCount > 0 && (
              <button
                type="button"
                onClick={() => void marcarTodasLogsLeidas()}
                title={tr("Marcar todas como leídas")}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#0c66e4',
                  padding: '6px 8px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  fontSize: '20px',
                }}
              >
                <IonIcon icon={checkmarkDoneOutline} />
              </button>
            )}
            {activeTab === 'log' && (
              <button
                type="button"
                onClick={() => void cargarNotificacionesLog()}
                title={tr("Actualizar")}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#475569',
                  padding: '6px 10px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  fontSize: '20px',
                }}
              >
                <IonIcon icon={refreshOutline} />
              </button>
            )}
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding" style={{ '--background': '#f8fafc' } as React.CSSProperties}>
        <div style={{ maxWidth: '820px', margin: '0 auto', paddingBottom: '40px' }}>
          <div style={{ marginBottom: '12px' }}>
            <IonSegment
              value={activeTab}
              onIonChange={(e) => setMainTab((e.detail.value as 'log' | 'pases' | 'arribos') || (isAdmin ? 'log' : 'pases'))}
              style={{ '--background': '#e2e8f0', borderRadius: '10px' } as React.CSSProperties}
            >
              {isAdmin && (
                <IonSegmentButton value="log">
                  <IonLabel>{tr("Movimientos (")}{logItems.length})</IonLabel>
                </IonSegmentButton>
              )}
              <IonSegmentButton value="pases">
                <IonLabel>{tr("Pases de Visita (")}{misPasesVisita.length})</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="arribos">
                <IonLabel>{tr("Arribos (")}{llegadas.length})</IonLabel>
              </IonSegmentButton>
            </IonSegment>
          </div>

          {activeTab === 'pases' ? (
            <>
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderLeft: '4px solid var(--enapu-primary, #0c66e4)',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  marginBottom: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#0f172a' }}>
                    {tr('Pases de Visita Autorizados con QR Digital')}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {tr('Descarga el pase oficial con sello criptográfico para entregarlo a tu personal o visitante antes de ingresar al puerto.')}
                  </div>
                </div>
              </div>

              {loadingPases ? (
                <div style={{ textAlign: 'center', padding: '40px 16px' }}>
                  <IonSpinner name="crescent" color="primary" />
                </div>
              ) : misPasesVisita.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '44px 20px',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    color: '#64748b',
                  }}
                >
                  <IonIcon icon={qrCodeOutline} style={{ fontSize: '28px', color: '#94a3b8' }} />
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', marginTop: '6px' }}>
                    {tr('Sin pases de visita emitidos todavía')}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '4px' }}>
                    {tr('Cuando ENAPU emita un pase dirigido a tu empresa o flota, aparecerá aquí listo para descargar.')}
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {misPasesVisita.map((vis) => {
                    const epLower = String(vis.estado_pase || '').toLowerCase();
                    const isRejected = epLower.includes('rechazado') || epLower.includes('cancelado') || epLower.includes('anulado');
                    const isUsed = Boolean(vis.fecha_uso_qr || epLower.includes('usado'));
                    const isClosed = Boolean(vis.fecha_salida);
                    const statusColor = isRejected ? '#dc2626' : isUsed ? '#d97706' : isClosed ? '#64748b' : '#059669';
                    return (
                      <div
                        key={vis.id_visita}
                        style={{
                          background: '#ffffff',
                          border: '1px solid #e2e8f0',
                          borderLeft: `4px solid ${statusColor}`,
                          borderRadius: '12px',
                          padding: '14px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                          <div>
                            <div style={{ fontSize: '0.94rem', fontWeight: 800, color: '#0f172a' }}>
                              {vis.nombres_apellidos}
                            </div>
                            <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '2px' }}>
                              Doc: {vis.documento_identidad} &bull; {vis.tipo_visitante} &bull; Pase {vis.numero_pase || 'S/N'}
                            </div>
                          </div>
                          <span
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: 800,
                              color: statusColor,
                            }}
                          >
                            {vis.estado_pase}
                          </span>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '6px', fontSize: '0.76rem', color: '#475569' }}>
                          <span><strong>Terminal:</strong> {vis.terminal_nombre || 'ENAPU'}</span>
                          <span><strong>Puerta:</strong> {vis.puerta_acceso}</span>
                          <span><strong>Área:</strong> {vis.area_visitada}</span>
                          {(vis.empresa_destino || vis.empresa_procedencia) && (
                            <span><strong>Empresa:</strong> {vis.empresa_destino || vis.empresa_procedencia}</span>
                          )}
                          {vis.flota_destino && (
                            <span><strong>Flota:</strong> {vis.flota_destino}</span>
                          )}
                          {vis.fecha_uso_qr && (
                            <span><strong>Ingreso QR:</strong> {formatLogShortDate(vis.fecha_uso_qr)}</span>
                          )}
                        </div>

                        {!isRejected && (
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid #f1f5f9' }}>
                            <button
                              type="button"
                              onClick={() => void abrirPaseQrModal(vis)}
                              style={{
                                background: '#ffffff',
                                border: '1px solid #cbd5e1',
                                color: '#334155',
                                borderRadius: '8px',
                                padding: '7px 12px',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                              }}
                            >
                              <IonIcon icon={qrCodeOutline} />
                              <span>{tr('Ver QR')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void downloadVisitPassCard(vis)}
                              style={{
                                background: 'var(--enapu-primary, #0c66e4)',
                                border: '1px solid var(--enapu-primary, #0c66e4)',
                                color: '#ffffff',
                                borderRadius: '8px',
                                padding: '7px 12px',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                              }}
                            >
                              <IonIcon icon={downloadOutline} />
                              <span>{tr('Descargar Pase QR')}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : activeTab === 'log' ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <IonSearchbar
                    value={logSearch}
                    onIonInput={(e) => setLogSearch(e.detail.value || '')}
                    placeholder={tr("Buscar movimiento, usuario o módulo...")}
                    style={{ '--background': '#ffffff', '--border-radius': '10px', padding: 0 } as React.CSSProperties}
                  />
                </div>
                <div
                  style={{
                    flexShrink: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: '#ffffff',
                    border: accionFilter !== 'TODOS' ? '1.5px solid #0c66e4' : '1px solid #e2e8f0',
                    borderRadius: '10px',
                    padding: '0 10px',
                    height: '40px',
                  }}
                >
                  <IonIcon
                    icon={funnelOutline}
                    style={{
                      fontSize: '15px',
                      color: accionFilter !== 'TODOS' ? '#0c66e4' : '#64748b',
                      flexShrink: 0,
                    }}
                  />
                  <IonSelect
                    interface="popover"
                    value={accionFilter}
                    onIonChange={(e) => setAccionFilter(e.detail.value || 'TODOS')}
                    aria-label={tr("Filtrar por acción")}
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: accionFilter !== 'TODOS' ? '#0c66e4' : '#334155',
                      '--padding-start': '0px',
                      '--padding-end': '4px',
                      minHeight: '36px',
                    } as React.CSSProperties}
                  >
                    <IonSelectOption value="TODOS">{tr("Todos")}</IonSelectOption>
                    <IonSelectOption value="CREAR">{tr("Creaciones")}</IonSelectOption>
                    <IonSelectOption value="EDITAR">{tr("Ediciones")}</IonSelectOption>
                    <IonSelectOption value="ELIMINAR">{tr("Eliminaciones")}</IonSelectOption>
                  </IonSelect>
                </div>
              </div>

              {loadingLog ? (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                  <IonSpinner name="crescent" color="primary" />
                </div>
              ) : filteredLogs.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '44px 20px',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    color: '#64748b',
                    fontSize: '0.86rem',
                  }}
                >
                  {tr("Sin movimientos registrados todavía.")} </div>
              ) : (
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', overflow: 'hidden' }}>
                  {filteredLogs.map((log, idx) => {
                    const st = getAccionStyle(log.accion);
                    return (
                      <div
                        key={log.id_log}
                        onClick={() => void marcarLogLeida(log)}
                        style={{
                          padding: '12px 14px',
                          borderBottom: idx < filteredLogs.length - 1 ? '1px solid #f1f5f9' : 'none',
                          background: log.leida ? '#ffffff' : '#f8fbff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
                          <div
                            style={{
                              width: '34px',
                              height: '34px',
                              borderRadius: '9px',
                              background: st.bg,
                              color: st.color,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '18px',
                              flexShrink: 0,
                            }}
                          >
                            <IonIcon icon={st.icon} />
                          </div>

                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div
                              style={{
                                fontSize: '0.88rem',
                                fontWeight: log.leida ? 600 : 700,
                                color: '#0f172a',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {log.titulo}
                            </div>
                            <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '2px' }}>
                              {log.usuario_nombre || 'Sistema'} &bull; {log.modulo}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px', flexShrink: 0 }}>
                          <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                            {formatLogShortDate(log.fecha_registro)}
                          </span>
                          <span
                            style={{
                              fontSize: '0.66rem',
                              fontWeight: 700,
                              color: st.color,
                              background: st.bg,
                              borderRadius: '999px',
                              padding: '1px 8px',
                            }}
                          >
                            {st.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '12px' }}>
                <IonSegment
                  value={filterTab}
                  onIonChange={(e) => setFilterTab((e.detail.value as 'todas' | 'no_leidas') || 'todas')}
                  style={{ '--background': '#e2e8f0', borderRadius: '10px', flex: 1 } as React.CSSProperties}
                >
                  <IonSegmentButton value="todas">
                    <IonLabel>{tr("Todas (")}{llegadas.length})</IonLabel>
                  </IonSegmentButton>
                  <IonSegmentButton value="no_leidas">
                    <IonLabel>{tr("Sin leer (")}{unreadCount})</IonLabel>
                  </IonSegmentButton>
                </IonSegment>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={marcarTodasLeidas}
                    title={tr("Marcar todas leídas")}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '9px',
                      border: '1px solid #bfdbfe',
                      background: '#eff6ff',
                      color: '#0c66e4',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    <IonIcon icon={checkmarkDoneOutline} style={{ fontSize: '18px' }} />
                  </button>
                )}
              </div>

              {visibleLlegadas.length === 0 ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '44px 20px',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    color: '#64748b',
                  }}
                >
                  <IonIcon icon={notificationsOutline} style={{ fontSize: '28px', color: '#94a3b8' }} />
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', marginTop: '6px' }}>
                    {filterTab === 'no_leidas'
                      ? 'No tienes notificaciones pendientes'
                      : 'Sin notificaciones de llegada todavía'}
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {visibleLlegadas.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => abrirRecorrido(item)}
                      style={{
                        background: '#ffffff',
                        border: '1px solid #e2e8f0',
                        borderLeft: item.leida ? '1px solid #e2e8f0' : '4px solid #0c66e4',
                        borderRadius: '12px',
                        padding: '12px 14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        flexWrap: 'wrap',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '220px' }}>
                        <div
                          style={{
                            width: '36px',
                            height: '36px',
                            borderRadius: '9px',
                            background: item.leida ? '#f8fafc' : '#eff6ff',
                            color: item.leida ? '#64748b' : '#0c66e4',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '18px',
                            flexShrink: 0,
                          }}
                        >
                          <IonIcon icon={boatOutline} />
                        </div>

                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a' }}>
                            {item.flotaNombre} ({item.naveNombre}) llegó a {item.puertoDestino}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '3px', fontSize: '0.74rem', color: '#64748b' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                              <IonIcon icon={locationOutline} style={{ color: '#0c66e4' }} />
                              {item.puertoOrigen} &rarr; {item.puertoDestino}
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                              <IonIcon icon={timeOutline} />
                              {item.fechaHoraLlegada}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          abrirRecorrido(item);
                        }}
                        style={{
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          color: '#0c66e4',
                          background: '#eff6ff',
                          border: '1px solid #bfdbfe',
                          borderRadius: '8px',
                          padding: '6px 12px',
                          cursor: 'pointer',
                        }}
                      >
                        {tr("Ver Recorrido")} </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* MODAL QR DEL PASE DE VISITA */}
        <IonModal
          isOpen={Boolean(selectedPase)}
          onDidDismiss={() => setSelectedPase(null)}
          initialBreakpoint={0.78}
          breakpoints={[0, 0.78, 0.95]}
          style={{ '--border-radius': '18px' }}
        >
          {selectedPase && (
            <div style={{ padding: '20px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9', marginBottom: '14px' }}>
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--enapu-primary, #0c66e4)', textTransform: 'uppercase' }}>
                    {selectedPase.codigo_visita} &bull; {selectedPase.numero_pase || 'PASE ACTIVO'}
                  </div>
                  <div style={{ fontSize: '1.02rem', fontWeight: 800, color: '#0f172a' }}>
                    {selectedPase.nombres_apellidos}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPase(null)}
                  style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                  aria-label={tr('Cerrar')}
                >
                  <IonIcon icon={closeOutline} style={{ fontSize: '18px' }} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '14px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', marginBottom: '14px' }}>
                {selectedPaseQrImg ? (
                  <img src={selectedPaseQrImg} alt="QR Pase de Visita" style={{ width: '210px', height: '210px', borderRadius: '8px', background: '#ffffff', padding: '8px', border: '1px solid #cbd5e1' }} />
                ) : (
                  <IonSpinner name="crescent" />
                )}
                <div style={{ marginTop: '10px', fontSize: '0.74rem', fontWeight: 700, color: '#047857', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <IonIcon icon={shieldCheckmarkOutline} />
                  <span>Sello Digital: {selectedPase.qr_token || 'ENAPU-VERIFICADO'}</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.8rem', color: '#334155', marginBottom: '16px' }}>
                <div><strong>Documento:</strong> {selectedPase.documento_identidad}</div>
                <div><strong>Puerta:</strong> {selectedPase.puerta_acceso}</div>
                <div><strong>Área:</strong> {selectedPase.area_visitada}</div>
                <div><strong>Estado:</strong> {selectedPase.estado_pase}</div>
              </div>

              <button
                type="button"
                onClick={() => void downloadVisitPassCard(selectedPase)}
                style={{
                  width: '100%',
                  background: 'var(--enapu-primary, #0c66e4)',
                  border: '1px solid var(--enapu-primary, #0c66e4)',
                  color: '#ffffff',
                  borderRadius: '10px',
                  padding: '11px 14px',
                  fontSize: '0.86rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                <IonIcon icon={downloadOutline} />
                <span>{tr('Descargar Credencial QR PNG')}</span>
              </button>
            </div>
          )}
        </IonModal>

        {/* MODAL MINIMALISTA DE DETALLE DEL MOVIMIENTO */}
        <IonModal
          isOpen={Boolean(selectedLog)}
          onDidDismiss={() => setSelectedLog(null)}
          initialBreakpoint={0.48}
          breakpoints={[0, 0.48, 0.75]}
          style={{ '--border-radius': '18px' }}
        >
          {selectedLog && (() => {
            const st = getAccionStyle(selectedLog.accion);
            return (
              <div style={{ padding: '20px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9', marginBottom: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '9px', background: st.bg, color: st.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>
                      <IonIcon icon={st.icon} />
                    </div>
                    <div>
                      <div style={{ fontSize: '0.7rem', fontWeight: 700, color: st.color, textTransform: 'uppercase' }}>
                        {st.label} &bull; {selectedLog.modulo}
                      </div>
                      <div style={{ fontSize: '0.96rem', fontWeight: 800, color: '#0f172a' }}>
                        {selectedLog.titulo}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedLog(null)}
                    style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid #e2e8f0', background: '#f8fafc', color: '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    aria-label={tr("Cerrar")}
                  >
                    <IonIcon icon={closeOutline} style={{ fontSize: '18px' }} />
                  </button>
                </div>

                {selectedLog.descripcion && (
                  <div style={{ fontSize: '0.84rem', color: '#475569', marginBottom: '14px', lineHeight: 1.45 }}>
                    {selectedLog.descripcion}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{tr("Usuario")}</div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>
                      {selectedLog.usuario_nombre || 'Sistema'}
                    </div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px' }}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>{tr("Fecha")}</div>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>
                      {formatLogShortDate(selectedLog.fecha_registro)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </IonModal>

        {/* MODAL RECORRIDO DE LA FLOTA */}
        <IonModal
          isOpen={!!selectedLlegada}
          onDidDismiss={() => setSelectedLlegada(null)}
          initialBreakpoint={0.8}
          breakpoints={[0, 0.6, 0.8, 1]}
          style={{ '--border-radius': '16px' }}
        >
          {selectedLlegada && (
            <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '14px', borderBottom: '1px solid #e2e8f0', marginBottom: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      background: '#eff6ff',
                      border: '1px solid #bfdbfe',
                      color: '#0c66e4',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '20px',
                      flexShrink: 0,
                    }}
                  >
                    <IonIcon icon={boatOutline} />
                  </div>
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 700, color: '#0f172a' }}>
                      {tr("Recorrido de")} {selectedLlegada.flotaNombre}
                    </h2>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      {selectedLlegada.naveNombre} ({selectedLlegada.imo}) &bull; {selectedLlegada.puertoDestino}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedLlegada(null)}
                  aria-label={tr("Cerrar")}
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    background: '#ffffff',
                    color: '#475569',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <IonIcon icon={closeOutline} style={{ fontSize: '20px' }} />
                </button>
              </div>

              <div
                style={{
                  background: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  marginBottom: '18px',
                  fontSize: '0.84rem',
                  color: '#0f172a',
                }}
              >
                {selectedLlegada.mensaje}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                {selectedLlegada.recorrido.map((paso, idx) => {
                  const isLast = idx === selectedLlegada.recorrido.length - 1;
                  return (
                    <div key={idx} style={{ display: 'flex', gap: '14px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div
                          style={{
                            width: '14px',
                            height: '14px',
                            borderRadius: '50%',
                            background: '#0c66e4',
                            border: '3px solid #dbeafe',
                            marginTop: '4px',
                            flexShrink: 0,
                          }}
                        />
                        {!isLast && (
                          <div style={{ width: '2px', flex: 1, minHeight: '36px', background: '#cbd5e1', margin: '4px 0' }} />
                        )}
                      </div>

                      <div style={{ paddingBottom: isLast ? '4px' : '18px', flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: '0.92rem', color: '#0f172a' }}>{paso.puerto}</strong>
                          <span
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              color: '#0c66e4',
                              background: '#eff6ff',
                              border: '1px solid #bfdbfe',
                              borderRadius: '6px',
                              padding: '2px 8px',
                            }}
                          >
                            {paso.estado}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '3px' }}>
                          {paso.fechaHora}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '3px' }}>
                          {paso.detalle}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default SolicitudesFlota;
