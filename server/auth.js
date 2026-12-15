"use strict";

const bcrypt = require("bcryptjs");
const repo = require("./repo");

const BCRYPT_ROUNDS = 10;

async function verifyPassword(plain, stored) {
  if (!stored) return false;
  const value = String(stored);
  if (value.startsWith("$2")) {
    return bcrypt.compare(String(plain), value);
  }
  // Compatibilidad con contraseñas antiguas en texto plano.
  return String(plain) === value;
}

async function hashPassword(plain) {
  return bcrypt.hash(String(plain), BCRYPT_ROUNDS);
}

async function login(codigo, contrasena) {
  const code = String(codigo || "").trim();
  const pass = String(contrasena || "");
  if (!code || !pass) {
    return { ok: false, message: "Complete el código y la contraseña." };
  }

  for (const tipo of ["admin", "estudiante"]) {
    const user = await repo.findUser(tipo, code);
    if (!user) continue;
    const stored = user["contraseña"] ?? user.contrasena ?? user.password;
    const valid = await verifyPassword(pass, stored);
    if (!valid) continue;

    // Migra contraseñas en texto plano a bcrypt en el primer login exitoso.
    if (stored && !String(stored).startsWith("$2")) {
      try {
        await repo.updatePassword(tipo, code, await hashPassword(pass));
      } catch (err) {
        console.warn("[auth] no se pudo migrar la contraseña:", err.message);
      }
    }

    await repo.touchUser(tipo, code).catch(() => {});
    return {
      ok: true,
      user: {
        codigo: tipo === "admin" ? user.codigo_admin : user.codigo,
        tipo,
        nombre: user.nombre || null,
        correo: user.correo || null,
        sede: user.sede || null,
        esEspecial: tipo === "admin" && String(code) === "202156016",
      },
      redirect: tipo === "admin" ? "/pages/inicio/principal.html" : "/pages/inicio/principal2.html",
    };
  }

  return { ok: false, message: "Código o contraseña incorrectos." };
}

function setSession(req, user) {
  req.session.user = user;
  return new Promise((resolve, reject) => {
    req.session.save((err) => (err ? reject(err) : resolve()));
  });
}

function requireAuth(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ success: false, message: "No has iniciado sesión." });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ success: false, message: "No has iniciado sesión." });
  }
  if (req.session.user.tipo !== "admin") {
    return res.status(403).json({ success: false, message: "Se requieren permisos de administrador." });
  }
  next();
}

function optionalUser(req) {
  return (req.session && req.session.user) || null;
}

module.exports = { login, hashPassword, verifyPassword, setSession, requireAuth, requireAdmin, optionalUser };
