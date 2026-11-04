# SIGEP-ENAPU: Frontend Web & Móvil (Ionic Framework + React)

Sistema de Información Gerencial para el Análisis y Control de Operaciones Portuarias  
**Empresa Nacional de Puertos S.A. (ENAPU S.A.)**  
*Universidad Nacional de Huancavelica - Escuela Profesional de Ingeniería de Sistemas*

---

## ⚙️ Requisitos Previos del Entorno de Desarrollo

Antes de ejecutar la aplicación, cada integrante del equipo debe verificar que tenga instalado en su computadora:

1. **Node.js:** Versión recomendada **`v22.22.x`** (o mínimo `v20.x` LTS).  
   *Verificar en consola con:* `node -v`
2. **npm:** Versión **`11.x`** o superior.  
   *Verificar en consola con:* `npm -v`
3. **Ionic CLI:** Instalado globalmente en tu máquina.  
   *Si no lo tienes instalado, ejecútalo una sola vez en tu terminal:*
   ```bash
   npm install -g @ionic/cli
   ```
   *Verificar en consola con:* `ionic -v`
4. **Deno 2 (Backend):** Para ejecutar el servidor de base de datos en `ENAPU-BACKEND`.  
   *Verificar en consola con:* `deno --version`

---

## 🚀 Instrucciones Oficiales para Ejecutar la App en Ionic

### 1. Entrar a la carpeta e instalar dependencias
```bash
cd ENAPU
npm install
```

### 2. Iniciar el servidor con Ionic CLI (Hot-Reload)
Para visualizar la aplicación en el navegador con el entorno oficial de Ionic:
```bash
ionic serve
```
> 🌐 La aplicación se abrirá automáticamente en tu navegador predeterminado (por defecto en **`http://localhost:8100`**).  
> Cualquier cambio que hagas en tu archivo `.tsx` se actualizará de inmediato sin reiniciar la consola.

### 3. (Opcional) Vista simulada Android / iOS
Si deseas ver cómo luce la app simultáneamente en dispositivos móviles Android e iPhone:
```bash
ionic serve --lab
```

### 4. Compilar la aplicación para Producción / Móvil
```bash
ionic build
```
*(Compila y valida todo el código TypeScript con 0 errores y genera los paquetes en la carpeta `dist/` para Capacitor).*

---

## Personas Encargadas / Distribución del Equipo

A continuación se detalla la asignación de módulos para cada uno de los integrantes del equipo:

### 1. CAÑETE ICHILLUMPA, Steven Richard
- **Módulos asignados:**
  - `Dashboard.tsx` (/dashboard) - Panel general con KPIs
  - `Operaciones.tsx` (/operaciones) - Movimientos operativos SIO
  - `Terminales.tsx` (/terminales) - Sedes portuarias y muelles
  - `Naves.tsx` (/naves) - Padrón de naves marítimas y fluviales

---

### 2. LLACUA MALLMA, Yazmin Grayce
- **Módulos asignados:**
  - `Clientes.tsx` (/clientes) - Cartera de clientes y líneas navieras
  - `EstadosOperacion.tsx` (/estado_operacion) - Catálogo de etapas operativas
  - `TiposCarga.tsx` (/tipo_carga) - Clasificación de mercancías
  - `Usuarios.tsx` (/usuarios) - Administración de usuarios y roles del sistema

---

### 3. FLORES SILVA, Khareliz Jheazmyn
- **Módulos asignados:**
  - `Servicios.tsx` (/servicios) - Catálogo tarifario del SIA
  - `Facturas.tsx` (/facturas) - Emisión y cobranza de facturas
  - `DetalleFacturas.tsx` (/detalle_factura) - Desglose de ítems liquidados

---

## Páginas Creadas (en `ENAPU/src/pages/`)

Cada archivo utiliza componentes nativos oficiales de Ionic (`IonPage`, `IonHeader`, `IonToolbar`, `IonTitle`, `IonContent`, `IonSearchbar`, `IonButton`, `IonIcon`, `IonBadge`, `IonSpinner`), con iconografía exclusiva de Ionicons (sin emojis) y botones de acción unificados:

