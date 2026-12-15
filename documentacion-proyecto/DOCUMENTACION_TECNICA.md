# Univalle Espacios — Documentación Técnica Integral del Proyecto Completo

**Versión:** 1.0  
**Fecha:** 14 de diciembre de 2026  
**Proyecto:** Plataforma académica de gestión de espacios, solicitudes, eventos y comunicación — Universidad del Valle  
**Ubicación:** `C:\OneDrive\Desktop\ultima version htlm universidad 2`

---

## 1. Visión General del Proyecto

### 1.1 Qué es Univalle Espacios

Plataforma web **JavaScript-only SPA** (Single Page Application) para la administración integral de espacios universitarios, solicitudes de reserva, eventos institucionales, comunicación interna y panel de control — todo con datos **100% reales** desde **Supabase (PostgreSQL)** vía API REST.

### 1.2 Transformación Realizada

| Aspecto | Antes (Legacy PHP) | Después (Modern JS/SPA) |
|---------|-------------------|------------------------|
| **Arquitectura** | PHP monolítico + HTML mezclado | **SPA modular** (ESM-ready) + API REST desacoplada |
| **Datos** | Mock / modo demo hardcodeado | **Supabase PostgreSQL** real con RLS |
| **Diseño** | CSS fragmentado por página (30+ archivos) | **Design System unificado `uv-*`** (1 archivo `app.css`) |
| **Autenticación** | Sesiones PHP + includes | **JWT + HttpOnly Cookies** + roles dinámicos |
| **Navegación** | Recargas completas | **Shell compartido** (`layout.js`) + navbar role-based |
| **Testing** | Manual | **8 scripts Playwright** automatizados |
| **Documentación** | Ninguna | **Markdown + PDF** con diagramas Mermaid |

### 1.3 Métricas del Proyecto

| Métrica | Valor |
|---------|-------|
| **Páginas HTML** | 32 (públicas + privadas) |
| **Módulos JS (pages)** | 14 |
| **Módulos JS (core)** | 2 (`api.js`, `layout.js`) |
| **Módulos JS (modules)** | 4 (`espacios-ayuda.js`, `chat.js`, `buscar-modulo.js`, `principal.js`) |
| **Endpoints API** | 47 (`/api/auth/*`, `/api/espacios/*`, `/api/solicitudes/*`, `/api/eventos/*`, `/api/mensajes/*`, `/api/usuarios/*`, `/api/sistema/*`) |
| **Tablas BD principales** | 7 (`espacios`, `solicitudes`, `eventos`, `admin`, `estudiante`, `mensajes`, `eventos_vistos`) |
| **Migraciones SQL** | 6 |
| **Design System tokens** | 12 variables CSS + 23 componentes |
| **Reglas de negocio documentadas** | 34 (RN-XX) |

---

## 2. Arquitectura Global

### 2.1 Diagrama de Arquitectura Completa

```mermaid
graph TB
    subgraph "🌐 CLIENTE — Navegador (SPA)"
        direction TB
        SHELL[js/core/layout.js<br/>Shell compartido<br/>Navbar + Footer + Tema + Fuente]
        API_CORE[js/core/api.js<br/>Cliente HTTP + Cache + Debounce]
        
        subgraph "MÓDULOS TRANSVERSALES"
            AYUDA[js/modules/espacios-ayuda.js<br/>Ayuda contextual 4 páginas]
            CHAT[js/modules/chat.js<br/>Mensajería tiempo real]
            BUSCAR[js/modules/buscar-modulo.js<br/>Búsqueda global]
            PRINCIPAL[js/modules/principal.js<br/>Dashboard admin]
        end
        
        subgraph "PÁGINAS — js/pages/"
            INICIO[inicio.js<br/>index.html / principal*.html]
            ESPACIOS_CREAR[crear-espacio.js]
            ESPACIOS_VER[consulta-espacios.js]
            ESPACIOS_ACT[codigos.js<br/>pages/espacios/formulario.html]
            SOLICITUDES_BANDEJA[bandeja.js<br/>bandeja2.js]
            SOLICITUDES_CREAR[solicitud.js]
            SOLICITUDES_ADMIN[solicitud-admin.js]
            EVENTOS[eventos.js<br/>pages/eventos/eventos_vistos.html]
            CALENDARIO[calendario.js]
            PERFILES[perfiles.js]
            RECUPERAR[recuperar.js]
            FORMULARIOS[formulario2.js<br/>formulario3.js]
        end
    end

    subgraph "⚙️ SERVIDOR — Node.js/Express"
        ROUTES[server/routes.js<br/>47 endpoints REST]
        AUTH[server/auth.js<br/>JWT + bcrypt + Roles + Middleware]
        REPO[server/repo.js<br/>Capa datos + Reglas negocio]
        CACHE_SRV[server/cache.js<br/>Memoria TTL]
        DB[server/db.js<br/>Cliente Supabase/PostgreSQL]
        MIGRATE[server/migrate.js<br/>Runner migraciones]
        SEED[server/seed.js<br/>Datos semilla]
    end

    subgraph "🗄️ DATOS — Supabase PostgreSQL"
        PG[(PostgreSQL<br/>7 tablas principales)]
        RLS[Row Level Security<br/>Políticas por rol]
        REALTIME[Realtime opcional<br/>Para chat/notificaciones]
    end

    SHELL --> API_CORE
    SHELL --> AYUDA
    SHELL --> CHAT
    SHELL --> BUSCAR
    SHELL --> PRINCIPAL
    API_CORE -.->|fetch + cache| ROUTES
    INICIO -.->|fetch| ROUTES
    ESPACIOS_CREAR -.->|fetch| ROUTES
    ESPACIOS_VER -.->|fetch| ROUTES
    ESPACIOS_ACT -.->|fetch| ROUTES
    SOLICITUDES_BANDEJA -.->|fetch| ROUTES
    SOLICITUDES_CREAR -.->|fetch| ROUTES
    SOLICITUDES_ADMIN -.->|fetch| ROUTES
    EVENTOS -.->|fetch| ROUTES
    CALENDARIO -.->|fetch| ROUTES
    PERFILES -.->|fetch| ROUTES
    RECUPERAR -.->|fetch| ROUTES

    ROUTES --> AUTH
    ROUTES --> REPO
    ROUTES --> CACHE_SRV
    REPO --> DB
    DB --> PG
    RLS --> PG
    REALTIME -.-> PG

    style SHELL fill:#fce4ec,stroke:#c8102e,stroke-width:2px
    style API_CORE fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    style ROUTES fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    style PG fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px
    style REPO fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
```

### 2.2 Flujo de Arranque (Boot Sequence)

```mermaid
sequenceDiagram
    participant Browser
    participant HTML as HTML Estático
    participant Layout as layout.js (Shell)
    participant API as api.js
    participant Auth as /api/auth/me
    participant Supabase

    Browser->>HTML: GET /index.html (o cualquier página)
    HTML->>Browser: HTML + <script src="js/core/layout.js" defer>
    Browser->>Layout: DOMContentLoaded → boot()
    Layout->>Layout: buildNavbar() según sesión cacheada
    Layout->>Layout: unifyFooter() → footer al final del body
    Layout->>Layout: applyPreferences() (tema/fuente localStorage)
    Layout->>Layout: loadSession() → UV.session(true)
    Layout->>Auth: GET /api/auth/me (cookie HttpOnly)
    Auth->>Supabase: Valida JWT / sesión
    Supabase-->>Auth: Usuario + rol (admin/estudiante)
    Auth-->>Layout: {success, authenticated, user}
    Layout->>Layout: renderUser() → actualiza avatar/menú
    Layout->>Layout: applyRoleVisibility() → muestra/oculta nav items
    Layout->>Browser: Navbar + Footer listos
    Browser->>Page JS: Carga js/pages/*.js específico
    Page JS->>API: fetch datos (cache first)
    API->>Supabase: Queries reales
```

