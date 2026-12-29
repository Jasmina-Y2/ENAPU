import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonModal,
  IonPage,
  IonSearchbar,
  IonSpinner,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/react';
import {
  addOutline,
  boatOutline,
  businessOutline,
  calendarOutline,
  checkmarkCircleOutline,
  closeOutline,
  compassOutline,
  flagOutline,
  locationOutline,
  mapOutline,
  navigateOutline,
  refreshOutline,
  timeOutline,
  trashOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useFleet } from '../context/FleetContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

interface DbClienteRow {
  id_cliente: number;
  ruc?: string;
  razon_social: string;
  pais?: string;
  tipo?: string;
  estado?: string;
  foto_url?: string;
}

interface DbNaveRow {
  id_nave: number;
  id_cliente?: number | null;
  cliente_nombre?: string;
  nombre_nave: string;
  matricula: string;
  tipo_nave: string;
  trb: string | number;
  bandera: string;
  imagen_url?: string;
  estado_validacion?: string;
  fecha_llegada?: string;
}

interface RutaEscalaRow {
  id_ruta: number;
  id_cliente: number | null;
  id_nave: number | null;
  nombre_nave?: string;
  matricula?: string;
  tipo_nave?: string;
  bandera?: string;
  cliente_nombre?: string;
  orden_escala: number;
  puerto_nombre: string;
  pais: string;
  codigo_puerto?: string;
  estado_escala: string;
  fecha_arribo?: string;
  fecha_zarpe?: string | null;
  dias_travesia: number;
  distancia_nm: number;
  actividad?: string;
}

interface NaveConEmpresa {
  id_nave: number;
  id_cliente: number | null;
  nombre_nave: string;
  matricula: string;
  tipo_nave: string;
  bandera: string;
  trb: string;
  estado_validacion: string;
  imagen_url?: string;
  empresa_nombre: string;
  empresa_ruc?: string;
  empresa_pais?: string;
  empresa_estado?: string;
  flota_nombre?: string;
  escalasCount: number;
  corredorResumen: string;
  ultimoPuerto: string;
}

const DEFAULT_SHIP_IMG =
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80';

const normText = (v?: string | null): string => (v || '').trim().toLowerCase();

