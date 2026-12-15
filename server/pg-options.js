"use strict";

/**
 * Opciones de conexión para `pg`.
 *
 * `pg` 8.12+ interpreta `sslmode=require` de la URI como verificación completa
 * del certificado, lo que falla en redes con proxy/certificados corporativos.
 * Aquí quitamos `sslmode` de la URI y controlamos TLS con `DB_SSL_STRICT`:
 *
 *   DB_SSL_STRICT=false (por defecto) -> cifra la conexión sin verificar la cadena
 *   DB_SSL_STRICT=true                 -> verifica el certificado (recomendado
 *                                         cuando la red lo permite)
 */

const config = require("./config");

function strictSsl() {
  return ["1", "true", "yes", "si", "on"].includes(String(process.env.DB_SSL_STRICT || "").toLowerCase());
}

function options() {
  if (config.dbUrl) {
    try {
      const url = new URL(config.dbUrl);
      const mode = (url.searchParams.get("sslmode") || "require").toLowerCase();
      url.searchParams.delete("sslmode");
      return {
        connectionString: url.toString(),
        ssl: mode === "disable" ? false : { rejectUnauthorized: strictSsl() },
      };
    } catch (err) {
      return { connectionString: config.dbUrl, ssl: { rejectUnauthorized: strictSsl() } };
    }
  }

  return {
    host: config.db.host,
    port: config.db.port,
    database: config.db.name,
    user: config.db.user,
    password: config.db.password,
    ssl: config.db.ssl === "disable" ? false : { rejectUnauthorized: strictSsl() },
  };
}

module.exports = { options };
