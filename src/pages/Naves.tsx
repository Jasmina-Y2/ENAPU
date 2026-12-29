import React, { useMemo, useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonMenuButton,
  IonModal,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToast,
  IonToolbar,
  IonButton,
} from '@ionic/react';
import {
  addOutline,
  boatOutline,
  closeOutline,
  cloudUploadOutline,
  createOutline,
  documentTextOutline,
  imageOutline,
  personOutline,
  saveOutline,
  trashOutline,
} from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import { FleetDocumentMeta, NaveItem, useFleet } from '../context/FleetContext';
import { saveFleetFileData } from '../utils/docStorage';
import './Naves.css';
import { useLanguage } from '../context/LanguageContext';

const FLEET_FALLBACK_IMAGES: Record<string, string> = {
  portacontenedores: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=800&q=80',
  granelero: 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=800&q=80',
  fluvial: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
  barcaza: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
  petrolero: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=800&q=80',
};

const resolveNaveImage = (tipo: string, customUrl?: string): string => {
  if (customUrl && customUrl.trim()) return customUrl;
  const lower = (tipo || '').toLowerCase();
  for (const [key, url] of Object.entries(FLEET_FALLBACK_IMAGES)) {
    if (lower.includes(key)) return url;
  }
  return 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=800&q=80';
};