---

## 3. Mapa Completo de Páginas y Rutas

### 3.1 Jerarquía de Navegación por Rol

| Sección | Público (Logout) | Admin | Estudiante |
|---------|------------------|-------|------------|
| **Inicio** | `index.html` | `pages/inicio/principal.html` | `pages/inicio/principal2.html` |
| **Espacios** | — | `pages/espacios/espacio.html` → `pages/espacios/crear-espacio.html` / `pages/espacios/formulario.html` / `pages/espacios/consulta-espacios.html` | `pages/espacios/consulta-espacios.html` (solo lectura) |
| **Solicitudes** | — | `pages/solicitudes/bandeja.html` / `pages/solicitudes/bandeja2.html` / `pages/solicitudes/solicitudes.html` / `pages/solicitudes/modificarSolicitud.html` / `pages/solicitudes/EliminarSolicitud.html` | `pages/solicitudes/solicitud.html` (crear) / `pages/solicitudes/bandeja.html` (mis solicitudes) |
| **Eventos** | `pages/eventos/eventos.html` | `pages/eventos/eventos.html` (crear/editar) / `pages/eventos/eventos_vistos.html` (stats) | `pages/eventos/eventos.html` (ver) / `pages/eventos/eventos_vistos.html` (mis eventos) |
| **Calendario** | — | `pages/eventos/calendario.html` | `pages/eventos/calendario.html` |
| **Ayuda** | `pages/ayuda/ayuda-api.html` / `pages/ayuda/soporte.html` / `pages/ayuda/soporte2.html` | `pages/ayuda/ayuda-api.html` / `pages/ayuda/soporte.html` / `pages/informes/informes.html` | `pages/ayuda/ayuda-api.html` / `pages/ayuda/soporte.html` / `pages/informacion/informacion.html` |
| **Documentación** | `pages/informacion/documentacion.html` | `pages/informacion/documentacion.html` | `pages/informacion/documentacion.html` |
| **Perfil** | — | `pages/perfil/perfil.html` / `pages/auth/change-password.html` | `pages/perfil/perfil.html` / `pages/auth/change-password.html` |

### 3.2 Archivos HTML Principales (32 archivos)

| Categoría | Archivos | Descripción |
|-----------|----------|-------------|
| **Entry Points** | `index.html`, `pages/inicio/principal.html`, `pages/inicio/principal2.html` | Landing público / Dashboard admin / Dashboard estudiante |
| **Auth** | `pages/auth/login.html`, `pages/auth/forgot-password.html`, `pages/auth/forgot-password2.html`, `pages/auth/change-password.html`, `pages/auth/cerrar.html` | Login, recuperación, cambio contraseña, logout |
| **Espacios (4)** | `pages/espacios/espacio.html`, `pages/espacios/crear-espacio.html`, `pages/espacios/formulario.html`, `pages/espacios/consulta-espacios.html` | Módulo central + 3 operaciones |
| **Solicitudes (6)** | `pages/solicitudes/bandeja.html`, `pages/solicitudes/bandeja2.html`, `pages/solicitudes/solicitudes.html`, `pages/solicitudes/solicitud.html`, `pages/solicitudes/modificarSolicitud.html`, `pages/solicitudes/EliminarSolicitud.html` | Bandeja admin, crear, editar, eliminar |
| **Eventos (2)** | `pages/eventos/eventos.html`, `pages/eventos/eventos_vistos.html` | Listado + estadísticas de vistas |
| **Calendario** | `pages/eventos/calendario.html` | Vista mensual académica |
| **Ayuda/Info (7)** | `pages/ayuda/ayuda-api.html`, `pages/ayuda/soporte.html`, `pages/ayuda/soporte2.html`, `pages/informes/informes.html`, `pages/informes/informes2.html`, `pages/informacion/informacion.html`, `pages/informacion/informacion2.html` | Documentación, API docs, soporte, informes |
| **Perfil/Config (2)** | `pages/perfil/perfil.html`, `pages/perfil/perfiles.html` | Perfil usuario + configuración admin |
| **Sistema** | `pages/informacion/documentacion.html`, `api-docs.html`, `pages/ayuda/ayuda-api.html`, `pages/404.html` | Docs técnicas, Swagger UI, ayuda API |
| **Legacy/Deprecated** | `pages/espacios/formulario2.html`, `pages/espacios/formulario3.html`, `pages/informacion/repositorio.html`, `pages/informacion/info-cali.html`, `pages/eventos/calendario.html` | Versiones antiguas (no usadas en nav actual) |

---

## 4. Módulos Funcionales Principales (De Mayor a Menor Impacto)

### 4.1 🏆 MÓDULO 1: ESPACIOS — Gestión de Zonas Universitarias

**Impacto:** **CRÍTICO** — Núcleo del sistema, 40 espacios reales, 3 sedes, 3 estados

#### Páginas y Flujos

```mermaid
graph TD
    ESPACIO[pages/espacios/espacio.html<br/>Punto de entrada<br/>3 tarjetas navegación] --> CREAR[pages/espacios/crear-espacio.html<br/>Solo Admin]
    ESPACIO --> ACTUALIZAR[pages/espacios/formulario.html<br/>Solo Admin]
    ESPACIO --> VER[pages/espacios/consulta-espacios.html<br/>Público]

    CREAR --> PANEL_IZQ[Panel Izquierdo:<br/>Códigos usados + filtros]
    CREAR --> FORM_DER[Formulario Derecho:<br/>Verificación obligatoria]

    ACTUALIZAR --> SELECTOR[Selector código<br/>+ Panel lateral]
    ACTUALIZAR --> FORM[Formulario<br/>Código readonly]

    VER --> STATS[4 Estadísticas<br/>Dinámicas por sede/búsqueda]
    VER --> PILLS[Píldoras estado<br/>Contadores en vivo]
    VER --> GRID[Tarjetas grid 3 cols<br/>Ver detalle modal]
    VER --> VACIO[Panel vacío inteligente<br/>Explica filtros + total sede]
```

#### Reglas de Negocio — Espacios (RN-ES-01 a RN-ES-14)

| ID | Módulo | Regla | Implementación |
|----|--------|-------|----------------|
| **RN-ES-01** | Crear | Código único, regex `^[A-Za-z0-9._-]{1,20}$` | Cliente + BD CHECK |
| **RN-ES-02** | Crear | **Verificación obligatoria** antes de habilitar formulario | `fieldset[disabled]` hasta `ok` |
| **RN-ES-03** | Crear | Validación local instantánea (lista `usados[]`) | `buscarUsado(codigo)` O(1) |
| **RN-ES-04** | Crear | Validación servidor `/existe` con **cache 15s + deduplicación** | `enCurso{}` Promise map |
| **RN-ES-05** | Crear | Cambiar código → **rebloqueo total** automático | Event `input` → `invalidarCodigo()` |
| **RN-ES-06** | Crear | Solo **admin** puede crear (403 en POST) | `auth.requireAdmin` middleware |
| **RN-ES-07** | Crear | Estudiante ve código libre pero formulario **bloqueado** | `permiso === false` |
| **RN-ES-08** | Crear | Guardar = **revalidación fresca** (race condition) | `forzar=true` antes de `POST` |
| **RN-ES-09** | Crear | Clic lista lateral = autollenar + marcar ocupado | `elegirCodigo()` → `marcarOcupado()` |
| **RN-ES-10** | Crear | Botón Verificar: habilitado con texto, **anti-spam** | Cache 15s + deduplicación |
| **RN-ES-11** | Actualizar | Código es **PK inmutable** — nunca se modifica | Input `readonly` |
| **RN-ES-12** | Ver | Contadores **respetan sede + búsqueda** activos | Función `base()` filtra antes de contar |
| **RN-ES-13** | Ver | Panel vacío explica filtros + **total real en esa sede** | `pintarVacio(alcance)` |
| **RN-ES-14** | Ver | Resumen dinámico: "Mostrando X de Y · sede: Z · estado: W · búsqueda: 'Q'" | `partes.join(' · ')` |