| # | Archivo `.tsx` | Ruta en el Menú | Módulo / Propósito | Persona Encargada | Endpoint API Backend |
|---|----------------|-----------------|--------------------|-------------------|----------------------|
| 1 | `Dashboard.tsx` | `/dashboard` | Panel gerencial con resumen de operaciones, terminales y finanzas. | Steven Cañete | `/api/*` |
| 2 | `Terminales.tsx` | `/terminales` | Gestión de terminales portuarios (Ilo, Iquitos, Yurimaguas, Huacho, Arica). | Steven Cañete | `/api/terminal` |
| 3 | `Operaciones.tsx` | `/operaciones` | Ciclo de maniobras, atraque, desatraque y TM movilizadas (SIO). | Steven Cañete | `/api/operacion_portuaria` |
| 4 | `Naves.tsx` | `/naves` | Registro de buques mercantes, portacontenedores, barcazas y matrículas IMO. | Steven Cañete | `/api/nave` |
| 5 | `Clientes.tsx` | `/clientes` | Cartera comercial de clientes, mineras y líneas navieras. | Yazmin Llacua | `/api/cliente` |
| 6 | `EstadosOperacion.tsx` | `/estado_operacion` | Catálogo de estados (Programado, En Atraque, En Operación, etc.). | Yazmin Llacua | `/api/estado_operacion` |
| 7 | `TiposCarga.tsx` | `/tipo_carga` | Clasificación de carga (Granel sólido, líquido, contenedores TEU, etc.). | Yazmin Llacua | `/api/tipo_carga` |
| 8 | `Servicios.tsx` | `/servicios` | Catálogo de servicios portuarios y tarifas oficiales (SIA). | Khareliz Flores | `/api/servicio` |
| 9 | `Facturas.tsx` | `/facturas` | Emisión y control de facturas electrónicas y cobranzas. | Khareliz Flores | `/api/factura` |
| 10 | `DetalleFacturas.tsx` | `/detalle_factura` | Desglose de ítems, cantidades y tarifas facturadas. | Khareliz Flores | `/api/detalle_factura` |
| 11 | `Usuarios.tsx` | `/usuarios` | Administración de usuarios y roles del sistema. | Yazmin Llacua | `/api/usuario` |

---

## Menú Lateral Oficial: `Menu.tsx` (Exactamente 11 Módulos)

El menú lateral contiene **exactamente los 11 menús** del sistema SIGEP-ENAPU, utilizando íconos oficiales de Ionicons (`ionicons/icons`) sin emojis:

1. **Dashboard Gerencial** (`speedometerOutline`) -> `/dashboard` (Steven Cañete)
2. **Terminales Portuarios** (`businessOutline`) -> `/terminales` (Steven Cañete)
3. **Operaciones Portuarias** (`boatOutline`) -> `/operaciones` (Steven Cañete)
4. **Control de Naves** (`navigateOutline`) -> `/naves` (Steven Cañete)
5. **Clientes y Navieras** (`peopleOutline`) -> `/clientes` (Yazmin Llacua)
6. **Tipos de Carga** (`cubeOutline`) -> `/tipo_carga` (Yazmin Llacua)
7. **Estados de Operación** (`listOutline`) -> `/estado_operacion` (Yazmin Llacua)
8. **Servicios y Tarifas** (`pricetagsOutline`) -> `/servicios` (Khareliz Flores)
9. **Facturación** (`receiptOutline`) -> `/facturas` (Khareliz Flores)
10. **Detalle de Facturas** (`documentTextOutline`) -> `/detalle_factura` (Khareliz Flores)
11. **Usuarios y Roles** (`personCircleOutline`) -> `/usuarios` (Yazmin Llacua)

---

## Conexión a la API Backend en Producción (Deno Deploy)

