const { Pool } = require("pg");
require("dotenv").config({ path: "C:/OneDrive/Desktop/ultima version htlm universidad 2/.env" });
const bcrypt = require("bcryptjs");
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
bcrypt.hash("Univalle2024!", 10).then(hash => {
  return pool.query('UPDATE admin SET "contraseña" = $1 WHERE codigo_admin = $2', [hash, "202156016"]);
}).then(() => { console.log("Password reset done"); pool.end(); }).catch(e => { console.error(e); pool.end(); });
