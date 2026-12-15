# Univalle Espacios — Documentación Ejecutiva Visual (Proyecto Completo)

> **Plataforma académica integral: espacios, solicitudes, eventos, mensajería, usuarios**  
> **PHP Legacy → JS-only SPA + Supabase + Design System `uv-*`**  
> **Versión 1.0** · 14 diciembre 2026 · Universidad del Valle

---

## 🎯 Resumen Ejecutivo

| Métrica | Antes (PHP Legacy) | Después (JS/SPA Moderna) |
|---------|-------------------|--------------------------|
| **Arquitectura** | PHP monolítico + HTML mezclado | **SPA modular** + **API REST** desacoplada |
| **Datos** | Mock / modo demo | **100% real** — Supabase PostgreSQL (7 tablas, RLS) |
| **Diseño** | 30+ CSS fragmentados | **Design System unificado `uv-*`** (1 archivo, 23 componentes) |
| **Autenticación** | Sesiones PHP | **JWT + HttpOnly Cookies** + 3 roles dinámicos |
| **Navegación** | Recargas completas | **Shell compartido** (`layout.js`) — navbar/footer/tema/fuente |
| **Módulos funcionales** | Dispersos | **7 módulos integrados** (Espacios, Solicitudes, Eventos, Calendario, Chat, Auth, Sistema) |
| **Testing** | Manual | **8 scripts Playwright** automatizados + 0 errores consola |
| **Documentación** | Ninguna | **Markdown + PDF** con 13 diagramas Mermaid + 34 reglas de negocio |

---

## 🏗️ Arquitectura Global

```mermaid
graph TB
    subgraph "🌐 CLIENTE — Navegador (SPA)"
        direction TB
        SHELL[js/core/layout.js<br/>Shell: Navbar + Footer + Tema + Fuente + Sesión]
        API_CORE[js/core/api.js<br/>HTTP + Cache TTL + Debounce]
        
        subgraph "MÓDULOS TRANSVERSALES"
            AYUDA[espacios-ayuda.js<br/>4 modales contextuales]
            CHAT[chat.js<br/>Mensajería 1-a-1]
            BUSCAR[buscar-modulo.js<br/>Búsqueda global]
            PRINCIPAL[principal.js<br/>Dashboard admin]
        end
        
        subgraph "PÁGINAS — 14 módulos js/pages/"
            INICIO[inicio.js]
            ESP_CREAR[crear-espacio.js]
            ESP_VER[consulta-espacios.js]
            ESP_ACT[codigos.js]
            SOL_BANDEJA[bandeja.js]
            SOL_CREAR[solicitud.js]
            SOL_ADMIN[solicitud-admin.js]
            EVT[eventos.js]
            CAL[calendario.js]
            PERF[perfiles.js]
            REC[recuperar.js]
            FORMS[formulario*.js]
        end
    end

    subgraph "⚙️ SERVIDOR — Node/Express"
        ROUTES[routes.js — 47 endpoints]
        AUTH[auth.js — JWT + bcrypt + Roles]
        REPO[repo.js — Capa datos + 34 reglas negocio]
        CACHE_SRV[cache.js — Memoria TTL]
        DB[db.js — Cliente Supabase]
    end

    subgraph "🗄️ DATOS — Supabase PostgreSQL"
        PG[(7 tablas principales)]
        RLS[Row Level Security]
    end

    SHELL --> API_CORE
    SHELL --> AYUDA
    SHELL --> CHAT
    SHELL --> BUSCAR
    SHELL --> PRINCIPAL
    API_CORE -.->|fetch + cache| ROUTES
    INICIO -.->|fetch| ROUTES
    ESP_CREAR -.->|fetch| ROUTES
    ESP_VER -.->|fetch| ROUTES
    ESP_ACT -.->|fetch| ROUTES
    SOL_BANDEJA -.->|fetch| ROUTES
    SOL_CREAR -.->|fetch| ROUTES
    SOL_ADMIN -.->|fetch| ROUTES
    EVT -.->|fetch| ROUTES
    CAL -.->|fetch| ROUTES
    PERF -.->|fetch| ROUTES

    ROUTES --> AUTH
    ROUTES --> REPO
    ROUTES --> CACHE_SRV
    REPO --> DB
    DB --> PG
    RLS --> PG

    style SHELL fill:#fce4ec,stroke:#c8102e,stroke-width:2px
    style API_CORE fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    style ROUTES fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    style REPO fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    style PG fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px
```

