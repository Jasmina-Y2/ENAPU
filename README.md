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

## Diseño Minimalista Elegante Unificado & Modo iOS

La aplicación ha sido configurada con una estética **minimalista profesional y uniforme** en todas sus páginas, usando exclusivamente componentes oficiales de Ionic:

| Elemento / Color | Hex | Muestra | Uso en la Aplicación |
|---|---|---|---|
| **Azul Principal Minimalista** | `#2563eb` | Azul Royal | Botones primarios IonButton, destacados e indicador activo |
| **Dark Slate Background** | `#0b1120` | Slate Profundo | Fondo general limpio de la aplicación y toolbar |
| **Sidebar & Cards** | `#0f172a` / `#111827` | Slate Surface | Contenedores de tarjetas, menú lateral y tablas |
| **Active Item Indicator** | `rgba(37,99,235,0.14)`| Borde Azul | Borde izquierdo `#2563eb` e iluminación sutil |
| **Badge Exito / Operativo** | `#10b981` | Esmeralda | Estados 'Activo', 'Operativo', 'Cobrada' |
| **Badge Info / Primario** | `#38bdf8` | Cyan Sky | Identificadores, tipos de vía y códigos |
| **Bordes & Separadores** | `rgba(255,255,255,0.08)`| Borde Sutil | Delimitación limpia de contenedores y filas |
| **Buscador Nativo** | `IonSearchbar` | Componente Ionic | Búsqueda y filtrado reactivo en tiempo real |
| **Tipografía Limpia** | `Inter` | Inter Font | Tipografía estándar para títulos, tablas y textos |

---

## Estructura Uniforme en Todas las Páginas

Todas las vistas comparten exactamente la misma arquitectura visual minimalista:
1. **IonHeader & Toolbar Nativo:** Título de sección, botón de menú lateral `IonMenuButton` y distintivo `SIGEP ENAPU` (`IonBadge`).
2. **Hero Banner:** Título principal en negrita, subtítulo explicativo y botones `IonButton` (`+ Nuevo`, `↻ Actualizar Lista`).
3. **Fila de 3 KPIs:** Tarjetas estadísticas compactas con `IonIcon` (Registros, Cobertura, Estado Cloud).
4. **Buscador en Tiempo Real con `IonSearchbar`:** Componente oficial de Ionic con icono nativo y debounce reactivo.
5. **Tabla de Datos Minimalista:** Filas limpias con hover suave, badges de estado y códigos.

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