La aplicación ya cuenta con el archivo centralizado **[`src/config/api.ts`](src/config/api.ts)** apuntando al servidor desplegado en la nube:
- **URL Base:** `https://enapu-deno-2gfy4696me2e.llacuagrayce.deno.net/api`

---

## Diseño Oficial Postman: White & Blue Edition & Modo iOS

La aplicación ha sido configurada con el patrón de diseño oficial **Postman White & Blue**, combinando superficies blancas limpias con acentos en Azul Postman y tipografía oficial:

| Elemento / Color Postman | Hex | Muestra | Uso en la Aplicación |
|---|---|---|---|
| **Azul Primario Postman** | `#0c66e4` | Azul Postman | Botones primarios IonButton, íconos destacados e indicador activo |
| **Lienzo Principal (Canvas)** | `#f8fafc` | Soft Light | Fondo general limpio y descansado para la vista |
| **Tarjetas & Sidebar (Pure White)** | `#ffffff` | Blanco Puro | Superficie de tarjetas, cards móviles, barra lateral y toolbar |
| **Active Item Indicator** | `#eff6ff` | Borde Azul | Borde izquierdo `#0c66e4` con fondo azul suave |
| **Texto Principal** | `#0f172a` | Deep Charcoal | Títulos, nombres de sedes y textos principales de alto contraste |
| **Texto Secundario** | `#64748b` | Slate Muted | Subtítulos, descripciones y etiquetas |
| **Badge Éxito / Operativo** | `#10b981` | Verde Esmeralda | Estados 'Activo', 'Operativo', 'Cobrada' |
| **Badge Info / Primario** | `#eff6ff` / `#0c66e4` | Postman Pill | Identificadores, tipos de vía y códigos arancelarios |
| **Bordes & Separadores** | `#e2e8f0` | Borde Gris Claro | Delimitación sutil y limpia de contenedores y cards |
| **Buscador Nativo** | `IonSearchbar` | Componente Ionic | Búsqueda y filtrado reactivo en tiempo real con debounce |
| **Tipografía Oficial** | `Inter` | Postman Font | Tipografía estándar para títulos, cards y textos |

---

## Estructura Uniforme en Todas las Páginas (Mobile-First)

Todas las vistas comparten exactamente la misma arquitectura visual minimalista White & Blue:
1. **IonHeader & Toolbar Nativo:** Fondo blanco puro, título de sección en negrita, botón `IonMenuButton` y distintivo `SIGEP ENAPU` (`IonBadge`).
2. **Hero Banner:** Superficie blanca con borde sutil `#e2e8f0`, título principal, subtítulo explicativo y botones `IonButton` (`+ Nuevo`, `↻ Actualizar`).
3. **Fila de 3 KPIs:** Tarjetas estadísticas blancas con `IonIcon` azul (Registros, Cobertura, Estado Cloud).
4. **Buscador en Tiempo Real con `IonSearchbar`:** Componente oficial de Ionic con fondo blanco y foco azul `#0c66e4`.
5. **Cards Móviles (Mobile-First UI/UX):** En Terminales Portuarios se presentan tarjetas responsivas para una navegación táctil fluida.

---

## 💡 Plantilla de Ejemplo para Conectar cada `.tsx` a la API

Cada compañero puede importar los endpoints directamente desde `../config/api` y consumir su servicio con `fetch`:

```tsx
import React, { useEffect, useState } from 'react';
import { ENDPOINTS } from '../config/api';

const MiModulo: React.FC = () => {
  const [datos, setDatos] = useState([]);

  useEffect(() => {
    // ENDPOINTS.TERMINAL, ENDPOINTS.USUARIO, ENDPOINTS.CLIENTE, etc.
    fetch(ENDPOINTS.TERMINAL)
      .then(res => res.json())
      .then(json => {
        if (json.success) {
          setDatos(json.data);
        }
      })
      .catch(err => console.error('Error al conectar:', err));
  }, []);

  return (
    // Colocar la vista con componentes Ionic (IonList, IonItem, IonLabel, etc.)
  );
};

export default MiModulo;
```
