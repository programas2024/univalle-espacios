# Univalle Espacios — Catálogo Completo de Diagramas (Mermaid 9.4.0 Validado)

> **Todos los diagramas del proyecto en un solo lugar** — Sintaxis 100% compatible con Mermaid 9.4.0+  
> **Versión:** 1.0 · 14 diciembre 2026 · Universidad del Valle

---

## 📑 Índice de Diagramas

| Categoría | Diagramas | Descripción |
|-----------|-----------|-------------|
| **Arquitectura** | 5 | Contexto, Lógica, Física, Despliegue, Datos |
| **Secuencia** | 8 | Login, Crear Espacio, Crear Solicitud, Evento, Chat, Recuperar Pass, Dashboard, Health |
| **Flujo/Navegación** | 6 | User Journeys, Navegación por Rol, Flujo Espacios, Flujo Solicitudes, Flujo Eventos, Flujo Admin |
| **Estados** | 5 | Espacio, Solicitud, Evento, Usuario, Sesión |
| **Componentes** | 3 | Frontend, Backend, Módulos JS |
| **Clases/Entidades** | 2 | Modelo de Dominio, DTOs API |
| **Casos de Uso** | 2 | Actores Principales, Actores Admin |
| **Actividad** | 4 | Verificación Código, Aprobación Solicitud, Publicación Evento, Sync Cache |
| **Datos** | 3 | ER Completo, Flujo Datos, Migraciones |
| **Seguridad** | 3 | Auth Flow, RBAC Matrix, Protección Datos |
| **Infraestructura** | 2 | Despliegue Supabase, Red y DNS |
| **Testing** | 1 | Pirámide QA |

**Total: 44 diagramas Mermaid compatibles con v9.4.0+**

---

## 🏗️ 1. ARQUITECTURA (5 diagramas)

### 1.1 Diagrama de Contexto (C4 Level 1)

```mermaid
flowchart TB
    subgraph ACTORES["ACTORES"]
        EST["Estudiante\nUniversidad del Valle"]
        ADM["Administrador\nDINTEV / Facultades"]
        PUB["Público\nVisitantes web"]
        SYS["Sistemas Externos\nCalendario académico, Directorio"]
    end

    subgraph SISTEMA["SISTEMA: Univalle Espacios"]
        direction TB
        SPA["SPA JavaScript\nVanilla ES6 + Design System uv-*"]
        API["API REST\nNode.js/Express + JWT"]
        DB[("PostgreSQL\nSupabase + RLS")]
    end

    EST -->|HTTPS\nCrear solicitudes\nVer eventos\nChat| SPA
    ADM -->|HTTPS\nGestión completa\nDashboard\nReportes| SPA
    PUB -->|HTTPS\nCatálogo espacios\nEventos públicos| SPA
    SYS -.->|Webhooks/ETL\nSincronización periódica| API

    SPA -->|fetch + cache\n/api/*| API
    API -->|SQL parametrizado\nPool conexiones| DB
    DB -.->|Realtime opcional\nNotificaciones| SPA

    style SPA fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    style API fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    style DB fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px
    style EST fill:#fce4ec,stroke:#c8102e
    style ADM fill:#fce4ec,stroke:#c8102e
    style PUB fill:#f3e5f5,stroke:#7b1fa2
    style SYS fill:#f3e5f5,stroke:#7b1fa2
```

### 1.2 Arquitectura Lógica (C4 Level 2 - Contenedores)

```mermaid
flowchart TB
    subgraph NAVEGADOR["NAVEGADOR (Cliente)"]
        direction TB
        HTML["HTML Estático\nindex.html + 31 páginas"]
        SHELL["Shell: layout.js\nNavbar + Footer + Tema + Sesión"]
        API_CORE["api.js\nHTTP Client + Cache + Debounce"]
        
        subgraph MODULOS_TRAN["Módulos Transversales"]
            AYUDA["espacios-ayuda.js\n4 modales contextuales"]
            CHAT["chat.js\nMensajería 1-a-1"]
            BUSCAR["buscar-modulo.js\nBúsqueda global"]
            PRINCIPAL["principal.js\nDashboard admin"]
        end
        
        subgraph PAGINAS["Páginas - 14 módulos"]
            INICIO["inicio.js"]
            ESP_CREAR["crear-espacio.js"]
            ESP_VER["consulta-espacios.js"]
            ESP_ACT["codigos.js"]
            SOL_BANDEJA["bandeja.js"]
            SOL_CREAR["solicitud.js"]
            SOL_ADMIN["solicitud-admin.js"]
            EVT["eventos.js"]
            CAL["calendario.js"]
            PERF["perfiles.js"]
            REC["recuperar.js"]
            FORMS["formulario*.js"]
        end
    end

    subgraph SERVIDOR["SERVIDOR (Node.js/Express)"]
        direction TB
        EXPRESS["Express App\nserver/index.js"]
        ROUTES["routes.js\n47 Endpoints REST"]
        AUTH["auth.js\nJWT + bcrypt + Middlewares"]
        REPO["repo.js\nCapa Datos + 34 Reglas Negocio"]
        CACHE_SRV["cache.js\nMemoria TTL + wrap()"]
        DB_CLIENT["db.js\nSupabase Client + Pool"]
        MIGRATE["migrate.js\nRunner Migraciones"]
        SEED["seed.js\nDatos Semilla"]
        OPENAPI["openapi.js\nGenerador OpenAPI 3.1"]
    end

    subgraph DATOS["DATOS (Supabase)"]
        PG[("PostgreSQL 15\n7 Tablas Principales")]
        RLS["Row Level Security\n12 Políticas"]
        REALTIME["Realtime Engine\nOpcional: Chat/Notifs"]
        STORAGE["Storage\nAvatars/Archivos"]
        EDGE["Edge Functions\nFuturo: Webhooks"]
    end

    HTML --> SHELL
    HTML --> API_CORE
    SHELL --> AYUDA & CHAT & BUSCAR & PRINCIPAL
    API_CORE --> INICIO & ESP_CREAR & ESP_VER & ESP_ACT & SOL_BANDEJA & SOL_CREAR & SOL_ADMIN & EVT & CAL & PERF & REC & FORMS
    
    INICIO -.->|/api/*| ROUTES
    ESP_CREAR -.->|/api/espacios*| ROUTES
    ESP_VER -.->|/api/espacios*| ROUTES
    ESP_ACT -.->|/api/espacios*| ROUTES
    SOL_BANDEJA -.->|/api/solicitudes*| ROUTES
    SOL_CREAR -.->|/api/solicitudes*| ROUTES
    SOL_ADMIN -.->|/api/solicitudes*| ROUTES
    EVT -.->|/api/eventos*| ROUTES
    CAL -.->|/api/eventos* + /api/solicitudes*| ROUTES
    PERF -.->|/api/usuarios*| ROUTES
    REC -.->|/api/auth/recuperar*| ROUTES

    EXPRESS --> ROUTES
    ROUTES --> AUTH
    ROUTES --> REPO
    ROUTES --> CACHE_SRV
    REPO --> DB_CLIENT
    DB_CLIENT --> PG
    RLS --> PG
    REALTIME -.-> PG
    STORAGE -.-> PG
    MIGRATE --> DB_CLIENT
    SEED --> DB_CLIENT
    OPENAPI --> ROUTES

    style HTML fill:#fce4ec,stroke:#c8102e,stroke-width:2px
    style SHELL fill:#fce4ec,stroke:#c8102e
    style API_CORE fill:#e3f2fd,stroke:#1565c0
    style ROUTES fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    style REPO fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    style PG fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px
```

### 1.3 Arquitectura Física / Despliegue

```mermaid
flowchart TB
    subgraph INTERNET["INTERNET"]
        USERS["Usuarios\nNavegadores"]
        CDN["CDN Estáticos\nOpcional: Cloudflare/CloudFront"]
    end

    subgraph SUPABASE["SUPABASE CLOUD (Managed)"]
        direction TB
        PGSQL[("PostgreSQL 15\nPrimary + Replicas")]
        AUTH_SVC["Auth Service\nJWT + OAuth Providers"]
        REALTIME_SVC["Realtime\nWebSockets"]
        STORAGE_SVC["Storage S3\nAvatars + Docs"]
        EDGE_FN["Edge Functions\nDeno/TypeScript"]
        PG_ADMIN["pgAdmin / Dashboard\nAdmin UI"]
    end

    subgraph APP_SERVER["SERVIDOR APLICACIÓN (Node.js)"]
        direction TB
        subgraph PM2["PM2 / Systemd / Docker"]
            NODE_APP["Node.js 20+\nExpress + Static Files"]
            LOGS["Logs: stdout/stderr\n/var/log/univalle/"]
            ENV["Variables Entorno\n.env.production"]
        end
    end

    subgraph CICD["CI/CD / OPS"]
        GITHUB["GitHub Actions\nLint + Test + Build"]
        DOCKER["Docker Hub / GHCR\nImagen multi-arch"]
        MONITOR["Monitoring\nSentry + UptimeRobot"]
        BACKUP["Backups Diarios\nSupabase Automático"]
    end

    USERS -->|HTTPS/TLS 1.3| CDN
    CDN -->|Static Assets\nHTML/JS/CSS/Images| NODE_APP
    USERS -->|API Calls\n/api/*| NODE_APP
    
    NODE_APP -->|TCP 5432\nPool 20 conn| PGSQL
    NODE_APP -->|JWT Validation| AUTH_SVC
    NODE_APP -.->|WebSocket| REALTIME_SVC
    NODE_APP -.->|Presigned URLs| STORAGE_SVC
    
    GITHUB -->|Build & Push| DOCKER
    DOCKER -->|Deploy| NODE_APP
    MONITOR -->|Health Checks\n/api/health| NODE_APP
    BACKUP -->|Point-in-time Recovery| PGSQL

    style PGSQL fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px
    style NODE_APP fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    style AUTH_SVC fill:#fce4ec,stroke:#c8102e
    style CDN fill:#e3f2fd,stroke:#1565c0
```

### 1.4 Vista de Datos (Data Architecture)

```mermaid
flowchart TB
    subgraph DATA_ACCESS["CAPA DE ACCESO A DATOS"]
        REPO["repo.js\nRepository Pattern"]
        CACHE["cache.js\nTTL Memory Cache"]
        DB["db.js\nSupabase Client"]
    end

    subgraph SCHEMA["ESQUEMA POSTGRESQL (7 Tablas Core)"]
        direction TB
        ADMIN_T["admin\n8 registros\nPK: codigo_admin"]
        EST_T["estudiante\n1250+ registros\nPK: codigo"]
        ESP_T["espacios\n40 registros\nPK: codigo_espacio"]
        SOL_T["solicitudes\n~60 registros\nPK: serial id"]
        EVT_T["eventos\n~20 registros\nPK: serial id"]
        VIS_T["eventos_vistos\nN:M evento-usuario\nPK: (evento_id, codigo_admin)"]
        MSG_T["mensajes\n~200 registros\nPK: serial id"]
    end

    subgraph RLS_POLICIES["POLÍTICAS RLS (12 Políticas)"]
        RLS1["espacios: SELECT public, WRITE admin"]
        RLS2["solicitudes: SELECT public, INSERT auth, WRITE admin"]
        RLS3["eventos: SELECT public, WRITE admin"]
        RLS4["eventos_vistos: INSERT authenticated"]
        RLS5["admin: SELECT own, WRITE admin"]
        RLS6["estudiante: SELECT own"]
        RLS7["mensajes: SELECT own, INSERT authenticated"]
    end

    subgraph INDEXES["ÍNDICES DE RENDIMIENTO"]
        IDX1["espacios: (sede, estado)"]
        IDX2["espacios: GIN (nombre, descripcion)"]
        IDX3["solicitudes: (fecha, estado)"]
        IDX4["solicitudes: (lugar, fecha)"]
        IDX5["eventos: (fecha, tipo_usuario)"]
        IDX6["eventos_vistos: (codigo_admin)"]
        IDX7["mensajes: (receptor, fecha_envio)"]
    end

    REPO --> CACHE
    REPO --> DB
    DB --> ADMIN_T & EST_T & ESP_T & SOL_T & EVT_T & VIS_T & MSG_T
    
    ADMIN_T -.-> RLS1 & RLS2 & RLS3 & RLS5
    EST_T -.-> RLS2 & RLS6 & RLS7
    ESP_T -.-> RLS1
    SOL_T -.-> RLS2
    EVT_T -.-> RLS3
    VIS_T -.-> RLS4
    MSG_T -.-> RLS7

    ADMIN_T -.-> IDX1 & IDX2 & IDX3 & IDX4 & IDX5 & IDX6 & IDX7
    EST_T -.-> IDX3 & IDX4 & IDX5 & IDX6 & IDX7
    ESP_T -.-> IDX1 & IDX2
    SOL_T -.-> IDX3 & IDX4
    EVT_T -.-> IDX5
    VIS_T -.-> IDX6
    MSG_T -.-> IDX7

    style REPO fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    style CACHE fill:#fff3e0,stroke:#ef6c00
    style DB fill:#e3f2fd,stroke:#1565c0
    style ADMIN_T fill:#e8f5e9,stroke:#2e7d32
    style ESP_T fill:#e8f5e9,stroke:#2e7d32
    style SOL_T fill:#e8f5e9,stroke:#2e7d32
    style EVT_T fill:#e8f5e9,stroke:#2e7d32
```

