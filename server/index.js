"use strict";

const path = require("path");
const express = require("express");
const session = require("express-session");
const compression = require("compression");
const swaggerUi = require("swagger-ui-express");

const config = require("./config");
const db = require("./db");
const apiRoutes = require("./routes");
const openapi = require("./openapi");

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", config.trustProxy ? 1 : false);

/* --------------------------- Middlewares -------------------------- */

app.use(compression({ threshold: 1024 }));

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(self)");
  if (config.cookieSecure) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
});

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

/**
 * Límite de intentos en memoria para los endpoints de acceso. Evita ataques
 * de fuerza bruta sin agregar dependencias externas.
 */
const intentos = new Map();
function rateLimit({ max = 20, windowMs = 10 * 60 * 1000 } = {}) {
  return (req, res, next) => {
    const ahora = Date.now();
    const ip = req.ip || req.socket.remoteAddress || "desconocido";
    const registro = intentos.get(ip);
    if (!registro || ahora - registro.inicio > windowMs) {
      intentos.set(ip, { inicio: ahora, total: 1 });
      return next();
    }
    registro.total += 1;
    if (registro.total > max) {
      const espera = Math.ceil((windowMs - (ahora - registro.inicio)) / 1000);
      res.setHeader("Retry-After", String(espera));
      return res.status(429).json({
        success: false,
        message: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.",
      });
    }
    next();
  };
}

app.use("/api/auth/login", rateLimit({ max: 10 }));
app.use("/api/auth/password", rateLimit({ max: 10 }));
app.use("/api/auth/verificar-nombre", rateLimit({ max: 15 }));

app.use(
  session({
    name: "univalle.sid",
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: config.cookieSecure,
      maxAge: config.sessionHours * 60 * 60 * 1000,
    },
  })
);

// Registro compacto de peticiones de API (sin ruido de estáticos).
app.use((req, res, next) => {
  if (!req.path.startsWith("/api")) return next();
  const start = process.hrtime.bigint();
  res.on("finish", () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    const mark = res.statusCode >= 500 ? "✗" : res.statusCode >= 400 ? "!" : "✓";
    console.log(`${mark} ${req.method} ${req.originalUrl} ${res.statusCode} ${ms.toFixed(0)}ms`);
  });
  next();
});

/* ------------------------------ Docs ------------------------------ */

const swaggerOptions = {
  customSiteTitle: "Univalle Espacios · API",
  customCss: `
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
    body { font-family: 'Poppins', system-ui, sans-serif !important; background: #f6f7fb; }
    .swagger-ui .topbar { background: linear-gradient(135deg, #8e0000, #b71c1c 55%, #e53935); padding: 14px 0; }
    .swagger-ui .topbar .download-url-wrapper { display: none; }
    .swagger-ui .topbar-wrapper img { content: url('/img/universidad2.png'); max-height: 42px; width: auto; }
    .swagger-ui .info .title { color: #7f1010; font-weight: 700; }
    .swagger-ui .info { margin: 28px 0; }
    .swagger-ui .scheme-container { background: #fff; border-radius: 16px; box-shadow: 0 10px 30px rgba(16,24,40,.08); }
    .swagger-ui .opblock { border-radius: 12px; overflow: hidden; box-shadow: 0 3px 10px rgba(16,24,40,.05); }
    .swagger-ui .opblock-summary { border-radius: 12px; }
    .swagger-ui .btn { border-radius: 10px; font-weight: 600; }
    .swagger-ui .btn.authorize { border-color: #b71c1c; color: #b71c1c; }
    .swagger-ui .btn.authorize svg { fill: #b71c1c; }
    .swagger-ui .opblock-tag { font-weight: 600; color: #1f2430; }
    .swagger-ui .model-box, .swagger-ui section.models { border-radius: 14px; }
    .swagger-ui .response-col_status { font-weight: 700; }
    /* Colores por método HTTP */
    .swagger-ui .opblock.opblock-get .opblock-summary { border-left: 4px solid #1b7f4b; }
    .swagger-ui .opblock.opblock-post .opblock-summary { border-left: 4px solid #1976d2; }
    .swagger-ui .opblock.opblock-put .opblock-summary { border-left: 4px solid #f57c00; }
    .swagger-ui .opblock.opblock-patch .opblock-summary { border-left: 4px solid #7b1fa2; }
    .swagger-ui .opblock.opblock-delete .opblock-summary { border-left: 4px solid #b71c1c; }
    .swagger-ui .opblock.opblock-get .opblock-summary-method { background: #e3f5ea; color: #1b7f4b; }
    .swagger-ui .opblock.opblock-post .opblock-summary-method { background: #e3f2fd; color: #1976d2; }
    .swagger-ui .opblock.opblock-put .opblock-summary-method { background: #fff3e0; color: #f57c00; }
    .swagger-ui .opblock.opblock-patch .opblock-summary-method { background: #f3e5f5; color: #7b1fa2; }
    .swagger-ui .opblock.opblock-delete .opblock-summary-method { background: #fdeaea; color: #b71c1c; }
    .swagger-ui .btn.execute { background: #b71c1c !important; border-color: #b71c1c !important; color: #fff !important; }
    .swagger-ui .btn.authorize { border-color: #b71c1c !important; color: #b71c1c !important; }
    .swagger-ui .btn.authorize svg { fill: #b71c1c; }
  `,
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    tryItOutEnabled: true,
    filter: true,
    docExpansion: "none",
    defaultModelsExpandDepth: 0,
    tagsSorter: "alpha",
    operationsSorter: "method",
  },
};