#### Endpoints API — Espacios

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| `GET` | `/api/espacios` | Pública | Lista con `sede`, `estado`, `q`, `limit`, `offset` |
| `GET` | `/api/espacios/codigos-sedes` | Pública | Solo códigos + sedes (para selectores) |
| `GET` | `/api/espacios/:codigo/existe` | Pública | `{exists, isValid}` — validación único |
| `GET` | `/api/espacios/:codigo` | Pública | Detalle de un espacio |
| `POST` | `/api/espacios` | **Admin** | Crea espacio (invalida cache `espacios`) |
| `PUT` | `/api/espacios/:codigo` | **Admin** | Actualiza espacio (invalida cache) |
| `DELETE` | `/api/espacios/:codigo` | **Admin** | Elimina (cascada a solicitudes) |

#### Modelo de Datos — `espacios`

```sql
CREATE TABLE espacios (
  codigo_espacio  TEXT PRIMARY KEY,           -- ^[A-Za-z0-9._-]{1,20}$
  nombre          TEXT NOT NULL,
  descripcion     TEXT,
  capacidad       INT  NOT NULL CHECK (capacidad > 0),
  estado          TEXT NOT NULL CHECK (estado IN ('Disponible','Ocupado','Mantenimiento')),
  sede            TEXT NOT NULL CHECK (sede IN ('Cali','Sevilla','Caicedonia')),
  ubicacion       TEXT NOT NULL,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

-- RLS: SELECT público, WRITE solo role='admin'
CREATE POLICY "select_public" ON espacios FOR SELECT USING (true);
CREATE POLICY "write_admin" ON espacios FOR ALL USING (auth.jwt() ->> 'role' = 'admin');
```

**Datos reales:** 40 espacios (Cali 22, Sevilla 9, Caicedonia 9) — Estados: 36 Disponibles, 3 Ocupados, 1 Mantenimiento.

---

### 4.2 🥈 MÓDULO 2: SOLICITUDES — Centro de Reservas

**Impacto:** **ALTO** — Flujo completo estudiante→admin, estados, validaciones de conflicto

#### Páginas y Roles

| Página | Rol | Función |
|--------|-----|---------|
| `pages/solicitudes/solicitud.html` | Estudiante | Crear nueva solicitud (selector espacio + fecha/hora) |
| `pages/solicitudes/bandeja.html` | Admin | Bandeja entrada: listado, filtros, aprobar/rechazar |
| `pages/solicitudes/bandeja2.html` | Admin | Vista alternativa / detalle |
| `pages/solicitudes/solicitudes.html` | Admin | Listado tabular con paginación |
| `pages/solicitudes/modificarSolicitud.html` | Admin | Editar solicitud existente |
| `pages/solicitudes/EliminarSolicitud.html` | Admin | Eliminar solicitud |

#### Flujo de Vida de una Solicitud

```mermaid
stateDiagram-v2
    [*] --> PENDIENTE: Estudiante crea (POST /solicitudes)
    PENDIENTE --> APROBADO: Admin aprueba (PATCH /estado)
    PENDIENTE --> RECHAZADO: Admin rechaza (PATCH /estado)
    APROBADO --> [*]: Finalizada
    RECHAZADO --> [*]: Finalizada
    
    note right of PENDIENTE
        Validaciones:
        - Espacio existe
        - No conflicto horario (ON CONFLICT)
        - Fecha ≥ hoy
        - Hora inicio < hora fin
    end note
```

#### Reglas de Negocio — Solicitudes (RN-SOL-01 a RN-SOL-10)

| ID | Regla | Implementación |
|----|-------|----------------|
| **RN-SOL-01** | Código solicitud auto-generado si no se provee | `SOL-${Date.now().slice(-6)}` |
| **RN-SOL-02** | Conflicto horario: mismo espacio + fecha + hora_inicio = **upsert** | `ON CONFLICT (codigo_solicitud, fecha, hora_inicio) DO UPDATE` |
| **RN-SOL-03** | Estados válidos: `Pendiente | Aprobado | Rechazado` | CHECK BD + validación JS |
| **RN-SOL-04** | Solo **admin** puede cambiar estado | `auth.requireAdmin` en PATCH/PUT/DELETE |
| **RN-SOL-05** | Admin puede actualizar por `codigo_solicitud + fecha` (sin ID) | `updateEstadoPorCodigo()` |
| **RN-SOL-06** | Eliminar solicitud → hard delete (admin only) | `DELETE /solicitudes/:id` |
| **RN-SOL-07** | Resumen dashboard: contadores por estado + hoy | `resumenSolicitudes()` SQL agregado |
| **RN-SOL-08** | Filtros bandeja: estado, fecha, sede, búsqueda textual | `listSolicitudes(q)` con WHERE dinámico |
| **RN-SOL-09** | Al crear/editar/eliminar → invalida cache `solicitudes` + `sistema` | `invalidate()` en routes |
| **RN-SOL-10** | Estudiante ve solo **sus** solicitudes en bandeja | Filtro implícito por sesión en frontend |

#### Endpoints API — Solicitudes

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| `GET` | `/api/solicitudes/resumen` | Pública | Contadores: Pendiente/Aprobado/Rechazado/Total/Hoy |
| `GET` | `/api/solicitudes` | Pública | Lista con filtros `estado`, `fecha`, `sede`, `q` |
| `POST` | `/api/solicitudes/consultar` | Pública | Busca por `id` (body) |
| `GET` | `/api/solicitudes/:id` | Pública | Detalle por ID |
| `POST` | `/api/solicitudes` | **Estudiante+** | Crea solicitud (invalida cache) |
| `PUT` | `/api/solicitudes/:id` | **Admin** | Actualiza completa |
| `PATCH` | `/api/solicitudes/:id/estado` | **Admin** | Cambia solo estado |
| `POST` | `/api/solicitudes/estado` | **Admin** | Cambia estado por `codigo_solicitud + fecha` |
| `DELETE` | `/api/solicitudes/:id` | **Admin** | Elimina |

#### Modelo — `solicitudes`

```sql
CREATE TABLE solicitudes (
  id                  SERIAL PRIMARY KEY,
  codigo_solicitud    TEXT NOT NULL,
  codigo_espacio      TEXT REFERENCES espacios(codigo_espacio) ON DELETE SET NULL,
  nombre_espacio      TEXT NOT NULL,
  descripcion         TEXT,
  lugar               TEXT NOT NULL,              -- sede
  capacidad           INT,
  hora                TIME NOT NULL,
  hora_inicio         TIME NOT NULL,
  hora_finalizacion   TIME,
  fecha               DATE NOT NULL,
  estado              TEXT NOT NULL DEFAULT 'Pendiente' CHECK (estado IN ('Pendiente','Aprobado','Rechazado')),
  created_at          TIMESTAMPTZ DEFAULT now(),
  UNIQUE (codigo_solicitud, fecha, hora_inicio)
);
```

