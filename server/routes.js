"use strict";

const express = require("express");
const repo = require("./repo");
const auth = require("./auth");
const db = require("./db");
const { cache } = require("./cache");

const router = express.Router();

const asyncRoute = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function ok(res, data, extra = {}) {
  return res.json({ success: true, data, ...extra });
}

function invalidate(...prefixes) {
  prefixes.forEach((prefix) => cache.invalidate(prefix));
}

/**
 * Cierra las sesiones abiertas del usuario en otros navegadores cuando cambia
 * su contraseña. La sesión actual (si existe) se conserva.
 */
function cerrarOtrasSesiones(req, codigo) {
  return new Promise((resolve) => {
    const store = req.sessionStore;
    if (!store || typeof store.all !== "function") return resolve();
    store.all((err, sesiones) => {
      if (err || !sesiones) return resolve();
      Object.keys(sesiones).forEach((sid) => {
        if (sid === req.sessionID) return;
        const user = sesiones[sid] && sesiones[sid].user;
        if (user && String(user.codigo) === String(codigo)) {
          store.destroy(sid, () => {});
        }
      });
      resolve();
    });
  });
}


/* ------------------------------------------------------------------ */
/* Autenticación                                                       */
/* ------------------------------------------------------------------ */

router.post(
  "/auth/login",
  asyncRoute(async (req, res) => {
    const body = req.body || {};
    const result = await auth.login(
      body.codigo ?? body.usuario ?? body.user_code,
      body.contrasena ?? body["contraseña"] ?? body.password
    );
    if (!result.ok) return res.status(401).json({ success: false, message: result.message });
    await auth.setSession(req, result.user);
    return ok(res, result.user, { redirect: result.redirect });
  })
);

router.get("/auth/me", (req, res) => {
  const user = auth.optionalUser(req);
  return res.json({ success: true, authenticated: Boolean(user), user: user || null });
});

router.post("/auth/logout", (req, res, next) => {
  if (!req.session) return res.json({ success: true });
  const codigo = req.session.user && req.session.user.codigo;
  const tipo = req.session.user && req.session.user.tipo;
  req.session.destroy(async (err) => {
    if (err) return next(err);
    res.clearCookie("univalle.sid");
    if (codigo && tipo) {
      await repo.touchUser(tipo, codigo).catch(() => {});
    }
    return res.json({ success: true, message: "Sesión cerrada." });
  });
});

router.post(
  "/auth/recuperar",
  asyncRoute(async (req, res) => {
    const codigo = String(req.body.user_code ?? req.body.codigo ?? "").trim();
    if (!codigo) return res.status(400).json({ success: false, message: "No se ingresó ningún código." });
    for (const [tipo, label] of [["admin", "admin"], ["estudiante", "estudiante"]]) {
      const user = await repo.findUser(tipo, codigo);
      if (user) {
        return res.json({
          status: "success",
          role: label,
          message: "Código verificado. Continúa con el siguiente paso.",
        });
      }
    }
    return res.status(404).json({ status: "error", message: "El código ingresado no es válido." });
  })
);

router.get(
  "/auth/verificar-codigo",
  asyncRoute(async (req, res) => {
    const codigo = String(req.query.user_code ?? req.query.codigo ?? "").trim();
    const exists = codigo ? Boolean((await repo.findUser("admin", codigo)) || (await repo.findUser("estudiante", codigo))) : false;
    return res.json({ success: exists, message: exists ? "Código verificado." : "El código no existe." });
  })
);

router.post(
  "/auth/verificar-codigo",
  asyncRoute(async (req, res) => {
    const codigo = String(req.body.user_code ?? req.body.codigo ?? "").trim();
    const exists = codigo ? Boolean((await repo.findUser("admin", codigo)) || (await repo.findUser("estudiante", codigo))) : false;
    return res.json({ success: exists, message: exists ? "Código verificado." : "El código no existe." });
  })
);