// Página personalizada para /api-docs (usa api-docs.html del frontend)
app.get("/api-docs", (req, res) => {
  res.sendFile(path.join(config.root, "pages", "ayuda", "api-docs.html"));
});
// Archivos estáticos de Swagger UI (CSS, JS)
app.use("/api-docs", swaggerUi.serve);
app.get("/api/openapi.json", (req, res) => {
  res.json(openapi);
});
app.get("/docs", (req, res) => res.redirect("/api-docs"));

/* ------------------------------ API ------------------------------- */

app.use("/api", apiRoutes);

app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint no encontrado: ${req.method} /api${req.path}`,
    docs: "/api-docs",
  });
});

/* ---------------------------- Frontend ---------------------------- */

const BLOCKED_DIRS = /^\/(server|node_modules|supabase|includes|PHPMailer-master|\.qodo|tools)(\/|$)/i;
const BLOCKED_EXT = /\.(php|env|sql|md|log|txt|py|lock|example)$/i;

app.use((req, res, next) => {
  if (BLOCKED_DIRS.test(req.path) || BLOCKED_EXT.test(req.path)) {
    return res.status(404).json({
      success: false,
      message: "Recurso no disponible. La aplicación se ejecuta solo con Node.js.",
      docs: "/api-docs",
    });
  }
  next();
});

/* Compatibilidad: enlaces antiguos de la raíz -> nueva estructura modular */
const LEGACY_PAGES = {
  "principal.html": "/pages/inicio/principal.html",
  "principal2.html": "/pages/inicio/principal2.html",
  "login.html": "/pages/auth/login.html",
  "forgot-password.html": "/pages/auth/forgot-password.html",
  "forgot-password2.html": "/pages/auth/forgot-password2.html",
  "change-password.html": "/pages/auth/change-password.html",
  "cerrar.html": "/pages/auth/cerrar.html",
  "espacio.html": "/pages/espacios/espacio.html",
  "crear-espacio.html": "/pages/espacios/crear-espacio.html",
  "consulta-espacios.html": "/pages/espacios/consulta-espacios.html",
  "formulario.html": "/pages/espacios/formulario.html",
  "formulario2.html": "/pages/espacios/formulario2.html",
  "formulario3.html": "/pages/espacios/formulario3.html",
  "bandeja.html": "/pages/solicitudes/bandeja.html",
  "bandeja2.html": "/pages/solicitudes/bandeja2.html",
  "solicitudes.html": "/pages/solicitudes/solicitudes.html",
  "solicitud.html": "/pages/solicitudes/solicitud.html",
  "modificarSolicitud.html": "/pages/solicitudes/modificarSolicitud.html",
  "EliminarSolicitud.html": "/pages/solicitudes/EliminarSolicitud.html",
  "eventos.html": "/pages/eventos/eventos.html",
  "eventos_vistos.html": "/pages/eventos/eventos_vistos.html",
  "calendario.html": "/pages/eventos/calendario.html",
  "informacion.html": "/pages/informacion/informacion.html",
  "informacion2.html": "/pages/informacion/informacion2.html",
  "info-cali.html": "/pages/informacion/info-cali.html",
  "documentacion.html": "/pages/informacion/documentacion.html",
  "repositorio.html": "/pages/informacion/repositorio.html",
  "ayuda-api.html": "/pages/ayuda/ayuda-api.html",
  "soporte.html": "/pages/ayuda/soporte.html",
  "soporte2.html": "/pages/ayuda/soporte2.html",
  "api-docs.html": "/api-docs",
  "informe.html": "/pages/informes/informe.html",
  "informes.html": "/pages/informes/informes.html",
  "informes2.html": "/pages/informes/informes2.html",
  "perfil.html": "/pages/perfil/perfil.html",
  "perfiles.html": "/pages/perfil/perfiles.html",
};

app.use((req, res, next) => {
  const legacy = LEGACY_PAGES[req.path.replace(/^\//, "")];
  if (legacy) {
    const query = req.url.indexOf("?") !== -1 ? req.url.slice(req.url.indexOf("?")) : "";
    return res.redirect(301, legacy + query);
  }
  next();
});

app.use(
  express.static(config.root, {
    extensions: ["html"],
    etag: false,
    lastModified: false,
    maxAge: 0,
    setHeaders(res, filePath) {
      const rel = path.relative(config.root, filePath).replace(/\\/g, "/");
      const esAsset = /^(css|js|img)\//.test(rel);
      if (esAsset && config.staticMaxAge > 0) {
        res.setHeader("Cache-Control", `public, max-age=${config.staticMaxAge}`);
      } else {
        // HTML y datos siempre frescos; assets sin caché en desarrollo.
        res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
        res.setHeader("Pragma", "no-cache");
        res.setHeader("Expires", "0");
      }
    },
  })
);

app.get("/", (req, res) => res.sendFile(path.join(config.root, "index.html")));

app.use((req, res) => {
  if (req.accepts("html")) {
    return res.status(404).sendFile(path.join(config.root, "pages", "404.html"), (err) => {
      if (err) res.status(404).type("text/plain").send("404 — Página no encontrada");
    });
  }
  res.status(404).json({ success: false, message: "No encontrado" });
});

/* ------------------------- Error handler -------------------------- */

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error("[error]", err);
  const message =
    err.type === "entity.parse.failed"
      ? "El cuerpo de la petición no es un JSON válido."
      : err.message || "Error interno del servidor.";
  // En producción nunca se exponen detalles internos (SQL, rutas, etc.).
  const publicMessage = status >= 500 && config.isProd ? "Error interno del servidor." : message;
  res.status(status).json({ success: false, message: publicMessage });
});

/* ----------------------------- Start ------------------------------ */

async function start() {
  await db.init();
  const server = app.listen(config.port, () => {
    console.log("");
    console.log("  ╭───────────────────────────────────────────────╮");
    console.log("  │   UNIVALLE ESPACIOS · Node.js + Express        │");
    console.log("  ╰───────────────────────────────────────────────╯");
    console.log(`  → Aplicación:  http://localhost:${config.port}`);
    console.log(`  → Swagger UI:  http://localhost:${config.port}/api-docs`);
    console.log(`  → OpenAPI:     http://localhost:${config.port}/api/openapi.json`);
    console.log("  → Base datos:  PostgreSQL (Supabase)");
    console.log(`  → Entorno:     ${config.env}${config.isProd ? " (producción)" : " (desarrollo)"}`);
    if (config.isProd && config.sessionSecret === process.env.SESSION_SECRET) {
      console.log("  → Sesiones:    SESSION_SECRET propio configurado");
    } else if (config.isProd) {
      console.warn("  → Sesiones:    ⚠ define SESSION_SECRET para conservar sesiones entre reinicios");
    }
    console.log("");
  });

  const shutdown = async (signal) => {
    console.log(`\n[server] ${signal}: cerrando...`);
    server.close(async () => {
      await db.close();
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 5000).unref();
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch((err) => {
  console.error("[server] no se pudo iniciar:", err);
  process.exit(1);
});

module.exports = app;
