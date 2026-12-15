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

## Cuentas y contraseñas

No hay usuarios, contraseñas ni datos de ejemplo en el código ni en las
migraciones. Las cuentas se crean con:

```bash
npm run user:create -- --tipo admin --codigo 202199999 \
  --correo admin@univalle.edu.co --nombre Ana --apellidos Perez --sede Cali
```

La contraseña se guarda cifrada con bcrypt en Supabase y se puede cambiar desde
la plataforma; el cambio persiste y permite iniciar sesión desde cualquier
navegador.

## Levantar el Proyecto

```powershell
cd "C:\OneDrive\Desktop\ultima version htlm universidad 2"
# 1. Copia .env.example a .env y completa DATABASE_URL y SESSION_SECRET
npm install
npm run db:migrate
npm run user:create -- --tipo admin --codigo 202199999 `
  --correo admin@univalle.edu.co --nombre Ana --apellidos Perez --sede Cali
npm start
# Abrir http://localhost:8080/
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
├── pages/espacios/espacio.html                # Entry point (3 tarjetas)
├── pages/espacios/crear-espacio.html          # Crear (admin)
├── pages/espacios/formulario.html             # Actualizar
└── pages/espacios/consulta-espacios.html      # Catálogo público
```

---
*Generado: 14 diciembre 2026*