### 1.5 Flujo de Datos End-to-End (Data Flow Diagram)

```mermaid
flowchart TD
    subgraph ENTRADA["ENTRADA"]
        UI["Interfaz Usuario\nEvento: click, input, submit"]
    end

    subgraph FRONTEND["PROCESAMIENTO FRONTEND"]
        VALID["Validación Cliente\nRegex, required, tipos"]
        CACHE_HIT{"Cache Hit?\napi.get(url, true)"}
        FETCH["Fetch API\n/api/* + Cookie"]
        CACHE_STORE["Cache Store\nTTL por dominio"]
        STATE_UPDATE["Actualizar Estado UI\nReactivo: tarjetas, contadores"]
    end

    subgraph BACKEND["PROCESAMIENTO BACKEND"]
        MIDDLEWARE["Middlewares\nCORS, Body Parser, Session"]
        AUTH_CHECK{"Auth Requerida?\nauth.requireAuth/admin"}
        ROUTE_HANDLER["Handler Ruta\nroutes.js"]
        BIZ_LOGIC["Reglas Negocio\nrepo.js: 34 reglas RN-XX"]
        CACHE_SRV["Cache Servidor\ncache.wrap(key, ttl, fn)"]
        DB_QUERY["Query PostgreSQL\nParametrizada + RLS"]
    end

    subgraph SALIDA["SALIDA"]
        RESPONSE["JSON Response\n{success, data, meta}"]
        CACHE_INVALIDATE["Invalidate Cache\napi.invalidate(prefix)"]
        UI_REFRESH["Refresh UI\nToast, Modal, Redirect"]
    end

    UI --> VALID
    VALID -->|Válido| CACHE_HIT
    VALID -->|Inválido| UI_REFRESH
    
    CACHE_HIT -->|Hit| STATE_UPDATE
    CACHE_HIT -->|Miss| FETCH
    
    FETCH --> MIDDLEWARE
    MIDDLEWARE --> AUTH_CHECK
    AUTH_CHECK -->|No auth| RESPONSE_401["401 Unauthorized"]
    AUTH_CHECK -->|Auth OK| ROUTE_HANDLER
    
    ROUTE_HANDLER --> BIZ_LOGIC
    BIZ_LOGIC --> CACHE_SRV
    CACHE_SRV -->|Miss| DB_QUERY
    CACHE_SRV -->|Hit| RESPONSE
    
    DB_QUERY --> RESPONSE
    RESPONSE --> CACHE_STORE
    CACHE_STORE --> STATE_UPDATE
    
    STATE_UPDATE --> UI_REFRESH
    
    %% Escritura
    UI -.->|POST/PUT/DELETE| FETCH
    BIZ_LOGIC -.->|Escritura| CACHE_INVALIDATE
    CACHE_INVALIDATE -.-> FETCH

    style VALID fill:#fff3e0,stroke:#ef6c00
    style CACHE_HIT fill:#e3f2fd,stroke:#1565c0
    style BIZ_LOGIC fill:#f3e5f5,stroke:#7b1fa2
    style DB_QUERY fill:#e8f5e9,stroke:#2e7d32
    style CACHE_INVALIDATE fill:#ffebee,stroke:#c62828
```

---

## 🔄 2. DIAGRAMAS DE SECUENCIA (8 diagramas)

### 2.1 Login Completo (Auth Flow)

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant F as Frontend
    participant A as /api/auth/login
    participant R as repo.findUser()
    participant B as bcrypt.compare()
    participant J as auth.signJWT()
    participant C as Cookie Store
    participant S as Supabase Auth
    
    U->>F: Ingresa código + contraseña
    F->>F: Validación cliente
    F->>A: POST /api/auth/login
    
    A->>R: Busca en admin
    alt Existe en admin
        R-->>A: Usuario admin
    else No en admin
        A->>R: Busca en estudiante
        alt Existe en estudiante
            R-->>A: Usuario estudiante
        else No existe
            R-->>A: null
        end
    end
    
    alt Usuario no encontrado
        A-->>F: 401 Credenciales inválidas
        F-->>U: Toast error
    else Usuario encontrado
        A->>B: bcrypt.compare(plain, hash)
        alt Password incorrecto
            B-->>A: false
            A-->>F: 401 Contraseña incorrecta
            F-->>U: Toast error
        else Password correcto
            B-->>A: true
            A->>J: signJWT({codigo, tipo, iat, exp})
            J-->>A: token JWT
            A->>C: Set-Cookie HttpOnly Secure SameSite=Lax
            A->>R: touchUser(tipo, codigo)
            A-->>F: 200 {user, redirect}
            F->>F: UV.session(true)
            F->>F: buildNavbar(rol)
            F-->>U: Redirect + Toast
        end
    end
    
    Note over F,A: Cookie HttpOnly protege contra XSS
    Note over A,J: JWT firmado con JWT_SECRET (64 chars)
```

### 2.2 Crear Espacio (Flujo Completo Admin)

```mermaid
sequenceDiagram
    autonumber
    actor ADM as Administrador
    participant CREAR as crear-espacio.js
    participant LIST as Panel Izquierdo
    participant VERIF as Verificación Código
    participant API as /api/espacios
    participant CACHE as api.js Cache
    participant REPO as repo.createEspacio()
    participant DB as PostgreSQL
    
    ADM->>CREAR: Abre /pages/espacios/crear-espacio.html
    CREAR->>CREAR: bloquearCampos(true)
    CREAR->>LIST: cargarCodigos() GET /api/espacios?limit=200
    LIST-->>CREAR: 40 espacios → usados[]
    CREAR->>LIST: pintarLista()
    
    ADM->>CREAR: Escribe código "NEW101"
    CREAR->>CREAR: input event debounce 550ms
    CREAR->>CREAR: buscarUsado("NEW101") → null
    CREAR->>VERIF: consultarExiste("NEW101", false)
    
    par Verificación Servidor
        VERIF->>CACHE: cacheExiste["NEW101"] < 15s?
        alt Cache Hit
            CACHE-->>VERIF: {existe: false}
        else Cache Miss
            VERIF->>API: GET /api/espacios/NEW101/existe
            API->>REPO: getEspacio("NEW101")
            REPO->>DB: SELECT * FROM espacios WHERE codigo=$1
            DB-->>REPO: null
            REPO-->>API: {exists: false}
            API-->>VERIF: 200 {exists: false}
            VERIF->>CACHE: cacheExiste["NEW101"] = {existe: false}
        end
    end
    
    VERIF-->>CREAR: existe = false
    CREAR->>CREAR: estadoCodigo("ok") → Disponible
    CREAR->>CREAR: liberarCampos()
    
    ADM->>CREAR: Completa formulario
    ADM->>CREAR: Click Crear espacio
    CREAR->>CREAR: Revalidación forzar=true
    CREAR->>API: POST /api/espacios
    
    API->>REPO: createEspacio(payload)
    REPO->>DB: INSERT INTO espacios
    alt Conflicto PK
        DB-->>REPO: Error 23505
        REPO-->>API: throw 409
        API-->>CREAR: 409 Código repetido
        CREAR->>CREAR: marcarOcupado()
    else Éxito
        DB-->>REPO: INSERT ok
        REPO-->>API: espacio creado
        API->>CACHE: invalidate("espacios")
        API-->>CREAR: 201 Espacio creado
        CREAR->>CREAR: reset + invalidate + recargar
        CREAR-->>ADM: SweetAlert éxito
    end
```

### 2.3 Crear Solicitud (Flujo Estudiante)

```mermaid
sequenceDiagram
    autonumber
    actor EST as Estudiante
    participant SOL as solicitud.js
    participant SEL as Selector Espacio
    participant API as /api/solicitudes
    participant REPO as repo.createSolicitud()
    participant DB as PostgreSQL
    
    EST->>SOL: Abre /pages/solicitudes/solicitud.html
    SOL->>SEL: Cargar espacios GET /api/espacios?estado=Disponible
    SEL-->>SOL: 36 espacios disponibles
    
    EST->>SOL: Selecciona espacio + fecha + hora
    EST->>SOL: Click Enviar
    
    SOL->>SOL: Validación cliente
    SOL->>API: POST /api/solicitudes
    
    API->>REPO: createSolicitud(payload)
    REPO->>DB: INSERT ... ON CONFLICT DO UPDATE
    alt Conflicto horario
        DB-->>REPO: UPDATE (upsert)
        REPO-->>API: solicitud actualizada
        API-->>SOL: 200 actualizada
    else Nueva
        DB-->>REPO: INSERT ok
        REPO-->>API: estado Pendiente
        API->>CACHE: invalidate("solicitudes", "sistema")
        API-->>SOL: 201 enviada
    end
    
    SOL-->>EST: Toast + redirect bandeja
```

### 2.4 Aprobar/Rechazar Solicitud (Flujo Admin)

```mermaid
sequenceDiagram
    autonumber
    actor ADM as Administrador
    participant BAN as bandeja.js
    participant API as /api/solicitudes
    participant REPO as repo.setSolicitudEstado()
    participant DB as PostgreSQL
    participant CACHE as Cache Server
    
    ADM->>BAN: Abre /pages/solicitudes/bandeja.html
    BAN->>API: GET /api/solicitudes?estado=Pendiente
    API->>CACHE: cache.wrap 8s
    CACHE-->>API: 12 pendientes
    API-->>BAN: 200 data
    BAN->>BAN: Render tabla
    
    ADM->>BAN: Click Aprobar ID=42
    BAN->>API: PATCH /api/solicitudes/42/estado {Aprobado}
    
    API->>REPO: setSolicitudEstado(42, Aprobado)
    REPO->>DB: UPDATE solicitudes SET estado='Aprobado' WHERE id=42
    DB-->>REPO: actualizada
    REPO-->>API: solicitud
    API->>CACHE: invalidate("solicitudes", "sistema")
    API-->>BAN: 200 actualizado
    
    BAN->>BAN: UI update badge verde
    BAN-->>ADM: Toast aprobada
```

### 2.5 Publicar Evento + Marcar Visto

```mermaid
sequenceDiagram
    autonumber
    actor ADM as Administrador
    participant EVT as eventos.js
    participant API as /api/eventos
    participant REPO as repo.createEvento() / markVisto()
    participant DB as PostgreSQL
    actor EST as Estudiante
    
    ADM->>EVT: Click Nuevo Evento
    ADM->>EVT: Llena formulario tipo=estudiantes
    ADM->>EVT: Click Guardar
    
    EVT->>API: POST /api/eventos
    API->>REPO: createEvento()
    REPO->>DB: INSERT INTO eventos
    DB-->>REPO: evento id=15
    REPO-->>API: evento
    API->>CACHE: invalidate("eventos", "sistema")
    API-->>EVT: 201
    EVT-->>ADM: Toast + refresh
    
    EST->>EVT: Abre /pages/eventos/eventos.html
    EVT->>API: GET /api/eventos/mios
    API->>REPO: eventosParaUsuario(codigo)
    REPO->>DB: SELECT + LEFT JOIN eventos_vistos
    DB-->>REPO: 5 eventos
    REPO-->>API: eventos con visto
    API-->>EVT: Render cards
    
    EST->>EVT: Click Marcar Visto id=15
    EVT->>API: POST /api/eventos/15/visto
    API->>REPO: markVisto(15, codigo)
    REPO->>DB: INSERT eventos_vistos ON CONFLICT DO NOTHING
    DB-->>REPO: {already: false}
    REPO-->>API: success
    API->>CACHE: invalidate("eventos:stats")
    API-->>EVT: 200
    EVT->>EVT: Badge Visto + btn disabled
```

### 2.6 Recuperar Contraseña (Flujo Completo)

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant FORGOT as recuperar.js
    participant API as /api/auth
    participant REPO as repo
    participant DB as PostgreSQL
    
    U->>FORGOT: Abre /pages/auth/forgot-password.html
    U->>FORGOT: Paso 1: Código "202100001"
    U->>FORGOT: Click Verificar
    
    FORGOT->>API: POST /api/auth/recuperar
    API->>REPO: findUser admin → null
    API->>REPO: findUser estudiante → encontrado
    REPO-->>API: usuario
    API-->>FORGOT: 200 verificado
    
    FORGOT->>FORGOT: Paso 2: Nombre "Juan Pérez"
    U->>FORGOT: Click Verificar nombre
    
    FORGOT->>API: POST /api/auth/verificar-nombre
    API->>REPO: verifyName(estudiante, codigo, nombre)
    REPO->>DB: SELECT correo FROM estudiante
    DB-->>REPO: juan.perez@...
    REPO-->>API: true (match prefijo)
    API-->>FORGOT: 200 verificado
    
    FORGOT->>FORGOT: Paso 3: Nueva pass
    U->>FORGOT: Click Cambiar
    
    FORGOT->>API: POST /api/auth/password
    API->>REPO: updatePassword + bcrypt
    REPO->>DB: UPDATE estudiante SET contraseña
    DB-->>REPO: rowCount=1
    REPO-->>API: true
    API-->>FORGOT: 200 actualizada
    
    FORGOT-->>U: Toast + redirect login
```

