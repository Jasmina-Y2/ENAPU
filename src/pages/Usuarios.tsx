import React, { useEffect, useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar,
  IonSpinner,
  IonBadge,
  IonSearchbar,
  IonButton,
  IonIcon,
  IonModal,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonToast,
  IonPopover,
} from '@ionic/react';
import {
  addOutline,
  refreshOutline,
  checkmarkCircleOutline,
  personCircleOutline,
  shieldCheckmarkOutline,
  personOutline,
  chevronForwardOutline,
  ellipsisHorizontalOutline,
  ellipsisVerticalOutline,
  funnelOutline,
  mailOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
  keyOutline,
  businessOutline,
  globeOutline,
  layersOutline,
  checkboxOutline,
  eyeOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import { useNavigate } from 'react-router-dom';
import './Usuarios.css';

interface Usuario {
  id_usuario: number;
  nombres_apellidos: string;
  nombre_usuario: string;
  correo: string;
  rol: string;
  estado: string;
  terminal_nombre?: string;
  foto_url?: string;
}

const DEFAULT_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
];

const DEFAULT_TERMINALES = [
  { id_terminal: 1, nombre: 'Terminal Portuario de Ilo', departamento: 'Moquegua', tipo_via: 'Marítimo' },
  { id_terminal: 2, nombre: 'Terminal Portuario de Yurimaguas', departamento: 'Loreto', tipo_via: 'Fluvial' },
  { id_terminal: 3, nombre: 'Terminal Portuario de Iquitos', departamento: 'Loreto', tipo_via: 'Fluvial' },
  { id_terminal: 4, nombre: 'Terminal Portuario de Salaverry', departamento: 'La Libertad', tipo_via: 'Marítimo' },
  { id_terminal: 5, nombre: 'Terminal Portuario del Callao', departamento: 'Callao', tipo_via: 'Marítimo' },
  { id_terminal: 6, nombre: 'Terminal Portuario de Matarani', departamento: 'Arequipa', tipo_via: 'Marítimo' },
];

const USER_CARD_BANNERS = [
  'linear-gradient(135deg, #0c66e4 0%, #2563eb 50%, #38bdf8 100%)',
  'linear-gradient(135deg, #1e3a8a 0%, #0c66e4 50%, #06b6d4 100%)',
  'linear-gradient(135deg, #0f172a 0%, #1e40af 60%, #3b82f6 100%)',
  'linear-gradient(135deg, #0369a1 0%, #0284c7 50%, #38bdf8 100%)',
  'linear-gradient(135deg, #1d4ed8 0%, #4338ca 60%, #6366f1 100%)',
  'linear-gradient(135deg, #0284c7 0%, #0c66e4 50%, #4f46e5 100%)',
];

