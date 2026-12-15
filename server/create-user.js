"use strict";

/**
 * Crea una cuenta de administrador o estudiante en Supabase.
 * No usa contraseñas por defecto: si no se indica una, se genera aleatoria.
 *
 * Uso:
 *   npm run user:create -- --tipo admin --codigo 202199999 --correo admin@univalle.edu.co --nombre Ana --apellidos Perez --sede Cali
 *   npm run user:create -- --tipo estudiante --codigo 202199998 --sede Cali
 *
 * La contraseña se puede pasar con --password "..." o dejar que se genere.
 */

const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { Client } = require("pg");
const config = require("./config");
const pgOptions = require("./pg-options");

function arg(nombre) {
  const i = process.argv.indexOf("--" + nombre);
  return i !== -1 && process.argv[i + 1] ? String(process.argv[i + 1]) : "";
}

async function main() {
  const tipo = (arg("tipo") || "admin").toLowerCase();
  const codigo = arg("codigo").trim();
  const correo = arg("correo").trim();
  const sede = arg("sede").trim() || "Cali";
  const pais = arg("pais").trim() || "Colombia";
  const nombre = arg("nombre").trim();
  const apellidos = arg("apellidos").trim();
  let password = arg("password") || process.env.NEW_USER_PASSWORD || "";

  if (!["admin", "estudiante"].includes(tipo)) {
    console.error("El tipo debe ser 'admin' o 'estudiante'.");
    process.exit(1);
  }
  if (!codigo) {
    console.error("Falta --codigo.");
    process.exit(1);
  }
  if (tipo === "admin" && !correo) {
    console.error("Para un administrador el correo es obligatorio (--correo).");
    process.exit(1);
  }
  if (!password) {
    password = crypto.randomBytes(9).toString("base64url");
    console.log("No se indicó contraseña: se generó una aleatoria.");
  }
  if (password.length < 8) {
    console.error("La contraseña debe tener al menos 8 caracteres.");
    process.exit(1);
  }

  if (!config.dbUrl && !config.db.host) {
    console.error("Falta DATABASE_URL o DB_HOST en .env.");
    process.exit(1);
  }

  const client = new Client(pgOptions.options());

  await client.connect();
  const hash = await bcrypt.hash(password, 10);

  let result;
  if (tipo === "admin") {
    result = await client.query(
      `INSERT INTO admin (codigo_admin, "contraseña", correo, pais, sede, nombre, apellidos, configuracion)
       VALUES ($1, $2, $3, $4, $5, $6, $7, '{}'::jsonb)
       ON CONFLICT (codigo_admin) DO NOTHING`,
      [codigo, hash, correo, pais, sede, nombre || null, apellidos || null]
    );
  } else {
    result = await client.query(
      `INSERT INTO estudiante (codigo, "contraseña", correo, pais, sede)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (codigo) DO NOTHING`,
      [codigo, hash, correo || null, pais, sede]
    );
  }

  await client.end();

  if (result.rowCount === 0) {
    console.error(`El código ${codigo} ya existe en la tabla ${tipo}. No se modificó.`);
    process.exit(1);
  }

  console.log("");
  console.log(`Cuenta ${tipo} creada correctamente.`);
  console.log(`  Código:     ${codigo}`);
  console.log(`  Contraseña: ${password}`);
  console.log("Guarda esta contraseña ahora: no se vuelve a mostrar.");
}

main().catch((err) => {
  console.error("No se pudo crear la cuenta:", err.message);
  process.exit(1);
});