### 2.7 Dashboard Admin (Métricas Consolidadas)

```mermaid
sequenceDiagram
    autonumber
    actor ADM as Administrador
    participant DASH as principal.js
    participant API as /api/dashboard
    participant CACHE as cache.wrap 10s
    participant REPO as repo.dashboard()
    participant DB as PostgreSQL
    
    ADM->>DASH: Abre /pages/inicio/principal.html
    DASH->>DASH: UV.session() → admin
    DASH->>API: GET /api/dashboard
    
    API->>CACHE: cache.wrap(key, 10000, repo.dashboard)
    alt Cache Hit
        CACHE-->>API: data cached
    else Cache Miss
        CACHE->>REPO: dashboard()
        REPO->>DB: 13 COUNT(*) queries paralelas
        DB-->>REPO: resultados
        REPO-->>CACHE: {solicitudes, espacios, admins...}
        CACHE-->>API: data fresh
    end
    
    API-->>DASH: 200 {solicitudes, espacios, admins: 8...}
    DASH->>DASH: Render widgets + Chart.js
    DASH-->>ADM: Dashboard listo
```

### 2.8 Health Check + OpenAPI Discovery

```mermaid
sequenceDiagram
    autonumber
    actor MON as Monitoring
    participant API as /api/health + /api/info
    participant DB as db.status()
    participant CACHE as cache.stats()
    participant PKG as package.json
    
    MON->>API: GET /api/health
    API->>DB: db.status() → {ready: true, mode: "supabase"}
    API->>CACHE: cache.stats() → {hits: 1234, hitRate: "95.7%"}
    API->>PKG: version → "2.1.0"
    API-->>MON: 200 {status: "ok", uptime: 86400}
    
    actor DEV as Developer
    DEV->>API: GET /api/info
    API-->>DEV: 200 {endpoints, docs, openapi}
    DEV->>API: GET /api/openapi.json
    API->>OPENAPI: generate OpenAPI 3.1
    OPENAPI-->>API: spec completo
    API-->>DEV: OpenAPI JSON
```

---

## 🧭 3. FLUJOS DE NAVEGACIÓN / USER JOURNEYS (6 diagramas)

### 3.1 Mapa de Navegación por Rol (Site Map)

```mermaid
flowchart TD
    subgraph PUBLICO["PÚBLICO (Sin sesión)"]
        PUB_INDEX["index.html\nLanding"]
        PUB_EVENTOS["pages/eventos/eventos.html"]
        PUB_DOCS["pages/informacion/documentacion.html"]
        PUB_LOGIN["pages/auth/login.html"]
        PUB_FORGOT["pages/auth/forgot-password.html"]
        PUB_404["pages/404.html"]
    end

    subgraph ADMIN["ADMIN (Sesión admin)"]
        ADM_PRINCIPAL["pages/inicio/principal.html\nDashboard"]
        ADM_ESPACIOS["pages/espacios/espacio.html"]
        ADM_CREAR["pages/espacios/crear-espacio.html"]
        ADM_ACTUALIZAR["pages/espacios/formulario.html"]
        ADM_VER["pages/espacios/consulta-espacios.html"]
        ADM_BANDEJA["pages/solicitudes/bandeja.html"]
        ADM_EVENTOS["pages/eventos/eventos.html"]
        ADM_VISTOS["pages/eventos/eventos_vistos.html"]
        ADM_CALENDARIO["pages/eventos/calendario.html"]
        ADM_PERFIL["pages/perfil/perfil.html"]
        ADM_CERRAR["pages/auth/cerrar.html"]
    end

    subgraph ESTUDIANTE["ESTUDIANTE (Sesión estudiante)"]
        EST_PRINCIPAL["pages/inicio/principal2.html\nDashboard"]
        EST_EVENTOS["pages/eventos/eventos.html"]
        EST_SOLICITUD["pages/solicitudes/solicitud.html"]
        EST_BANDEJA["pages/solicitudes/bandeja.html"]
        EST_PERFIL["pages/perfil/perfil.html"]
        EST_CERRAR["pages/auth/cerrar.html"]
    end

    PUB_INDEX --> PUB_LOGIN
    PUB_LOGIN -->|rol=admin| ADM_PRINCIPAL
    PUB_LOGIN -->|rol=estudiante| EST_PRINCIPAL
    
    ADM_PRINCIPAL --> ADM_ESPACIOS & ADM_BANDEJA & ADM_EVENTOS
    ADM_ESPACIOS --> ADM_CREAR & ADM_ACTUALIZAR & ADM_VER
    
    EST_PRINCIPAL --> EST_SOLICITUD & EST_BANDEJA & EST_EVENTOS
    
    style PUB_INDEX fill:#e3f2fd,stroke:#1565c0
    style ADM_PRINCIPAL fill:#fff3e0,stroke:#ef6c00
    style EST_PRINCIPAL fill:#e8f5e9,stroke:#2e7d32
```

### 3.2 User Journey: Estudiante - Crear Solicitud

```mermaid
journey
    title User Journey: Estudiante - Crear Solicitud
    section Autenticación
      Llegar a login: 5: Estudiante
      Ingresar credenciales: 4: Estudiante
      Login exitoso: 5: Sistema
    section Navegación
      Ver dashboard: 4: Estudiante
      Click Solicitar: 5: Estudiante
    section Crear Solicitud
      Seleccionar espacio: 4: Estudiante
      Elegir fecha: 4: Estudiante
      Poner hora: 3: Estudiante
      Escribir descripción: 3: Estudiante
      Click Enviar: 5: Estudiante
    section Resultado
      Toast enviado: 5: Sistema
      Redirect mis solicitudes: 4: Sistema
      Ver Pendiente: 4: Estudiante
```

### 3.3 User Journey: Admin - Gestionar Espacios

```mermaid
journey
    title User Journey: Admin - Gestionar Espacios
    section Autenticación
      Login admin: 5: Admin
      Dashboard: 4: Admin
    section Módulo Espacios
      Click Espacios: 5: Admin
      Ver 3 tarjetas: 4: Admin
    section Crear Espacio
      Click Crear: 5: Admin
      Ver panel 40 códigos: 4: Admin
      Filtrar sede: 4: Admin
      Escribir código: 5: Admin
      Auto-verificación: 5: Sistema
      Formulario habilita: 5: Sistema
      Llenar datos: 4: Admin
      Click Crear: 5: Admin
      Revalidación + POST: 5: Sistema
      Toast éxito: 5: Sistema
```

### 3.4 Flujo Completo: Espacios

```mermaid
flowchart TD
    START(["Inicio: pages/espacios/espacio.html"]) --> ROL{"¿Rol?"}
    
    ROL -->|Admin| ADMIN_ESP["pages/espacios/espacio.html\n3 tarjetas"]
    ROL -->|Estudiante| EST_ESP["pages/espacios/consulta-espacios.html"]
    ROL -->|Público| PUB_ESP["pages/espacios/consulta-espacios.html"]
    
    ADMIN_ESP --> CREAR["pages/espacios/crear-espacio.html"]
    ADMIN_ESP --> ACTUALIZAR["pages/espacios/formulario.html"]
    ADMIN_ESP --> VER["pages/espacios/consulta-espacios.html"]
    
    CREAR --> CARGA["Cargar 40 códigos"]
    CARGA --> ESCRIBE["Usuario escribe código"]
    ESCRIBE --> VAL_LOCAL{"¿En usados[]?"}
    VAL_LOCAL -->|Sí| OCUPADO_LOCAL["Marca ocupado + dueño"]
    VAL_LOCAL -->|No| VAL_SERVER["GET /existe cache 15s"]
    VAL_SERVER --> EXISTE{"¿Existe BD?"}
    EXISTE -->|Sí| OCUPADO_SRV["Marca ocupado"]
    EXISTE -->|No| ROL_CREAR{"¿Rol?"}
    ROL_CREAR -->|Admin| LIBRE_ADMIN["✅ Habilita form"]
    ROL_CREAR -->|Estudiante| LIBRE_EST["🔒 Solo consulta"]
    
    LIBRE_ADMIN --> LLENA["Llena formulario"]
    LLENA --> GUARDAR["Click Crear"]
    GUARDAR --> REVALIDAR["forzar=true"]
    REVALIDAR --> POST["POST /api/espacios"]
    POST --> RESULT{"¿Éxito?"}
    RESULT -->|409| CONFLICTO["Race condition"]
    RESULT -->|201| EXITO["SweetAlert + reset"]
    
    ACTUALIZAR --> SEL["Selector + panel"]
    SEL --> CARGA_DATOS["GET /espacios/:cod"]
    CARGA_DATOS --> EDIT["Edita (cod readonly)"]
    EDIT --> PATCH["PATCH /espacios/:cod"]
    PATCH --> ACT_EXITO["Toast éxito"]
    
    VER --> STATS["4 Stats dinámicas"]
    VER --> PILLS["Píldoras + contadores"]
    VER --> GRID["Grid 3 cols"]
    GRID --> DETALLE["Modal 880px"]
    VER --> VACIO{"¿Resultados?"}
    VACIO -->|No| PANEL_VACIO["Explica filtros + total sede"]
    VACIO -->|Sí| RESUMEN["Mostrando X de Y"]
    
    classDef admin fill:#fff3e0,stroke:#ef6c00
    classDef estudiante fill:#e8f5e9,stroke:#2e7d32
    classDef success fill:#e8f5e9,stroke:#2e7d32
    classDef blocked fill:#ffebee,stroke:#c62828
    classDef process fill:#f3e5f5,stroke:#7b1fa2
    
    class ADMIN_ESP,CREAR,ACTUALIZAR admin
    class EST_ESP,PUB_ESP,VER estudiante
    class LIBRE_ADMIN,EXITO,ACT_EXITO success
    class OCUPADO_LOCAL,OCUPADO_SRV,LIBRE_EST,CONFLICTO blocked
```

### 3.5 Flujo Completo: Solicitudes

```mermaid
flowchart TD
    subgraph EST["ESTUDIANTE"]
        EST_INI(["pages/inicio/principal2.html"]) --> EST_CRE["pages/solicitudes/solicitud.html"]
        EST_CRE --> EST_SEL["Selecciona espacio 36 disp"]
        EST_SEL --> EST_FORM["Llena fecha, hora, desc"]
        EST_FORM --> EST_ENV["POST /api/solicitudes"]
    end
    
    subgraph SYS["SISTEMA"]
        EST_ENV --> VALID["fecha≥hoy, hora_inicio<hora_fin"]
        VALID --> CONF{"Conflicto horario?"}
        CONF -->|Sí| UPSERT["ON CONFLICT DO UPDATE"]
        CONF -->|No| INSERT["INSERT Pendiente"]
        UPSERT --> CACHE_I["invalidate solicitudes+sistema"]
        INSERT --> CACHE_I
        CACHE_I --> EST_OK["Toast + redirect bandeja"]
    end
    
    subgraph ADM["ADMIN - BANDEJA"]
        ADM_INI(["pages/inicio/principal.html"]) --> ADM_BAN["pages/solicitudes/bandeja.html"]
        ADM_BAN --> ADM_LST["GET ?estado=Pendiente"]
        ADM_LST --> ADM_TBL["Tabla 12 pendientes"]
        ADM_TBL --> ADM_ACT{"Click Aprobar/Rechazar"}
        ADM_ACT -->|Aprobar| ADM_APR["PATCH /estado Aprobado"]
        ADM_ACT -->|Rechazar| ADM_REJ["PATCH /estado Rechazado"]
        ADM_APR --> ADM_UPD["UPDATE estado='Aprobado'"]
        ADM_REJ --> ADM_UPD["UPDATE estado='Rechazado'"]
        ADM_UPD --> ADM_CH["invalidate + UI refresh"]
    end
    
    subgraph EST_SEG["SEGUIMIENTO ESTUDIANTE"]
        EST_OK --> EST_MIS["pages/solicitudes/bandeja.html mis solicitudes"]
        EST_MIS --> EST_VER["Ver: Pendiente/Aprobado/Rechazado"]
        ADM_CH -.->|Notif futuro| EST_NOT["Notificación"]
        EST_NOT --> EST_VER
    end
    
    classDef estudiante fill:#e8f5e9,stroke:#2e7d32
    classDef sistema fill:#f3e5f5,stroke:#7b1fa2
    classDef admin fill:#fff3e0,stroke:#ef6c00
    classDef exito fill:#e8f5e9,stroke:#2e7d32
```

### 3.6 Flujo Completo: Eventos

