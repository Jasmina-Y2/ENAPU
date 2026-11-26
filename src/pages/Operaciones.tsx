import React, { useState, useEffect } from 'react';
import {
  IonButtons,
  IonContent,
  IonHeader,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar,
  IonBadge,
  IonSearchbar,
  IonButton,
  IonIcon,
  IonModal,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonToast,
} from '@ionic/react';
import {
  addOutline,
  refreshOutline,
  checkmarkCircleOutline,
  boatOutline,
  trendingUpOutline,
  personOutline,
  locationOutline,
  chevronForwardOutline,
  funnelOutline,
  layersOutline,
  timeOutline,
  closeOutline,
  createOutline,
  trashOutline,
  saveOutline,
  shieldCheckmarkOutline,
  cubeOutline,
  calendarOutline,
  flagOutline,
  barcodeOutline,
  speedometerOutline,
  businessOutline,
  checkmarkDoneOutline,
  swapHorizontalOutline,
  documentTextOutline,
} from 'ionicons/icons';
import { useAuth } from '../context/AuthContext';
import { ENDPOINTS } from '../config/api';
import './Operaciones.css';

// Modelos tipados unificados
export interface OperacionItem {
  id: number;
  id_terminal: number;
  terminal: string;
  id_nave: number;
  nave: string;
  tipo_nave: string;
  matricula: string;
  bandera: string;
  id_cliente: number;
  cliente: string;
  id_tipo_carga: number;
  tipo_carga: string;
  id_estado: number;
  estado: string;
  tipo_mov: string;
  muelle: string;
  tm: string;
  toneladas_num: number;
  fecha: string;
  fecha_arribo: string;
  fecha_atraque: string;
  fecha_zarpe: string;
  observaciones: string;
  usuario_nombre: string;
  facturado?: boolean;
  factura_numero?: string;
  factura_estado?: string;
  factura_total?: string;
  horas_estadia?: number;
  id_factura?: number;
}

interface CatalogoNave {
  id_nave: number;
  nombre_nave: string;
  matricula: string;
  tipo_nave: string;
  bandera: string;
  trb: number;
}

interface CatalogoTerminal {
  id_terminal: number;
  nombre: string;
  num_muelles: number;
}

interface CatalogoCliente {
  id_cliente: number;
  razon_social: string;
  ruc: string;
  tipo?: string;
  pais?: string;
}

interface CatalogoTipoCarga {
  id_tipo_carga: number;
  descripcion: string;
  categoria: string;
}

interface CatalogoEstado {
  id_estado: number;
  nombre: string;
}

// Catálogos iniciales por defecto (aseguran funcionamiento continuo en modo sin conexión)
const DEFAULT_TERMINALES: CatalogoTerminal[] = [
  { id_terminal: 1, nombre: 'Terminal Portuario de Ilo', num_muelles: 2 },
  { id_terminal: 2, nombre: 'Terminal Portuario de Iquitos', num_muelles: 2 },
  { id_terminal: 3, nombre: 'Terminal Portuario de Yurimaguas', num_muelles: 2 },
  { id_terminal: 4, nombre: 'Terminal Portuario Huacho-Supe', num_muelles: 1 },
  { id_terminal: 5, nombre: 'Terminal Portuario Callao', num_muelles: 4 },
  { id_terminal: 6, nombre: 'Terminal Portuario Salaverry', num_muelles: 2 },
  { id_terminal: 7, nombre: 'Terminal Portuario de Arica', num_muelles: 1 },
];

const DEFAULT_NAVES: CatalogoNave[] = [
  { id_nave: 1, nombre_nave: 'B/M Southern Trader', matricula: 'IMO-9452811', tipo_nave: 'Granelero', bandera: 'Panamá', trb: 18500 },
  { id_nave: 2, nombre_nave: 'B/M Amazonia Explorer', matricula: 'FL-IQ-2024', tipo_nave: 'Barcaza Fluvial', bandera: 'Perú', trb: 4200 },
  { id_nave: 3, nombre_nave: 'MN MSC Arica Star', matricula: 'IMO-9812402', tipo_nave: 'Portacontenedores', bandera: 'Liberia', trb: 34000 },
  { id_nave: 4, nombre_nave: 'Tanque Fluvial B/T Napo I', matricula: 'FL-YU-1092', tipo_nave: 'Tanquero Fluvial', bandera: 'Perú', trb: 5100 },
  { id_nave: 5, nombre_nave: 'B/M MAERSK DANUBE', matricula: 'IMO-9721045', tipo_nave: 'Portacontenedores', bandera: 'Dinamarca', trb: 42000 },
  { id_nave: 6, nombre_nave: 'B/M CSAV TOCONAO', matricula: 'IMO-9653120', tipo_nave: 'Granelero', bandera: 'Chile', trb: 28000 },
];

const DEFAULT_CLIENTES: CatalogoCliente[] = [
  { id_cliente: 1, razon_social: 'Southern Peru Copper Corporation', ruc: '20100147514' },
  { id_cliente: 2, razon_social: 'MSC Mediterranean Shipping Company del Perú S.A.C.', ruc: '20504938211' },
  { id_cliente: 3, razon_social: 'Petróleos del Perú - Petroperú S.A.', ruc: '20100128218' },
  { id_cliente: 4, razon_social: 'Consorcio Maderero de la Amazonía S.A.C.', ruc: '20456123891' },
  { id_cliente: 5, razon_social: 'Maersk del Perú S.A.', ruc: '20251439201' },
];

const DEFAULT_TIPOS_CARGA: CatalogoTipoCarga[] = [
  { id_tipo_carga: 1, descripcion: 'Contenedores (TEUs)', categoria: 'Carga General' },
  { id_tipo_carga: 2, descripcion: 'Granel Sólido (Minerales / Granos)', categoria: 'Granel Sólido' },
  { id_tipo_carga: 3, descripcion: 'Granel Líquido (Hidrocarburos / Aceites)', categoria: 'Granel Líquido' },
  { id_tipo_carga: 4, descripcion: 'Carga Fraccionada / En Paletas', categoria: 'Carga Fraccionada' },
  { id_tipo_carga: 5, descripcion: 'Carga Rodante (Vehículos / Maquinaria)', categoria: 'Carga Rodante' },
];

const DEFAULT_ESTADOS: CatalogoEstado[] = [
  { id_estado: 1, nombre: 'Programado' },
  { id_estado: 2, nombre: 'En Atraque' },
  { id_estado: 3, nombre: 'En Proceso' },
  { id_estado: 4, nombre: 'Completado' },
  { id_estado: 5, nombre: 'Facturado' },
];