router.post(
  "/auth/verificar-nombre",
  asyncRoute(async (req, res) => {
    const codigo = String(req.body.codigo ?? req.body.user_code ?? "").trim();
    const nombre = String(req.body.nombre ?? "").trim();
    if (!codigo || !nombre) {
      return res.status(400).json({ success: false, message: "Código y nombre son obligatorios." });
    }
    let tipo = null;
    if (await repo.findUser("admin", codigo)) tipo = "admin";
    else if (await repo.findUser("estudiante", codigo)) tipo = "estudiante";
    if (!tipo) {
      return res.status(404).json({ success: false, message: "El código ingresado no es válido." });
    }
    const match = await repo.verifyName(tipo, codigo, nombre);
    if (!match) {
      return res.status(401).json({ success: false, message: "El nombre no coincide con el código ingresado." });
    }
    // Autorización temporal para el paso 3 (cambiar contraseña). Vive en la
    // sesión del navegador y caduca a los 15 minutos.
    if (req.session) {
      req.session.reset = { codigo: String(codigo), tipo, at: Date.now() };
    }
    return res.json({ success: true, message: "Verificación exitosa. Puede cambiar su contraseña.", tipo });
  })
);

router.post(
  "/auth/password",
  asyncRoute(async (req, res) => {
    const body = req.body || {};
    const nueva = String(body.new_password ?? body.password ?? body.contrasena ?? "");
    if (nueva.length < 8) {
      return res.status(400).json({ success: false, message: "La contraseña debe tener al menos 8 caracteres." });
    }

    const sessionUser = auth.optionalUser(req);
    let tipo;
    let codigo;

    if (sessionUser) {
      // Usuario con sesión activa: solo puede cambiar su propia contraseña.
      tipo = sessionUser.tipo;
      codigo = String(sessionUser.codigo);
    } else {
      // Flujo de recuperación: exige haber superado la verificación de nombre.
      const grant = req.session && req.session.reset;
      const solicitado = String(body.usuario ?? body.codigo ?? body.user_code ?? "").trim();
      const vigente = grant && Date.now() - Number(grant.at || 0) < 15 * 60 * 1000;
      if (!vigente || String(grant.codigo) !== solicitado) {
        return res.status(403).json({
          success: false,
          message: "Debes verificar tu identidad antes de cambiar la contraseña.",
        });
      }
      tipo = grant.tipo;
      codigo = String(grant.codigo);
    }

    const actualizado = await repo.updatePassword(tipo, codigo, await auth.hashPassword(nueva));
    if (!actualizado) {
      return res.status(404).json({ success: false, message: "Usuario no encontrado." });
    }

    if (req.session) delete req.session.reset;
    await cerrarOtrasSesiones(req, codigo);
    invalidate("users");

    return res.json({
      success: true,
      message: "Contraseña actualizada y guardada en Supabase. Ya puedes iniciar sesión con ella desde cualquier navegador.",
    });
  })
);

router.post(
  "/auth/verificar-pin",
  auth.requireAdmin,
  asyncRoute(async (req, res) => {
    const pin = String(req.body.pin ?? "").trim();
    const user = await repo.findUser("admin", req.session.user.codigo);
    const esperado = user && user.ping != null ? String(user.ping) : "";
    const okPin = Boolean(pin) && pin === esperado;
    return res.json({ success: okPin, message: okPin ? "PIN correcto" : "PIN incorrecto" });
  })
);

router.post("/auth/pin-validado", auth.requireAdmin, (req, res) => {
  req.session.pinValidadoAt = Date.now();
  return res.json({ success: true, message: "PIN validado correctamente." });
});

/* ------------------------------------------------------------------ */
/* Usuarios                                                            */
/* ------------------------------------------------------------------ */

router.get(
  "/usuarios/me",
  auth.requireAuth,
  asyncRoute(async (req, res) => {
    const profile = await repo.getProfile(req.session.user.tipo, req.session.user.codigo);
    if (!profile) return res.status(404).json({ success: false, message: "Usuario no encontrado." });
    return ok(res, profile);
  })
);

router.get(
  "/perfil",
  auth.requireAuth,
  asyncRoute(async (req, res) => {
    const profile = await repo.getProfile(req.session.user.tipo, req.session.user.codigo);
    if (!profile) return res.status(404).json({ success: false, message: "Usuario no encontrado." });
    return ok(res, profile);
  })
);

router.post(
  "/usuarios/me/imagen",
  auth.requireAuth,
  asyncRoute(async (req, res) => {
    const url = String(req.body.url ?? "").trim();
    if (!url) return res.status(400).json({ success: false, message: "No se recibió ninguna URL." });
    await repo.updateImage(req.session.user.tipo, req.session.user.codigo, url);
    return res.json({ success: true, message: "Imagen guardada correctamente.", url });
  })
);

router.get(
  "/usuarios/me/configuracion",
  auth.requireAdmin,
  asyncRoute(async (req, res) => {
    const configuracion = await repo.getConfig(req.session.user.codigo);
    return ok(res, { configuracion });
  })
);