const Naves: React.FC = () => {
  const { tr } = useLanguage();
  const { user, empresas } = useAuth();
  const { naves, solicitudes, registrarNaveOFlota, actualizarNave, eliminarNave } = useFleet();

  const [selectedNave, setSelectedNave] = useState<NaveItem | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  const [destinoFlota, setDestinoFlota] = useState<'propia' | 'empresa'>('propia');
  const [fleetDoc, setFleetDoc] = useState<{ meta: FleetDocumentMeta; dataUrl: string } | null>(null);
  const [fleetImg, setFleetImg] = useState<string>('');
  const [formData, setFormData] = useState({
    nombre: '',
    imo: '',
    bandera: 'Perú',
    tipo: 'Portacontenedores',
    trb: '50,000 TRB',
    estado: 'Operativo',
    flota_nombre: '',
    empresa_id: empresas[0]?.id || '',
    mensaje: '',
  });

  const [editFormData, setEditFormData] = useState<NaveItem>({
    id: 0,
    nombre: '',
    imo: '',
    bandera: 'Panamá',
    tipo: 'Portacontenedores',
    trb: '50,000 TRB',
    estado: 'Operativo',
  });

  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  const abrirDetalle = (n: NaveItem) => {
    setSelectedNave(n);
    setShowDetailModal(true);
  };

  const abrirEditar = (n: NaveItem) => {
    setEditFormData({ ...n });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  const handleCreateNave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim() || !formData.imo.trim()) {
      notificar(tr("Por favor ingrese el nombre del buque y su matrícula/IMO"));
      return;
    }
    if (destinoFlota === 'empresa' && !formData.empresa_id) {
      notificar(tr("Seleccione la empresa a la que pertenece la nueva flota"));
      return;
    }

    const targetEmpresa =
      destinoFlota === 'empresa'
        ? empresas.find((emp) => emp.id === formData.empresa_id)
        : isEmpresaUser
          ? empresas.find((emp) => emp.id === user?.empresa_id) || {
              id: user?.empresa_id || `emp-${user?.nombre_usuario || 'empresa'}`,
              razon_social: userEmpresaNombre || 'Mi Empresa',
            }
          : undefined;

    const esMismaEmpresa =
      isEmpresaUser &&
      (destinoFlota === 'propia' ||
        Boolean(user?.empresa_id && targetEmpresa?.id && user.empresa_id === targetEmpresa.id));

    let docMeta: FleetDocumentMeta | undefined;
    if (fleetDoc) {
      const storageKey = `fleet_doc_${Date.now()}`;
      await saveFleetFileData(storageKey, fleetDoc.dataUrl);
      docMeta = { ...fleetDoc.meta, storageKey };
    }

    const { nave, solicitud } = await registrarNaveOFlota({
      nombre: formData.nombre,
      imo: formData.imo,
      bandera: formData.bandera,
      tipo: formData.tipo,
      trb: formData.trb,
      estado: formData.estado,
      imagen_url: fleetImg || undefined,
      flota_nombre:
        formData.flota_nombre.trim() ||
        (destinoFlota === 'empresa' ? 'Nueva Flota Corporativa' : 'Nave Propia'),
      empresa_id: targetEmpresa?.id,
      empresa_nombre: targetEmpresa?.razon_social,
      propietario_usuario: user?.nombre_usuario,
      propietario_nombre: user?.nombres_apellidos,
      propietario_correo: user?.correo,
      propietario_dni: user?.dni,
      propietario_telefono: user?.telefono,
      propietario_verificado: user?.activado_por_enapu === true,
      documento_pdf: docMeta,
      mensaje: formData.mensaje,
      es_propia: destinoFlota === 'propia',
      creado_por_empresa_misma: esMismaEmpresa,
    });

    setShowCreateModal(false);
    setFleetDoc(null);
    setFleetImg('');
    setFormData({
      nombre: '',
      imo: '',
      bandera: 'Perú',
      tipo: 'Portacontenedores',
      trb: '50,000 TRB',
      estado: 'Operativo',
      flota_nombre: '',
      empresa_id: empresas[0]?.id || '',
      mensaje: '',
    });

    if (solicitud) {
      notificar(`Solicitud de flota enviada a "${solicitud.empresaNombre}" para su aprobación.`);
    } else {
      notificar(`Buque "${nave.nombre}" registrado en padrón`);
    }
  };

  const handleUpdateNave = async (e: React.FormEvent) => {
    e.preventDefault();
    await actualizarNave(editFormData);
    setShowEditModal(false);
    notificar(`Ficha de "${editFormData.nombre}" actualizada`);
  };

  const handleDeleteNave = async (id: number) => {
    if (!window.confirm('¿Confirma que desea eliminar este buque del registro?')) {
      return;
    }
    await eliminarNave(id);
    setShowDetailModal(false);
    setShowEditModal(false);
    notificar(tr("Nave eliminada del padrón marítimo"));
  };

  const isEmpresaUser = user?.tipo_cuenta === 'empresa' || user?.rol === 'Empresa';
  const userEmpresaNombre =
    user?.empresa_nombre || user?.razon_social || user?.nombres_apellidos || '';

  const visibleNaves = useMemo(() => {
    return naves.filter((n) => {
      if (n.estado === 'Pendiente de Aprobación' || n.estado === 'Rechazada') {
        return false;
      }
      if (isEmpresaUser) {
        return (
          (Boolean(user?.empresa_id) && n.empresa_id === user?.empresa_id) ||
          (Boolean(userEmpresaNombre) &&
            Boolean(n.empresa_nombre) &&
            n.empresa_nombre!.toLowerCase() === userEmpresaNombre.toLowerCase())
        );
      }
      return true;
    });
  }, [naves, isEmpresaUser, user?.empresa_id, userEmpresaNombre]);

  const getStatusClass = (estado: string) => {
    if (estado === 'Operativo') return 'status-operativo';
    return 'status-mantenimiento';
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>{tr("Control de Naves y Flotas")}</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div className="naves-page-container">
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '14px' }}>
            <button
              type="button"
              className="naves-primary-btn"
              onClick={() => setShowCreateModal(true)}
            >
              {tr("+ Nueva Flota / Nave")} </button>
          </div>

          {visibleNaves.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
              {tr("No hay naves registradas todavía.")} </div>
          ) : (
            <div className="naves-grid">
              {visibleNaves.map((n) => {
                const matchedSolImg = solicitudes.find((s) => s.naveId === n.id)?.imagen_url;
                const shipPhoto = resolveNaveImage(n.tipo, n.imagen_url || matchedSolImg);
                return (
                <div
                  className="nave-card"
                  key={n.id}
                  onClick={() => abrirDetalle(n)}
                  title={tr("Toca para ver ficha técnica")}
                >
                  <div className="nave-card-photo-wrap">
                    <img
                      src={shipPhoto}
                      alt={n.nombre}
                      className="nave-card-photo"
                    />
                  </div>
                  <div className="nave-card-header">
                    <div>
                      <h3 className="nave-card-name">{n.nombre}</h3>
                      <div className="nave-card-meta">
                        <span>{n.imo}</span>
                        <span>&bull;</span>
                        <span>{n.flota_nombre || `ID #${n.id}`}</span>
                      </div>
                    </div>

                    <div
                      className={`nave-card-status ${getStatusClass(n.estado)}`}
                      style={
                        n.estado === 'Pendiente de Aprobación'
                          ? { background: '#fef3c7', color: '#b45309', borderColor: '#fde68a' }
                          : n.estado === 'Rechazada'
                            ? { background: '#fef2f2', color: '#dc2626', borderColor: '#fecaca' }
                            : undefined
                      }
                    >
                      {n.estado}
                    </div>
                  </div>

                  <div className="nave-card-body">
                    <div className="nave-card-field">
                      <span className="nave-field-label">{tr("Tipo")}</span>
                      <span className="nave-field-value">{n.tipo}</span>
                    </div>

                    <div className="nave-card-field">
                      <span className="nave-field-label">{tr("Bandera")}</span>
                      <span className="nave-field-value">{n.bandera}</span>
                    </div>

                    <div className="nave-card-field">
                      <span className="nave-field-label">{tr("Capacidad")}</span>
                      <span className="nave-field-value highlight">{n.trb}</span>
                    </div>

                    {(n.empresa_nombre || n.propietario_nombre) && (
                      <div className="nave-card-field" style={{ gridColumn: '1 / -1' }}>
                        <span className="nave-field-label">
                          {n.empresa_nombre ? 'Empresa / Naviera' : 'Propietario'}
                        </span>
                        <span className="nave-field-value">
                          {n.empresa_nombre || n.propietario_nombre}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="nave-card-footer">
                    <button
                      type="button"
                      className="nave-btn-subtle"
                      onClick={(e) => {
                        e.stopPropagation();
                        abrirEditar(n);
                      }}
                    >
                      {tr("Editar")} </button>
                    <button
                      type="button"
                      className="nave-btn-subtle danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteNave(n.id);
                      }}
                    >
                      {tr("Eliminar")} </button>
                  </div>
                </div>
                );
              })}
            </div>
          )}
        </div>

        {/* MODAL DETALLE DE NAVE */}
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
                  <IonIcon icon={boatOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>
                    {selectedNave?.flota_nombre || 'Ficha Técnica Naval'}
                  </div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{selectedNave?.nombre}</h2>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowDetailModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedNave && (
              <div>
                <div style={{ marginBottom: '16px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                  <img
                    src={resolveNaveImage(
                      selectedNave.tipo,
                      selectedNave.imagen_url || solicitudes.find((s) => s.naveId === selectedNave.id)?.imagen_url
                    )}
                    alt={selectedNave.nombre}
                    style={{ width: '100%', maxHeight: '220px', objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Matrícula IMO")}</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>{selectedNave.imo}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Bandera")}</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0c66e4' }}>{selectedNave.bandera}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Tipo")}</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>{selectedNave.tipo}</div>
                  </div>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{tr("Capacidad")}</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#0f172a' }}>{selectedNave.trb}</div>
                  </div>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={personOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>
                      {selectedNave.empresa_nombre ? 'Empresa Vinculada' : 'Titular / Responsable'}
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>
                      {selectedNave.empresa_nombre || selectedNave.propietario_nombre || 'ENAPU S.A.'} &bull; {selectedNave.estado}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <IonButton fill="outline" color="danger" onClick={() => handleDeleteNave(selectedNave.id)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={trashOutline} /> {tr("Eliminar")} </IonButton>
                  <IonButton fill="outline" color="primary" onClick={() => abrirEditar(selectedNave)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={createOutline} /> {tr("Editar")} </IonButton>
                  <IonButton color="primary" style={{ '--border-radius': '8px' }} onClick={() => setShowDetailModal(false)}>
                    {tr("Cerrar")} </IonButton>
                </div>
              </div>
            )}
          </div>
        </IonModal>

        {/* MODAL CREAR NUEVA FLOTA / NAVE */}
        <IonModal
          isOpen={showCreateModal}
          onDidDismiss={() => setShowCreateModal(false)}
        >
          <IonHeader>
            <IonToolbar>
              <IonTitle>{tr("Nueva Flota / Nave")}</IonTitle>
              <IonButtons slot="end">
                <IonButton color="medium" onClick={() => setShowCreateModal(false)}>
                  <IonIcon icon={closeOutline} style={{ fontSize: '24px' }} />
                </IonButton>
              </IonButtons>
            </IonToolbar>
          </IonHeader>

          <IonContent className="ion-padding" style={{ '--background': '#f8fafc' } as React.CSSProperties}>
            <form onSubmit={handleCreateNave} style={{ maxWidth: '680px', margin: '0 auto', paddingBottom: '28px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {!isEmpresaUser && (
                <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '10px' }}>
                    {tr("Tipo de Registro")} </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setDestinoFlota('propia')}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '8px',
                        border: destinoFlota === 'propia' ? '2px solid #0c66e4' : '1px solid #cbd5e1',
                        background: destinoFlota === 'propia' ? '#eff6ff' : '#ffffff',
                        color: destinoFlota === 'propia' ? '#0c66e4' : '#475569',
                        fontWeight: 700,
                        fontSize: '0.84rem',
                        cursor: 'pointer',
                      }}
                    >
                      {tr("Nave Propia (Directa)")} </button>
                    <button
                      type="button"
                      onClick={() => setDestinoFlota('empresa')}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '8px',
                        border: destinoFlota === 'empresa' ? '2px solid #0c66e4' : '1px solid #cbd5e1',
                        background: destinoFlota === 'empresa' ? '#eff6ff' : '#ffffff',
                        color: destinoFlota === 'empresa' ? '#0c66e4' : '#475569',
                        fontWeight: 700,
                        fontSize: '0.84rem',
                        cursor: 'pointer',
                      }}
                    >
                      {tr("Nueva Flota para Empresa")} </button>
                  </div>

                  {destinoFlota === 'empresa' && (
                    <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div>
                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                          {tr("Empresa Destino *")} </label>
                        <select
                          value={formData.empresa_id}
                          onChange={(e) => setFormData({ ...formData, empresa_id: e.target.value })}
                          style={{
                            width: '100%',
                            border: '1px solid #cbd5e1',
                            borderRadius: '8px',
                            padding: '10px 12px',
                            fontSize: '0.88rem',
                            background: '#ffffff',
                            color: '#0f172a',
                          }}
                        >
                          {empresas.map((emp) => (
                            <option key={emp.id} value={emp.id}>
                              {emp.razon_social} (RUC: {emp.ruc})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                          {tr("Mensaje para la Empresa (opcional)")} </label>
                        <input
                          type="text"
                          value={formData.mensaje}
                          placeholder="Ej. Solicito incorporar esta flota para operaciones en Ilo"
                          onChange={(e) => setFormData({ ...formData, mensaje: e.target.value })}
                          style={{
                            width: '100%',
                            boxSizing: 'border-box',
                            border: '1px solid #cbd5e1',
                            borderRadius: '8px',
                            padding: '10px 12px',
                            fontSize: '0.88rem',
                            background: '#ffffff',
                            color: '#0f172a',
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Card 1: Datos de la Flota y Nave */}
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', fontWeight: 800, color: '#0c66e4', textTransform: 'uppercase' }}>
                  <IonIcon icon={boatOutline} style={{ fontSize: '16px' }} />
                  <span>{tr("Datos de la Flota y Embarcación")}</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                      {tr("Nombre de la Flota")} </label>
                    <input
                      type="text"
                      value={formData.flota_nombre}
                      placeholder={isEmpresaUser ? `Flota ${userEmpresaNombre}` : 'Ej. Flota Sur Pacífico'}
                      onChange={(e) => setFormData({ ...formData, flota_nombre: e.target.value })}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '0.88rem',
                        color: '#0f172a',
                        background: '#ffffff',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                      {tr("Nombre del Buque / Nave *")} </label>
                    <input
                      type="text"
                      value={formData.nombre}
                      placeholder="Ej. B/M PACÍFICO I"
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '0.88rem',
                        color: '#0f172a',
                        background: '#ffffff',
                      }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                      {tr("Matrícula / IMO *")} </label>
                    <input
                      type="text"
                      value={formData.imo}
                      placeholder="IMO 9811000"
                      onChange={(e) => setFormData({ ...formData, imo: e.target.value })}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '0.88rem',
                        color: '#0f172a',
                        background: '#ffffff',
                      }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                      {tr("Bandera *")} </label>
                    <input
                      type="text"
                      value={formData.bandera}
                      placeholder="Perú, Panamá..."
                      onChange={(e) => setFormData({ ...formData, bandera: e.target.value })}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '0.88rem',
                        color: '#0f172a',
                        background: '#ffffff',
                      }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                      {tr("Tipo de Embarcación")} </label>
                    <select
                      value={formData.tipo}
                      onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                      style={{
                        width: '100%',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '0.88rem',
                        color: '#0f172a',
                        background: '#ffffff',
                      }}
                    >
                      <option value="Portacontenedores">{tr("Portacontenedores")}</option>
                      <option value="Granelero">{tr("Granelero")}</option>
                      <option value="Barcaza Fluvial">{tr("Barcaza Fluvial")}</option>
                      <option value="Pesquero / Embarcación Propia">{tr("Pesquero / Embarcación Propia")}</option>
                      <option value="Petrolero">{tr("Petrolero")}</option>
                      <option value="Remolcador">{tr("Remolcador")}</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#334155', display: 'block', marginBottom: '5px' }}>
                      {tr("Capacidad (TRB) *")} </label>
                    <input
                      type="text"
                      value={formData.trb}
                      placeholder="Ej. 90,000 TRB"
                      onChange={(e) => setFormData({ ...formData, trb: e.target.value })}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        border: '1px solid #cbd5e1',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        fontSize: '0.88rem',
                        color: '#0f172a',
                        background: '#ffffff',
                      }}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Card 2: Foto del Barco y Documento PDF */}
              <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.78rem', fontWeight: 800, color: '#0c66e4', textTransform: 'uppercase' }}>
                  <IonIcon icon={documentTextOutline} style={{ fontSize: '16px' }} />
                  <span>{tr("Foto del Barco y Documentos Oficiales")}</span>
                </div>

                <input
                  id="naves-new-photo-input"
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => setFleetImg((reader.result as string) || '');
                    reader.readAsDataURL(file);
                  }}
                />

                <input
                  id="naves-new-pdf-input"
                  type="file"
                  accept=".pdf,application/pdf,image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      setFleetDoc({
                        meta: {
                          nombreArchivo: file.name,
                          tipoArchivo: file.type || 'application/pdf',
                          fechaSubida: new Date().toISOString().split('T')[0],
                        },
                        dataUrl: (reader.result as string) || '',
                      });
                    };
                    reader.readAsDataURL(file);
                  }}
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {fleetImg ? (
                    <div style={{ border: '1px solid #cbd5e1', borderRadius: '10px', padding: '10px', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <img
                        src={fleetImg}
                        alt="Vista previa nave"
                        style={{ width: '100%', height: '105px', objectFit: 'cover', borderRadius: '6px' }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                        <label
                          htmlFor="naves-new-photo-input"
                          style={{ fontSize: '0.76rem', fontWeight: 700, color: '#0c66e4', cursor: 'pointer' }}
                        >
                          {tr("Cambiar foto")} </label>
                        <button
                          type="button"
                          onClick={() => setFleetImg('')}
                          style={{ background: 'none', border: 'none', color: '#dc2626', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}
                        >
                          {tr("Quitar")} </button>
                      </div>
                    </div>
                  ) : (
                    <label
                      htmlFor="naves-new-photo-input"
                      style={{
                        border: '1.5px dashed #93c5fd',
                        borderRadius: '10px',
                        padding: '18px 12px',
                        background: '#f8fbff',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                        textAlign: 'center',
                      }}
                    >
                      <IonIcon icon={imageOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0c66e4' }}>{tr("Subir Foto del Barco")}</span>
                      <span style={{ fontSize: '0.72rem', color: '#64748b' }}>JPG, PNG o WebP</span>
                    </label>
                  )}

                  {fleetDoc ? (
                    <div style={{ border: '1px solid #bfdbfe', borderRadius: '10px', padding: '12px', background: '#eff6ff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <IonIcon icon={documentTextOutline} style={{ fontSize: '22px', color: '#0c66e4', flexShrink: 0 }} />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', wordBreak: 'break-word' }}>
                            {fleetDoc.meta.nombreArchivo}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{tr("PDF adjuntado")}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label
                          htmlFor="naves-new-pdf-input"
                          style={{ fontSize: '0.76rem', fontWeight: 700, color: '#0c66e4', cursor: 'pointer' }}
                        >
                          {tr("Cambiar PDF")} </label>
                        <button
                          type="button"
                          onClick={() => setFleetDoc(null)}
                          style={{ background: 'none', border: 'none', color: '#dc2626', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer' }}
                        >
                          {tr("Quitar")} </button>
                      </div>
                    </div>
                  ) : (
                    <label
                      htmlFor="naves-new-pdf-input"
                      style={{
                        border: '1.5px dashed #cbd5e1',
                        borderRadius: '10px',
                        padding: '18px 12px',
                        background: '#f8fafc',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                        textAlign: 'center',
                      }}
                    >
                      <IonIcon icon={cloudUploadOutline} style={{ fontSize: '24px', color: '#475569' }} />
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#334155' }}>{tr("Subir PDF Oficial")}</span>
                      <span style={{ fontSize: '0.72rem', color: '#64748b' }}>{tr("Matrícula o Certificado")}</span>
                    </label>
                  )}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '12px', marginTop: '4px' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '10px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    color: '#475569',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {tr("Cancelar")} </button>
                <button
                  type="submit"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    padding: '12px 16px',
                    borderRadius: '10px',
                    border: 'none',
                    background: '#0c66e4',
                    color: '#ffffff',
                    fontSize: '0.9rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <IonIcon icon={saveOutline} style={{ fontSize: '18px' }} />
                  <span>
                    {!isEmpresaUser && destinoFlota === 'empresa' ? 'Enviar Solicitud' : 'Guardar Flota / Nave'}
                  </span>
                </button>
              </div>
            </form>
          </IonContent>
        </IonModal>

        {/* MODAL EDITAR NAVE */}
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
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>{tr("Editar Nave")}</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>{tr("Actualización de ID #")}{editFormData.id}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleUpdateNave}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Nombre")}</label>
                  <IonInput
                    value={editFormData.nombre}
                    onIonInput={(e) => setEditFormData({ ...editFormData, nombre: e.detail.value! })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>IMO</label>
                    <IonInput
                      value={editFormData.imo}
                      onIonInput={(e) => setEditFormData({ ...editFormData, imo: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Bandera")}</label>
                    <IonInput
                      value={editFormData.bandera}
                      onIonInput={(e) => setEditFormData({ ...editFormData, bandera: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Tipo")}</label>
                    <IonSelect
                      value={editFormData.tipo}
                      onIonChange={(e) => setEditFormData({ ...editFormData, tipo: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                    >
                      <IonSelectOption value="Portacontenedores">{tr("Portacontenedores")}</IonSelectOption>
                      <IonSelectOption value="Granelero">{tr("Granelero")}</IonSelectOption>
                      <IonSelectOption value="Barcaza Fluvial">{tr("Barcaza Fluvial")}</IonSelectOption>
                      <IonSelectOption value="Pesquero / Embarcación Propia">{tr("Pesquero / Embarcación Propia")}</IonSelectOption>
                      <IonSelectOption value="Petrolero">{tr("Petrolero")}</IonSelectOption>
                    </IonSelect>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Capacidad")}</label>
                    <IonInput
                      value={editFormData.trb}
                      onIonInput={(e) => setEditFormData({ ...editFormData, trb: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Estado")}</label>
                  <IonSelect
                    value={editFormData.estado}
                    onIonChange={(e) => setEditFormData({ ...editFormData, estado: e.detail.value })}
                    style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                  >
                    <IonSelectOption value="Operativo">{tr("Operativo")}</IonSelectOption>
                    <IonSelectOption value="Mantenimiento">{tr("Mantenimiento")}</IonSelectOption>
                    <IonSelectOption value="Pendiente de Aprobación">{tr("Pendiente de Aprobación")}</IonSelectOption>
                  </IonSelect>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Foto de la Nave (opcional)")}</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => setFleetImg((reader.result as string) || '');
                        reader.readAsDataURL(file);
                      }}
                      style={{ fontSize: '0.78rem', width: '100%' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>{tr("Documento PDF de Respaldo")}</label>
                    <input
                      type="file"
                      accept=".pdf,application/pdf,image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          setFleetDoc({
                            meta: {
                              nombreArchivo: file.name,
                              tipoArchivo: file.type || 'application/pdf',
                              fechaSubida: new Date().toISOString().split('T')[0],
                            },
                            dataUrl: (reader.result as string) || '',
                          });
                        };
                        reader.readAsDataURL(file);
                      }}
                      style={{ fontSize: '0.78rem', width: '100%' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '16px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowEditModal(false)} style={{ '--border-radius': '8px' }}>
                    {tr("Cancelar")} </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 600 }}>
                    <IonIcon slot="start" icon={saveOutline} /> {tr("Guardar Cambios")} </IonButton>
                </div>
              </div>
            </form>
          </div>
        </IonModal>

        <IonToast
          isOpen={showToast}
          onDidDismiss={() => setShowToast(false)}
          message={toastMessage}
          duration={2600}
          position="bottom"
          color="dark"
        />
      </IonContent>
    </IonPage>
  );
};

export default Naves;
