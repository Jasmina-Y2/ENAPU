import React, { useEffect, useRef, useState } from 'react';
import {
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonPage,
  IonSpinner,
  IonToolbar,
} from '@ionic/react';
import {
  boatOutline,
  pricetagOutline,
  pulseOutline,
  receiptOutline,
  sendOutline,
  sparklesOutline,
  trashOutline,
} from 'ionicons/icons';
import { ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  provider?: string;
}

const NAPI_AVATAR_URL = '/napi-avatar.jpg';

interface AppPrivilegeCatalogItem {
  ruta: string;
  modulo: string;
  accion: string;
  accionExterno?: string;
}

const APP_PRIVILEGE_CATALOG: AppPrivilegeCatalogItem[] = [
  {
    ruta: '/dashboard',
    modulo: 'Dashboard Ejecutivo',
    accion: 'Visualizar KPIs gerenciales, ocupación de muelles, comparativas y descargar reportes para Power BI.',
  },
  {
    ruta: '/operaciones',
    modulo: 'Operaciones Portuarias',
    accion: 'Registrar y monitorear arribos, atraques, zarpes y movimiento de carga incluso en modo offline.',
  },
  {
    ruta: '/seguridad',
    modulo: 'Seguridad y Control de Acceso',
    accion: 'Registrar sanciones, lista de personas no gratas, control de visitas con QR, avituallamiento y autorización de atraque.',
  },
  {
    ruta: '/terminales',
    modulo: 'Terminales Portuarios',
    accion: 'Consultar sedes de ENAPU y disponibilidad de muelles.',
  },
  {
    ruta: '/clientes',
    modulo: 'Clientes y Flotas',
    accion: 'Gestionar empresas navieras registradas y sus embarcaciones vinculadas.',
  },
  {
    ruta: '/rutas-flotas',
    modulo: 'Recorridos de Naves',
    accion: 'Revisar el historial de puertos visitados, rutas marítimas y escalas de cada nave.',
  },
  {
    ruta: '/facturas',
    modulo: 'Facturación Portuaria',
    accion: 'Emitir comprobantes electrónicos SUNAT, revisar liquidaciones y validar capturas o pagos Culqi.',
    accionExterno: 'Consultar comprobantes propios y liquidar pagos con Culqi o constancia de transferencia o Yape.',
  },
  {
    ruta: '/solicitudes-flota',
    modulo: 'Notificaciones y Solicitudes',
    accion: 'Revisar alertas de movimientos, solicitudes de acceso y validaciones de flota o empresa.',
    accionExterno: 'Consultar notificaciones de aprobaciones y estado de tus solicitudes.',
  },
  {
    ruta: '/validacion-empresa',
    modulo: 'Validación de Empresa',
    accion: 'Enviar, actualizar o reenviar documentos legales de verificación empresarial.',
  },
  {
    ruta: '/mis-flotas',
    modulo: 'Mis Flotas',
    accion: 'Administrar las naves asociadas a la empresa y aprobar o revisar sus documentos.',
  },
  {
    ruta: '/documento-flota',
    modulo: 'Documentos de Flota',
    accion: 'Subir y actualizar la documentación de la nave para su aprobación.',
  },
  {
    ruta: '/qr-flota',
    modulo: 'Código QR de Flota',
    accion: 'Visualizar y descargar la credencial QR oficial de identificación de la nave.',
  },
  {
    ruta: '/tienda',
    modulo: 'Catálogo de Servicios',
    accion: 'Explorar el tarifario vigente de servicios portuarios.',
  },
  {
    ruta: '/usuarios',
    modulo: 'Gestión de Usuarios',
    accion: 'Crear cuentas del sistema y asignar roles, sedes y menús permitidos.',
  },
  {
    ruta: '/servicios',
    modulo: 'Servicios y Tarifas',
    accion: 'Administrar servicios portuarios y tarifas en USD y soles.',
  },
  {
    ruta: '/tipo_carga',
    modulo: 'Tipos de Carga',
    accion: 'Gestionar el catálogo de tipos de carga portuaria.',
  },
  {
    ruta: '/estado_operacion',
    modulo: 'Estados de Operación',
    accion: 'Configurar estados del flujo operativo de naves.',
  },
  {
    ruta: '/perfil',
    modulo: 'Mi Perfil',
    accion: 'Consultar y editar los datos de tu cuenta.',
  },
  {
    ruta: '/configuracion',
    modulo: 'Configuración',
    accion: 'Cambiar el tema visual, idioma y preferencias permitidas.',
  },
];