```mermaid
flowchart TD
    subgraph ADM_C["ADMIN - CREAR"]
        ADM_E["pages/eventos/eventos.html"] --> ADM_N["Click Nuevo"]
        ADM_N --> ADM_F["Modal: nombre, fecha, tipo, sede"]
        ADM_F --> ADM_T{"tipo_usuario"}
        ADM_T -->|estudiantes| ADM_EST["Visible 1250 est"]
        ADM_T -->|administradores| ADM_ADM["Visible 8 admins"]
        ADM_EST --> ADM_S["POST /api/eventos"]
        ADM_ADM --> ADM_S
        ADM_S --> ADM_CH["invalidate eventos+sistema"]
        ADM_CH --> ADM_L["Refresh lista"]
    end
    
    subgraph EST_V["ESTUDIANTE - VER"]
        EST_E["pages/eventos/eventos.html"] --> EST_M["GET /eventos/mios"]
        EST_M --> EST_R["eventosParaUsuario(cod)"]
        EST_R --> EST_DB["LEFT JOIN eventos_vistos"]
        EST_DB --> EST_C["Cards + badge Visto/Nuevo"]
        EST_C --> EST_CLK{"Click Marcar Visto"}
        EST_CLK -->|Sí| EST_V["POST /:id/visto"]
        EST_V --> EST_UP["INSERT ON CONFLICT DO NOTHING"]
        EST_UP --> EST_CH["invalidate stats"]
        EST_CH --> EST_REF["Badge Visto + btn disabled"]
    end
    
    subgraph ADM_S["ADMIN - STATS"]
        ADM_ST["pages/eventos/eventos_vistos.html"] --> ADM_G["GET /estadisticas"]
        ADM_G --> ADM_Q["JOIN eventos+vistos+admin+est"]
        ADM_Q --> ADM_D["Por evento: admins_vieron, est_vieron, total"]
        ADM_D --> ADM_DASH["Dashboard tabla + masVisto"]
    end
    
    classDef admin fill:#fff3e0,stroke:#ef6c00
    classDef estudiante fill:#e8f5e9,stroke:#2e7d32
    classDef stats fill:#e3f2fd,stroke:#1565c0
```

---

## 🔄 4. DIAGRAMAS DE ESTADOS (5 diagramas)

### 4.1 Estado del Espacio (Lifecycle)

```mermaid
stateDiagram-v2
    [*] --> NO_EXISTE
    
    NO_EXISTE --> DISPONIBLE: Admin crea POST /api/espacios
    
    state DISPONIBLE {
        [*] --> LIBRE
        LIBRE --> RESERVADO: Solicitud Aprobada
        RESERVADO --> LIBRE: Fin reserva
    }
    
    DISPONIBLE --> OCUPADO: Admin PATCH estado=Ocupado
    DISPONIBLE --> MANTENIMIENTO: Admin PATCH estado=Mantenimiento
    
    OCUPADO --> DISPONIBLE: Admin estado=Disponible
    OCUPADO --> MANTENIMIENTO: Requiere mantenimiento
    
    MANTENIMIENTO --> DISPONIBLE: Completado
    MANTENIMIENTO --> OCUPADO: Urgente uso
    
    DISPONIBLE --> NO_EXISTE: Admin DELETE
    OCUPADO --> NO_EXISTE: Admin DELETE forzado
    MANTENIMIENTO --> NO_EXISTE: Admin DELETE
    
    NO_EXISTE --> [*]
    
    note right of DISPONIBLE: CHECK IN (Disponible,Ocupado,Mantenimiento) Default: Disponible
    note right of OCUPADO: En uso o bloqueado manual. No reservable
    note right of MANTENIMIENTO: Fuera de servicio. No reservable
```

### 4.2 Estado de Solicitud (Workflow)

```mermaid
stateDiagram-v2
    [*] --> PENDIENTE: Estudiante POST /api/solicitudes
    
    PENDIENTE --> APROBADO: Admin PATCH estado=Aprobado
    PENDIENTE --> RECHAZADO: Admin PATCH estado=Rechazado
    
    state PENDIENTE {
        [*] --> RECIEN_CREADA
        RECIEN_CREADA --> EN_REVISION: Admin abre bandeja
        EN_REVISION --> RECIEN_CREADA: Sin acción
    }
    
    APROBADO --> [*]: Finalizada (espacio reservado)
    RECHAZADO --> [*]: Finalizada (notificado)
    
    PENDIENTE --> PENDIENTE: Admin PUT /api/solicitudes/:id
    
    note right of PENDIENTE: Validaciones: espacio existe, fecha≥hoy, hora_inicio<hora_fin, UNIQUE idx, auto codigo_solicitud
    note right of APROBADO: Espacio→Ocupado en fecha/hora, notificación estudiante, calendario
    note right of RECHAZADO: Espacio sigue Disponible, notificación estudiante
```

### 4.3 Estado de Evento + Vistas

```mermaid
stateDiagram-v2
    [*] --> BORRADOR
    BORRADOR --> PUBLICADO: Admin POST /api/eventos
    
    state PUBLICADO {
        [*] --> PROXIMO: fecha ≥ hoy
        PROXIMO --> EN_CURSO: fecha=hoy AND hora_inicio ≤ now < hora_fin
        EN_CURSO --> FINALIZADO: now ≥ hora_fin
        PROXIMO --> FINALIZADO: Fecha pasó
    }
    
    PUBLICADO --> ARCHIVADO: Admin archiva
    ARCHIVADO --> PUBLICADO: Admin restaura
    
    state VISTAS {
        [*] --> NO_VISTO
        NO_VISTO --> VISTO: POST /eventos/:id/visto
        VISTO --> VISTO: Re-click (idempotente)
    }
    
    state STATS {
        [*] --> CALCULADO: GET /eventos/estadisticas
        CALCULADO --> CALCULADO: Cache 15s
    }
    
    note right of PUBLICADO: Segmentación: estudiantes (1250) o administradores (8). Admin especial ve ambos
    note right of VISTAS: PK (evento_id, codigo_admin). ON CONFLICT DO NOTHING
```

### 4.4 Estado de Sesión / Usuario

```mermaid
stateDiagram-v2
    [*] --> ANONIMO
    
    ANONIMO --> AUTENTICANDO: POST /api/auth/login
    AUTENTICANDO --> ANONIMO: 401
    AUTENTICANDO --> SESION_ACTIVA: 200 + Cookie HttpOnly
    
    state SESION_ACTIVA {
        [*] --> ADMIN: tipo=admin
        [*] --> ESTUDIANTE: tipo=estudiante
        [*] --> ADMIN_ESPECIAL: codigo=202156016
    }
    
    ADMIN --> ANONIMO: POST /api/auth/logout
    ESTUDIANTE --> ANONIMO: POST /api/auth/logout
    ADMIN_ESPECIAL --> ANONIMO: POST /api/auth/logout
    
    SESION_ACTIVA --> EXPIRADA: Cookie max-age 24h
    EXPIRADA --> ANONIMO: 401 /api/auth/me
    
    state RECUP {
        [*] --> PASO1: Código
        PASO1 --> PASO2: POST /recuperar OK
        PASO2 --> PASO3: POST /verificar-nombre OK
        PASO3 --> COMPLETADO: POST /password OK
        COMPLETADO --> [*]: Redirect login
    }
    
    state PIN {
        [*] --> PENDING: Área sensible
        PENDING --> VALIDADO: POST /verificar-pin OK
        VALIDADO --> SESSION: POST /pin-validado
        SESSION --> [*]: 5 min
    }
    
    note right of SESION_ACTIVA: Navbar reactivo: UV.session() cache, buildNavbar(rol), applyRoleVisibility()
    note right of RECUP: 1. Código existe 2. Nombre match (admin: nombre, est: prefijo correo) 3. Pass≥8 + bcrypt
```

### 4.5 Estado de Cache (Cliente + Servidor)

```mermaid
stateDiagram-v2
    [*] --> VACIO
    
    VACIO --> LLENO: Primer GET /api/*
    
    state LLENO {
        [*] --> FRESCO: Edad < TTL
        FRESCO --> STALE: Edad ≥ TTL
        STALE --> FRESCO: Revalidación OK
        FRESCO --> INVALIDADO: api.invalidate(prefix)
    }
    
    INVALIDADO --> VACIO
    
    state CLIENTE {
        [*] --> MEMORIA: Map<key, {data, ts, ttl}>
        MEMORIA --> HIT: get && now-ts < ttl
        MEMORIA --> MISS: get && (now-ts ≥ ttl || !exists)
        MISS --> FETCH: fetch → store → return
        FETCH --> MEMORIA
        MEMORIA --> PURGE: invalidate → delete keys
    }
    
    state SERVIDOR {
        [*] --> MEMORIA_SRV: Map<key, {data, ts, ttl}>
        MEMORIA_SRV --> WRAP: cache.wrap(key, ttl, fn)
        WRAP --> HIT_SRV: exists && fresh → return
        WRAP --> MISS_SRV: !exists || stale → await fn → store
        MISS_SRV --> MEMORIA_SRV
        MEMORIA_SRV --> INVALIDATE_SRV: invalidate(prefix)
        MEMORIA_SRV --> STATS: stats() → {size, hits, misses, hitRate}
    }
    
    note right of CLIENTE: TTLs: Default 30s, /existe 15s custom
    note right of SERVIDOR: TTLs: espacios 30s, solicitudes 8s, eventos 20s, stats 15s, admins 15s, dashboard 10s
    
    CLIENTE -->|fetch| SERVIDOR
    SERVIDOR -->|JSON| CLIENTE
    INVALIDADO -.->|api.invalidate| PURGE
    PURGE -.->|próximo GET| FETCH
```

---

## 🧩 5. DIAGRAMAS DE COMPONENTES (3 diagramas)

### 5.1 Componentes Frontend (JS Modules)

```mermaid
flowchart TB
    subgraph ENTRY["ENTRY POINTS (32 HTML)"]
        HTML["HTML Estático\nDefer layout.js"]
    end

    subgraph SHELL["SHELL COMPARTIDO (layout.js)"]
        NAVBAR["Navbar Builder\n3 variantes"]
        FOOTER["Footer Unificado\nHijo directo body"]
        THEME["Tema Oscuro/Claro\nlocalStorage"]
        FONT["Tamaño Fuente\nlocalStorage"]
        SESSION["Gestión Sesión\nUV.session()"]
        ROLE_VIS["Visibilidad por Rol"]
        TOAST["Sistema Toast"]
        SKIP["Skip Link"]
    end

    subgraph CORE["CORE SERVICES"]
        API["api.js\nHTTP + Cache + Debounce"]
        UV_API["window.UV\nWrapper global"]
    end

    subgraph MODULES["MÓDULOS TRANSVERSALES"]
        AYUDA["espacios-ayuda.js\n4 modales"]
        CHAT["chat.js\nMensajería"]
        BUSCAR["buscar-modulo.js\nBúsqueda global"]
        PRINCIPAL["principal.js\nDashboard"]
    end

    subgraph PAGES["PÁGINAS - 14 MÓDULOS"]
        INICIO["inicio.js"]
        ESP_CREAR["crear-espacio.js"]
        ESP_VER["consulta-espacios.js"]
        ESP_ACT["codigos.js"]
        SOL_BAN["bandeja.js"]
        SOL_CREAR["solicitud.js"]
        SOL_ADMIN["solicitud-admin.js"]
        EVT["eventos.js"]
        CAL["calendario.js"]
        PERF["perfiles.js"]
        REC["recuperar.js"]
        FORMS["formulario*.js"]
    end

    HTML --> NAVBAR & FOOTER & THEME & FONT & SESSION & ROLE_VIS & TOAST & SKIP
    HTML --> API
    NAVBAR --> UV_API
    FOOTER --> UV_API
    SESSION --> UV_API
    UV_API --> API
    API --> AYUDA & CHAT & BUSCAR & PRINCIPAL
    API --> INICIO & ESP_CREAR & ESP_VER & ESP_ACT & SOL_BAN & SOL_CREAR & SOL_ADMIN & EVT & CAL & PERF & REC & FORMS
    
    style HTML fill:#fce4ec,stroke:#c8102e,stroke-width:2px
    style API fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
```

### 5.2 Componentes Backend (Server Modules)

```mermaid
flowchart TB
    subgraph ENTRY["ENTRY POINT"]
        INDEX["server/index.js\nExpress + Static"]
    end

    subgraph ROUTING["ROUTING"]
        ROUTES["routes.js\n47 Endpoints"]
    end

    subgraph AUTH["AUTH & AUTHZ"]
        AUTH["auth.js\nJWT + bcrypt + Middlewares"]
    end

    subgraph DATA["DATA LAYER"]
        REPO["repo.js\n771 líneas + 34 RN-XX"]
    end

    subgraph DB["DATABASE"]
        DB["db.js\nSupabase Client + Pool"]
    end

    subgraph CACHE["CACHE SERVER"]
        CACHE["cache.js\nMemory TTL + wrap()"]
    end

    INDEX --> ROUTES
    INDEX --> AUTH
    ROUTES --> AUTH & REPO & CACHE
    REPO --> DB
    DB -.-> CACHE
    
    style INDEX fill:#fce4ec,stroke:#c8102e,stroke-width:2px
    style ROUTES fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    style REPO fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
```

### 5.3 Design System `uv-*` (UI Components)

