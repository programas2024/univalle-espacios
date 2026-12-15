"use strict";

const pkg = require("../package.json");

const espacio = {
  type: "object",
  properties: {
    codigo_espacio: { type: "string", example: "101" },
    nombre: { type: "string", example: "Auditorio Principal" },
    descripcion: { type: "string", example: "Auditorio con sonido profesional." },
    capacidad: { type: "integer", example: 300 },
    estado: { type: "string", enum: ["Disponible", "Ocupado", "Mantenimiento"] },
    sede: { type: "string", example: "Cali" },
    ubicacion: { type: "string", example: "Bloque A" },
  },
};

const solicitud = {
  type: "object",
  properties: {
    id: { type: "integer", example: 1 },
    codigo_solicitud: { type: "string", example: "SOL-001" },
    codigo_espacio: { type: "string", example: "101" },
    nombre_espacio: { type: "string", example: "Auditorio Principal" },
    descripcion: { type: "string" },
    lugar: { type: "string", example: "Cali" },
    capacidad: { type: "integer", example: 180 },
    hora_inicio: { type: "string", example: "08:00" },
    hora_finalizacion: { type: "string", example: "12:00" },
    fecha: { type: "string", format: "date", example: "2026-12-10" },
    estado: { type: "string", enum: ["Pendiente", "Aprobado", "Rechazado"] },
  },
};

const evento = {
  type: "object",
  properties: {
    id: { type: "integer", example: 1 },
    nombre: { type: "string", example: "Semana de la Ciencia" },
    descripcion: { type: "string" },
    fecha: { type: "string", format: "date" },
    hora_inicio: { type: "string", example: "08:00" },
    hora_fin: { type: "string", example: "12:00" },
    tipo_usuario: { type: "string", enum: ["estudiantes", "administradores"] },
    sede: { type: "string", example: "cali" },
    lugar: { type: "string", example: "Auditorio Principal" },
  },
};

const usuario = {
  type: "object",
  properties: {
    codigo: { type: "string", example: "202156016" },
    tipo: { type: "string", enum: ["admin", "estudiante"] },
    nombre: { type: "string" },
    correo: { type: "string", format: "email" },
    sede: { type: "string" },
    esEspecial: { type: "boolean" },
  },
};

const errorResponse = {
  description: "Error de la petición",
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "No has iniciado sesión." },
        },
      },
    },
  },
};

const okEnvelope = (schema, extra = {}) => ({
  description: "Operación exitosa",
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          data: schema,
          ...extra,
        },
      },
    },
  },
});

const pagination = [
  { name: "limit", in: "query", schema: { type: "integer", default: 50, maximum: 200 }, description: "Cantidad de registros." },
  { name: "offset", in: "query", schema: { type: "integer", default: 0 }, description: "Registros a omitir." },
];