const QUICK_PROMPTS_INTERNO = [
  {
    prompt: 'Resumen operativo actual',
    desc: 'Panorama general del puerto',
    icon: pulseOutline,
    color: '#0c66e4',
    bg: '#eff6ff',
  },
  {
    prompt: 'Muelles disponibles y ocupados',
    desc: 'Estado actual de amarraderos',
    icon: boatOutline,
    color: '#0284c7',
    bg: '#f0f9ff',
  },
  {
    prompt: 'Facturas pendientes y cobradas',
    desc: 'Totales y comprobantes',
    icon: receiptOutline,
    color: '#059669',
    bg: '#ecfdf5',
  },
  {
    prompt: 'Servicios y tarifas registradas',
    desc: 'Catálogo base vigente',
    icon: pricetagOutline,
    color: '#4f46e5',
    bg: '#eef2ff',
  },
];

const QUICK_PROMPTS_EXTERNO = [
  {
    prompt: 'Muelles disponibles hoy',
    desc: 'Espacios libres por terminal',
    icon: boatOutline,
    color: '#0284c7',
    bg: '#f0f9ff',
  },
  {
    prompt: 'Precios de servicios y tarifas',
    desc: 'Tarifario oficial vigente',
    icon: pricetagOutline,
    color: '#4f46e5',
    bg: '#eef2ff',
  },
  {
    prompt: 'Terminales portuarios ENAPU',
    desc: 'Sedes marítimas y fluviales',
    icon: pulseOutline,
    color: '#0c66e4',
    bg: '#eff6ff',
  },
  {
    prompt: '¿Qué servicios portuarios ofrecen?',
    desc: 'Categorías y unidades de cobro',
    icon: sparklesOutline,
    color: '#059669',
    bg: '#ecfdf5',
  },
];

