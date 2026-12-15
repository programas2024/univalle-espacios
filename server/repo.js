"use strict";

const db = require("./db");

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

const ESTADOS_SOLICITUD = ["Pendiente", "Aprobado", "Rechazado"];
const ESTADOS_ESPACIO = ["Disponible", "Ocupado", "Mantenimiento"];
const SEDES = ["cali", "caicedonia", "sevilla"];

const DEFAULT_CONFIG = {
  nombre: true,
  apellidos: true,
  edad: true,
  genero: true,
  correo: true,
  pais: true,
  sede: true,
};

function clean(value) {
  if (value === undefined || value === null) return null;
  const text = String(value).trim();
  return text === "" ? null : text;
}

function int(value) {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : null;
}

function limitOf(value, max = 200) {
  const n = int(value);
  if (!n || n < 1) return 50;
  return Math.min(n, max);
}

function offsetOf(value) {
  const n = int(value);
  return n && n > 0 ? n : 0;
}

function norm(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function like(needle) {
  return `%${clean(needle) || ""}%`;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function addDaysISO(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

/* ------------------------------------------------------------------ */
/* Usuarios / autenticación                                            */
/* ------------------------------------------------------------------ */

async function findUser(tipo, codigo) {
  if (!codigo) return null;
  if (tipo === "admin") {
    const rows = await db.query(
      `SELECT codigo_admin, "contraseña", correo, nombre, apellidos, sede, pais, ping,
              configuracion, url, ultima_actividad::text AS ultima_actividad
       FROM admin WHERE codigo_admin = $1 LIMIT 1`,
      [String(codigo)]
    );
    return rows.rows[0] || null;
  }
  const rows = await db.query(
    `SELECT codigo, "contraseña", correo, sede, pais, url,
            ultima_actividad::text AS ultima_actividad
     FROM estudiante WHERE codigo = $1 LIMIT 1`,
    [String(codigo)]
  );
  return rows.rows[0] || null;
}

async function touchUser(tipo, codigo) {
  const table = tipo === "admin" ? "admin" : "estudiante";
  const field = tipo === "admin" ? "codigo_admin" : "codigo";
  await db.query(`UPDATE ${table} SET ultima_actividad = now() WHERE ${field} = $1`, [String(codigo)]);
}

async function verifyName(tipo, codigo, nombre) {
  if (!codigo || !nombre) return false;
  const table = tipo === "admin" ? "admin" : "estudiante";
  const field = tipo === "admin" ? "codigo_admin" : "codigo";

  if (tipo === "admin") {
    // Admin tiene columna 'nombre'
    const rows = await db.query(
      `SELECT 1 FROM ${table} WHERE ${field} = $1 AND LOWER(TRIM(nombre)) = LOWER(TRIM($2)) LIMIT 1`,
      [String(codigo), String(nombre)]
    );
    return rows.rowCount > 0;
  }

  // Estudiante no tiene columna 'nombre' en la tabla actual
  // Verificamos que el código exista y opcionalmente comparamos con el prefijo del correo
  const rows = await db.query(
    `SELECT correo FROM ${table} WHERE ${field} = $1 LIMIT 1`,
    [String(codigo)]
  );
  if (rows.rowCount === 0) return false;

  const correo = rows.rows[0].correo || "";
  const prefix = correo.split("@")[0].toLowerCase().trim();
  const inputNombre = String(nombre).toLowerCase().trim();

  // Acepta coincidencia exacta, prefijo del correo, o si el correo contiene el nombre
  return inputNombre === prefix || correo.toLowerCase().includes(inputNombre) || inputNombre.includes(prefix);
}

async function updatePassword(tipo, codigo, hash) {
  const table = tipo === "admin" ? "admin" : "estudiante";
  const field = tipo === "admin" ? "codigo_admin" : "codigo";
  const res = await db.query(`UPDATE ${table} SET "contraseña" = $1 WHERE ${field} = $2`, [hash, String(codigo)]);
  return res.rowCount > 0;
}

async function getProfile(tipo, codigo) {
  if (tipo === "admin") {
    const rows = await db.query(
      `SELECT codigo_admin, correo, pais, sede, nombre, apellidos, edad, genero, url,
              configuracion, ultima_actividad::text AS ultima_actividad
       FROM admin WHERE codigo_admin = $1 LIMIT 1`,
      [String(codigo)]
    );
    const user = rows.rows[0];
    if (!user) return null;
    return {
      ...user,
      codigo: user.codigo_admin,
      tipo: "admin",
      tipo_admin: user.codigo_admin === "202156016" ? "Especial" : "Normal",
      configuracion: { ...DEFAULT_CONFIG, ...(user.configuracion || {}) },
    };
  }
  const rows = await db.query(
    `SELECT codigo, correo, pais, sede, url, ultima_actividad::text AS ultima_actividad
     FROM estudiante WHERE codigo = $1 LIMIT 1`,
    [String(codigo)]
  );
  const user = rows.rows[0];
  return user ? { ...user, tipo: "estudiante" } : null;
}

async function updateImage(tipo, codigo, url) {
  const table = tipo === "admin" ? "admin" : "estudiante";
  const field = tipo === "admin" ? "codigo_admin" : "codigo";
  const res = await db.query(`UPDATE ${table} SET url = $1 WHERE ${field} = $2`, [url, String(codigo)]);
  return res.rowCount > 0;
}

async function getConfig(codigo) {
  const rows = await db.query(`SELECT configuracion FROM admin WHERE codigo_admin = $1`, [String(codigo)]);
  if (!rows.rows.length) return { ...DEFAULT_CONFIG };
  return { ...DEFAULT_CONFIG, ...(rows.rows[0].configuracion || {}) };
}

async function setConfig(codigo, value) {
  const merged = { ...DEFAULT_CONFIG, ...value };
  const res = await db.query(
    `UPDATE admin SET configuracion = $1::jsonb WHERE codigo_admin = $2`,
    [JSON.stringify(merged), String(codigo)]
  );
  return res.rowCount > 0 ? merged : null;
}

async function listAdmins({ detalle = false, limit = 100, offset = 0 } = {}) {
  const fields = detalle
    ? `codigo_admin, correo, pais, sede, nombre, apellidos, url, ultima_actividad::text AS ultima_actividad,
       CASE WHEN ultima_actividad IS NOT NULL AND ultima_actividad > now() - interval '5 minutes'
            THEN 1 ELSE 0 END AS conectado`
    : `codigo_admin, sede, url, ultima_actividad::text AS ultima_actividad,
       CASE WHEN ultima_actividad IS NOT NULL AND ultima_actividad > now() - interval '5 minutes'
            THEN 1 ELSE 0 END AS conectado`;
  const rows = await db.query(
    `SELECT ${fields}, COUNT(*) OVER() AS total
     FROM admin
     WHERE codigo_admin <> '3'
     ORDER BY codigo_admin
     LIMIT $1 OFFSET $2`,
    [limit, offset]
  );
  const items = rows.rows.map((row) => ({
    ...row,
    url: row.url || "/img/universidad2.png",
    tipo_admin: row.codigo_admin === "202156016" ? "Especial" : "Normal",
    total: undefined,
  }));
  const total = rows.rows[0] ? Number(rows.rows[0].total) : 0;
  return { items, total };
}

/* ------------------------------------------------------------------ */
/* Espacios                                                            */
/* ------------------------------------------------------------------ */

async function listEspacios(opts = {}) {
  const limit = limitOf(opts.limit);
  const offset = offsetOf(opts.offset);
  const rows = await db.query(
    `SELECT codigo_espacio, nombre, descripcion, capacidad, estado, sede,
            COALESCE(ubicacion, sede) AS ubicacion, COUNT(*) OVER() AS total
     FROM espacios
     WHERE ($1::text IS NULL OR sede ILIKE $1)
       AND ($2::text IS NULL OR estado = $2)
       AND ($3::text IS NULL OR nombre ILIKE $3 OR codigo_espacio ILIKE $3 OR descripcion ILIKE $3)
     ORDER BY sede NULLS LAST, nombre
     LIMIT $4 OFFSET $5`,
    [clean(opts.sede), clean(opts.estado), clean(opts.q) ? like(opts.q) : null, limit, offset]
  );
  const items = rows.rows.map(({ total, ...row }) => row);
  const total = rows.rows[0] ? Number(rows.rows[0].total) : 0;
  return { items, total };
}

async function getEspacio(codigo) {
  if (!codigo) return null;
  const rows = await db.query(
    `SELECT codigo_espacio, nombre, descripcion, capacidad, estado, sede,
            COALESCE(ubicacion, sede) AS ubicacion
     FROM espacios WHERE codigo_espacio = $1 LIMIT 1`,
    [String(codigo)]
  );
  return rows.rows[0] || null;
}

async function createEspacio(data) {
  const payload = {
    codigo_espacio: clean(data.codigo_espacio ?? data.codigo),
    nombre: clean(data.nombre),
    descripcion: clean(data.descripcion),
    capacidad: int(data.capacidad),
    estado: ESTADOS_ESPACIO.includes(data.estado) ? data.estado : "Disponible",
    sede: clean(data.sede) || clean(data.ubicacion),
    ubicacion: clean(data.ubicacion) || clean(data.sede),
  };
  if (!payload.codigo_espacio || !payload.nombre) {
    const err = new Error("El código y el nombre del espacio son obligatorios.");
    err.status = 400;
    throw err;
  }
  if (payload.estado && !ESTADOS_ESPACIO.includes(payload.estado)) {
    const err = new Error("Estado de espacio no válido.");
    err.status = 400;
    throw err;
  }
  const rows = await db.query(
    `INSERT INTO espacios (codigo_espacio, nombre, descripcion, capacidad, estado, sede, ubicacion)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING codigo_espacio, nombre, descripcion, capacidad, estado, sede,
               COALESCE(ubicacion, sede) AS ubicacion`,
    [payload.codigo_espacio, payload.nombre, payload.descripcion, payload.capacidad, payload.estado, payload.sede, payload.ubicacion]
  );
  return rows.rows[0];
}

async function updateEspacio(codigo, data) {
  const actual = await getEspacio(codigo);
  if (!actual) {
    const err = new Error("El espacio no existe.");
    err.status = 404;
    throw err;
  }
  if (data.estado && !ESTADOS_ESPACIO.includes(data.estado)) {
    const err = new Error("Estado de espacio no válido.");
    err.status = 400;
    throw err;
  }
  const merged = {
    ...actual,
    nombre: clean(data.nombre) ?? actual.nombre,
    descripcion: clean(data.descripcion) ?? actual.descripcion,
    capacidad: int(data.capacidad) ?? actual.capacidad,
    estado: data.estado || actual.estado,
    sede: clean(data.sede) ?? actual.sede,
    ubicacion: clean(data.ubicacion) ?? actual.ubicacion,
  };
  const rows = await db.query(
    `UPDATE espacios
     SET nombre = $2, descripcion = $3, capacidad = $4, estado = $5, sede = $6, ubicacion = $7
     WHERE codigo_espacio = $1
     RETURNING codigo_espacio, nombre, descripcion, capacidad, estado, sede,
               COALESCE(ubicacion, sede) AS ubicacion`,
    [String(codigo), merged.nombre, merged.descripcion, merged.capacidad, merged.estado, merged.sede, merged.ubicacion]
  );
  return rows.rows[0];
}

async function deleteEspacio(codigo) {
  return db.tx(async (client) => {
    await client.query(`UPDATE solicitudes SET codigo_espacio = NULL WHERE codigo_espacio = $1`, [String(codigo)]);
    const res = await client.query(`DELETE FROM espacios WHERE codigo_espacio = $1`, [String(codigo)]);
    return res.rowCount > 0;
  });
}

function filterSolicitudes(items, opts = {}) {
  const q = norm(opts.q);
  return items.filter((item) => {
    if (opts.estado && item.estado !== opts.estado) return false;
    if (opts.fecha && String(item.fecha).slice(0, 10) !== String(opts.fecha).slice(0, 10)) return false;
    if (opts.sede && norm(item.lugar) !== norm(opts.sede)) return false;
    if (opts.codigo && String(item.codigo_solicitud) !== String(opts.codigo)) return false;
    if (q) {
      const hay = norm(item.codigo_solicitud) + " " + norm(item.nombre_espacio) + " " + norm(item.descripcion) + " " + norm(item.lugar);
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });
}

async function listSolicitudes(opts = {}) {
  const limit = limitOf(opts.limit);
  const offset = offsetOf(opts.offset);
  const rows = await db.query(
    `SELECT id, codigo_solicitud, codigo_espacio, nombre_espacio, descripcion, lugar,
            capacidad, hora::text AS hora, hora_inicio::text AS hora_inicio,
            hora_finalizacion::text AS hora_finalizacion, fecha::text AS fecha, estado,
            created_at::text AS created_at, COUNT(*) OVER() AS total
     FROM solicitudes
     WHERE ($1::text IS NULL OR estado = $1)
       AND ($2::text IS NULL OR fecha::text = $2)
       AND ($3::text IS NULL OR lugar ILIKE $3)
       AND ($4::text IS NULL OR codigo_solicitud ILIKE $4 OR nombre_espacio ILIKE $4 OR descripcion ILIKE $4)
     ORDER BY fecha DESC, id DESC
     LIMIT $5 OFFSET $6`,
    [clean(opts.estado), clean(opts.fecha), clean(opts.sede) ? like(opts.sede) : null, clean(opts.q) ? like(opts.q) : null, limit, offset]
  );
  const items = rows.rows.map(({ total, ...row }) => row);
  const total = rows.rows[0] ? Number(rows.rows[0].total) : 0;
  return { items, total };
}

async function getSolicitud(id) {
  const n = int(id);
  if (!n) return null;
  const rows = await db.query(
    `SELECT id, codigo_solicitud, codigo_espacio, nombre_espacio, descripcion, lugar,
            capacidad, hora::text AS hora, hora_inicio::text AS hora_inicio,
            hora_finalizacion::text AS hora_finalizacion, fecha::text AS fecha, estado
     FROM solicitudes WHERE id = $1 LIMIT 1`,
    [n]
  );
  return rows.rows[0] || null;
}

async function createSolicitud(data) {
  const codigo = clean(data.codigo_espacio) || clean(data.codigo);
  const nombre = clean(data.nombre_espacio) || clean(data.nombre);
  if (!nombre) {
    const err = new Error("El nombre del espacio es obligatorio.");
    err.status = 400;
    throw err;
  }
  const fecha = clean(data.fecha);
  if (!fecha) {
    const err = new Error("La fecha es obligatoria.");
    err.status = 400;
    throw err;
  }
  const horaInicio = clean(data.hora_inicio) || clean(data.hora) || "08:00";
  const horaFin = clean(data.hora_finalizacion) || clean(data.hora_fin) || null;
  const codigoSolicitud = clean(data.codigo_solicitud) || codigo || `SOL-${Date.now().toString().slice(-6)}`;
  const payload = {
    codigo_solicitud: codigoSolicitud,
    codigo_espacio: codigo,
    nombre_espacio: nombre,
    descripcion: clean(data.descripcion),
    lugar: clean(data.lugar) || clean(data.sede),
    capacidad: int(data.capacidad),
    hora: clean(data.hora) || horaInicio,
    hora_inicio: horaInicio,
    hora_finalizacion: horaFin,
    fecha,
    estado: ESTADOS_SOLICITUD.includes(data.estado) ? data.estado : "Pendiente",
  };
  const rows = await db.query(
    `INSERT INTO solicitudes
       (codigo_solicitud, codigo_espacio, nombre_espacio, descripcion, lugar, capacidad,
        hora, hora_inicio, hora_finalizacion, fecha, estado)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     ON CONFLICT (codigo_solicitud, fecha, hora_inicio) DO UPDATE SET
       nombre_espacio = EXCLUDED.nombre_espacio,
       descripcion = EXCLUDED.descripcion,
       lugar = EXCLUDED.lugar,
       capacidad = EXCLUDED.capacidad,
       hora_finalizacion = EXCLUDED.hora_finalizacion
     RETURNING id, codigo_solicitud, codigo_espacio, nombre_espacio, descripcion, lugar,
               capacidad, hora::text AS hora, hora_inicio::text AS hora_inicio,
               hora_finalizacion::text AS hora_finalizacion, fecha::text AS fecha, estado`,
    [payload.codigo_solicitud, payload.codigo_espacio, payload.nombre_espacio, payload.descripcion, payload.lugar,
      payload.capacidad, payload.hora, payload.hora_inicio, payload.hora_finalizacion, payload.fecha, payload.estado]
  );
  return rows.rows[0];
}

async function updateSolicitud(id, data) {
  const actual = await getSolicitud(id);
  if (!actual) {
    const err = new Error("La solicitud no existe.");
    err.status = 404;
    throw err;
  }
  if (data.estado && !ESTADOS_SOLICITUD.includes(data.estado)) {
    const err = new Error("Estado de solicitud no válido.");
    err.status = 400;
    throw err;
  }
  const merged = {
    ...actual,
    codigo_espacio: clean(data.codigo_espacio ?? data.codigoEspacio) ?? actual.codigo_espacio,
    nombre_espacio: clean(data.nombre_espacio ?? data.nombreEspacio) ?? actual.nombre_espacio,
    descripcion: clean(data.descripcion) ?? actual.descripcion,
    lugar: clean(data.lugar) ?? actual.lugar,
    capacidad: int(data.capacidad) ?? actual.capacidad,
    hora: clean(data.hora) ?? actual.hora,
    hora_inicio: clean(data.hora_inicio) ?? actual.hora_inicio,
    hora_finalizacion: clean(data.hora_finalizacion ?? data.hora_fin) ?? actual.hora_finalizacion,
    fecha: clean(data.fecha) ?? actual.fecha,
    estado: data.estado || actual.estado,
  };
  const rows = await db.query(
    `UPDATE solicitudes SET codigo_espacio=$2, nombre_espacio=$3, descripcion=$4, lugar=$5,
            capacidad=$6, hora=$7, hora_inicio=$8, hora_finalizacion=$9, fecha=$10, estado=$11
     WHERE id=$1
     RETURNING id, codigo_solicitud, codigo_espacio, nombre_espacio, descripcion, lugar,
               capacidad, hora::text AS hora, hora_inicio::text AS hora_inicio,
               hora_finalizacion::text AS hora_finalizacion, fecha::text AS fecha, estado`,
    [Number(id), merged.codigo_espacio, merged.nombre_espacio, merged.descripcion, merged.lugar,
      merged.capacidad, merged.hora, merged.hora_inicio, merged.hora_finalizacion, merged.fecha, merged.estado]
  );
  return rows.rows[0];
}

async function setSolicitudEstado(id, estado) {
  if (!ESTADOS_SOLICITUD.includes(estado)) {
    const err = new Error("Estado de solicitud no válido.");
    err.status = 400;
    throw err;
  }
  const rows = await db.query(
    `UPDATE solicitudes SET estado = $1 WHERE id = $2 RETURNING id, estado`,
    [estado, Number(id)]
  );
  return rows.rows[0] || null;
}

async function updateEstadoPorCodigo({ codigo, fecha, estado }) {
  if (!ESTADOS_SOLICITUD.includes(estado)) {
    const err = new Error("Estado de solicitud no válido.");
    err.status = 400;
    throw err;
  }
  const res = await db.query(
    `UPDATE solicitudes SET estado = $1 WHERE codigo_solicitud = $2 AND fecha = $3`,
    [estado, String(codigo), String(fecha).slice(0, 10)]
  );
  return res.rowCount;
}

async function deleteSolicitud(id) {
  const res = await db.query(`DELETE FROM solicitudes WHERE id = $1`, [Number(id)]);
  return res.rowCount > 0;
}

async function resumenSolicitudes() {
  const rows = await db.query(
    `SELECT
       COUNT(*) FILTER (WHERE estado = 'Aprobado')::int AS "Aprobado",
       COUNT(*) FILTER (WHERE estado = 'Rechazado')::int AS "Rechazado",
       COUNT(*) FILTER (WHERE estado = 'Pendiente')::int AS "Pendiente",
       COUNT(*)::int AS total,
       COUNT(*) FILTER (WHERE fecha = CURRENT_DATE)::int AS hoy
     FROM solicitudes`
  );
  return rows.rows[0];
}

/* ------------------------------------------------------------------ */
/* Eventos                                                             */
/* ------------------------------------------------------------------ */

function monthRange(mes, anio) {
  const now = new Date();
  const m = int(mes) || now.getMonth() + 1;
  const y = int(anio) || now.getFullYear();
  const start = new Date(Date.UTC(y, m - 1, 1));
  const end = new Date(Date.UTC(y, m, 1));
  return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
}

async function listEventos(opts = {}) {
  const limit = limitOf(opts.limit, 500);
  const offset = offsetOf(opts.offset);
  const range = opts.mes || opts.anio ? monthRange(opts.mes, opts.anio) : null;
  const rows = await db.query(
    `SELECT id, nombre, descripcion, fecha::text AS fecha, hora_inicio::text AS hora_inicio,
            hora_fin::text AS hora_fin, tipo_usuario, sede, lugar, COUNT(*) OVER() AS total
     FROM eventos
     WHERE ($1::date IS NULL OR fecha >= $1::date)
       AND ($2::date IS NULL OR fecha < $2::date)
       AND ($3::text IS NULL OR sede ILIKE $3)
       AND ($4::text IS NULL OR tipo_usuario = $4)
     ORDER BY fecha, hora_inicio
     LIMIT $5 OFFSET $6`,
    [range ? range.start : null, range ? range.end : null, clean(opts.sede), clean(opts.tipo), limit, offset]
  );
  const items = rows.rows.map(({ total, ...row }) => row);
  const total = rows.rows[0] ? Number(rows.rows[0].total) : 0;
  return { items, total };
}

async function getEvento(id) {
  const n = int(id);
  if (!n) return null;
  const rows = await db.query(
    `SELECT id, nombre, descripcion, fecha::text AS fecha, hora_inicio::text AS hora_inicio,
            hora_fin::text AS hora_fin, tipo_usuario, sede, lugar
     FROM eventos WHERE id = $1 LIMIT 1`,
    [n]
  );
  return rows.rows[0] || null;
}

async function createEvento(data) {
  const nombre = clean(data.nombre);
  const fecha = clean(data.fecha);
  if (!nombre || !fecha) {
    const err = new Error("El nombre y la fecha del evento son obligatorios.");
    err.status = 400;
    throw err;
  }
  const tipo = norm(data.tipo_usuario || "estudiantes") === "administradores" ? "administradores" : "estudiantes";
  const sede = norm(data.sede || "");
  const payload = {
    nombre,
    descripcion: clean(data.descripcion),
    fecha,
    hora_inicio: clean(data.hora_inicio),
    hora_fin: clean(data.hora_fin),
    tipo_usuario: tipo,
    sede: SEDES.includes(sede) ? sede : clean(data.sede),
    lugar: clean(data.lugar),
  };
  const rows = await db.query(
    `INSERT INTO eventos (nombre, descripcion, fecha, hora_inicio, hora_fin, tipo_usuario, sede, lugar)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     RETURNING id, nombre, descripcion, fecha::text AS fecha, hora_inicio::text AS hora_inicio,
               hora_fin::text AS hora_fin, tipo_usuario, sede, lugar`,
    [payload.nombre, payload.descripcion, payload.fecha, payload.hora_inicio, payload.hora_fin, payload.tipo_usuario, payload.sede, payload.lugar]
  );
  return rows.rows[0];
}

async function updateEvento(id, data) {
  const actual = await getEvento(id);
  if (!actual) {
    const err = new Error("El evento no existe.");
    err.status = 404;
    throw err;
  }
  const merged = {
    ...actual,
    nombre: clean(data.nombre) ?? actual.nombre,
    descripcion: clean(data.descripcion) ?? actual.descripcion,
    fecha: clean(data.fecha) ?? actual.fecha,
    hora_inicio: clean(data.hora_inicio) ?? actual.hora_inicio,
    hora_fin: clean(data.hora_fin) ?? actual.hora_fin,
    tipo_usuario: clean(data.tipo_usuario) ?? actual.tipo_usuario,
    sede: clean(data.sede) ?? actual.sede,
    lugar: clean(data.lugar) ?? actual.lugar,
  };
  const rows = await db.query(
    `UPDATE eventos SET nombre=$2, descripcion=$3, fecha=$4, hora_inicio=$5, hora_fin=$6,
            tipo_usuario=$7, sede=$8, lugar=$9 WHERE id=$1
     RETURNING id, nombre, descripcion, fecha::text AS fecha, hora_inicio::text AS hora_inicio,
               hora_fin::text AS hora_fin, tipo_usuario, sede, lugar`,
    [Number(id), merged.nombre, merged.descripcion, merged.fecha, merged.hora_inicio, merged.hora_fin, merged.tipo_usuario, merged.sede, merged.lugar]
  );
  return rows.rows[0];
}

async function findEvento(nombre, fecha) {
  const rows = await db.query(
    `SELECT id, nombre, descripcion, fecha::text AS fecha, hora_inicio::text AS hora_inicio,
            hora_fin::text AS hora_fin, tipo_usuario, sede, lugar
     FROM eventos WHERE lower(nombre) = lower($1) AND fecha = $2 LIMIT 1`,
    [nombre, fecha]
  );
  return rows.rows[0] || null;
}

async function eventosParaUsuario(codigo) {
  const rows = await db.query(
    `SELECT e.id, e.nombre, e.descripcion, e.fecha::text AS fecha,
            e.hora_inicio::text AS hora_inicio, e.hora_fin::text AS hora_fin,
            e.tipo_usuario, e.sede, e.lugar, ev.visto
     FROM eventos e
     LEFT JOIN eventos_vistos ev ON ev.evento_id = e.id AND ev.codigo_admin = $1
     ORDER BY e.fecha DESC, e.hora_inicio DESC`,
    [String(codigo)]
  );
  return rows.rows;
}

async function markVisto(eventoId, codigo) {
  const res = await db.query(
    `INSERT INTO eventos_vistos (evento_id, codigo_admin, visto)
     VALUES ($1, $2, 1)
     ON CONFLICT (evento_id, codigo_admin) DO NOTHING
     RETURNING id`,
    [Number(eventoId), String(codigo)]
  );
  return { already: res.rowCount === 0 };
}

async function estadisticasEventos() {
  const rows = await db.query(
    `SELECT e.id AS evento_id, e.nombre AS evento_nombre, e.fecha::text AS fecha,
            COUNT(DISTINCT ev.codigo_admin) FILTER (WHERE a.codigo_admin IS NOT NULL)::int AS admins_vieron,
            COUNT(DISTINCT ev.codigo_admin) FILTER (WHERE s.codigo IS NOT NULL)::int AS estudiantes_vieron,
            COUNT(DISTINCT ev.codigo_admin)::int AS total_vistas
     FROM eventos e
     LEFT JOIN eventos_vistos ev ON ev.evento_id = e.id
     LEFT JOIN admin a ON a.codigo_admin = ev.codigo_admin
     LEFT JOIN estudiante s ON s.codigo = ev.codigo_admin
     GROUP BY e.id, e.nombre, e.fecha
     ORDER BY total_vistas DESC, e.fecha DESC`
  );
  const totals = await db.query(
    `SELECT
       (SELECT COUNT(*)::int FROM admin) AS admins,
       (SELECT COUNT(*)::int FROM estudiante) AS estudiantes,
       (SELECT COUNT(*)::int FROM eventos_vistos) AS vistas`
  );
  const t = totals.rows[0];
  const eventos = rows.rows;
  const adminsVieron = eventos.reduce((acc, ev) => acc + ev.admins_vieron, 0);
  const estVieron = eventos.reduce((acc, ev) => acc + ev.estudiantes_vieron, 0);
  return {
    eventos,
    totales: {
      vistas: t.vistas,
      admins: t.admins,
      estudiantes: t.estudiantes,
      admins_faltan: Math.max(0, t.admins - adminsVieron),
      estudiantes_faltan: Math.max(0, t.estudiantes - estVieron),
    },
    masVisto: eventos[0] || null,
    menosVisto: eventos.length ? eventos[eventos.length - 1] : null,
  };
}

/* ------------------------------------------------------------------ */
/* Mensajes                                                            */
/* ------------------------------------------------------------------ */

async function listMensajes(receptor, { limit = 50, offset = 0 } = {}) {
  const rows = await db.query(
    `SELECT id, emisor, receptor, mensaje, fecha_envio::text AS fecha_envio, COUNT(*) OVER() AS total
     FROM mensajes WHERE receptor = $1
     ORDER BY fecha_envio DESC
     LIMIT $2 OFFSET $3`,
    [String(receptor), limitOf(limit), offsetOf(offset)]
  );
  const items = rows.rows.map(({ total, ...row }) => row);
  return { items, total: rows.rows[0] ? Number(rows.rows[0].total) : 0 };
}

async function createMensaje({ emisor, receptor, mensaje }) {
  const text = clean(mensaje);
  if (!emisor || !receptor || !text) {
    const err = new Error("Emisor, receptor y mensaje son obligatorios.");
    err.status = 400;
    throw err;
  }
  const rows = await db.query(
    `INSERT INTO mensajes (emisor, receptor, mensaje) VALUES ($1,$2,$3)
     RETURNING id, emisor, receptor, mensaje, fecha_envio::text AS fecha_envio`,
    [String(emisor), String(receptor), text]
  );
  return rows.rows[0];
}

/* ------------------------------------------------------------------ */
/* Panel / métricas                                                    */
/* ------------------------------------------------------------------ */

async function dashboard() {
  const rows = await db.query(
    `SELECT
       (SELECT COUNT(*) FROM solicitudes WHERE estado='Pendiente')::int AS "solicitudesPendientes",
       (SELECT COUNT(*) FROM solicitudes WHERE estado='Aprobado')::int AS "solicitudesAprobadas",
       (SELECT COUNT(*) FROM solicitudes WHERE estado='Rechazado')::int AS "solicitudesRechazadas",
       (SELECT COUNT(*) FROM solicitudes)::int AS "solicitudesTotal",
       (SELECT COUNT(*) FROM espacios)::int AS "espaciosTotal",
       (SELECT COUNT(*) FROM espacios WHERE estado='Disponible')::int AS "espaciosDisponibles",
       (SELECT COUNT(*) FROM espacios WHERE estado='Ocupado')::int AS "espaciosOcupados",
       (SELECT COUNT(*) FROM espacios WHERE estado='Mantenimiento')::int AS "espaciosMantenimiento",
       (SELECT COUNT(*) FROM admin)::int AS "admins",
       (SELECT COUNT(*) FROM estudiante)::int AS "estudiantes",
       (SELECT COUNT(*) FROM admin WHERE ultima_actividad > now() - interval '5 minutes')::int AS "adminsConectados",
       (SELECT COUNT(*) FROM eventos WHERE fecha >= CURRENT_DATE)::int AS "eventosProximos",
       (SELECT COUNT(*) FROM mensajes)::int AS "mensajes"`
  );
  const r = rows.rows[0];
  return {
    solicitudes: { Pendiente: r.solicitudesPendientes, Aprobado: r.solicitudesAprobadas, Rechazado: r.solicitudesRechazadas, total: r.solicitudesTotal },
    espacios: { total: r.espaciosTotal, Disponible: r.espaciosDisponibles, Ocupado: r.espaciosOcupados, Mantenimiento: r.espaciosMantenimiento },
    admins: r.admins,
    estudiantes: r.estudiantes,
    adminsConectados: r.adminsConectados,
    eventosProximos: r.eventosProximos,
    mensajes: r.mensajes,
  };
}

module.exports = {
  ESTADOS_SOLICITUD,
  ESTADOS_ESPACIO,
  SEDES,
  DEFAULT_CONFIG,
  findUser,
  touchUser,
  updatePassword,
  getProfile,
  updateImage,
  getConfig,
  setConfig,
  listAdmins,
  listEspacios,
  getEspacio,
  createEspacio,
  updateEspacio,
  deleteEspacio,
  listSolicitudes,
  getSolicitud,
  createSolicitud,
  updateSolicitud,
  setSolicitudEstado,
  updateEstadoPorCodigo,
  deleteSolicitud,
  verifyName,
  resumenSolicitudes,
  listEventos,
  getEvento,
  createEvento,
  updateEvento,
  findEvento,
  eventosParaUsuario,
  markVisto,
  estadisticasEventos,
  listMensajes,
  createMensaje,
  dashboard,
};