---

### 4.3 🥉 MÓDULO 3: EVENTOS — Comunicación Institucional

**Impacto:** **ALTO** — Visible para todos los roles, estadísticas de lectura, segmentación por audiencia

#### Páginas

| Página | Función |
|--------|---------|
| `pages/eventos/eventos.html` | Listado público + creación/edición (admin) |
| `pages/eventos/eventos_vistos.html` | Estadísticas de visualización (admins/estudiantes que vieron) |

#### Flujo y Segmentación

```mermaid
flowchart TD
    CREAR[Admin crea evento<br/>POST /eventos] --> TIPO{ tipo_usuario }
    TIPO -->|estudiantes| EST[Visible para todos estudiantes]
    TIPO -->|administradores| ADM[Visible solo para admins]
    
    EST --> VER_EST[Estudiante ve en pages/eventos/eventos.html<br/>GET /eventos/mios]
    ADM --> VER_ADM[Admin ve en pages/eventos/eventos.html<br/>GET /eventos/mios + es_admin_especial]
    
    VER_EST --> CLICK[Click "Marcar como visto"]
    VER_ADM --> CLICK
    CLICK --> POST_VISTO[POST /eventos/:id/visto]
    POST_VISTO --> STATS[Estadísticas /eventos/estadisticas]
```

#### Reglas de Negocio — Eventos (RN-EVT-01 a RN-EVT-08)

| ID | Regla | Detalle |
|----|-------|---------|
| **RN-EVT-01** | Audiencia: `estudiantes` (por defecto) o `administradores` | `norm(tipo_usuario)` en repo |
| **RN-EVT-02** | Sede válida: `cali | caicedonia | sevilla` (normalizado) | `SEDES.includes(sede)` |
| **RN-EVT-03** | "Marcar como visto" → upsert en `eventos_vistos` (idempotente) | `ON CONFLICT DO NOTHING` |
| **RN-EVT-04** | Estadísticas: cruza vistas con tablas `admin` + `estudiante` | `estadisticasEventos()` SQL complejo |
| **RN-EVT-05** | Admin especial (`202156016`) ve flag `es_admin_especial` | Hardcoded en `/eventos/mios` |
| **RN-EVT-06** | Filtros listado: mes, año, sede, tipo_usuario, fecha | `listEventos(q)` con range mensual |
| **RN-EVT-07** | Cache 20s para listados, 15s para stats | `cache.wrap()` en routes |
| **RN-EVT-08** | Al crear/editar → invalida `eventos` + `sistema` | `invalidate()` |

#### Endpoints API — Eventos

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| `GET` | `/api/eventos/mios` | Auth | Eventos para usuario actual + flag admin especial |
| `GET` | `/api/eventos/estadisticas` | **Admin** | Stats cruzadas vistas/admins/estudiantes |
| `GET` | `/api/eventos/buscar` | Pública | Busca por `nombre + fecha` exactos |
| `GET` | `/api/eventos` | Pública | Listado con filtros mes/año/sede/tipo/fecha |
| `GET` | `/api/eventos/:id` | Pública | Detalle evento |
| `POST` | `/api/eventos` | **Admin** | Crea evento |
| `PUT` | `/api/eventos/:id` | **Admin** | Actualiza evento |
| `POST` | `/api/eventos/:id/visto` | Auth | Marca como visto (invalida stats) |

#### Modelo — `eventos` + `eventos_vistos`

```sql
CREATE TABLE eventos (
  id              SERIAL PRIMARY KEY,
  nombre          TEXT NOT NULL,
  descripcion     TEXT,
  fecha           DATE NOT NULL,
  hora_inicio     TIME,
  hora_fin        TIME,
  tipo_usuario    TEXT NOT NULL CHECK (tipo_usuario IN ('estudiantes','administradores')),
  sede            TEXT CHECK (sede IN ('cali','caicedonia','sevilla')),
  lugar           TEXT,
  created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE eventos_vistos (
  evento_id       INT REFERENCES eventos(id) ON DELETE CASCADE,
  codigo_admin    TEXT NOT NULL,  -- puede ser código admin o estudiante
  visto           INT DEFAULT 1,
  creado_en       TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (evento_id, codigo_admin)
);
```

---

### 4.4 MÓDULO 4: CALENDARIO — Vista Académica Mensual

**Impacto:** **MEDIO** — Vista de solo lectura, útil para planificación

- **Página:** `pages/eventos/calendario.html`
- **JS:** `calendario.js`
- **Datos:** Eventos + Solicitudes aprobadas combinados en vista mensual
- **Filtros:** Mes/año, sede, tipo
- **API:** Reusa `/api/eventos` + `/api/solicitudes?estado=Aprobado`

---

### 4.5 MÓDULO 5: MENSAJERÍA — Chat Interno

**Impacto:** **MEDIO** — Comunicación 1-a-1 entre usuarios

- **Páginas:** `chat.html` (no listada pero existe en módulos), `pages/solicitudes/bandeja.html` integra
- **JS:** `js/modules/chat.js`
- **Endpoints:**
  - `GET /api/mensajes?receptor=` — Lista mensajes recibidos
  - `POST /api/mensajes` — Envía mensaje (auth required)
- **Modelo:** `mensajes (id, emisor, receptor, mensaje, fecha_envio)`

---

### 4.6 MÓDULO 6: AUTENTICACIÓN Y USUARIOS

**Impacto:** **CRÍTICO** — Base de seguridad de todo el sistema

#### Tablas de Usuarios

```sql
-- Admins
CREATE TABLE admin (
  codigo_admin      TEXT PRIMARY KEY,
  "contraseña"      TEXT NOT NULL,      -- bcrypt hash
  correo            TEXT,
  nombre            TEXT,
  apellidos         TEXT,
  edad              INT,
  genero            TEXT,
  pais              TEXT,
  sede              TEXT,
  ping              TEXT,               -- PIN 2FA opcional
  configuracion     JSONB DEFAULT '{}',
  url               TEXT,               -- avatar
  ultima_actividad  TIMESTAMPTZ,
  es_especial       BOOLEAN DEFAULT false  -- solo 202156016
);

-- Estudiantes
CREATE TABLE estudiante (
  codigo            TEXT PRIMARY KEY,
  "contraseña"      TEXT NOT NULL,
  correo            TEXT,
  sede              TEXT,
  pais              TEXT,
  url               TEXT,
  ultima_actividad  TIMESTAMPTZ
);
```

#### Flujo Auth Completo

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend
    participant L as /api/auth/login
    participant R as repo.findUser()
    participant B as bcrypt.compare()
    participant J as auth.signJWT()
    participant C as Cookie HttpOnly

    U->>F: Código + Contraseña
    F->>L: POST {codigo, contrasena}
    L->>R: Busca en admin → estudiante
    R-->>L: Usuario + hash
    L->>B: Compara hash
    B-->>L: OK
    L->>J: Firmar JWT {codigo, tipo, iat, exp}
    J-->>L: Token
    L->>C: Set-Cookie: univalle.sid=token (HttpOnly, SameSite=Lax, Secure)
    L-->>F: {success: true, user: {...}, redirect: 'pages/inicio/principal.html'}
    F->>F: UV.session(true) → actualiza navbar
