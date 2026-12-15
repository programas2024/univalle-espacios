/* Panel principal (administrador / estudiante): perfil, chat interno,
   cambio de imagen, preferencias de privacidad y cierre de sesión.
   Todo el tráfico usa la API Node.js (/api). */
(function () {
  "use strict";

  var api = window.UnivalleAPI;

  function $(id) { return document.getElementById(id); }

  function setText(id, value) {
    var el = $(id);
    if (!el) return;
    el.textContent = value === null || value === undefined || value === "" ? "—" : String(value);
  }

  function notify(message, type) {
    if (typeof window.uvToast === "function") window.uvToast(message, type);
  }

  /* ----------------------------- Perfil ------------------------------ */

  function aplicarConfiguracion(config) {
    var mapa = {
      toggleNombre: "nombreUsuario",
      toggleApellidos: "apellidosUsuario",
      toggleEdad: "edadUsuario",
      toggleGenero: "generoUsuario",
      toggleCorreo: "correoUsuario",
      togglePais: "paisUsuario",
      toggleSede: "sedeUsuario"
    };
    Object.keys(mapa).forEach(function (checkId) {
      var check = $(checkId);
      var campo = $(mapa[checkId]);
      if (!check || !campo) return;
      var visible = config[checkId.replace("toggle", "").toLowerCase()] !== false;
      check.checked = visible;
      var parent = campo.parentElement;
      if (parent) parent.style.display = visible ? "block" : "none";
    });
  }

  function pintarPerfil(data) {
    if (!data) return;
    setText("nombreUsuario", data.nombre);
    setText("apellidosUsuario", data.apellidos);
    setText("edadUsuario", data.edad);
    setText("generoUsuario", data.genero);
    setText("codigoUsuario", data.codigo_admin || data.codigo);
    setText("tipoUsuario", data.tipo);
    setText("correoUsuario", data.correo);
    setText("paisUsuario", data.pais);
    setText("sedeUsuario", data.sede);

    var img = $("imgPerfil");
    if (img && data.url) img.src = data.url;

    if (data.tipo_admin === "Especial") {
      var panel = $("perfilPanel");
      var cerrar = $("cerrarSesionBtn");
      if (panel && !$("tipoAdminElemento")) {
        var badge = document.createElement("p");
        badge.id = "tipoAdminElemento";
        badge.innerHTML = '<strong>Tipo de Admin:</strong> <img src="/img/mod.png" alt="Mod" style="width:40px;vertical-align:middle">';
        if (cerrar && cerrar.parentNode === panel) panel.insertBefore(badge, cerrar);
        else panel.appendChild(badge);
      }
    }

    aplicarConfiguracion(data.configuracion || {});
  }

  function cargarPerfil() {
    if (!api) return;
    api.get("/api/perfil")
      .then(pintarPerfil)
      .catch(function (error) {
        if (error.status !== 401) console.warn("[perfil]", error.message);
      });
  }

  window.cargarPerfil = cargarPerfil;

  /* --------------------------- Administradores ----------------------- */

  function cargarAdministradores() {
    var select = $("receptor");
    if (!select || !api) return;
    api.get("/api/usuarios/admins?limit=200")
      .then(function (admins) {
        if (!Array.isArray(admins)) return;
        select.innerHTML = '<option value="">Selecciona un admin</option>';
        admins.forEach(function (admin) {
          if (!admin.codigo_admin) return;
          var option = document.createElement("option");
          option.value = admin.codigo_admin;
          option.textContent = "Admin " + admin.codigo_admin;
          select.appendChild(option);
        });
      })
      .catch(function (error) { console.warn("[admins]", error.message); });
  }

  /* ------------------------------ Mensajes --------------------------- */

  window.enviarMensaje = function enviarMensaje() {
    var select = $("receptor");
    var input = $("mensaje");
    var lista = $("chatMensajes");
    if (!select || !input || !lista || !api) return;

    var receptor = select.value;
    var mensaje = input.value.trim();
    if (!receptor) return notify("Selecciona un administrador.", "warn");
    if (!mensaje) return notify("No puedes enviar un mensaje vacío.", "warn");

    var burbuja = document.createElement("div");
    burbuja.style.padding = "5px";
    burbuja.style.borderBottom = "1px solid #ccc";
    burbuja.innerHTML = "<strong>Tú:</strong> " + api_escape(mensaje) + ' <span style="color:orange">(Enviando…)</span>';
    lista.appendChild(burbuja);
    lista.scrollTop = lista.scrollHeight;

    api.post("/api/mensajes", { receptor: receptor, mensaje: mensaje })
      .then(function () {
        burbuja.innerHTML = "<strong>Tú:</strong> " + api_escape(mensaje) + ' <span style="color:green">(Enviado)</span>';
      })
      .catch(function (error) {
        burbuja.innerHTML = "<strong>Tú:</strong> " + api_escape(mensaje) + ' <span style="color:red">(' + api_escape(error.message) + ")</span>";
      });

    input.value = "";
  };

  window.verMensajes = function verMensajes() {
    var select = $("receptor");
    var lista = $("chatMensajes");
    if (!select || !lista || !api) return;
    var receptor = select.value;
    if (!receptor) return notify("Selecciona un admin para ver los mensajes.", "warn");

    api.get("/api/mensajes?receptor=" + encodeURIComponent(receptor))
      .then(function (mensajes) {
        lista.innerHTML = "";
        if (!Array.isArray(mensajes) || mensajes.length === 0) {
          lista.innerHTML = "<p>No hay mensajes para este receptor.</p>";
          return;
        }
        mensajes.forEach(function (m) {
          var div = document.createElement("div");
          div.className = "mensaje";
          div.innerHTML = "<strong>" + api_escape(m.emisor) + ":</strong> " + api_escape(m.mensaje) +
            '<br><span style="font-size:12px;color:gray">' + api_escape(m.fecha_envio) + "</span>";
          lista.appendChild(div);
        });
      })
      .catch(function (error) { notify(error.message, "danger"); });
  };

  function api_escape(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /* ------------------------------ Sesión ----------------------------- */

  window.cerrarSesion = function cerrarSesion() {
    if (!api) { window.location.href = "/index.html"; return; }
    api.post("/api/auth/logout")
      .catch(function () {})
      .then(function () { window.location.href = "/index.html"; });
  };

  window.toggleChat = function toggleChat() {
    var panel = $("chatPanel");
    if (panel) panel.classList.toggle("mostrar");
  };

  window.togglePerfil = function togglePerfil() {
    var panel = $("perfilPanel");
    if (!panel) return;
    var abierto = panel.classList.toggle("mostrar");
    var boton = $("cerrarSesionBtn");
    if (boton) boton.style.display = abierto ? "block" : "none";
  };

  /* ------------------------------- Imagen ---------------------------- */

  window.abrirModal = function abrirModal() {
    var modal = $("modalSeleccion");
    if (modal) modal.style.display = "flex";
    inicializarAvatares();
  };

  function inicializarAvatares() {
    if (window._avataresInicializados) return;
    window._avataresInicializados = true;

    // 1. Avatares estilo persona (DiceBear avataaars)
    var contenedorPersona = $("avataresPersona");
    if (contenedorPersona && contenedorPersona.children.length === 0) {
      var estilosPersona = ["avataaars", "personas", "micah", "big-smile", "notionists"];
      var semillasPersona = ["ana", "carlos", "laura", "diego", "maria", "juan", "sofia", "andres", "paula", "felipe", "valentina", "sebastian"];
      estilosPersona.forEach(function (estilo) {
        semillasPersona.forEach(function (semilla) {
          var url = "https://api.dicebear.com/7.x/" + estilo + "/svg?seed=" + encodeURIComponent(semilla) + "&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf";
          var img = document.createElement("img");
          img.src = url;
          img.alt = "Avatar " + estilo + " " + semilla;
          img.onclick = function () { window.seleccionarImagen(url); };
          img.loading = "lazy";
          contenedorPersona.appendChild(img);
        });
      });
    }

    // 2. Avatares de sedes (imágenes locales)
    var contenedorSedes = $("avataresSedes");
    if (contenedorSedes && contenedorSedes.children.length === 0) {
      var sedes = [
        { nombre: "Cali", archivo: "cali.jpg" },
        { nombre: "Caicedonia", archivo: "caicedonia.jpg" },
        { nombre: "Universidad", archivo: "universidad.png" },
        { nombre: "Campus", archivo: "inicio.png" },
        { nombre: "Estudiantes", archivo: "estudiantes.png" },
        { nombre: "Facultad", archivo: "nodo.jpg" }
      ];
      sedes.forEach(function (s) {
        var url = "/img/" + s.archivo;
        var img = document.createElement("img");
        img.src = url;
        img.alt = "Sede " + s.nombre;
        img.title = s.nombre;
        img.onclick = function () { window.seleccionarImagen(url); };
        img.loading = "lazy";
        contenedorSedes.appendChild(img);
      });
    }

    // 3. Avatares estilo bot/tech (DiceBear bottts, pixel-art)
    var contenedorBot = $("avataresBot");
    if (contenedorBot && contenedorBot.children.length === 0) {
      var estilosBot = ["bottts", "pixel-art", "identicon", "initials"];
      var semillasBot = ["unibot", "asistente", "ia", "tech", "codigo", "datos", "sistema", "auto"];
      estilosBot.forEach(function (estilo) {
        semillasBot.forEach(function (semilla) {
          var url = "https://api.dicebear.com/7.x/" + estilo + "/svg?seed=" + encodeURIComponent(semilla) + "&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf";
          var img = document.createElement("img");
          img.src = url;
          img.alt = "Bot " + estilo + " " + semilla;
          img.onclick = function () { window.seleccionarImagen(url); };
          img.loading = "lazy";
          contenedorBot.appendChild(img);
        });
      });
    }
  }

  window.cerrarModal = function cerrarModal() {
    var modal = $("modalSeleccion");
    if (modal) modal.style.display = "none";
  };

  window.seleccionarImagen = function seleccionarImagen(src) {
    if (!api) return;
    api.post("/api/usuarios/me/imagen", { url: src })
      .then(function (data) {
        var img = $("imgPerfil");
        if (img) img.src = (data && data.url) || src;
        window.cerrarModal();
        notify("Imagen de perfil actualizada.", "success");
      })
      .catch(function (error) { notify(error.message, "danger"); });
  };

  /* --------------------------- Configuración ------------------------- */

  function guardarConfiguracion() {
    if (!api) return;
    var mapa = {
      nombre: "toggleNombre",
      apellidos: "toggleApellidos",
      edad: "toggleEdad",
      genero: "toggleGenero",
      correo: "toggleCorreo",
      pais: "togglePais",
      sede: "toggleSede"
    };
    var configuracion = {};
    Object.keys(mapa).forEach(function (clave) {
      var check = $(mapa[clave]);
      if (check) configuracion[clave] = check.checked;
    });
    api.put("/api/usuarios/me/configuracion", { configuracion: configuracion })
      .then(function () {
        aplicarConfiguracion(configuracion);
        var modal = $("configuracionModal");
        if (modal) modal.style.display = "none";
        notify("Configuración guardada.", "success");
      })
      .catch(function (error) { notify(error.message, "danger"); });
  }

  /* ------------------------------ Arranque --------------------------- */

  function init() {
    cargarPerfil();
    cargarAdministradores();

    var imgPerfil = $("imgPerfil");
    if (imgPerfil) imgPerfil.addEventListener("click", window.abrirModal);

    var btnCerrarModal = $("btnCerrarModal");
    if (btnCerrarModal) btnCerrarModal.addEventListener("click", window.cerrarModal);

    var modalSeleccion = $("modalSeleccion");
    if (modalSeleccion) {
      modalSeleccion.addEventListener("click", function (event) {
        if (event.target === modalSeleccion) window.cerrarModal();
      });
    }

    var configBtn = $("configuracionBtn");
    var configModal = $("configuracionModal");
    var cerrarConfig = $("cerrarConfigModal");
    var guardarConfig = $("guardarConfig");
    if (configBtn && configModal) {
      configBtn.addEventListener("click", function () { configModal.style.display = "flex"; });
    }
    if (cerrarConfig && configModal) {
      cerrarConfig.addEventListener("click", function () { configModal.style.display = "none"; });
    }
    if (guardarConfig) guardarConfig.addEventListener("click", guardarConfiguracion);

    /* ---------- Controles de fuente/tema en panel de perfil ---------- */
    var btnFontUp = $("btnFontUp");
    var btnFontDown = $("btnFontDown");
    var fontLabel = $("fontSizeLabel");
    var toggleTheme = $("toggleTheme");
    var themeLabel = $("themeLabel");

    function actualizarEtiquetaFuente() {
      if (!fontLabel) return;
      var nivel = currentFontLevel();
      fontLabel.textContent = nivel === 0 ? "Normal" : nivel === 1 ? "Grande" : "Muy grande";
    }
    function actualizarEtiquetaTema() {
      if (!themeLabel) return;
      themeLabel.textContent = document.body.classList.contains("uv-dark") ? "Tema oscuro" : "Tema claro";
    }
    if (btnFontUp) btnFontUp.addEventListener("click", function () { setFontLevel(currentFontLevel() + 1); actualizarEtiquetaFuente(); });
    if (btnFontDown) btnFontDown.addEventListener("click", function () { setFontLevel(currentFontLevel() - 1); actualizarEtiquetaFuente(); });
    if (toggleTheme) {
      toggleTheme.addEventListener("change", function () {
        setTheme(this.checked);
        actualizarEtiquetaTema();
      });
    }
    // Inicializar etiquetas
    actualizarEtiquetaFuente();
    actualizarEtiquetaTema();
    // Sincronizar switch de tema al abrir modal
    var configBtn2 = $("configuracionBtn");
    if (configBtn2 && toggleTheme) {
      configBtn2.addEventListener("click", function () {
        toggleTheme.checked = document.body.classList.contains("uv-dark");
        actualizarEtiquetaTema();
      });
    }

    var aceptar = $("accept-btn");
    var modalSesion = $("modal-sesion");
    if (aceptar && modalSesion) {
      aceptar.addEventListener("click", function () {
        try { localStorage.removeItem("sessionExpired"); } catch (e) {}
        window.location.href = "/index.html";
      });
    }
    if (modalSesion && (function () {
      try { return localStorage.getItem("sessionExpired") === "true"; } catch (e) { return false; }
    })()) {
      modalSesion.style.display = "flex";
    }

    var timeout;
    function reiniciarTiempo() {
      window.clearTimeout(timeout);
      timeout = window.setTimeout(function () {
        try { localStorage.setItem("sessionExpired", "true"); } catch (e) {}
        var modal = $("modal-sesion");
        if (modal) modal.style.display = "flex";
      }, 30 * 60 * 1000);
    }
    ["mousemove", "keydown", "click"].forEach(function (evt) {
      document.addEventListener(evt, reiniciarTiempo);
    });
    reiniciarTiempo();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
