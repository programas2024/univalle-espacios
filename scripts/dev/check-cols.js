const { Pool } = require("pg");
require("dotenv").config({ path: "C:/OneDrive/Desktop/ultima version htlm universidad 2/.env" });
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
const tables = ["espacios", "eventos", "solicitudes", "admin", "estudiante", "eventos_vistos", "mensajes"];
async function run() {
  for (const t of tables) {
    const r = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name=$1", [t]);
    console.log(t + ":", r.rows.map(x => x.column_name).join(", "));
  }
  await pool.end();
}
run().catch(e => { console.error(e); pool.end(); });