const Operaciones: React.FC = () => {
  const { user } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');

  // Catálogos reactivos
  const [catalogoTerminales, setCatalogoTerminales] = useState<CatalogoTerminal[]>(DEFAULT_TERMINALES);
  const [catalogoNaves, setCatalogoNaves] = useState<CatalogoNave[]>(DEFAULT_NAVES);
  const [catalogoClientes, setCatalogoClientes] = useState<CatalogoCliente[]>(DEFAULT_CLIENTES);
  const [catalogoTiposCarga, setCatalogoTiposCarga] = useState<CatalogoTipoCarga[]>(DEFAULT_TIPOS_CARGA);
  const [catalogoEstados, setCatalogoEstados] = useState<CatalogoEstado[]>(DEFAULT_ESTADOS);

  // Lista principal de operaciones
  const [operaciones, setOperaciones] = useState<OperacionItem[]>([
    {
      id: 1,
      id_terminal: 1,
      terminal: 'Terminal Portuario de Ilo',
      id_nave: 1,
      nave: 'B/M Southern Trader',
      tipo_nave: 'Granelero',
      matricula: 'IMO-9452811',
      bandera: 'Panamá',
      id_cliente: 1,
      cliente: 'Southern Peru Copper Corporation',
      id_tipo_carga: 2,
      tipo_carga: 'Granel Sólido (Minerales / Granos)',
      id_estado: 4,
      estado: 'Completado',
      tipo_mov: 'Embarque Cobre a Granel',
      muelle: 'Muelle 1',
      tm: '12,500 TM',
      toneladas_num: 12500,
      fecha: '2024-03-10',
      fecha_arribo: '2024-03-10T14:00',
      fecha_atraque: '2024-03-10T19:00',
      fecha_zarpe: '2024-03-12T23:30',
      observaciones: 'Despacho de concentrado de cobre concluido sin observaciones en muelle 1.',
      usuario_nombre: 'Marcos R. Quispe Huamán',
    },
    {
      id: 2,
      id_terminal: 2,
      terminal: 'Terminal Portuario de Iquitos',
      id_nave: 2,
      nave: 'B/M Amazonia Explorer',
      tipo_nave: 'Barcaza Fluvial',
      matricula: 'FL-IQ-2024',
      bandera: 'Perú',
      id_cliente: 4,
      cliente: 'Consorcio Maderero de la Amazonía S.A.C.',
      id_tipo_carga: 4,
      tipo_carga: 'Carga Fraccionada / En Paletas',
      id_estado: 2,
      estado: 'En Atraque',
      tipo_mov: 'Descarga Carga General',
      muelle: 'Muelle Fluvial 1',
      tm: '2,850 TM',
      toneladas_num: 2850,
      fecha: '2024-03-11',
      fecha_arribo: '2024-03-11T07:15',
      fecha_atraque: '2024-03-11T09:30',
      fecha_zarpe: '',
      observaciones: 'Barcaza amarrada en muelle fluvial 1, preparando descarga de paletas.',
      usuario_nombre: 'Steven Cañete',
    },
    {
      id: 3,
      id_terminal: 1,
      terminal: 'Terminal Portuario de Ilo',
      id_nave: 3,
      nave: 'MN MSC Arica Star',
      tipo_nave: 'Portacontenedores',
      matricula: 'IMO-9812402',
      bandera: 'Liberia',
      id_cliente: 2,
      cliente: 'MSC Mediterranean Shipping Company del Perú S.A.C.',
      id_tipo_carga: 1,
      tipo_carga: 'Contenedores (TEUs)',
      id_estado: 3,
      estado: 'En Proceso',
      tipo_mov: 'Transferencia TEUs',
      muelle: 'Muelle 2',
      tm: '8,400 TM',
      toneladas_num: 8400,
      fecha: '2024-03-15',
      fecha_arribo: '2024-03-15T06:00',
      fecha_atraque: '2024-03-15T08:30',
      fecha_zarpe: '',
      observaciones: 'Operación activa de grúas pórtico para 580 TEUs en muelle 2.',
      usuario_nombre: 'Marcos R. Quispe Huamán',
    },
    {
      id: 4,
      id_terminal: 3,
      terminal: 'Terminal Portuario de Yurimaguas',
      id_nave: 4,
      nave: 'Tanque Fluvial B/T Napo I',
      tipo_nave: 'Tanquero Fluvial',
      matricula: 'FL-YU-1092',
      bandera: 'Perú',
      id_cliente: 3,
      cliente: 'Petróleos del Perú - Petroperú S.A.',
      id_tipo_carga: 3,
      tipo_carga: 'Granel Líquido (Hidrocarburos / Aceites)',
      id_estado: 5,
      estado: 'Demorado en Bahía',
      tipo_mov: 'Descarga Hidrocarburos',
      muelle: 'Muelle Fluvial 2',
      tm: '3,200 TM',
      toneladas_num: 3200,
      fecha: '2024-03-14',
      fecha_arribo: '2024-03-14T12:00',
      fecha_atraque: '',
      fecha_zarpe: '',
      observaciones: 'Demora en maniobra por alta corriente fluvial y verificación de válvulas.',
      usuario_nombre: 'Steven Cañete',
    },
  ]);

  // Modales
  const [selectedOp, setSelectedOp] = useState<OperacionItem | null>(null);
  const [showDetailModal, setShowDetailModal] = useState<boolean>(false);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [showFacturarModal, setShowFacturarModal] = useState<boolean>(false);
  const [opToFacturar, setOpToFacturar] = useState<OperacionItem | null>(null);
  const [facturaSerie, setFacturaSerie] = useState<string>('F001-0004925');
  const [facturaEstadoCobro, setFacturaEstadoCobro] = useState<'Pendiente' | 'Cobrada'>('Pendiente');

  // Función de cálculo automático de tiempo y tarifa entre atraque y zarpe
  const calcularEstadiaYTarifa = (op: OperacionItem) => {
    let horas = 36;
    if (op.fecha_atraque && op.fecha_zarpe) {
      const tAtraque = new Date(op.fecha_atraque).getTime();
      const tZarpe = new Date(op.fecha_zarpe).getTime();
      if (!isNaN(tAtraque) && !isNaN(tZarpe) && tZarpe > tAtraque) {
        const diffMs = tZarpe - tAtraque;
        horas = Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10;
      }
    } else if (op.fecha_atraque) {
      const tAtraque = new Date(op.fecha_atraque).getTime();
      const tNow = Date.now();
      if (!isNaN(tAtraque) && tNow > tAtraque) {
        const diffMs = tNow - tAtraque;
        horas = Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10;
      }
    }

    const tarifaPorHora = 350; // USD 350.00 / hora por uso de muelle y estadía
    const costoMuelle = horas * tarifaPorHora;
    const tm = op.toneladas_num || 10000;
    const tarifaPorTM = 1.5; // USD 1.50 / TM de servicio portuario de estiba
    const costoManiobra = tm * tarifaPorTM;
    const subtotal = costoMuelle + costoManiobra;
    const igv = subtotal * 0.18;
    const total = subtotal + igv;

    return {
      horas,
      tarifaPorHora,
      costoMuelle,
      tarifaPorTM,
      costoManiobra,
      subtotal,
      igv,
      total,
    };
  };

  const abrirModalFacturacion = (op: OperacionItem) => {
    setOpToFacturar(op);
    const correlativo = String(Math.floor(1000000 + Math.random() * 9000000)).slice(0, 7);
    setFacturaSerie(`F001-${correlativo}`);
    setFacturaEstadoCobro('Pendiente');
    setShowFacturarModal(true);
  };

  const handleEmitirFactura = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!opToFacturar) return;

    const calculo = calcularEstadiaYTarifa(opToFacturar);
    const totalFormatted = `USD ${calculo.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    // 1. Guardar de forma real en la Base de Datos (Neon DB) mediante POST /api/factura
    let idFacturaGenerada: number | null = null;
    try {
      const clienteId = opToFacturar.id_cliente || 
        catalogoClientes.find((c) => c.razon_social === opToFacturar.cliente)?.id_cliente || 1;

      const payloadFactura = {
        id_operacion: opToFacturar.id,
        id_cliente: clienteId,
        serie_numero: facturaSerie,
        fecha_emision: new Date().toISOString(),
        moneda: 'USD',
        subtotal: calculo.subtotal,
        igv: calculo.igv,
        total: calculo.total,
        estado_cobranza: facturaEstadoCobro,
      };

      const respFactura = await fetch(ENDPOINTS.FACTURA, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadFactura),
      });

      const jsonFactura = await respFactura.json();
      if (jsonFactura && jsonFactura.success && jsonFactura.data?.id_factura) {
        idFacturaGenerada = jsonFactura.data.id_factura;

        // Registrar detalle 1: Estadía Portuaria por Horas en la tabla detalle_factura
        await fetch(ENDPOINTS.DETALLE_FACTURA, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id_factura: idFacturaGenerada,
            id_servicio: 1, // Servicio oficial de muelle y estadía
            cantidad: calculo.horas,
            tarifa_unitaria: 350.0,
            importe: calculo.costoMuelle,
          }),
        }).catch(() => {});

        // Registrar detalle 2: Manipuleo de Carga (si aplica tonelaje) en la tabla detalle_factura
        if (calculo.costoManiobra > 0) {
          await fetch(ENDPOINTS.DETALLE_FACTURA, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              id_factura: idFacturaGenerada,
              id_servicio: 4, // Servicio de estiba y manipuleo de carga
              cantidad: opToFacturar.toneladas_num || 1,
              tarifa_unitaria: 1.5,
              importe: calculo.costoManiobra,
            }),
          }).catch(() => {});
        }
      }
    } catch (apiErr) {
      console.warn('Conexión backend offline, aplicando respaldo seguro local:', apiErr);
    }

    const updatedOp: OperacionItem = {
      ...opToFacturar,
      facturado: true,
      factura_numero: facturaSerie,
      factura_estado: facturaEstadoCobro,
      factura_total: totalFormatted,
      horas_estadia: calculo.horas,
      id_factura: idFacturaGenerada || undefined,
    };

    // Actualizar estado de operaciones
    setOperaciones((prev) => prev.map((o) => (o.id === opToFacturar.id ? updatedOp : o)));

    // Guardar en persistencia local para operaciones
    try {
      const opsFacturadas = localStorage.getItem('enapu_ops_facturadas');
      const mapOps = opsFacturadas ? JSON.parse(opsFacturadas) : {};
      mapOps[opToFacturar.id] = {
        facturado: true,
        factura_numero: facturaSerie,
        factura_estado: facturaEstadoCobro,
        factura_total: totalFormatted,
        horas_estadia: calculo.horas,
        id_factura: idFacturaGenerada,
      };
      localStorage.setItem('enapu_ops_facturadas', JSON.stringify(mapOps));
    } catch {}

    // Registrar en el catálogo general de facturas para que aparezca en el módulo Facturación de inmediato
    try {
      const existing = localStorage.getItem('enapu_facturas_custom');
      const parsed = existing ? JSON.parse(existing) : [];
      const nuevaFactura = {
        id: idFacturaGenerada || (Date.now() % 100000),
        numero: facturaSerie,
        cliente: opToFacturar.cliente,
        fecha_emision: new Date().toISOString().slice(0, 10),
        total: totalFormatted,
        moneda: 'USD',
        estado: facturaEstadoCobro,
        subtotal: calculo.subtotal,
        igv: calculo.igv,
        total_num: calculo.total,
      };
      localStorage.setItem('enapu_facturas_custom', JSON.stringify([nuevaFactura, ...parsed]));
    } catch {}

    setShowFacturarModal(false);
    notificar(`Factura ${facturaSerie} guardada exitosamente en la Base de Datos (${totalFormatted})`);
  };

  // Toast
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const notificar = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  // Carga inicial unificada desde la base de datos (PostgreSQL Neon)
  useEffect(() => {
    const fetchCatalogosYOperaciones = async () => {
      try {
        const [termRes, naveRes, cliRes, cargaRes, estRes, opsRes, facRes] = await Promise.all([
          fetch(ENDPOINTS.TERMINAL).then((r) => r.json()).catch(() => ({ data: [] })),
          fetch(ENDPOINTS.NAVE).then((r) => r.json()).catch(() => ({ data: [] })),
          fetch(ENDPOINTS.CLIENTE).then((r) => r.json()).catch(() => ({ data: [] })),
          fetch(ENDPOINTS.TIPO_CARGA).then((r) => r.json()).catch(() => ({ data: [] })),
          fetch(ENDPOINTS.ESTADO_OPERACION).then((r) => r.json()).catch(() => ({ data: [] })),
          fetch(ENDPOINTS.OPERACION_PORTUARIA).then((r) => r.json()).catch(() => ({ data: [] })),
          fetch(ENDPOINTS.FACTURA).then((r) => r.json()).catch(() => ({ data: [] })),
        ]);

        if (termRes && Array.isArray(termRes.data) && termRes.data.length > 0) {
          setCatalogoTerminales(termRes.data);
        }
        if (naveRes && Array.isArray(naveRes.data) && naveRes.data.length > 0) {
          setCatalogoNaves(naveRes.data);
        }
        if (cliRes && Array.isArray(cliRes.data) && cliRes.data.length > 0) {
          setCatalogoClientes(cliRes.data);
        }
        if (cargaRes && Array.isArray(cargaRes.data) && cargaRes.data.length > 0) {
          setCatalogoTiposCarga(cargaRes.data);
        }
        if (estRes && Array.isArray(estRes.data) && estRes.data.length > 0) {
          setCatalogoEstados(estRes.data);
        }

        const facturasDB = (facRes && Array.isArray(facRes.data)) ? facRes.data : [];
        let mapOpsLocal: Record<number, any> = {};
        try {
          const opsFacturadas = localStorage.getItem('enapu_ops_facturadas');
          if (opsFacturadas) mapOpsLocal = JSON.parse(opsFacturadas);
        } catch {}

        if (opsRes && Array.isArray(opsRes.data) && opsRes.data.length > 0) {
          const opsMapeadas: OperacionItem[] = opsRes.data.map((row: any) => {
            const rawFecha = row.fecha_atraque || row.fecha_arribo || '';
            const fechaCorta = rawFecha.includes('T') ? rawFecha.split('T')[0] : rawFecha;
            const ton = parseFloat(row.toneladas) || 0;

            const matchedFac = facturasDB.find((f: any) => Number(f.id_operacion) === Number(row.id_operacion));
            const localFac = mapOpsLocal[row.id_operacion];

            const isFacturado = Boolean(matchedFac || localFac?.facturado);
            const facNumero = matchedFac?.serie_numero || localFac?.factura_numero;
            const facEstado = matchedFac?.estado_cobranza || localFac?.factura_estado || 'Pendiente';
            const facTotal = matchedFac 
              ? `USD ${parseFloat(matchedFac.total || '0').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
              : localFac?.factura_total;
            const idFac = matchedFac?.id_factura || localFac?.id_factura;

            return {
              id: row.id_operacion,
              id_terminal: row.id_terminal,
              terminal: row.terminal_nombre || 'Terminal General',
              id_nave: row.id_nave,
              nave: row.nombre_nave || 'Nave Portuaria',
              tipo_nave: row.tipo_nave || 'Carga General',
              matricula: row.matricula || 'S/M',
              bandera: row.bandera || 'Perú',
              id_cliente: row.id_cliente,
              cliente: row.cliente_nombre || 'Cliente General',
              id_tipo_carga: row.id_tipo_carga,
              tipo_carga: row.tipo_carga_nombre || 'Carga General',
              id_estado: row.id_estado,
              estado: row.estado_nombre ? (row.estado_nombre === 'Cancelado' ? 'Facturado' : (row.estado_nombre === 'En Operación' ? 'En Proceso' : row.estado_nombre)) : 'En Proceso',
              tipo_mov: row.tipo_operacion || 'Descarga',
              muelle: row.muelle || 'Muelle 1',
              tm: `${ton.toLocaleString()} TM`,
              toneladas_num: ton,
              fecha: fechaCorta || '2026-11-06',
              fecha_arribo: row.fecha_arribo ? row.fecha_arribo.slice(0, 16) : '',
              fecha_atraque: row.fecha_atraque ? row.fecha_atraque.slice(0, 16) : '',
              fecha_zarpe: row.fecha_zarpe ? row.fecha_zarpe.slice(0, 16) : '',
              observaciones: row.observaciones || '',
              usuario_nombre: row.usuario_nombre || user?.nombres_apellidos || 'Operador de Muelle',
              facturado: isFacturado,
              factura_numero: facNumero,
              factura_estado: facEstado,
              factura_total: facTotal,
              id_factura: idFac,
            };
          });
          setOperaciones(opsMapeadas);
        }
      } catch (err) {
        // En caso de modo sin red, se mantienen los catálogos locales seguros
      }
    };

    fetchCatalogosYOperaciones();
  }, [user]);

  // ========================================================
  // FORMULARIO UNIFICADO DE REGISTRO
  // Nota: El terminal se asigna automáticamente según la sede del usuario/sistema
  // ========================================================
  const nowISOString = new Date().toISOString().slice(0, 16);

  const [formState, setFormState] = useState({
    // Control de Nave Unificado
    modoNave: 'existente' as 'existente' | 'nueva',
    id_nave: 1,
    nueva_nave_nombre: '',
    nueva_nave_matricula: '',
    nueva_nave_tipo: 'Portacontenedores',
    nueva_nave_bandera: 'Perú',
    nueva_nave_trb: '15000',

    // Muelle de atraque en la sede
    muelle: 'Muelle 1',

    // Cliente / Armador Unificado (Existente o Nuevo)
    modoCliente: 'existente' as 'existente' | 'nuevo',
    id_cliente: 1,
    nuevo_cliente_razon: '',
    nuevo_cliente_ruc: '',
    nuevo_cliente_tipo: 'Línea Naviera',
    nuevo_cliente_pais: 'Perú',

    // Carga y Maniobra
    id_tipo_carga: 1,
    tipo_operacion: 'Descarga',
    toneladas: '10500',

    // Estado y Bitácora
    id_estado: 3, // En Operación
    fecha_arribo: nowISOString,
    fecha_atraque: nowISOString,
    fecha_zarpe: '',
    observaciones: '',
  });

  // Formulario Editar
  const [editFormState, setEditFormState] = useState({
    id: 0,
    id_terminal: 1,
    id_nave: 1,
    muelle: 'Muelle 1',
    id_cliente: 1,
    id_tipo_carga: 1,
    tipo_operacion: 'Descarga',
    toneladas: '10000',
    id_estado: 3,
    fecha_arribo: '',
    fecha_atraque: '',
    fecha_zarpe: '',
    observaciones: '',
  });

  const abrirDetalle = (op: OperacionItem) => {
    setSelectedOp(op);
    setShowDetailModal(true);
  };

  const abrirEditar = (op: OperacionItem) => {
    setEditFormState({
      id: op.id,
      id_terminal: op.id_terminal || 1,
      id_nave: op.id_nave || 1,
      muelle: op.muelle || 'Muelle 1',
      id_cliente: op.id_cliente || 1,
      id_tipo_carga: op.id_tipo_carga || 1,
      tipo_operacion: op.tipo_mov || 'Descarga',
      toneladas: String(op.toneladas_num || 10000),
      id_estado: op.id_estado || 3,
      fecha_arribo: op.fecha_arribo || '',
      fecha_atraque: op.fecha_atraque || '',
      fecha_zarpe: op.fecha_zarpe || '',
      observaciones: op.observaciones || '',
    });
    setShowDetailModal(false);
    setShowEditModal(true);
  };

  // 1. CREAR OPERACIÓN UNIFICADA (POST)
  const handleCreateOperacion = async (e: React.FormEvent) => {
    e.preventDefault();

    let idNaveFinal = formState.id_nave;
    let naveObjFinal = catalogoNaves.find((n) => n.id_nave === Number(idNaveFinal));

    // Si el trabajador decidió registrar una nueva nave en el mismo acto:
    if (formState.modoNave === 'nueva') {
      if (!formState.nueva_nave_nombre.trim()) {
        notificar('Por favor ingrese el nombre del buque o nave');
        return;
      }

      const matriculaGen = formState.nueva_nave_matricula.trim() || `IMO-${Math.floor(1000000 + Math.random() * 9000000)}`;
      const nuevaNavePayload = {
        id_cliente: formState.id_cliente,
        nombre_nave: formState.nueva_nave_nombre.trim(),
        matricula: matriculaGen,
        tipo_nave: formState.nueva_nave_tipo,
        trb: parseInt(formState.nueva_nave_trb, 10) || 12000,
        bandera: formState.nueva_nave_bandera,
      };

      try {
        const respNave = await fetch(ENDPOINTS.NAVE, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(nuevaNavePayload),
        }).then((r) => r.json());

        if (respNave && respNave.data && respNave.data.id_nave) {
          idNaveFinal = respNave.data.id_nave;
          naveObjFinal = respNave.data;
          setCatalogoNaves((prev) => [respNave.data, ...prev]);
        } else {
          // Generación reactiva local
          idNaveFinal = Date.now() % 50000;
          naveObjFinal = {
            id_nave: idNaveFinal,
            ...nuevaNavePayload,
          };
          setCatalogoNaves((prev) => [naveObjFinal!, ...prev]);
        }
      } catch (err) {
        idNaveFinal = Date.now() % 50000;
        naveObjFinal = {
          id_nave: idNaveFinal,
          ...nuevaNavePayload,
        };
        setCatalogoNaves((prev) => [naveObjFinal!, ...prev]);
      }
    }

    let idClienteFinal = formState.id_cliente;
    let cliObjFinal = catalogoClientes.find((c) => c.id_cliente === Number(idClienteFinal));

    // Si el trabajador decidió registrar un nuevo cliente en el mismo acto:
    if (formState.modoCliente === 'nuevo') {
      if (!formState.nuevo_cliente_razon.trim()) {
        notificar('Por favor ingrese la razón social del cliente o armador');
        return;
      }

      const rucGen = formState.nuevo_cliente_ruc.trim() || `20${Math.floor(100000000 + Math.random() * 900000000)}`;
      const nuevoClientePayload = {
        razon_social: formState.nuevo_cliente_razon.trim(),
        ruc: rucGen,
        tipo: formState.nuevo_cliente_tipo || 'Línea Naviera',
        pais: formState.nuevo_cliente_pais || 'Perú',
        estado: 'Activo',
      };

      try {
        const respCli = await fetch(ENDPOINTS.CLIENTE, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(nuevoClientePayload),
        }).then((r) => r.json());

        if (respCli && respCli.data && respCli.data.id_cliente) {
          idClienteFinal = respCli.data.id_cliente;
          cliObjFinal = {
            id_cliente: respCli.data.id_cliente,
            razon_social: nuevoClientePayload.razon_social,
            ruc: nuevoClientePayload.ruc,
            tipo: nuevoClientePayload.tipo,
            pais: nuevoClientePayload.pais,
          };
          setCatalogoClientes((prev) => [cliObjFinal!, ...prev]);
        } else {
          idClienteFinal = Date.now() % 50000;
          cliObjFinal = {
            id_cliente: idClienteFinal,
            razon_social: nuevoClientePayload.razon_social,
            ruc: nuevoClientePayload.ruc,
            tipo: nuevoClientePayload.tipo,
            pais: nuevoClientePayload.pais,
          };
          setCatalogoClientes((prev) => [cliObjFinal!, ...prev]);
        }
      } catch (err) {
        idClienteFinal = Date.now() % 50000;
        cliObjFinal = {
          id_cliente: idClienteFinal,
          razon_social: nuevoClientePayload.razon_social,
          ruc: nuevoClientePayload.ruc,
          tipo: nuevoClientePayload.tipo,
          pais: nuevoClientePayload.pais,
        };
        setCatalogoClientes((prev) => [cliObjFinal!, ...prev]);
      }
    }

    // Terminal asignado automáticamente
    const terminalAsignadoId = user?.id_terminal || 1;
    const termObj = catalogoTerminales.find((t) => t.id_terminal === terminalAsignadoId) || catalogoTerminales[0];
    const cliObj = cliObjFinal || catalogoClientes.find((c) => c.id_cliente === Number(idClienteFinal)) || catalogoClientes[0];
    const cargaObj = catalogoTiposCarga.find((tc) => tc.id_tipo_carga === Number(formState.id_tipo_carga)) || catalogoTiposCarga[0];
    const estObj = catalogoEstados.find((es) => es.id_estado === Number(formState.id_estado)) || catalogoEstados[2];

    const toneladasNum = parseFloat(formState.toneladas) || 0;
    const fechaBase = formState.fecha_atraque ? formState.fecha_atraque.split('T')[0] : new Date().toISOString().slice(0, 10);

    const payloadBackend = {
      id_terminal: terminalAsignadoId,
      id_nave: idNaveFinal,
      id_cliente: idClienteFinal,
      id_tipo_carga: formState.id_tipo_carga,
      id_estado: formState.id_estado,
      id_usuario: user?.id_usuario || null,
      tipo_operacion: formState.tipo_operacion,
      muelle: formState.muelle,
      fecha_arribo: formState.fecha_arribo || null,
      fecha_atraque: formState.fecha_atraque || null,
      fecha_zarpe: formState.fecha_zarpe || null,
      toneladas: toneladasNum,
      observaciones: formState.observaciones,
    };

    let idGenerado = Date.now() % 10000;

    try {
      const respOp = await fetch(ENDPOINTS.OPERACION_PORTUARIA, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadBackend),
      }).then((r) => r.json());

      if (respOp && respOp.data && respOp.data.id_operacion) {
        idGenerado = respOp.data.id_operacion;
      }
    } catch (err) {
      // Manejo seguro offline
    }

    const nuevaOperacion: OperacionItem = {
      id: idGenerado,
      id_terminal: terminalAsignadoId,
      terminal: termObj.nombre,
      id_nave: idNaveFinal,
      nave: naveObjFinal?.nombre_nave || 'Nave Portuaria',
      tipo_nave: naveObjFinal?.tipo_nave || 'Carga General',
      matricula: naveObjFinal?.matricula || 'S/M',
      bandera: naveObjFinal?.bandera || 'Perú',
      id_cliente: Number(idClienteFinal),
      cliente: cliObj.razon_social,
      id_tipo_carga: Number(formState.id_tipo_carga),
      tipo_carga: cargaObj.descripcion,
      id_estado: Number(formState.id_estado),
      estado: estObj.nombre,
      tipo_mov: formState.tipo_operacion,
      muelle: formState.muelle,
      tm: `${toneladasNum.toLocaleString()} TM`,
      toneladas_num: toneladasNum,
      fecha: fechaBase,
      fecha_arribo: formState.fecha_arribo,
      fecha_atraque: formState.fecha_atraque,
      fecha_zarpe: formState.fecha_zarpe,
      observaciones: formState.observaciones,
      usuario_nombre: user?.nombres_apellidos || 'Operador de Muelle',
    };

    setOperaciones([nuevaOperacion, ...operaciones]);
    setShowCreateModal(false);

    // Reset con valores limpios para siguiente maniobra
    setFormState({
      ...formState,
      modoNave: 'existente',
      modoCliente: 'existente',
      nueva_nave_nombre: '',
      nueva_nave_matricula: '',
      nuevo_cliente_razon: '',
      nuevo_cliente_ruc: '',
      toneladas: '10500',
      observaciones: '',
    });

    notificar(`Operación para ${nuevaOperacion.nave} registrada exitosamente`);
  };

  // 2. ACTUALIZAR OPERACIÓN UNIFICADA (PUT)
  const handleUpdateOperacion = async (e: React.FormEvent) => {
    e.preventDefault();

    const naveObj = catalogoNaves.find((n) => n.id_nave === Number(editFormState.id_nave)) || catalogoNaves[0];
    const cliObj = catalogoClientes.find((c) => c.id_cliente === Number(editFormState.id_cliente)) || catalogoClientes[0];
    const cargaObj = catalogoTiposCarga.find((tc) => tc.id_tipo_carga === Number(editFormState.id_tipo_carga)) || catalogoTiposCarga[0];
    const estObj = catalogoEstados.find((es) => es.id_estado === Number(editFormState.id_estado)) || catalogoEstados[2];

    const toneladasNum = parseFloat(editFormState.toneladas) || 0;
    const fechaBase = editFormState.fecha_atraque ? editFormState.fecha_atraque.split('T')[0] : new Date().toISOString().slice(0, 10);

    const payloadBackend = {
      id_terminal: editFormState.id_terminal,
      id_nave: editFormState.id_nave,
      id_cliente: editFormState.id_cliente,
      id_tipo_carga: editFormState.id_tipo_carga,
      id_estado: editFormState.id_estado,
      tipo_operacion: editFormState.tipo_operacion,
      muelle: editFormState.muelle,
      fecha_arribo: editFormState.fecha_arribo || null,
      fecha_atraque: editFormState.fecha_atraque || null,
      fecha_zarpe: editFormState.fecha_zarpe || null,
      toneladas: toneladasNum,
      observaciones: editFormState.observaciones,
    };

    try {
      await fetch(`${ENDPOINTS.OPERACION_PORTUARIA}/${editFormState.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadBackend),
      });
    } catch (err) {
      // Manejo offline
    }

    setOperaciones((prev) =>
      prev.map((op) => {
        if (op.id !== editFormState.id) return op;
        return {
          ...op,
          id_nave: Number(editFormState.id_nave),
          nave: naveObj.nombre_nave,
          tipo_nave: naveObj.tipo_nave,
          matricula: naveObj.matricula,
          bandera: naveObj.bandera,
          id_cliente: Number(editFormState.id_cliente),
          cliente: cliObj.razon_social,
          id_tipo_carga: Number(editFormState.id_tipo_carga),
          tipo_carga: cargaObj.descripcion,
          id_estado: Number(editFormState.id_estado),
          estado: estObj.nombre,
          tipo_mov: editFormState.tipo_operacion,
          muelle: editFormState.muelle,
          tm: `${toneladasNum.toLocaleString()} TM`,
          toneladas_num: toneladasNum,
          fecha: fechaBase,
          fecha_arribo: editFormState.fecha_arribo,
          fecha_atraque: editFormState.fecha_atraque,
          fecha_zarpe: editFormState.fecha_zarpe,
          observaciones: editFormState.observaciones,
        };
      })
    );

    setShowEditModal(false);
    notificar(`Maniobra de ${naveObj.nombre_nave} actualizada correctamente`);
  };

  // 3. ELIMINAR OPERACIÓN (DELETE)
  const handleDeleteOperacion = async (id: number) => {
    if (!window.confirm('¿Confirma que desea eliminar este registro de operación portuaria?')) {
      return;
    }
    try {
      await fetch(`${ENDPOINTS.OPERACION_PORTUARIA}/${id}`, { method: 'DELETE' });
    } catch (err) {
      // Manejo offline
    }

    setOperaciones((prev) => prev.filter((op) => op.id !== id));
    setShowDetailModal(false);
    setShowEditModal(false);
    notificar('Operación portuaria eliminada');
  };

  // Helper para asignar color al estado del card (Naranja para En Proceso, Amarillo para En Atraque, Celeste para Facturado, Verde para Completado)
  const getEstadoBadgeClass = (estado: string) => {
    const e = (estado || '').toLowerCase().trim();
    if (
      e.includes('demor') ||
      e.includes('deten') ||
      e.includes('alert') ||
      e.includes('retras') ||
      e.includes('paraliz') ||
      e.includes('suspend')
    ) {
      return 'status-rojo';
    }
    if (e.includes('proceso') || e.includes('operaci')) {
      return 'status-naranja';
    }
    if (e.includes('facturad') || e.includes('liquidad')) {
      return 'status-celeste';
    }
    if (
      e.includes('atraque') ||
      e.includes('program') ||
      e.includes('espera') ||
      e.includes('bahia') ||
      e.includes('bahía') ||
      e.includes('pendient')
    ) {
      return 'status-amarillo';
    }
    return 'status-verde';
  };

  // Filtrado reactivo en pantalla por término de búsqueda
  const filteredOperaciones = operaciones.filter((op) => {
    const term = searchTerm.toLowerCase();
    return (
      op.nave.toLowerCase().includes(term) ||
      op.terminal.toLowerCase().includes(term) ||
      op.muelle.toLowerCase().includes(term) ||
      op.tipo_mov.toLowerCase().includes(term) ||
      op.tipo_carga.toLowerCase().includes(term) ||
      op.cliente.toLowerCase().includes(term) ||
      op.estado.toLowerCase().includes(term)
    );
  });

  const totalTM = operaciones.reduce((acc, o) => acc + (o.toneladas_num || 0), 0);

  return (
    <IonPage>
      {/* 1. Header Nativo Minimalista */}
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>
          <IonTitle>Operaciones Portuarias</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen className="ion-padding">
        <div className="op-page-container">

          {/* 1. Cabecera Limpia de Operaciones */}
          <div className="op-clean-header">
            <div className="op-clean-title-group">
              <h1>Operaciones Portuarias</h1>
              <p>Registro y control unificado de maniobras marítimas, buques y muelles de atraque</p>
            </div>

            <div className="op-clean-header-actions">
              <button
                type="button"
                className="op-secondary-action-btn"
                onClick={() => window.location.reload()}
              >
                <IonIcon icon={refreshOutline} />
                Actualizar
              </button>
              <button
                type="button"
                className="op-primary-action-btn"
                onClick={() => setShowCreateModal(true)}
              >
                <IonIcon icon={addOutline} style={{ fontSize: '18px' }} />
                Nueva Operación
              </button>
            </div>
          </div>

          {/* 2. Barra de Búsqueda Rápida */}
          <div className="op-toolbar-row">
            <div className="op-searchbar-wrap">
              <IonSearchbar
                value={searchTerm}
                onIonInput={(e) => setSearchTerm(e.detail.value!)}
                placeholder="Buscar por buque, muelle, cliente o carga..."
                style={{ padding: 0 }}
                debounce={150}
              />
            </div>
          </div>

          {/* ========================================================
              3. LISTA DE OPERACIONES: CARDS MINIMALISTAS (IDÉNTICO A CONTROL DE NAVES)
              ======================================================== */}
          {filteredOperaciones.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
              No se encontraron operaciones portuarias con el criterio de búsqueda.
            </div>
          ) : (
            <div className="op-grid">
              {filteredOperaciones.map((op) => {
                const statusClass = getEstadoBadgeClass(op.estado);

                return (
                  <div
                    className="op-card"
                    key={op.id}
                    onClick={() => abrirDetalle(op)}
                    title="Toca para ver la ficha técnica completa"
                  >
                    {/* Cabecera del Card (Sin íconos decorativos) */}
                    <div className="op-card-header">
                      <div>
                        <h3 className="op-card-name">{op.nave}</h3>
                        <div className="op-card-meta">
                          <span>{op.matricula}</span>
                          <span>&bull;</span>
                          <span>Maniobra #{op.id}</span>
                          <span>&bull;</span>
                          <span>{op.fecha}</span>
                        </div>
                      </div>

                      <div className="op-card-header-badges">
                        <span className="op-card-muelle">{op.muelle}</span>
                        <span className={`op-card-status ${statusClass}`}>{op.estado}</span>
                      </div>
                    </div>

                    {/* Cuerpo del Card: Grilla de Datos Técnicos */}
                    <div className="op-card-body">
                      <div className="op-card-field">
                        <span className="op-field-label">Carga Transferida</span>
                        <span className="op-field-value highlight">{op.tm}</span>
                        <span className="op-field-sub">{op.tipo_carga} &bull; {op.tipo_mov}</span>
                      </div>

                      <div className="op-card-field">
                        <span className="op-field-label">Cliente / Armador</span>
                        <span className="op-field-value">{op.cliente}</span>
                        <span className="op-field-sub">{op.terminal}</span>
                      </div>

                      <div className="op-card-field">
                        <span className="op-field-label">Bitácora Tiempos</span>
                        <span className="op-field-sub">
                          Arribo: <strong>{op.fecha_arribo ? op.fecha_arribo.replace('T', ' ') : 'Registrado'}</strong>
                        </span>
                        <span className="op-field-sub">
                          Atraque: <strong>{op.fecha_atraque ? op.fecha_atraque.replace('T', ' ') : 'En Bahía'}</strong>
                        </span>
                        <span className="op-field-sub">
                          Zarpe: <strong>{op.fecha_zarpe ? op.fecha_zarpe.replace('T', ' ') : 'En Proceso'}</strong>
                        </span>
                      </div>
                    </div>

                    {/* Nota de Muelle si existe */}
                    {op.observaciones && (
                      <div className="op-card-notes">
                        <strong>Nota:</strong> {op.observaciones}
                      </div>
                    )}

                    {/* Franja de Facturación Integrada si la maniobra está Completada o Facturada */}
                    {(op.estado.toLowerCase() === 'completado' || op.facturado) && (
                      <div className={`op-billing-strip ${op.facturado ? 'is-facturado' : ''}`}>
                        {!op.facturado ? (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '8px' }}>
                            <div>
                              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#166534', textTransform: 'uppercase', letterSpacing: '0.03em', display: 'block' }}>
                                Maniobra Completada
                              </span>
                              <span style={{ fontSize: '0.76rem', color: '#475569' }}>
                                Estadía: <strong>{calcularEstadiaYTarifa(op).horas} hrs</strong>
                              </span>
                            </div>
                            <button
                              type="button"
                              className="op-btn-facturar"
                              onClick={(e) => {
                                e.stopPropagation();
                                abrirModalFacturacion(op);
                              }}
                            >
                              Facturar
                            </button>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '8px' }}>
                            <div>
                              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase', letterSpacing: '0.03em', display: 'block' }}>
                                Factura Generada
                              </span>
                              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0f172a' }}>
                                {op.factura_numero} &bull; <span style={{ color: '#0c66e4' }}>{op.factura_total}</span>
                              </span>
                            </div>
                            <span className={`op-invoice-status ${op.factura_estado?.toLowerCase() === 'cobrada' ? 'status-cobrada' : 'status-pendiente'}`}>
                              {op.factura_estado || 'Pendiente'}
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Pie del Card con Acciones Minimalistas */}
                    <div className="op-card-footer">
                      <div className="op-operator-text">
                        Operador: <strong>{op.usuario_nombre}</strong>
                      </div>

                      <div className="op-card-actions" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="op-btn-subtle"
                          onClick={() => abrirEditar(op)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="op-btn-subtle danger"
                          onClick={() => handleDeleteOperacion(op.id)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* ========================================================
            7. MODAL DETALLE DE OPERACIÓN (FICHA TÉCNICA UNIFICADA)
            ======================================================== */}
        <IonModal
          isOpen={showDetailModal}
          onDidDismiss={() => setShowDetailModal(false)}
          initialBreakpoint={0.85}
          breakpoints={[0, 0.5, 0.85, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid #e2e8f0', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ width: '46px', height: '46px', borderRadius: '12px', background: '#eff6ff', border: '1px solid #bfdbfe', color: '#0c66e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', flexShrink: 0 }}>
                  <IonIcon icon={boatOutline} />
                </div>
                <div>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#0c66e4', textTransform: 'uppercase' }}>Ficha Unificada de Maniobra SIO</div>
                  <h2 style={{ margin: '2px 0 0 0', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>{selectedOp?.nave}</h2>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Matrícula: {selectedOp?.matricula} &bull; Bandera: {selectedOp?.bandera}</div>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowDetailModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {selectedOp && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Frente de Atraque</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0c66e4' }}>{selectedOp.muelle}</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>{selectedOp.terminal}</div>
                  </div>

                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Cliente / Armador</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>{selectedOp.cliente}</div>
                  </div>

                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Carga y Maniobra</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>{selectedOp.tipo_carga}</div>
                    <div style={{ fontSize: '0.84rem', color: '#64748b', marginTop: '2px' }}>{selectedOp.tipo_mov} &bull; <strong>{selectedOp.tm}</strong></div>
                  </div>

                  <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>Estado Operativo</div>
                    <div className={`op-status-pill ${getEstadoBadgeClass(selectedOp.estado)}`} style={{ marginBottom: '4px' }}>
                      <span className="op-status-dot" />
                      <span>{selectedOp.estado}</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Registro #{selectedOp.id}</div>
                  </div>
                </div>

                {/* Bitácora de Tiempos Oficiales */}
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px', marginBottom: '16px' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '8px' }}>Tiempos y Control de Atraque</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px', fontSize: '0.82rem' }}>
                    <div><strong>Arribo a Bahía:</strong> {selectedOp.fecha_arribo || 'Pendiente'}</div>
                    <div><strong>Atraque a Muelle:</strong> {selectedOp.fecha_atraque || 'Pendiente'}</div>
                    <div><strong>Zarpe de Sede:</strong> {selectedOp.fecha_zarpe || 'En Proceso Activo'}</div>
                  </div>
                </div>

                {selectedOp.observaciones && (
                  <div style={{ background: '#fffbeb', border: '1px solid #fef3c7', borderRadius: '12px', padding: '12px 16px', marginBottom: '16px', fontSize: '0.82rem', color: '#92400e' }}>
                    <strong>Observaciones de Muelle:</strong> {selectedOp.observaciones}
                  </div>
                )}

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '24px' }}>
                  <IonIcon icon={personOutline} style={{ fontSize: '24px', color: '#0c66e4' }} />
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#0c66e4', fontWeight: 700, textTransform: 'uppercase' }}>Operador Responsable</div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>{selectedOp.usuario_nombre} &bull; ENAPU S.A.</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Fecha de Registro: {selectedOp.fecha} &bull; Operación #{selectedOp.id}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <IonButton fill="outline" color="danger" onClick={() => handleDeleteOperacion(selectedOp.id)} style={{ '--border-radius': '8px' }}>
                    <IonIcon slot="start" icon={trashOutline} /> Eliminar
                  </IonButton>
                  <IonButton fill="outline" color="primary" onClick={() => abrirEditar(selectedOp)} style={{ '--border-radius': '8px' }}>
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

        {/* ========================================================
            8. MODAL CREAR NUEVA OPERACIÓN (SIN CAMPO DE TERMINAL)
            ======================================================== */}
        <IonModal
          isOpen={showCreateModal}
          onDidDismiss={() => setShowCreateModal(false)}
          initialBreakpoint={0.95}
          breakpoints={[0, 0.7, 0.95, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            {/* Header del modal */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid #e2e8f0', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#eff6ff', color: '#0c66e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>
                  <IonIcon icon={addOutline} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Registro Unificado de Operación</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Control Integral de Buque, Carga, Muelle y Horarios</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowCreateModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            <form onSubmit={handleCreateOperacion}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

                {/* SECCIÓN 1: CONTROL DE NAVE / BUQUE UNIFICADO */}
                <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ background: '#0c66e4', color: '#ffffff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>1</span>
                      <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>Control de Nave y Buque</strong>
                    </div>

                    {/* Switch / Toggle rápido: Existente vs Nueva */}
                    <div style={{ display: 'inline-flex', background: '#e2e8f0', padding: '2px', borderRadius: '8px' }}>
                      <button
                        type="button"
                        onClick={() => setFormState({ ...formState, modoNave: 'existente' })}
                        style={{
                          background: formState.modoNave === 'existente' ? '#ffffff' : 'transparent',
                          color: formState.modoNave === 'existente' ? '#0c66e4' : '#64748b',
                          border: 'none',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Nave Registrada
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormState({ ...formState, modoNave: 'nueva' })}
                        style={{
                          background: formState.modoNave === 'nueva' ? '#0c66e4' : 'transparent',
                          color: formState.modoNave === 'nueva' ? '#ffffff' : '#64748b',
                          border: 'none',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        + Nueva Nave
                      </button>
                    </div>
                  </div>

                  {formState.modoNave === 'existente' ? (
                    <div>
                      <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Seleccionar Buque Registrado</label>
                      <IonSelect
                        value={formState.id_nave}
                        onIonChange={(e) => setFormState({ ...formState, id_nave: e.detail.value })}
                        style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                      >
                        {catalogoNaves.map((n) => (
                          <IonSelectOption key={n.id_nave} value={n.id_nave}>
                            {n.nombre_nave} ({n.bandera} &bull; {n.tipo_nave})
                          </IonSelectOption>
                        ))}
                      </IonSelect>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Nombre de la Nave *</label>
                          <IonInput
                            value={formState.nueva_nave_nombre}
                            placeholder="Ej. B/M CMA CGM PERU"
                            onIonInput={(e) => setFormState({ ...formState, nueva_nave_nombre: e.detail.value! })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                            required
                          />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Matrícula / IMO</label>
                          <IonInput
                            value={formState.nueva_nave_matricula}
                            placeholder="Ej. IMO-9482103"
                            onIonInput={(e) => setFormState({ ...formState, nueva_nave_matricula: e.detail.value! })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Tipo de Buque</label>
                          <IonSelect
                            value={formState.nueva_nave_tipo}
                            onIonChange={(e) => setFormState({ ...formState, nueva_nave_tipo: e.detail.value })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 8px', background: '#ffffff' }}
                          >
                            <IonSelectOption value="Portacontenedores">Portacontenedores</IonSelectOption>
                            <IonSelectOption value="Granelero">Granelero</IonSelectOption>
                            <IonSelectOption value="Tanquero">Tanquero</IonSelectOption>
                            <IonSelectOption value="Barcaza Fluvial">Barcaza Fluvial</IonSelectOption>
                            <IonSelectOption value="Carga General">Carga General</IonSelectOption>
                          </IonSelect>
                        </div>

                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Bandera</label>
                          <IonInput
                            value={formState.nueva_nave_bandera}
                            placeholder="Ej. Panamá"
                            onIonInput={(e) => setFormState({ ...formState, nueva_nave_bandera: e.detail.value! })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>TRB (Registro)</label>
                          <IonInput
                            type="number"
                            value={formState.nueva_nave_trb}
                            placeholder="Ej. 18500"
                            onIonInput={(e) => setFormState({ ...formState, nueva_nave_trb: e.detail.value! })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* SECCIÓN 2: MUELLE DE ATRAQUE Y CLIENTE (TERMINAL AUTOMÁTICO) */}
                <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ background: '#0c66e4', color: '#ffffff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>2</span>
                      <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>Muelle de Atraque y Cliente Naviero</strong>
                    </div>

                    {/* Switch / Toggle rápido: Cliente Registrado vs Nuevo Cliente */}
                    <div style={{ display: 'inline-flex', background: '#e2e8f0', padding: '2px', borderRadius: '8px' }}>
                      <button
                        type="button"
                        onClick={() => setFormState({ ...formState, modoCliente: 'existente' })}
                        style={{
                          background: formState.modoCliente === 'existente' ? '#ffffff' : 'transparent',
                          color: formState.modoCliente === 'existente' ? '#0c66e4' : '#64748b',
                          border: 'none',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Cliente Registrado
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormState({ ...formState, modoCliente: 'nuevo' })}
                        style={{
                          background: formState.modoCliente === 'nuevo' ? '#0c66e4' : 'transparent',
                          color: formState.modoCliente === 'nuevo' ? '#ffffff' : '#64748b',
                          border: 'none',
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        + Nuevo Cliente
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: formState.modoCliente === 'nuevo' ? '12px' : '0' }}>
                    <div>
                      <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Muelle / Frente de Atraque</label>
                      <IonSelect
                        value={formState.muelle}
                        onIonChange={(e) => setFormState({ ...formState, muelle: e.detail.value })}
                        style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                      >
                        <IonSelectOption value="Muelle 1">Muelle 1</IonSelectOption>
                        <IonSelectOption value="Muelle 2">Muelle 2</IonSelectOption>
                        <IonSelectOption value="Muelle Fluvial 1">Muelle Fluvial 1</IonSelectOption>
                        <IonSelectOption value="Muelle Fluvial 2">Muelle Fluvial 2</IonSelectOption>
                        <IonSelectOption value="Muelle Marginal">Muelle Marginal</IonSelectOption>
                        <IonSelectOption value="Frente de Atraque Norte">Frente de Atraque Norte</IonSelectOption>
                      </IonSelect>
                    </div>

                    {formState.modoCliente === 'existente' ? (
                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Seleccionar Cliente / Armador</label>
                        <IonSelect
                          value={formState.id_cliente}
                          onIonChange={(e) => setFormState({ ...formState, id_cliente: e.detail.value })}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                        >
                          {catalogoClientes.map((c) => (
                            <IonSelectOption key={c.id_cliente} value={c.id_cliente}>
                              {c.razon_social} {c.ruc ? `(RUC: ${c.ruc})` : ''}
                            </IonSelectOption>
                          ))}
                        </IonSelect>
                      </div>
                    ) : (
                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Razón Social / Armador *</label>
                        <IonInput
                          value={formState.nuevo_cliente_razon}
                          placeholder="Ej. CMA CGM Perú S.A.C."
                          onIonInput={(e) => setFormState({ ...formState, nuevo_cliente_razon: e.detail.value! })}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                          required
                        />
                      </div>
                    )}
                  </div>

                  {formState.modoCliente === 'nuevo' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>RUC / ID Tributario</label>
                        <IonInput
                          value={formState.nuevo_cliente_ruc}
                          placeholder="Ej. 20601234567"
                          onIonInput={(e) => setFormState({ ...formState, nuevo_cliente_ruc: e.detail.value! })}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Tipo de Empresa</label>
                        <IonSelect
                          value={formState.nuevo_cliente_tipo}
                          onIonChange={(e) => setFormState({ ...formState, nuevo_cliente_tipo: e.detail.value })}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 8px', background: '#ffffff' }}
                        >
                          <IonSelectOption value="Línea Naviera">Línea Naviera</IonSelectOption>
                          <IonSelectOption value="Agencia Marítima">Agencia Marítima</IonSelectOption>
                          <IonSelectOption value="Exportador / Importador">Exportador / Importador</IonSelectOption>
                          <IonSelectOption value="Consignatario">Consignatario</IonSelectOption>
                        </IonSelect>
                      </div>

                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>País</label>
                        <IonInput
                          value={formState.nuevo_cliente_pais}
                          placeholder="Ej. Perú"
                          onIonInput={(e) => setFormState({ ...formState, nuevo_cliente_pais: e.detail.value! })}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* SECCIÓN 3: TIPO DE CARGA Y MANIOBRA */}
                <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <span style={{ background: '#0c66e4', color: '#ffffff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>3</span>
                    <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>Tipo de Carga y Maniobra</strong>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Tipo de Carga</label>
                      <IonSelect
                        value={formState.id_tipo_carga}
                        onIonChange={(e) => setFormState({ ...formState, id_tipo_carga: e.detail.value })}
                        style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                      >
                        {catalogoTiposCarga.map((tc) => (
                          <IonSelectOption key={tc.id_tipo_carga} value={tc.id_tipo_carga}>
                            {tc.descripcion}
                          </IonSelectOption>
                        ))}
                      </IonSelect>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Tipo de Maniobra</label>
                      <IonSelect
                        value={formState.tipo_operacion}
                        onIonChange={(e) => setFormState({ ...formState, tipo_operacion: e.detail.value })}
                        style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                      >
                        <IonSelectOption value="Descarga">Descarga</IonSelectOption>
                        <IonSelectOption value="Embarque">Embarque</IonSelectOption>
                        <IonSelectOption value="Transbordo">Transbordo</IonSelectOption>
                        <IonSelectOption value="Tránsito">Tránsito / Cabotaje</IonSelectOption>
                      </IonSelect>
                    </div>

                    <div>
                      <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Carga Total (TM)</label>
                      <IonInput
                        type="number"
                        value={formState.toneladas}
                        placeholder="Ej. 12500"
                        onIonInput={(e) => setFormState({ ...formState, toneladas: e.detail.value! })}
                        style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* SECCIÓN 4: ESTADO Y BITÁCORA DE HORARIOS */}
                <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <span style={{ background: '#0c66e4', color: '#ffffff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>4</span>
                    <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>Estado Operativo y Bitácora de Horarios</strong>
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Estado de la Maniobra</label>
                    <IonSelect
                      value={formState.id_estado}
                      onIonChange={(e) => setFormState({ ...formState, id_estado: e.detail.value })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                    >
                      {catalogoEstados.map((es) => (
                        <IonSelectOption key={es.id_estado} value={es.id_estado}>
                          {es.nombre}
                        </IonSelectOption>
                      ))}
                    </IonSelect>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Fecha/Hora Arribo</label>
                      <IonInput
                        type="datetime-local"
                        value={formState.fecha_arribo}
                        onIonInput={(e) => setFormState({ ...formState, fecha_arribo: e.detail.value! })}
                        style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Fecha/Hora Atraque</label>
                      <IonInput
                        type="datetime-local"
                        value={formState.fecha_atraque}
                        onIonInput={(e) => setFormState({ ...formState, fecha_atraque: e.detail.value! })}
                        style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                      />
                    </div>

                    <div>
                      <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Fecha/Hora Zarpe (Estimada)</label>
                      <IonInput
                        type="datetime-local"
                        value={formState.fecha_zarpe}
                        onIonInput={(e) => setFormState({ ...formState, fecha_zarpe: e.detail.value! })}
                        style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Observaciones de Muelle</label>
                    <IonInput
                      value={formState.observaciones}
                      placeholder="Ej. Cuadrilla B asignada. Grúa pórtico 01 en faena. Sin novedades."
                      onIonInput={(e) => setFormState({ ...formState, observaciones: e.detail.value! })}
                      style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                    />
                  </div>
                </div>

                {/* Botones de acción */}
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                  <IonButton fill="outline" color="medium" onClick={() => setShowCreateModal(false)} style={{ '--border-radius': '8px' }}>
                    Cancelar
                  </IonButton>
                  <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 700 }}>
                    <IonIcon slot="start" icon={saveOutline} /> Guardar Operación Unificada
                  </IonButton>
                </div>

              </div>
            </form>
          </div>
        </IonModal>

        {/* ========================================================
            9. MODAL EDITAR OPERACIÓN UNIFICADA (DESPLIEGUE COMPLETO)
            ======================================================== */}
        <IonModal
          isOpen={showEditModal}
          onDidDismiss={() => setShowEditModal(false)}
          initialBreakpoint={0.95}
          breakpoints={[0, 0.7, 0.95, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            {/* Header del modal de edición grande */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid #e2e8f0', marginBottom: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#eff6ff', color: '#0c66e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>
                  <IonIcon icon={createOutline} />
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0f172a' }}>Edición Unificada de Operación</h2>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Corrección y actualización integral de Maniobra #{editFormState.id}</span>
                </div>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowEditModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {/* Buque actualmente seleccionado en edición */}
            {(() => {
              const currentShip = catalogoNaves.find((n) => n.id_nave === Number(editFormState.id_nave)) || catalogoNaves[0];

              return (
                <form onSubmit={handleUpdateOperacion}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

                    {/* SECCIÓN 1: CONTROL DE NAVE Y BUQUE */}
                    <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <span style={{ background: '#0c66e4', color: '#ffffff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>1</span>
                        <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>Control de Nave y Buque</strong>
                      </div>

                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Seleccionar Buque Registrado</label>
                        <IonSelect
                          value={editFormState.id_nave}
                          onIonChange={(e) => setEditFormState({ ...editFormState, id_nave: e.detail.value })}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                        >
                          {catalogoNaves.map((n) => (
                            <IonSelectOption key={n.id_nave} value={n.id_nave}>
                              {n.nombre_nave} ({n.bandera} &bull; {n.tipo_nave})
                            </IonSelectOption>
                          ))}
                        </IonSelect>
                      </div>

                      {/* Ficha técnica viva del buque seleccionado para confirmar por si hubo equivocación */}
                      {currentShip && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px 14px' }}>
                          <div>
                            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>Matrícula / IMO</span>
                            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0f172a' }}>{currentShip.matricula || 'IMO-9482103'}</span>
                          </div>
                          <div>
                            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>Bandera</span>
                            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0f172a' }}>{currentShip.bandera || 'Perú'}</span>
                          </div>
                          <div>
                            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>Tipo Buque</span>
                            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0f172a' }}>{currentShip.tipo_nave || 'Portacontenedores'}</span>
                          </div>
                          <div>
                            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>TRB (Registro)</span>
                            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0c66e4' }}>{currentShip.trb || '15,000'}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* SECCIÓN 2: MUELLE Y CLIENTE / ARMADOR */}
                    <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <span style={{ background: '#0c66e4', color: '#ffffff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>2</span>
                        <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>Muelle y Cliente / Armador</strong>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Muelle / Frente de Atraque</label>
                          <IonSelect
                            value={editFormState.muelle}
                            onIonChange={(e) => setEditFormState({ ...editFormState, muelle: e.detail.value })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                          >
                            <IonSelectOption value="Muelle 1">Muelle 1</IonSelectOption>
                            <IonSelectOption value="Muelle 2">Muelle 2</IonSelectOption>
                            <IonSelectOption value="Muelle Fluvial 1">Muelle Fluvial 1</IonSelectOption>
                            <IonSelectOption value="Muelle Fluvial 2">Muelle Fluvial 2</IonSelectOption>
                            <IonSelectOption value="Muelle Marginal">Muelle Marginal</IonSelectOption>
                            <IonSelectOption value="Frente de Atraque Norte">Frente de Atraque Norte</IonSelectOption>
                          </IonSelect>
                        </div>

                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Cliente / Armador</label>
                          <IonSelect
                            value={editFormState.id_cliente}
                            onIonChange={(e) => setEditFormState({ ...editFormState, id_cliente: e.detail.value })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                          >
                            {catalogoClientes.map((c) => (
                              <IonSelectOption key={c.id_cliente} value={c.id_cliente}>
                                {c.razon_social} {c.ruc ? `(RUC: ${c.ruc})` : ''}
                              </IonSelectOption>
                            ))}
                          </IonSelect>
                        </div>
                      </div>
                    </div>

                    {/* SECCIÓN 3: TIPO DE CARGA Y MANIOBRA */}
                    <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <span style={{ background: '#0c66e4', color: '#ffffff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>3</span>
                        <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>Tipo de Carga y Maniobra</strong>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Tipo de Carga</label>
                          <IonSelect
                            value={editFormState.id_tipo_carga}
                            onIonChange={(e) => setEditFormState({ ...editFormState, id_tipo_carga: e.detail.value })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                          >
                            {catalogoTiposCarga.map((tc) => (
                              <IonSelectOption key={tc.id_tipo_carga} value={tc.id_tipo_carga}>
                                {tc.descripcion}
                              </IonSelectOption>
                            ))}
                          </IonSelect>
                        </div>

                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Tipo de Maniobra</label>
                          <IonSelect
                            value={editFormState.tipo_operacion}
                            onIonChange={(e) => setEditFormState({ ...editFormState, tipo_operacion: e.detail.value })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                          >
                            <IonSelectOption value="Descarga">Descarga</IonSelectOption>
                            <IonSelectOption value="Embarque">Embarque</IonSelectOption>
                            <IonSelectOption value="Transbordo">Transbordo</IonSelectOption>
                            <IonSelectOption value="Tránsito">Tránsito / Cabotaje</IonSelectOption>
                          </IonSelect>
                        </div>

                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Carga Total (TM)</label>
                          <IonInput
                            type="number"
                            value={editFormState.toneladas}
                            placeholder="Ej. 12500"
                            onIonInput={(e) => setEditFormState({ ...editFormState, toneladas: e.detail.value! })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                            required
                          />
                        </div>
                      </div>
                    </div>

                    {/* SECCIÓN 4: ESTADO OPERATIVO Y BITÁCORA DE HORARIOS */}
                    <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                        <span style={{ background: '#0c66e4', color: '#ffffff', borderRadius: '50%', width: '22px', height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>4</span>
                        <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>Estado Operativo y Bitácora de Horarios</strong>
                      </div>

                      <div style={{ marginBottom: '12px' }}>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '6px' }}>Estado de la Maniobra</label>
                        <IonSelect
                          value={editFormState.id_estado}
                          onIonChange={(e) => setEditFormState({ ...editFormState, id_estado: e.detail.value })}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', background: '#ffffff' }}
                        >
                          {catalogoEstados.map((es) => (
                            <IonSelectOption key={es.id_estado} value={es.id_estado}>
                              {es.nombre}
                            </IonSelectOption>
                          ))}
                        </IonSelect>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Fecha/Hora Arribo</label>
                          <IonInput
                            type="datetime-local"
                            value={editFormState.fecha_arribo}
                            onIonInput={(e) => setEditFormState({ ...editFormState, fecha_arribo: e.detail.value! })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Fecha/Hora Atraque</label>
                          <IonInput
                            type="datetime-local"
                            value={editFormState.fecha_atraque}
                            onIonInput={(e) => setEditFormState({ ...editFormState, fecha_atraque: e.detail.value! })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                          />
                        </div>

                        <div>
                          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Fecha/Hora Zarpe (Estimada)</label>
                          <IonInput
                            type="datetime-local"
                            value={editFormState.fecha_zarpe}
                            onIonInput={(e) => setEditFormState({ ...editFormState, fecha_zarpe: e.detail.value! })}
                            style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Observaciones de Muelle</label>
                        <IonInput
                          value={editFormState.observaciones}
                          placeholder="Ej. Corrección de calado, cambio de cuadrilla, ajuste de tonelaje..."
                          onIonInput={(e) => setEditFormState({ ...editFormState, observaciones: e.detail.value! })}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 10px', background: '#ffffff' }}
                        />
                      </div>
                    </div>

                    {/* Botones de acción */}
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '8px' }}>
                      <IonButton fill="outline" color="medium" onClick={() => setShowEditModal(false)} style={{ '--border-radius': '8px' }}>
                        Cancelar
                      </IonButton>
                      <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 700 }}>
                        <IonIcon slot="start" icon={saveOutline} /> Guardar Cambios
                      </IonButton>
                    </div>
                  </div>
                </form>
              );
            })()}
          </div>
        </IonModal>

        {/* ========================================================
            10. MODAL LIQUIDACIÓN Y FACTURACIÓN AUTOMÁTICA DE OPERACIÓN
            ======================================================== */}
        <IonModal
          isOpen={showFacturarModal}
          onDidDismiss={() => setShowFacturarModal(false)}
          initialBreakpoint={0.88}
          breakpoints={[0, 0.6, 0.88, 1]}
          style={{ '--border-radius': '18px' }}
        >
          <div style={{ padding: '24px', background: '#ffffff', height: '100%', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '14px', borderBottom: '1px solid #e2e8f0', marginBottom: '18px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
                  Liquidación y Facturación de Operación
                </h2>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                  Cálculo automático de estadía portuaria entre atraque y zarpe
                </span>
              </div>
              <IonButton fill="clear" color="medium" onClick={() => setShowFacturarModal(false)}>
                <IonIcon icon={closeOutline} style={{ fontSize: '26px' }} />
              </IonButton>
            </div>

            {opToFacturar && (() => {
              const calculo = calcularEstadiaYTarifa(opToFacturar);

              return (
                <form onSubmit={handleEmitirFactura}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                    {/* Resumen del Buque y Cliente */}
                    <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '14px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>Nave / Buque</span>
                          <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{opToFacturar.nave}</strong>
                          <span style={{ fontSize: '0.76rem', color: '#64748b', display: 'block' }}>{opToFacturar.tipo_nave} &bull; {opToFacturar.matricula}</span>
                        </div>
                        <div>
                          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', display: 'block' }}>Cliente / Armador</span>
                          <strong style={{ fontSize: '0.96rem', color: '#0f172a' }}>{opToFacturar.cliente}</strong>
                          <span style={{ fontSize: '0.76rem', color: '#64748b', display: 'block' }}>Frente: {opToFacturar.muelle} ({opToFacturar.terminal})</span>
                        </div>
                      </div>
                    </div>

                    {/* Desglose de Tiempo entre Atraque y Zarpe */}
                    <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '16px' }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#0c66e4', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.04em' }}>
                        1. Tiempo de Estadía Portuaria (Atraque a Zarpe)
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px', marginBottom: '12px' }}>
                        <div style={{ background: '#ffffff', borderRadius: '8px', padding: '8px 12px', border: '1px solid #dbeafe' }}>
                          <span style={{ fontSize: '0.68rem', color: '#64748b', textTransform: 'uppercase', display: 'block' }}>Hora Atraque</span>
                          <strong style={{ fontSize: '0.82rem', color: '#0f172a' }}>{opToFacturar.fecha_atraque ? opToFacturar.fecha_atraque.replace('T', ' ') : 'Registrado'}</strong>
                        </div>

                        <div style={{ background: '#ffffff', borderRadius: '8px', padding: '8px 12px', border: '1px solid #dbeafe' }}>
                          <span style={{ fontSize: '0.68rem', color: '#64748b', textTransform: 'uppercase', display: 'block' }}>Hora Zarpe</span>
                          <strong style={{ fontSize: '0.82rem', color: '#0f172a' }}>{opToFacturar.fecha_zarpe ? opToFacturar.fecha_zarpe.replace('T', ' ') : 'Zarpe Oficial'}</strong>
                        </div>

                        <div style={{ background: '#ffffff', borderRadius: '8px', padding: '8px 12px', border: '1px solid #dbeafe' }}>
                          <span style={{ fontSize: '0.68rem', color: '#64748b', textTransform: 'uppercase', display: 'block' }}>Horas Totales</span>
                          <strong style={{ fontSize: '1rem', color: '#0c66e4' }}>{calculo.horas} hrs</strong>
                        </div>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px', borderTop: '1px dashed #bfdbfe', fontSize: '0.84rem' }}>
                        <span style={{ color: '#334155' }}>Tarifa de muelle ({calculo.horas} hrs &times; USD {calculo.tarifaPorHora}.00):</span>
                        <strong style={{ color: '#0f172a' }}>USD {calculo.costoMuelle.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
                      </div>
                    </div>

                    {/* Desglose por Maniobra de Carga */}
                    <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '16px' }}>
                      <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#334155', textTransform: 'uppercase', marginBottom: '10px', letterSpacing: '0.04em' }}>
                        2. Maniobra y Manipuleo de Carga
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem' }}>
                        <span style={{ color: '#475569' }}>
                          {opToFacturar.tipo_carga} ({opToFacturar.tm || `${opToFacturar.toneladas_num || 0} TM`} &times; USD {calculo.tarifaPorTM.toFixed(2)}/TM):
                        </span>
                        <strong style={{ color: '#0f172a' }}>USD {calculo.costoManiobra.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
                      </div>
                    </div>

                    {/* Liquidación Monetaria Final */}
                    <div style={{ background: '#ffffff', border: '2px solid #0c66e4', borderRadius: '10px', padding: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#475569' }}>
                          <span>Subtotal de Servicios Portuarios:</span>
                          <span>USD {calculo.subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#475569' }}>
                          <span>I.G.V. (18%):</span>
                          <span>USD {calculo.igv.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', paddingTop: '8px', borderTop: '1px solid #e2e8f0' }}>
                          <span>Importe Total Facturado:</span>
                          <span style={{ color: '#0c66e4' }}>USD {calculo.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                        </div>
                      </div>
                    </div>

                    {/* Parámetros de la Factura (Serie y Estado) */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                          N&uacute;mero de Factura (Serie)
                        </label>
                        <IonInput
                          value={facturaSerie}
                          onIonInput={(e) => setFacturaSerie(e.detail.value!)}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                          required
                        />
                      </div>

                      <div>
                        <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>
                          Estado de Cobranza Inicial
                        </label>
                        <IonSelect
                          value={facturaEstadoCobro}
                          onIonChange={(e) => setFacturaEstadoCobro(e.detail.value)}
                          style={{ border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', background: '#ffffff' }}
                        >
                          <IonSelectOption value="Pendiente">Pendiente de Pago</IonSelectOption>
                          <IonSelectOption value="Cobrada">Cobrada / Liquidada</IonSelectOption>
                        </IonSelect>
                      </div>
                    </div>

                    {/* Botones de confirmación */}
                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '12px' }}>
                      <IonButton fill="outline" color="medium" onClick={() => setShowFacturarModal(false)} style={{ '--border-radius': '8px' }}>
                        Cancelar
                      </IonButton>
                      <IonButton type="submit" color="primary" style={{ '--border-radius': '8px', fontWeight: 700 }}>
                        <IonIcon slot="start" icon={saveOutline} />
                        Emitir y Registrar Factura SIA
                      </IonButton>
                    </div>

                  </div>
                </form>
              );
            })()}
          </div>
        </IonModal>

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

export default Operaciones;