const saveConfig = asyncRoute(async (req, res) => {
  const value = (req.body && req.body.configuracion) || req.body || {};
  const configuracion = await repo.setConfig(req.session.user.codigo, value);
  if (!configuracion) return res.status(404).json({ success: false, message: "No se encontró el administrador." });
  return res.json({ success: true, message: "Configuración guardada.", configuracion });
});
router.put("/usuarios/me/configuracion", auth.requireAdmin, saveConfig);
router.post("/usuarios/me/configuracion", auth.requireAdmin, saveConfig);

router.get(
  "/usuarios/admins",
  auth.requireAuth,
  asyncRoute(async (req, res) => {
    const detalle = req.query.detalle === "1" || req.query.detalle === "true";
    const key = `admins:${detalle ? "full" : "basic"}:${req.query.limit || 100}:${req.query.offset || 0}`;
    const result = await cache.wrap(key, 15_000, () =>
      repo.listAdmins({ detalle, limit: Number(req.query.limit || 100), offset: Number(req.query.offset || 0) })
    );
    return ok(res, result.items, { meta: { total: result.total } });
  })
);

router.get(
  "/usuarios",
  auth.requireAuth,
  asyncRoute(async (req, res) => {
    const detalle = req.query.detalle === "1" || req.query.tabla === "admin";
    const result = await cache.wrap(`admins:${detalle ? "full" : "basic"}`, 15_000, () =>
      repo.listAdmins({ detalle })
    );
    return ok(res, result.items, { meta: { total: result.total } });
  })
);

/* ------------------------------------------------------------------ */
/* Espacios                                                            */
/* ------------------------------------------------------------------ */

router.get(
  "/espacios/codigos-sedes",
  asyncRoute(async (req, res) => {
    const result = await cache.wrap("espacios:codigos-sedes", 30_000, () => repo.listEspacios({ limit: 200 }));
    return res.json({
      success: true,
      codigos: result.items.map((e) => ({ codigo_espacio: e.codigo_espacio, sede: e.sede })),
    });
  })
);

router.get(
  "/espacios/:codigo/existe",
  asyncRoute(async (req, res) => {
    const espacio = await repo.getEspacio(req.params.codigo);
    return res.json({ isValid: Boolean(espacio), exists: Boolean(espacio) });
  })
);

router.get(
  "/espacios",
  asyncRoute(async (req, res) => {
    const q = {
      sede: req.query.sede,
      estado: req.query.estado,
      q: req.query.q,
      limit: req.query.limit,
      offset: req.query.offset,
    };
    const key = `espacios:list:${JSON.stringify(q)}`;
    const result = await cache.wrap(key, 30_000, () => repo.listEspacios(q));
    return res.json({
      success: true,
      data: result.items,
      total: result.total,
      meta: { total: result.total, limit: Number(q.limit) || 50, offset: Number(q.offset) || 0, cached: true },
    });
  })
);

router.get(
  "/espacios/:codigo",
  asyncRoute(async (req, res) => {
    const espacio = await repo.getEspacio(req.params.codigo);
    if (!espacio) return res.status(404).json({ success: false, message: "Código de espacio no encontrado." });
    return ok(res, espacio);
  })
);

router.post(
  "/espacios",
  auth.requireAdmin,
  asyncRoute(async (req, res) => {
    const espacio = await repo.createEspacio(req.body || {});
    invalidate("espacios");
    return res.status(201).json({ success: true, data: espacio, message: "Espacio creado." });
  })
);

router.put(
  "/espacios/:codigo",
  auth.requireAdmin,
  asyncRoute(async (req, res) => {
    const espacio = await repo.updateEspacio(req.params.codigo, req.body || {});
    invalidate("espacios");
    return res.json({ success: true, data: espacio, message: "Espacio actualizado." });
  })
);

router.delete(
  "/espacios/:codigo",
  auth.requireAdmin,
  asyncRoute(async (req, res) => {
    const removed = await repo.deleteEspacio(req.params.codigo);
    invalidate("espacios");
    return res.json({ success: removed, message: removed ? "Espacio eliminado." : "Espacio no encontrado." });
  })
);

/* ------------------------------------------------------------------ */
/* Solicitudes                                                         */
/* ------------------------------------------------------------------ */

router.get(
  "/solicitudes/resumen",
  asyncRoute(async (req, res) => {
    const resumen = await cache.wrap("solicitudes:resumen", 10_000, () => repo.resumenSolicitudes());
    return res.json(resumen);
  })
);