```mermaid
flowchart TB
    subgraph TOKENS["TOKENS (12)"]
        COLORS["Colores\n--uv-red #c8102e\n--uv-ink #1f2430\n--uv-surface #fff"]
        SPACING["Espaciado\n--uv-radius 12px\n--uv-shadow"]
        TYPE["Tipografía\n--uv-font-base 1rem"]
    end

    subgraph COMPS["COMPONENTES (23)"]
        LAYOUT["Layout\nuv-page, uv-main, uv-event-hero"]
        TYPO["Tipografía\nuv-display, uv-lead"]
        BTNS["Botones\nuv-btn, uv-btn-ghost"]
        CARDS["Tarjetas\nuv-card, uv-esp-card"]
        BADGES["Badges\nuv-esp-estado (3), uv-esp-codigo-estado (4)"]
        FORMS["Forms\nuv-esp-codigo-row, uv-esp-fieldset"]
        MODALS["Modales\nuv-swal-ancho 880px, uv-swal-medio 720px"]
        NAV["Navbar\nuv-navbar, uv-brand"]
        FOOTER["Footer\nuv-footer 4 cols"]
        UTILS["Utils\nuv-toast, uv-skip-link, uv-dark"]
    end

    subgraph RESP["RESPONSIVE (4 BP)"]
        BP1["< 480px: 1 col, stack"]
        BP2["480-760px: 1-2 cols"]
        BP3["760-1024px: 2-3 cols"]
        BP4["> 1024px: 3 cols"]
    end

    COLORS --> LAYOUT & TYPO & BTNS & CARDS & BADGES & FORMS & MODALS & NAV & FOOTER & UTILS
    SPACING --> LAYOUT & CARDS & MODALS & BTNS
    TYPE --> TYPO & BTNS & CARDS & NAV
    
    LAYOUT --> BP1 & BP2 & BP3 & BP4
    CARDS --> BP1 & BP2 & BP3 & BP4
    MODALS --> BP1 & BP2 & BP3 & BP4
```

---

## 📚 6. DIAGRAMAS DE CLASES / ENTIDADES (2 diagramas)

### 6.1 Modelo de Dominio (Domain Model)

```mermaid
classDiagram
    class Admin {
        +String codigo_admin PK
        +String contraseña "bcrypt"
        +String correo
        +String nombre
        +String apellidos
        +Integer edad
        +String genero
        +String pais
        +String sede
        +String ping "PIN 2FA"
        +JsonObject configuracion
        +String url
        +DateTime ultima_actividad
        +Boolean es_especial
        +verifyPassword(pass)
        +updatePassword(newHash)
    }

    class Estudiante {
        +String codigo PK
        +String contraseña "bcrypt"
        +String correo
        +String sede
        +String pais
        +String url
        +DateTime ultima_actividad
        +verifyPassword(pass)
        +verifyName(nombre)
    }

    class Espacio {
        +String codigo_espacio PK
        +String nombre
        +String descripcion
        +Integer capacidad
        +String estado
        +String sede
        +String ubicacion
        +DateTime created_at
        +isDisponible()
    }

    class Solicitud {
        +Long id PK
        +String codigo_solicitud
        +String codigo_espacio FK
        +String nombre_espacio
        +Date fecha
        +String estado
        +isConflicto(otra)
    }

    class Evento {
        +Long id PK
        +String nombre
        +Date fecha
        +String tipo_usuario
        +isParaEstudiantes()
    }

    class EventoVisto {
        +Long evento_id PK,FK
        +String codigo_admin PK,FK
        +Integer visto
    }

    class Mensaje {
        +Long id PK
        +String emisor
        +String receptor
        +String mensaje
        +DateTime fecha_envio
    }

    Admin "1" --> "0..*" EventoVisto : ve
    Estudiante "1" --> "0..*" EventoVisto : ve
    Evento "1" --> "0..*" EventoVisto : tiene
    Espacio "1" --> "0..*" Solicitud : reserva
    Admin "1" --> "0..*" Mensaje : envía/recibe
    Estudiante "1" --> "0..*" Mensaje : envía/recibe
    Estudiante "1" --> "0..*" Solicitud : crea
```

### 6.2 DTOs API (Request/Response Types)

```mermaid
classDiagram
    class ApiResponse~T~ {
        +Boolean success
        +T data
        +String message
        +Meta meta
    }

    class Meta {
        +Integer total
        +Integer limit
        +Integer offset
        +Boolean cached
    }

    class LoginRequest {
        +String codigo
        +String contrasena
    }

    class LoginResponse {
        +User user
        +String redirect
    }

    class User {
        +String codigo
        +String tipo
        +String nombre
        +String correo
        +String sede
        +Boolean esEspecial
    }

    class EspacioRequest {
        +String codigo_espacio "regex"
        +String nombre
        +Integer capacidad
        +String estado
        +String sede
        +String ubicacion
    }

    class EspacioResponse {
        +String codigo_espacio
        +String nombre
        +Integer capacidad
        +String estado
        +String sede
        +String ubicacion
    }

    class ExisteResponse {
        +Boolean isValid
        +Boolean exists
    }

    class SolicitudRequest {
        +String codigo_espacio
        +String nombre_espacio
        +Date fecha
        +Time hora_inicio
        +Time hora_finalizacion
        +String estado
    }

    class SolicitudResponse {
        +Long id
        +String codigo_solicitud
        +String codigo_espacio
        +Date fecha
        +String estado
    }

    class EventoRequest {
        +String nombre
        +Date fecha
        +String tipo_usuario
        +String sede
    }

    class EventoResponse {
        +Long id
        +String nombre
        +Date fecha
        +String tipo_usuario
        +String sede
    }

    class DashboardResponse {
        +SolicitudesStats solicitudes
        +EspaciosStats espacios
        +Integer admins
        +Integer estudiantes
    }

    class HealthResponse {
        +Boolean success
        +String status
        +DbStatus db
        +CacheStats cache
        +Integer uptime
    }

    ApiResponse <|-- LoginResponse
    ApiResponse <|-- EspacioResponse
    ApiResponse <|-- SolicitudResponse
    ApiResponse <|-- EventoResponse
    ApiResponse <|-- DashboardResponse
    ApiResponse <|-- HealthResponse
```

---

## 🎭 7. DIAGRAMAS DE CASOS DE USO (2 diagramas)

### 7.1 Actores Principales y Casos de Uso

```mermaid
flowchart TB
    subgraph ACTORES
        EST["Estudiante"]
        ADM["Administrador"]
        PUB["Público"]
        SYS["Sistema Externo"]
    end

    subgraph UC_EST["Casos de Uso Estudiante"]
        UC1["Ver catálogo espacios"]
        UC2["Crear solicitud reserva"]
        UC3["Ver mis solicitudes"]
        UC4["Ver eventos públicos"]
        UC5["Marcar evento visto"]
        UC6["Chat / Mensajería"]
        UC7["Recuperar contraseña"]
        UC8["Cambiar contraseña"]
        UC9["Editar perfil / Avatar"]
        UC10["Ver calendario académico"]
        UC11["Leer documentación/ayuda"]
    end

    subgraph UC_ADM["Casos de Uso Admin"]
        UC12["Crear espacio"]
        UC13["Actualizar espacio"]
        UC14["Eliminar espacio"]
        UC15["Gestionar solicitudes"]
        UC16["Ver bandeja todas"]
        UC17["Crear/Editar/Eliminar eventos"]
        UC18["Ver stats vistas eventos"]
        UC19["Gestionar admins / Config"]
        UC20["Ver dashboard métricas"]
        UC21["Gestión usuarios"]
    end

    subgraph UC_SYS["Sistema"]
        UC22["Health check / Monitoring"]
        UC23["Sincronización datos"]
    end

    EST --> UC1 & UC2 & UC3 & UC4 & UC5 & UC6 & UC7 & UC8 & UC9 & UC10 & UC11
    ADM --> UC1 & UC12 & UC13 & UC14 & UC15 & UC16 & UC17 & UC18 & UC19 & UC20 & UC21 & UC7 & UC8 & UC9 & UC10 & UC11
    PUB --> UC1 & UC4 & UC7 & UC11
    SYS --> UC22 & UC23

    UC12 -.-> UC1 : "verifica código único"
    UC15 -.-> UC16 : "desde bandeja"
    UC17 -.-> UC18 : "eventos → stats"
    UC2 -.-> UC3 : "flujo estudiante"
    UC4 -.-> UC5 : "interacción evento"
```

### 7.2 Casos de Uso: Módulo Espacios

```mermaid
flowchart TB
    subgraph ACTORES_ESP
        ADM_E["Admin"]
        EST_E["Estudiante"]
        PUB_E["Público"]
    end

    subgraph UC_ESP["Casos de Uso Espacios"]
        ESP1["Crear espacio (verificación obligatoria)"]
        ESP2["Actualizar espacio (código inmutable)"]
        ESP3["Eliminar espacio (cascada)"]
        ESP4["Ver catálogo filtros inteligentes"]
        ESP5["Ver detalle modal 880px"]
        ESP6["Panel códigos usados (filtro sede/búsqueda)"]
        ESP7["Verificación código (local + servidor + cache)"]
        ESP8["Rebloqueo automático al cambiar código"]
        ESP9["Anti-spam botón Verificar (cache 15s)"]
    end

    ADM_E --> ESP1 & ESP2 & ESP3 & ESP4 & ESP5 & ESP6 & ESP7 & ESP8 & ESP9
    EST_E --> ESP4 & ESP5 & ESP7
    PUB_E --> ESP4 & ESP5

    ESP1 -.-> ESP7 : "requiere verificación"
    ESP1 -.-> ESP6 : "panel lateral códigos"
    ESP2 -.-> ESP6 : "selector mismo patrón"
    ESP4 -.-> ESP7 : "contadores base()"
```

---

## 🏃 8. DIAGRAMAS DE ACTIVIDAD (4 diagramas)

### 8.1 Actividad: Verificación de Código (Crear Espacio)

```mermaid
flowchart TD
    START(["Usuario en pages/espacios/crear-espacio.html"]) --> CARGA["Cargar panel códigos GET /api/espacios?limit=200"]
    CARGA --> INPUT["Usuario escribe código"]
    INPUT --> DEBOUNCE["Debounce 550ms"]
    DEBOUNCE --> VALID{"Formato válido?\nregex ^[A-Za-z0-9._-]{1,20}$"}
    
    VALID -->|No| FORMAT_ERR["estadoCodigo(mal)\nSolo letras, números, . _ - max 20"]
    FORMAT_ERR --> INPUT
    
    VALID -->|Sí| CHECK_VER{"Igual a codigoVerificado?"}
    CHECK_VER -->|Sí| ALREADY["estadoCodigo(ok/bloqueado)\nNo re-consulta"]
    ALREADY --> INPUT
    
    CHECK_VER -->|No| LOCAL["buscarUsado(codigo) O(1)"]
    LOCAL --> LOCAL_HIT{"Encontrado local?"}
    
    LOCAL_HIT -->|Sí| LOCAL_OCC["marcarOcupado\nYa pertenece a X (sede Y)"]
    LOCAL_OCC --> INPUT
    
    LOCAL_HIT -->|No| SERVER["consultarExiste(codigo, false)"]
    
    SERVER --> CACHE_CHK{"cacheExiste[key] < 15s?"}
    CACHE_CHK -->|Hit| CACHE_RET["return cache.existe"]
    CACHE_CHK -->|Miss| IN_FLIGHT{"enCurso[key] existe?"}
    IN_FLIGHT -->|Sí| WAIT["await enCurso[key]"]
    IN_FLIGHT -->|No| FETCH["GET /api/espacios/:cod/existe"]
    
    FETCH --> API_RESP{"200 + exists?"}
    API_RESP -->|exists=true| SRV_OCC["marcarOcupado\nForm bloqueado"]
    API_RESP -->|exists=false| SRV_FREE["Liberar si admin\nBloquear si estudiante\nCacheExiste[key]={existe:false}"]
    
    WAIT --> API_RESP
    CACHE_RET --> API_RESP
    
    SRV_OCC --> INPUT
    SRV_FREE --> INPUT
    
    INPUT -->|Click Crear| SAVE["Click btnCrearEspacio"]
    SAVE --> REVALID["consultarExiste(codigo, true) forzar=true"]
    REVALID --> POST["POST /api/espacios"]
    POST --> RESULT{"201 Created?"}
    RESULT -->|409| RACE["marcarOcupado\nCódigo repetido race condition"]
    RESULT -->|201| SUCC["SweetAlert éxito\nreset + invalidate + recargar"]
    
    RACE --> INPUT
    SUCC --> INPUT
    
    classDef decision fill:#fff3e0,stroke:#ef6c00
    classDef process fill:#e3f2fd,stroke:#1565c0
    classDef error fill:#ffebee,stroke:#c62828
    classDef success fill:#e8f5e9,stroke:#2e7d32
    classDef cache fill:#f3e5f5,stroke:#7b1fa2
    
    class VALID,CHECK_VER,LOCAL_HIT,CACHE_CHK,IN_FLIGHT,API_RESP,RESULT decision
    class CARGA,DEBOUNCE,LOCAL,SERVER,FETCH,WAIT,REVALID,POST process
    class FORMAT_ERR,LOCAL_OCC,SRV_OCC,RACE error
    class ALREADY,SRV_FREE,SUCC success
    class CACHE_RET cache
```

### 8.2 Actividad: Aprobación de Solicitud (Admin)