const formatFecha = (iso?: string | null): string => {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso).slice(0, 16).replace('T', ' ');
  return d.toLocaleString('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

const calcEstadia = (arribo?: string | null, zarpe?: string | null): string | null => {
  if (!arribo || !zarpe) return null;
  const tA = new Date(arribo).getTime();
  const tZ = new Date(zarpe).getTime();
  if (isNaN(tA) || isNaN(tZ) || tZ <= tA) return null;
  const totalHoras = Math.round((tZ - tA) / (1000 * 60 * 60));
  if (totalHoras < 24) return `${totalHoras} h en puerto`;
  const dias = Math.floor(totalHoras / 24);
  const horas = totalHoras % 24;
  return horas > 0 ? `${dias} d ${horas} h en puerto` : `${dias} d en puerto`;
};

const RutasFlotas: React.FC = () => {
  const { user, empresas } = useAuth();
  const { naves: fleetNaves, getSolicitudesEnviadas, refreshFleetsFromDB } = useFleet();
  const { t } = useLanguage();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const isEmpresaAccount =
    user?.rol === 'Empresa' || user?.tipo_cuenta === 'empresa' || user?.tipo_persona === 'JURIDICA';
  const isFlotaAccount =
    !isEmpresaAccount &&
    (user?.rol === 'Flota' ||
      user?.rol === 'Armador' ||
      user?.tipo_cuenta === 'persona' ||
      user?.tipo_persona === 'NATURAL');
  const isAdminOrStaff = !isEmpresaAccount && !isFlotaAccount;

  const [loading, setLoading] = useState<boolean>(true);
  const [dbClientes, setDbClientes] = useState<DbClienteRow[]>([]);
  const [dbNaves, setDbNaves] = useState<DbNaveRow[]>([]);
  const [allRutas, setAllRutas] = useState<RutaEscalaRow[]>([]);

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [empresaFiltro, setEmpresaFiltro] = useState<string>('todas');

  const [selectedNave, setSelectedNave] = useState<NaveConEmpresa | null>(null);
  const [showRutaModal, setShowRutaModal] = useState<boolean>(false);
  const [showAddEscala, setShowAddEscala] = useState<boolean>(false);
  const [savingEscala, setSavingEscala] = useState<boolean>(false);
  const [escalaForm, setEscalaForm] = useState({
    puerto_nombre: '',
    pais: '',
    codigo_puerto: '',
    fecha_arribo: '',
    fecha_zarpe: '',
    dias_travesia: '3',
    distancia_nm: '650',
    estado_escala: 'Escala Completada',
    actividad: '',
  });

  const [toastMsg, setToastMsg] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMsg(msg);
    setShowToast(true);
  };

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const [cliRes, navRes, rutRes] = await Promise.all([
        fetch(ENDPOINTS.CLIENTE).then((r) => r.json()).catch(() => ({})),
        fetch(ENDPOINTS.NAVE).then((r) => r.json()).catch(() => ({})),
        fetch(ENDPOINTS.RUTA_NAVE).then((r) => r.json()).catch(() => ({})),
      ]);

      if (cliRes?.success && Array.isArray(cliRes.data)) {
        setDbClientes(cliRes.data);
      }
      if (navRes?.success && Array.isArray(navRes.data)) {
        setDbNaves(navRes.data);
      }
      if (rutRes?.success && Array.isArray(rutRes.data)) {
        setAllRutas(rutRes.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refreshFleetsFromDB();
    void cargarDatos();
  }, [user?.id_usuario]);

  // Agrupar rutas por id_nave
  const rutasByNave = useMemo(() => {
    const map = new Map<number, RutaEscalaRow[]>();
    allRutas.forEach((row) => {
      if (!row.id_nave) return;
      const key = Number(row.id_nave);
      const list = map.get(key) || [];
      list.push(row);
      map.set(key, list);
    });
    map.forEach((list) => list.sort((a, b) => a.orden_escala - b.orden_escala));
    return map;
  }, [allRutas]);

  // Catálogo unificado de naves con su empresa y resumen de recorrido
  const catalogoNaves = useMemo<NaveConEmpresa[]>(() => {
    const cliById = new Map<number, DbClienteRow>();
    const cliByName = new Map<string, DbClienteRow>();
    dbClientes.forEach((c) => {
      cliById.set(Number(c.id_cliente), c);
      if (c.razon_social) cliByName.set(normText(c.razon_social), c);
    });

    const fleetByNaveId = new Map<number, (typeof fleetNaves)[number]>();
    const fleetByImo = new Map<string, (typeof fleetNaves)[number]>();
    fleetNaves.forEach((fn) => {
      if (fn.id) fleetByNaveId.set(Number(fn.id), fn);
      if (fn.imo) fleetByImo.set(normText(fn.imo), fn);
    });

    return dbNaves.map((n) => {
      const idNave = Number(n.id_nave);
      const fn = fleetByNaveId.get(idNave) || fleetByImo.get(normText(n.matricula));
      const cli =
        (n.id_cliente ? cliById.get(Number(n.id_cliente)) : undefined) ||
        cliByName.get(normText(n.cliente_nombre || fn?.empresa_nombre));

      const stops = rutasByNave.get(idNave) || [];
      const countries = stops
        .map((s) => s.pais)
        .filter((p, idx, arr) => Boolean(p) && arr.indexOf(p) === idx);
      const lastStop = stops.length > 0 ? stops[stops.length - 1] : undefined;

      const trbText =
        typeof n.trb === 'number' || /^\d+$/.test(String(n.trb || '').trim())
          ? `${Number(n.trb).toLocaleString()} TRB`
          : String(n.trb || '25,000 TRB');

      return {
        id_nave: idNave,
        id_cliente: n.id_cliente ? Number(n.id_cliente) : cli ? Number(cli.id_cliente) : null,
        nombre_nave: n.nombre_nave,
        matricula: n.matricula,
        tipo_nave: n.tipo_nave || 'Portacontenedores',
        bandera: n.bandera || 'Perú',
        trb: trbText,
        estado_validacion: n.estado_validacion || 'Validada',
        imagen_url: n.imagen_url || fn?.imagen_url || undefined,
        empresa_nombre:
          cli?.razon_social ||
          n.cliente_nombre ||
          fn?.empresa_nombre ||
          'Naviera Asociada ENAPU',
        empresa_ruc: cli?.ruc,
        empresa_pais: cli?.pais,
        empresa_estado: cli?.estado,
        flota_nombre: fn?.flota_nombre || n.nombre_nave,
        escalasCount: stops.length,
        corredorResumen: countries.join(' -> '),
        ultimoPuerto: lastStop ? `${lastStop.puerto_nombre} (${lastStop.pais})` : '-',
      };
    });
  }, [dbNaves, dbClientes, fleetNaves, rutasByNave]);

  // Solicitudes enviadas por el usuario Flota (para resolver su empresa y su nave)
  const solicitudesFlotaUsuario = useMemo(
    () => (isFlotaAccount ? getSolicitudesEnviadas(user) : []),
    [isFlotaAccount, getSolicitudesEnviadas, user]
  );

  // Datos de la Empresa para Empresa o Flota
  const empresaVinculada = useMemo(() => {
    if (isAdminOrStaff) return null;

    if (isEmpresaAccount) {
      const aliases = [
        user?.empresa_nombre,
        user?.razon_social,
        user?.nombres_apellidos,
        user?.nombre_comercial,
      ]
        .map(normText)
        .filter(Boolean);

      const cliMatch = dbClientes.find((c) => aliases.includes(normText(c.razon_social)));
      return {
        razon_social:
          cliMatch?.razon_social ||
          user?.empresa_nombre ||
          user?.razon_social ||
          user?.nombres_apellidos ||
          'Mi Empresa Naviera',
        ruc: cliMatch?.ruc || user?.ruc || '-',
        pais: cliMatch?.pais || user?.terminal_nombre || 'Perú',
        estado: cliMatch?.estado || user?.estado || 'Activo',
        afiliacion: user?.activado_por_enapu ? 'Empresa Validada por ENAPU' : user?.verificacion_estado || 'Activa',
      };
    }

    // Cuenta de Flota / Armador
    const ultimaSol = solicitudesFlotaUsuario[0];
    const empName = user?.empresa_nombre || ultimaSol?.empresaNombre || '';
    const empId = user?.empresa_id || ultimaSol?.empresaId || '';

    const empAuth = empresas.find(
      (e) =>
        (empId && e.id === empId) ||
        (empName && normText(e.razon_social) === normText(empName))
    );
    const cliMatch = dbClientes.find(
      (c) => empName && (normText(c.razon_social) === normText(empName) || normText(c.razon_social).includes(normText(empName)))
    );

    if (!empName && !empAuth && !cliMatch) {
      return null;
    }

    return {
      razon_social: cliMatch?.razon_social || empAuth?.razon_social || empName,
      ruc: cliMatch?.ruc || empAuth?.ruc || '-',
      pais: cliMatch?.pais || empAuth?.terminal_nombre || 'Perú',
      estado: cliMatch?.estado || (ultimaSol?.estado === 'Aceptada' ? 'Afiliado' : ultimaSol?.estado || 'Activa'),
      afiliacion:
        ultimaSol?.estado === 'Aceptada' || user?.activado_por_enapu
          ? 'Flota Afiliada y Activa'
          : ultimaSol?.estado === 'Pendiente'
            ? 'Solicitud en revisión por la empresa'
            : ultimaSol?.estado === 'Rechazada'
              ? 'Solicitud rechazada por la empresa'
              : 'Empresa vinculada',
    };
  }, [isAdminOrStaff, isEmpresaAccount, user, dbClientes, empresas, solicitudesFlotaUsuario]);

  // Naves visibles según el rol conectado
  const navesVisibles = useMemo(() => {
    if (isAdminOrStaff) {
      return catalogoNaves.filter((n) => {
        if (empresaFiltro !== 'todas' && normText(n.empresa_nombre) !== normText(empresaFiltro)) {
          return false;
        }
        if (!searchTerm.trim()) return true;
        const q = normText(searchTerm);
        return (
          normText(n.nombre_nave).includes(q) ||
          normText(n.matricula).includes(q) ||
          normText(n.empresa_nombre).includes(q) ||
          normText(n.corredorResumen).includes(q) ||
          normText(n.ultimoPuerto).includes(q)
        );
      });
    }

    if (isEmpresaAccount) {
      const aliases = [
        user?.empresa_nombre,
        user?.razon_social,
        user?.nombres_apellidos,
        user?.nombre_comercial,
        empresaVinculada?.razon_social,
      ]
        .map(normText)
        .filter(Boolean);

      const fleetIdsEmpresa = new Set(
        fleetNaves
          .filter(
            (fn) =>
              (user?.empresa_id && fn.empresa_id === user.empresa_id) ||
              aliases.includes(normText(fn.empresa_nombre))
          )
          .map((fn) => Number(fn.id))
      );

      const fleetImosEmpresa = new Set(
        fleetNaves
          .filter(
            (fn) =>
              (user?.empresa_id && fn.empresa_id === user.empresa_id) ||
              aliases.includes(normText(fn.empresa_nombre))
          )
          .map((fn) => normText(fn.imo))
      );

      return catalogoNaves.filter((n) => {
        const matchEmp =
          fleetIdsEmpresa.has(n.id_nave) ||
          fleetImosEmpresa.has(normText(n.matricula)) ||
          aliases.includes(normText(n.empresa_nombre));
        if (!matchEmp) return false;
        if (!searchTerm.trim()) return true;
        const q = normText(searchTerm);
        return (
          normText(n.nombre_nave).includes(q) ||
          normText(n.matricula).includes(q) ||
          normText(n.corredorResumen).includes(q)
        );
      });
    }

    // Cuenta Flota: sus propias naves vinculadas
    const myAliases = [user?.nombre_usuario, user?.nombres_apellidos, user?.dni, user?.numero_documento]
      .map(normText)
      .filter(Boolean);

    const myFleetIds = new Set<number>();
    const myImos = new Set<string>();
    const myNames = new Set<string>();

    fleetNaves.forEach((fn) => {
      const own =
        (user?.nombre_usuario && normText(fn.propietario_usuario) === normText(user.nombre_usuario)) ||
        (user?.dni && normText(fn.propietario_dni) === normText(user.dni));
      if (own) {
        if (fn.id) myFleetIds.add(Number(fn.id));
        if (fn.imo) myImos.add(normText(fn.imo));
        if (fn.nombre) myNames.add(normText(fn.nombre));
      }
    });

    solicitudesFlotaUsuario.forEach((s) => {
      if (s.naveId) myFleetIds.add(Number(s.naveId));
      if (s.imo) myImos.add(normText(s.imo));
      if (s.naveNombre) myNames.add(normText(s.naveNombre));
    });

    return catalogoNaves.filter((n) => {
      const matchSelf =
        myFleetIds.has(n.id_nave) ||
        myImos.has(normText(n.matricula)) ||
        myNames.has(normText(n.nombre_nave)) ||
        (user?.dni && normText(n.matricula).includes(normText(user.dni))) ||
        myAliases.some((a) => normText(n.flota_nombre) === a);
      if (!matchSelf) return false;
      if (!searchTerm.trim()) return true;
      const q = normText(searchTerm);
      return normText(n.nombre_nave).includes(q) || normText(n.matricula).includes(q);
    });
  }, [
    isAdminOrStaff,
    isEmpresaAccount,
    catalogoNaves,
    empresaFiltro,
    searchTerm,
    user,
    empresaVinculada,
    fleetNaves,
    solicitudesFlotaUsuario,
  ]);

  const empresasUnicas = useMemo(() => {
    const names = Array.from(new Set(catalogoNaves.map((n) => n.empresa_nombre).filter(Boolean)));
    return names.sort((a, b) => a.localeCompare(b));
  }, [catalogoNaves]);

  const abrirRecorrido = (nave: NaveConEmpresa) => {
    setSelectedNave(nave);
    setShowAddEscala(false);
    setShowRutaModal(true);
  };

  const handleAgregarEscala = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNave || savingEscala) return;
    if (!escalaForm.puerto_nombre.trim() || !escalaForm.pais.trim()) {
      notificar(t('Ingresa el puerto y el país de la escala.', 'Enter port name and country.'));
      return;
    }

    setSavingEscala(true);
    try {
      const resp = await fetch(ENDPOINTS.RUTA_NAVE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_cliente: selectedNave.id_cliente || null,
          id_nave: selectedNave.id_nave,
          puerto_nombre: escalaForm.puerto_nombre.trim(),
          pais: escalaForm.pais.trim(),
          codigo_puerto: escalaForm.codigo_puerto.trim().toUpperCase() || null,
          estado_escala: escalaForm.estado_escala,
          fecha_arribo: escalaForm.fecha_arribo
            ? new Date(escalaForm.fecha_arribo).toISOString()
            : new Date().toISOString(),
          fecha_zarpe: escalaForm.fecha_zarpe
            ? new Date(escalaForm.fecha_zarpe).toISOString()
            : null,
          dias_travesia: Number(escalaForm.dias_travesia || 1),
          distancia_nm: Number(escalaForm.distancia_nm || 0),
          actividad: escalaForm.actividad.trim() || 'Escala registrada en bitácora ENAPU',
        }),
      }).then((r) => r.json());

      if (resp?.success) {
        setEscalaForm({
          puerto_nombre: '',
          pais: '',
          codigo_puerto: '',
          fecha_arribo: '',
          fecha_zarpe: '',
          dias_travesia: '3',
          distancia_nm: '650',
          estado_escala: 'Escala Completada',
          actividad: '',
        });
        setShowAddEscala(false);
        notificar(t('Escala agregada al recorrido en PostgreSQL.', 'Port call saved to PostgreSQL.'));
        await cargarDatos();
      } else {
        notificar(resp?.message || t('No se pudo registrar la escala.', 'Could not save port call.'));
      }
    } catch {
      notificar(t('Error de conexión al guardar la escala.', 'Connection error saving port call.'));
    } finally {
      setSavingEscala(false);
    }
  };

  const handleEliminarEscala = async (idRuta: number) => {
    try {
      const resp = await fetch(`${ENDPOINTS.RUTA_NAVE}/${idRuta}`, { method: 'DELETE' }).then((r) =>
        r.json()
      );
      if (resp?.success) {
        setAllRutas((prev) => prev.filter((r) => r.id_ruta !== idRuta));
        notificar(t('Escala eliminada del recorrido.', 'Port call deleted.'));
      }
    } catch {
      notificar(t('No se pudo eliminar la escala.', 'Could not delete port call.'));
    }
  };

  const pageSurface = isDark ? '#111827' : '#ffffff';
  const pageBorder = isDark ? '#1e293b' : '#e2e8f0';
  const subtleBg = isDark ? '#1e293b' : '#f8fafc';
  const titleColor = isDark ? '#f1f5f9' : '#0f172a';
  const mutedColor = isDark ? '#94a3b8' : '#64748b';

  const headerTitle = isAdminOrStaff
    ? t('Recorridos de Naves', 'Vessel Routes')
    : isEmpresaAccount
      ? t('Mis Flotas y Recorridos', 'My Fleets & Routes')
      : t('Mi Empresa y Recorrido', 'My Company & Route');

  const selectedStops = useMemo(
    () => (selectedNave ? rutasByNave.get(selectedNave.id_nave) || [] : []),
    [selectedNave, rutasByNave]
  );

  // Para cuentas de Flota que tienen 1 sola nave, previsualizar directamente su cronología en pantalla
  const flotaDirectStops = useMemo(() => {
    if (!isFlotaAccount || navesVisibles.length === 0) return [];
    return rutasByNave.get(navesVisibles[0].id_nave) || [];
  }, [isFlotaAccount, navesVisibles, rutasByNave]);

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{headerTitle}</IonTitle>
          <IonButtons slot="end">
            <button
              type="button"
              onClick={() => void cargarDatos()}
              style={{
                background: subtleBg,
                border: `1px solid ${pageBorder}`,
                color: isDark ? '#93c5fd' : '#0c66e4',
                borderRadius: '8px',
                padding: '6px 10px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                marginRight: '8px',
              }}
            >
              <IonIcon icon={refreshOutline} style={{ fontSize: '16px' }} />
              <span>{t('Actualizar', 'Refresh')}</span>
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div
          style={{
            maxWidth: '1160px',
            margin: '0 auto',
            padding: '6px 4px 48px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          {/* Banner superior */}
          <div
            style={{
              background: pageSurface,
              border: `1px solid ${pageBorder}`,
              borderRadius: '14px',
              padding: '18px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: isDark ? 'rgba(37, 99, 235, 0.2)' : '#eff6ff',
                  border: `1px solid ${isDark ? '#1d4ed8' : '#bfdbfe'}`,
                  color: isDark ? '#60a5fa' : '#0c66e4',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '22px',
                  flexShrink: 0,
                }}
              >
                <IonIcon icon={compassOutline} />
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: '1.22rem', fontWeight: 800, color: titleColor }}>
                  {headerTitle}
                </h1>
                <p style={{ margin: '2px 0 0', fontSize: '0.83rem', color: mutedColor }}>
                  {isAdminOrStaff
                    ? t(
                        'Supervisa el historial de puertos, fechas y recorrido marítimo de cada nave.',
                        'Monitor port call history, dates, and maritime route of every vessel.'
                      )
                    : isEmpresaAccount
                      ? t(
                          'Consulta las embarcaciones asociadas a tu empresa y sus recorridos registrados.',
                          'Review the vessels linked to your company and their recorded maritime routes.'
                        )
                      : t(
                          'Visualiza la empresa naviera a la que pertenece tu flota y tu historial completo de puertos.',
                          'View the shipping company your fleet belongs to and your complete port call history.'
                        )}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <div
                style={{
                  background: subtleBg,
                  border: `1px solid ${pageBorder}`,
                  borderRadius: '10px',
                  padding: '8px 14px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: mutedColor, textTransform: 'uppercase' }}>
                  {t('Naves', 'Vessels')}
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: titleColor }}>
                  {navesVisibles.length}
                </div>
              </div>
              <div
                style={{
                  background: subtleBg,
                  border: `1px solid ${pageBorder}`,
                  borderRadius: '10px',
                  padding: '8px 14px',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: mutedColor, textTransform: 'uppercase' }}>
                  {t('Escalas', 'Port Calls')}
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#60a5fa' : '#0c66e4' }}>
                  {navesVisibles.reduce((acc, n) => acc + n.escalasCount, 0)}
                </div>
              </div>
            </div>
          </div>

          {/* Tarjeta de Empresa vinculada (para cuentas Empresa y cuentas Flota) */}
          {!isAdminOrStaff && (
            <div
              style={{
                background: pageSurface,
                border: `1px solid ${pageBorder}`,
                borderRadius: '14px',
                padding: '16px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '14px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '10px',
                    background: isDark ? '#1e293b' : '#f0fdf4',
                    border: `1px solid ${isDark ? '#334155' : '#bbf7d0'}`,
                    color: isDark ? '#34d399' : '#059669',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px',
                    flexShrink: 0,
                  }}
                >
                  <IonIcon icon={businessOutline} />
                </div>
                {empresaVinculada ? (
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: isDark ? '#34d399' : '#059669', textTransform: 'uppercase' }}>
                      {isEmpresaAccount
                        ? t('Mi Empresa Naviera', 'My Shipping Company')
                        : t('Empresa a la que Pertenece tu Flota', 'Company Your Fleet Belongs To')}
                    </div>
                    <div style={{ fontSize: '1.02rem', fontWeight: 800, color: titleColor }}>
                      {empresaVinculada.razon_social}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: mutedColor, marginTop: '2px' }}>
                      RUC {empresaVinculada.ruc} &bull; {empresaVinculada.pais} &bull; {empresaVinculada.afiliacion}
                    </div>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 700, color: titleColor }}>
                      {t('Aún no tienes una empresa asignada', 'No company assigned yet')}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: mutedColor }}>
                      {t(
                        'Envía tu documento de flota para vincular tu embarcación a una empresa naviera.',
                        'Submit your fleet document to link your vessel to a shipping company.'
                      )}
                    </div>
                  </div>
                )}
              </div>

              {isFlotaAccount && !empresaVinculada && (
                <button
                  type="button"
                  onClick={() => navigate('/documento-flota')}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '9px',
                    border: 'none',
                    background: '#0c66e4',
                    color: '#ffffff',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {t('Ir a Documento de Flota', 'Go to Fleet Document')}
                </button>
              )}
            </div>
          )}

          {/* Buscador y filtro por Empresa (Admin y Empresa con múltiples flotas) */}
          {(isAdminOrStaff || navesVisibles.length > 1) && (
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ flex: 1, minWidth: '240px' }}>
                <IonSearchbar
                  value={searchTerm}
                  onIonInput={(e) => setSearchTerm(e.detail.value ?? '')}
                  placeholder={t(
                    'Buscar por nave, matrícula IMO, empresa o puerto...',
                    'Search by vessel, IMO, company, or port...'
                  )}
                  style={{ margin: 0 } as React.CSSProperties}
                />
              </div>

              {isAdminOrStaff && (
                <select
                  value={empresaFiltro}
                  onChange={(e) => setEmpresaFiltro(e.target.value)}
                  style={{
                    height: '40px',
                    borderRadius: '8px',
                    border: `1px solid ${pageBorder}`,
                    background: pageSurface,
                    color: titleColor,
                    padding: '0 12px',
                    fontSize: '0.84rem',
                    fontWeight: 600,
                    minWidth: '220px',
                  }}
                >
                  <option value="todas">{t('Todas las empresas navieras', 'All shipping companies')}</option>
                  {empresasUnicas.map((emp) => (
                    <option key={emp} value={emp}>
                      {emp}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* Contenido Principal */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: mutedColor }}>
              <IonSpinner name="crescent" color="primary" />
              <p style={{ marginTop: '10px', fontSize: '0.9rem' }}>
                {t('Cargando naves y recorridos desde PostgreSQL...', 'Loading vessels and routes...')}
              </p>
            </div>
          ) : navesVisibles.length === 0 ? (
            <div
              style={{
                background: pageSurface,
                border: `1px solid ${pageBorder}`,
                borderRadius: '14px',
                padding: '38px 20px',
                textAlign: 'center',
                color: mutedColor,
              }}
            >
              <IonIcon icon={boatOutline} style={{ fontSize: '42px', opacity: 0.45 }} />
              <h3 style={{ margin: '10px 0 4px', color: titleColor, fontWeight: 700 }}>
                {t('No hay naves con recorrido disponible', 'No vessels with routes found')}
              </h3>
              <p style={{ margin: 0, fontSize: '0.84rem' }}>
                {isFlotaAccount
                  ? t(
                      'Cuando tu embarcación sea registrada y aprobada por la empresa aparecerá aquí con todo su recorrido.',
                      'Once your vessel is registered and approved by your company, its route will appear here.'
                    )
                  : t(
                      'Prueba ajustando los filtros de búsqueda.',
                      'Try adjusting your search filters.'
                    )}
              </p>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
                gap: '14px',
              }}
            >
              {navesVisibles.map((nave) => (
                <div
                  key={nave.id_nave}
                  onClick={() => abrirRecorrido(nave)}
                  style={{
                    background: pageSurface,
                    border: `1px solid ${pageBorder}`,
                    borderRadius: '14px',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    cursor: 'pointer',
                    transition: 'border-color 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img
                      src={nave.imagen_url || DEFAULT_SHIP_IMG}
                      alt={nave.nombre_nave}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = DEFAULT_SHIP_IMG;
                      }}
                      style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '12px',
                        objectFit: 'cover',
                        border: `1px solid ${pageBorder}`,
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: '0.98rem', fontWeight: 800, color: titleColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {nave.nombre_nave}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: isDark ? '#60a5fa' : '#0c66e4', fontWeight: 700 }}>
                        {nave.matricula} &bull; {nave.tipo_nave}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: mutedColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {nave.empresa_nombre}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      background: subtleBg,
                      border: `1px solid ${pageBorder}`,
                      borderRadius: '10px',
                      padding: '10px 12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '5px',
                    }}
                  >
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: mutedColor, textTransform: 'uppercase' }}>
                      {t('Corredor Registrado', 'Recorded Route')}
                    </div>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, color: titleColor, lineHeight: 1.35 }}>
                      {nave.corredorResumen || t('Sin escalas registradas', 'No port calls')}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: mutedColor }}>
                      {t('Último puerto:', 'Latest port:')} {nave.ultimoPuerto}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginTop: 'auto' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.75rem', color: mutedColor }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <IonIcon icon={flagOutline} /> {nave.bandera}
                      </span>
                      <span>&bull;</span>
                      <span>{nave.escalasCount} {t('escalas', 'calls')}</span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        abrirRecorrido(nave);
                      }}
                      style={{
                        padding: '7px 12px',
                        borderRadius: '9px',
                        border: 'none',
                        background: '#0c66e4',
                        color: '#ffffff',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        cursor: 'pointer',
                      }}
                    >
                      <IonIcon icon={navigateOutline} style={{ fontSize: '14px' }} />
                      <span>{t('Ver Recorrido', 'View Route')}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Vista rápida directa de la cronología cuando es Flota con su nave principal */}
          {isFlotaAccount && !loading && flotaDirectStops.length > 0 && navesVisibles.length === 1 && (
            <div
              style={{
                background: pageSurface,
                border: `1px solid ${pageBorder}`,
                borderRadius: '14px',
                padding: '16px 18px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '0.94rem', color: titleColor }}>
                  {t('Resumen de Puertos de tu Embarcación', 'Your Vessel Port Summary')}
                </strong>
                <button
                  type="button"
                  onClick={() => abrirRecorrido(navesVisibles[0])}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: isDark ? '#60a5fa' : '#0c66e4',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {t('Abrir detalle completo', 'Open full timeline')}
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                {flotaDirectStops.map((s) => (
                  <div
                    key={s.id_ruta}
                    style={{
                      background: subtleBg,
                      border: `1px solid ${pageBorder}`,
                      borderRadius: '10px',
                      padding: '10px 12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                    }}
                  >
                    <div style={{ fontSize: '0.82rem', fontWeight: 800, color: titleColor }}>
                      {s.orden_escala}. {s.puerto_nombre}
                    </div>
                    <div style={{ fontSize: '0.73rem', color: mutedColor }}>
                      {s.pais} {s.codigo_puerto ? `· ${s.codigo_puerto}` : ''}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: isDark ? '#93c5fd' : '#0c66e4', fontWeight: 600 }}>
                      {formatFecha(s.fecha_arribo)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* MODAL RECORRIDO DETALLADO DE LA NAVE */}
        <IonModal
          isOpen={showRutaModal}
          onDidDismiss={() => setShowRutaModal(false)}
          style={
            {
              '--width': '100%',
              '--height': '100%',
              '--max-width': '100%',
              '--max-height': '100%',
              '--border-radius': '0px',
            } as React.CSSProperties
          }
        >
          {selectedNave && (
            <>
              <IonHeader className="ion-no-border">
                <div
                  style={{
                    background: pageSurface,
                    borderBottom: `1px solid ${pageBorder}`,
                    padding: '14px 18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                    <div
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '12px',
                        background: isDark ? 'rgba(37, 99, 235, 0.2)' : '#eff6ff',
                        border: `1px solid ${isDark ? '#1d4ed8' : '#bfdbfe'}`,
                        color: isDark ? '#60a5fa' : '#0c66e4',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '21px',
                        flexShrink: 0,
                      }}
                    >
                      <IonIcon icon={mapOutline} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: isDark ? '#60a5fa' : '#0c66e4', textTransform: 'uppercase' }}>
                        {t('Recorrido Marítimo de la Nave', 'Vessel Maritime Route')}
                      </div>
                      <h2 style={{ margin: '1px 0 0', fontSize: '1.06rem', fontWeight: 800, color: titleColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {selectedNave.nombre_nave}
                      </h2>
                      <div style={{ fontSize: '0.76rem', color: mutedColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {selectedNave.matricula} &bull; {selectedNave.empresa_nombre}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRutaModal(false)}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      border: `1px solid ${pageBorder}`,
                      background: subtleBg,
                      color: mutedColor,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '20px',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <IonIcon icon={closeOutline} />
                  </button>
                </div>
              </IonHeader>

              <IonContent fullscreen style={{ '--background': isDark ? '#0b1120' : '#f1f5f9' } as React.CSSProperties}>
                <div style={{ maxWidth: '720px', margin: '0 auto', padding: '16px 16px 48px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {/* Resumen azul del corredor */}
                  <div
                    style={{
                      background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)',
                      borderRadius: '16px',
                      padding: '16px 18px',
                      color: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#93c5fd', textTransform: 'uppercase' }}>
                        {t('Historial de Puertos y Travesía', 'Port Call History & Voyage')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowAddEscala((prev) => !prev)}
                        style={{
                          padding: '5px 10px',
                          borderRadius: '8px',
                          border: '1px solid rgba(255,255,255,0.28)',
                          background: 'rgba(255,255,255,0.12)',
                          color: '#ffffff',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                        }}
                      >
                        <IonIcon icon={addOutline} />
                        <span>{showAddEscala ? t('Cerrar', 'Close') : t('Agregar Escala', 'Add Port Call')}</span>
                      </button>
                    </div>

                    <div style={{ fontSize: '0.96rem', fontWeight: 800, lineHeight: 1.4 }}>
                      {selectedStops.map((s) => s.puerto_nombre).join(' -> ') || t('Sin escalas registradas', 'No port calls')}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
                      <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '10px', padding: '9px 11px' }}>
                        <div style={{ fontSize: '0.67rem', color: '#bfdbfe', fontWeight: 600, textTransform: 'uppercase' }}>
                          {t('Días de Viaje', 'Travel Days')}
                        </div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: '2px' }}>
                          {selectedStops.reduce((acc, s) => acc + (Number(s.dias_travesia) || 0), 0)} {t('días', 'days')}
                        </div>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '10px', padding: '9px 11px' }}>
                        <div style={{ fontSize: '0.67rem', color: '#bfdbfe', fontWeight: 600, textTransform: 'uppercase' }}>
                          {t('Puertos', 'Ports')}
                        </div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: '2px' }}>
                          {selectedStops.length} {t('escalas', 'calls')}
                        </div>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '10px', padding: '9px 11px' }}>
                        <div style={{ fontSize: '0.67rem', color: '#bfdbfe', fontWeight: 600, textTransform: 'uppercase' }}>
                          {t('Distancia', 'Distance')}
                        </div>
                        <div style={{ fontSize: '1.05rem', fontWeight: 800, marginTop: '2px' }}>
                          {selectedStops.reduce((acc, s) => acc + (Number(s.distancia_nm) || 0), 0).toLocaleString()} mn
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Formulario nueva escala */}
                  {showAddEscala && (
                    <form
                      onSubmit={handleAgregarEscala}
                      style={{
                        background: pageSurface,
                        border: `1px solid ${pageBorder}`,
                        borderRadius: '14px',
                        padding: '16px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                      }}
                    >
                      <strong style={{ fontSize: '0.9rem', color: titleColor }}>
                        {t('Registrar Escala del Recorrido', 'Register Port Call')}
                      </strong>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <input
                          type="text"
                          placeholder={t('Puerto (ej. Puerto de Osaka) *', 'Port (e.g. Port of Osaka) *')}
                          value={escalaForm.puerto_nombre}
                          onChange={(e) => setEscalaForm({ ...escalaForm, puerto_nombre: e.target.value })}
                          style={{ border: `1px solid ${pageBorder}`, borderRadius: '8px', padding: '9px 11px', fontSize: '0.84rem', background: subtleBg, color: titleColor }}
                          required
                        />
                        <input
                          type="text"
                          placeholder={t('País (ej. Japón) *', 'Country (e.g. Japan) *')}
                          value={escalaForm.pais}
                          onChange={(e) => setEscalaForm({ ...escalaForm, pais: e.target.value })}
                          style={{ border: `1px solid ${pageBorder}`, borderRadius: '8px', padding: '9px 11px', fontSize: '0.84rem', background: subtleBg, color: titleColor }}
                          required
                        />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: mutedColor, marginBottom: '4px' }}>
                            {t('Fecha y hora de arribo', 'Arrival date & time')}
                          </label>
                          <input
                            type="datetime-local"
                            value={escalaForm.fecha_arribo}
                            onChange={(e) => setEscalaForm({ ...escalaForm, fecha_arribo: e.target.value })}
                            style={{ width: '100%', border: `1px solid ${pageBorder}`, borderRadius: '8px', padding: '8px 10px', fontSize: '0.82rem', background: subtleBg, color: titleColor }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 700, color: mutedColor, marginBottom: '4px' }}>
                            {t('Fecha y hora de zarpe', 'Departure date & time')}
                          </label>
                          <input
                            type="datetime-local"
                            value={escalaForm.fecha_zarpe}
                            onChange={(e) => setEscalaForm({ ...escalaForm, fecha_zarpe: e.target.value })}
                            style={{ width: '100%', border: `1px solid ${pageBorder}`, borderRadius: '8px', padding: '8px 10px', fontSize: '0.82rem', background: subtleBg, color: titleColor }}
                          />
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                        <input
                          type="text"
                          placeholder={t('Código (ej. JPOSA)', 'Code (e.g. JPOSA)')}
                          value={escalaForm.codigo_puerto}
                          onChange={(e) => setEscalaForm({ ...escalaForm, codigo_puerto: e.target.value })}
                          style={{ border: `1px solid ${pageBorder}`, borderRadius: '8px', padding: '9px 11px', fontSize: '0.84rem', background: subtleBg, color: titleColor }}
                        />
                        <input
                          type="number"
                          min="0"
                          placeholder={t('Días tramo', 'Days')}
                          value={escalaForm.dias_travesia}
                          onChange={(e) => setEscalaForm({ ...escalaForm, dias_travesia: e.target.value })}
                          style={{ border: `1px solid ${pageBorder}`, borderRadius: '8px', padding: '9px 11px', fontSize: '0.84rem', background: subtleBg, color: titleColor }}
                        />
                        <input
                          type="number"
                          min="0"
                          placeholder={t('Millas mn', 'Miles nm')}
                          value={escalaForm.distancia_nm}
                          onChange={(e) => setEscalaForm({ ...escalaForm, distancia_nm: e.target.value })}
                          style={{ border: `1px solid ${pageBorder}`, borderRadius: '8px', padding: '9px 11px', fontSize: '0.84rem', background: subtleBg, color: titleColor }}
                        />
                      </div>
                      <select
                        value={escalaForm.estado_escala}
                        onChange={(e) => setEscalaForm({ ...escalaForm, estado_escala: e.target.value })}
                        style={{ border: `1px solid ${pageBorder}`, borderRadius: '8px', padding: '9px 11px', fontSize: '0.84rem', background: subtleBg, color: titleColor }}
                      >
                        <option value="Origen">{t('Origen', 'Origin')}</option>
                        <option value="Escala Completada">{t('Escala Completada', 'Completed Port Call')}</option>
                        <option value="En Tránsito">{t('En Tránsito', 'In Transit')}</option>
                        <option value="Destino ENAPU">{t('Destino ENAPU', 'ENAPU Destination')}</option>
                      </select>
                      <input
                        type="text"
                        placeholder={t('Movimiento realizado', 'Activity / Operation')}
                        value={escalaForm.actividad}
                        onChange={(e) => setEscalaForm({ ...escalaForm, actividad: e.target.value })}
                        style={{ border: `1px solid ${pageBorder}`, borderRadius: '8px', padding: '9px 11px', fontSize: '0.84rem', background: subtleBg, color: titleColor }}
                      />
                      <button
                        type="submit"
                        disabled={savingEscala}
                        style={{
                          height: '40px',
                          borderRadius: '10px',
                          border: 'none',
                          background: '#0c66e4',
                          color: '#ffffff',
                          fontWeight: 700,
                          fontSize: '0.86rem',
                          cursor: 'pointer',
                        }}
                      >
                        {savingEscala ? t('Guardando...', 'Saving...') : t('Guardar Escala', 'Save Port Call')}
                      </button>
                    </form>
                  )}

                  {/* Timeline cronológico */}
                  <div
                    style={{
                      background: pageSurface,
                      border: `1px solid ${pageBorder}`,
                      borderRadius: '16px',
                      padding: '18px 16px',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <div style={{ fontSize: '0.78rem', fontWeight: 800, color: titleColor, textTransform: 'uppercase', marginBottom: '14px' }}>
                      {t('Cronología de Puertos y Fechas', 'Port & Date Timeline')}
                    </div>
                    {selectedStops.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '24px 12px', color: mutedColor }}>
                        {t('No hay escalas registradas para esta nave.', 'No port calls recorded for this vessel.')}
                      </div>
                    ) : (
                      selectedStops.map((stop, idx) => {
                        const isLast = idx === selectedStops.length - 1;
                        const isDestino = stop.estado_escala.toLowerCase().includes('destino');
                        const isOrigen = stop.estado_escala.toLowerCase().includes('origen');
                        const dotColor = isDestino ? '#16a34a' : isOrigen ? '#0c66e4' : '#64748b';
                        const estadia = calcEstadia(stop.fecha_arribo, stop.fecha_zarpe);

                        return (
                          <div
                            key={stop.id_ruta}
                            style={{ display: 'flex', gap: '14px', paddingBottom: isLast ? '0px' : '18px' }}
                          >
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '28px', flexShrink: 0 }}>
                              <div
                                style={{
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '999px',
                                  background: isDestino ? '#dcfce7' : isOrigen ? '#dbeafe' : subtleBg,
                                  border: `2px solid ${dotColor}`,
                                  color: dotColor,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '0.74rem',
                                  fontWeight: 800,
                                }}
                              >
                                {stop.orden_escala}
                              </div>
                              {!isLast && (
                                <div style={{ width: '2px', flex: 1, minHeight: '24px', background: pageBorder, marginTop: '4px' }} />
                              )}
                            </div>

                            <div
                              style={{
                                flex: 1,
                                minWidth: 0,
                                background: subtleBg,
                                border: `1px solid ${pageBorder}`,
                                borderRadius: '12px',
                                padding: '12px 14px',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '6px',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                                <div>
                                  <div style={{ fontSize: '0.94rem', fontWeight: 800, color: titleColor }}>
                                    {stop.puerto_nombre}
                                  </div>
                                  <div style={{ fontSize: '0.76rem', color: mutedColor, fontWeight: 600 }}>
                                    {stop.pais} {stop.codigo_puerto ? `· ${stop.codigo_puerto}` : ''}
                                  </div>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <span
                                    style={{
                                      fontSize: '0.68rem',
                                      fontWeight: 700,
                                      padding: '3px 9px',
                                      borderRadius: '999px',
                                      background: pageSurface,
                                      color: dotColor,
                                      border: `1px solid ${pageBorder}`,
                                    }}
                                  >
                                    {stop.estado_escala}
                                  </span>
                                  {isAdminOrStaff && (
                                    <button
                                      type="button"
                                      onClick={() => void handleEliminarEscala(stop.id_ruta)}
                                      style={{
                                        width: '26px',
                                        height: '26px',
                                        borderRadius: '7px',
                                        border: '1px solid #fecaca',
                                        background: '#fef2f2',
                                        color: '#dc2626',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        cursor: 'pointer',
                                      }}
                                      title={t('Eliminar escala', 'Delete port call')}
                                    >
                                      <IonIcon icon={trashOutline} style={{ fontSize: '13px' }} />
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', fontSize: '0.73rem' }}>
                                <span style={{ background: pageSurface, border: `1px solid ${pageBorder}`, borderRadius: '6px', padding: '2px 8px', fontWeight: 700, color: titleColor }}>
                                  <IonIcon icon={calendarOutline} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                                  {t('Arribo:', 'Arrival:')} {formatFecha(stop.fecha_arribo)}
                                </span>
                                <span style={{ background: pageSurface, border: `1px solid ${pageBorder}`, borderRadius: '6px', padding: '2px 8px', color: mutedColor }}>
                                  <IonIcon icon={timeOutline} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                                  {stop.fecha_zarpe
                                    ? `${t('Zarpe:', 'Departure:')} ${formatFecha(stop.fecha_zarpe)}`
                                    : t('En puerto actual', 'In current port')}
                                </span>
                                {estadia && (
                                  <span style={{ background: pageSurface, border: `1px solid ${pageBorder}`, borderRadius: '6px', padding: '2px 8px', fontWeight: 600, color: '#0f766e' }}>
                                    {estadia}
                                  </span>
                                )}
                                <span style={{ background: pageSurface, border: `1px solid ${pageBorder}`, borderRadius: '6px', padding: '2px 8px', fontWeight: 600, color: isDark ? '#60a5fa' : '#0c66e4' }}>
                                  {stop.dias_travesia > 0 ? `+${stop.dias_travesia} d` : t('Origen', 'Origin')}
                                  {stop.distancia_nm > 0 ? ` · ${stop.distancia_nm.toLocaleString()} mn` : ''}
                                </span>
                              </div>

                              {stop.actividad && (
                                <div style={{ fontSize: '0.78rem', color: mutedColor, lineHeight: 1.4 }}>
                                  <IonIcon icon={locationOutline} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                                  {stop.actividad}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </IonContent>
            </>
          )}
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

export default RutasFlotas;