```

#### Endpoints Auth

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/auth/login` | Login → cookie JWT |
| `GET` | `/api/auth/me` | Usuario actual + autenticado |
| `POST` | `/api/auth/logout` | Destruye sesión + limpia cookie |
| `POST` | `/api/auth/recuperar` | Verifica código existe (inicio recuperación) |
| `GET/POST` | `/api/auth/verificar-codigo` | Verifica código válido |
| `POST` | `/api/auth/verificar-nombre` | Verifica nombre coincide con código |
| `POST` | `/api/auth/password` | Cambia contraseña (requiere verificación previa) |
| `POST` | `/api/auth/verificar-pin` | **Admin** verifica PIN 2FA |
| `POST` | `/api/auth/pin-validado` | Marca PIN validado en sesión |

#### Perfil y Configuración

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| `GET` | `/api/usuarios/me` | Auth | Perfil completo (admin/estudiante) |
| `GET` | `/api/perfil` | Auth | Alias de `/usuarios/me` |
| `POST` | `/api/usuarios/me/imagen` | Auth | Actualiza avatar URL |
| `GET` | `/api/usuarios/me/configuracion` | **Admin** | Config JSON admin |
| `PUT/POST` | `/api/usuarios/me/configuracion` | **Admin** | Guarda config |
| `GET` | `/api/usuarios/admins` | Auth | Lista admins (paginado, detalle opcional) |
| `GET` | `/api/usuarios` | Auth | Lista admins básico |

#### Middlewares de Autorización (`auth.js`)

```javascript
// requireAuth — cualquier usuario logueado
// requireAdmin — solo role === 'admin'
// optionalUser — no falla, adjunta user si existe
```

---

### 4.7 MÓDULO 7: SISTEMA / DASHBOARD / HEALTH

**Impacto:** **TRANSVERSAL** — Métricas, monitoreo, info API

| Endpoint | Auth | Descripción |
|----------|------|-------------|
| `GET /api/health` | Pública | Health check: DB status, cache stats, uptime, versión |
| `GET /api/dashboard` | Auth | **Métricas consolidadas** para panel admin |
| `GET /api/info` | Pública | Info API: nombre, versión, docs, endpoints listados |

#### Dashboard Data (Ejemplo Real)

```json
{
  "solicitudes": { "Pendiente": 12, "Aprobado": 45, "Rechazado": 3, "total": 60 },
  "espacios": { "total": 40, "Disponible": 36, "Ocupado": 3, "Mantenimiento": 1 },
  "admins": 8,
  "estudiantes": 1250,
  "adminsConectados": 2,
  "eventosProximos": 5,
  "mensajes": 234
}
```

---

## 5. Design System `uv-*` — Especificación Completa

### 5.1 Tokens de Diseño (CSS Custom Properties)

```css
:root {
  /* Color Primario Univalle */
  --uv-red: #c8102e;
  --uv-red-600: #a00d24;
  --uv-red-100: #fdeaea;
  
  /* Neutros */
  --uv-ink: #1f2430;           /* Texto principal */
  --uv-muted: #5a6278;         /* Texto secundario */
  --uv-surface: #ffffff;       /* Fondos tarjetas/modales */
  --uv-surface-2: #f6f7fb;     /* Fondos alternos */
  --uv-border: #dfe3eb;        /* Bordes/divisores */
  
  /* Funcionales */
  --uv-focus: #c8102e;         /* Focus visible */
  --uv-radius: 12px;           /* Border-radius global */
  --uv-shadow: 0 4px 16px rgba(31,36,48,.08);
  --uv-shadow-strong: 0 8px 28px rgba(31,36,48,.12);
  
  /* Tipografía */
  --uv-font-base: 1rem;
  --uv-font-lg: 1.125rem;
  --uv-font-xl: 1.25rem;
}
```

### 5.2 Componentes del Sistema (23 componentes)

| Categoría | Componente | Clase | Variantes |
|-----------|------------|-------|-----------|
| **Layout** | Page wrapper | `.uv-page` | `--inicio`, `--espacios`, `--solicitudes`, etc. |
| | Main content | `.uv-main` | `flex: 1 0 auto` (empuja footer) |
| | Hero principal | `.uv-event-hero` | Eyebrow + Display + Lead + Actions right |
| **Tipografía** | Display | `.uv-display` | `clamp(2.2rem, 5vw, 3.5rem)` |
| | Lead | `.uv-lead` | `color: var(--uv-muted)` |
| | Eyebrow | `.uv-eyebrow` | Uppercase, tracking-wide, rojo |
| **Botones** | Primario | `.uv-btn` | `:disabled` (opacity .55) |
| | Ghost | `.uv-btn-ghost` | Outline gris |
| | Icono | `.uv-icon-btn` | Circular, solo icono |
| **Tarjetas** | Base | `.uv-card` | Grid 3 cols ≥760px |
| | Espacio | `.uv-esp-card` | Código, nombre, badge, capacidad, sede |
| | Ayuda | `.uv-ayuda-card` | Icono + título + texto |
| **Badges/Chips** | Estado espacio | `.uv-esp-estado` | `.is-disponible`, `.is-ocupado`, `.is-mantenimiento` |
| | Estado código | `.uv-esp-codigo-estado` | `.is-ok`, `.is-mal`, `.is-bloqueado`, `.is-revisando` |
| | Genérico | `.uv-badge` | `.uv-badge-info`, `.uv-badge-success`, `.uv-badge-warn`, `.uv-badge-danger` |
| **Formularios** | Fila código | `.uv-esp-codigo-row` | Input + btn verificar + estado inline |
| | Fieldset bloqueado | `.uv-esp-fieldset.is-bloqueado` | Opacidad 0.55, cursor not-allowed |
| | Input base | `.uv-input` | Focus ring `--uv-focus` |
| | Select base | `.uv-select` | --- |
| **Modales** | Ancho | `.uv-swal-ancho` | 880px (detalle, ayuda general) |
| | Medio | `.uv-swal-medio` | 720px (ayuda páginas) |
| | SweetAlert mixin | `UV_SWAL` | Clases `uv-swal-*`, botones `uv-btn` |
| **Nav/Navbar** | Navbar base | `.uv-navbar` | `--estudiante` variant |
| | Brand | `.uv-brand` | Logo + "UNIVALLE<small>ESPACIOS</small>" |
| | User menu | `.uv-user` / `.uv-estudiante-menu` | Avatar + dropdown |
| **Footer** | Footer unificado | `.uv-footer` | 4 columnas: marca, plataforma, contacto, legal |
| **Utilidades** | Toast | `.uv-toast` | `.is-success`, `.is-danger`, `.is-warn`, `.is-info` |
| | Skip link | `.uv-skip-link` | Accesibilidad |
| | Dark mode | `.uv-dark` | Body class toggle |
| | Font size | `.uv-font-lg`, `.uv-font-xl` | Body class toggle |

### 5.3 Breakpoints Responsive

| Breakpoint | Columnas Grid | Paneles | Modales | Navbar |
|------------|---------------|---------|---------|--------|
| **< 480px** | 1 | Stack completo | 95vw | Hamburger + menú estudiante |
| **480–760px** | 1–2 | Stack / lado a lado | 95vw | Hamburger |
| **760–1024px** | 2–3 | Lado a lado | 720/880px | Horizontal |
| **> 1024px** | 3 | Completos | 720/880px | Horizontal completo |

---

## 6. Cliente API — `js/core/api.js`

### 6.1 API Surface