module.exports = {
  openapi: "3.0.3",
  info: {
    title: "Univalle Espacios API",
    version: pkg.version,
    description: `
# API de Administración de Espacios — Universidad del Valle

API REST en **Node.js + Express** que reemplaza los antiguos archivos PHP.
Incluye caché en memoria, paginación, consultas agregadas e índices optimizados.

## Cómo autenticarse
1. Ejecuta \`POST /api/auth/login\` con \`codigo\` y \`contrasena\`.
2. El servidor guarda una cookie de sesión. Swagger UI la reutiliza automáticamente.
3. Consulta \`GET /api/auth/me\` para verificar la sesión.

## Base de datos
La API se conecta directamente a **PostgreSQL (Supabase)** mediante \`DATABASE_URL\`.
No existe modo demo ni datos en memoria: si la conexión no está configurada, el
servidor no arranca y lo indica con un error claro.
    `,
    contact: { name: "DINTEV — Universidad del Valle", url: "https://dintev.univalle.edu.co" },
    license: { name: "Uso académico" },
  },
  servers: [{ url: "/", description: "Servidor local" }],
  tags: [
    { name: "Sistema", description: "Estado, métricas y documentación." },
    { name: "Autenticación", description: "Inicio y cierre de sesión, recuperación de contraseña, PIN." },
    { name: "Usuarios", description: "Perfil, configuración y administradores." },
    { name: "Espacios", description: "CRUD de espacios universitarios." },
    { name: "Solicitudes", description: "Reservas y su flujo de aprobación." },
    { name: "Eventos", description: "Calendario, eventos y estadísticas de visualización." },
    { name: "Mensajes", description: "Chat interno entre usuarios." },
  ],
  components: {
    schemas: {
      Espacio: espacio,
      Solicitud: solicitud,
      Evento: evento,
      Usuario: usuario,
      Error: {
        type: "object",
        properties: { success: { type: "boolean" }, message: { type: "string" } },
      },
    },
    responses: { Error: errorResponse },
    securitySchemes: {
      sessionCookie: {
        type: "apiKey",
        in: "cookie",
        name: "univalle.sid",
        description: "Cookie de sesión creada por POST /api/auth/login. Swagger UI la envía automáticamente.",
      },
    },
  },
  paths: {
    "/api/health": {
      get: {
        tags: ["Sistema"],
        summary: "Estado del servicio",
        description: "Devuelve el modo de base de datos, métricas del pool y estadísticas de caché.",
        responses: { 200: { description: "Servicio activo" } },
      },
    },
    "/api/info": {
      get: {
        tags: ["Sistema"],
        summary: "Índice de endpoints",
        responses: { 200: { description: "Lista de recursos" } },
      },
    },
    "/api/dashboard": {
      get: {
        tags: ["Sistema"],
        summary: "Métricas del panel",
        description: "Totales de solicitudes, espacios, usuarios conectados y eventos próximos.",
        security: [{ sessionCookie: [] }],
        responses: { 200: { description: "Métricas" }, 401: errorResponse },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Autenticación"],
        summary: "Iniciar sesión",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["codigo", "contrasena"],
                properties: {
                  codigo: { type: "string", example: "202100001" },
                  contrasena: { type: "string", example: "TuContraseñaSegura1" },
                },
              },
            },
          },
        },
        responses: {
          200: okEnvelope(usuario, { redirect: { type: "string", example: "/pages/inicio/principal.html" } }),
          401: errorResponse,
        },
      },
    },
    "/api/auth/me": {
      get: {
        tags: ["Autenticación"],
        summary: "Sesión actual",
        responses: {
          200: {
            description: "Sesión (authenticated=false si no hay login)",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    authenticated: { type: "boolean" },
                    user: { ...usuario, nullable: true },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/api/auth/logout": {
      post: {
        tags: ["Autenticación"],
        summary: "Cerrar sesión",
        security: [{ sessionCookie: [] }],
        responses: { 200: { description: "Sesión cerrada" } },
      },
    },
    "/api/auth/recuperar": {
      post: {
        tags: ["Autenticación"],
        summary: "Solicitar recuperación de contraseña",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { type: "object", properties: { user_code: { type: "string", example: "1001" } } } } },
        },
        responses: { 200: { description: "Código encontrado" }, 404: errorResponse },
      },
    },
    "/api/auth/password": {
      post: {
        tags: ["Autenticación"],
        summary: "Cambiar contraseña",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["usuario", "new_password"],
                properties: {
                  usuario: { type: "string", example: "1001" },
                  new_password: { type: "string", example: "NuevaClave2026!" },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Contraseña actualizada" }, 400: errorResponse },
      },
    },
    "/api/auth/verificar-pin": {
      post: {
        tags: ["Autenticación"],
        summary: "Verificar PIN de seguridad",
        security: [{ sessionCookie: [] }],
        requestBody: {
          content: { "application/json": { schema: { type: "object", properties: { pin: { type: "string", example: "123456" } } } } },
        },
        responses: { 200: { description: "Resultado de la validación" }, 401: errorResponse },
      },
    },
    "/api/usuarios/me": {
      get: {
        tags: ["Usuarios"],
        summary: "Perfil del usuario autenticado",
        security: [{ sessionCookie: [] }],
        responses: { 200: okEnvelope(usuario), 401: errorResponse },
      },
    },
    "/api/usuarios/me/imagen": {
      post: {
        tags: ["Usuarios"],
        summary: "Actualizar foto de perfil",
        security: [{ sessionCookie: [] }],
        requestBody: {
          content: { "application/json": { schema: { type: "object", properties: { url: { type: "string", format: "uri" } } } } },
        },
        responses: { 200: { description: "Imagen guardada" }, 401: errorResponse },
      },
    },
    "/api/usuarios/me/configuracion": {
      get: {
        tags: ["Usuarios"],
        summary: "Obtener configuración de privacidad del perfil",
        security: [{ sessionCookie: [] }],
        responses: { 200: { description: "Configuración" }, 403: errorResponse },
      },
      put: {
        tags: ["Usuarios"],
        summary: "Guardar configuración de privacidad",
        security: [{ sessionCookie: [] }],
        requestBody: {
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  configuracion: {
                    type: "object",
                    properties: {
                      nombre: { type: "boolean" },
                      apellidos: { type: "boolean" },
                      edad: { type: "boolean" },
                      genero: { type: "boolean" },
                      correo: { type: "boolean" },
                      pais: { type: "boolean" },
                      sede: { type: "boolean" },
                    },
                  },
                },
              },
            },
          },
        },
        responses: { 200: { description: "Configuración guardada" }, 403: errorResponse },
      },
    },
    "/api/usuarios/admins": {
      get: {
        tags: ["Usuarios"],
        summary: "Listar administradores",
        security: [{ sessionCookie: [] }],
        parameters: [{ name: "detalle", in: "query", schema: { type: "boolean" }, description: "Incluir datos de contacto." }, ...pagination],
        responses: { 200: okEnvelope({ type: "array", items: usuario }), 401: errorResponse },
      },
    },
    "/api/espacios": {
      get: {
        tags: ["Espacios"],
        summary: "Listar espacios",
        description: "Resultados cacheados 30 s y paginados. Filtra por sede, estado y texto.",
        parameters: [
          { name: "sede", in: "query", schema: { type: "string", example: "Cali" } },
          { name: "estado", in: "query", schema: { type: "string", enum: ["Disponible", "Ocupado", "Mantenimiento"] } },
          { name: "q", in: "query", schema: { type: "string" }, description: "Búsqueda por nombre, código o descripción." },
          ...pagination,
        ],
        responses: { 200: okEnvelope({ type: "array", items: espacio }, { total: { type: "integer" } }) },
      },
      post: {
        tags: ["Espacios"],
        summary: "Crear espacio",
        security: [{ sessionCookie: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["codigo_espacio", "nombre"],
                properties: {
                  codigo_espacio: { type: "string", example: "105" },
                  nombre: { type: "string", example: "Sala de Conferencias" },
                  descripcion: { type: "string" },
                  capacidad: { type: "integer", example: 60 },
                  estado: { type: "string", enum: ["Disponible", "Ocupado", "Mantenimiento"] },
                  sede: { type: "string", example: "Cali" },
                  ubicacion: { type: "string", example: "Bloque C" },
                },
              },
            },
          },
        },
        responses: { 201: okEnvelope(espacio), 401: errorResponse, 409: errorResponse },
      },
    },
    "/api/espacios/{codigo}": {
      get: {
        tags: ["Espacios"],
        summary: "Obtener un espacio",
        parameters: [{ name: "codigo", in: "path", required: true, schema: { type: "string" }, example: "101" }],
        responses: { 200: okEnvelope(espacio), 404: errorResponse },
      },
      put: {
        tags: ["Espacios"],
        summary: "Actualizar espacio",
        security: [{ sessionCookie: [] }],
        parameters: [{ name: "codigo", in: "path", required: true, schema: { type: "string" }, example: "101" }],
        requestBody: { content: { "application/json": { schema: espacio } } },
        responses: { 200: okEnvelope(espacio), 401: errorResponse, 404: errorResponse },
      },
      delete: {
        tags: ["Espacios"],
        summary: "Eliminar espacio",
        security: [{ sessionCookie: [] }],
        parameters: [{ name: "codigo", in: "path", required: true, schema: { type: "string" }, example: "101" }],
        responses: { 200: { description: "Resultado" }, 401: errorResponse },
      },
    },
    "/api/espacios/{codigo}/existe": {
      get: {
        tags: ["Espacios"],
        summary: "Comprobar si un código de espacio existe",
        parameters: [{ name: "codigo", in: "path", required: true, schema: { type: "string" }, example: "101" }],
        responses: { 200: { description: "isValid" } },
      },
    },
    "/api/solicitudes": {
      get: {
        tags: ["Solicitudes"],
        summary: "Listar solicitudes",
        description: "Paginado, con filtros y caché de 8 s.",
        parameters: [
          { name: "estado", in: "query", schema: { type: "string", enum: ["Pendiente", "Aprobado", "Rechazado"] } },
          { name: "fecha", in: "query", schema: { type: "string", format: "date" } },
          { name: "sede", in: "query", schema: { type: "string" } },
          { name: "q", in: "query", schema: { type: "string" } },
          ...pagination,
        ],
        responses: { 200: okEnvelope({ type: "array", items: solicitud }, { total: { type: "integer" } }) },
      },
      post: {
        tags: ["Solicitudes"],
        summary: "Crear solicitud de espacio",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["nombre_espacio", "fecha"],
                properties: {
                  codigo_espacio: { type: "string", example: "101" },
                  nombre_espacio: { type: "string", example: "Auditorio Principal" },
                  descripcion: { type: "string", example: "Foro estudiantil" },
                  lugar: { type: "string", example: "Cali" },
                  capacidad: { type: "integer", example: 120 },
                  hora_inicio: { type: "string", example: "08:00" },
                  hora_finalizacion: { type: "string", example: "12:00" },
                  fecha: { type: "string", format: "date", example: "2026-12-15" },
                },
              },
            },
          },
        },
        responses: { 201: okEnvelope(solicitud), 400: errorResponse },
      },
    },
    "/api/solicitudes/resumen": {
      get: {
        tags: ["Solicitudes"],
        summary: "Resumen por estado",
        description: "Una sola consulta con agregaciones FILTER (mucho más rápida que el conteo anterior).",
        responses: { 200: { description: "Resumen" } },
      },
    },
    "/api/solicitudes/{id}": {
      get: {
        tags: ["Solicitudes"],
        summary: "Obtener solicitud",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: okEnvelope(solicitud), 404: errorResponse },
      },
      put: {
        tags: ["Solicitudes"],
        summary: "Actualizar solicitud",
        security: [{ sessionCookie: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: { content: { "application/json": { schema: solicitud } } },
        responses: { 200: okEnvelope(solicitud), 401: errorResponse },
      },
      delete: {
        tags: ["Solicitudes"],
        summary: "Eliminar solicitud",
        security: [{ sessionCookie: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Resultado" }, 401: errorResponse },
      },
    },
    "/api/solicitudes/{id}/estado": {
      patch: {
        tags: ["Solicitudes"],
        summary: "Aprobar o rechazar solicitud",
        security: [{ sessionCookie: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", required: ["estado"], properties: { estado: { type: "string", enum: ["Pendiente", "Aprobado", "Rechazado"] } } },
            },
          },
        },
        responses: { 200: { description: "Estado actualizado" }, 403: errorResponse },
      },
    },
    "/api/eventos": {
      get: {
        tags: ["Eventos"],
        summary: "Listar eventos",
        parameters: [
          { name: "mes", in: "query", schema: { type: "integer", example: 12 } },
          { name: "anio", in: "query", schema: { type: "integer", example: 2026 } },
          { name: "sede", in: "query", schema: { type: "string", enum: ["cali", "caicedonia", "sevilla"] } },
          { name: "tipo", in: "query", schema: { type: "string", enum: ["estudiantes", "administradores"] } },
          ...pagination,
        ],
        responses: { 200: okEnvelope({ type: "array", items: evento }) },
      },
      post: {
        tags: ["Eventos"],
        summary: "Crear evento",
        security: [{ sessionCookie: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["nombre", "fecha"],
                properties: {
                  nombre: { type: "string", example: "Semana de la Ciencia" },
                  descripcion: { type: "string" },
                  fecha: { type: "string", format: "date", example: "2026-12-20" },
                  hora_inicio: { type: "string", example: "08:00" },
                  hora_fin: { type: "string", example: "12:00" },
                  tipo_usuario: { type: "string", enum: ["estudiantes", "administradores"] },
                  sede: { type: "string", enum: ["cali", "caicedonia", "sevilla"] },
                  lugar: { type: "string", example: "Auditorio Principal" },
                },
              },
            },
          },
        },
        responses: { 201: okEnvelope(evento), 401: errorResponse },
      },
    },
    "/api/eventos/mios": {
      get: {
        tags: ["Eventos"],
        summary: "Eventos con estado de lectura del usuario",
        security: [{ sessionCookie: [] }],
        responses: { 200: { description: "Eventos y marca es_admin_especial" }, 401: errorResponse },
      },
    },
    "/api/eventos/estadisticas": {
      get: {
        tags: ["Eventos"],
        summary: "Estadísticas de visualización",
        description: "Agregación única con COUNT DISTINCT FILTER.",
        security: [{ sessionCookie: [] }],
        responses: { 200: okEnvelope({ type: "object" }), 403: errorResponse },
      },
    },
    "/api/eventos/buscar": {
      get: {
        tags: ["Eventos"],
        summary: "Buscar evento por nombre y fecha",
        parameters: [
          { name: "nombre", in: "query", required: true, schema: { type: "string" } },
          { name: "fecha", in: "query", required: true, schema: { type: "string", format: "date" } },
        ],
        responses: { 200: { description: "Evento" }, 404: errorResponse },
      },
    },
    "/api/eventos/{id}": {
      get: {
        tags: ["Eventos"],
        summary: "Obtener evento",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: okEnvelope(evento), 404: errorResponse },
      },
      put: {
        tags: ["Eventos"],
        summary: "Actualizar evento",
        security: [{ sessionCookie: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        requestBody: { content: { "application/json": { schema: evento } } },
        responses: { 200: okEnvelope(evento), 401: errorResponse },
      },
    },
    "/api/eventos/{id}/visto": {
      post: {
        tags: ["Eventos"],
        summary: "Marcar evento como visto",
        security: [{ sessionCookie: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "success o ya_visto" }, 401: errorResponse },
      },
    },
    "/api/mensajes": {
      get: {
        tags: ["Mensajes"],
        summary: "Listar mensajes recibidos",
        security: [{ sessionCookie: [] }],
        parameters: [{ name: "receptor", in: "query", schema: { type: "string" } }, ...pagination],
        responses: { 200: okEnvelope({ type: "array", items: { type: "object" } }), 401: errorResponse },
      },
      post: {
        tags: ["Mensajes"],
        summary: "Enviar mensaje",
        security: [{ sessionCookie: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { type: "object", required: ["receptor", "mensaje"], properties: { receptor: { type: "string" }, mensaje: { type: "string" } } },
            },
          },
        },
        responses: { 201: { description: "Mensaje enviado" }, 401: errorResponse },
      },
    },
  },
  security: [],
};
