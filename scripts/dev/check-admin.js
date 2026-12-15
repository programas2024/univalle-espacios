const { Pool } = require("pg");
require("dotenv").config({ path: "C:/OneDrive/Desktop/ultima version htlm universidad 2/.env" });
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
pool.query("SELECT codigo_admin, contraseña FROM admin WHERE codigo_admin='202156016'").then(r => {
  console.log("Admin:", r.rows[0]);
  pool.end();
}).catch(e => { console.error(e); pool.end(); });
