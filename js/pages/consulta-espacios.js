/* Catálogo completo de espacios con filtros por estado, sede y búsqueda. */
(function () {
  "use strict";

  var api = window.UnivalleAPI;

  var ESTADOS = {
    Disponible: { clase: "is-disponible", icono: "event_available", texto: "Se puede reservar" },
    Ocupado: { clase: "is-ocupado", icono: "event_busy", texto: "En uso o con reserva aprobada" },
    Mantenimiento: { clase: "is-mantenimiento", icono: "build", texto: "Fuera de servicio" }
  };

  var SWAL_BASE_CLASSES = {
    popup: "uv-swal-popup",
    title: "uv-swal-title",
    htmlContainer: "uv-swal-html",
    confirmButton: "uv-swal-confirm uv-btn uv-btn-primary",
    cancelButton: "uv-swal-cancel uv-btn uv-btn-ghost",
    loader: "uv-swal-loader",
    icon: "uv-swal-icon",
    actions: "uv-swal-actions"
  };

  var UV_SWAL = window.Swal
    ? Swal.mixin({
        customClass: SWAL_BASE_CLASSES,
        buttonsStyling: false,
        background: "#fff",
        color: "#1f2430",
        showClass: { popup: "uv-swal-show" },
        hideClass: { popup: "uv-swal-hide" }
      })
    : null;

  var TODOS = [];
  var filtro = { estado: "todos", sede: "todas", q: "" };

  function $(id) { return document.getElementById(id); }

  function esc(valor) {
    return String(valor === null || valor === undefined ? "" : valor)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizar(data) {
    var lista = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);
    return lista.map(function (e) {
      return {
        codigo: String(e.codigo_espacio || e.codigo || ""),
        nombre: String(e.nombre || "Sin nombre"),
        descripcion: String(e.descripcion || ""),
        capacidad: e.capacidad === null || e.capacidad === undefined ? "" : String(e.capacidad),
        estado: ESTADOS[e.estado] ? e.estado : "Disponible",
        sede: String(e.sede || ""),
        ubicacion: String(e.ubicacion || e.sede || "")
      };
    });
  }

  function swal(titulo, html, clasePopup) {
    if (!UV_SWAL) {
      window.alert(titulo + "\n\n" + String(html).replace(/<[^>]+>/g, " "));
      return Promise.resolve();
    }
    return UV_SWAL.fire({
      title: titulo,
      html: html,
      imageUrl: "/img/universidad2.png",
      imageWidth: 64,
      imageHeight: 64,
      imageAlt: "Universidad del Valle",
      confirmButtonText: "Entendido",
      width: "min(720px, 95vw)",
      customClass: Object.assign({}, SWAL_BASE_CLASSES, {
        popup: "uv-swal-popup " + (clasePopup || "uv-swal-ancho")
      })
    });
  }

  function error(titulo, texto) {
    if (!UV_SWAL) { window.alert(titulo + ": " + texto); return Promise.resolve(); }
    return UV_SWAL.fire({
      icon: "error",
      title: titulo || "No se pudo cargar",
      text: texto || "Revisa la conexión e inténtalo de nuevo.",
      confirmButtonText: "Entendido",
      imageUrl: "/img/universidad2.png",
      imageWidth: 56,
      imageHeight: 56
    });
  }

  /* ------------------------------ Filtros ------------------------------ */

  /* Espacios que cumplen la sede y la búsqueda, sin aplicar el estado.
     Sirve de base para los contadores y para las píldoras. */
  function base() {
    var q = filtro.q.trim().toLowerCase();
    return TODOS.filter(function (e) {
      if (filtro.sede !== "todas" && e.sede !== filtro.sede) return false;
      if (!q) return true;
      return (e.nombre + " " + e.codigo + " " + e.descripcion + " " + e.ubicacion + " " + e.sede)
        .toLowerCase()
        .indexOf(q) !== -1;
    });
  }

  function visibles() {
    var lista = base();
    if (filtro.estado === "todos") return lista;
    return lista.filter(function (e) { return e.estado === filtro.estado; });
  }

  function contar(estado, conjunto) {
    var lista = conjunto || base();
    if (estado === "todos") return lista.length;
    return lista.filter(function (e) { return e.estado === estado; }).length;
  }

  function pintarContadores() {
    var conjunto = base();
    ["todos", "Disponible", "Ocupado", "Mantenimiento"].forEach(function (clave) {
      var el = document.querySelector('[data-count="' + clave + '"]');
      if (el) el.textContent = String(contar(clave, conjunto));
    });
    var total = $("statTotal");
    if (total) total.textContent = String(conjunto.length);
    var d = $("statDisponibles");
    if (d) d.textContent = String(contar("Disponible", conjunto));
    var o = $("statOcupados");
    if (o) o.textContent = String(contar("Ocupado", conjunto));
    var m = $("statMantenimiento");
    if (m) m.textContent = String(contar("Mantenimiento", conjunto));

    var pista = $("statTotalHint");
    if (pista) {
      pista.textContent = filtro.sede === "todas"
        ? "Espacios registrados"
        : "En la sede " + filtro.sede;
    }
  }

  function pintarPills() {
    Array.prototype.forEach.call(document.querySelectorAll(".uv-esp-pill"), function (btn) {
      var activo = btn.getAttribute("data-estado") === filtro.estado;
      btn.classList.toggle("is-active", activo);
      btn.setAttribute("aria-pressed", activo ? "true" : "false");
    });
  }

  /* ------------------------------ Tarjetas ----------------------------- */

  function tarjeta(e) {
    var meta = ESTADOS[e.estado];
    return (
      '<article class="uv-card is-hover uv-esp-card">' +
        '<header class="uv-card-header">' +
          '<span class="uv-card-icon uv-esp-icon ' + meta.clase + '">' +
            '<span class="material-icons">' + meta.icono + "</span>" +
          "</span>" +
          "<div>" +
            '<h2 class="uv-card-title">' + esc(e.nombre) + "</h2>" +
            '<p class="uv-card-text">Código <strong class="uv-esp-codigo">' + esc(e.codigo) + "</strong>" +
              (e.sede ? " · " + esc(e.sede) : "") + "</p>" +
          "</div>" +
        "</header>" +
        (e.descripcion ? '<p class="uv-esp-desc">' + esc(e.descripcion) + "</p>" : "") +
        '<ul class="uv-esp-meta">' +
          '<li><span class="material-icons">place</span>' + esc(e.ubicacion || "Sin ubicación") + "</li>" +
          '<li><span class="material-icons">groups</span>' +
            (e.capacidad ? esc(e.capacidad) + " personas máximo" : "Capacidad no registrada") +
          "</li>" +
        "</ul>" +
        '<footer class="uv-card-footer">' +
          '<span class="uv-esp-estado ' + meta.clase + '">' + esc(e.estado) + "</span>" +
          '<button type="button" class="uv-btn uv-btn-ghost uv-esp-ver" data-codigo="' + esc(e.codigo) + '">' +
            '<span class="material-icons">visibility</span> Ver detalle' +
          "</button>" +
        "</footer>" +
      "</article>"
    );
  }

  function pintar() {
    var grid = $("espGrid");
    var vacio = $("espVacio");
    var resumen = $("espResumen");
    var lista = visibles();
    var alcance = base().length;

    if (!grid || !vacio || !resumen) return;

    if (!lista.length) {
      grid.hidden = true;
      grid.innerHTML = "";
      vacio.hidden = false;
      resumen.textContent = "Mostrando 0 de " + alcance + " espacios" +
        (filtro.sede !== "todas" ? " de la sede " + filtro.sede : "") + ".";
      pintarVacio(alcance);
      return;
    }

    vacio.hidden = true;
    grid.hidden = false;
    grid.innerHTML = lista.map(tarjeta).join("");

    var partes = ["Mostrando " + lista.length + " de " + alcance + " espacios"];
    if (filtro.sede !== "todas") partes.push("sede: " + filtro.sede);
    if (filtro.estado !== "todos") partes.push("estado: " + filtro.estado.toLowerCase());
    if (filtro.q.trim()) partes.push('búsqueda: "' + filtro.q.trim() + '"');
    resumen.textContent = partes.join(" · ") + ".";
  }

  /* Explica en el panel vacío qué filtros están activos y cuántos
     espacios hay realmente en esa sede. */
  function pintarVacio(alcance) {
    var texto = $("espVacioTexto");
    if (!texto) return;

    var puestos = [];
    if (filtro.sede !== "todas") puestos.push("la sede <strong>" + esc(filtro.sede) + "</strong>");
    if (filtro.estado !== "todos") puestos.push("el estado <strong>" + esc(filtro.estado) + "</strong>");
    if (filtro.q.trim()) puestos.push('la búsqueda <strong>"' + esc(filtro.q.trim()) + '"</strong>');

    if (!puestos.length) {
      texto.innerHTML = "Todavía no hay espacios registrados.";
      return;
    }

    var enSede = filtro.sede !== "todas"
      ? " En <strong>" + esc(filtro.sede) + "</strong> hay " + alcance +
        (alcance === 1 ? " espacio registrado." : " espacios registrados.")
      : "";

    texto.innerHTML = "No hay coincidencias con " + puestos.join(" + ") + "." + enSede +
      " Prueba con otro estado o borra la búsqueda.";
  }

  function render() {
    pintarContadores();
    pintarPills();
    pintar();
  }

  /* ------------------------------ Detalle ------------------------------ */

  function item(etiqueta, valor) {
    return (
      '<div class="uv-esp-detalle-item">' +
        "<span>" + etiqueta + "</span>" +
        "<strong>" + (valor ? esc(valor) : "No registrado") + "</strong>" +
      "</div>"
    );
  }

  function verDetalle(codigo) {
    var e = null;
    for (var i = 0; i < TODOS.length; i++) {
      if (TODOS[i].codigo === codigo) { e = TODOS[i]; break; }
    }
    if (!e) return;

    var meta = ESTADOS[e.estado];
    var html =
      '<div class="uv-esp-detalle">' +
        '<div class="uv-esp-detalle-estado">' +
          '<span class="uv-esp-estado ' + meta.clase + '">' + esc(e.estado) + "</span>" +
          "<span>" + meta.texto + "</span>" +
        "</div>" +
        '<div class="uv-esp-detalle-grid">' +
          item("Código", e.codigo) +
          item("Sede", e.sede) +
          item("Ubicación", e.ubicacion) +
          item("Capacidad", e.capacidad ? e.capacidad + " personas" : "") +
        "</div>" +
        '<div class="uv-esp-detalle-desc">' +
          "<h4>Descripción</h4>" +
          "<p>" + (e.descripcion ? esc(e.descripcion) : "Este espacio no tiene descripción registrada.") + "</p>" +
        "</div>" +
      "</div>";

    if (!UV_SWAL) {
      window.alert(e.nombre + "\nCódigo: " + e.codigo + "\nSede: " + e.sede + "\nEstado: " + e.estado);
      return;
    }

    UV_SWAL.fire({
      title: e.nombre,
      html: html,
      imageUrl: "/img/universidad2.png",
      imageWidth: 64,
      imageHeight: 64,
      imageAlt: "Universidad del Valle",
      confirmButtonText: "Cerrar",
      width: "min(720px, 95vw)",
      customClass: Object.assign({}, SWAL_BASE_CLASSES, { popup: "uv-swal-popup uv-swal-ancho" })
    });
  }

  /* ------------------------------- Carga ------------------------------- */

  function cargar() {
    var loading = $("espLoading");
    var grid = $("espGrid");
    if (loading) loading.hidden = false;
    if (grid) grid.hidden = true;

    var pedido = api
      ? api.get("/api/espacios?limit=200", false)
      : fetch("/api/espacios?limit=200", { credentials: "same-origin" }).then(function (r) {
          if (!r.ok) throw new Error("Error HTTP " + r.status);
          return r.json();
        });

    pedido
      .then(function (data) {
        TODOS = normalizar(data);
        if (loading) loading.hidden = true;
        render();
      })
      .catch(function (err) {
        if (loading) loading.hidden = true;
        var resumen = $("espResumen");
        if (resumen) resumen.textContent = "No se pudieron cargar los espacios.";
        error("No se pudo cargar el catálogo", err && err.message ? err.message : "Revisa la conexión e inténtalo de nuevo.");
      });
  }

  function limpiarFiltros() {
    filtro = { estado: "todos", sede: "todas", q: "" };
    var buscar = $("espBuscar");
    var sede = $("espSede");
    if (buscar) buscar.value = "";
    if (sede) sede.value = "todas";
    render();
  }

  /* ------------------------------- Init -------------------------------- */

  function init() {
    var buscar = $("espBuscar");
    var sede = $("espSede");
    var grid = $("espGrid");
    var limpiar = $("espLimpiarFiltros");

    if (buscar) {
      var esperar = api && api.debounce ? api.debounce : function (fn, ms) {
        var t;
        return function () {
          var ctx = this, args = arguments;
          clearTimeout(t);
          t = setTimeout(function () { fn.apply(ctx, args); }, ms || 300);
        };
      };
      buscar.addEventListener("input", esperar(function () {
        filtro.q = buscar.value;
        render();
      }, 220));
    }

    if (sede) {
      sede.addEventListener("change", function () {
        filtro.sede = sede.value;
        render();
      });
    }

    Array.prototype.forEach.call(document.querySelectorAll(".uv-esp-pill"), function (btn) {
      btn.addEventListener("click", function () {
        filtro.estado = btn.getAttribute("data-estado") || "todos";
        render();
      });
    });

    if (grid) {
      grid.addEventListener("click", function (event) {
        var btn = event.target.closest ? event.target.closest(".uv-esp-ver") : null;
        if (btn) verDetalle(btn.getAttribute("data-codigo"));
      });
    }

    if (limpiar) limpiar.addEventListener("click", limpiarFiltros);

    cargar();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
