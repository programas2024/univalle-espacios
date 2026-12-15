/**
 * Inyecta el sistema de diseño (css/app.css) y el shell compartido
 * (js/core/layout.js) en todas las páginas HTML dentro de pages/.
 *
 * Uso: node scripts/inject-layout.js
 *
 * Las rutas se escriben desde la raíz del sitio (/css, /js) para que cada
 * página funcione sin importar la carpeta en la que viva.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PAGES_DIR = path.join(ROOT, "pages");
const CSS_TAG = '<link rel="stylesheet" href="/css/app.css">';
const JS_TAG = '<script src="/js/core/layout.js" defer></script>';
const ICONS_TAG = '<link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet">';
const FONT_TAG = '<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">';

const SKIP = new Set([
  "login.html",
  "eventos.html",
  "eventos_vistos.html",
  "repositorio.html",
  "ayuda-api.html",
  "change-password.html"
]);

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.name.toLowerCase().endsWith(".html")) out.push(full);
  }
  return out;
}

function normalizeQuotes(html) {
  // Solo hay dos casos por archivo (links del <head>) y son seguros de normalizar.
  return html.replace(/\\"/g, '"');
}

function injectIntoHead(html) {
  let extra = "";
  if (!/fonts\.googleapis\.com\/icon/i.test(html)) extra += `  ${ICONS_TAG}\n`;
  if (!/fonts\.googleapis\.com\/css2\?family=Poppins/i.test(html)) extra += `  ${FONT_TAG}\n`;
  if (!html.includes(CSS_TAG)) extra += `  ${CSS_TAG}\n`;
  if (!extra) return html;
  if (/<\/head>/i.test(html)) {
    return html.replace(/<\/head>/i, `${extra}</head>`);
  }
  return html;
}

function injectBeforeBodyEnd(html) {
  if (html.includes(JS_TAG)) return html;
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `  ${JS_TAG}\n</body>`);
  }
  return html + `\n${JS_TAG}\n`;
}

const files = fs.existsSync(PAGES_DIR)
  ? walk(PAGES_DIR).filter((file) => !SKIP.has(path.basename(file).toLowerCase()))
  : [];

let changed = 0;
for (const file of files) {
  const original = fs.readFileSync(file, "utf8");
  let html = normalizeQuotes(original);
  html = injectIntoHead(html);
  html = injectBeforeBodyEnd(html);
  if (html !== original) {
    fs.writeFileSync(file, html, "utf8");
    changed++;
    console.log("actualizado:", path.relative(ROOT, file));
  }
}
console.log(`\nListo. ${changed} de ${files.length} archivos modificados.`);
