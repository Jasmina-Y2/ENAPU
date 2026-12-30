export interface TarifarioOficialItem {
  id: number;
  codigo: 'Servicios a la Nave' | 'Servicios a la Carga' | 'Servicios Complementarios';
  nombre: string;
  unidad_cobro: string;
  tarifa_base: number;
  tarifa_pen: number;
  detalle: string;
  imagen_url: string;
}

export const TARIFARIO_OFICIAL_ENAPU: TarifarioOficialItem[] = [
  // ========================================================
  // 1. SERVICIOS A LA NAVE
  // ========================================================
  {
    id: 1,
    codigo: 'Servicios a la Nave',
    nombre: 'Uso de Amarradero (Art. 202)',
    unidad_cobro: 'Por Metro Eslora / Hora',
    tarifa_base: 0.7,
    tarifa_pen: 2.63,
    imagen_url: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'Tarifa oficial vigente (Art. 202 – Servicio Regulado):',
      '• Travesía Internacional · Alto Bordo: Ilo US$ 0.70 / m eslora-hora | Iquitos US$ 0.20 (Exonerado IGV).',
      '• Travesía Internacional · Naves hasta 80 m eslora: US$ 100.00 / Nave / Día.',
      '• Cabotaje · Alto Bordo: Ilo US$ 0.24 (+ IGV US$ 0.04) | Iquitos US$ 0.07 (+ IGV US$ 0.01).',
      '• Cabotaje · Menores hasta 80 m y Remolcadores bahía: US$ 33.90 / Día (+ IGV US$ 6.10).',
      '• Barcazas y Chatas (Iquitos y Yurimaguas): US$ 3.39 / Embarcación / Día (+ IGV US$ 0.61).',
    ].join('\n'),
  },
  {
    id: 2,
    codigo: 'Servicios a la Nave',
    nombre: 'Amarre y Desamarre de Naves (Art. 201)',
    unidad_cobro: 'Por Operación',
    tarifa_base: 200,
    tarifa_pen: 750,
    imagen_url: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'Tarifa oficial vigente (Art. 201 – Por cada operación de amarre o desamarre):',
      '• Travesía Internacional · Demás Terminales Portuarios: US$ 200.00 (Exonerado IGV).',
      '• Travesía Internacional · Terminal Portuario de Iquitos: US$ 50.00 (Exonerado IGV).',
      '• Cabotaje · Demás Terminales Portuarios: US$ 67.80 (+ IGV US$ 12.20).',
      '• Cabotaje · Terminal Portuario de Iquitos: US$ 16.95 (+ IGV US$ 3.05).',
    ].join('\n'),
  },
  {
    id: 3,
    codigo: 'Servicios a la Nave',
    nombre: 'Servicio de Remolcaje (Art. 205)',
    unidad_cobro: 'Por Arqueo Bruto · Remolcador',
    tarifa_base: 0.04,
    tarifa_pen: 0.15,
    imagen_url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'Tarifa oficial vigente (Art. 205 – Libre Competencia):',
      '• Travesía Internacional y Cabotaje · Por Unidad de Arqueo Bruto (AB) y Por cada Remolcador: US$ 0.04 (Exonerado IGV).',
      '• Aplica por cada equipo de remolcaje en maniobras de atraque, desatraque, abarloamiento, desabarloamiento o cambio de sitio.',
      '• Remolcador a la orden (Art. 302.b.2): 1 hora de Uso de Remolcador (US$ 300.00 + IGV) + tarifa por tripulante.',
    ].join('\n'),
  },

  // ========================================================
  // 2. SERVICIOS A LA CARGA
  // ========================================================
  {
    id: 4,
    codigo: 'Servicios a la Carga',
    nombre: 'Uso de Muelle (Art. 203)',
    unidad_cobro: 'Por Tonelada / Contenedor',
    tarifa_base: 4,
    tarifa_pen: 15,
    imagen_url: 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'Tarifa oficial vigente (Art. 203 – Comercio Internacional · Cabotaje · Transbordo):',
      '• Carga Fraccionada (TM): Ilo Int. US$ 4.00 | Demás Int. US$ 2.50 | Cabotaje Ilo US$ 1.72 | Demás US$ 1.08.',
      '• Carga Rodante (TM): Ilo Int. US$ 25.00 | Demás Int. US$ 14.00 | Cabotaje Ilo US$ 10.75 | Demás US$ 6.02.',
      '• Carga Sólida a Granel (TM): Int. US$ 2.00 | Cabotaje US$ 0.86 | Carga Líquida a Granel: Int. US$ 1.00 | Cabotaje US$ 0.43.',
      '• Contenedores con Carga (20\' / 40\'): Int. US$ 60.00 / US$ 90.00 | Cabotaje US$ 25.80 / US$ 38.70 | Transbordo US$ 30.00 / US$ 45.00.',
      '• Contenedores Vacíos (20\' / 40\'): Ilo Int. US$ 15.00 / US$ 25.00 | Demás Int. US$ 13.00 / US$ 21.00.',
    ].join('\n'),
  },
  {
    id: 5,
    codigo: 'Servicios a la Carga',
    nombre: 'Servicio de Transferencia (Art. 206)',
    unidad_cobro: 'Por Tonelada / Contenedor',
    tarifa_base: 1.5,
    tarifa_pen: 5.63,
    imagen_url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'Traslado de carga desde el muelle hacia áreas de almacenamiento o viceversa (Art. 206):',
      '• Ilo Internacional (TM): Fraccionada US$ 1.50 | Sólida Granel US$ 1.15 | Rodante US$ 3.00.',
      '• Ilo Int. Contenedor 20\' / 40\': Con carga US$ 15.00 | Vacío US$ 7.50 / US$ 10.00.',
      '• Demás Terminales Int. (TM): Fraccionada y Granel US$ 0.50 | Rodante US$ 1.00 | Contenedor lleno US$ 7.50 | Vacío US$ 5.00.',
      '• Cabotaje (TM): Ilo Fraccionada US$ 0.65 / Granel US$ 0.49 / Rodante US$ 1.29 | Demás US$ 0.22 / US$ 0.43.',
    ].join('\n'),
  },
  {
    id: 6,
    codigo: 'Servicios a la Carga',
    nombre: 'Servicio de Manipuleo (Art. 207)',
    unidad_cobro: 'Por Tonelada / Contenedor',
    tarifa_base: 1.5,
    tarifa_pen: 5.63,
    imagen_url: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'Recepción, arrumaje y despacho en áreas de almacenamiento del Terminal (Art. 207):',
      '• Ilo Internacional (TM): Fraccionada US$ 1.50 | Sólida Granel US$ 1.50 | Rodante US$ 3.00.',
      '• Ilo Int. Contenedor 20\' / 40\': Con carga US$ 20.00 | Vacío US$ 10.00 / US$ 15.00.',
      '• Demás Terminales Int. (TM): Fraccionada y Granel US$ 0.50 | Rodante US$ 1.00 | Contenedor lleno US$ 7.50 | Vacío US$ 5.00.',
      '• Cabotaje (TM): Ilo Fraccionada US$ 0.65 / Cont. lleno US$ 8.60 | Demás US$ 0.22 / Cont. lleno US$ 3.23.',
    ].join('\n'),
  },
  {
    id: 7,
    codigo: 'Servicios a la Carga',
    nombre: 'Almacenamiento de Carga (Art. 208)',
    unidad_cobro: 'Por TM o TEU / Día',
    tarifa_base: 0.4,
    tarifa_pen: 1.5,
    imagen_url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'Custodia de carga en almacenes y patios (Art. 208 – Períodos 1°, 2° y 3°):',
      '• Internacional Fraccionada (TM/Día): US$ 0.40 | US$ 0.60 | US$ 0.80 (Cabotaje: US$ 0.17 | US$ 0.26 | US$ 0.34).',
      '• Internacional Rodante (TM/Día): US$ 4.00 | US$ 6.00 | US$ 8.00 (Cabotaje: US$ 1.72 | US$ 2.58 | US$ 3.44).',
      '• Internacional Sólida Granel (TM/Día): US$ 0.05 | US$ 0.07 | US$ 0.09.',
      '• Contenedores con Carga (TEU/Día): US$ 5.00 | US$ 7.50 | US$ 10.00 (Vacíos: US$ 2.50 | US$ 3.50 | US$ 5.00).',
      '• Plazos libres: Ilo 15 días Imp. / 30 días Exp. | Amazonía 10 días general / 5 días Imp. | Huacho-Supe 15 días.',
    ].join('\n'),
  },

  // ========================================================
  // 3. SERVICIOS COMPLEMENTARIOS (ART. 105, 209 - 223, 302)
  // ========================================================
  {
    id: 8,
    codigo: 'Servicios Complementarios',
    nombre: 'Alquiler de Lanchas y Embarcaciones (Art. 209.c)',
    unidad_cobro: 'Por Hora',
    tarifa_base: 45,
    tarifa_pen: 168.75,
    imagen_url: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'A las Naves – Embarcaciones portuarias (Art. 209.c):',
      '• Lancha: US$ 45.00 / hora (+ IGV US$ 8.10).',
      '• Lancha especializada (control de derrame y limpieza acuática): US$ 105.00 / hora (+ IGV US$ 18.90).',
      '• Remolcador: US$ 300.00 / hora (+ IGV US$ 54.00) | Por Caballo de Fuerza (HP) / Día: US$ 1.00 (+ IGV US$ 0.18).',
    ].join('\n'),
  },
  {
    id: 9,
    codigo: 'Servicios Complementarios',
    nombre: 'Suministro de Agua y Residuos Oleosos (Art. 212)',
    unidad_cobro: 'Por Tonelada / Camión',
    tarifa_base: 3.14,
    tarifa_pen: 11.78,
    imagen_url: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'A las Naves – Agua, Combustible, Residuos y Teléfono (Art. 212):',
      '• Suministro de Agua a naves (nacional o extranjera): US$ 3.14 / Tonelada de peso (+ IGV US$ 0.57).',
      '• Abastecimiento de Combustible y Retiro de Residuos Oleosos: US$ 50.00 / camión (+ IGV US$ 9.00).',
      '• Agua en Locales/Oficinas y Servicio Telefónico: Cobro local vigente + 20% Gastos Administrativos + 18% IGV.',
    ].join('\n'),
  },
  {
    id: 10,
    codigo: 'Servicios Complementarios',
    nombre: 'Suministro de Energía Eléctrica y Reefers (Art. 211 / 223)',
    unidad_cobro: 'Por Contenedor / Hora',
    tarifa_base: 1.5,
    tarifa_pen: 5.63,
    imagen_url: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'Energía Eléctrica y Monitoreo Refrigerado (Art. 211 y Art. 223):',
      '• Contenedores refrigerados (Art. 211.a): US$ 1.50 / Contenedor / hora (+ IGV US$ 0.27).',
      '• Monitoreo de Contenedores Reefers (Art. 223): US$ 10.00 / Contenedor (+ IGV US$ 1.80).',
      '• Naves, Locales y Oficinas (Art. 211.b): Importe local vigente + 20% Gastos Administrativos + 18% IGV.',
    ].join('\n'),
  },
  {
    id: 11,
    codigo: 'Servicios Complementarios',
    nombre: 'Uso de Barreras de Contención (Art. 215)',
    unidad_cobro: 'Por Nave / Día',
    tarifa_base: 242,
    tarifa_pen: 907.5,
    imagen_url: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'Seguridad en embarque y descarga de sustancias líquidas peligrosas (Art. 215):',
      '• Uso de barreras de contención: US$ 242.00 / Nave / día o fracción (+ IGV US$ 43.56).',
      '• Estadía mayor a 24 horas: US$ 10.00 por hora adicional (+ IGV).',
      '• En caso de producirse derrame: recargo adicional del 50% sobre la tarifa (Art. 302.r).',
    ].join('\n'),
  },
  {
    id: 12,
    codigo: 'Servicios Complementarios',
    nombre: 'Alquiler de Equipos, Pesaje y Material (Art. 209)',
    unidad_cobro: 'Por Hora / Pesada',
    tarifa_base: 40,
    tarifa_pen: 150,
    imagen_url: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'A la Carga – Equipos, Balanza y Material de Trabajo por hora (Art. 209.a, b, d):',
      '• Cargador frontal US$ 40.00 | Grúa <=20 TM US$ 50.00 / >20 TM US$ 80.00 | Faja Transportadora US$ 100.00.',
      '• Portacontenedor lleno US$ 80.00 / vacío US$ 50.00 | Montacargas US$ 25.00 / US$ 30.00 / US$ 50.00.',
      '• Tractor US$ 25.00 | Camión plataforma US$ 40.00 | Absorbente portátil US$ 75.00 | Otros equipos US$ 20.00.',
      '• Balanza por pesada: US$ 6.00 (+ IGV US$ 1.08) | Material de trabajo: US$ 4.00 / hora (+ IGV US$ 0.72).',
    ].join('\n'),
  },
  {
    id: 13,
    codigo: 'Servicios Complementarios',
    nombre: 'Ocupación de Muelles, Áreas y Pernocte (Art. 210 / 216 / 217)',
    unidad_cobro: 'Por m² o Unidad / Día',
    tarifa_base: 0.3,
    tarifa_pen: 1.13,
    imagen_url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'Alquiler de áreas, depósito alterno y pernocte (Art. 210, 216 y 217):',
      '• Ocupación de Muelles y Áreas Fraccionada/Granel: US$ 0.30 / m² / Día (+ IGV US$ 0.05).',
      '• Carga Rodante (Unidad/Día): Autos/Camionetas US$ 2.50 | Ómnibus/Camiones US$ 11.00 | Equipos pesados US$ 15.00.',
      '• Área de uso alterno contenedores (Art. 216): 20\' US$ 7.00 / 40\' US$ 11.00 (Exceso US$ 1.00 / hora).',
      '• Pernocte de Camiones (Art. 217): US$ 20.00 / vehículo (+ IGV US$ 3.60).',
    ].join('\n'),
  },
  {
    id: 14,
    codigo: 'Servicios Complementarios',
    nombre: 'Consolidación o Desconsolidación de Contenedores (Art. 213)',
    unidad_cobro: 'Por Contenedor',
    tarifa_base: 60,
    tarifa_pen: 225,
    imagen_url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'A la Carga – Servicio de llenado o vaciado de contenedores (Art. 213):',
      '• Contenedor de 20 pies: US$ 60.00 (+ IGV US$ 10.80).',
      '• Contenedor de 40 pies: US$ 90.00 (+ IGV US$ 16.20).',
    ].join('\n'),
  },
  {
    id: 15,
    codigo: 'Servicios Complementarios',
    nombre: 'Desglose de Conocimiento de Embarque (Art. 214)',
    unidad_cobro: 'Por Desglose',
    tarifa_base: 20,
    tarifa_pen: 75,
    imagen_url: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'A la Carga – Trámite documentario y transmisión a Aduana (Art. 214):',
      '• Por cada desglose de Conocimiento de Embarque (B/L): US$ 20.00 (+ IGV US$ 3.60).',
    ].join('\n'),
  },
  {
    id: 16,
    codigo: 'Servicios Complementarios',
    nombre: 'Transmisión Nota de Tarja Electrónica (Art. 219)',
    unidad_cobro: 'Por Nota de Tarja',
    tarifa_base: 1.3,
    tarifa_pen: 4.88,
    imagen_url: 'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'A la Carga – Por cada Nota de Tarja Electrónica emitida (Art. 219):',
      '• Sistema Informático + Equipo Inalámbrico + Personal Terminal: US$ 1.30 (+ IGV US$ 0.23).',
      '• Sistema y Personal Terminal, Equipo Privado: US$ 1.00 (+ IGV US$ 0.18).',
      '• Sistema y Equipo Terminal, Personal Privado: US$ 0.50 (+ IGV US$ 0.09).',
      '• Solo Sistema Terminal: US$ 0.20 (+ IGV US$ 0.04) | Transmisión a Aduana: US$ 1.00 (+ IGV US$ 0.18).',
    ].join('\n'),
  },
  {
    id: 17,
    codigo: 'Servicios Complementarios',
    nombre: 'Barrido y Lavado de Contenedores (Art. 221 / 222)',
    unidad_cobro: 'Por Contenedor',
    tarifa_base: 7,
    tarifa_pen: 26.25,
    imagen_url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'A la Carga – Limpieza interior de contenedores vacíos (Art. 221 y Art. 222):',
      '• Barrido de Contenedor Vacío (20\' o 40\'): US$ 7.00 (+ IGV US$ 1.26).',
      '• Lavado Simple Contenedor 20 pies: US$ 20.00 (+ IGV US$ 3.60).',
      '• Lavado Simple Contenedor 40 pies: US$ 25.00 (+ IGV US$ 4.50).',
    ].join('\n'),
  },
  {
    id: 18,
    codigo: 'Servicios Complementarios',
    nombre: 'Servicio a Pasajeros Turistas y Cabotaje (Art. 203 / 218)',
    unidad_cobro: 'Por Pasajero',
    tarifa_base: 6,
    tarifa_pen: 22.5,
    imagen_url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'Atención a Pasajeros en recinto portuario (Art. 203.f.4 y Art. 218):',
      '• Pasajero Turista – Terminal Portuario de Ilo: US$ 6.00 / pasajero (+ IGV US$ 1.08).',
      '• Servicio a Pasajeros Cabotaje – Terminal Portuario de Iquitos: US$ 4.25 / pasajero (+ IGV US$ 0.80).',
    ].join('\n'),
  },
  {
    id: 19,
    codigo: 'Servicios Complementarios',
    nombre: 'Personal Nombrado, CCTV y Seguridad Especial (Art. 105 / 302)',
    unidad_cobro: 'Por Hora / Hombre',
    tarifa_base: 12,
    tarifa_pen: 45,
    imagen_url: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80',
    detalle: [
      'Personal portuario, seguridad CCTV y mercancía peligrosa (Art. 105.b y Art. 302.g):',
      '• Trabajador nombrado / jornada extraordinaria: US$ 12.00 / hora-hombre (+ IGV US$ 2.16).',
      '• Mercancía Peligrosa Clase 1 IMDG: US$ 30.00 / Tonelada (+ IGV US$ 5.40) | Estadía nave Clase 1.1-1.3: US$ 30.00/h | Clase 1.4-1.6: US$ 15.00/h.',
      '• Seguridad CCTV zoom 1 Km / 360° para atraque y desatraque de naves.',
      '• Recargo Cut Off (Art. 105.c): Fracc. US$ 3.00/TM | Granel Sólido US$ 5.00/TM | Contenedor/Rodante US$ 100.00/und.',
    ].join('\n'),
  },
];