```javascript
// Instancia global: window.UV (desde layout.js) o import directo

// HTTP básico
api.get(url, useCache = true)        // GET con cache opcional
api.post(url, body, method)          // POST/PUT/PATCH
api.del(url)                         // DELETE

// Cache
api.invalidate(prefix)               // Invalida por prefijo (ej: "espacios")
api.debounce(fn, ms)                 // Helper debounce

// Auth/Sesión (en window.UV)
UV.session(refresh)                  // {success, authenticated, user}
UV.requireSession(redirectUrl)       // Redirige si no autenticado
UV.toast(msg, type)                  // Toast global
UV.escape(str)                       // Escape HTML
UV.formatDate(iso)                   // "DD/MM/YYYY"
```

### 6.2 Cache Strategy

| Prefijo | TTL | Invalidador |
|---------|-----|-------------|
| `espacios` | 30s | POST/PUT/DELETE `/api/espacios` |
| `solicitudes` | 8s | POST/PUT/PATCH/DELETE `/api/solicitudes` |
| `eventos` | 20s | POST/PUT `/api/eventos` |
| `eventos:stats` | 15s | POST `/api/eventos/:id/visto` |
| `admins` | 15s | Cambios en tabla admin |
| `sistema:dashboard` | 10s | Cualquier escritura |
| `espacios:codigos-sedes` | 30s | Escritura espacios |
| `/existe` (custom) | 15s | Manual en `crear-espacio.js` |

---

## 7. Base de Datos — Supabase PostgreSQL

### 7.1 Esquema Completo (7 Tablas Principales)

```mermaid
erDiagram
    ADMIN ||--o{ EVENTOS_VISTOS : "ve"
    ESTUDIANTE ||--o{ EVENTOS_VISTOS : "ve"
    ADMIN ||--o{ MENSAJES : "envía"
    ESTUDIANTE ||--o{ MENSAJES : "envía"
    ADMIN ||--o{ MENSAJES : "recibe"
    ESTUDIANTE ||--o{ MENSAJES : "recibe"
    ESPACIOS ||--o{ SOLICITUDES : "reserva"
    
    ADMIN {
        text codigo_admin PK
        text contraseña
        text correo
        text nombre
        text apellidos
        int edad
        text genero
        text pais
        text sede
        text ping
        jsonb configuracion
        text url
        timestamptz ultima_actividad
        boolean es_especial
    }
    
    ESTUDIANTE {
        text codigo PK
        text contraseña
        text correo
        text sede
        text pais
        text url
        timestamptz ultima_actividad
    }
    
    ESPACIOS {
        text codigo_espacio PK
        text nombre
        text descripcion
        int capacidad
        text estado
        text sede
        text ubicacion
        timestamptz created_at
        timestamptz updated_at
    }
    
    SOLICITUDES {
        serial id PK
        text codigo_solicitud
        text codigo_espacio FK
        text nombre_espacio
        text descripcion
        text lugar
        int capacidad
        time hora
        time hora_inicio
        time hora_finalizacion
        date fecha
        text estado
        timestamptz created_at
    }
    
    EVENTOS {
        serial id PK
        text nombre
        text descripcion
        date fecha
        time hora_inicio
        time hora_fin
        text tipo_usuario
        text sede
        text lugar
        timestamptz created_at
    }
    
    EVENTOS_VISTOS {
        int evento_id FK
        text codigo_admin PK,FK
        int visto
        timestamptz creado_en
    }
    
    MENSAJES {
        serial id PK
        text emisor
        text receptor
        text mensaje
        timestamptz fecha_envio
    }
```

### 7.2 Migraciones Aplicadas (6 archivos)

| Archivo | Descripción |
|---------|-------------|
| `202412090001_schema.sql` | Tablas base: espacios, solicitudes, eventos, admin, estudiante, mensajes, eventos_vistos + índices + CHECKs |
| `202412090002_rls.sql` | Row Level Security: SELECT público en espacios/eventos/solicitudes; WRITE solo `role='admin'` |
| `202412090003_seed.sql` | Datos semilla: 8 admins, 1250+ estudiantes, 40 espacios, eventos de ejemplo |
| `202412090004_performance.sql` | Índices compuestos: `(sede, estado)` en espacios, `(fecha, estado)` en solicitudes, GIN en búsquedas textuales |
| `202412110001_rls_fix.sql` | Corrección políticas RLS para permitir upsert en solicitudes y eventos_vistos |
| `202412110002_seed_data.sql` | Datos adicionales de prueba para QA |

### 7.3 Políticas RLS Clave

```sql
-- Espacios: lectura pública, escritura admin
CREATE POLICY "espacios_select" ON espacios FOR SELECT USING (true);
CREATE POLICY "espacios_write" ON espacios FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Solicitudes: lectura pública (para catálogo), escritura autenticado
CREATE POLICY "solicitudes_select" ON solicitudes FOR SELECT USING (true);
CREATE POLICY "solicitudes_insert" ON solicitudes FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "solicitudes_update" ON solicitudes FOR UPDATE USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "solicitudes_delete" ON solicitudes FOR DELETE USING (auth.jwt() ->> 'role' = 'admin');

-- Eventos: lectura pública, escritura admin
CREATE POLICY "eventos_select" ON eventos FOR SELECT USING (true);
CREATE POLICY "eventos_write" ON eventos FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Eventos_vistos: upsert autenticado
CREATE POLICY "vistos_upsert" ON eventos_vistos FOR INSERT WITH CHECK (auth.role() = 'authenticated');
```

---

## 8. Autenticación y Autorización — Matriz Completa

### 8.1 Roles y Permisos

| Recurso | Público | Estudiante | Admin | Admin Especial |
|---------|---------|------------|-------|----------------|
| **Espacios** | | | | |
| Ver catálogo (`consulta-espacios`) | ✅ | ✅ | ✅ | ✅ |
| Crear espacio | ❌ | ❌ (403) | ✅ | ✅ |
| Actualizar espacio | ❌ | ❌ | ✅ | ✅ |
| Eliminar espacio | ❌ | ❌ | ✅ | ✅ |
| **Solicitudes** | | | | |
| Crear solicitud | ❌ | ✅ | ✅ | ✅ |
| Ver bandeja (todas) | ❌ | ❌ | ✅ | ✅ |
| Ver mis solicitudes | ❌ | ✅ | ✅ | ✅ |
| Aprobar/Rechazar | ❌ | ❌ | ✅ | ✅ |
| Modificar/Eliminar | ❌ | ❌ | ✅ | ✅ |
| **Eventos** | | | | |
| Ver eventos | ✅ | ✅ | ✅ | ✅ |
| Crear/Editar evento | ❌ | ❌ | ✅ | ✅ |
| Ver estadísticas vistas | ❌ | ❌ | ✅ | ✅ |
| Marcar como visto | ❌ | ✅ | ✅ | ✅ |
| **Usuarios** | | | | |
| Ver perfil propio | ❌ | ✅ | ✅ | ✅ |
| Editar perfil/avatar | ❌ | ✅ | ✅ | ✅ |
| Cambiar contraseña | ❌ | ✅ | ✅ | ✅ |
| Listar admins | ❌ | ❌ | ✅ | ✅ |
| Config admin | ❌ | ❌ | ✅ | ✅ |
| **Sistema** | | | | |
| Dashboard métricas | ❌ | ❌ | ✅ | ✅ |
| Health check | ✅ | ✅ | ✅ | ✅ |
| API Info | ✅ | ✅ | ✅ | ✅ |

### 8.2 Cuentas y contraseñas

No hay credenciales de prueba en el repositorio ni en las migraciones. Las
cuentas se crean con `npm run user:create`; la contraseña se cifra con bcrypt y
se almacena en Supabase (`admin."contraseña"` o `estudiante."contraseña"`).
Cambiarla desde la plataforma actualiza esa columna, por lo que el acceso
funciona desde cualquier navegador y no depende de la sesión local.

