# Univalle Espacios

Plataforma web de administración de espacios, solicitudes y eventos de la
Universidad del Valle (sedes Cali, Sevilla y Caicedonia).

La versión 2 es **JavaScript de punta a punta**: no queda ningún archivo `.php`.
El backend es **Node.js + Express** sobre **PostgreSQL (Supabase)**, el frontend
consume la API REST `/api`, y todas las páginas comparten una navegación y un
diseño unificados.

---

## Características

- **API REST en Node.js/Express** con sesiones por cookie, caché en memoria y
  paginación. No hay endpoints PHP.
- **Sin modo demo**: la aplicación solo arranca con una base de datos real
  configurada. Si falta la conexión, el servidor lo reporta en `/api/health`.
- **Diseño unificado y responsive**: barra de navegación, pie de página,
  botones, tarjetas, formularios y tablas compartidos (`css/app.css` +
  `js/core/layout.js`) en todas las páginas, adaptados a móvil.
- **Tema claro/oscuro** y tamaño de letra persistentes, accesibles desde la
  barra de navegación.
- **Documentación para usuarios**: `documentacion.html` explica qué hace cada
  módulo y para qué sirve, según el rol.
- **Swagger UI** en `/api-docs` y ayuda técnica en `ayuda-api.html`.

---

## Requisitos

- Node.js 18 o superior
- npm
- Un proyecto de Supabase/PostgreSQL

---

## Inicio rápido

```bash
npm install
cp .env.example .env   # completa la conexión a la base de datos y SESSION_SECRET
npm run db:migrate     # esquema base, RLS y rendimiento
npm start
```

Abre <http://localhost:8080>.

Para desarrollo con recarga automática:

```bash
npm run dev
```

Sin `.env` el servidor **no arranca**: la aplicación no tiene modo demo ni datos
en memoria.

### Crear la primera cuenta

No hay usuarios ni contraseñas por defecto. Crea la cuenta administradora con:

```bash
npm run user:create -- --tipo admin --codigo 202199999 \
  --correo admin@univalle.edu.co --nombre Ana --apellidos Perez --sede Cali
```

Si omites `--password`, el script genera una contraseña aleatoria y la muestra
una sola vez. Para estudiantes:

```bash
npm run user:create -- --tipo estudiante --codigo 202199998 --sede Cali
```

---

## Conectar la base de datos

1. Copia `.env.example` a `.env`.
2. Completa la conexión de Postgres (Project Settings → Database en Supabase).
   Puedes usar `DATABASE_URL` o las variables `DB_HOST`, `DB_PORT`, etc.
3. Aplica el esquema:

```bash
npm run db:migrate
```

4. Reinicia el servidor. `/api/health` debe responder `status: "ok"` y
   `mode: "postgres"`.

Variables principales:

| Variable           | Uso                                             |
| ------------------ | ----------------------------------------------- |
| `NODE_ENV`         | `production` en el servidor final               |
| `DATABASE_URL`     | URI completa de Postgres (tiene prioridad)      |
| `DB_HOST` ...      | Conexión por campos separados                   |
| `SUPABASE_URL`     | URL del proyecto de Supabase                    |
| `SUPABASE_ANON_KEY`| Clave pública (solo si el navegador la necesita)|
| `SESSION_SECRET`   | Firma de la cookie de sesión (obligatoria)      |
| `SESSION_HOURS`    | Duración de la sesión (por defecto 12 h)        |
| `COOKIE_SECURE`    | Cookies solo por HTTPS (automático con https)   |
| `PORT`             | Puerto HTTP (por defecto 8080)                  |
| `APP_URL`          | URL pública de la aplicación                    |
| `STATIC_MAX_AGE`   | Caché de CSS/JS/imágenes en segundos            |

Las contraseñas se guardan **cifradas con bcrypt directamente en Supabase**.
Cambiar la contraseña no depende de la sesión del navegador: al guardarla, el
usuario puede iniciar sesión desde cualquier dispositivo. Las contraseñas
heredadas en texto plano se aceptan una vez y se actualizan automáticamente al
iniciar sesión.

> Las migraciones **no incluyen datos de ejemplo ni usuarios de prueba**, y
> nunca sobrescriben contraseñas existentes.

---

## Documentación

- **Guía de uso (producto)**: `documentacion.html` — qué es la plataforma y
  para qué sirve cada módulo, explicado por rol.
- **Ayuda técnica**: `ayuda-api.html` + Swagger UI en
  <http://localhost:8080/api-docs>
- **Especificación OpenAPI**: `/api/openapi.json`
- **Estado del servicio**: `/api/health`

Rutas principales:

```
POST /api/auth/login          GET  /api/auth/me
POST /api/auth/logout         POST /api/auth/password
GET  /api/eventos             GET  /api/eventos/mios
POST /api/eventos/:id/visto   GET  /api/eventos/estadisticas
GET  /api/espacios            POST /api/espacios
GET  /api/solicitudes         POST /api/solicitudes
GET  /api/mensajes            GET  /api/usuarios/me
```

---

## Estructura del proyecto

Solo `index.html` vive en la raíz. Todas las demás páginas están agrupadas por
área funcional dentro de `pages/`, y las rutas a CSS, JS e imágenes se escriben
desde la raíz del sitio (`/css`, `/js`, `/img`) para que cualquier página
funcione sin importar su profundidad.