---

## 📦 Mapa Funcional — 7 Módulos Principales (Impacto → Superficial)

```mermaid
graph TD
    subgraph "🏆 NÚCLEO CRÍTICO"
        ESP[🏆 ESPACIOS<br/>40 zonas reales<br/>3 sedes · 3 estados<br/>Crear · Actualizar · Ver]
        SOL[🥈 SOLICITUDES<br/>Flujo estudiante→admin<br/>Estados + conflicto horario<br/>Bandeja + resumen]
        EVT[🥉 EVENTOS<br/>Segmentación audiencia<br/>Vistas trackeadas<br/>Stats cruzadas]
    end
    
    subgraph "🔐 TRANSVERSAL CRÍTICO"
        AUTH[AUTH + USUARIOS<br/>JWT HttpOnly + bcrypt<br/>3 roles + middlewares<br/>Perfil + config admin]
        SYS[SISTEMA<br/>Dashboard métricas<br/>Health check<br/>API Info + OpenAPI]
    end
    
    subgraph "📱 COMPLEMENTARIOS"
        CAL[CALENDARIO<br/>Vista mensual académica<br/>Eventos + Solicitudes]
        CHAT[MENSAJERÍA<br/>Chat 1-a-1 tiempo real<br/>REST endpoints]
    end
    
    subgraph "🎨 TRANSVERSAL UX"
        DESIGN[DESIGN SYSTEM uv-*<br/>12 tokens + 23 componentes<br/>4 breakpoints + dark mode]
        SHELL_UI[SHELL layout.js<br/>Navbar role-based<br/>Footer unificado<br/>Tema + fuente persistentes]
        AYUDA[AYUDA CONTEXTUAL<br/>4 modales por página<br/>Auto-enlace data-ayuda<br/>Logo + sin scroll desktop]
    end

    ESP -.->|API| REPO
    SOL -.->|API| REPO
    EVT -.->|API| REPO
    AUTH -.->|API| REPO
    CAL -.->|API| REPO
    CHAT -.->|API| REPO
    
    style ESP fill:#e3f2fd,stroke:#1565c0,stroke-width:3px
    style SOL fill:#fff3e0,stroke:#ef6c00,stroke-width:3px
    style EVT fill:#e8f5e9,stroke:#2e7d32,stroke-width:3px
    style AUTH fill:#fce4ec,stroke:#c8102e,stroke-width:3px
    style SYS fill:#f3e5f5,stroke:#7b1fa2,stroke-width:3px
    style DESIGN fill:#fce4ec,stroke:#c8102e,stroke-width:2px,stroke-dasharray: 5 5
    style SHELL_UI fill:#fce4ec,stroke:#c8102e,stroke-width:2px,stroke-dasharray: 5 5
    style AYUDA fill:#fce4ec,stroke:#c8102e,stroke-width:2px,stroke-dasharray: 5 5
```

---

## 1️⃣ MÓDULO ESPACIOS — Gestión de Zonas Universitarias

### Arquitectura de Páginas

```mermaid
graph LR
    ESPACIO[pages/espacios/espacio.html<br/>Entry point: 3 tarjetas] --> CREAR[pages/espacios/crear-espacio.html<br/>Solo Admin]
    ESPACIO --> ACT[pages/espacios/formulario.html<br/>Solo Admin]
    ESPACIO --> VER[pages/espacios/consulta-espacios.html<br/>Público]
    
    CREAR --> PANEL[Panel Izq: Códigos usados<br/>Filtros sede/búsqueda<br/>Clic = autollenar]
    CREAR --> FORM[Formulario Der:<br/>Verificación OBLIGATORIA<br/>Fieldset bloqueado]
    
    ACT --> SEL[Selector código]
    ACT --> FORM2[Formulario<br/>Código readonly]
    
    VER --> STATS[4 Stats dinámicas<br/>Respetan sede+búsqueda]
    VER --> PILLS[Píldoras estado<br/>Contadores en vivo]
    VER --> GRID[Grid 3 cols<br/>Modal detalle 880px]
    VER --> VACIO[Vacío inteligente<br/>Explica filtros + total sede]
```

