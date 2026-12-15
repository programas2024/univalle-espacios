"use strict";

// Permitir certificados autofirmados en desarrollo (Supabase)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const { Pool } = require("pg");
const config = require("./config");

let pool = null;
let ready = false;
let lastError = null;
let connecting = null;

function hasDbConfig() {
  return Boolean(config.dbUrl || config.db.host);
}

function createPool() {
  if (pool) return pool;
  if (!hasDbConfig()) {
    throw new Error(
      "No hay base de datos configurada. Define DATABASE_URL (o DB_HOST/DB_USER/DB_PASSWORD) en el archivo .env."
    );
  }
  const common = {
    max: config.dbPoolMax,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 8_000,
    allowExitOnIdle: true,
  };
  if (config.dbUrl) {
    pool = new Pool({
      ...common,
      connectionString: config.dbUrl,
      ssl: /sslmode=disable/i.test(config.dbUrl) ? false : { rejectUnauthorized: false },
    });
  } else {
    pool = new Pool({
      ...common,
      host: config.db.host,
      port: config.db.port,
      database: config.db.name,
      user: config.db.user,
      password: config.db.password,
      ssl: config.db.ssl === "disable" ? false : { rejectUnauthorized: false },
    });
  }
  pool.on("error", (err) => {
    lastError = err.message;
    console.error("[db] error en conexión inactiva:", err.message);
  });
  return pool;
}

async function init() {
  if (connecting) return connecting;
  if (!hasDbConfig()) {
    const message =
      "No hay base de datos configurada. Crea un archivo .env con DATABASE_URL apuntando a tu proyecto de Supabase.";
    lastError = message;
    throw new Error(message);
  }
  connecting = (async () => {
    try {
      const client = await createPool().connect();
      await client.query("SELECT 1");
      client.release();
      ready = true;
      lastError = null;
      console.log("[db] Conexión a PostgreSQL establecida.");
      return { mode: "postgres" };
    } catch (err) {
      lastError = err.message;
      ready = false;
      connecting = null;
      throw new Error(`No se pudo conectar a PostgreSQL: ${err.message}`);
    }
  })();
  return connecting;
}

async function query(text, params = []) {
  const started = Date.now();
  try {
    const result = await createPool().query(text, params);
    const ms = Date.now() - started;
    if (ms > 250) console.warn(`[db] consulta lenta (${ms} ms): ${text.slice(0, 90)}...`);
    return result;
  } catch (err) {
    lastError = err.message;
    throw err;
  }
}

async function tx(fn) {
  const client = await createPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

function status() {
  return {
    mode: ready ? "postgres" : "disconnected",
    ready,
    poolTotal: pool ? pool.totalCount : 0,
    poolIdle: pool ? pool.idleCount : 0,
    poolWaiting: pool ? pool.waitingCount : 0,
    lastError,
  };
}

async function close() {
  if (pool) {
    await pool.end().catch(() => {});
    pool = null;
  }
}

module.exports = { init, query, tx, status, close, hasDbConfig };
