/* Bandeja del estudiante: solicitudes como tarjetas con portada por sede.
   El detalle de cada solicitud se abre en un SweetAlert2 con el tema Univalle. */
(function () {
  "use strict";

  var IMAGENES = { cali: "/img/cali.jpg", sevilla: "/img/nodo.jpg", caicedonia: "/img/caicedonia.jpg" };
  var MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  var MESES_LARGOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

  var solicitudes = [];
  var estadoActivo = "";

  var contenedor = document.getElementById("spaces-container");
  var contador = document.getElementById("solCount");
  var chips = document.getElementById("solChips");

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function detectarSede(s) {
    var codigo = String(s.codigo_espacio || "").toUpperCase();
    if (codigo.indexOf("SEV") === 0) return "Sevilla";
    if (codigo.indexOf("CAI") === 0) return "Caicedonia";
    if (codigo.indexOf("CAL") === 0) return "Cali";

    var texto = [s.lugar, s.nombre_espacio, s.codigo_espacio].join(" ").toLowerCase();
    if (texto.indexOf("caicedonia") !== -1) return "Caicedonia";
    if (texto.indexOf("sevilla") !== -1) return "Sevilla";
    if (texto.indexOf("cali") !== -1) return "Cali";
    return "Cali";
  }

  function imagenSede(sede) {
    return IMAGENES[String(sede || "").toLowerCase()] || "/img/universidad2.png";
  }

  function fechaPartes(fecha) {
    var partes = String(fecha || "").slice(0, 10).split("-");
    if (partes.length !== 3) return { dia: "—", mes: "—", texto: String(fecha || "") };
    var mes = MESES[Number(partes[1]) - 1] || partes[1];
    var mesLargo = MESES_LARGOS[Number(partes[1]) - 1] || partes[1];
    return {
      dia: String(Number(partes[2])),
      mes: mes,
      texto: Number(partes[2]) + " de " + mesLargo + " de " + partes[0]
    };
  }

  function rangoHora(s) {
    var inicio = String(s.hora_inicio || s.hora || "").slice(0, 5);
    var fin = String(s.hora_finalizacion || "").slice(0, 5);
    if (inicio && fin) return inicio + " – " + fin;
    return inicio || "—";
  }

  function claseEstado(estado) {
    if (estado === "Aprobado") return "estado-badge--aprobado";
    if (estado === "Rechazado") return "estado-badge--rechazado";
    return "estado-badge--pendiente";
  }

  function totalPorEstado(estado) {
    if (!estado) return solicitudes.length;
    return solicitudes.filter(function (s) { return s.estado === estado; }).length;
  }

  function renderChips() {
    if (!chips) return;
    var estados = [
      { valor: "", label: "Todas" },
      { valor: "Aprobado", label: "Aprobadas" },
      { valor: "Pendiente", label: "Pendientes" },
      { valor: "Rechazado", label: "Rechazadas" }
    ];
    chips.innerHTML = estados.map(function (e) {
      var activo = estadoActivo === e.valor;
      return '<button type="button" class="uv-sol-chip' + (activo ? " is-active" : "") + '" data-estado="' + e.valor + '">' +
        escapeHtml(e.label) + '<span>' + totalPorEstado(e.valor) + "</span></button>";
    }).join("");
  }

  function tarjeta(s) {
    var sede = detectarSede(s);
    var f = fechaPartes(s.fecha);
    var estado = s.estado || "Pendiente";
    var nombre = s.nombre_espacio || "Espacio sin nombre";

    return '' +
      '<button type="button" class="uv-sol-card" data-id="' + escapeHtml(s.id) + '" aria-label="Ver detalle de ' + escapeHtml(nombre) + '">' +
        '<span class="uv-sol-media">' +
          '<img src="' + escapeHtml(imagenSede(sede)) + '" alt="Sede ' + escapeHtml(sede) + '" loading="lazy">' +
          '<span class="estado-badge ' + claseEstado(estado) + ' uv-sol-estado">' + escapeHtml(estado) + '</span>' +
          '<span class="uv-sol-sede"><span class="material-icons">place</span>' + escapeHtml(sede) + '</span>' +
          '<span class="uv-sol-date"><strong>' + escapeHtml(f.dia) + '</strong><span>' + escapeHtml(f.mes) + '</span></span>' +
        '</span>' +
        '<span class="uv-sol-body">' +
          '<span class="uv-sol-title">' + escapeHtml(nombre) + '</span>' +
          '<span class="uv-sol-text">' + escapeHtml(s.descripcion || "Solicitud de espacio en la Universidad del Valle.") + '</span>' +
          '<span class="uv-sol-meta">' +
            '<span><span class="material-icons">schedule</span>' + escapeHtml(rangoHora(s)) + '</span>' +
            '<span><span class="material-icons">groups</span>' + escapeHtml(s.capacidad != null ? s.capacidad + " personas" : "—") + '</span>' +
          '</span>' +
          '<span class="uv-sol-foot">' +
            '<span class="uv-sol-code">' + escapeHtml(s.codigo_solicitud || "Sin código") + '</span>' +
            '<span class="uv-sol-link">Ver detalle<span class="material-icons">arrow_forward</span></span>' +
          '</span>' +
        '</span>' +
      '</button>';
  }

  function render() {
    if (!contenedor) return;
    var visibles = estadoActivo
      ? solicitudes.filter(function (s) { return s.estado === estadoActivo; })
      : solicitudes;

    if (!visibles.length) {
      contenedor.innerHTML = '<p class="uv-sol-empty"><span class="material-icons">inbox</span>No hay solicitudes con este estado.</p>';
    } else {
      contenedor.innerHTML = visibles.map(tarjeta).join("");
    }

    if (contador) {
      contador.textContent = visibles.length === solicitudes.length
        ? solicitudes.length + " solicitud" + (solicitudes.length === 1 ? "" : "es") + " registrada" + (solicitudes.length === 1 ? "" : "s")
        : visibles.length + " de " + solicitudes.length + " solicitudes";
    }
    renderChips();
  }

  /* ------------------------- SweetAlert2 · detalle ------------------------ */

  var SWAL_BASE = {
    popup: "uv-swal-popup",
    title: "uv-swal-title",
    htmlContainer: "uv-swal-html",
    confirmButton: "uv-swal-confirm uv-btn uv-btn-primary",
    cancelButton: "uv-swal-cancel uv-btn uv-btn-ghost",
    actions: "uv-swal-actions"
  };

  function fila(label, valor, icono) {
    return '<div class="detalle-item">' +
      '<span class="detalle-label"><i class="material-icons">' + (icono || "chevron_right") + "</i>" + label + "</span>" +
      '<span class="detalle-valor">' + (valor || "—") + "</span>" +
      "</div>";
  }

  function abrirDetalle(s) {
    if (!window.Swal) return;
    var sede = detectarSede(s);
    var f = fechaPartes(s.fecha);
    var estado = s.estado || "Pendiente";

    var html = '' +
      '<div class="uv-sol-swal">' +
        '<div class="uv-sol-swal-media">' +
          '<img src="' + escapeHtml(imagenSede(sede)) + '" alt="Sede ' + escapeHtml(sede) + '">' +
          '<span class="uv-sol-swal-sede"><span class="material-icons">place</span>Sede ' + escapeHtml(sede) + '</span>' +
        '</div>' +
        '<div class="uv-sol-swal-head">' +
          '<div>' +
            '<h3>' + escapeHtml(s.nombre_espacio || "Espacio sin nombre") + '</h3>' +
            '<p>' + escapeHtml(s.descripcion || "Solicitud de espacio en la Universidad del Valle.") + '</p>' +
          '</div>' +
          '<span class="estado-badge ' + claseEstado(estado) + '">' + escapeHtml(estado) + '</span>' +
        '</div>' +
        '<div class="uv-detalle-solicitud">' +
          fila("Código", escapeHtml(s.codigo_solicitud), "confirmation_number") +
          fila("Código del espacio", escapeHtml(s.codigo_espacio), "qr_code") +
          fila("Fecha", escapeHtml(f.texto), "event") +
          fila("Horario", escapeHtml(rangoHora(s)), "schedule") +
          fila("Capacidad", escapeHtml(s.capacidad != null ? s.capacidad + " personas" : "—"), "groups") +
        '</div>' +
      '</div>';

    Swal.fire({
      title: "Detalle de la solicitud",
      html: html,
      imageUrl: "/img/universidad2.png",
      imageWidth: 60,
      imageHeight: 60,
      imageAlt: "Universidad del Valle",
      confirmButtonText: "Cerrar",
      buttonsStyling: false,
      background: "#fff",
      color: "#1f2430",
      customClass: Object.assign({}, SWAL_BASE, { popup: "uv-swal-popup uv-swal-ancho" }),
      showClass: { popup: "uv-swal-show" },
      hideClass: { popup: "uv-swal-hide" }
    });
  }

  /* ------------------------------ Carga ---------------------------------- */

  function buscarPorId(id) {
    for (var i = 0; i < solicitudes.length; i++) {
      if (String(solicitudes[i].id) === String(id)) return solicitudes[i];
    }
    return null;
  }

  function cargarSolicitudes() {
    if (!contenedor) return;
    contenedor.innerHTML = '<p class="uv-sol-empty"><span class="material-icons">hourglass_top</span>Cargando solicitudes…</p>';

    var api = window.UnivalleAPI;
    var peticion = api
      ? api.get("/api/solicitudes?limit=200")
      : fetch("/api/solicitudes?limit=200", { credentials: "same-origin" }).then(function (r) { return r.json(); });

    peticion
      .then(function (data) {
        solicitudes = Array.isArray(data) ? data : (data && data.data) || [];
        render();
      })
      .catch(function () {
        contenedor.innerHTML = '<p class="uv-sol-empty"><span class="material-icons">error_outline</span>No pudimos cargar las solicitudes. Intenta de nuevo.</p>';
      });
  }

  if (contenedor) {
    contenedor.classList.add("uv-sol-grid");
    contenedor.addEventListener("click", function (evento) {
      var card = evento.target.closest ? evento.target.closest(".uv-sol-card") : null;
      if (!card) return;
      var s = buscarPorId(card.getAttribute("data-id"));
      if (s) abrirDetalle(s);
    });
  }

  if (chips) {
    chips.addEventListener("click", function (evento) {
      var chip = evento.target.closest ? evento.target.closest(".uv-sol-chip") : null;
      if (!chip) return;
      estadoActivo = chip.getAttribute("data-estado") || "";
      render();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", cargarSolicitudes);
  else cargarSolicitudes();
})();