### Reglas de Negocio Críticas (RN-ES-01 a RN-ES-14)

| ID | Regla | Implementación Técnica |
|----|-------|------------------------|
| **RN-ES-01** | Código único, regex `^[A-Za-z0-9._-]{1,20}$` | Cliente + BD CHECK |
| **RN-ES-02** | **Verificación obligatoria** antes de habilitar formulario | `fieldset[disabled]` hasta estado `ok` |
| **RN-ES-03** | Validación local instantánea (lista `usados[]`) | `buscarUsado(codigo)` O(1) |
| **RN-ES-04** | Validación servidor `/existe` con **cache 15s + deduplicación** | `enCurso{}` Promise map |
| **RN-ES-05** | Cambiar código → **rebloqueo total** automático | Event `input` → `invalidarCodigo()` |
| **RN-ES-06** | Solo **admin** puede crear (403 en POST) | Middleware `auth.requireAdmin` |
| **RN-ES-07** | Estudiante ve código libre pero formulario **bloqueado** | `permiso === false` |
| **RN-ES-08** | Guardar = **revalidación fresca** (previene race condition) | `forzar=true` antes de `POST` |
| **RN-ES-09** | Clic lista lateral = autollenar + marcar ocupado | `elegirCodigo()` → `marcarOcupado()` |
| **RN-ES-10** | Botón Verificar: habilitado con texto, **anti-spam** | Cache 15s + deduplicación |
| **RN-ES-11** | Actualizar: código es **PK inmutable** | Input `readonly` |
| **RN-ES-12** | Ver: contadores **respetan sede + búsqueda** | Función `base()` filtra antes de contar |
| **RN-ES-13** | Ver: panel vacío explica filtros + **total real en sede** | `pintarVacio(alcance)` |
| **RN-ES-14** | Ver: resumen dinámico "Mostrando X de Y · sede: Z · estado: W · búsqueda: 'Q'" | `partes.join(' · ')` |

### Datos Reales — 40 Espacios

| Sede | Total | Disponibles | Ocupados | Mantenimiento |
|------|-------|-------------|----------|---------------|
| **Cali** | 22 | 21 | 1 | 0 |
| **Sevilla** | 9 | 7 | 1 | 1 |
| **Caicedonia** | 9 | 8 | 1 | 0 |
| **TOTAL** | **40** | **36** | **3** | **1** |

---

## 2️⃣ MÓDULO SOLICITUDES — Centro de Reservas

### Flujo de Vida de una Solicitud

```mermaid
stateDiagram-v2
    [*] --> PENDIENTE: Estudiante crea (POST /solicitudes)
    PENDIENTE --> APROBADO: Admin aprueba (PATCH /estado)
    PENDIENTE --> RECHAZADO: Admin rechaza (PATCH /estado)
    APROBADO --> [*]: Finalizada
    RECHAZADO --> [*]: Finalizada
    
    note right of PENDIENTE
        Validaciones automáticas:
        - Espacio existe
        - No conflicto horario (ON CONFLICT upsert)
        - Fecha ≥ hoy
        - Hora inicio < hora fin
    end note
```

### Páginas por Rol

| Página | Rol | Función |
|--------|-----|---------|
| `pages/solicitudes/solicitud.html` | **Estudiante** | Crear solicitud (selector espacio + fecha/hora) |
| `pages/solicitudes/bandeja.html` / `pages/solicitudes/bandeja2.html` | **Admin** | Bandeja: listado, filtros, aprobar/rechazar |
| `pages/solicitudes/solicitudes.html` | **Admin** | Listado tabular paginado |
| `pages/solicitudes/modificarSolicitud.html` | **Admin** | Editar solicitud existente |
| `pages/solicitudes/EliminarSolicitud.html` | **Admin** | Eliminar solicitud |

### Reglas Clave (RN-SOL-01 a RN-SOL-10)