router.get(
  "/solicitudes",
  asyncRoute(async (req, res) => {
    const q = {
      estado: req.query.estado,
      fecha: req.query.fecha,
      sede: req.query.sede,
      q: req.query.q,
      limit: req.query.limit,
      offset: req.query.offset,
    };
    const key = `solicitudes:list:${JSON.stringify(q)}`;
    const result = await cache.wrap(key, 8_000, () => repo.listSolicitudes(q));
    return res.json({
      success: true,
      data: result.items,
      total: result.total,
      meta: { total: result.total, limit: Number(q.limit) || 50, offset: Number(q.offset) || 0 },
    });
  })
);

router.post(
  "/solicitudes/consultar",
  asyncRoute(async (req, res) => {
    const solicitud = await repo.getSolicitud(req.body.id);
    if (!solicitud) return res.status(404).json({ success: false, message: "No se encontró la solicitud." });
    return ok(res, solicitud);
  })
);

router.get(
  "/solicitudes/:id",
  asyncRoute(async (req, res) => {
    const solicitud = await repo.getSolicitud(req.params.id);
    if (!solicitud) return res.status(404).json({ success: false, message: "No se encontró la solicitud." });
    return ok(res, solicitud);
  })
);

router.post(
  "/solicitudes",
  asyncRoute(async (req, res) => {
    const solicitud = await repo.createSolicitud(req.body || {});
    invalidate("solicitudes", "sistema");
    return res.status(201).json({ success: true, data: solicitud, message: "Solicitud enviada con éxito." });
  })
);

router.put(
  "/solicitudes/:id",
  auth.requireAdmin,
  asyncRoute(async (req, res) => {
    const solicitud = await repo.updateSolicitud(req.params.id, req.body || {});
    invalidate("solicitudes", "sistema");
    return res.json({ success: true, data: solicitud, message: "Solicitud actualizada." });
  })
);

router.patch(
  "/solicitudes/:id/estado",
  auth.requireAdmin,
  asyncRoute(async (req, res) => {
    const { estado } = req.body || {};
    const solicitud = await repo.setSolicitudEstado(req.params.id, estado);
    if (!solicitud) return res.status(404).json({ success: false, message: "Solicitud no encontrada." });
    invalidate("solicitudes", "sistema");
    return res.json({ success: true, data: solicitud, message: "Estado actualizado correctamente." });
  })
);

router.post(
  "/solicitudes/estado",
  auth.requireAdmin,
  asyncRoute(async (req, res) => {
    const body = req.body || {};
    const cambios = await repo.updateEstadoPorCodigo({
      codigo: body.codigo_solicitud ?? body.codigoSolicitud,
      fecha: body.fecha,
      estado: body.estado,
    });
    invalidate("solicitudes", "sistema");
    return res.json({
      success: cambios > 0,
      message: cambios > 0 ? "Estado actualizado correctamente." : "No se encontró la solicitud.",
      updated: cambios,
    });
  })
);

router.delete(
  "/solicitudes/:id",
  auth.requireAdmin,
  asyncRoute(async (req, res) => {
    const removed = await repo.deleteSolicitud(req.params.id);
    invalidate("solicitudes", "sistema");
    return res.json({ success: removed, message: removed ? "Solicitud eliminada con éxito." : "Solicitud no encontrada." });
  })
);

/* ------------------------------------------------------------------ */
/* Eventos                                                             */
/* ------------------------------------------------------------------ */

router.get(
  "/eventos/mios",
  auth.requireAuth,
  asyncRoute(async (req, res) => {
    const eventos = await repo.eventosParaUsuario(req.session.user.codigo);
    return res.json({
      eventos,
      es_admin_especial: req.session.user.codigo === "202156016",
    });
  })
);

router.get(
  "/eventos/estadisticas",
  auth.requireAdmin,
  asyncRoute(async (req, res) => {
    const stats = await cache.wrap("eventos:stats", 15_000, () => repo.estadisticasEventos());
    return ok(res, stats);
  })
);

router.get(
  "/eventos/buscar",
  asyncRoute(async (req, res) => {
    const { nombre, fecha } = req.query;
    if (!nombre || !fecha) return res.status(400).json({ success: false, message: "Faltan datos." });
    const evento = await repo.findEvento(String(nombre), String(fecha));
    if (!evento) return res.status(404).json({ success: false, message: "Evento no encontrado." });
    return res.json({ success: true, ...evento });
  })
);