export const getDefaultDetalleFromTarifario = (nombre: string): string => {
  const lower = (nombre || '').toLowerCase();
  const exact = TARIFARIO_OFICIAL_ENAPU.find((it) => it.nombre.toLowerCase() === lower);
  if (exact) return exact.detalle;

  const keywordPairs: Array<[string, number]> = [
    ['amarradero', 1],
    ['amarre y desamarre', 2],
    ['remolc', 3],
    ['uso de muelle', 4],
    ['uso del muelle', 4],
    ['transferencia', 5],
    ['manipuleo', 6],
    ['almacen', 7],
    ['lancha', 8],
    ['agua', 9],
    ['oleoso', 9],
    ['energ', 10],
    ['reefer', 10],
    ['barrera', 11],
    ['equipo', 12],
    ['pesaje', 12],
    ['ocupaci', 13],
    ['pernocte', 13],
    ['consolidaci', 14],
    ['desglose', 15],
    ['tarja', 16],
    ['barrido', 17],
    ['lavado', 17],
    ['pasajer', 18],
    ['seguridad', 19],
    ['personal', 19],
  ];
  for (const [kw, id] of keywordPairs) {
    if (lower.includes(kw)) {
      return TARIFARIO_OFICIAL_ENAPU.find((t) => t.id === id)?.detalle || '';
    }
  }
  return '';
};