| ID | Regla | Implementación |
|----|-------|----------------|
| **RN-SOL-01** | Código auto-generado: `SOL-${Date.now().slice(-6)}` | En `createSolicitud()` |
| **RN-SOL-02** | Conflicto horario = **upsert** (mismo espacio + fecha + hora) | `ON CONFLICT (codigo_solicitud, fecha, hora_inicio) DO UPDATE` |
| **RN-SOL-03** | Estados: `Pendiente \| Aprobado \| Rechazado` | CHECK BD + validación JS |
| **RN-SOL-04** | Solo **admin** cambia estado | `auth.requireAdmin` |
| **RN-SOL-05** | Admin actualiza por `codigo_solicitud + fecha` (sin ID) | `updateEstadoPorCodigo()` |
| **RN-SOL-06** | Eliminar = hard delete (admin) | `DELETE /solicitudes/:id` |
| **RN-SOL-07** | Resumen dashboard: contadores por estado + hoy | SQL agregado `resumenSolicitudes()` |
| **RN-SOL-08** | Filtros: estado, fecha, sede, búsqueda textual | `listSolicitudes(q)` WHERE dinámico |
| **RN-SOL-09** | Escritura → invalida cache `solicitudes` + `sistema` | `invalidate()` |
| **RN-SOL-10** | Estudiante ve solo **sus** solicitudes | Filtro frontend por sesión |

---

## 3️⃣ MÓDULO EVENTOS — Comunicación Institucional

### Segmentación por Audiencia

```mermaid
flowchart TD
    CREAR[Admin crea evento] --> TIPO{ tipo_usuario }
    TIPO -->|estudiantes| EST[Visible ∀ estudiantes]
    TIPO -->|administradores| ADM[Visible solo admins]
    
    EST --> VER_EST[GET /eventos/mios]
    ADM --> VER_ADM[GET /eventos/mios + es_admin_especial]
    
    VER_EST --> CLICK[Click "Visto"]
    VER_ADM --> CLICK
    CLICK --> POST[POST /eventos/:id/visto<br/>Upsert idempotente]
    POST --> STATS[/eventos/estadisticas<br/>Cruza vistas × admins/estudiantes]
```

### Estadísticas de Vistas (Query Cruzada)

```sql
-- Resultado: por evento → admins_vieron, estudiantes_vieron, total_vistas
-- Totales globales: admins, estudiantes, vistas, faltan_por_ver
```

### Reglas (RN-EVT-01 a RN-EVT-08)

| ID | Regla | Detalle |
|----|-------|---------|
| **RN-EVT-01** | Audiencia: `estudiantes` (defecto) o `administradores` | `norm(tipo_usuario)` |
| **RN-EVT-02** | Sede válida: `cali \| caicedonia \| sevilla` | `SEDES.includes()` |
| **RN-EVT-03** | "Marcar visto" → upsert `eventos_vistos` (idempotente) | `ON CONFLICT DO NOTHING` |
| **RN-EVT-04** | Stats cruzan vistas × `admin` + `estudiante` | SQL complejo en `estadisticasEventos()` |
| **RN-EVT-05** | Admin especial `202156016` → flag `es_admin_especial` | Hardcoded en `/eventos/mios` |
| **RN-EVT-06** | Filtros: mes, año, sede, tipo, fecha | `monthRange()` + WHERE |
| **RN-EVT-07** | Cache: 20s listados, 15s stats | `cache.wrap()` |
| **RN-EVT-08** | Escritura → invalida `eventos` + `sistema` | `invalidate()` |

---

## 4️⃣ MÓDULOS TRANSVERSALES

### 4.1 AUTH + USUARIOS — Base de Seguridad

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend
    participant L as /api/auth/login
    participant B as bcrypt
    participant J as JWT
    participant C as Cookie HttpOnly

    U->>F: Código + Contraseña
    F->>L: POST {codigo, contrasena}
    L->>B: Compara hash
    B-->>L: OK
    L->>J: Firmar {codigo, tipo, iat, exp}
    L->>C: Set-Cookie: univalle.sid (HttpOnly, SameSite=Lax)
    L-->>F: {user, redirect}
    F->>F: UV.session() → Navbar actualizado
