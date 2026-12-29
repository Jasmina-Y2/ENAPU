import React, { useEffect, useMemo, useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonModal,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import {
  boatOutline,
  closeOutline,
  downloadOutline,
  expandOutline,
  qrCodeOutline,
  shieldCheckmarkOutline,
  timeOutline,
} from 'ionicons/icons';
import QRCode from 'qrcode';
import { ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useFleet } from '../context/FleetContext';
import './Clientes.css';

interface FleetQrShip {
  key: string;
  id_nave?: number;
  id_cliente?: number;
  nombre_nave: string;
  flota_nombre: string;
  matricula: string;
  tipo_nave: string;
  bandera: string;
  trb: string;
  empresa_nombre: string;
  ruc?: string;
  estado: string;
  foto_url?: string;
}

const DEFAULT_SHIP_BG =
  'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=900&q=80';

const norm = (val?: string | number | null) =>
  String(val || '')
    .trim()
    .toLowerCase();

const cleanMatricula = (raw?: string | null, fallbackKey?: string | number): string => {
  const val = String(raw || '').trim();
  if (val) {
    if (/^dni[\s:-]+/i.test(val)) {
      const rest = val.replace(/^dni[\s:-]+/i, '').trim();
      return rest ? `IMO-${rest}` : `IMO-${fallbackKey || '0000000'}`;
    }
    if (/^mat[\s:-]+(\d+)$/i.test(val)) {
      return val.replace(/^mat[\s:-]+/i, 'IMO-');
    }
    return val;
  }
  return `IMO-${fallbackKey || '0000000'}`;
};

const QrFlota: React.FC = () => {
  const { user, empresas } = useAuth();
  const { t, tr } = useLanguage();
  const { naves: fleetNaves, getSolicitudesEnviadas } = useFleet();

  const [dbNaves, setDbNaves] = useState<any[]>([]);
  const [dbClientes, setDbClientes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedKey, setSelectedKey] = useState<string>('');
  const [qrImageUrl, setQrImageUrl] = useState<string>('');
  const [showFullscreenModal, setShowFullscreenModal] = useState(false);

  const [toastMsg, setToastMsg] = useState('');
  const [showToast, setShowToast] = useState(false);

  const notificar = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
  };

  useEffect(() => {
    let active = true;
    const cargarDatos = async () => {
      setLoading(true);
      try {
        const [navesRes, cliRes] = await Promise.all([
          fetch(ENDPOINTS.NAVE).then((r) => (r.ok ? r.json() : { data: [] })),
          fetch(ENDPOINTS.CLIENTE).then((r) => (r.ok ? r.json() : { data: [] })),
        ]);
        if (!active) return;
        setDbNaves(Array.isArray(navesRes?.data) ? navesRes.data : []);
        setDbClientes(Array.isArray(cliRes?.data) ? cliRes.data : []);
      } catch {
        if (!active) return;
        setDbNaves([]);
        setDbClientes([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    cargarDatos();
    return () => {
      active = false;
    };
  }, [user?.id_usuario, user?.empresa_nombre]);

  const userDoc = useMemo(
    () => norm(user?.dni || user?.numero_documento || user?.ruc),
    [user]
  );

  const misSolicitudes = useMemo(
    () => getSolicitudesEnviadas(user),
    [user, getSolicitudesEnviadas]
  );

  const resolveEmpresaInfo = (empresaName?: string) => {
    const target = norm(empresaName || user?.empresa_nombre);
    const dbMatch = dbClientes.find(
      (c) => norm(c.razon_social) === target || norm(c.nombre_comercial) === target
    );
    const authMatch = empresas.find(
      (e) => norm(e.razon_social) === target || norm(e.nombre_comercial) === target
    );
    return {
      id_cliente: dbMatch?.id_cliente ? Number(dbMatch.id_cliente) : undefined,
      ruc: dbMatch?.ruc || authMatch?.ruc || user?.ruc || undefined,
      razon_social:
        dbMatch?.razon_social ||
        authMatch?.razon_social ||
        empresaName ||
        user?.empresa_nombre ||
        'Sin empresa afiliada',
    };
  };

  const myShips: FleetQrShip[] = useMemo(() => {
    const list: FleetQrShip[] = [];
    const seen = new Set<string>();
    const fullName = norm(user?.nombres_apellidos);
    const username = norm(user?.nombre_usuario);
    const empName = norm(user?.empresa_nombre);

    const addShip = (ship: FleetQrShip) => {
      const dedupKey = `${norm(ship.matricula)}|${norm(ship.nombre_nave)}`;
      if (seen.has(dedupKey)) return;
      seen.add(dedupKey);
      list.push(ship);
    };

    // 1. Naves en base de datos vinculadas al documento/nombre/solicitud de la flota
    dbNaves.forEach((n) => {
      const matNorm = norm(n.matricula);
      const nameNorm = norm(n.nombre_nave);
      const cliNorm = norm(n.cliente_nombre);

      const matchesDoc = Boolean(userDoc && matNorm.includes(userDoc));
      const matchesSolicitud = misSolicitudes.some(
        (s) =>
          (s.imo && norm(s.imo) === matNorm) ||
          (s.naveNombre && norm(s.naveNombre) === nameNorm)
      );
      const matchesFleetCtx = fleetNaves.some(
        (fn) =>
          (norm(fn.propietario_usuario) === username ||
            (userDoc && norm(fn.propietario_dni) === userDoc) ||
            (fullName && norm(fn.propietario_nombre) === fullName)) &&
          (norm(fn.imo) === matNorm || norm(fn.nombre) === nameNorm)
      );
      const matchesCompanyOnlyName = Boolean(
        empName && cliNorm === empName && fullName && nameNorm.includes(fullName)
      );

      if (matchesDoc || matchesSolicitud || matchesFleetCtx || matchesCompanyOnlyName) {
        const empInfo = resolveEmpresaInfo(n.cliente_nombre || user?.empresa_nombre);
        const solMatch = misSolicitudes.find((s) => norm(s.naveNombre) === nameNorm);
        const fnMatch = fleetNaves.find(
          (fn) => norm(fn.imo) === matNorm || norm(fn.nombre) === nameNorm
        );
        addShip({
          key: `db-${n.id_nave}`,
          id_nave: Number(n.id_nave),
          id_cliente: empInfo.id_cliente || (n.id_cliente ? Number(n.id_cliente) : undefined),
          nombre_nave: n.nombre_nave || 'Nave de Flota',
          flota_nombre:
            solMatch?.flotaNombre ||
            fnMatch?.flota_nombre ||
            `Flota ${user?.nombres_apellidos || 'ENAPU'}`,
          matricula: cleanMatricula(n.matricula, n.id_nave || userDoc),
          tipo_nave: n.tipo_nave || 'Portacontenedores',
          bandera: n.bandera || 'Perú',
          trb: n.trb ? `${Number(n.trb).toLocaleString()} TRB` : '25,000 TRB',
          empresa_nombre: empInfo.razon_social,
          ruc: empInfo.ruc,
          estado: user?.estado === 'Activo' ? 'Validada' : 'Pendiente',
          foto_url: n.imagen_url || fnMatch?.imagen_url || solMatch?.imagen_url || DEFAULT_SHIP_BG,
        });
      }
    });

    // 2. Naves en FleetContext del usuario
    fleetNaves.forEach((fn) => {
      const isMine =
        (username && norm(fn.propietario_usuario) === username) ||
        (userDoc && norm(fn.propietario_dni) === userDoc) ||
        (fullName && norm(fn.propietario_nombre) === fullName);
      if (!isMine) return;
      const empInfo = resolveEmpresaInfo(fn.empresa_nombre || user?.empresa_nombre);
      addShip({
        key: `ctx-${fn.id}`,
        id_nave: fn.id,
        id_cliente: empInfo.id_cliente,
        nombre_nave: fn.nombre,
        flota_nombre: fn.flota_nombre || `Flota ${user?.nombres_apellidos || ''}`,
        matricula: cleanMatricula(fn.imo, fn.id || userDoc),
        tipo_nave: fn.tipo || 'Portacontenedores',
        bandera: fn.bandera || 'Perú',
        trb: fn.trb || '25,000 TRB',
        empresa_nombre: empInfo.razon_social,
        ruc: empInfo.ruc,
        estado:
          fn.estado === 'Rechazada'
            ? 'Rechazada'
            : fn.estado === 'Pendiente de Aprobación'
              ? 'Pendiente'
              : 'Validada',
        foto_url: fn.imagen_url || DEFAULT_SHIP_BG,
      });
    });

    // 3. Solicitudes enviadas por la flota
    misSolicitudes.forEach((s) => {
      const empInfo = resolveEmpresaInfo(s.empresaNombre);
      addShip({
        key: `sol-${s.id}`,
        id_nave: s.naveId,
        id_cliente: empInfo.id_cliente,
        nombre_nave: s.naveNombre || `Nave de ${user?.nombres_apellidos || 'Flota'}`,
        flota_nombre: s.flotaNombre || `Flota ${user?.nombres_apellidos || ''}`,
        matricula: cleanMatricula(s.imo, s.id || userDoc),
        tipo_nave: s.tipo || 'Portacontenedores',
        bandera: s.bandera || 'Perú',
        trb: s.trb || '25,000 TRB',
        empresa_nombre: empInfo.razon_social,
        ruc: empInfo.ruc,
        estado: s.estado === 'Aceptada' ? 'Validada' : s.estado,
        foto_url: s.imagen_url || DEFAULT_SHIP_BG,
      });
    });

    // 4. Respaldo con los datos de perfil de la cuenta Flota si aún no registra nave
    if (list.length === 0 && user) {
      const empInfo = resolveEmpresaInfo(user.empresa_nombre);
      addShip({
        key: `user-${user.id_usuario}`,
        id_cliente: empInfo.id_cliente,
        nombre_nave: user.nombres_apellidos || user.nombre_usuario,
        flota_nombre: `Flota ${user.nombres_apellidos || user.nombre_usuario}`,
        matricula: cleanMatricula(
          user.dni || user.numero_documento
            ? `IMO-${String(user.dni || user.numero_documento).replace(/\D/g, '')}`
            : `IMO-${user.id_usuario}`,
          user.id_usuario
        ),
        tipo_nave: 'Flota / Armador',
        bandera: 'Perú',
        trb: '25,000 TRB',
        empresa_nombre: empInfo.razon_social,
        ruc: empInfo.ruc,
        estado: user.estado === 'Activo' && user.activado_por_enapu ? 'Validada' : 'Pendiente',
        foto_url: user.foto_url || DEFAULT_SHIP_BG,
      });
    }

    return list;
  }, [dbNaves, dbClientes, fleetNaves, misSolicitudes, user, userDoc, empresas]);

  useEffect(() => {
    if (myShips.length > 0 && !myShips.some((s) => s.key === selectedKey)) {
      setSelectedKey(myShips[0].key);
    }
  }, [myShips, selectedKey]);

  const activeShip = useMemo(
    () => myShips.find((s) => s.key === selectedKey) || myShips[0] || null,
    [myShips, selectedKey]
  );

  useEffect(() => {
    if (!activeShip?.matricula) {
      setQrImageUrl('');
      return;
    }
    let active = true;

    const matriculaImo = String(activeShip.matricula).trim();

    QRCode.toDataURL(matriculaImo, {
      width: 640,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrImageUrl(url);
      })
      .catch(() => {
        if (active) setQrImageUrl('');
      });

    return () => {
      active = false;
    };
  }, [activeShip?.matricula]);

  const handleDescargarQR = () => {
    if (!qrImageUrl || !activeShip) return;
    const a = document.createElement('a');
    a.href = qrImageUrl;
    a.download = `QR_${activeShip.matricula.replace(/\s+/g, '_')}.png`;
    a.click();
    notificar(tr("Imagen QR descargada"));
  };

  const isValidated =
    activeShip?.estado === 'Validada' ||
    (user?.estado === 'Activo' && user?.activado_por_enapu === true);

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar style={{ '--background': '#ffffff', '--border-bottom': '1px solid #e2e8f0' } as React.CSSProperties}>
          <IonButtons slot="start">
            <IonMenuButton color="primary" />
          </IonButtons>
          <IonTitle style={{ fontWeight: 700, color: '#0f172a', fontSize: '1.02rem' }}>
            {t('Mi Código QR', 'My QR Code')}
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen style={{ '--background': '#f8fafc' } as React.CSSProperties}>
        <div style={{ maxWidth: '680px', width: '100%', margin: '0 auto', padding: '18px 14px 36px' }}>
          {/* Selector de nave si la flota tiene más de una */}
          {myShips.length > 1 && (
            <div style={{ marginBottom: '12px' }}>
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: '#64748b',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  marginBottom: '6px',
                }}
              >
                {tr("Seleccionar embarcación (")}{myShips.length})
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {myShips.map((ship) => {
                  const selected = ship.key === activeShip?.key;
                  return (
                    <button
                      key={ship.key}
                      type="button"
                      onClick={() => setSelectedKey(ship.key)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '7px 12px',
                        borderRadius: '999px',
                        border: selected ? '1.5px solid #0c66e4' : '1px solid #cbd5e1',
                        background: selected ? '#eff6ff' : '#ffffff',
                        color: selected ? '#0c66e4' : '#334155',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <IonIcon icon={boatOutline} style={{ fontSize: '14px' }} />
                      <span>{ship.nombre_nave}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tarjeta estilo Ficha de Nave (idéntica a la vista de detalle) */}
          <div
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '14px',
              padding: '20px 18px',
              boxShadow: '0 4px 18px rgba(15, 23, 42, 0.04)',
            }}
          >
            {/* Cabecera */}
            <div style={{ marginBottom: '14px' }}>
              <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.25 }}>
                {activeShip?.nombre_nave || user?.nombres_apellidos || 'Flota'}
              </h2>
              <p style={{ margin: '3px 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                {activeShip?.empresa_nombre || user?.empresa_nombre || 'Sin empresa'} &bull; Matrícula {activeShip?.matricula || '-'}
              </p>
            </div>

            {/* 1. Estado de Validación */}
            <div className="pm-validation-switch-card" style={{ marginBottom: '14px' }}>
              <div className="pm-switch-info">
                <span className="pm-switch-title">{tr("Estado de Validación")}</span>
                <span className={`pm-switch-status-text ${isValidated ? 'validada' : 'pendiente'}`}>
                  <IonIcon icon={isValidated ? shieldCheckmarkOutline : timeOutline} />
                  <span>{isValidated ? tr("Nave Validada") : tr("Pendiente de Validación")}</span>
                </span>
              </div>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: isValidated ? '#059669' : '#d97706',
                }}
              >
                {isValidated ? 'Activa' : activeShip?.estado || 'Pendiente'}
              </span>
            </div>

            {/* 2. BANNER CON FONDO EN BLUR Y QR GRANDE EN EL CENTRO */}
            <div
              className="pm-min-photo-blur-banner"
              onClick={() => qrImageUrl && setShowFullscreenModal(true)}
              title={tr("Tocar para ampliar QR")}
              style={{ height: '320px', cursor: qrImageUrl ? 'pointer' : 'default' }}
            >
              <img
                src={activeShip?.foto_url || DEFAULT_SHIP_BG}
                alt={activeShip?.nombre_nave || 'Nave'}
                className="pm-min-photo-blur-bg"
              />
              <div className="pm-min-photo-blur-overlay" />

              <div className="pm-min-qr-center-box" style={{ padding: '14px 16px 12px' }}>
                {loading && !qrImageUrl ? (
                  <div className="pm-min-qr-placeholder" style={{ width: '220px', height: '220px' }}>
                    <IonSpinner name="crescent" style={{ color: '#0c66e4' }} />
                    <span>{tr("Generando QR...")}</span>
                  </div>
                ) : qrImageUrl ? (
                  <img
                    src={qrImageUrl}
                    alt={`QR ${activeShip?.nombre_nave || 'Flota'}`}
                    className="pm-min-qr-img"
                    style={{ width: '220px', height: '220px' }}
                  />
                ) : (
                  <div className="pm-min-qr-placeholder" style={{ width: '220px', height: '220px' }}>
                    <IonIcon icon={qrCodeOutline} />
                    <span>{tr("No disponible")}</span>
                  </div>
                )}
                <div className="pm-min-qr-caption" style={{ fontSize: '0.84rem' }}>
                  <IonIcon icon={qrCodeOutline} />
                  <span>{activeShip?.matricula || 'Sin matrícula'}</span>
                </div>
              </div>
            </div>

            {/* 3. Ficha técnica en filas limpias */}
            {activeShip && (
              <div className="pm-min-specs-list">
                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Tipo de Nave")}</span>
                  <span className="pm-min-spec-val highlight">{activeShip.tipo_nave}</span>
                </div>

                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Bandera de Registro")}</span>
                  <span className="pm-min-spec-val">{activeShip.bandera}</span>
                </div>

                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Capacidad de Carga")}</span>
                  <span className="pm-min-spec-val highlight">{activeShip.trb}</span>
                </div>

                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Empresa Naviera")}</span>
                  <span className="pm-min-spec-val highlight">
                    {activeShip.empresa_nombre}
                    {activeShip.ruc ? ` • RUC ${activeShip.ruc}` : ''}
                  </span>
                </div>

                <div className="pm-min-spec-row">
                  <span className="pm-min-spec-label">{tr("Responsable de Flota")}</span>
                  <span className="pm-min-spec-val">{user?.nombres_apellidos || '-'}</span>
                </div>
              </div>
            )}

            {/* 4. Botones de acción rápida */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setShowFullscreenModal(true)}
                disabled={!qrImageUrl}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: 'none',
                  background: '#0c66e4',
                  color: '#ffffff',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <IonIcon icon={expandOutline} style={{ fontSize: '16px' }} />
                <span>{tr("Ampliar QR")}</span>
              </button>

              <button
                type="button"
                onClick={handleDescargarQR}
                disabled={!qrImageUrl}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  color: '#0f172a',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <IonIcon icon={downloadOutline} style={{ fontSize: '16px' }} />
                <span>{tr("Descargar")}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal pantalla completa para escanear fácilmente */}
        <IonModal isOpen={showFullscreenModal} onDidDismiss={() => setShowFullscreenModal(false)}>
          <div
            style={{
              height: '100%',
              background: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
              position: 'relative',
              textAlign: 'center',
            }}
          >
            <button
              type="button"
              onClick={() => setShowFullscreenModal(false)}
              style={{
                position: 'absolute',
                top: '18px',
                right: '18px',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
                color: '#0f172a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '22px',
                cursor: 'pointer',
              }}
              title={tr("Cerrar")}
            >
              <IonIcon icon={closeOutline} />
            </button>

            <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '4px' }}>
              {activeShip?.nombre_nave}
            </div>
            <div style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '20px' }}>
              {activeShip?.matricula} • {activeShip?.empresa_nombre}
            </div>

            {qrImageUrl && (
              <div
                style={{
                  padding: '20px',
                  border: '2px solid #e2e8f0',
                  borderRadius: '22px',
                  background: '#ffffff',
                }}
              >
                <img
                  src={qrImageUrl}
                  alt="QR Ampliado"
                  style={{ width: 'min(88vw, 70vh, 560px)', height: 'min(88vw, 70vh, 560px)', display: 'block' }}
                />
              </div>
            )}

            <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '18px' }}>
              {tr("Acerca este código al lector QR de ENAPU")} </div>
          </div>
        </IonModal>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMsg}
          duration={2400}
          position="bottom"
        />
      </IonContent>
    </IonPage>
  );
};

export default QrFlota;