const Usuarios: React.FC = () => {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Modales
  const [selectedUser, setSelectedUser] = useState<Usuario | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  // Modal de Privilegios de Menú y Sedes
  const [showPermisosModal, setShowPermisosModal] = useState<boolean>(false);
  const [permisosList, setPermisosList] = useState<any[]>([]);
  const [accesoModalSedes, setAccesoModalSedes] = useState<'TODAS_SEDES' | 'SOLO_UNA_SEDE'>('SOLO_UNA_SEDE');
  const [terminalSeleccionado, setTerminalSeleccionado] = useState<number | null>(null);
  const [terminalesDisponibles, setTerminalesDisponibles] = useState<any[]>([]);
  const [sedesSeleccionadas, setSedesSeleccionadas] = useState<number[]>([]);
  const [loadingPermisos, setLoadingPermisos] = useState<boolean>(false);
  const [guardandoPermisos, setGuardandoPermisos] = useState<boolean>(false);

  // Popover de tres puntos para opciones de usuario
  const [showUserPopover, setShowUserPopover] = useState<boolean>(false);
  const [popoverEvent, setPopoverEvent] = useState<any>(null);
  const [popoverUser, setPopoverUser] = useState<Usuario | null>(null);

  // Formulario Crear
  const [formData, setFormData] = useState({
    nombres_apellidos: '',
    nombre_usuario: '',
    correo: '',
    rol: 'Operador',
    estado: 'Activo',
  });

  // Formulario Editar
  const [editFormData, setEditFormData] = useState<Usuario>({
    id_usuario: 0,
    nombres_apellidos: '',
    nombre_usuario: '',
    correo: '',
    rol: 'Operador',
    estado: 'Activo',
  });

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const cargarUsuarios = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(ENDPOINTS.USUARIO);
      const json = await response.json();
      if (json.success && Array.isArray(json.data)) {
        setUsuarios(json.data);
      } else {
        setError('No se pudo obtener la lista de usuarios');
      }
    } catch (err: any) {
      setError(`Error de conexión: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const getUserPhoto = (u: Usuario) => {
    if (u.foto_url) return u.foto_url;
    const local = localStorage.getItem(`sigep_avatar_${u.id_usuario}`);
    if (local) return local;
    return DEFAULT_AVATARS[u.id_usuario % DEFAULT_AVATARS.length];
  };

  const handleGoToProfile = (u: Usuario) => {
    localStorage.setItem('enapu_view_profile_user', JSON.stringify(u));
    navigate('/perfil');
  };

  const abrirDetalle = (u: Usuario) => {
    setSelectedUser(u);
    setShowDetailModal(true);
  };

  const abrirEditar = (u: Usuario) => {
    setEditFormData({ ...u });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  // 1. CREAR USUARIO (POST)
  const handleCreateUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombres_apellidos.trim() || !formData.correo.trim()) {
      notificar('Por favor complete los campos obligatorios');
      return;
    }

    try {
      const response = await fetch(ENDPOINTS.USUARIO, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const res = await response.json();

      const nuevo: Usuario = (res.success && res.data)
        ? res.data
        : { id_usuario: Date.now(), ...formData };

      setUsuarios([nuevo, ...usuarios]);
      setShowCreateModal(false);
      setFormData({
        nombres_apellidos: '',
        nombre_usuario: '',
        correo: '',
        rol: 'Operador',
        estado: 'Activo',
      });
      notificar(`Usuario "${nuevo.nombres_apellidos}" creado exitosamente`);
    } catch (err) {
      const nuevo: Usuario = { id_usuario: Date.now(), ...formData };
      setUsuarios([nuevo, ...usuarios]);
      setShowCreateModal(false);
      notificar(`Usuario guardado localmente: "${nuevo.nombres_apellidos}"`);
    }
  };

  // 2. ACTUALIZAR USUARIO (PUT)
  const handleUpdateUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch(`${ENDPOINTS.USUARIO}/${editFormData.id_usuario}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData),
      });
    } catch (err) {
      // Procede con actualización local
    }

    setUsuarios((prev) =>
      prev.map((u) => (u.id_usuario === editFormData.id_usuario ? editFormData : u))
    );
    setShowEditModal(false);
    notificar(`Cuenta de "${editFormData.nombres_apellidos}" actualizada`);
  };

  // 3. ELIMINAR USUARIO (DELETE)
  const handleDeleteUsuario = async (id: number) => {
    if (!window.confirm('¿Confirma que desea eliminar este usuario del sistema?')) {
      return;
    }
    try {
      await fetch(`${ENDPOINTS.USUARIO}/${id}`, { method: 'DELETE' });
    } catch (err) {
      // Procede con actualización local
    }

    setUsuarios((prev) => prev.filter((u) => u.id_usuario !== id));
    setShowDetailModal(false);
    setShowEditModal(false);
    notificar('Usuario eliminado correctamente');
  };

  // Helper para obtener sedes asignadas de un usuario
  const getUserSedesList = (u: Usuario): string[] => {
    const saved = localStorage.getItem(`enapu_user_sedes_${u.id_usuario}`);
    if (saved) {
      try {
        const ids: number[] = JSON.parse(saved);
        if (Array.isArray(ids) && ids.length > 0) {
          const list = ids.map((id) => {
            const found = (terminalesDisponibles.length > 0 ? terminalesDisponibles : DEFAULT_TERMINALES)
              .find((t: any) => t.id_terminal === id);
            return found ? found.nombre.replace('Terminal Portuario de ', '') : `Sede #${id}`;
          });
          return list;
        }
      } catch (e) {}
    }
    if (u.terminal_nombre) {
      return [u.terminal_nombre.replace('Terminal Portuario de ', '')];
    }
    return ['Sede Ilo'];
  };

  const abrirPermisos = async (u: Usuario) => {
    setSelectedUser(u);
    setShowPermisosModal(true);
    setLoadingPermisos(true);

    let asignadas: number[] = [];
    const localSaved = localStorage.getItem(`enapu_user_sedes_${u.id_usuario}`);
    if (localSaved) {
      try {
        asignadas = JSON.parse(localSaved);
      } catch (e) {}
    }

    try {
      const resSedes = await fetch(`${ENDPOINTS.MENU}/sedes/${u.id_usuario}`);
      const dataSedes = await resSedes.json();
      if (dataSedes.success && dataSedes.data) {
        const disponibles = (dataSedes.data.terminalesDisponibles && dataSedes.data.terminalesDisponibles.length > 0)
          ? dataSedes.data.terminalesDisponibles
          : DEFAULT_TERMINALES;
        setTerminalesDisponibles(disponibles);

        const serverAsignadas = dataSedes.data.sedesAsignadas || [];
        if (serverAsignadas.length > 0) {
          asignadas = serverAsignadas;
        } else if (dataSedes.data.usuario?.id_terminal && asignadas.length === 0) {
          asignadas = [dataSedes.data.usuario.id_terminal];
        } else if (dataSedes.data.usuario?.acceso_sedes === 'TODAS_SEDES') {
          asignadas = disponibles.map((t: any) => t.id_terminal);
        }
        setAccesoModalSedes(dataSedes.data.usuario?.acceso_sedes || 'SOLO_UNA_SEDE');
        setTerminalSeleccionado(dataSedes.data.usuario?.id_terminal || null);
      } else {
        setTerminalesDisponibles(DEFAULT_TERMINALES);
        if (asignadas.length === 0) asignadas = [1];
      }

      const resMenu = await fetch(`${ENDPOINTS.MENU}/permisos/${u.id_usuario}`);
      const dataMenu = await resMenu.json();
      if (dataMenu.success && Array.isArray(dataMenu.data)) {
        setPermisosList(dataMenu.data);
      }
    } catch (err) {
      console.error('Error al cargar privilegios:', err);
      setTerminalesDisponibles(DEFAULT_TERMINALES);
      if (asignadas.length === 0) asignadas = [1];
    } finally {
      setSedesSeleccionadas(asignadas.length > 0 ? asignadas : [1]);
      setLoadingPermisos(false);
    }
  };

  const toggleSede = (id_terminal: number) => {
    setSedesSeleccionadas((prev) => {
      if (prev.includes(id_terminal)) {
        return prev.filter((id) => id !== id_terminal);
      } else {
        return [...prev, id_terminal];
      }
    });
  };

  const seleccionarTodasSedes = () => {
    const list = terminalesDisponibles.length > 0 ? terminalesDisponibles : DEFAULT_TERMINALES;
    setSedesSeleccionadas(list.map((t: any) => t.id_terminal));
  };

  const limpiarSedes = () => {
    setSedesSeleccionadas([]);
  };

  const togglePermiso = (id_menu: number, campo: string) => {
    setPermisosList((prev) =>
      prev.map((m) => (m.id_menu === id_menu ? { ...m, [campo]: !m[campo] } : m))
    );
  };

  const marcarTodosPermisos = (valor: boolean) => {
    setPermisosList((prev) =>
      prev.map((m) => ({
        ...m,
        puede_ver: valor,
        puede_crear: valor,
        puede_editar: valor,
        puede_eliminar: valor,
      }))
    );
  };

  const soloVerPermisos = () => {
    setPermisosList((prev) =>
      prev.map((m) => ({
        ...m,
        puede_ver: true,
        puede_crear: false,
        puede_editar: false,
        puede_eliminar: false,
      }))
    );
  };

  const guardarPrivilegios = async () => {
    if (!selectedUser) return;
    setGuardandoPermisos(true);
    try {
      localStorage.setItem(`enapu_user_sedes_${selectedUser.id_usuario}`, JSON.stringify(sedesSeleccionadas));

      const esTodas = sedesSeleccionadas.length >= terminalesDisponibles.length && terminalesDisponibles.length > 0;
      const accesoSedesPayload = esTodas ? 'TODAS_SEDES' : 'SOLO_UNA_SEDE';

      await fetch(`${ENDPOINTS.MENU}/sedes/${selectedUser.id_usuario}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          acceso_sedes: accesoSedesPayload,
          id_terminal: sedesSeleccionadas[0] || null,
          terminales_ids: sedesSeleccionadas,
        }),
      });

      for (const m of permisosList) {
        await fetch(`${ENDPOINTS.MENU}/permisos/${selectedUser.id_usuario}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id_menu: m.id_menu,
            puede_ver: m.puede_ver,
            puede_crear: m.puede_crear,
            puede_editar: m.puede_editar,
            puede_eliminar: m.puede_eliminar,
          }),
        });
      }

      notificar(`¡Privilegios de menú y ${sedesSeleccionadas.length} sede(s) actualizadas en Neon DB!`);
      setShowPermisosModal(false);
      cargarUsuarios();
    } catch (err) {
      console.error('Error al guardar privilegios:', err);
      notificar('Guardado localmente. Error de conexión con Neon DB');
      setShowPermisosModal(false);
    } finally {
      setGuardandoPermisos(false);
    }
  };

  const filteredUsuarios = usuarios.filter((u) => {
    return (
      u.nombres_apellidos?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.nombre_usuario?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.correo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.rol?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <IonPage>
      {/* 1. Header Nativo con Botón '+' Azul Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Usuarios y Roles</IonTitle>
          <IonButtons slot="end">
            <button
              type="button"
              className="users-header-add-btn"
              onClick={() => setShowCreateModal(true)}
              title="Nuevo Usuario"
            >
              <IonIcon icon={addOutline} />
            </button>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div className="users-page-container">
          {/* 2. Grilla de Cards Minimalistas con Avatar Redondo y Botón 3 Puntos */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
              <IonSpinner name="crescent" style={{ color: '#0c66e4', marginBottom: '12px' }} />
              <div>Cargando directorio de usuarios...</div>
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#ef4444' }}>
              <div>{error}</div>
              <button
                type="button"
                className="users-secondary-btn"
                style={{ marginTop: '14px' }}
                onClick={cargarUsuarios}
              >
                Reintentar
              </button>
            </div>
          ) : usuarios.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
              No se encontraron usuarios registrados.
            </div>
          ) : (
            <div className="users-grid">
              {usuarios.map((u) => {
                const photoUrl = getUserPhoto(u);
                const statusClass = u.estado === 'Activo' ? 'status-activo' : 'status-inactivo';
                const bannerBg = USER_CARD_BANNERS[Math.abs(u.id_usuario) % USER_CARD_BANNERS.length];
                const sedesList = getUserSedesList(u);

                return (
                  <div
                    className="user-modern-card"
                    key={u.id_usuario}
                    onClick={() => abrirDetalle(u)}
                    title="Clic para ver detalles de la cuenta"
                  >
                    {/* 1. Banner Superior con Degradado Azul y Formas Abstractas */}
                    <div className="user-modern-banner" style={{ background: bannerBg }}>
                      <div className="user-banner-shape shape-1" />
                      <div className="user-banner-shape shape-2" />
                      <span className="user-banner-id-tag">ENAPU #{u.id_usuario}</span>
                    </div>

                    {/* 2. Cuerpo del Card */}
                    <div className="user-modern-body">
                      {/* Fila Superior: Avatar Overlap con Borde Blanco + Botón Circular */}
                      <div className="user-modern-top-row">
                        <div className="user-modern-avatar-wrap">
                          <img
                            src={photoUrl}
                            alt={u.nombres_apellidos}
                            className="user-modern-avatar-img"
                          />
                          <span className={`user-modern-status-dot ${statusClass}`} title={`Estado: ${u.estado}`} />
                        </div>

                        {/* Botón Circular de 3 Puntos (Estilo Bookmark) */}
                        <button
                          type="button"
                          className="user-modern-circle-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPopoverUser(u);
                            setPopoverEvent(e.nativeEvent);
                            setShowUserPopover(true);
                          }}
                          title="Opciones de cuenta"
                        >
                          <IonIcon icon={ellipsisVerticalOutline} />
                        </button>
                      </div>

                      {/* Nombres y Rol */}
                      <div className="user-modern-name-block">
                        <h3 className="user-modern-name" title={u.nombres_apellidos}>
                          {u.nombres_apellidos}
                        </h3>
                        <div className="user-modern-role-text">
                          {u.rol}
                        </div>
                      </div>

                      {/* Píldoras de Sedes Asignadas (App Design, Web Design, Figma...) */}
                      <div className="user-modern-pills-row">
                        {sedesList.slice(0, 3).map((sede, sIdx) => (
                          <span key={sIdx} className="user-modern-pill">
                            {sede}
                          </span>
                        ))}
                        {sedesList.length > 3 && (
                          <span className="user-modern-pill more">
                            +{sedesList.length - 3}
                          </span>
                        )}
                      </div>

                      {/* Bloque de Métricas (3 Columnas con Divisores) */}
                      <div className="user-modern-metrics">
                        <div className="user-metric-item">
                          <div className={`user-metric-val ${statusClass}`}>
                            {u.estado}
                          </div>
                          <div className="user-metric-lbl">Estado</div>
                        </div>

                        <div className="user-metric-sep" />

                        <div className="user-metric-item">
                          <div className="user-metric-val num">
                            {sedesList.length}
                          </div>
                          <div className="user-metric-lbl">Sedes</div>
                        </div>

                        <div className="user-metric-sep" />

                        <div className="user-metric-item">
                          <div className="user-metric-val alias" title={u.correo}>
                            @{u.nombre_usuario}
                          </div>
                          <div className="user-metric-lbl">Usuario</div>
                        </div>
                      </div>

                      {/* Botón Principal Estilo Pill ("Get In Touch" -> Gestionar Privilegios) */}
                      <button
                        type="button"
                        className="user-modern-bottom-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          abrirPermisos(u);
                        }}
                      >
                        <span>Gestionar Privilegios</span>
                        <IonIcon icon={chevronForwardOutline} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 7. MODAL DETALLE DE USUARIO */}
        <IonModal
          isOpen={showDetailModal}
          onDidDismiss={() => setShowDetailModal(false)}
          initialBreakpoint={0.75}
          breakpoints={[0, 0.5, 0.75, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#eff6ff', border: '1px solid #bfdbfe', color: '#0c66e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', flexShrink: 0 }}>
                  <IonIcon icon={personCircleOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>Perfil de Usuario</div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{selectedUser?.nombres_apellidos}</h2>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowDetailModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedUser && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Usuario</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>@{selectedUser.nombre_usuario}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Correo</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#0c66e4', wordBreak: 'break-all' }}>{selectedUser.correo}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Rol</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{selectedUser.rol}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Estado</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#059669' }}>{selectedUser.estado}</div>
                  </div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={shieldCheckmarkOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>Nivel de Acceso</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>{selectedUser.rol} &bull; Sistema ENAPU S.A.</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <IonButton fill="outline" color="danger" onClick={() => handleDeleteUsuario(selectedUser.id_usuario)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={trashOutline} /> Eliminar
                  </IonButton>
                  <IonButton fill="outline" color="primary" onClick={() => abrirEditar(selectedUser)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={createOutline} /> Editar
                  </IonButton>
                  <IonButton color="primary" style={{ '--border-radius': '8px' }} onClick={() => setShowDetailModal(false)}>
                    Cerrar
                  </IonButton>
                </div>
              </div>
            )}
          </div>
        </IonModal>

        {/* 8. MODAL CREAR NUEVO USUARIO (FORMULARIO CRUD) */}
        <IonModal
          isOpen={showCreateModal}
          onDidDismiss={() => setShowCreateModal(false)}
          initialBreakpoint={0.85}
          breakpoints={[0, 0.6, 0.85, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid #e2e8f0', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#eff6ff', color: '#0c66e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                  <IonIcon icon={addOutline} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Nuevo Usuario del Sistema</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Alta de cuenta de operador o administrador</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowCreateModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleCreateUsuario}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Nombres y Apellidos</label>
                  <IonInput
                    value={formData.nombres_apellidos}
                    placeholder="Ej. Carlos Mendoza Paredes"
                    onIonInput={(e) => setFormData({ ...formData, nombres_apellidos: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Nombre de Usuario (Alias)</label>
                    <IonInput
                      value={formData.nombre_usuario}
                      placeholder="Ej. cmendoza"
                      onIonInput={(e) => setFormData({ ...formData, nombre_usuario: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Rol / Nivel</label>
                    <IonSelect
                      value={formData.rol}
                      onIonChange={(e) => setFormData({ ...formData, rol: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Operador de Muelle">Operador de Muelle (Trabajador Portuario)</IonSelectOption>
                      <IonSelectOption value="Operador">Operador de Campo</IonSelectOption>
                      <IonSelectOption value="Jefe de Terminal">Jefe de Terminal</IonSelectOption>
                      <IonSelectOption value="Analista de Operaciones y Finanzas">Analista de Operaciones y Finanzas</IonSelectOption>
                      <IonSelectOption value="Supervisor">Supervisor</IonSelectOption>
                      <IonSelectOption value="Administrador">Administrador</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Correo Electrónico</label>
                  <IonInput
                    type="email"
                    value={formData.correo}
                    placeholder="cmendoza@enapu.gob.pe"
                    onIonInput={(e) => setFormData({ ...formData, correo: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Estado</label>
                  <IonSelect
                    value={formData.estado}
                    onIonChange={(e) => setFormData({ ...formData, estado: e.detail.value })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                  >
                    <IonSelectOption value="Activo">Activo</IonSelectOption>
                    <IonSelectOption value="Inactivo">Inactivo</IonSelectOption>
                  </IonSelect>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowCreateModal(false)} style={{ '--border-radius': '8px' }}>
                    Cancelar
                  </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> Guardar Usuario
                  </IonButton>
                </div>
              </div>
            </form>
          </div>
        </IonModal>

        {/* 9. MODAL EDITAR USUARIO (ACTUALIZAR CRUD) */}
        <IonModal
          isOpen={showEditModal}
          onDidDismiss={() => setShowEditModal(false)}
          initialBreakpoint={0.85}
          breakpoints={[0, 0.6, 0.85, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid #e2e8f0', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#eff6ff', color: '#0c66e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                  <IonIcon icon={createOutline} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Editar Usuario</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Actualización de ID #{editFormData.id_usuario}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleUpdateUsuario}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Nombres y Apellidos</label>
                  <IonInput
                    value={editFormData.nombres_apellidos}
                    onIonInput={(e) => setEditFormData({ ...editFormData, nombres_apellidos: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Alias</label>
                    <IonInput
                      value={editFormData.nombre_usuario}
                      onIonInput={(e) => setEditFormData({ ...editFormData, nombre_usuario: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Rol</label>
                    <IonSelect
                      value={editFormData.rol}
                      onIonChange={(e) => setEditFormData({ ...editFormData, rol: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Operador de Muelle">Operador de Muelle (Trabajador Portuario)</IonSelectOption>
                      <IonSelectOption value="Operador">Operador de Campo</IonSelectOption>
                      <IonSelectOption value="Jefe de Terminal">Jefe de Terminal</IonSelectOption>
                      <IonSelectOption value="Analista de Operaciones y Finanzas">Analista de Operaciones y Finanzas</IonSelectOption>
                      <IonSelectOption value="Supervisor">Supervisor</IonSelectOption>
                      <IonSelectOption value="Administrador">Administrador</IonSelectOption>
                    </IonSelect>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Correo</label>
                  <IonInput
                    type="email"
                    value={editFormData.correo}
                    onIonInput={(e) => setEditFormData({ ...editFormData, correo: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Estado</label>
                  <IonSelect
                    value={editFormData.estado}
                    onIonChange={(e) => setEditFormData({ ...editFormData, estado: e.detail.value })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                  >
                    <IonSelectOption value="Activo">Activo</IonSelectOption>
                    <IonSelectOption value="Inactivo">Inactivo</IonSelectOption>
                  </IonSelect>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowEditModal(false)} style={{ '--border-radius': '8px' }}>
                    Cancelar
                  </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> Guardar Cambios
                  </IonButton>
                </div>
              </div>
            </form>
          </div>
        </IonModal>

        {/* MODAL 100% NATIVO IONIC (SIN ESTILO IPHONE / SHEET) */}
        <IonModal
          isOpen={showPermisosModal}
          onDidDismiss={() => setShowPermisosModal(false)}
        >
          <IonHeader>
            <IonToolbar>
              <IonButtons slot="start">
                <IonButton color="medium" onClick={() => setShowPermisosModal(false)}>
                  Cancelar
                </IonButton>
              </IonButtons>
              <IonTitle>Privilegios de Menú y Sedes</IonTitle>
              <IonButtons slot="end">
                <IonButton
                  strong={true}
                  color="primary"
                  onClick={guardarPrivilegios}
                  disabled={guardandoPermisos}
                >
                  {guardandoPermisos ? <IonSpinner name="crescent" color="primary" /> : 'Confirmar'}
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>

          <IonContent className="ion-padding">
            {loadingPermisos ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
                <IonSpinner name="crescent" color="primary" />
                <div style={{ marginTop: '12px', fontWeight: 600 }}>Cargando privilegios y sedes desde Neon DB...</div>
              </div>
            ) : (
              <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '30px' }}>
                {/* Banner de Usuario */}
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '12px 18px', marginBottom: '18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                  <div>
                    <span style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600 }}>Usuario seleccionado: </span>
                    <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{selectedUser?.nombres_apellidos}</strong>
                    <span style={{ fontSize: '0.84rem', color: '#64748b' }}> (@{selectedUser?.nombre_usuario})</span>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, background: '#eff6ff', color: '#0c66e4', padding: '4px 10px', borderRadius: '6px', border: '1px solid #bfdbfe' }}>
                      ROL: {selectedUser?.rol}
                    </span>
                  </div>
                </div>

                {/* SECCIÓN 1: SEDES PORTUARIAS ASIGNADAS (MULTI-SEDE POSTMAN AZUL) */}
                <div className="sedes-section-box">
                  <div className="sedes-header-bar">
                    <div className="sedes-title-group">
                      <IonIcon icon={businessOutline} className="sedes-icon-primary" />
                      <span className="sedes-title-text">Sedes Portuarias Asignadas</span>
                      <span className={`sedes-count-badge ${sedesSeleccionadas.length >= (terminalesDisponibles.length || 1) ? 'all' : ''}`}>
                        {sedesSeleccionadas.length === 0
                          ? 'Ninguna sede'
                          : sedesSeleccionadas.length >= (terminalesDisponibles.length || 1)
                          ? 'Todas las Sedes (Nacional)'
                          : `${sedesSeleccionadas.length} sede(s) asignada(s)`}
                      </span>
                    </div>

                    <div className="sedes-actions-row">
                      <button
                        type="button"
                        className="sedes-action-pill"
                        onClick={seleccionarTodasSedes}
                        title="Seleccionar todas las sedes del país"
                      >
                        <IonIcon icon={checkmarkCircleOutline} />
                        Todas las Sedes
                      </button>
                      <button
                        type="button"
                        className="sedes-action-pill secondary"
                        onClick={limpiarSedes}
                        title="Desmarcar todas las sedes"
                      >
                        Limpiar
                      </button>
                    </div>
                  </div>

                  <p className="sedes-instruction-note">
                    Elige una o más sedes portuarias a las que tendrá autorización comercial y operativa:
                  </p>

                  {/* Grilla de Sedes Portuarias */}
                  <div className="sedes-cards-grid">
                    {(terminalesDisponibles.length > 0 ? terminalesDisponibles : DEFAULT_TERMINALES).map((t: any) => {
                      const isSelected = sedesSeleccionadas.includes(t.id_terminal);
                      return (
                        <div
                          key={t.id_terminal}
                          className={`sede-card-item ${isSelected ? 'selected' : ''}`}
                          onClick={() => toggleSede(t.id_terminal)}
                        >
                          <div className="sede-card-check">
                            {isSelected ? (
                              <IonIcon icon={checkmarkCircleOutline} />
                            ) : (
                              <div className="sede-card-check-empty" />
                            )}
                          </div>
                          <div className="sede-card-info">
                            <div className="sede-card-name">{t.nombre}</div>
                            <div className="sede-card-meta">
                              {t.departamento || 'Perú'} {t.tipo_via ? `• ${t.tipo_via}` : ''}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* SECCIÓN 2: PRIVILEGIOS POR MÓDULO DE MENÚ CON OVERFLOW PERFECTO */}
                <div className="permisos-section-box">
                  <div className="permisos-header-bar">
                    <div className="permisos-title-group">
                      <IonIcon icon={layersOutline} className="permisos-icon-primary" />
                      <span className="permisos-title-text">Privilegios por Módulo de Menú</span>
                      <span className="permisos-count-pill">{permisosList.length} Módulos</span>
                    </div>

                    <div className="permisos-bulk-actions">
                      <button
                        type="button"
                        className="permisos-action-pill"
                        onClick={() => marcarTodosPermisos(true)}
                        title="Conceder todos los permisos a todos los módulos"
                      >
                        <IonIcon icon={checkboxOutline} />
                        Marcar Todo
                      </button>
                      <button
                        type="button"
                        className="permisos-action-pill"
                        onClick={soloVerPermisos}
                        title="Conceder solo permiso de visualización"
                      >
                        <IonIcon icon={eyeOutline} />
                        Solo Ver
                      </button>
                      <button
                        type="button"
                        className="permisos-action-pill secondary"
                        onClick={() => marcarTodosPermisos(false)}
                        title="Desmarcar todos los permisos"
                      >
                        Desmarcar Todo
                      </button>
                    </div>
                  </div>

                  {/* Contenedor de la Tabla con Sticky Header y Scroll Vertical */}
                  <div className="permisos-table-container">
                    <table className="permisos-table">
                      <thead>
                        <tr>
                          <th style={{ width: '40%' }}>Menú / Módulo</th>
                          <th style={{ textAlign: 'center', width: '15%' }}>Ver</th>
                          <th style={{ textAlign: 'center', width: '15%' }}>Crear</th>
                          <th style={{ textAlign: 'center', width: '15%' }}>Editar</th>
                          <th style={{ textAlign: 'center', width: '15%' }}>Eliminar</th>
                        </tr>
                      </thead>
                      <tbody>
                        {permisosList.map((m: any) => (
                          <tr key={m.id_menu}>
                            <td>
                              <div className="permiso-row-title">{m.titulo}</div>
                              <div className="permiso-row-meta">Ruta: {m.ruta} &bull; Sección: {m.seccion}</div>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <input
                                type="checkbox"
                                className="permiso-custom-checkbox"
                                checked={!!m.puede_ver}
                                onChange={() => togglePermiso(m.id_menu, 'puede_ver')}
                              />
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <input
                                type="checkbox"
                                className="permiso-custom-checkbox"
                                checked={!!m.puede_crear}
                                onChange={() => togglePermiso(m.id_menu, 'puede_crear')}
                              />
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <input
                                type="checkbox"
                                className="permiso-custom-checkbox"
                                checked={!!m.puede_editar}
                                onChange={() => togglePermiso(m.id_menu, 'puede_editar')}
                              />
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <input
                                type="checkbox"
                                className="permiso-custom-checkbox danger"
                                checked={!!m.puede_eliminar}
                                onChange={() => togglePermiso(m.id_menu, 'puede_eliminar')}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Acciones al pie del contenido */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowPermisosModal(false)} style={{ '--border-radius': '8px' }}>
                    Cancelar
                  </IonButton>
                  <IonButton
                    color="primary"
                    disabled={guardandoPermisos}
                    onClick={guardarPrivilegios}
                    style={{ '--border-radius': '8px', fontWeight: 700 }}
                  >
                    {guardandoPermisos ? (
                      <IonSpinner name="crescent" color="light" />
                    ) : (
                      <>
                        <IonIcon slot="start" icon={saveOutline} />
                        Guardar Privilegios en Neon DB
                      </>
                    )}
                  </IonButton>
                </div>
              </div>
            )}
          </IonContent>
        </IonModal>

        {/* POPOVER DE OPCIONES DE TRES PUNTOS */}
        <IonPopover
          isOpen={showUserPopover}
          event={popoverEvent}
          onDidDismiss={() => {
            setShowUserPopover(false);
            setPopoverUser(null);
          }}
          dismissOnSelect={true}
          className="user-actions-popover"
        >
          <div className="user-popover-list">
            <button
              type="button"
              className="user-popover-item"
              onClick={() => {
                if (popoverUser) handleGoToProfile(popoverUser);
              }}
            >
              <IonIcon icon={personOutline} />
              <span>Ver Perfil</span>
            </button>

            <button
              type="button"
              className="user-popover-item"
              onClick={() => {
                if (popoverUser) abrirPermisos(popoverUser);
              }}
            >
              <IonIcon icon={keyOutline} />
              <span>Permisos y Sedes</span>
            </button>

            <button
              type="button"
              className="user-popover-item"
              onClick={() => {
                if (popoverUser) abrirEditar(popoverUser);
              }}
            >
              <IonIcon icon={createOutline} />
              <span>Editar Cuenta</span>
            </button>

            <button
              type="button"
              className="user-popover-item danger"
              onClick={() => {
                if (popoverUser) handleDeleteUsuario(popoverUser.id_usuario);
              }}
            >
              <IonIcon icon={trashOutline} />
              <span>Eliminar Usuario</span>
            </button>
          </div>
        </IonPopover>

        {/* 10. TOAST NOTIFICADOR */}
        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2500}
          position="bottom"
          color="dark"
        />
      </IonContent>
    </IonPage>
  );
};

export default Usuarios;