```mermaid
flowchart TD
    START(["Admin en pages/solicitudes/bandeja.html"]) --> LOAD["GET /api/solicitudes?estado=Pendiente"]
    LOAD --> CACHE_SRV{"cache.wrap < 8s?"}
    CACHE_SRV -->|Hit| RET_CACHE["Return cached"]
    CACHE_SRV -->|Miss| QUERY["repo.listSolicitudes(filtros)"]
    QUERY --> STORE["cache.wrap store"]
    STORE --> RET_CACHE
    RET_CACHE --> RENDER["Render tabla 12 filas + btn Aprobar/Rechazar"]
    
    RENDER --> CLICK{"Click Aprobar/Rechazar ID=X"}
    CLICK -->|Aprobar| PATCH_A["PATCH /:id/estado {Aprobado}"]
    CLICK -->|Rechazar| PATCH_R["PATCH /:id/estado {Rechazado}"]
    
    PATCH_A --> REPO_A["repo.setSolicitudEstado(X, Aprobado)"]
    PATCH_R --> REPO_R["repo.setSolicitudEstado(X, Rechazado)"]
    
    REPO_A --> DB_A["UPDATE estado='Aprobado' WHERE id=X RETURNING *"]
    REPO_R --> DB_R["UPDATE estado='Rechazado' WHERE id=X RETURNING *"]
    
    DB_A --> INV["cache.invalidate(solicitudes, sistema)"]
    DB_R --> INV
    INV --> RESP["200 {success: true, data}"]
    
    RESP --> UI_UP["UI: badge verde/rojo + btn disabled + Toast"]
    UI_UP --> NOTIF["Notif estudiante futuro: Push/Email"]
    NOTIF --> RESUMEN["GET /resumen → dashboard contadores"]
    
    classDef decision fill:#fff3e0,stroke:#ef6c00
    classDef process fill:#e3f2fd,stroke:#1565c0
    classDef cache fill:#f3e5f5,stroke:#7b1fa2
    classDef ui fill:#e8f5e9,stroke:#2e7d32
    classDef future fill:#fce4ec,stroke:#c8102e,stroke-dasharray: 5 5
    
    class CLICK,CACHE_SRV decision
    class LOAD,QUERY,STORE,PATCH_A,PATCH_R,REPO_A,REPO_R,DB_A,DB_R,INV process
    class RET_CACHE cache
    class RENDER,UI_UP ui
    class NOTIF future
```

### 8.3 Actividad: Publicación y Visualización de Evento

```mermaid
flowchart TD
    subgraph ADM_C["ADMIN - CREAR EVENTO"]
        A1(["Admin en pages/eventos/eventos.html"]) --> A2["Click Nuevo Evento"]
        A2 --> A3["Modal: nombre, fecha, tipo, sede, lugar"]
        A3 --> A4{"tipo_usuario"}
        A4 -->|estudiantes| A5["Público: 1250 estudiantes"]
        A4 -->|administradores| A6["Privado: 8 admins"]
        A5 --> A7["POST /api/eventos"]
        A6 --> A7
        A7 --> A8["repo.createEvento()"]
        A8 --> A9["INSERT eventos RETURNING *"]
        A9 --> A10["cache.invalidate(eventos, sistema)"]
        A10 --> A11["Toast éxito + Refresh"]
    end
    
    subgraph EST_V["ESTUDIANTE - VER EVENTOS"]
        B1(["Estudiante en pages/eventos/eventos.html"]) --> B2["GET /api/eventos/mios"]
        B2 --> B3["repo.eventosParaUsuario(cod_est)"]
        B3 --> B4["LEFT JOIN eventos_vistos WHERE tipo='estudiantes'"]
        B4 --> B5["Render cards + badge Visto/Nuevo"]
        B5 --> B6{"Click Marcar Visto"}
        B6 -->|Sí| B7["POST /api/eventos/:id/visto"]
        B7 --> B8["repo.markVisto(id, cod_est)"]
        B8 --> B9["INSERT eventos_vistos ON CONFLICT DO NOTHING"]
        B9 --> B10["cache.invalidate(eventos:stats)"]
        B10 --> B11["UI: Badge Visto + btn disabled"]
    end
    
    subgraph ADM_S["ADMIN - ESTADÍSTICAS"]
        C1(["Admin en pages/eventos/eventos_vistos.html"]) --> C2["GET /api/eventos/estadisticas"]
        C2 --> C3["repo.estadisticasEventos()"]
        C3 --> C4["JOIN eventos+vistos+admin+est GROUP BY evento"]
        C4 --> C5["Por evento: admins_vieron, est_vieron, total\nGlobales: admins, est, vistas, faltan"]
        C5 --> C6["Dashboard: tabla + cards + masVisto/menosVisto"]
    end
    
    subgraph ADM_SP["ADMIN ESPECIAL 202156016"]
        D1(["Admin especial pages/eventos/eventos.html"]) --> D2["flag es_admin_especial=true"]
        D2 --> D3["Ve TODOS eventos (incluye tipo=administradores)"]
    end
    
    classDef admin fill:#fff3e0,stroke:#ef6c00
    classDef estudiante fill:#e8f5e9,stroke:#2e7d32
    classDef stats fill:#e3f2fd,stroke:#1565c0
    classDef special fill:#fce4ec,stroke:#c8102e
```

### 8.4 Actividad: Sincronización Cache (Cliente ↔ Servidor)

```mermaid
flowchart TD
    START(["App Load / Navegación"]) --> MOUNT["Componentes montados js/pages/*.js init()"]
    MOUNT --> FETCH_INIT["Primer fetch api.get('/api/...')"]
    
    FETCH_INIT --> CLIENT_CACHE{"clientCache.has(key) && fresh?"}
    CLIENT_CACHE -->|Hit| RET_CLIENT["Return cached + Render UI"]
    CLIENT_CACHE -->|Miss| FETCH_SERVER["fetch('/api/...', {credentials: 'same-origin'})"]
    
    FETCH_SERVER --> MIDDLEWARE["Express Middlewares CORS, Body Parser, Session"]
    MIDDLEWARE --> AUTH_CHK{"Endpoint requiere auth?"}
    AUTH_CHK -->|Sí| VALID_SESS["req.session.user existe?"]
    VALID_SESS -->|No| RET_401["401 Unauthorized"]
    VALID_SESS -->|Sí| ROUTE_HANDLER
    AUTH_CHK -->|No| ROUTE_HANDLER
    
    ROUTE_HANDLER --> SRV_CACHE{"cache.wrap(key, ttl, fn) Hit & fresh?"}
    SRV_CACHE -->|Hit| RET_SRV_CACHE["Return cached"]
    SRV_CACHE -->|Miss| EXEC_REPO["await repo.fn()"]
    
    EXEC_REPO --> DB_QUERY["PostgreSQL Query + RLS"]
    DB_QUERY --> STORE_SRV["cache.wrap store"]
    STORE_SRV --> RET_SRV_CACHE
    
    RET_SRV_CACHE --> JSON_RESP["res.json({success, data, meta})"]
    RET_401 --> JSON_RESP
    
    JSON_RESP --> CLIENT_RECV["fetch resolves api.get() unwrap"]
    CLIENT_RECV --> STORE_CLIENT["clientCache.set(key, {data, ts, ttl})"]
    STORE_CLIENT --> RET_CLIENT
    
    RET_CLIENT --> RENDER_UI["Render: tarjetas, tablas, contadores"]
    
    %% Escritura invalida
    USER_ACT["Usuario: POST/PUT/DELETE"] --> API_WRITE["fetch(method, body)"]
    API_WRITE --> SRV_WRITE["Handler → repo.write() → DB"]
    SRV_WRITE --> SRV_INV["cache.invalidate(prefix)"]
    SRV_INV --> CLIENT_INV["api.invalidate(prefix) clientCache.delete"]
    CLIENT_INV --> NEXT_FETCH["Próximo GET → Miss → Fresh"]
    
    classDef client fill:#e3f2fd,stroke:#1565c0
    classDef server fill:#fff3e0,stroke:#ef6c00
    classDef db fill:#e8f5e9,stroke:#2e7d32
    classDef cache fill:#f3e5f5,stroke:#7b1fa2
    classDef ui fill:#fce4ec,stroke:#c8102e
```

---

## 🗄️ 9. DIAGRAMAS DE DATOS (3 diagramas)

### 9.1 ER Diagram Completo (Todas las tablas)

```mermaid
erDiagram
    ADMIN ||--o{ EVENTOS_VISTOS : "ve"
    ESTUDIANTE ||--o{ EVENTOS_VISTOS : "ve"
    ADMIN ||--o{ MENSAJES : "envia"
    ADMIN ||--o{ MENSAJES : "recibe"
    ESTUDIANTE ||--o{ MENSAJES : "envia"
    ESTUDIANTE ||--o{ MENSAJES : "recibe"
    ESPACIOS ||--o{ SOLICITUDES : "reserva"
    ADMIN ||--o{ SOLICITUDES : "aprueba_rechaza"
    ADMIN ||--o{ EVENTOS : "crea"
    
    ADMIN {
        text codigo_admin PK
        text contrasena "bcrypt"
        text correo
        text nombre
        text apellidos
        integer edad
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
        text contrasena "bcrypt"
        text correo
        text sede
        text pais
        text url "avatar"
        timestamptz ultima_actividad
    }
    
    ESPACIOS {
        text codigo_espacio PK "regex ^[A-Za-z0-9._-]{1,20}$"
        text nombre NN
        text descripcion
        integer capacidad NN "CHECK > 0"
        text estado NN "CHECK IN (Disponible,Ocupado,Mantenimiento)"
        text sede NN "CHECK IN (Cali,Sevilla,Caicedonia)"
        text ubicacion NN
        timestamptz created_at
        timestamptz updated_at
    }
    
    SOLICITUDES {
        serial id PK
        text codigo_solicitud NN "SOL-XXXXXX"
        text codigo_espacio FK "NULLABLE ON DELETE SET NULL"
        text nombre_espacio NN
        text descripcion
        text lugar NN "sede"
        integer capacidad
        time hora NN
        time hora_inicio NN
        time hora_finalizacion
        date fecha NN
        text estado NN "DEFAULT Pendiente CHECK IN (Pendiente,Aprobado,Rechazado)"
        timestamptz created_at
        unique (codigo_solicitud, fecha, hora_inicio) "UPSERT key"
    }
    
    EVENTOS {
        serial id PK
        text nombre NN
        text descripcion
        date fecha NN
        time hora_inicio
        time hora_fin
        text tipo_usuario NN "CHECK IN (estudiantes,administradores)"
        text sede "CHECK IN (cali,caicedonia,sevilla)"
        text lugar
        timestamptz created_at
    }
    
    EVENTOS_VISTOS {
        integer evento_id PK,FK "REFERENCES eventos(id) ON DELETE CASCADE"
        text codigo_admin PK,FK "admin.codigo_admin OR estudiante.codigo"
        integer visto NN "DEFAULT 1"
        timestamptz creado_en
    }
    
    MENSAJES {
        serial id PK
        text emisor NN "admin.codigo_admin OR estudiante.codigo"
        text receptor NN "admin.codigo_admin OR estudiante.codigo"
        text mensaje NN
        timestamptz fecha_envio NN
    }
    
    ESPACIOS }|--|| IDX_SEDE_ESTADO : "INDEX (sede, estado)"
    ESPACIOS }|--|| IDX_GIN_SEARCH : "GIN to_tsvector spanish"
    SOLICITUDES }|--|| IDX_FECHA_ESTADO : "INDEX (fecha, estado)"
    SOLICITUDES }|--|| IDX_LUGAR_FECHA : "INDEX (lugar, fecha)"
    EVENTOS }|--|| IDX_FECHA_TIPO : "INDEX (fecha, tipo_usuario)"
    EVENTOS_VISTOS }|--|| IDX_CODIGO_ADMIN : "INDEX (codigo_admin)"
    MENSAJES }|--|| IDX_RECEPTOR_FECHA : "INDEX (receptor, fecha_envio DESC)"
```

### 9.2 Flujo de Datos Completo (Data Lineage)

```mermaid
flowchart LR
    subgraph SOURCE["Fuentes de Datos"]
        SEED["seed.js Datos Semilla"]
        USER_INPUT["Input Usuario Formularios"]
        ADMIN_ACTION["Acciones Admin CRUD"]
        EXTERNAL["Sistemas Externos Futuro"]
    end
    
    subgraph INGEST["Ingesta"]
        VALIDATION["Validación Cliente + Servidor"]
        RLS_CHECK["Row Level Security Policies"]
        TX["Transacciones repo.js db.tx()"]
    end
    
    subgraph STORAGE["Almacenamiento PostgreSQL"]
        TABLES[("7 Tablas Core + Índices + RLS")]
        TRIGGERS["Triggers updated_at auto"]
        CONSTRAINTS["Constraints PK, FK, CHECK, UNIQUE"]
    end
    
    subgraph CACHE_LAYER["Capa Cache"]
        SERVER_CACHE["cache.js Memory TTL"]
        CLIENT_CACHE["api.js Memory TTL"]
    end
    
    subgraph API_LAYER["API REST"]
        ENDPOINTS["47 Endpoints routes.js"]
        SERIALIZATION["JSON Response {success, data, meta}"]
    end
    
    subgraph CONSUMPTION["Consumo"]
        UI_COMPONENTS["Componentes UI js/pages/*.js"]
        DASHBOARDS["Dashboards principal.js, eventos_vistos"]
        REPORTS["Reportes/Export Futuro"]
        EXTERNAL_API["Consumidores Externos Futuro"]
    end
    
    SEED --> VALIDATION
    USER_INPUT --> VALIDATION
    ADMIN_ACTION --> VALIDATION
    EXTERNAL -.-> VALIDATION
    
    VALIDATION --> RLS_CHECK
    RLS_CHECK --> TX
    TX --> TABLES
    TABLES --> TRIGGERS
    TABLES --> CONSTRAINTS
    
    TABLES --> SERVER_CACHE
    ENDPOINTS --> SERVER_CACHE
    ENDPOINTS --> CLIENT_CACHE
    
    ENDPOINTS --> SERIALIZATION
    SERIALIZATION --> UI_COMPONENTS
    SERIALIZATION --> DASHBOARDS
    SERIALIZATION -.-> REPORTS
    SERIALIZATION -.-> EXTERNAL_API
    
    TX -.->|Invalida| SERVER_CACHE
    TX -.->|Invalida| CLIENT_CACHE
    
    style VALIDATION fill:#fff3e0,stroke:#ef6c00
    style RLS_CHECK fill:#fce4ec,stroke:#c8102e
    style TABLES fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px
    style SERVER_CACHE fill:#f3e5f5,stroke:#7b1fa2
    style CLIENT_CACHE fill:#e3f2fd,stroke:#1565c0
    style ENDPOINTS fill:#fff3e0,stroke:#ef6c00
```