```
index.html                    Portada pública (único HTML en la raíz)
pages/
  inicio/                     principal.html, principal2.html
  auth/                       login, forgot-password, forgot-password2,
                              change-password, cerrar
  espacios/                   espacio, crear-espacio, consulta-espacios,
                              formulario, formulario2, formulario3
  solicitudes/                bandeja, bandeja2, solicitudes, solicitud,
                              modificarSolicitud, EliminarSolicitud
  eventos/                    eventos, eventos_vistos, calendario
  informacion/                informacion, informacion2, info-cali,
                              documentacion, repositorio
  ayuda/                      ayuda-api, soporte, soporte2, api-docs
  informes/                   informe, informes, informes2
  perfil/                     perfil, perfiles
  404.html                    Página de error
server/
  index.js        Servidor Express, sesiones, Swagger, estáticos y redirecciones
  routes.js       Rutas /api
  openapi.js      Especificación OpenAPI 3.0
  auth.js         Login, sesión y cambio de contraseña
  repo.js         Consultas SQL
  db.js           Pool de PostgreSQL
  cache.js        Caché TTL en memoria
  migrate.js      Migraciones de base de datos
  create-user.js  Alta de cuentas con contraseña cifrada
css/
  app.css         Sistema de diseño compartido
  pages.css       Componentes de las páginas nuevas
  pages/          Estilos específicos por página
img/              Logos, fotografías de sedes e imágenes de apoyo
js/
  core/
    api.js        Cliente fetch con caché y deduplicación
    layout.js     Barra de navegación, pie, sesión y utilidades
  vendor/
    jquery.min.js Copia local (evita fallos del CDN)
  modules/        Módulos del panel (principal, chat, buscador, ayuda)
  pages/          Lógica de cada página
documentacion-proyecto/  Documentación técnica, ejecutiva y diagramas (MD/PDF)
supabase/
  migrations/     Esquema, RLS y rendimiento (sin datos de ejemplo)
scripts/
  inject-layout.js  Inyecta el layout compartido en pages/
  dev/              Utilidades locales de diagnóstico
```

### Páginas

- **Portadas**: `/index.html` (presentación), `/pages/inicio/principal.html`
  (panel de administración) y `/pages/inicio/principal2.html` (panel de
  estudiante).
- **Espacios**: `/pages/espacios/espacio.html` (módulo con las 3 opciones),
  `crear-espacio.html`, `consulta-espacios.html`, `formulario.html`.
- **Solicitudes**: `bandeja.html`, `bandeja2.html`, `solicitudes.html`,
  `solicitud.html`, `modificarSolicitud.html`, `EliminarSolicitud.html`.
- **Contenido**: `eventos.html`, `eventos_vistos.html`, `calendario.html`,
  `repositorio.html`, `informe.html`, `informes.html`.
- **Ayuda y cuenta**: `documentacion.html` (guía de producto),
  `ayuda-api.html` (guía técnica), `soporte.html`, `informacion.html`,
  `login.html`, `perfil.html`, `change-password.html`,
  `forgot-password.html`, `404.html`.

El servidor mantiene redirecciones `301` desde las rutas antiguas
(`/login.html`, `/espacio.html`, etc.) hacia su nueva ubicación, así que los
enlaces o marcadores existentes siguen funcionando.

`js/core/layout.js` inyecta la barra de navegación, el pie, el chip de sesión y
el menú de ajustes en todas las páginas. Los estilos compartidos viven en
`css/app.css`, con componentes adicionales en `css/pages.css` y
`css/pages/`.

---

## Rendimiento

- Índices y vistas materializadas en
  `supabase/migrations/202412090004_performance.sql`.
- Caché TTL en el servidor para consultas de lectura frecuentes.
- Paginación (`limit`/`offset`) y filtros en SQL en lugar de filtrar en el
  navegador.
- `js/core/api.js` deduplica peticiones simultáneas y cachea respuestas GET.
- jQuery se sirve localmente para evitar dependencias de CDN.

---

## Notas de seguridad

- No subas `.env` al repositorio.
- La `service_role` de Supabase nunca debe enviarse al navegador.
- En producción configura `NODE_ENV=production`, un `SESSION_SECRET` propio y
  sirve la aplicación por HTTPS (`COOKIE_SECURE=true`).
- No hay usuarios, contraseñas ni datos de ejemplo en el código ni en las
  migraciones; las cuentas se crean con `npm run user:create`.
- El repositorio de informes pide un PIN de 6 dígitos además de la sesión.
- Los endpoints de acceso tienen límite de intentos y las cookies son
  `httpOnly` + `sameSite=lax`.

---

## Scripts útiles

```bash
npm start              # servidor
npm run dev            # servidor con recarga
npm run db:migrate     # esquema (sin datos de ejemplo)
npm run user:create    # crear cuenta admin/estudiante
npm run check          # verificación de sintaxis del servidor
node scripts/inject-layout.js   # reinyecta layout en las páginas HTML
```

---

## Solución de problemas

- **El servidor no arranca**: revisa que `.env` tenga `DATABASE_URL` o
  `DB_HOST`/`DB_USER`/`DB_PASSWORD`; los errores aparecen en consola.
- **`/api/health` responde `degraded`**: la conexión a PostgreSQL falló; revisa
  credenciales y `sslmode`.
- **Puerto ocupado**: define otro con `PORT=8090 npm start`.
- **Enlaces antiguos**: todas las páginas usan `.html` y la API `/api`; no hay
  rutas `.php`.
