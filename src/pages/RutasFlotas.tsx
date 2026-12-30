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
  closeOutline,
  navigateOutline,
  refreshOutline,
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
}

interface RutaEscalaRow {
  id_ruta: number;
  id_cliente: number | null;
  id_nave: number | null;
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
  imagen_url?: string;
  empresa_nombre: string;
  flota_nombre?: string;
  escalasCount: number;
  origenDestino: string;
  totalDias: number;
  totalMillas: number;
}

const DEFAULT_SHIP_IMG =
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=400&q=80';

const normText = (v?: string | null): string => (v || '').trim().toLowerCase();

const formatShortDate = (iso?: string | null): string => {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso).slice(0, 10);
  return d.toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'short',
    year: '2-digit',
  });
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

      if (cliRes?.success && Array.isArray(cliRes.data)) setDbClientes(cliRes.data);
      if (navRes?.success && Array.isArray(navRes.data)) setDbNaves(navRes.data);
      if (rutRes?.success && Array.isArray(rutRes.data)) setAllRutas(rutRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refreshFleetsFromDB();
    void cargarDatos();
  }, [user?.id_usuario]);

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
      const first = stops[0];
      const last = stops[stops.length - 1];
      const origenDestino =
        stops.length >= 2
          ? `${first.pais} -> ${last.pais}`
          : first
            ? `${first.puerto_nombre}`
            : t('Sin escalas', 'No stops');

      return {
        id_nave: idNave,
        id_cliente: n.id_cliente ? Number(n.id_cliente) : cli ? Number(cli.id_cliente) : null,
        nombre_nave: n.nombre_nave,
        matricula: n.matricula,
        tipo_nave: n.tipo_nave || 'Portacontenedores',
        bandera: n.bandera || 'Perú',
        imagen_url: n.imagen_url || fn?.imagen_url || undefined,
        empresa_nombre: cli?.razon_social || n.cliente_nombre || fn?.empresa_nombre || 'ENAPU',
        flota_nombre: fn?.flota_nombre || n.nombre_nave,
        escalasCount: stops.length,
        origenDestino,
        totalDias: stops.reduce((acc, s) => acc + (Number(s.dias_travesia) || 0), 0),
        totalMillas: stops.reduce((acc, s) => acc + (Number(s.distancia_nm) || 0), 0),
      };
    });
  }, [dbNaves, dbClientes, fleetNaves, rutasByNave, t]);

  const solicitudesFlotaUsuario = useMemo(
    () => (isFlotaAccount ? getSolicitudesEnviadas(user) : []),
    [isFlotaAccount, getSolicitudesEnviadas, user]
  );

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
          'Mi Empresa',
        ruc: cliMatch?.ruc || user?.ruc || '-',
        estado: user?.activado_por_enapu ? t('Validada', 'Verified') : cliMatch?.estado || 'Activa',
      };
    }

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

    if (!empName && !empAuth && !cliMatch) return null;

    return {
      razon_social: cliMatch?.razon_social || empAuth?.razon_social || empName,
      ruc: cliMatch?.ruc || empAuth?.ruc || '-',
      estado:
        ultimaSol?.estado === 'Aceptada' || user?.activado_por_enapu
          ? t('Afiliada', 'Affiliated')
          : ultimaSol?.estado || 'Activa',
    };
  }, [isAdminOrStaff, isEmpresaAccount, user, dbClientes, empresas, solicitudesFlotaUsuario, t]);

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
          normText(n.origenDestino).includes(q)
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
        return normText(n.nombre_nave).includes(q) || normText(n.matricula).includes(q);
      });
    }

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
      return (
        myFleetIds.has(n.id_nave) ||
        myImos.has(normText(n.matricula)) ||
        myNames.has(normText(n.nombre_nave)) ||
        (user?.dni && normText(n.matricula).includes(normText(user.dni))) ||
        myAliases.some((a) => normText(n.flota_nombre) === a)
      );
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

  const empresasUnicas = useMemo(
    () => Array.from(new Set(catalogoNaves.map((n) => n.empresa_nombre).filter(Boolean))).sort(),
    [catalogoNaves]
  );

  const abrirRecorrido = (nave: NaveConEmpresa) => {
    setSelectedNave(nave);
    setShowAddEscala(false);
    setShowRutaModal(true);
  };

  const handleAgregarEscala = async (e: React.FormEvent, targetNave: NaveConEmpresa | null) => {
    e.preventDefault();
    if (!targetNave || savingEscala) return;
    if (!escalaForm.puerto_nombre.trim() || !escalaForm.pais.trim()) {
      notificar(t('Ingresa puerto y país.', 'Enter port and country.'));
      return;
    }

    setSavingEscala(true);
    try {
      const resp = await fetch(ENDPOINTS.RUTA_NAVE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_cliente: targetNave.id_cliente || null,
          id_nave: targetNave.id_nave,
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
          actividad: escalaForm.actividad.trim() || null,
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
        notificar(t('Escala guardada', 'Port call saved'));
        await cargarDatos();
      } else {
        notificar(resp?.message || t('No se pudo guardar.', 'Could not save.'));
      }
    } catch {
      notificar(t('Error de conexión', 'Connection error'));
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
        notificar(t('Escala eliminada', 'Port call deleted'));
      }
    } catch {
      notificar(t('Error al eliminar', 'Delete error'));
    }
  };

  const surface = isDark ? '#111827' : '#ffffff';
  const border = isDark ? '#1e293b' : '#e2e8f0';
  const subtle = isDark ? '#1e293b' : '#f8fafc';
  const titleColor = isDark ? '#f1f5f9' : '#0f172a';
  const muted = isDark ? '#94a3b8' : '#64748b';
  const accent = isDark ? 'var(--enapu-primary-tint, #60a5fa)' : 'var(--enapu-primary, #0c66e4)';

  const headerTitle = isAdminOrStaff
    ? t('Recorridos de Naves', 'Vessel Routes')
    : isEmpresaAccount
      ? t('Recorridos de Flotas', 'Fleet Routes')
      : t('Mi Empresa y Recorrido', 'My Company & Route');

  const selectedStops = useMemo(
    () => (selectedNave ? rutasByNave.get(selectedNave.id_nave) || [] : []),
    [selectedNave, rutasByNave]
  );

  const renderTimeline = (nave: NaveConEmpresa, stops: RutaEscalaRow[]) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Barra métrica compacta */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, var(--enapu-primary-shade, #1e3a8a) 100%)',
          borderRadius: '14px',
          padding: '14px 16px',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '0.66rem', color: '#93c5fd', textTransform: 'uppercase', fontWeight: 700 }}>
              {t('Travesía', 'Voyage')}
            </div>
            <div style={{ fontSize: '0.98rem', fontWeight: 800 }}>
              {nave.totalDias} {t('días', 'days')}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.66rem', color: '#93c5fd', textTransform: 'uppercase', fontWeight: 700 }}>
              {t('Puertos', 'Ports')}
            </div>
            <div style={{ fontSize: '0.98rem', fontWeight: 800 }}>{stops.length}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.66rem', color: '#93c5fd', textTransform: 'uppercase', fontWeight: 700 }}>
              {t('Distancia', 'Distance')}
            </div>
            <div style={{ fontSize: '0.98rem', fontWeight: 800 }}>{nave.totalMillas.toLocaleString()} mn</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddEscala((prev) => !prev)}
          style={{
            padding: '6px 11px',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.28)',
            background: 'rgba(255,255,255,0.12)',
            color: '#ffffff',
            fontSize: '0.75rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <IonIcon icon={addOutline} />
          <span>{showAddEscala ? t('Cerrar', 'Close') : t('Escala', 'Add stop')}</span>
        </button>
      </div>

      {/* Formulario compacto */}
      {showAddEscala && (
        <form
          onSubmit={(e) => void handleAgregarEscala(e, nave)}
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
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <input
              type="text"
              placeholder={t('Puerto *', 'Port *')}
              value={escalaForm.puerto_nombre}
              onChange={(e) => setEscalaForm({ ...escalaForm, puerto_nombre: e.target.value })}
              style={{ border: `1px solid ${border}`, borderRadius: '8px', padding: '8px 10px', fontSize: '0.82rem', background: subtle, color: titleColor }}
              required
            />
            <input
              type="text"
              placeholder={t('País *', 'Country *')}
              value={escalaForm.pais}
              onChange={(e) => setEscalaForm({ ...escalaForm, pais: e.target.value })}
              style={{ border: `1px solid ${border}`, borderRadius: '8px', padding: '8px 10px', fontSize: '0.82rem', background: subtle, color: titleColor }}
              required
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <input
              type="datetime-local"
              aria-label={t('Fecha de arribo', 'Arrival date')}
              value={escalaForm.fecha_arribo}
              onChange={(e) => setEscalaForm({ ...escalaForm, fecha_arribo: e.target.value })}
              style={{ border: `1px solid ${border}`, borderRadius: '8px', padding: '8px 10px', fontSize: '0.8rem', background: subtle, color: titleColor }}
            />
            <input
              type="datetime-local"
              aria-label={t('Fecha de zarpe', 'Departure date')}
              value={escalaForm.fecha_zarpe}
              onChange={(e) => setEscalaForm({ ...escalaForm, fecha_zarpe: e.target.value })}
              style={{ border: `1px solid ${border}`, borderRadius: '8px', padding: '8px 10px', fontSize: '0.8rem', background: subtle, color: titleColor }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
            <input
              type="text"
              placeholder={t('Código', 'Code')}
              value={escalaForm.codigo_puerto}
              onChange={(e) => setEscalaForm({ ...escalaForm, codigo_puerto: e.target.value })}
              style={{ border: `1px solid ${border}`, borderRadius: '8px', padding: '8px 10px', fontSize: '0.82rem', background: subtle, color: titleColor }}
            />
            <input
              type="number"
              min="0"
              placeholder={t('Días', 'Days')}
              value={escalaForm.dias_travesia}
              onChange={(e) => setEscalaForm({ ...escalaForm, dias_travesia: e.target.value })}
              style={{ border: `1px solid ${border}`, borderRadius: '8px', padding: '8px 10px', fontSize: '0.82rem', background: subtle, color: titleColor }}
            />
            <input
              type="number"
              min="0"
              placeholder="mn"
              value={escalaForm.distancia_nm}
              onChange={(e) => setEscalaForm({ ...escalaForm, distancia_nm: e.target.value })}
              style={{ border: `1px solid ${border}`, borderRadius: '8px', padding: '8px 10px', fontSize: '0.82rem', background: subtle, color: titleColor }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '8px' }}>
            <select
              value={escalaForm.estado_escala}
              onChange={(e) => setEscalaForm({ ...escalaForm, estado_escala: e.target.value })}
              style={{ border: `1px solid ${border}`, borderRadius: '8px', padding: '8px 10px', fontSize: '0.82rem', background: subtle, color: titleColor }}
            >
              <option value="Origen">{t('Origen', 'Origin')}</option>
              <option value="Escala Completada">{t('Escala', 'Port Call')}</option>
              <option value="Destino ENAPU">{t('Destino ENAPU', 'Destination')}</option>
            </select>
            <input
              type="text"
              placeholder={t('Nota breve', 'Brief note')}
              value={escalaForm.actividad}
              onChange={(e) => setEscalaForm({ ...escalaForm, actividad: e.target.value })}
              style={{ border: `1px solid ${border}`, borderRadius: '8px', padding: '8px 10px', fontSize: '0.82rem', background: subtle, color: titleColor }}
            />
          </div>
          <button
            type="submit"
            disabled={savingEscala}
            style={{
              height: '38px',
              borderRadius: '9px',
              border: 'none',
              background: 'var(--enapu-primary)',
              color: '#ffffff',
              fontWeight: 700,
              fontSize: '0.84rem',
              cursor: 'pointer',
            }}
          >
            {savingEscala ? t('Guardando...', 'Saving...') : t('Guardar', 'Save')}
          </button>
        </form>
      )}

      {/* Línea de tiempo minimalista */}
      <div
        style={{
          background: surface,
          border: `1px solid ${border}`,
          borderRadius: '14px',
          padding: '16px',
        }}
      >
        {stops.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px', color: muted, fontSize: '0.84rem' }}>
            {t('Sin escalas registradas.', 'No port calls recorded.')}
          </div>
        ) : (
          stops.map((stop, idx) => {
            const isLast = idx === stops.length - 1;
            const isDestino = stop.estado_escala.toLowerCase().includes('destino');
            const isOrigen = stop.estado_escala.toLowerCase().includes('origen');
            const dotColor = isDestino ? '#16a34a' : isOrigen ? '#0c66e4' : '#64748b';

            return (
              <div key={stop.id_ruta} style={{ display: 'flex', gap: '12px', paddingBottom: isLast ? 0 : '14px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '24px', flexShrink: 0 }}>
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '999px',
                      background: isDestino ? '#dcfce7' : isOrigen ? '#dbeafe' : subtle,
                      border: `2px solid ${dotColor}`,
                      color: dotColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.7rem',
                      fontWeight: 800,
                    }}
                  >
                    {stop.orden_escala}
                  </div>
                  {!isLast && <div style={{ width: '2px', flex: 1, minHeight: '18px', background: border, marginTop: '4px' }} />}
                </div>

                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                    paddingBottom: isLast ? 0 : '10px',
                    borderBottom: isLast ? 'none' : `1px solid ${border}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <div style={{ minWidth: 0 }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: 700, color: titleColor }}>
                        {stop.puerto_nombre}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: muted, marginLeft: '6px' }}>
                        {stop.pais}{stop.codigo_puerto ? ` · ${stop.codigo_puerto}` : ''}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: dotColor }}>
                        {isOrigen ? t('Origen', 'Origin') : isDestino ? t('Destino', 'Dest.') : t('Escala', 'Call')}
                      </span>
                      {isAdminOrStaff && (
                        <button
                          type="button"
                          onClick={() => void handleEliminarEscala(stop.id_ruta)}
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '6px',
                            border: 'none',
                            background: 'transparent',
                            color: '#dc2626',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                          title={t('Eliminar', 'Delete')}
                        >
                          <IonIcon icon={trashOutline} style={{ fontSize: '13px' }} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div style={{ fontSize: '0.75rem', color: muted, marginTop: '3px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    <span>
                      {formatShortDate(stop.fecha_arribo)}
                      {stop.fecha_zarpe ? ` -> ${formatShortDate(stop.fecha_zarpe)}` : ` · ${t('En puerto', 'In port')}`}
                    </span>
                    <span style={{ color: accent, fontWeight: 600 }}>
                      {stop.dias_travesia > 0 ? `+${stop.dias_travesia} d` : t('Inicio', 'Start')}
                      {stop.distancia_nm > 0 ? ` · ${stop.distancia_nm.toLocaleString()} mn` : ''}
                    </span>
                  </div>

                  {stop.actividad && (
                    <div style={{ fontSize: '0.74rem', color: muted, marginTop: '3px' }}>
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
  );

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
                background: subtle,
                border: `1px solid ${border}`,
                color: accent,
                borderRadius: '8px',
                padding: '6px 10px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '0.76rem',
                fontWeight: 700,
                cursor: 'pointer',
                marginRight: '8px',
              }}
            >
              <IonIcon icon={refreshOutline} style={{ fontSize: '15px' }} />
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div
          style={{
            maxWidth: '980px',
            margin: '0 auto',
            padding: '4px 2px 44px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {/* Tarjeta mínima de Empresa vinculada (Empresa / Flota) */}
          {!isAdminOrStaff && (
            <div
              style={{
                background: surface,
                border: `1px solid ${border}`,
                borderRadius: '12px',
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <IonIcon icon={businessOutline} style={{ fontSize: '20px', color: '#059669', flexShrink: 0 }} />
                {empresaVinculada ? (
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.92rem', fontWeight: 800, color: titleColor }}>
                      {empresaVinculada.razon_social}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: muted }}>
                      RUC {empresaVinculada.ruc} &bull; {empresaVinculada.estado}
                    </div>
                  </div>
                ) : (
                  <div style={{ fontSize: '0.84rem', fontWeight: 600, color: muted }}>
                    {t('Sin empresa afiliada todavía', 'No affiliated company yet')}
                  </div>
                )}
              </div>

              {isFlotaAccount && !empresaVinculada && (
                <button
                  type="button"
                  onClick={() => navigate('/documento-flota')}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'var(--enapu-primary)',
                    color: '#ffffff',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {t('Vincular Empresa', 'Link Company')}
                </button>
              )}
            </div>
          )}

          {/* Buscador + filtro compacto */}
          {(isAdminOrStaff || navesVisibles.length > 1) && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ flex: 1, minWidth: '220px' }}>
                <IonSearchbar
                  value={searchTerm}
                  onIonInput={(e) => setSearchTerm(e.detail.value ?? '')}
                  placeholder={t('Buscar nave, IMO o empresa...', 'Search vessel, IMO, or company...')}
                  style={{ margin: 0 } as React.CSSProperties}
                />
              </div>

              {isAdminOrStaff && (
                <select
                  value={empresaFiltro}
                  onChange={(e) => setEmpresaFiltro(e.target.value)}
                  style={{
                    height: '38px',
                    borderRadius: '8px',
                    border: `1px solid ${border}`,
                    background: surface,
                    color: titleColor,
                    padding: '0 10px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    minWidth: '200px',
                  }}
                >
                  <option value="todas">{t('Todas las empresas', 'All companies')}</option>
                  {empresasUnicas.map((emp) => (
                    <option key={emp} value={emp}>
                      {emp}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {/* Lista o vista directa */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '44px 20px', color: muted }}>
              <IonSpinner name="crescent" color="primary" />
            </div>
          ) : navesVisibles.length === 0 ? (
            <div
              style={{
                background: surface,
                border: `1px solid ${border}`,
                borderRadius: '12px',
                padding: '30px 16px',
                textAlign: 'center',
                color: muted,
                fontSize: '0.86rem',
              }}
            >
              <IonIcon icon={boatOutline} style={{ fontSize: '34px', opacity: 0.45, display: 'block', margin: '0 auto 6px' }} />
              {t('No hay naves con recorrido registrado.', 'No vessels with recorded routes.')}
            </div>
          ) : isFlotaAccount && navesVisibles.length === 1 ? (
            <>
              <div
                style={{
                  background: surface,
                  border: `1px solid ${border}`,
                  borderRadius: '12px',
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <img
                  src={navesVisibles[0].imagen_url || DEFAULT_SHIP_IMG}
                  alt={navesVisibles[0].nombre_nave}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = DEFAULT_SHIP_IMG;
                  }}
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '10px',
                    objectFit: 'cover',
                    flexShrink: 0,
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.96rem', fontWeight: 800, color: titleColor }}>
                    {navesVisibles[0].nombre_nave}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: muted }}>
                    {navesVisibles[0].matricula} &bull; {navesVisibles[0].tipo_nave} &bull; {navesVisibles[0].bandera}
                  </div>
                </div>
              </div>
              {renderTimeline(navesVisibles[0], rutasByNave.get(navesVisibles[0].id_nave) || [])}
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {navesVisibles.map((nave) => (
                <div
                  key={nave.id_nave}
                  onClick={() => abrirRecorrido(nave)}
                  style={{
                    background: surface,
                    border: `1px solid ${border}`,
                    borderRadius: '12px',
                    padding: '11px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
                    <img
                      src={nave.imagen_url || DEFAULT_SHIP_IMG}
                      alt={nave.nombre_nave}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = DEFAULT_SHIP_IMG;
                      }}
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '10px',
                        objectFit: 'cover',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontSize: '0.92rem', fontWeight: 700, color: titleColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {nave.nombre_nave}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {nave.matricula} &bull; {nave.empresa_nombre}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: accent, fontWeight: 600, marginTop: '2px' }}>
                        {nave.origenDestino} &bull; {nave.escalasCount} {t('escalas', 'calls')}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      abrirRecorrido(nave);
                    }}
                    style={{
                      padding: '6px 11px',
                      borderRadius: '8px',
                      border: '1px solid var(--enapu-primary-border)',
                      background: 'var(--enapu-primary-soft)',
                      color: accent,
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <IonIcon icon={navigateOutline} style={{ fontSize: '14px' }} />
                    <span>{t('Ruta', 'Route')}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* MODAL RECORRIDO MINIMALISTA */}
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
                    background: surface,
                    borderBottom: `1px solid ${border}`,
                    padding: '12px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <h2 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: titleColor, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {selectedNave.nombre_nave}
                    </h2>
                    <div style={{ fontSize: '0.74rem', color: muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {selectedNave.matricula} &bull; {selectedNave.empresa_nombre}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowRutaModal(false)}
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '9px',
                      border: `1px solid ${border}`,
                      background: subtle,
                      color: muted,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '19px',
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <IonIcon icon={closeOutline} />
                  </button>
                </div>
              </IonHeader>

              <IonContent fullscreen style={{ '--background': isDark ? '#0b1120' : '#f1f5f9' } as React.CSSProperties}>
                <div style={{ maxWidth: '680px', margin: '0 auto', padding: '14px 14px 42px' }}>
                  {renderTimeline(selectedNave, selectedStops)}
                </div>
              </IonContent>
            </>
          )}
        </IonModal>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMsg}
          duration={2200}
          position="bottom"
        />
      </IonContent>
    </IonPage>
  );
};

export default RutasFlotas;