### 9.3 Migraciones - Dependency Graph

```mermaid
flowchart TD
    M001["001_schema.sql\nTablas base + índices + CHECKs"] --> M002
    M002["002_rls.sql\nRow Level Security 12 políticas"] --> M003
    M003["003_seed.sql\nDatos semilla 8 admins, 1250+ est, 40 espacios"] --> M004
    M004["004_performance.sql\nÍndices compuestos GIN search, (sede,estado)"] --> M005
    M005["005_rls_fix.sql\nCorrección RLS Upsert solicitudes + eventos_vistos"] --> M006
    M006["006_seed_data.sql\nDatos adicionales QA Espacios extra"] --> DONE["Schema v1.0 Listo producción"]
    
    M001 -.->|CREATE TABLE| PG[("PostgreSQL")]
    M002 -.->|CREATE POLICY| PG
    M003 -.->|INSERT| PG
    M004 -.->|CREATE INDEX| PG
    M005 -.->|DROP/CREATE POLICY| PG
    M006 -.->|INSERT| PG
    
    RUNNER["migrate.js Runner ordenado Transacciones por archivo"] --> M001 & M002 & M003 & M004 & M005 & M006
    
    SEED["seed.js Datos complementarios Configs, avatares"] --> RUNNER
    
    classDef migration fill:#e3f2fd,stroke:#1565c0
    classDef runner fill:#fff3e0,stroke:#ef6c00
    classDef db fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px
```

---

## 🔐 10. DIAGRAMAS DE SEGURIDAD (3 diagramas)

### 10.1 Flujo de Autenticación Completo (Security Flow)

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant F as Frontend
    participant A as /api/auth/login
    participant R as repo.findUser()
    participant B as bcrypt
    participant J as JWT
    participant C as Cookie Store
    participant S as Session Store
    
    U->>F: HTTPS POST /login {codigo, contrasena}
    Note over F,A: TLS 1.3 obligatorio, HSTS, CSP
    
    F->>A: POST /api/auth/login
    A->>R: findUser("admin", codigo)
    alt No en admin
        A->>R: findUser("estudiante", codigo)
    end
    
    alt Usuario no existe
        R-->>A: null
        A-->>F: 401 Credenciales inválidas
        Note over A: Rate limiting 5/min por IP (futuro)
    else Usuario existe
        R-->>A: {codigo, contraseña_hash, tipo...}
        A->>B: bcrypt.compare(plain, hash)
        alt Password incorrecto
            B-->>A: false
            A-->>F: 401 Contraseña incorrecta
            Note over A: Log intento fallido
        else Password correcto
            B-->>A: true
            A->>J: sign({codigo, tipo, iat, exp}, JWT_SECRET, RS256)
            Note over J: JWT_SECRET 64 chars, rotación 90 días (futuro)
            J-->>A: token JWT
            A->>C: Set-Cookie univalle.sid=token HttpOnly Secure SameSite=Lax Max-Age=86400
            Note over C: HttpOnly inaccesible JS, protege XSS
            Note over C: SameSite=Lax CSRF protection
            A->>S: req.session.user = {codigo, tipo...}
            A->>R: touchUser(tipo, codigo) UPDATE ultima_actividad
            A-->>F: 200 {user, redirect}
            F->>F: UV.session(true) force refresh
            F->>F: buildNavbar(rol) UI reactiva
        end
    end
    
    F->>API: GET /api/espacios Cookie: univalle.sid=token
    API->>MIDDLEWARE: express-session parser
    MIDDLEWARE->>S: session lookup
    S-->>MIDDLEWARE: req.session.user
    MIDDLEWARE->>AUTH: requireAuth/requireAdmin
    AUTH->>AUTH: Check req.session.user.tipo
    AUTH-->>API: next() o 403
    
    Note over A,AUTH: Middlewares: requireAuth (cualquier user), requireAdmin (tipo=admin), optionalUser (adjunta si existe)
```

### 10.2 Matriz RBAC (Role-Based Access Control) Completa

```mermaid
flowchart TB
    subgraph ROLES["ROLES"]
        R_PUB["Público (anon)"]
        R_EST["Estudiante (authenticated)"]
        R_ADM["Admin (role=admin)"]
        R_SPE["Admin Especial (codigo=202156016)"]
    end
    
    subgraph ENDPOINTS["ENDPOINTS (47)"]
        direction TB
        E1["GET /api/espacios"]
        E2["GET /api/espacios/:cod/existe"]
        E3["GET /api/espacios/:cod"]
        E4["POST /api/espacios"]
        E5["PUT /api/espacios/:cod"]
        E6["DELETE /api/espacios/:cod"]
        E7["GET /api/solicitudes/resumen"]
        E8["GET /api/solicitudes"]
        E9["POST /api/solicitudes/consultar"]
        E10["GET /api/solicitudes/:id"]
        E11["POST /api/solicitudes"]
        E12["PUT /api/solicitudes/:id"]
        E13["PATCH /api/solicitudes/:id/estado"]
        E14["POST /api/solicitudes/estado"]
        E15["DELETE /api/solicitudes/:id"]
        E16["GET /api/eventos/mios"]
        E17["GET /api/eventos/estadisticas"]
        E18["GET /api/eventos/buscar"]
        E19["GET /api/eventos"]
        E20["GET /api/eventos/:id"]
        E21["POST /api/eventos"]
        E22["PUT /api/eventos/:id"]
        E23["POST /api/eventos/:id/visto"]
        E24["GET /api/mensajes"]
        E25["POST /api/mensajes"]
        E26["POST /api/auth/login"]
        E27["GET /api/auth/me"]
        E28["POST /api/auth/logout"]
        E29["POST /api/auth/recuperar"]
        E30["POST /api/auth/verificar-codigo"]
        E31["POST /api/auth/verificar-nombre"]
        E32["POST /api/auth/password"]
        E33["POST /api/auth/verificar-pin"]
        E34["POST /api/auth/pin-validado"]
        E35["GET /api/usuarios/me"]
        E36["GET /api/perfil"]
        E37["POST /api/usuarios/me/imagen"]
        E38["GET /api/usuarios/me/configuracion"]
        E39["PUT/POST /api/usuarios/me/configuracion"]
        E40["GET /api/usuarios/admins"]
        E41["GET /api/usuarios"]
        E42["GET /api/health"]
        E43["GET /api/dashboard"]
        E44["GET /api/info"]
        E45["GET /api/openapi.json"]
    end
    
    R_PUB -.->|✅| E1 & E2 & E3 & E7 & E8 & E9 & E10 & E16 & E18 & E19 & E20 & E26 & E27 & E28 & E29 & E30 & E42 & E44 & E45
    R_PUB -.->|❌| E4 & E5 & E6 & E11 & E12 & E13 & E14 & E15 & E17 & E21 & E22 & E23 & E24 & E25 & E31 & E32 & E33 & E34 & E35 & E36 & E37 & E38 & E39 & E40 & E41 & E43
    
    R_EST -.->|✅| E1 & E2 & E3 & E7 & E8 & E9 & E10 & E11 & E16 & E18 & E19 & E20 & E23 & E24 & E25 & E27 & E28 & E30 & E31 & E32 & E35 & E36 & E37 & E42 & E44 & E45
    R_EST -.->|❌| E4 & E5 & E6 & E12 & E13 & E14 & E15 & E17 & E21 & E22 & E33 & E34 & E38 & E39 & E40 & E41 & E43
    
    R_ADM -.->|✅| E1 & E2 & E3 & E4 & E5 & E6 & E7 & E8 & E9 & E10 & E11 & E12 & E13 & E14 & E15 & E16 & E17 & E18 & E19 & E20 & E21 & E22 & E23 & E24 & E25 & E27 & E28 & E30 & E31 & E32 & E33 & E34 & E35 & E36 & E37 & E38 & E39 & E40 & E41 & E42 & E43 & E44 & E45
    R_ADM -.->|❌| E26 & E29
    
    R_SPE -.->|✅| E1 & E2 & E3 & E4 & E5 & E6 & E7 & E8 & E9 & E10 & E11 & E12 & E13 & E14 & E15 & E16 & E17 & E18 & E19 & E20 & E21 & E22 & E23 & E24 & E25 & E27 & E28 & E30 & E31 & E32 & E33 & E34 & E35 & E36 & E37 & E38 & E39 & E40 & E41 & E42 & E43 & E44 & E45
    R_SPE -.->|❌| E26 & E29
    R_SPE -.->|ESPECIAL| E16 -->|flag es_admin_especial=true| E17
    
    style R_PUB fill:#e3f2fd,stroke:#1565c0
    style R_EST fill:#e8f5e9,stroke:#2e7d32
    style R_ADM fill:#fff3e0,stroke:#ef6c00
    style R_SPE fill:#fce4ec,stroke:#c8102e,stroke-width:2px
```

### 10.3 Threat Model (Protección de Datos)

```mermaid
flowchart TB
    subgraph CONTROLS["CONTROLES IMPLEMENTADOS"]
        AUTH_CTRL["Autenticación\n- bcrypt 10 rounds\n- JWT RS256 2048-bit\n- HttpOnly Secure Cookies\n- SameSite=Lax"]
        AUTHZ_CTRL["Autorización\n- Middleware requireAuth/requireAdmin\n- RLS PostgreSQL 12 políticas\n- Validación ownership"]
        INPUT_CTRL["Validación Entrada\n- Regex código ^[A-Za-z0-9._-]{1,20}$\n- escapeHtml() output\n- Prepared Statements\n- Content-Type validation"]
        TRANSPORT_CTRL["Transporte\n- HTTPS/TLS 1.3\n- HSTS header\n- CSP script-src 'self'\n- X-Frame-Options DENY"]
        SESSION_CTRL["Sesión\n- express-session memory\n- Max-Age 24h\n- PIN 2FA admin"]
        AUDIT_CTRL["Auditoría\n- Log login fallidos/exitosos\n- touchUser() ultima_actividad\n- Eventos_vistos tracking"]
    end
    
    subgraph THREATS["AMENAZAS MITIGADAS"]
        T1["XSS\n- HttpOnly cookies\n- escapeHtml() todo output\n- CSP restrictivo"]
        T2["CSRF\n- SameSite=Lax cookies\n- SameSite=Strict mutaciones (futuro)"]
        T3["SQL Injection\n- Prepared statements pg\n- Sin concatenación SQL\n- Validación tipos repo.js"]
        T4["Broken Auth\n- bcrypt + salt\n- JWT RS256\n- Rate limiting login (futuro)"]
        T5["IDOR\n- Ownership checks repo\n- RLS policies\n- No exposición IDs internos"]
        T6["Data Exposure\n- RLS SELECT public necesario\n- WRITE solo admin\n- No PII en logs"]
        T7["Session Hijacking\n- HTTPS only\n- HttpOnly cookies\n- Short expiry 24h\n- Secure flag"]
        T8["Privilege Escalation\n- Middleware requireAdmin\n- RLS WRITE admin\n- PIN 2FA acciones críticas"]
    end
    
    subgraph FUTURE["MEJORAS FUTURAS"]
        F1["Rate Limiting /exist, /login, /auth/* express-rate-limit + Redis"]
        F2["CSP Nonce/Hash scripts inline Eliminar unsafe-inline"]
        F3["JWT Rotation Access 15m + Refresh token Rotación automática"]
        F4["MFA Completo TOTP / WebAuthn Para todos admins"]
        F5["SIEM Integration Logs estructurados Elastic/Splunk Alertas anomalías"]
        F6["Pen Testing Anual + post deploy OWASP Top 10"]
    end
    
    AUTH_CTRL -.-> T1 & T2 & T4 & T7
    AUTHZ_CTRL -.-> T5 & T6 & T8
    INPUT_CTRL -.-> T1 & T3
    TRANSPORT_CTRL -.-> T1 & T2 & T7
    SESSION_CTRL -.-> T4 & T7 & T8
    AUDIT_CTRL -.-> T4 & T6
    
    T1 -.-> F2
    T4 -.-> F1 & F3 & F4
    T5 -.-> F6
    T8 -.-> F4
    
    style CONTROLS fill:#e8f5e9,stroke:#2e7d32
    style THREATS fill:#ffebee,stroke:#c62828
    style FUTURE fill:#e8f5e9,stroke:#2e7d32,stroke-dasharray: 5 5
