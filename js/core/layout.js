/* ==========================================================================
   UNIVALLE ESPACIOS · Shell compartido
   - Barra de navegación role-based (público / admin / estudiante)
   - Footer unificado, sesión, tema y tamaño de letra
   ========================================================================== */
(function () {
  "use strict";

  /* ---------------------- Configuración de nav ---------------------- */

  const PAGES = {
    inicio: ["index.html", "principal.html", "principal2.html"],
    espacios: ["espacio.html", "formulario.html", "formulario2.html", "formulario3.html", "consulta-espacios.html", "crear-espacio.html"],
    solicitudes: ["bandeja.html", "bandeja2.html", "solicitudes.html", "solicitud.html", "modificarSolicitud.html", "EliminarSolicitud.html"],
    eventos: ["eventos.html", "eventos_vistos.html"],
    calendario: ["calendario.html"],
    ayuda: ["ayuda-api.html", "soporte.html", "soporte2.html", "informes.html", "informes2.html", "informacion.html", "informacion2.html", "perfiles.html", "cerrar.html"],
    docs: ["documentacion.html"],
    perfil: ["perfil.html", "change-password.html"]
  };

  const NAV_PUBLIC = [
    { label: "Inicio", href: "/index.html", icon: "home", key: "inicio" },
    { label: "Eventos", href: "/pages/eventos/eventos.html", icon: "campaign", key: "eventos" },
    { label: "Documentación", href: "/pages/informacion/documentacion.html", icon: "menu_book", key: "docs" }
  ];

  const NAV_ADMIN = [
    { label: "Inicio", href: "/pages/inicio/principal.html", icon: "home", key: "inicio" },
    { label: "Espacios", href: "/pages/espacios/espacio.html", icon: "apartment", key: "espacios" },
    { label: "Solicitudes", href: "/pages/solicitudes/bandeja.html", icon: "inbox", key: "solicitudes" },
    { label: "Eventos", href: "/pages/eventos/eventos.html", icon: "campaign", key: "eventos" },
    { label: "Calendario", href: "/pages/eventos/calendario.html", icon: "calendar_month", key: "calendario" },
    { label: "Ayuda", href: "/pages/ayuda/ayuda-api.html", icon: "help_outline", key: "ayuda" },
    { label: "Documentación", href: "/pages/informacion/documentacion.html", icon: "menu_book", key: "docs" }
  ];

  const NAV_ESTUDIANTE = [
    { label: "Inicio", href: "/pages/inicio/principal2.html", icon: "home", key: "inicio" },
    { label: "Eventos", href: "/pages/eventos/eventos.html", icon: "campaign", key: "eventos" },
    { label: "Ayuda", href: "/pages/ayuda/ayuda-api.html", icon: "help_outline", key: "ayuda" },
    { label: "Documentación", href: "/pages/informacion/documentacion.html", icon: "menu_book", key: "docs" }
  ];

  /* ---------------------- Utilidades ---------------------- */

  function currentFile() {
    const p = (window.location.pathname || "/").split("/").pop() || "index.html";
    return (/\.html?$/i.test(p) ? p : p + ".html").toLowerCase();
  }

  function escapeHtml(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function showToast(msg, type) {
    let wrap = document.querySelector(".uv-toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "uv-toast-wrap";
      wrap.setAttribute("role", "status");
      wrap.setAttribute("aria-live", "polite");
      document.body.appendChild(wrap);
    }
    const toast = document.createElement("div");
    toast.className = "uv-toast" + (type ? " is-" + type : "");
    const icon = type === "success" ? "check_circle" : type === "danger" ? "error" : type === "warn" ? "warning" : "info";
    toast.innerHTML = `<span class="material-icons">${icon}</span><span>${escapeHtml(msg)}</span>`;
    wrap.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = "opacity .25s ease, transform .25s ease";
      toast.style.opacity = "0";
      toast.style.transform = "translateY(6px)";
      setTimeout(() => toast.remove(), 260);
    }, type === "danger" ? 6000 : 4200);
  }

  /* --------------------- Preferencias --------------------- */
  const FONT_CLASSES = ["", "uv-font-lg", "uv-font-xl"];

  function currentFontLevel() {
    let lvl = 0;
    FONT_CLASSES.forEach((n, i) => { if (n && document.body.classList.contains(n)) lvl = i; });
    return lvl;
  }

  function setFontLevel(lvl) {
    const n = Math.max(0, Math.min(FONT_CLASSES.length - 1, Number(lvl) || 0));
    FONT_CLASSES.forEach(c => c && document.body.classList.remove(c));
    if (FONT_CLASSES[n]) document.body.classList.add(FONT_CLASSES[n]);
    try { localStorage.setItem("uv-font", String(n)); } catch (e) {}
    const t = n === 0 ? "Tamaño de letra normal" : n === 1 ? "Letra grande" : "Letra muy grande";
    showToast(t, "info");
    document.dispatchEvent(new CustomEvent("uv:fontchange", { detail: { level: n } }));
    return n;
  }

  function setTheme(dark) {
    document.body.classList.toggle("uv-dark", !!dark);
    try { localStorage.setItem("uv-theme", dark ? "dark" : "light"); } catch (e) {}
    const b = document.getElementById("uvThemeBtn");
    if (b) {
      const i = b.querySelector(".material-icons");
      if (i) i.textContent = dark ? "light_mode" : "dark_mode";
      b.title = dark ? "Usar tema claro" : "Usar tema oscuro";
    }
    document.dispatchEvent(new CustomEvent("uv:themechange", { detail: { dark: !!dark } }));
    return !!dark;
  }

  /* -------------------------- API -------------------------- */

  function request(path, opts) {
    opts = opts || {};
    const o = {
      method: opts.method || "GET",
      credentials: "same-origin",
      headers: { Accept: "application/json" }
    };
    if (opts.headers) Object.keys(opts.headers).forEach(k => o.headers[k] = opts.headers[k]);
    if (opts.body !== undefined && opts.body !== null) {
      if (typeof opts.body === "string" || (window.FormData && opts.body instanceof FormData)) {
        o.body = opts.body;
      } else {
        o.headers["Content-Type"] = "application/json";
        o.body = JSON.stringify(opts.body);
        if (o.method.toUpperCase() === "GET") o.method = "POST";
      }
    }
    return fetch(path, o).then(r => {
      const t = r.headers.get("content-type") || "";
      const parse = t.includes("application/json")
        ? r.json().catch(() => null)
        : r.text();
      return parse.then(d => {
        if (!r.ok) throw Object.assign(new Error((d && d.message) || `HTTP ${r.status}`), { status: r.status, data: d });
        return d;
      });
    });
  }

  let sessionPromise = null;

  const UV = {
    request,
    get: p => request(p).then(d => d && d.data ? d.data : d),
    post: (p, b, m) => request(p, { method: m || "POST", body: b }),
    del: p => request(p, { method: "DELETE" }),
    setFont: setFontLevel,
    getFont: currentFontLevel,
    setTheme,
    isDark: () => document.body.classList.contains("uv-dark"),
    session: (refresh) => {
      if (!sessionPromise || refresh) {
        sessionPromise = request("/api/auth/me").catch(() => ({ success: false, authenticated: false, user: null }));
      }
      return sessionPromise;
    },
    requireSession: (redir) => UV.session().then(s => {
      if (!s || !s.authenticated) { window.location.href = redir || "/pages/auth/login.html"; return null; }
      return s;
    }),
    toast: showToast,
    escape: escapeHtml,
    formatDate: v => {
      if (!v) return "—";
      const t = String(v).slice(0, 10), p = t.split("-");
      return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : String(v);
    }
  };

  window.UV = UV;
  window.uvToast = showToast;

  /* ---------------------- Enlaces externos ---------------------- */

  function secureExternalLinks() {
    document.querySelectorAll('a[target="_blank"]').forEach(a => {
      if (!a.getAttribute("rel")) a.setAttribute("rel", "noopener noreferrer");
    });
  }

  /* ---------------------- Navegación ---------------------- */

  function activeKey(file) {
    let found = "";
    Object.keys(PAGES).some(k => { if (PAGES[k].includes(file)) { found = k; return true; } return false; });
    return found;
  }

  function getNavForRole(s) {
    if (!s || !s.authenticated || !s.user) return NAV_PUBLIC;
    return s.user.tipo === "admin" ? NAV_ADMIN : NAV_ESTUDIANTE;
  }

  function readCachedSession() {
    try {
      const st = sessionStorage.getItem("uv_session_cache");
      return st ? JSON.parse(st) : null;
    } catch (e) { return null; }
  }

  function applyRoleVisibility(s) {
    const role = !s || !s.authenticated || !s.user
      ? "publico"
      : (s.user.tipo === "admin" ? "admin" : "estudiante");
    document.querySelectorAll("[data-uv-hide-role]").forEach(el => {
      const roles = (el.getAttribute("data-uv-hide-role") || "").split(/[\s,]+/).filter(Boolean);
      el.classList.toggle("uv-hidden", roles.includes(role));
    });
  }

  function buildNavbar() {
    const file = currentFile();
    const active = activeKey(file);
    const session = readCachedSession();

    const navItems = getNavForRole(session);
    const isStudent = !!(session && session.authenticated && session.user && session.user.tipo !== "admin");

    const links = navItems.map(i => {
      const act = i.key === active || (i.key === "ayuda" && file === "ayuda-api.html");
      const action = i.key === "salir" ? ' data-uv-action="logout"' : "";
      return `<li><a href="${i.href}" class="${act ? "is-active" : ""}"${act ? ' aria-current="page"' : ""}${action}><span class="material-icons" aria-hidden="true">${i.icon}</span>${escapeHtml(i.label)}</a></li>`;
    }).join("");

    const nav = document.createElement("nav");
    nav.className = "uv-navbar" + (isStudent ? " uv-navbar--estudiante" : "");
    nav.setAttribute("aria-label", "Navegación principal");

    if (isStudent) {
      const u = session.user;
      const fn = String(u.nombre || u.codigo || "Estudiante").trim().split(/\s+/)[0] || "Estudiante";
      const ini = (u.nombre || u.codigo || "U").trim().split(/\s+/).slice(0, 2).map(p => p.charAt(0).toUpperCase()).join("");
      nav.innerHTML = `
<div class="uv-navbar-inner">
  <a class="uv-brand" href="/pages/inicio/principal2.html" aria-label="Univalle Espacios, mi panel">
    <img class="uv-brand-logo" src="/img/universidad2.png" alt="Universidad del Valle">
    <span class="uv-brand-text">UNIVALLE<small>ESPACIOS</small></span>
  </a>
  <button class="uv-icon-btn uv-nav-toggle" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="uvNavLinks"><span class="material-icons">menu</span></button>
  <ul class="uv-nav-links" id="uvNavLinks">${links}</ul>
  <div class="uv-nav-actions">
    <div class="uv-estudiante-menu">
      <button class="uv-estudiante-trigger" type="button" id="uvStudentBtn" aria-haspopup="true" aria-expanded="false" aria-controls="uvStudentMenu">
        <span class="uv-avatar" aria-hidden="true">${ini}</span>
        <span class="uv-estudiante-trigger-text">
          <span class="uv-estudiante-label">Espacio del estudiante</span>
          <span class="uv-estudiante-nombre">Hola, ${escapeHtml(fn)} 👋</span>
        </span>
        <span class="material-icons" aria-hidden="true">expand_more</span>
      </button>
      <div class="uv-menu uv-menu--estudiante" id="uvStudentMenu" role="menu" aria-label="Opciones del estudiante">
        <div class="uv-menu-head">
          <span class="uv-menu-avatar" aria-hidden="true">${ini || "U"}</span>
          <div class="uv-menu-head-info">
            <strong>${escapeHtml(u.nombre || u.codigo || "Estudiante")}</strong>
            <span>${escapeHtml(u.correo || u.codigo)}</span>
            <div class="uv-menu-meta">
              ${u.sede ? `<span class="uv-menu-sede"><span class="material-icons" style="font-size:12px">place</span>${escapeHtml(u.sede)}</span>` : ""}
              ${u.tipo === "admin" ? `<span class="uv-badge uv-badge-info">${u.esEspecial ? "Admin especial" : "Administrador"}</span>` : `<span class="uv-badge uv-badge-success">Estudiante</span>`}
            </div>
          </div>
        </div>
        <a href="/pages/ayuda/soporte.html" role="menuitem"><span class="material-icons">support_agent</span>Soporte</a>
        <button type="button" role="menuitem" data-uv-font="inc"><span class="material-icons">text_increase</span>Aumentar letra</button>
        <button type="button" role="menuitem" data-uv-font="dec"><span class="material-icons">text_decrease</span>Disminuir letra</button>
        <button type="button" role="menuitem" data-uv-menu="theme"><span class="material-icons">dark_mode</span><span class="uv-menu-label">Modo oscuro</span><span class="uv-menu-switch" aria-hidden="true"></span></button>
        <button type="button" role="menuitem" data-uv-action="logout"><span class="material-icons">logout</span>Cerrar sesión</button>
      </div>
    </div>
  </div>
</div>`;
    } else {
      nav.innerHTML = `
<div class="uv-navbar-inner">
  <a class="uv-brand" href="/index.html" aria-label="Univalle Espacios, inicio">
    <img class="uv-brand-logo" src="/img/universidad2.png" alt="Universidad del Valle">
    <span class="uv-brand-text">UNIVALLE<small>ESPACIOS</small></span>
  </a>
  <button class="uv-icon-btn uv-nav-toggle" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="uvNavLinks"><span class="material-icons">menu</span></button>
  <ul class="uv-nav-links" id="uvNavLinks">${links}</ul>
  <div class="uv-nav-actions">
    <div class="uv-user" id="uvUser">
      <button class="uv-user-btn" type="button" id="uvUserBtn" aria-haspopup="true" aria-expanded="false">
        <span class="uv-avatar" id="uvAvatar"><span class="material-icons" style="font-size:18px">person</span></span>
        <span class="uv-user-name" id="uvUserName">Invitado</span>
        <span class="material-icons" style="font-size:18px">expand_more</span>
      </button>
      <div class="uv-menu" id="uvUserMenu" role="menu"></div>
    </div>
  </div>
</div>`;
    }
    return nav;
  }

  function refreshStudentMenu() {
    const menu = document.getElementById("uvStudentMenu");
    if (!menu) return;

    const dark = document.body.classList.contains("uv-dark");
    const theme = menu.querySelector('[data-uv-menu="theme"]');
    if (theme) {
      const label = theme.querySelector(".uv-menu-label");
      if (label) label.textContent = dark ? "Modo claro" : "Modo oscuro";
      const icon = theme.querySelector(".material-icons");
      if (icon) icon.textContent = dark ? "light_mode" : "dark_mode";
      const sw = theme.querySelector(".uv-menu-switch");
      if (sw) sw.classList.toggle("is-on", dark);
    }

    const lvl = currentFontLevel();
    const inc = menu.querySelector('[data-uv-font="inc"]');
    const dec = menu.querySelector('[data-uv-font="dec"]');
    if (inc) inc.disabled = lvl >= FONT_CLASSES.length - 1;
    if (dec) dec.disabled = lvl <= 0;
  }

  function wireNavbar(nav) {
    const t = nav.querySelector(".uv-nav-toggle"), l = nav.querySelector(".uv-nav-links");
    if (t && l) {
      t.addEventListener("click", () => { const o = l.classList.toggle("is-open"); t.setAttribute("aria-expanded", o); });
      l.addEventListener("click", e => { if (e.target.closest("a")) { l.classList.remove("is-open"); t.setAttribute("aria-expanded", "false"); } });
    }

    const sb = nav.querySelector("#uvStudentBtn"), sm = nav.querySelector("#uvStudentMenu");
    if (sb && sm) {
      sb.addEventListener("click", e => {
        e.stopPropagation();
        const o = sm.classList.toggle("is-open");
        sb.setAttribute("aria-expanded", o);
      });
      sm.addEventListener("click", e => e.stopPropagation());
      sm.querySelectorAll("[data-uv-font]").forEach(b => {
        b.addEventListener("click", () => setFontLevel(currentFontLevel() + (b.dataset.uvFont === "inc" ? 1 : -1)));
      });
      const tb = sm.querySelector('[data-uv-menu="theme"]');
      if (tb) tb.addEventListener("click", () => setTheme(!document.body.classList.contains("uv-dark")));
      document.addEventListener("click", () => { sm.classList.remove("is-open"); sb.setAttribute("aria-expanded", "false"); });
      refreshStudentMenu();
    }

    const lo = nav.querySelector('[data-uv-action="logout"]');
    if (lo) {
      lo.addEventListener("click", e => {
        e.preventDefault();
        lo.style.pointerEvents = "none";
        UV.post("/api/auth/logout").catch(() => {}).then(() => {
          sessionPromise = null;
          try { sessionStorage.removeItem("uv_session_cache"); } catch (err) {}
          window.location.href = "/index.html";
        });
      });
    }
    const tb = nav.querySelector("#uvThemeBtn");
    if (tb && !tb.dataset.wired) {
      tb.dataset.wired = "1";
      tb.addEventListener("click", () => setTheme(!document.body.classList.contains("uv-dark")));
    }
    const fb = nav.querySelector("#uvFontBtn");
    if (fb && !fb.dataset.wired) {
      fb.dataset.wired = "1";
      fb.addEventListener("click", () => setFontLevel((currentFontLevel() + 1) % FONT_CLASSES.length));
    }
    const ub = nav.querySelector("#uvUserBtn"), um = nav.querySelector("#uvUserMenu");
    if (ub && um) {
      ub.addEventListener("click", e => {
        e.stopPropagation();
        if (ub.dataset.guest === "true") { window.location.href = "/pages/auth/login.html"; return; }
        const isOpen = um.classList.toggle("is-open");
        ub.setAttribute("aria-expanded", isOpen);
      });
      document.addEventListener("click", () => { um.classList.remove("is-open"); ub.setAttribute("aria-expanded", "false"); });
      um.addEventListener("click", e => e.stopPropagation());
    }
  }

  function renderUser(s) {
    const av = document.getElementById("uvAvatar"), nm = document.getElementById("uvUserName"), btn = document.getElementById("uvUserBtn"), mn = document.getElementById("uvUserMenu");
    if (!av || !nm || !btn || !mn) return;

    if (!s || !s.authenticated || !s.user) {
      btn.dataset.guest = "true";
      av.innerHTML = '<span class="material-icons" style="font-size:18px">person</span>';
      nm.textContent = "Iniciar sesión";
      mn.innerHTML = "";
      document.querySelectorAll(".perfil-header a").forEach(el => el.dataset.uvGuest = "1");
      return;
    }
    document.querySelectorAll(".perfil-header a").forEach(el => el.dataset.uvGuest = "0");

    const u = s.user;
    btn.dataset.guest = "false";
    const dn = u.nombre || u.codigo || "Usuario";
    const ini = dn.trim().split(/\s+/).slice(0, 2).map(p => p.charAt(0).toUpperCase()).join("");
    const pu = u.tipo === "admin" ? "/pages/inicio/principal.html" : "/pages/inicio/principal2.html";

    av.textContent = ini || "U";
    nm.textContent = dn;
    btn.title = (u.tipo === "admin" ? "Administrador" : "Estudiante") + " · " + u.codigo;

    if (u.tipo === "admin") {
      mn.innerHTML = `<div class="uv-menu-head"><strong>${escapeHtml(u.nombre || u.codigo)}</strong><span>${escapeHtml(u.correo || u.codigo)}</span><div style="margin-top:8px"><span class="uv-badge uv-badge-info">${u.esEspecial ? "Admin especial" : "Administrador"}</span></div></div><a href="/pages/perfil/perfil.html" role="menuitem"><span class="material-icons">account_circle</span>Ver perfil</a><a href="${pu}" role="menuitem"><span class="material-icons">dashboard</span>Mi panel</a><a href="/pages/ayuda/ayuda-api.html" role="menuitem"><span class="material-icons">help_outline</span>Ayuda y API</a><a href="/pages/informacion/documentacion.html" role="menuitem"><span class="material-icons">menu_book</span>Documentación</a><a href="/pages/ayuda/soporte.html" role="menuitem"><span class="material-icons">support_agent</span>Soporte</a><hr style="margin:8px 0;border-color:var(--uv-border)"><button type="button" role="menuitem" data-uv-menu="theme"><span class="material-icons">${document.body.classList.contains("uv-dark") ? "light_mode" : "dark_mode"}</span><span class="uv-menu-label">${document.body.classList.contains("uv-dark") ? "Modo claro" : "Modo oscuro"}</span><span class="uv-menu-switch" aria-hidden="true"></span></button><button type="button" role="menuitem" data-uv-font="inc"><span class="material-icons">text_increase</span>Aumentar letra</button><button type="button" role="menuitem" data-uv-font="dec"><span class="material-icons">text_decrease</span>Disminuir letra</button><hr style="margin:8px 0;border-color:var(--uv-border)"><button type="button" id="uvLogout" role="menuitem"><span class="material-icons">logout</span>Cerrar sesión</button>`;
    } else {
      mn.innerHTML = `<div class="uv-menu-head"><strong>${escapeHtml(u.nombre || u.codigo)}</strong><span>${escapeHtml(u.correo || u.codigo)}</span><div style="margin-top:8px"><span class="uv-badge uv-badge-success">Estudiante</span></div></div><a href="/pages/inicio/principal2.html" role="menuitem"><span class="material-icons">dashboard</span>Mi panel</a><a href="/pages/informacion/documentacion.html" role="menuitem"><span class="material-icons">menu_book</span>Guía de uso</a><a href="/pages/informacion/informacion.html" role="menuitem"><span class="material-icons">info</span>Información de la universidad</a><a href="/pages/solicitudes/bandeja.html" role="menuitem"><span class="material-icons">inbox</span>Mi bandeja</a><a href="/pages/solicitudes/solicitud.html" role="menuitem"><span class="material-icons">add_circle</span>Solicitar un espacio</a><a href="/pages/eventos/eventos.html" role="menuitem"><span class="material-icons">event</span>Eventos y noticias</a><a href="/pages/ayuda/soporte.html" role="menuitem"><span class="material-icons">support_agent</span>Ayuda y soporte</a><hr style="margin:8px 0;border-color:var(--uv-border)"><button type="button" role="menuitem" data-uv-menu="theme"><span class="material-icons">${document.body.classList.contains("uv-dark") ? "light_mode" : "dark_mode"}</span><span class="uv-menu-label">${document.body.classList.contains("uv-dark") ? "Modo claro" : "Modo oscuro"}</span><span class="uv-menu-switch" aria-hidden="true"></span></button><button type="button" role="menuitem" data-uv-font="inc"><span class="material-icons">text_increase</span>Aumentar letra</button><button type="button" role="menuitem" data-uv-font="dec"><span class="material-icons">text_decrease</span>Disminuir letra</button><hr style="margin:8px 0;border-color:var(--uv-border)"><button type="button" id="uvLogout" role="menuitem"><span class="material-icons">logout</span>Cerrar sesión</button>`;
    }
    const lg = mn.querySelector("#uvLogout");
    if (lg) lg.addEventListener("click", () => {
      lg.disabled = true;
      UV.post("/api/auth/logout").catch(() => {}).then(() => {
        sessionPromise = null;
        try { sessionStorage.removeItem("uv_session_cache"); } catch (e) {}
        window.location.href = "/index.html";
      });
    });
  }

  function loadSession() {
    UV.session(true).then(s => {
      try {
        if (s && s.authenticated && s.user) sessionStorage.setItem("uv_session_cache", JSON.stringify(s));
        else sessionStorage.removeItem("uv_session_cache");
      } catch (e) {}

      const on = document.querySelector(".uv-navbar");
      if (on) {
        const nn = buildNavbar();
        on.parentNode.replaceChild(nn, on);
        wireNavbar(nn);
      }
      renderUser(s);

      const hn = document.getElementById("uvHeroName");
      if (hn) {
        const u = s && s.authenticated && s.user;
        const f = u ? String(u.nombre || u.codigo || "").trim().split(/\s+/)[0] : "";
        if (f) hn.textContent = ", " + f;
      }
      applyRoleVisibility(s);
      document.dispatchEvent(new CustomEvent("uv:session", { detail: s }));
    });
  }

  /* ----------------------- Footer ----------------------- */
  function footerMarkup() {
    const y = new Date().getFullYear();
    return `<div class="uv-footer-inner"><div class="uv-footer-brand"><img src="/img/universidad2.png" alt="Universidad del Valle"><div><h4>Univalle Espacios</h4><p>Administración de espacios públicos de la Universidad del Valle. Reservas, eventos y comunicación en un solo lugar.</p><p>Vicerrectoría Académica · DINTEV</p></div></div><div><h4>Plataforma</h4><ul><li><a href="/pages/espacios/espacio.html">Zonas universitarias</a></li><li><a href="/pages/solicitudes/bandeja.html">Centro de solicitudes</a></li><li><a href="/pages/eventos/eventos.html">Noticias y eventos</a></li><li><a href="/pages/eventos/calendario.html">Calendario académico</a></li><li><a href="/pages/informacion/documentacion.html">Documentación</a></li><li><a href="/pages/ayuda/ayuda-api.html">Ayuda y API</a></li></ul></div><div><h4>Contacto</h4><p><span class="material-icons">language</span><a href="https://dintev.univalle.edu.co" target="_blank" rel="noopener">dintev.univalle.edu.co</a></p><p><span class="material-icons">call</span>602 318 26 49 · 602 318 26 53</p><p><span class="material-icons">email</span><a href="mailto:campusvirtual@correounivalle.edu.co">campusvirtual@correounivalle.edu.co</a></p><p><span class="material-icons">location_on</span>Edificio E18, oficina 2004 · Campus Meléndez</p></div></div><div class="uv-footer-bottom"><span>© ${y} Universidad del Valle · Plataforma académica</span><span class="uv-footer-social"><a href="https://facebook.com" target="_blank" rel="noopener" aria-label="Facebook">f</a><a href="https://youtube.com" target="_blank" rel="noopener" aria-label="YouTube">▶</a><a href="https://twitter.com" target="_blank" rel="noopener" aria-label="X">𝕏</a></span><span><a href="/pages/informacion/documentacion.html">Documentación</a> · <a href="/api-docs">API</a> · <a href="/pages/ayuda/soporte.html">Soporte</a></span></div>`;
  }

  function unifyFooter() {
    // Un footer de componente (tarjeta, modal, formulario...) no es el pie de página.
    const esFooterDeComponente = (f) =>
      f.classList.contains("uv-card-footer") ||
      !!f.closest(".uv-card, article, li, table, dialog, form, .uv-modal, .swal2-container");

    const todos = Array.from(document.querySelectorAll("footer"));
    const paginas = todos.filter((f) => !esFooterDeComponente(f));

    let k = document.getElementById("main-footer") || paginas[0] || null;

    // Solo se eliminan footers de PÁGINA duplicados; nunca los de tarjetas o componentes.
    paginas.forEach((f) => { if (f !== k) f.remove(); });

    if (!k) {
      k = document.createElement("footer");
    }
    // Siempre al final del body para que el flex del body lo empuje al fondo.
    if (k.parentElement !== document.body) document.body.appendChild(k);
    k.id = "main-footer";
    k.className = "uv-footer";
    k.innerHTML = footerMarkup();
  }

  /* --------------------- Skip link --------------------- */

  function addSkipLink() {
    const t = document.querySelector("main, .main-content, .main-container, .contenedor-principal, .container");
    if (!t) return;
    if (!t.id) t.id = "uv-content";
    const l = document.createElement("a");
    l.className = "uv-skip-link";
    l.href = "#" + t.id;
    l.textContent = "Saltar al contenido";
    document.body.insertBefore(l, document.body.firstChild);
  }

  /* --------------------- Boot --------------------- */

  function wireLegacyControls() {
    const inc = document.getElementById("aumentarLetra"), dec = document.getElementById("reducirLetra");
    if (inc) inc.addEventListener("click", () => setFontLevel(currentFontLevel() + 1));
    if (dec) dec.addEventListener("click", () => setFontLevel(currentFontLevel() - 1));
    if (typeof window.toggleMenu !== "function") window.toggleMenu = () => { const m = document.getElementById("ajustesMenu"); if (m) m.style.display = m.style.display === "block" ? "none" : "block"; };
    if (typeof window.togglePerfil !== "function") window.togglePerfil = () => { const p = document.getElementById("perfilPanel"); if (p) p.classList.toggle("abierto"); };
    document.querySelectorAll(".perfil-header a").forEach(b => b.addEventListener("click", e => {
      if (b.dataset.uvGuest === "1") { e.preventDefault(); e.stopImmediatePropagation(); window.location.href = "/pages/auth/login.html"; }
    }, true));
  }

  function applyPreferences() {
    let th = "light", ft = 0;
    try { th = localStorage.getItem("uv-theme") || "light"; ft = Number(localStorage.getItem("uv-font") || 0) || 0; } catch (e) {}
    if (th === "dark") document.body.classList.add("uv-dark");
    if (ft === 1) document.body.classList.add("uv-font-lg");
    if (ft >= 2) document.body.classList.add("uv-font-xl");
    const tb = document.getElementById("uvThemeBtn");
    if (tb) {
      const i = tb.querySelector(".material-icons");
      if (i) i.textContent = th === "dark" ? "light_mode" : "dark_mode";
      tb.title = th === "dark" ? "Usar tema claro" : "Usar tema oscuro";
    }
    refreshStudentMenu();
  }

  function boot() {
    document.body.classList.add("uv-page");
    const f = currentFile().replace(/\.html?$/i, "");
    if (f) document.body.classList.add("uv-page--" + f.replace(/[^a-z0-9_-]/gi, ""));
    secureExternalLinks();
    addSkipLink();
    const n = buildNavbar();
    document.body.insertBefore(n, document.body.firstChild);
    wireNavbar(n);
    wireLegacyControls();
    applyPreferences();
    applyRoleVisibility(readCachedSession());
    document.addEventListener("uv:themechange", refreshStudentMenu);
    document.addEventListener("uv:fontchange", refreshStudentMenu);
    unifyFooter();
    loadSession();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