const formatHoraActual = (iso?: string): string => {
  const d = iso ? new Date(iso) : new Date();
  if (isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('es-PE', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

const renderInlineSegment = (text: string, keyPrefix: string): React.ReactNode[] => {
  const nodes: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;
    if ((token.startsWith('**') && token.endsWith('**')) || (token.startsWith('__') && token.endsWith('__'))) {
      nodes.push(<strong key={key} style={{ fontWeight: 700, color: '#0f172a' }}>{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          style={{
            background: '#f1f5f9',
            color: '#0c66e4',
            padding: '1px 6px',
            borderRadius: '5px',
            fontSize: '0.82em',
            fontFamily: 'monospace',
          }}
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(<em key={key}>{token.slice(1, -1)}</em>);
    } else {
      nodes.push(token);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
};

const renderInlineMarkdown = (text: string, keyPrefix: string): React.ReactNode[] => {
  const parts = text.split(/<br\s*\/?>/gi);
  if (parts.length === 1) {
    return renderInlineSegment(text, keyPrefix);
  }
  const result: React.ReactNode[] = [];
  parts.forEach((part, idx) => {
    if (idx > 0) {
      result.push(<br key={`${keyPrefix}-br-${idx}`} />);
    }
    if (part) {
      result.push(...renderInlineSegment(part, `${keyPrefix}-seg-${idx}`));
    }
  });
  return result;
};

const parseTableCells = (line: string): string[] =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());

const isTableSeparatorRow = (line: string): boolean =>
  /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);

const renderMarkdown = (rawText: string): React.ReactNode => {
  const lines = rawText.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(
        <pre
          key={`b-${blockKey++}`}
          style={{
            margin: '4px 0',
            padding: '10px 12px',
            borderRadius: '10px',
            background: '#0f172a',
            color: '#f8fafc',
            fontSize: '0.78rem',
            overflowX: 'auto',
          }}
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    if (/^(\*{3,}|-{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(
        <hr key={`b-${blockKey++}`} style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '6px 0' }} />
      );
      i++;
      continue;
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const fontSize = level === 1 ? '1.05rem' : level === 2 ? '0.98rem' : '0.92rem';
      blocks.push(
        <div
          key={`b-${blockKey++}`}
          style={{
            fontSize,
            fontWeight: 700,
            color: '#0f172a',
            marginTop: blocks.length > 0 ? '6px' : 0,
            marginBottom: '2px',
          }}
        >
          {renderInlineMarkdown(headingMatch[2], `h-${blockKey}`)}
        </div>
      );
      i++;
      continue;
    }

    if (line.includes('|') && i + 1 < lines.length && isTableSeparatorRow(lines[i + 1])) {
      const headers = parseTableCells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        rows.push(parseTableCells(lines[i]));
        i++;
      }
      blocks.push(
        <div
          key={`b-${blockKey++}`}
          style={{
            overflowX: 'auto',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            margin: '4px 0',
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                {headers.map((h, hi) => (
                  <th
                    key={hi}
                    style={{
                      textAlign: 'left',
                      padding: '7px 10px',
                      fontWeight: 700,
                      color: '#334155',
                    }}
                  >
                    {renderInlineMarkdown(h, `th-${blockKey}-${hi}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} style={{ borderBottom: ri < rows.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                  {headers.map((_, ci) => (
                    <td key={ci} style={{ padding: '7px 10px', color: '#0f172a', verticalAlign: 'top' }}>
                      {renderInlineMarkdown(row[ci] || '', `td-${blockKey}-${ri}-${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (/^\s*[-*•–]\s+/.test(line)) {
      const items: Array<{ text: string; indent: boolean }> = [];
      while (i < lines.length && /^\s*[-*•–]\s+/.test(lines[i])) {
        const raw = lines[i];
        const indent = /^\s{2,}/.test(raw);
        items.push({ text: raw.replace(/^\s*[-*•–]\s+/, ''), indent });
        i++;
      }
      blocks.push(
        <ul key={`b-${blockKey++}`} style={{ margin: '2px 0', paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
          {items.map((it, idx) => (
            <li
              key={idx}
              style={{
                marginLeft: it.indent ? '14px' : 0,
                lineHeight: 1.5,
              }}
            >
              {renderInlineMarkdown(it.text, `ul-${blockKey}-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={`b-${blockKey++}`} style={{ margin: '2px 0', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
          {items.map((it, idx) => (
            <li key={idx} style={{ lineHeight: 1.5 }}>
              {renderInlineMarkdown(it, `ol-${blockKey}-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    const paraLines: string[] = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4})\s+/.test(lines[i]) &&
      !/^\s*[-*•–]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].includes('|')
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push(
      <p key={`b-${blockKey++}`} style={{ margin: 0, lineHeight: 1.52 }}>
        {renderInlineMarkdown(paraLines.join('\n'), `p-${blockKey}`)}
      </p>
    );
  }

  return <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>{blocks}</div>;
};

const NapiAvatar: React.FC<{ size: number; showStatus?: boolean }> = ({ size, showStatus = false }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div style={{ position: 'relative', width: `${size}px`, height: `${size}px`, flexShrink: 0 }}>
      {!imgError ? (
        <img
          src={NAPI_AVATAR_URL}
          alt="NAPI"
          onError={() => setImgError(true)}
          style={{
            width: `${size}px`,
            height: `${size}px`,
            borderRadius: '50%',
            objectFit: 'cover',
            border: size >= 70 ? '4px solid #ffffff' : '2px solid #bfdbfe',
            boxShadow: size >= 70 ? '0 8px 20px rgba(15, 23, 42, 0.16)' : '0 2px 6px rgba(15, 23, 42, 0.08)',
            display: 'block',
            background: '#eff6ff',
          }}
        />
      ) : (
        <div
          style={{
            width: `${size}px`,
            height: `${size}px`,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #0c66e4 0%, #38bdf8 100%)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: `${Math.round(size * 0.36)}px`,
            border: size >= 70 ? '4px solid #ffffff' : '2px solid #bfdbfe',
          }}
        >
          N
        </div>
      )}
      {showStatus && (
        <span
          style={{
            position: 'absolute',
            bottom: size >= 70 ? '4px' : '0px',
            right: size >= 70 ? '4px' : '0px',
            width: size >= 70 ? '15px' : '10px',
            height: size >= 70 ? '15px' : '10px',
            borderRadius: '50%',
            background: '#10b981',
            border: '2px solid #ffffff',
          }}
        />
      )}
    </div>
  );
};

const IaAsistente: React.FC = () => {
  const { user, hasAccessToRoute } = useAuth();
  const { t } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState<string>('');
  const [sending, setSending] = useState<boolean>(false);
  const [statusModel, setStatusModel] = useState<string>('Groq IA');
  const contentRef = useRef<HTMLIonContentElement>(null);

  const isExterno =
    user?.tipo_cuenta === 'empresa' ||
    user?.tipo_cuenta === 'persona' ||
    user?.rol === 'Empresa' ||
    user?.rol === 'Flota' ||
    user?.rol === 'Armador';

  const canViewFacturas = !isExterno && hasAccessToRoute('/facturas');
  const rawQuickPrompts = isExterno
    ? QUICK_PROMPTS_EXTERNO
    : canViewFacturas
      ? QUICK_PROMPTS_INTERNO
      : QUICK_PROMPTS_INTERNO.filter((q) => !q.prompt.toLowerCase().includes('factura'));

  const quickPrompts = rawQuickPrompts.map((q) => {
    if (q.prompt === 'Resumen operativo actual') {
      return { ...q, prompt: t('Resumen operativo actual', 'Current operational summary'), desc: t('Panorama general del puerto', 'Port general overview') };
    }
    if (q.prompt === 'Muelles disponibles y ocupados') {
      return { ...q, prompt: t('Muelles disponibles y ocupados', 'Available and occupied berths'), desc: t('Estado actual de amarraderos', 'Current berth status') };
    }
    if (q.prompt === 'Facturas pendientes y cobradas') {
      return { ...q, prompt: t('Facturas pendientes y cobradas', 'Pending and paid invoices'), desc: t('Totales y comprobantes', 'Totals and receipts') };
    }
    if (q.prompt === 'Servicios y tarifas registradas') {
      return { ...q, prompt: t('Servicios y tarifas registradas', 'Registered services and rates'), desc: t('Catálogo base vigente', 'Current base catalog') };
    }
    if (q.prompt === 'Muelles disponibles hoy') {
      return { ...q, prompt: t('Muelles disponibles hoy', 'Available berths today'), desc: t('Espacios libres por terminal', 'Free slots per terminal') };
    }
    if (q.prompt === 'Precios de servicios y tarifas') {
      return { ...q, prompt: t('Precios de servicios y tarifas', 'Service prices and rates'), desc: t('Tarifario oficial vigente', 'Official rate schedule') };
    }
    if (q.prompt === 'Terminales portuarios ENAPU') {
      return { ...q, prompt: t('Terminales portuarios ENAPU', 'ENAPU port terminals'), desc: t('Sedes marítimas y fluviales', 'Maritime and river branches') };
    }
    if (q.prompt === '¿Qué servicios portuarios ofrecen?') {
      return { ...q, prompt: t('¿Qué servicios portuarios ofrecen?', 'What port services do you offer?'), desc: t('Categorías y unidades de cobro', 'Categories and billing units') };
    }
    return q;
  });

  useEffect(() => {
    fetch(ENDPOINTS.IA_STATUS)
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (res?.success && res.data?.model) {
          setStatusModel(String(res.data.model));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void contentRef.current?.scrollToBottom(250);
    }, 60);
    return () => clearTimeout(timer);
  }, [messages, sending]);

  const sendMessage = async (rawPrompt?: string) => {
    const text = (rawPrompt ?? inputText).trim();
    if (!text || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: formatHoraActual(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!rawPrompt) setInputText('');
    setSending(true);

    const terminalIds =
      user?.acceso_sedes && user.acceso_sedes !== 'TODAS_SEDES'
        ? (user.sedes_asignadas && user.sedes_asignadas.length > 0
            ? user.sedes_asignadas
            : user.id_terminal
              ? [Number(user.id_terminal)]
              : [])
        : [];

    const terminalesNombres =
      user?.terminales_nombres && user.terminales_nombres.length > 0
        ? user.terminales_nombres
        : user?.terminal_nombre
          ? [user.terminal_nombre]
          : [];

    const usuarioNombre = (
      user?.nombres_apellidos ||
      user?.nombre_usuario ||
      user?.razon_social ||
      user?.empresa_nombre ||
      ''
    ).trim();

    const privilegios = APP_PRIVILEGE_CATALOG.filter((item) => hasAccessToRoute(item.ruta)).map((item) => ({
      ruta: item.ruta,
      modulo: item.modulo,
      accion: isExterno && item.accionExterno ? item.accionExterno : item.accion,
    }));

    try {
      const resp = await fetch(ENDPOINTS.IA_CHAT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: text,
          history: messages.slice(-12).map((m) => ({ role: m.role, text: m.text })),
          terminalIds,
          rol: user?.rol,
          tipoCuenta: user?.tipo_cuenta,
          canViewFacturas,
          usuarioNombre,
          accesoSedes: user?.acceso_sedes || '',
          terminalesNombres,
          privilegios,
        }),
      });
      const json = await resp.json();

      if (resp.ok && json?.success && json.data?.reply) {
        const aiMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: String(json.data.reply),
          timestamp: formatHoraActual(json.data.timestamp),
          provider: json.data.model ? String(json.data.model) : 'Groq',
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: json?.message || 'No se pudo obtener respuesta en este momento.',
            timestamp: formatHoraActual(),
            provider: 'Aviso',
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `net-${Date.now()}`,
          role: 'assistant',
          text: 'No se pudo conectar con el servidor Deno para consultar a NAPI.',
          timestamp: formatHoraActual(),
          provider: 'Sin conexión',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar
          style={{
            '--background': '#ffffff',
            '--border-bottom': '1px solid #e2e8f0',
          } as React.CSSProperties}
        >
          <IonButtons slot="start">
            <IonMenuButton />
          </IonButtons>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingLeft: '4px' }}>
            <NapiAvatar size={34} showStatus={true} />
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '0.98rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.01em' }}>
                  NAPI
                </span>
                <span
                  style={{
                    fontSize: '0.66rem',
                    fontWeight: 700,
                    color: '#0c66e4',
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: '999px',
                    padding: '1px 7px',
                  }}
                >
                  {t('IA', 'AI')}
                </span>
              </div>
              <div style={{ fontSize: '0.7rem', color: '#64748b', lineHeight: 1.1 }}>
                {t('En línea', 'Online')} &bull; {statusModel}
              </div>
            </div>
          </div>

          <IonButtons slot="end" style={{ paddingRight: '8px' }}>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => setMessages([])}
                title={t('Nueva conversación', 'New conversation')}
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '9px',
                  color: '#475569',
                  padding: '6px 10px',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  cursor: 'pointer',
                }}
              >
                <IonIcon icon={trashOutline} style={{ fontSize: '15px' }} />
                <span>{t('Limpiar', 'Clear')}</span>
              </button>
            )}
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent
        ref={contentRef}
        fullscreen
        className="ion-padding"
        style={{ '--background': '#f1f5f9' } as React.CSSProperties}
      >
        <div
          style={{
            maxWidth: '780px',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            paddingBottom: '18px',
          }}
        >
          {messages.length === 0 ? (
            <div
              style={{
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: '20px',
                overflow: 'hidden',
                marginTop: '14px',
                boxShadow: '0 8px 24px rgba(15, 23, 42, 0.05)',
              }}
            >
              {/* Banner superior marítimo */}
              <div
                style={{
                  height: '92px',
                  background: 'linear-gradient(135deg, #0f172a 0%, var(--enapu-primary) 58%, var(--enapu-primary-tint) 100%)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    right: '-24px',
                    top: '-28px',
                    width: '130px',
                    height: '130px',
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.1)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: '-18px',
                    bottom: '-45px',
                    width: '110px',
                    height: '110px',
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.08)',
                  }}
                />
              </div>

              <div style={{ padding: '0 22px 24px 22px', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '-44px', marginBottom: '10px', position: 'relative', zIndex: 2 }}>
                  <NapiAvatar size={88} showStatus={true} />
                </div>

                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: '#0c66e4',
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: '999px',
                    padding: '3px 10px',
                    marginBottom: '8px',
                  }}
                >
                  <IonIcon icon={sparklesOutline} style={{ fontSize: '13px' }} />
                  <span>{t('Asistente Portuaria ENAPU', 'ENAPU Port Assistant')}</span>
                </div>

                <h2 style={{ margin: '0 0 6px 0', fontSize: '1.22rem', fontWeight: 800, color: '#0f172a' }}>
                  {t('¡Hola! Soy NAPI', "Hi! I'm NAPI")}
                </h2>
                <p style={{ margin: '0 auto 20px auto', maxWidth: '520px', fontSize: '0.86rem', color: '#64748b', lineHeight: 1.5 }}>
                  {isExterno
                    ? t(
                        'Estoy conectada con Groq para responder tus consultas sobre disponibilidad de muelles, terminales portuarios y precios oficiales de servicios.',
                        'I am connected with Groq to answer your questions about berth availability, port terminals, and official service rates.'
                      )
                    : t(
                        'Estoy conectada con Groq y tu servidor Deno para ayudarte al instante con información real de terminales, muelles, operaciones, naves y tarifas.',
                        'I am connected with Groq and your Deno server to assist you instantly with real-time data on terminals, berths, operations, vessels, and rates.'
                      )}
                </p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '10px',
                    textAlign: 'left',
                  }}
                >
                  {quickPrompts.map((item) => (
                    <button
                      key={item.prompt}
                      type="button"
                      onClick={() => void sendMessage(item.prompt)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '11px',
                        background: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '14px',
                        padding: '12px 13px',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'border-color 0.15s ease, background 0.15s ease',
                      }}
                    >
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '10px',
                          background: item.bg,
                          color: item.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '18px',
                          flexShrink: 0,
                        }}
                      >
                        <IonIcon icon={item.icon} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '0.83rem', fontWeight: 700, color: '#0f172a', lineHeight: 1.25 }}>
                          {item.prompt}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '2px' }}>
                          {item.desc}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.role === 'user';
              if (isUser) {
                return (
                  <div
                    key={msg.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                    }}
                  >
                    <div
                      style={{
                        maxWidth: '82%',
                        background: 'linear-gradient(135deg, var(--enapu-primary) 0%, var(--enapu-primary-shade) 100%)',
                        color: '#ffffff',
                        borderRadius: '18px 18px 4px 18px',
                        padding: '11px 15px',
                        fontSize: '0.88rem',
                        lineHeight: 1.5,
                        whiteSpace: 'pre-wrap',
                        boxShadow: '0 4px 12px rgba(12, 102, 228, 0.18)',
                      }}
                    >
                      {msg.text}
                    </div>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        color: '#94a3b8',
                        marginTop: '4px',
                        padding: '0 4px',
                      }}
                    >
                      Tú &bull; {msg.timestamp}
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    gap: '10px',
                  }}
                >
                  <NapiAvatar size={32} />
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', maxWidth: '85%' }}>
                    <div
                      style={{
                        background: '#ffffff',
                        color: '#0f172a',
                        border: '1px solid #e2e8f0',
                        borderRadius: '18px 18px 18px 4px',
                        padding: '12px 16px',
                        fontSize: '0.88rem',
                        lineHeight: 1.52,
                        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                      }}
                    >
                      {renderMarkdown(msg.text)}
                    </div>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        color: '#94a3b8',
                        marginTop: '4px',
                        padding: '0 4px',
                      }}
                    >
                      NAPI &bull; {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })
          )}

          {sending && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <NapiAvatar size={32} />
              <div
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '16px 16px 16px 4px',
                  padding: '10px 14px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
                }}
              >
                <IonSpinner name="dots" style={{ width: '20px', height: '20px', color: '#0c66e4' }} />
                <span style={{ fontSize: '0.82rem', color: '#64748b', fontWeight: 600 }}>
                  {t('NAPI está escribiendo...', 'NAPI is typing...')}
                </span>
              </div>
            </div>
          )}
        </div>
      </IonContent>

      <IonFooter className="ion-no-border">
        <div
          style={{
            background: '#ffffff',
            borderTop: '1px solid #e2e8f0',
            padding: '10px 14px',
          }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            style={{
              maxWidth: '780px',
              margin: '0 auto',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: '14px',
              padding: '5px 5px 5px 14px',
            }}
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={t('Pregúntale a NAPI...', 'Ask NAPI...')}
              disabled={sending}
              style={{
                flex: 1,
                height: '38px',
                border: 'none',
                background: 'transparent',
                color: '#0f172a',
                fontSize: '0.88rem',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={sending || !inputText.trim()}
              aria-label={t('Enviar', 'Send')}
              style={{
                height: '38px',
                padding: '0 15px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, var(--enapu-primary) 0%, var(--enapu-primary-shade) 100%)',
                color: '#ffffff',
                fontSize: '0.84rem',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: sending || !inputText.trim() ? 'not-allowed' : 'pointer',
                opacity: sending || !inputText.trim() ? 0.55 : 1,
                flexShrink: 0,
              }}
            >
              <IonIcon icon={sendOutline} style={{ fontSize: '16px' }} />
              <span>{t('Enviar', 'Send')}</span>
            </button>
          </form>
        </div>
      </IonFooter>
    </IonPage>
  );
};

export default IaAsistente;