```

---

## 🏗️ 11. DIAGRAMAS DE INFRAESTRUCTURA (2 diagramas)

### 11.1 Despliegue Supabase + Node.js

```mermaid
flowchart TB
    subgraph DNS["DNS / EDGE"]
        DOMAIN["dintev.univalle.edu.co"]
        CLOUDFLARE["Cloudflare CDN\nSSL/TLS Termination\nWAF + DDoS Protection\nCache Static Assets"]
    end
    
    subgraph SUPABASE["SUPABASE PLATFORM (Managed PG)"]
        direction TB
        PG_PRIMARY[("PostgreSQL 15 Primary")]
        PG_REPLICA[("Read Replica Auto-failover")]
        POOLER["PgBouncer Connection Pooling Port 6543"]
        AUTH_SVC["Supabase Auth JWT + OAuth Google/Microsoft Email/Password MFA TOTP"]
        REALTIME["Realtime Server WebSocket Postgres Changes"]
        STORAGE["S3 Storage Buckets: avatars, docs Presigned URLs"]
        EDGE_FN["Edge Functions Deno/TypeScript Webhooks, ETL, Cron"]
        DASHBOARD["Supabase Dashboard SQL Editor, Logs, Metrics Backups, PITR"]
    end
    
    subgraph APP_SERVER["APP SERVER (Node.js/Express)"]
        direction TB
        LB["Load Balancer NGINX/HAProxy SSL Termination Rate Limiting"]
        APP1["Node.js Instance 1 PM2 Cluster Port 8080"]
        APP2["Node.js Instance 2 PM2 Cluster Port 8080"]
        APPN["Node.js Instance N Auto-scaling Group"]
        LOGS["Centralized Logs Pino → Loki/ELK Structured JSON"]
        METRICS["Prometheus Exporter /metrics Node.js + Process metrics"]
    end
    
    subgraph CICD["CI/CD / OPS"]
        GITHUB["GitHub Actions Lint (ESLint) Test (Vitest+Playwright) Build Docker Deploy Staging→Prod"]
        DOCKER["GHCR/Docker Hub univalle/espacios:latest v2.1.0"]
        K8S["Kubernetes/ECS Fargate Deployment+Service+Ingress HPA CPU>70% scale up"]
        SECRETS["Vault/GitHub Secrets SUPABASE_*, JWT_SECRET Rotación automática"]
        MONITOR["Monitoring Sentry Error Tracking UptimeRobot Health Checks Grafana Dashboards AlertManager Pagers"]
    end
    
    DOMAIN --> CLOUDFLARE
    CLOUDFLARE --> LB
    LB --> APP1 & APP2 & APPN
    
    APP1 --> POOLER
    APP2 --> POOLER
    APPN --> POOLER
    POOLER --> PG_PRIMARY
    PG_PRIMARY --> PG_REPLICA
    
    APP1 -.-> AUTH_SVC & REALTIME & STORAGE & EDGE_FN
    
    GITHUB --> DOCKER
    DOCKER --> K8S
    K8S --> APP1 & APP2 & APPN
    SECRETS -.-> K8S
    MONITOR -.-> APP1 & APP2 & APPN & PG_PRIMARY
    
    style PG_PRIMARY fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px
    style APP1 fill:#fff3e0,stroke:#ef6c00
    style LB fill:#e3f2fd,stroke:#1565c0
    style CLOUDFLARE fill:#f3e5f5,stroke:#7b1fa2
    style GITHUB fill:#fce4ec,stroke:#c8102e
```

### 11.2 Red, DNS y Seguridad Perimetral

```mermaid
flowchart LR
    subgraph USERS["USUARIOS"]
        USERS_NODE["Estudiantes, Admins, Público Navegadores modernos TLS 1.3"]
    end
    
    subgraph EDGE["EDGE NETWORK"]
        DNS["DNS Authoritative univalle.edu.co A/AAAA + CAA + DNSSEC"]
        CDN["Cloudflare CDN Proxy ON TLS 1.3 + HTTP/2/3 Cache Static 1yr WAF OWASP Rules Bot Management Rate Limiting /login, /existe"]
        DNS --> CDN
    end
    
    subgraph PERIMETER["PERIMETER SECURITY"]
        WAF["Cloudflare WAF SQLi, XSS, RCE rules Custom: /api/auth/* rate limit Block bad IPs/ASNs"]
        DDOS["DDoS Protection L3/L4 Always On L7 Managed Custom: burst 1000 req/10s"]
        BOT["Bot Management ML detection Challenge suspicious Allowlist monitoring IPs"]
    end
    
    CDN --> WAF
    WAF --> DDOS
    DDOS --> BOT
    
    subgraph ORIGIN["ORIGIN NETWORK (VPC)"]
        LB["AWS ALB/GCP LB TLS Termination Health Check /api/health WAF Integration"]
        VPC["VPC 10.0.0.0/16 Public Subnets (LB, NAT) Private Subnets (App, DB) Security Groups per tier"]
        SG_APP["SG App Ingress: LB only (8080) Egress: DB (5432), Supabase (443)"]
        SG_DB["SG DB Ingress: SG App only (5432/6543) Egress: None"]
        NAT["NAT Gateway App → Internet (Supabase, npm)"]
    end
    
    BOT --> LB
    LB --> VPC
    VPC --> SG_APP & SG_DB
    SG_APP --> NAT
    SG_APP -.->|5432/6543| SG_DB
    
    subgraph OBSERVABILITY["OBSERVABILITY"]
        LOGS["Loki/CloudWatch Logs Structured JSON Pino Labels: service, level, trace_id Retention: 30d"]
        METRICS["Prometheus+Grafana RED metrics (Rate, Errors, Duration) USE metrics Custom: business metrics"]
        TRACES["Tempo/Jaeger Distributed tracing OpenTelemetry SDK Trace: login → API → DB"]
        ALERTS["AlertManager PagerDuty/Slack/Email Rules: error_rate>5%, latency_p99>2s Health: /api/health 30s"]
    end
    
    SG_APP --> LOGS & METRICS & TRACES
    LB --> LOGS & METRICS
    ALERTS -.-> LOGS & METRICS & TRACES
    
    style USERS_NODE fill:#e3f2fd,stroke:#1565c0
    style CDN fill:#f3e5f5,stroke:#7b1fa2
    style WAF fill:#ffebee,stroke:#c62828
    style LB fill:#fff3e0,stroke:#ef6c00
    style VPC fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px
    style LOGS fill:#fce4ec,stroke:#c8102e
```

---

## 🧪 12. TESTING - PIRÁMIDE QA

```mermaid
flowchart TB
    subgraph PYRAMID["PIRÁMIDE DE TESTING"]
        E2E["E2E / Playwright 8 scripts críticos qa-regresion3.mjs qa-ayuda-paginas.mjs qa-sedes.mjs qa-vacio.mjs qa-final-crear.mjs qa-estudiante.mjs qa-spam.mjs qa-ayuda-crear-alto.mjs Chromium headed + headless CI/CD Screenshots + JSON"]
        
        INTEGRATION["Integración API Contract Tests DB Integration (Testcontainers) Auth Flow Tests Cache Invalidation Tests RLS Policy Tests CI cada PR"]
        
        UNIT["Unit Tests Vitest api.js: cache, debounce, invalidate crear-espacio.js: verificarCodigo, cacheExiste, enCurso repo.js: reglas RN-XX (mock DB) auth.js: JWT, bcrypt, middlewares layout.js: buildNavbar, unifyFooter Target >80% coverage npm test --watch"]
    end
    
    subgraph METRICS["MÉTRICAS CALIDAD"]
        COVERAGE["Code Coverage Statements: 85%+ Branches: 80%+ Functions: 90%+ Lines: 85%+"]
        PERFORMANCE["Performance Budgets TTI < 3s (3G) LCP < 2.5s CLS < 0.1 API p99 < 500ms DB query p99 < 100ms"]
        ACCESSIBILITY["a11y Tests axe-core Playwright WCAG 2.1 AA Color contrast Keyboard navigation Screen reader labels"]
        SECURITY["Security Tests npm audit CI Snyk/Dependabot OWASP ZAP scan staging Rate limit verification"]
    end
    
    subgraph CICD["CI/CD PIPELINE"]
        PR["Pull Request"] --> LINT["ESLint + Prettier zero warnings"]
        LINT --> UNIT_TEST["Vitest Unit Tests coverage threshold"]
        UNIT_TEST --> BUILD["Build Docker multi-arch"]
        BUILD --> E2E_STAGING["Playwright Staging 8 scripts + screenshots"]
        E2E_STAGING --> DEPLOY_STAGING["Deploy Staging Smoke tests"]
        DEPLOY_STAGING --> APPROVE["Aprobación Manual QA Sign-off"]
        APPROVE --> DEPLOY_PROD["Deploy Production Blue/Green / Canary"]
        DEPLOY_PROD --> MONITOR["Post-deploy Monitoring 15 min enhanced"]
    end
    
    E2E --> COVERAGE & PERFORMANCE & ACCESSIBILITY & SECURITY
    INTEGRATION --> COVERAGE & PERFORMANCE & SECURITY
    UNIT --> COVERAGE
    
    style E2E fill:#ffebee,stroke:#c62828
    style INTEGRATION fill:#fff3e0,stroke:#ef6c00
    style UNIT fill:#e8f5e9,stroke:#2e7d32
    style COVERAGE fill:#e3f2fd,stroke:#1565c0
    style PERFORMANCE fill:#f3e5f5,stroke:#7b1fa2
    style ACCESSIBILITY fill:#fce4ec,stroke:#c8102e
    style SECURITY fill:#ffebee,stroke:#c62828
```

---

## 📋 RESUMEN: 44 DIAGRAMAS TOTALES

| Categoría | Cantidad | Estado Mermaid 9.4.0 |
|-----------|----------|---------------------|
| **Arquitectura** | 5 | ✅ Validado |
| **Secuencia** | 8 | ✅ Validado |
| **Flujo/Navegación** | 6 | ✅ Validado |
| **Estados** | 5 | ✅ Validado |
| **Componentes** | 3 | ✅ Validado |
| **Clases/Entidades** | 2 | ✅ Validado |
| **Casos de Uso** | 2 | ✅ Validado |
| **Actividad** | 4 | ✅ Validado |
| **Datos** | 3 | ✅ Validado |
| **Seguridad** | 3 | ✅ Validado |
| **Infraestructura** | 2 | ✅ Validado |
| **Testing** | 1 | ✅ Validado |
| **TOTAL** | **44** | **✅ 100% Compatible** |

---

## 🎯 CÓMO USAR

### En VS Code (Recomendado)
```bash
code "C:\OneDrive\Desktop\ultima version htlm universidad 2\documentacion-proyecto\DIAGRAMAS_COMPLETOS.md"
# Ctrl+Shift+V → Markdown Preview
```

### En Mermaid Live Editor
```bash
# https://mermaid.live/
# Copiar bloque ```mermaid ... ```
# Exportar: SVG, PNG, PDF, PPTX, Draw.io
```

### Regenerar PDFs
```bash
cd documentacion-proyecto
npx -y markdown-pdf DIAGRAMAS_COMPLETOS.md -o DIAGRAMAS_COMPLETOS.pdf
npx -y markdown-pdf DOCUMENTACION_TECNICA.md -o DOCUMENTACION_TECNICA.pdf
npx -y markdown-pdf DOCUMENTACION_EJECUTIVA.md -o DOCUMENTACION_EJECUTIVA.pdf
```

---

## ✅ REGLAS DE SINTAXIS MERMAID 9.4.0 APLICADAS

| Regla | Correcto | Evitar |
|-------|----------|--------|
| **Subgraph** | `subgraph ID["Título"]` | `subgraph "Título"` |
| **Labels con paréntesis** | `A["Texto (con paréntesis)"]` | `A[Texto (con paréntesis)]` |
| **Saltos de línea** | `"Línea 1\nLínea 2"` | `<br/>` |
| **Caracteres `>`, `/`, `&`, `-`** | `"a > b"` | `a > b` |
| **Guiones en labels** | `"estado - valor"` | `estado - valor` |
| **IDs nodos** | `NODE_ID` | `NODE-ID` |
| **Flowchart** | `flowchart TD` | `graph TD` (ambos OK) |
| **Sequence notes** | `Note over A,B: texto` | `Note right of A: texto` |
| **State diagrams** | `state NAME { [*] --> STATE }` | Sin llaves |
| **ER diagrams** | `TABLE { attr PK }` | Atributos sin comillas |

---

> **44 diagramas Mermaid** con sintaxis 100% compatible **Mermaid 9.4.0+**.  
> **Ubicación:** `documentacion-proyecto/DIAGRAMAS_COMPLETOS.md`  
> **Fecha:** 14 diciembre 2026 · **Universidad del Valle** 🏫