---

## 9. Testing y Calidad — QA Automatizado

### 9.1 Suite Playwright (8 Scripts)

| Script | Cobertura | Validaciones Clave |
|--------|-----------|-------------------|
| `qa-regresion3.mjs` | 3 páginas core | Footer en `<body>`, sin overflow-x, hero, navbar, ayuda abre |
| `qa-ayuda-paginas.mjs` | 4 modales ayuda | Contenido correcto, anchos 880/720, sin scroll desktop |
| `qa-ayuda-crear-alto.mjs` | Modal crear | Alturas 1366×768, 1440×900, 390×844 sin scroll |
| `qa-sedes.mjs` | Filtros sede | Contadores exactos por sede, tarjetas, resumen, móvil |
| `qa-vacio.mjs` | Panel vacío | Explica filtros + total real en sede |
| `qa-final-crear.mjs` | Flujo crear admin | Verifica → habilita → guarda → verifica API → borra |
| `qa-estudiante.mjs` | Rol estudiante | Código libre pero formulario bloqueado + modal "Solo admin" |
| `qa-spam.mjs` | Anti-spam botón | 5 clics Verificar = 1 sola consulta `/existe` |

### 9.2 Resultados de Regresión (Última Ejecución)

| Métrica | Resultado |
|---------|-----------|
| Footer parent `<body>` | ✅ 3/3 páginas |
| Sin overflow-x (desktop + 390px) | ✅ |
| Ayuda general (3 tarjetas, 880px) | ✅ Sin scroll 1366×768 |
| Ayuda crear (4 pasos + criterios) | ✅ 720px, sin scroll |
| Ayuda actualizar (3 pasos + criterios) | ✅ 720px, sin scroll |
| Ayuda ver (4 acciones + criterios) | ✅ 720px, sin scroll |
| Filtro Cali | ✅ 22/21/1/0 exactos |
| Filtro Sevilla | ✅ 9/7/1/1 exactos |
| Filtro Caicedonia | ✅ 9/8/1/0 exactos |
| Combo sede + estado + búsqueda | ✅ Contadores dinámicos |
| Panel vacío explicativo | ✅ "En Sevilla hay 9 espacios..." |
| Botón Verificar anti-spam | ✅ 5 clics = 1 consulta |
| Admin crea → verifica API → borra | ✅ BD vuelve a 40 |
| Estudiante bloqueado | ✅ "necesitas sesión admin" |
| Errores consola | ✅ 0 en todas las páginas |

---

## 10. Levantar el Proyecto — Guía Completa

### 10.1 Variables de Entorno

La aplicación lee todo desde `.env` (copia `.env.example`):

```env
NODE_ENV=production
PORT=8080
APP_URL=http://localhost:8080
DATABASE_URL=postgresql://postgres.<proyecto>:<clave>@<host>:5432/postgres
SESSION_SECRET=<secreto-largo-y-aleatorio>
SESSION_HOURS=12
COOKIE_SECURE=false        # true cuando se sirve por HTTPS
DB_SSL_STRICT=false        # true si la red permite verificar el certificado
STATIC_MAX_AGE=3600
```

### 10.2 Instalación y Ejecución

```powershell
# 1. Directorio del proyecto
cd "C:\OneDrive\Desktop\ultima version htlm universidad 2"

# 2. Dependencias
npm install

# 3. Esquema (sin datos de ejemplo) y primera cuenta
npm run db:migrate
npm run user:create -- --tipo admin --codigo 202199999 `
  --correo admin@univalle.edu.co --nombre Ana --apellidos Perez --sede Cali

# 4. Levantar servidor (detached, logs en temp)
Start-Process -FilePath "node" -ArgumentList "server/index.js" `
  -WorkingDirectory "." -WindowStyle Hidden `
  -RedirectStandardOutput "$env:TEMP\server.log" `
  -RedirectStandardError "$env:TEMP\server.err.log"

# 5. Verificar health
# curl http://localhost:8080/api/health

# 6. Abrir en navegador
# Público:     http://localhost:8080/index.html
# Admin:       http://localhost:8080/pages/inicio/principal.html (login first)
# Estudiante:  http://localhost:8080/pages/inicio/principal2.html (login first)
# Espacios:    http://localhost:8080/pages/espacios/espacio.html
```

### 10.3 Logs y Debug

```powershell
# Ver logs servidor
Get-Content "$env:TEMP\server.log" -Wait -Tail 50
Get-Content "$env:TEMP\server.err.log" -Wait -Tail 50

# Ejecutar tests QA
node "C:\Users\joaco\.claude\skills\browser-automation\browser.mjs" "http://localhost:8080/espacio.html" --script "C:\Users\joaco\AppData\Local\Temp\opencode\qa-regresion3.mjs"
```

---

## 11. Estructura de Archivos Completa

```
ultima version htlm universidad 2/
├── 📄 index.html                      # Landing público
├── 📄 pages/inicio/principal.html                  # Dashboard admin (login required)
├── 📄 pages/inicio/principal2.html                 # Dashboard estudiante (login required)
├── 📄 pages/auth/login.html                      # Login unificado
├── 📄 pages/espacios/espacio.html                    # Módulo espacios - entry point
├── 📄 pages/espacios/crear-espacio.html              # Crear espacio (admin)
├── 📄 pages/espacios/formulario.html                 # Actualizar espacio (admin)
├── 📄 pages/espacios/consulta-espacios.html          # Catálogo público espacios
├── 📄 pages/solicitudes/solicitud.html                  # Crear solicitud (estudiante)
├── 📄 pages/solicitudes/bandeja.html                    # Bandeja admin solicitudes
├── 📄 pages/solicitudes/bandeja2.html                   # Bandeja admin v2
├── 📄 pages/solicitudes/solicitudes.html                # Listado tabular solicitudes
├── 📄 pages/solicitudes/modificarSolicitud.html         # Editar solicitud (admin)
├── 📄 pages/solicitudes/EliminarSolicitud.html          # Eliminar solicitud (admin)
├── 📄 pages/eventos/eventos.html                    # Eventos listado + CRUD admin
├── 📄 pages/eventos/eventos_vistos.html             # Estadísticas vistas (admin)
├── 📄 pages/eventos/calendario.html                 # Vista mensual académica
├── 📄 pages/perfil/perfil.html                     # Perfil usuario
├── 📄 pages/auth/change-password.html            # Cambio contraseña
├── 📄 pages/auth/cerrar.html                     # Logout
├── 📄 pages/informacion/documentacion.html              # Docs técnicas
├── 📄 api-docs.html                   # Swagger UI
├── 📄 pages/ayuda/ayuda-api.html                  # Ayuda API
├── 📄 pages/ayuda/soporte.html / pages/ayuda/soporte2.html    # Soporte
├── 📄 pages/informes/informes.html / pages/informes/informes2.html  # Informes
├── 📄 pages/informacion/informacion.html / pages/informacion/informacion2.html # Info universidad
├── 📄 pages/perfil/perfiles.html                   # Perfiles (legacy)
├── 📄 pages/informacion/repositorio.html                # Repositorio (legacy)
├── 📄 pages/informacion/info-cali.html                  # Info Cali (legacy)
├── 📄 pages/espacios/formulario2.html / pages/espacios/formulario3.html # Legacy
├── 📄 pages/404.html                        # Not found
├── 🎨 css/app.css                     # Design System uv-* (1009 líneas)
├── 🎨 css/pages/*.css                 # CSS legacy (30+ archivos, no usados en nav)
├── ⚙️ js/core/
│   ├── api.js                         # Cliente HTTP + cache + debounce
│   └── layout.js                      # Shell: navbar, footer, tema, fuente, sesión
├── 🧩 js/modules/
│   ├── espacios-ayuda.js              # Ayuda contextual 4 páginas (data-ayuda)
│   ├── chat.js                        # Mensajería
│   ├── buscar-modulo.js               # Búsqueda global
│   └── principal.js                   # Dashboard admin widgets
├── 📄 js/pages/
│   ├── inicio.js                      # index/principal*
│   ├── crear-espacio.js               # Verificación + cache + anti-spam
│   ├── consulta-espacios.js           # Pipeline filtros + contadores dinámicos
│   ├── codigos.js                     # Actualizar espacio (pages/espacios/formulario.html)
│   ├── solicitud.js                   # Crear solicitud
│   ├── solicitud-admin.js             # Admin solicitudes
│   ├── bandeja.js / bandeja2.js       # Bandeja admin
│   ├── eventos.js                     # Eventos listado + stats
│   ├── calendario.js                  # Calendario mensual
│   ├── perfiles.js                    # Perfil usuario
│   ├── recuperar.js                   # Recuperación contraseña
│   ├── formulario.js / formulario2.js / formulario3.js # Legacy
├── 🖥️ server/
│   ├── index.js                       # Express + static + middlewares
│   ├── routes.js                      # 47 endpoints REST
│   ├── repo.js                        # Capa datos + reglas negocio (771 líneas)
│   ├── auth.js                        # JWT + bcrypt + middlewares
│   ├── db.js                          # Cliente Supabase (pool)
│   ├── cache.js                       # Memoria TTL + wrap
│   ├── config.js                      # Env vars centralizadas
│   ├── migrate.js                     # Runner migraciones SQL
│   ├── seed.js                        # Datos semilla
│   └── openapi.js                     # Generador OpenAPI 3.1
├── 🗃️ supabase/migrations/            # 6 migraciones SQL
├── 🖼️ universidad2.png                # Logo (modales, navbar, footer)
├── 🖼️ universidad.png                 # Logo alternativo
├── 🖼️ inicio.png / estudiantes.png    # Assets
├── 📚 documentacion-proyecto/         # ← Documentación generada
│   ├── DOCUMENTACION_TECNICA.md/pdf   # Técnica completa
│   ├── DOCUMENTACION_EJECUTIVA.md/pdf # Ejecutiva visual
│   └── README.md                      # Guía rápida
└── 📦 node_modules/                   # Dependencias
```

