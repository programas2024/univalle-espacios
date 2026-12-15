"use strict";

// Permitir certificados autofirmados en desarrollo (Supabase)
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

/**
 * Datos iniciales + migración de contraseñas a bcrypt.
 * Uso: npm run db:seed
 */

const config = require("./config");
const bcrypt = require("bcryptjs");
const { Client } = require("pg");

const DAY = 86400000;
const date = (offset) => new Date(Date.now() + offset * DAY).toISOString().slice(0, 10);

async function main() {
  if (!config.dbUrl && !config.db.host) {
    console.error("Falta DATABASE_URL o DB_HOST en .env.");
    process.exit(1);
  }
  const client = new Client(
    config.dbUrl
      ? { connectionString: config.dbUrl, ssl: /sslmode=disable/i.test(config.dbUrl) ? false : { rejectUnauthorized: true } }
      : {
          host: config.db.host,
          port: config.db.port,
          database: config.db.name,
          user: config.db.user,
          password: config.db.password,
          ssl: config.db.ssl === "disable" ? false : { rejectUnauthorized: false },
        }
  );
  await client.connect();
  console.log("Conectado. Insertando datos iniciales...");

  const hash = await bcrypt.hash(config.defaultPassword, 10);

  const admins = [
    ["202156016", hash, "admin.especial@correunivalle.edu.co", "Colombia", "Cali", "Ana María", "Gómez", 38, "Femenino", "", 123456],
    ["1001", hash, "carlos.perez@correunivalle.edu.co", "Colombia", "Cali", "Carlos", "Pérez", 41, "Masculino", "", 111111],
    ["1002", hash, "laura.rios@correunivalle.edu.co", "Colombia", "Sevilla", "Laura", "Ríos", 34, "Femenino", "", 222222],
    ["1003", hash, "diego.salazar@correunivalle.edu.co", "Colombia", "Caicedonia", "Diego", "Salazar", 29, "Masculino", "", 333333],
  ];

  for (const a of admins) {
    await client.query(
      `INSERT INTO admin (codigo_admin, "contraseña", correo, pais, sede, nombre, apellidos, edad, genero, url, ping, ultima_actividad)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11, now())
       ON CONFLICT (codigo_admin) DO NOTHING`,
      a
    );
  }

  const estudiantes = [
    ["202100001", hash, "juan.vargas@correounivalle.edu.co", "Colombia", "Cali"],
    ["202100002", hash, "sofia.ramirez@correounivalle.edu.co", "Colombia", "Cali"],
    ["202100003", hash, "andres.munoz@correounivalle.edu.co", "Colombia", "Sevilla"],
  ];
  for (const e of estudiantes) {
    await client.query(
      `INSERT INTO estudiante (codigo, "contraseña", correo, pais, sede)
       VALUES ($1,$2,$3,$4,$5) ON CONFLICT (codigo) DO NOTHING`,
      e
    );
  }

  const espacios = [
    ["101", "Auditorio Principal", "Auditorio con sonido profesional y proyector.", 300, "Disponible", "Cali", "Bloque A"],
    ["102", "Sala de Sistemas", "40 equipos con software académico actualizado.", 40, "Disponible", "Cali", "Bloque B, piso 2"],
    ["103", "Cancha Múltiple", "Cancha para fútbol, baloncesto y voleibol.", 60, "Ocupado", "Cali", "Zona deportiva"],
    ["104", "Sala de Estudio", "Espacio silencioso para estudio individual y grupal.", 25, "Disponible", "Cali", "Biblioteca"],
    ["201", "Biblioteca", "Sala de lectura con colección general y préstamo.", 80, "Disponible", "Sevilla", "Bloque central"],
    ["202", "Laboratorio de Idiomas", "Cabinas de audio y recursos interactivos.", 30, "Mantenimiento", "Sevilla", "Bloque C"],
    ["301", "Aula Múltiple", "Aula flexible para talleres y seminarios.", 50, "Disponible", "Caicedonia", "Bloque 1"],
    ["302", "Coliseo", "Escenario deportivo cubierto para eventos masivos.", 200, "Disponible", "Caicedonia", "Zona deportiva"],
  ];
  for (const e of espacios) {
    await client.query(
      `INSERT INTO espacios (codigo_espacio, nombre, descripcion, capacidad, estado, sede, ubicacion)
       VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (codigo_espacio) DO NOTHING`,
      e
    );
  }

  const solicitudes = [
    ["SOL-001", "101", "Auditorio Principal", "Foro de emprendimiento estudiantil.", "Cali", 180, "08:00", "12:00", date(1), "Pendiente"],
    ["SOL-002", "102", "Sala de Sistemas", "Taller de programación web.", "Cali", 35, "10:00", "12:00", date(2), "Aprobado"],
    ["SOL-003", "201", "Biblioteca", "Jornada de lectura académica.", "Sevilla", 40, "14:00", "16:00", date(3), "Pendiente"],
    ["SOL-004", "301", "Aula Múltiple", "Seminario de investigación rural.", "Caicedonia", 45, "09:00", "11:00", date(4), "Rechazado"],
    ["SOL-005", "103", "Cancha Múltiple", "Torneo interfacultades.", "Cali", 60, "15:00", "18:00", date(5), "Aprobado"],
    ["SOL-006", "104", "Sala de Estudio", "Grupo de estudio cálculo III.", "Cali", 12, "16:00", "18:00", date(0), "Pendiente"],
    ["SOL-007", "302", "Coliseo", "Festival cultural de sede.", "Caicedonia", 150, "13:00", "17:00", date(7), "Pendiente"],
    ["SOL-008", "202", "Laboratorio de Idiomas", "Club de conversación en inglés.", "Sevilla", 20, "11:00", "12:00", date(8), "Pendiente"],
  ];
  for (const s of solicitudes) {
    await client.query(
      `INSERT INTO solicitudes
         (codigo_solicitud, codigo_espacio, nombre_espacio, descripcion, lugar, capacidad,
          hora, hora_inicio, hora_finalizacion, fecha, estado)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$7,$8,$9,$10)
       ON CONFLICT (codigo_solicitud, fecha, hora_inicio) DO NOTHING`,
      s
    );
  }

  const { rows: evRows } = await client.query("SELECT COUNT(*)::int AS total FROM eventos");
  if (evRows[0].total === 0) {
    const eventos = [
      ["Semana de la Ciencia", "Conferencias y talleres de investigación.", date(2), "08:00", "12:00", "estudiantes", "cali", "Auditorio Principal"],
      ["Festival Cultural Sede Sevilla", "Música, danza y gastronomía regional.", date(4), "14:00", "18:00", "estudiantes", "sevilla", "Biblioteca"],
      ["Reunión de Coordinadores", "Seguimiento al calendario académico.", date(6), "09:00", "10:30", "administradores", "cali", "Sala de Juntas"],
      ["Feria de Emprendimiento", "Exposición de proyectos estudiantiles.", date(9), "10:00", "16:00", "estudiantes", "caicedonia", "Aula Múltiple"],
      ["Taller de Bienestar Universitario", "Manejo del estrés y hábitos saludables.", date(12), "11:00", "13:00", "estudiantes", "cali", "Sala de Estudio"],
      ["Cierre de Semestre", "Socialización de resultados académicos.", date(15), "15:00", "17:00", "administradores", "sevilla", "Auditorio"],
    ];
    for (const ev of eventos) {
      await client.query(
        `INSERT INTO eventos (nombre, descripcion, fecha, hora_inicio, hora_fin, tipo_usuario, sede, lugar)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        ev
      );
    }
    console.log("Eventos iniciales insertados.");
  }

  // Migrar contraseñas en texto plano existentes a bcrypt.
  let migradas = 0;
  for (const [table, field] of [["admin", "codigo_admin"], ["estudiante", "codigo"]]) {
    const { rows } = await client.query(`SELECT ${field} AS codigo, "contraseña" AS clave FROM ${table}`);
    for (const row of rows) {
      if (!row.clave || String(row.clave).startsWith("$2")) continue;
      const nueva = await bcrypt.hash(String(row.clave), 10);
      await client.query(`UPDATE ${table} SET "contraseña" = $1 WHERE ${field} = $2`, [nueva, row.codigo]);
      migradas += 1;
    }
  }

  await client.end();
  console.log(`Listo. Contraseñas migradas a bcrypt: ${migradas}.`);
  console.log(`Cuenta administradora inicial: 202156016 / ${config.defaultPassword}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