router.get(
  "/eventos",
  asyncRoute(async (req, res) => {
    const q = {
      mes: req.query.mes,
      anio: req.query.anio,
      sede: req.query.sede,
      tipo: req.query.tipo,
      fecha: req.query.fecha,
      limit: req.query.limit,
      offset: req.query.offset,
    };
    const key = `eventos:list:${JSON.stringify(q)}`;
    const result = await cache.wrap(key, 20_000, () => repo.listEventos(q));
    return res.json({ success: true, data: result.items, total: result.total, meta: { total: result.total } });
  })
);

router.get(
  "/eventos/:id",
  asyncRoute(async (req, res) => {
    const evento = await repo.getEvento(req.params.id);
    if (!evento) return res.status(404).json({ status: "error", message: "Evento no encontrado." });
    return res.json({ status: "success", success: true, data: evento });
  })
);

router.post(
  "/eventos",
  auth.requireAdmin,
  asyncRoute(async (req, res) => {
    const evento = await repo.createEvento(req.body || {});
    invalidate("eventos", "sistema");
    return res.status(201).json({ success: true, data: evento, message: "Evento guardado correctamente." });
  })
);

router.put(
  "/eventos/:id",
  auth.requireAdmin,
  asyncRoute(async (req, res) => {
    const evento = await repo.updateEvento(req.params.id, req.body || {});
    invalidate("eventos", "sistema");
    return res.json({ success: true, data: evento, message: "Evento actualizado correctamente." });
  })
);

router.post(
  "/eventos/:id/visto",
  auth.requireAuth,
  asyncRoute(async (req, res) => {
    const result = await repo.markVisto(req.params.id, req.session.user.codigo);
    invalidate("eventos:stats");
    return res.json({
      success: true,
      already: result.already,
      message: result.already ? "ya_visto" : "success",
    });
  })
);

/* ------------------------------------------------------------------ */
/* Mensajes                                                            */
/* ------------------------------------------------------------------ */

router.get(
  "/mensajes",
  auth.requireAuth,
  asyncRoute(async (req, res) => {
    const receptor = req.query.receptor || req.session.user.codigo;
    if (!receptor) return res.status(400).json({ success: false, message: "No se recibió el receptor." });
    const result = await repo.listMensajes(receptor, {
      limit: req.query.limit,
      offset: req.query.offset,
    });
    return res.json({ success: true, data: result.items, total: result.total });
  })
);

router.post(
  "/mensajes",
  auth.requireAuth,
  asyncRoute(async (req, res) => {
    const body = req.body || {};
    const mensaje = await repo.createMensaje({
      emisor: req.session.user.codigo,
      receptor: body.receptor,
      mensaje: body.mensaje,
    });
    return res.status(201).json({ success: true, data: mensaje, message: "Mensaje enviado." });
  })
);

/* ------------------------------------------------------------------ */
/* Sistema                                                             */
/* ------------------------------------------------------------------ */

router.get("/health", (req, res) => {
  const dbStatus = db.status();
  return res.json({
    success: true,
    status: dbStatus.ready ? "ok" : "degraded",
    mode: dbStatus.mode,
    db: dbStatus,
    cache: cache.stats(),
    uptime: Math.round(process.uptime()),
    version: require("../package.json").version,
    now: new Date().toISOString(),
  });
});

router.get(
  "/dashboard",
  auth.requireAuth,
  asyncRoute(async (req, res) => {
    const data = await cache.wrap("sistema:dashboard", 10_000, () => repo.dashboard());
    return ok(res, data);
  })
);

router.get("/info", (req, res) => {
  return res.json({
    success: true,
    name: "Univalle Espacios API",
    version: require("../package.json").version,
    docs: "/api-docs",
    openapi: "/api/openapi.json",
    endpoints: {
      auth: ["/api/auth/login", "/api/auth/me", "/api/auth/logout", "/api/auth/recuperar", "/api/auth/password"],
      espacios: ["/api/espacios", "/api/espacios/:codigo"],
      solicitudes: ["/api/solicitudes", "/api/solicitudes/:id", "/api/solicitudes/resumen"],
      eventos: ["/api/eventos", "/api/eventos/mios", "/api/eventos/estadisticas"],
      mensajes: ["/api/mensajes"],
      usuarios: ["/api/usuarios/me", "/api/usuarios/admins"],
      sistema: ["/api/health", "/api/dashboard"],
    },
  });
});

module.exports = router;
