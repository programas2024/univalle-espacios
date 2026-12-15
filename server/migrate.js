"use strict";

/**
 * Aplica todas las migraciones SQL de supabase/migrations en orden.
 * Uso: npm run db:migrate
 */

const fs = require("fs");
const path = require("path");
const config = require("./config");
const pgOptions = require("./pg-options");
const { Client } = require("pg");

async function main() {
  if (!config.dbUrl && !config.db.host) {
    console.error("Falta DATABASE_URL o DB_HOST en .env. Copia .env.example a .env y completa los datos.");
    process.exit(1);
  }

  const client = new Client(pgOptions.options());

  await client.connect();
  console.log("Conectado a la base de datos.");

  const dir = path.join(config.root, "supabase", "migrations");
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const sql = fs.readFileSync(path.join(dir, file), "utf8");
    process.stdout.write(`→ ${file} ... `);
    try {
      await client.query(sql);
      console.log("ok");
    } catch (err) {
      console.log("error");
      console.error(err.message);
      process.exitCode = 1;
      break;
    }
  }

  await client.end();
  console.log("Migraciones finalizadas.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