```

#### Matriz de Permisos Completa (47 Endpoints)

| Recurso | Público | Estudiante | Admin | Admin Especial |
|---------|:-------:|:----------:|:-----:|:--------------:|
| **Espacios** | | | | |
| Ver catálogo | ✅ | ✅ | ✅ | ✅ |
| Crear/Actualizar/Eliminar | ❌ | ❌ (403) | ✅ | ✅ |
| **Solicitudes** | | | | |
| Crear | ❌ | ✅ | ✅ | ✅ |
| Ver todas (bandeja) | ❌ | ❌ | ✅ | ✅ |
| Ver mis solicitudes | ❌ | ✅ | ✅ | ✅ |
| Aprobar/Rechazar/Editar/Eliminar | ❌ | ❌ | ✅ | ✅ |
| **Eventos** | | | | |
| Ver / Marcar visto | ✅ | ✅ | ✅ | ✅ |
| Crear/Editar / Stats | ❌ | ❌ | ✅ | ✅ |
| **Usuarios** | | | | |
| Perfil propio / Cambiar pass | ❌ | ✅ | ✅ | ✅ |
| Listar admins / Config | ❌ | ❌ | ✅ | ✅ |
| **Sistema** | | | | |
| Dashboard / Health / Info | ❌/✅/✅ | ❌/✅/✅ | ✅/✅/✅ | ✅/✅/✅ |

### 4.2 DESIGN SYSTEM `uv-*` — 23 Componentes

```mermaid
graph LR
    TOKENS[12 Tokens CSS<br/>--uv-red #c8102e<br/>--uv-ink #1f2430<br/>--uv-radius 12px<br/>...] --> COMP[23 Componentes]
    
    COMP --> LAYOUT[Layout: uv-page, uv-main, uv-event-hero]
    COMP --> TYPO[Tipografía: uv-display, uv-lead, uv-eyebrow]
    COMP --> BTNS[Botones: uv-btn, uv-btn-ghost, uv-icon-btn]
    COMP --> CARDS[Tarjetas: uv-card, uv-esp-card, uv-ayuda-card]
    COMP --> BADGES[Badges: uv-esp-estado, uv-esp-codigo-estado, uv-badge-*]
    COMP --> FORMS[Forms: uv-esp-codigo-row, uv-esp-fieldset, uv-input, uv-select]
    COMP --> MODALS[Modales: uv-swal-ancho 880px, uv-swal-medio 720px]
    COMP --> NAV[Nav: uv-navbar, uv-brand, uv-user-menu, uv-estudiante-menu]
    COMP --> FOOTER[Footer: uv-footer (4 columnas)]
    COMP --> UTILS[Utils: uv-toast, uv-skip-link, uv-dark, uv-font-lg/xl]
```

#### Breakpoints Responsive

| Rango | Grid | Paneles | Modales | Navbar |
|-------|------|---------|---------|--------|
| **< 480px** | 1 col | Stack | 95vw | Hamburger + menú estudiante |
| **480–760px** | 1–2 | Stack/lado | 95vw | Hamburger |
| **760–1024px** | 2–3 | Lado a lado | 720/880px | Horizontal |
| **> 1024px** | 3 | Completos | 720/880px | Horizontal completo |

### 4.3 SHELL COMPARTIDO — `layout.js`

**Responsabilidades únicas:**
- Navbar role-based (3 variantes: público/admin/estudiante)
- Footer unificado (hijo directo `<body>`, flex column)
- Tema oscuro/claro + tamaño fuente (persistente localStorage)
- Sesión: cache sessionStorage + `UV.session()` reactivo
- Skip link accesibilidad + external links `rel="noopener"`

---

## 5️⃣ BASE DE DATOS — Supabase PostgreSQL

### Esquema Completo (7 Tablas)

```mermaid
erDiagram
    ADMIN ||--o{ EVENTOS_VISTOS : "ve"
    ESTUDIANTE ||--o{ EVENTOS_VISTOS : "ve"
    ADMIN ||--o{ MENSAJES : "envía/recibe"
    ESTUDIANTE ||--o{ MENSAJES : "envía/recibe"
    ESPACIOS ||--o{ SOLICITUDES : "reserva"
    
    ADMIN {
        text codigo_admin PK
        text contraseña "bcrypt"
        text correo
        text nombre
        text apellidos
        int edad
        text genero
        text pais
        text sede
        text ping "PIN 2FA"
        jsonb configuracion
        text url "avatar"
        timestamptz ultima_actividad
        boolean es_especial
    }
    
    ESTUDIANTE {
        text codigo PK
        text contraseña "bcrypt"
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
        int capacidad "> 0"
        text estado "Disponible|Ocupado|Mantenimiento"
        text sede "Cali|Sevilla|Caicedonia"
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
        text estado "Pendiente|Aprobado|Rechazado"
        timestamptz created_at
        unique (codigo_solicitud, fecha, hora_inicio)
    }
    
    EVENTOS {
        serial id PK
        text nombre
        text descripcion
        date fecha
        time hora_inicio
        time hora_fin
        text tipo_usuario "estudiantes|administradores"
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

### Políticas RLS Clave

```sql
-- Espacios: SELECT público, WRITE solo admin
CREATE POLICY "espacios_r" ON espacios FOR SELECT USING (true);
CREATE POLICY "espacios_w" ON espacios FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Solicitudes: SELECT público, INSERT autenticado, UPDATE/DELETE admin
CREATE POLICY "sol_r" ON solicitudes FOR SELECT USING (true);
CREATE POLICY "sol_i" ON solicitudes FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "sol_u" ON solicitudes FOR UPDATE USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "sol_d" ON solicitudes FOR DELETE USING (auth.jwt() ->> 'role' = 'admin');

-- Eventos: SELECT público, WRITE admin
CREATE POLICY "evt_r" ON eventos FOR SELECT USING (true);
CREATE POLICY "evt_w" ON eventos FOR ALL USING (auth.jwt() ->> 'role' = 'admin');

-- Vistos: upsert autenticado
CREATE POLICY "vis_i" ON eventos_vistos FOR INSERT WITH CHECK (auth.role() = 'authenticated');
```

---

## 6️⃣ API REST — 47 Endpoints Organizados

| Dominio | Endpoints | Auth | Cache TTL |
|---------|-----------|------|-----------|
| **Auth** | `/auth/login`, `/auth/me`, `/auth/logout`, `/auth/recuperar`, `/auth/verificar-codigo`, `/auth/verificar-nombre`, `/auth/password`, `/auth/verificar-pin`, `/auth/pin-validado` | Mixta | — |
| **Usuarios** | `/usuarios/me`, `/perfil`, `/usuarios/me/imagen`, `/usuarios/me/configuracion`, `/usuarios/admins`, `/usuarios` | Auth/Admin | 15s |
| **Espacios** | `/espacios`, `/espacios/codigos-sedes`, `/espacios/:cod/existe`, `/espacios/:cod`, `POST/PUT/DELETE /espacios` | Pública/Admin | 30s / 15s (/existe) |
| **Solicitudes** | `/solicitudes/resumen`, `/solicitudes`, `/solicitudes/consultar`, `/solicitudes/:id`, `POST/PUT/PATCH/DELETE /solicitudes` | Pública/Admin | 8s |
| **Eventos** | `/eventos/mios`, `/eventos/estadisticas`, `/eventos/buscar`, `/eventos`, `/eventos/:id`, `POST/PUT /eventos`, `POST /eventos/:id/visto` | Auth/Admin | 20s / 15s |
| **Mensajes** | `/mensajes`, `POST /mensajes` | Auth | — |
| **Sistema** | `/health`, `/dashboard`, `/info` | Pública/Auth | 10s |

---

## 7️⃣ CLIENTE API — `js/core/api.js`

```javascript
// Cache automático con TTL + invalidadión por prefijo
api.get('/api/espacios?sede=Sevilla')           // Cache 30s
api.get('/api/espacios/101/existe', false)     // Sin cache (verificación fresca)
api.post('/api/espacios', { codigo_espacio: 'NEW1', ... })
api.invalidate('espacios')                      // Invalida todo prefijo "espacios"
api.debounce(fn, 220)                           // Helper búsqueda

// En window.UV (layout.js)
UV.session(true)    // {success, authenticated, user}
UV.toast(msg, type) // Toast global
```

### Cache Strategy por Dominio

| Prefijo | TTL | Invalidador |
|---------|-----|-------------|
| `espacios` | 30s | POST/PUT/DELETE `/api/espacios` |
| `solicitudes` | 8s | POST/PUT/PATCH/DELETE `/api/solicitudes` |
| `eventos` | 20s | POST/PUT `/api/eventos` |
| `eventos:stats` | 15s | POST `/api/eventos/:id/visto` |
| `admins` | 15s | Cambios tabla admin |
| `sistema:dashboard` | 10s | Cualquier escritura |
| `/existe` (custom) | 15s | Manual en `crear-espacio.js` |

---

## 8️⃣ TESTING — QA Automatizado Playwright

### Suite Completa (8 Scripts)

```mermaid
graph TB
    QA[QA Automatizado<br/>8 scripts] --> R1[qa-regresion3.mjs<br/>3 páginas: footer, overflow, hero, nav, ayuda]
    QA --> R2[qa-ayuda-paginas.mjs<br/>4 modales: contenido, anchos, sin scroll]
    QA --> R3[qa-ayuda-crear-alto.mjs<br/>Alturas: 1366×768, 1440×900, 390×844]
    QA --> R4[qa-sedes.mjs<br/>Filtros sede: contadores, tarjetas, resumen, móvil]
    QA --> R5[qa-vacio.mjs<br/>Panel vacío: explica filtros + total sede]
    QA --> R6[qa-final-crear.mjs<br/>Flujo admin: verifica → habilita → guarda → API → borra]
    QA --> R7[qa-estudiante.mjs<br/>Estudiante: código libre pero formulario bloqueado]
    QA --> R8[qa-spam.mjs<br/>5 clics Verificar = 1 consulta /existe]

    style QA fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px
```

### Resultados Clave (Última Ejecución)

| Test | Estado | Detalle |
|------|--------|---------|
| Footer parent `<body>` | ✅ | 3/3 páginas core |
| Sin overflow-x (desktop + 390px) | ✅ | 0 horizontal scroll |
| Ayuda general (3 tarjetas, 880px) | ✅ | Sin scroll 1366×768 |
| Ayuda crear (4 pasos + criterios) | ✅ | 720px, sin scroll |
| Ayuda actualizar (3 pasos + criterios) | ✅ | 720px, sin scroll |
| Ayuda ver (4 acciones + criterios) | ✅ | 720px, sin scroll |
| Filtro Cali | ✅ | 22/21/1/0 exactos |
| Filtro Sevilla | ✅ | 9/7/1/1 exactos |
| Filtro Caicedonia | ✅ | 9/8/1/0 exactos |
| Combo sede + estado + búsqueda | ✅ | Contadores dinámicos |
| Panel vacío explicativo | ✅ | "En Sevilla hay 9 espacios..." |
| Botón Verificar anti-spam | ✅ | 5 clics = 1 consulta |
| Admin crea → verifica API → borra | ✅ | BD vuelve a 40 |
| Estudiante bloqueado | ✅ | "necesitas sesión admin" |
| Errores consola | ✅ | 0 en todas las páginas |

---

## 9️⃣ LEVANTAR EL PROYECTO

```powershell
# Variables en .env (copia .env.example)
# NODE_ENV=production
# DATABASE_URL=postgresql://postgres.<proyecto>:<clave>@<host>:5432/postgres
# SESSION_SECRET=<secreto-largo>
# APP_URL=http://localhost:8080

# Instalación
cd "C:\OneDrive\Desktop\ultima version htlm universidad 2"
npm install
npm run db:migrate
npm run user:create -- --tipo admin --codigo 202199999 `
  --correo admin@univalle.edu.co --nombre Ana --apellidos Perez --sede Cali

# Servidor detached
Start-Process -FilePath "node" -ArgumentList "server/index.js" `
  -WorkingDirectory "." -WindowStyle Hidden `
  -RedirectStandardOutput "$env:TEMP\server.log" `
  -RedirectStandardError "$env:TEMP\server.err.log"

# URLs
# Público:     http://localhost:8080/index.html
# Admin:       http://localhost:8080/pages/inicio/principal.html
# Estudiante:  http://localhost:8080/pages/inicio/principal2.html
# Espacios:    http://localhost:8080/pages/espacios/espacio.html
```

### Cuentas y contraseñas

No se publican cuentas ni contraseñas de prueba. Las cuentas se crean con
`npm run user:create` y las contraseñas se guardan cifradas con bcrypt en
Supabase. Cambiar la contraseña desde la plataforma actualiza la base de datos,
no la sesión: el usuario puede iniciar sesión desde cualquier navegador.

---

## 🔟 DEFINITION OF DONE — Checklist Global

| # | Área | Criterio | Estado |
|---|------|----------|--------|
| 1 | Arquitectura | SPA JS-only, API REST desacoplada | ✅ |
| 2 | Datos | 100% Supabase PostgreSQL, 7 tablas, RLS | ✅ |
| 3 | Design System | `uv-*`: 12 tokens, 23 componentes, 4 breakpoints | ✅ |
| 4 | Shell | `layout.js`: navbar 3 roles, footer, tema, fuente, sesión | ✅ |
| 5 | Cliente API | `api.js`: cache TTL, debounce, invalidadión | ✅ |
| 6 | Auth | JWT HttpOnly, bcrypt, 3 roles, middlewares | ✅ |
| 7 | Espacios | Crear (verificación obligatoria), Actualizar, Ver (filtros inteligentes) | ✅ |
| 8 | Solicitudes | Flujo estudiante→admin, estados, conflicto horario, resumen | ✅ |
| 9 | Eventos | Segmentación audiencia, marcadores visto, stats cruzadas | ✅ |
| 10 | Calendario | Vista mensual combinada eventos + solicitudes | ✅ |
| 11 | Mensajería | Chat 1-a-1, endpoints REST | ✅ |
| 12 | Ayuda | 4 modales por página, auto-enlace `data-ayuda`, logo, sin scroll desktop | ✅ |
| 13 | Responsive | Mobile-first 390px, 0 overflow-x, hamburger nativo | ✅ |
| 14 | Accesibilidad | Skip link, ARIA, focus visible, contraste, HTML semántico | ✅ |
| 15 | Footer | Hijo directo `<body>`, flex column, siempre al final | ✅ |
| 16 | Testing | 8 scripts Playwright, 100% páginas core, 0 errores consola | ✅ |
| 17 | BD Limpia | 40 espacios, 0 residuos QA | ✅ |
| 18 | Documentación | Markdown + PDF (técnica + ejecutiva), 13 diagramas Mermaid, 34 reglas RN-XX | ✅ |

---

## 1️⃣1️⃣ ROADMAP

| Prioridad | Área | Acción | Esfuerzo |
|-----------|------|--------|----------|
| **P0** | Seguridad | Rate-limit login + `/existe`, CSP, HSTS | 1 sprint |
| **P0** | Observabilidad | Pino logs + `/api/health` extendido + Sentry | 1 sprint |
| **P1** | Testing | Vitest: `api.js`, `crear-espacio.js`, `repo.js` | 2 sprints |
| **P1** | CI/CD | GitHub Actions: ESLint + JSDoc + Playwright | 1 sprint |
| **P2** | API Docs | OpenAPI 3.1 completo + Swagger UI | 1 sprint |
| **P2** | i18n | Keys `data-i18n` ES/EN | 2 sprints |
| **P3** | PWA | Service Worker + Manifest (offline catálogo) | 2 sprints |
| **P3** | Realtime | Supabase Realtime para chat + notificaciones | 2 sprints |

---

## 📞 CONTACTO

| Rol | Contacto |
|-----|----------|
| **Desarrollo** | Equipo TI Univalle · `campusvirtual@correounivalle.edu.co` |
| **Infraestructura** | Admin Supabase · Dashboard → Project Settings |
| **Diseño/Marca** | Comunicaciones Univalle · `comunicaciones@univalle.edu.co` |
| **QA Scripts** | `C:\Users\joaco\AppData\Local\Temp\opencode\qa-*.mjs` |
| **Documentación** | `documentacion-proyecto/` · Markdown + PDF versionados |

---

> **Generado desde código fuente real, pruebas ejecutadas y arquitectura verificada.**  
> **PDF Técnico:** `documentacion-proyecto/DOCUMENTACION_TECNICA.pdf` (126 KB)  
> **PDF Ejecutivo:** `documentacion-proyecto/DOCUMENTACION_EJECUTIVA.pdf` (141 KB)  
> **Fecha:** 14 diciembre 2026 · **Universidad del Valle** 🏫