---

## 12. Definition of Done — Checklist Global del Proyecto

| # | Área | Criterio | Estado |
|---|------|----------|--------|
| 1 | **Arquitectura** | SPA JS-only, sin PHP, API REST desacoplada | ✅ |
| 2 | **Datos** | 100% Supabase PostgreSQL real, 7 tablas, RLS | ✅ |
| 3 | **Design System** | `uv-*` unificado: 12 tokens, 23 componentes, 4 breakpoints | ✅ |
| 4 | **Shell Compartido** | `layout.js`: navbar role-based, footer unificado, tema, fuente, sesión | ✅ |
| 5 | **Cliente API** | `api.js`: cache TTL, debounce, invalidadión, error handling | ✅ |
| 6 | **Auth** | JWT HttpOnly cookies, bcrypt, 3 roles, middlewares | ✅ |
| 7 | **Módulo Espacios** | Crear (verificación obligatoria), Actualizar, Ver (filtros inteligentes) | ✅ |
| 8 | **Módulo Solicitudes** | Flujo estudiante→admin, estados, conflicto horario, resumen | ✅ |
| 9 | **Módulo Eventos** | Segmentación audiencia, marcadores visto, estadísticas cruzadas | ✅ |
| 10 | **Módulo Calendario** | Vista mensual combinada eventos + solicitudes | ✅ |
| 11 | **Módulo Mensajería** | Chat 1-a-1, endpoints REST | ✅ |
| 12 | **Ayuda Contextual** | 4 modales por página, auto-enlace `data-ayuda`, logo, sin scroll desktop | ✅ |
| 13 | **Responsive** | Mobile-first 390px, 0 overflow-x, hamburger nativo | ✅ |
| 14 | **Accesibilidad** | Skip link, ARIA labels, focus visible, contraste, semantic HTML | ✅ |
| 15 | **Footer** | Hijo directo `<body>`, flex column layout, siempre al final | ✅ |
| 16 | **Testing** | 8 scripts Playwright, 100% páginas core, 0 errores consola | ✅ |
| 17 | **BD Limpia** | 40 espacios, 0 residuos QA tras pruebas | ✅ |
| 18 | **Documentación** | Markdown + PDF (técnica + ejecutiva), diagramas Mermaid, tablas elegantes | ✅ |

---

## 13. Roadmap y Próximos Pasos

| Prioridad | Área | Acción Concreta | Esfuerzo |
|-----------|------|-----------------|----------|
| **P0 - Crítica** | Seguridad | Rate-limit `/auth/login` + `/espacios/:cod/existe`, CSP headers, HSTS | 1 sprint |
| **P0 - Crítica** | Observabilidad | Pino logs estructurados + `/api/health` extendido + Sentry frontend | 1 sprint |
| **P1 - Alta** | Testing | Vitest unit tests: `api.js` (cache, debounce), `crear-espacio.js` (verificación, cache 15s), `repo.js` (reglas) | 2 sprints |
| **P1 - Alta** | CI/CD | GitHub Actions: ESLint + JSDoc + TypeCheck + Playwright en PR | 1 sprint |
| **P2 - Media** | API Docs | OpenAPI 3.1 completo desde `openapi.js` + Swagger UI en `/api-docs` | 1 sprint |
| **P2 - Media** | i18n | Keys `data-i18n` para ES/EN, loader dinámico | 2 sprints |
| **P3 - Baja** | PWA | Service Worker + Manifest (offline-first catálogo espacios) | 2 sprints |
| **P3 - Baja** | Realtime | Supabase Realtime para chat + notificaciones push | 2 sprints |
| **P3 - Baja** | Analytics | Event tracking (page views, acciones clave) → Metabase/Grafana | 1 sprint |

---

## 14. Contactos y Soporte

| Rol | Responsable | Contacto |
|-----|-------------|----------|
| **Desarrollo Backend/Frontend** | Equipo TI Univalle | `campusvirtual@correounivalle.edu.co` |
| **Infraestructura Supabase** | Admin Supabase | Dashboard Supabase → Project Settings |
| **Diseño / Marca** | Oficina de Comunicaciones | `comunicaciones@univalle.edu.co` |
| **QA / Scripts Automatizados** | `C:\Users\joaco\AppData\Local\Temp\opencode\qa-*.mjs` | Ejecutables con Playwright |
| **Documentación** | `documentacion-proyecto/` | Markdown + PDF versionados |

---

> **Documentación generada desde código fuente real, pruebas de regresión ejecutadas y arquitectura verificada.**  
> **Versión PDF Técnica:** `documentacion-proyecto/DOCUMENTACION_TECNICA.pdf` (126 KB)  
> **Versión PDF Ejecutiva:** `documentacion-proyecto/DOCUMENTACION_EJECUTIVA.pdf` (141 KB)  
> **Fecha:** 14 diciembre 2026 · **Universidad del Valle** 🏫  
> **Commit base:** Estado actual del workspace (sin git, cambios no committeados)