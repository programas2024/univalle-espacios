# Documentación del Proyecto Univalle Espacios

## Contenido

| Archivo | Descripción |
|---------|-------------|
| `DOCUMENTACION_TECNICA.md` | Documentación técnica completa en Markdown |
| `DOCUMENTACION_TECNICA.pdf` | Versión PDF de la documentación (108 KB) |

## Acceso Rápido

- **Markdown** (editable, buscable): `DOCUMENTACION_TECNICA.md`
- **PDF** (para compartir/imprimir): `DOCUMENTACION_TECNICA.pdf`

## Resumen del Proyecto

Modernización de una aplicación PHP legacy a **JavaScript-only SPA** con:

- ✅ **Arquitectura modular** (`js/core`, `js/pages`, `js/modules`, `js/vendor`)
- ✅ **Datos 100% reales** desde Supabase (PostgreSQL) vía API REST
- ✅ **Diseño unificado `uv-*`** (hero blanco, botones, tarjetas, badges, modales)
- ✅ **Navbar responsive** por rol (logout / admin / estudiante)
- ✅ **Módulo Espacios** con 3 operaciones:
  - **Crear** — panel códigos usados + verificación obligatoria antes de habilitar formulario
  - **Actualizar** — selector + formulario, código solo lectura
  - **Ver todos** — catálogo con filtros sede/estado/búsqueda, contadores dinámicos
- ✅ **Ayuda contextual** por página (4 modales SweetAlert2 + logo universidad)
- ✅ **Footers** como hijos directos de `<body>` (flex column layout)
- ✅ **Mobile-first** (390px), 0 errores consola, accesibilidad básica
- ✅ **Pruebas de regresión** automatizadas con Playwright (8 scripts QA)

## Credenciales de Prueba

| Rol | Código | Contraseña |
|-----|--------|------------|
| Admin | `202156016` | `Univalle2024!` |
| Estudiante | `202100001` | `Univalle2024!` |

## Levantar el Proyecto

```powershell
cd "C:\OneDrive\Desktop\ultima version htlm universidad 2"
$env:SUPABASE_URL="https://<project>.supabase.co"
$env:SUPABASE_ANON_KEY="<anon-key>"
$env:SUPABASE_SERVICE_ROLE_KEY="<service-role>"
$env:JWT_SECRET="<clave-larga>"
$env:SESSION_COOKIE_NAME="uv_session"
$env:PORT=8080
npm install
$env:NODE_TLS_REJECT_UNAUTHORIZED="0"
Start-Process -FilePath "node" -ArgumentList "server/index.js" -WorkingDirectory "." -WindowStyle Hidden
# Abrir http://localhost:8080/espacio.html
```

## Estructura Clave

```
├── css/app.css                 # Sistema uv-* completo
├── js/core/api.js              # Cliente API con cache
├── js/core/layout.js           # Navbar + footer unificados
├── js/modules/espacios-ayuda.js # Ayuda 4 páginas (data-ayuda)
├── js/pages/crear-espacio.js   # Verificación código + spam protection
├── js/pages/consulta-espacios.js # Filtros sede/estado/búsqueda
├── js/pages/codigos.js         # Actualizar espacio
├── server/routes.js            # Endpoints /api/espacios, /api/auth
├── supabase/migrations/        # 6 migraciones SQL
├── espacio.html                # Entry point (3 tarjetas)
├── crear-espacio.html          # Crear (admin)
├── formulario.html             # Actualizar
└── consulta-espacios.html      # Catálogo público
```

---
*Generado: 14 diciembre 2026*