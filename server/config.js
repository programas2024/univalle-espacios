"use strict";

const path = require("path");
const crypto = require("crypto");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const root = path.join(__dirname, "..");

/**
 * Acepta tanto una URI de PostgreSQL (postgres://...) como el formato DSN
 * de PDO (pgsql:host=...;dbname=...;user=...;password=...). Devuelve una URI
 * que `pg` pueda usar.
 */
function normalizeDbUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  if (/^postgres(ql)?:\/\//i.test(raw)) return raw;
  if (!/^pgsql:/i.test(raw)) return raw;

  const parts = {};
  raw
    .replace(/^pgsql:/i, "")
    .split(";")
    .forEach((pair) => {
      const idx = pair.indexOf("=");
      if (idx === -1) return;
      const key = pair.slice(0, idx).trim().toLowerCase();
      const val = pair.slice(idx + 1).trim();
      if (key) parts[key] = val;
    });

  const host = parts.host || "";
  const port = parts.port || "5432";
  const name = parts.dbname || parts.database || "postgres";
  const user = encodeURIComponent(parts.user || "postgres");
  const pass = parts.password ? ":" + encodeURIComponent(parts.password) : "";
  const ssl = parts.sslmode || "require";
  return `postgres://${user}${pass}@${host}:${port}/${name}?sslmode=${encodeURIComponent(ssl)}`;
}

function bool(value, fallback) {
  if (value === undefined || value === "") return fallback;
  return ["1", "true", "yes", "si", "on"].includes(String(value).toLowerCase());
}

const config = {
  root,
  port: Number(process.env.PORT || 8080),
  env: process.env.NODE_ENV || "development",
  isProd: (process.env.NODE_ENV || "development") === "production",
  appUrl: (process.env.APP_URL || "http://localhost:8080").replace(/\/$/, ""),
  trustProxy: bool(process.env.TRUST_PROXY, true),

  // Base de datos (Postgres / Supabase). Es obligatoria: la aplicación no
  // arranca sin una conexión real, no existe modo demo en memoria.
  dbUrl: normalizeDbUrl(process.env.DATABASE_URL),
  db: {
    host: process.env.DB_HOST || "",
    port: Number(process.env.DB_PORT || 5432),
    name: process.env.DB_NAME || "postgres",
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "",
    ssl: process.env.DB_SSLMODE || "require",
  },
  dbPoolMax: Number(process.env.DB_POOL_MAX || 10),

  // Claves del proyecto de Supabase (la anon key se puede exponer en el
  // cliente; la service role NUNCA debe enviarse al navegador).
  supabase: {
    url: process.env.SUPABASE_URL || "",
    anonKey: process.env.SUPABASE_ANON_KEY || "",
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  },

  // Sesiones: si SESSION_SECRET no está definido se genera uno aleatorio por
  // arranque (nunca se deja un secreto fijo en el código).
  sessionSecret:
    process.env.SESSION_SECRET ||
    crypto.randomBytes(32).toString("hex"),
  sessionHours: Number(process.env.SESSION_HOURS || 12),

  // Cookies seguras: por defecto solo en producción con APP_URL https.
  // Puedes forzarlo con COOKIE_SECURE=true/false.
  cookieSecure: bool(process.env.COOKIE_SECURE, /^https:/i.test(process.env.APP_URL || "")),

  // Caché de estáticos en producción (1 hora). En desarrollo no se cachea.
  staticMaxAge: Number(process.env.STATIC_MAX_AGE || (process.env.NODE_ENV === "production" ? 3600 : 0)),

  // Correo (opcional)
  mail: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    from: process.env.SMTP_FROM || "",
    fromName: process.env.SMTP_FROM_NAME || "Notificaciones Universidad",
  },
};

module.exports = config;
