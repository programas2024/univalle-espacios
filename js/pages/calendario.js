/* Calendario de eventos: crear, buscar y editar eventos vía /api/eventos.
   Usa SweetAlert2 con estilo Univalle (ancho, inputs bonitos, botones bien ubicados). */
(function () {
  "use strict";

  var api = window.UnivalleAPI;

  function $(id) { return document.getElementById(id); }
  function val(id) { var el = $(id); return el ? el.value.trim() : ""; }

  function toast(html, classes) {
    if (typeof window.uvToast === "function") {
      window.uvToast(String(html).replace(/<[^>]+>/g, ""), classes === "red" ? "danger" : "info");
    }
  }

  /* ---------- SweetAlert2 tema Univalle (ancho) ---------- */
  var SWAL_BASE_CLASSES = {
    popup: "uv-swal-popup uv-swal-ancho",
    title: "uv-swal-title",
    htmlContainer: "uv-swal-html",
    confirmButton: "uv-swal-confirm uv-btn uv-btn-primary",
    cancelButton: "uv-swal-cancel uv-btn uv-btn-ghost",
    loader: "uv-swal-loader",
    icon: "uv-swal-icon",
    actions: "uv-swal-actions",
    input: "uv-swal-input",
    select: "uv-swal-select",
    textarea: "uv-swal-textarea"
  };

  var UV_SWAL = window.Swal ? Swal.mixin({
    customClass: SWAL_BASE_CLASSES,
    buttonsStyling: false,
    background: "#fff",
    color: "#1f2430",
    showClass: { popup: "uv-swal-show" },
    hideClass: { popup: "uv-swal-hide" }
  }) : null;

  function lugaresPorSede(sede) {
    return {
      Cali: ["Auditorio", "Cancha", "Sala de Docentes"],
      Caicedonia: ["Sala de Sistemas A", "Sala de Sistemas B", "Sala de Sistemas C"],
      Sevilla: ["Sala de Sistemas", "Auditorio", "Campo Libre"]
    }[sede] || [];
  }

  function selectOptionsHTML(opciones, valorActual) {
    return opciones.map(function (op) {
      return '<option value="' + op + '"' + (op === valorActual ? ' selected' : '') + '>' + op + '</option>';
    }).join("");
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  window.mostrarCriterios = function mostrarCriterios() {
    if (!UV_SWAL) return;

    function clasesModalAncho() {
      return Object.assign({}, SWAL_BASE_CLASSES, {
        popup: "uv-swal-popup uv-swal-ancho"
      });
    }

    UV_SWAL.fire({
      html:
        '<div style="text-align:center;margin-bottom:1rem">' +
          '<img src="/img/universidad2.png" alt="Universidad del Valle" style="width:64px;height:64px;border-radius:50%;box-shadow:0 4px 12px rgba(183,28,28,0.2)">' +
        '</div>' +
        '<h3 style="text-align:center;font-size:1.2rem;font-weight:700;color:#1f2430;margin:0 0 1rem">Información</h3>' +
        '<ul style="text-align:left;font-size:0.95rem;line-height:1.8;color:#4b5563;margin:0 0 1rem;padding-left:1.25rem">' +
          '<li>Nombre, descripción, fecha, hora de inicio y fin, destinatario y sede son obligatorios.</li>' +
          '<li>El evento debe estar vinculado a una actividad académica, cultural o institucional oficial.</li>' +
        '</ul>' +
        '<div style="padding:1rem;background:#fef3f3;border:1px solid #fecaca;border-radius:10px;color:#b71c1c;font-weight:600;font-size:0.95rem;line-height:1.6">' +
          '<span style="display:inline-flex;align-items:center;gap:6px;margin-bottom:6px">' +
            '<span class="material-icons" style="font-size:20px">gavel</span>' +
            '<strong>Compromiso ético</strong>' +
          '</span>' +
          '<p style="margin:0">Bajo tu ética y tu moral, no se permite crear eventos por hacerlos, sin algún propósito o campaña oficial de la Universidad.</p>' +
        '</div>',
      focusConfirm: false,
      showCancelButton: false,
      showDenyButton: false,
      confirmButtonText: "Entendido",
      customClass: clasesModalAncho(),
      buttonsStyling: false
    });
  };

  window.abrirModalCrearEvento = function abrirModalCrearEvento() {
    if (!UV_SWAL) return;
    var formulario = formularioCrearHTML();

    function clasesModalAncho() {
      return Object.assign({}, SWAL_BASE_CLASSES, {
        popup: "uv-swal-popup uv-swal-ancho"
      });
    }

    UV_SWAL.fire({
      title: "Nuevo Evento",
      html: formulario,
      imageUrl: "/img/universidad2.png",
      imageWidth: 56,
      imageHeight: 56,
      imageAlt: "Universidad del Valle",
      focusConfirm: false,
      showCancelButton: true,
      showDenyButton: false,
      denyButtonText: "",
      confirmButtonText: "Crear",
      cancelButtonText: "Cancelar",
      customClass: clasesModalAncho(),
      buttonsStyling: false,
      didOpen: function () {
        var swal = Swal.getPopup();
        if (!swal) return;

        // Inicializar flatpickr en inputs de fecha y hora
        if (window.flatpickr) {
          flatpickr(swal.querySelector("#swalFechaEvento"), {
            dateFormat: "Y-m-d",
            locale: "es",
            allowInput: true,
            clickOpens: true
          });
          flatpickr(swal.querySelector("#swalHoraInicio"), {
            enableTime: true,
            noCalendar: true,
            dateFormat: "h:i K",
            time_24hr: false,
            locale: "es",
            allowInput: true,
            clickOpens: true,
            minuteIncrement: 15
          });
          flatpickr(swal.querySelector("#swalHoraFin"), {
            enableTime: true,
            noCalendar: true,
            dateFormat: "h:i K",
            time_24hr: false,
            locale: "es",
            allowInput: true,
            clickOpens: true,
            minuteIncrement: 15
          });
        }

        var sedeSelect = swal.querySelector("#swalSedeEvento");
        var lugarSelect = swal.querySelector("#swalLugarEvento");
        if (sedeSelect) {
          sedeSelect.addEventListener("change", function () {
            var sede = this.value;
            if (lugarSelect) {
              lugarSelect.innerHTML = '<option value="" disabled selected>Selecciona el lugar</option>' + selectOptionsHTML(lugaresPorSede(sede));
            }
          });
        }
      },
      preConfirm: function () {
        var swal = Swal.getPopup();
        if (!swal) return false;
        var body = {
          nombre: (swal.querySelector("#swalNombreEvento") || {}).value || "",
          descripcion: (swal.querySelector("#swalDescripcionEvento") || {}).value || "",
          fecha: (swal.querySelector("#swalFechaEvento") || {}).value || "",
          hora_inicio: (swal.querySelector("#swalHoraInicio") || {}).value || "",
          hora_fin: (swal.querySelector("#swalHoraFin") || {}).value || "",
          tipo_usuario: ((swal.querySelector("#swalTipoUsuario") || {}).value || "").toLowerCase(),
          sede: ((swal.querySelector("#swalSedeEvento") || {}).value || "").toLowerCase(),
          lugar: (swal.querySelector("#swalLugarEvento") || {}).value || ""
        };
        var faltan = [];
        if (!body.nombre) faltan.push("Nombre");
        if (!body.descripcion) faltan.push("Descripción");
        if (!body.fecha) faltan.push("Fecha");
        if (!body.hora_inicio) faltan.push("Hora de inicio");
        if (!body.hora_fin) faltan.push("Hora de fin");
        if (!body.tipo_usuario) faltan.push("Destinatario");
        if (!body.sede) faltan.push("Sede");
        if (!body.lugar) faltan.push("Lugar");
        if (faltan.length) {
          Swal.showValidationMessage("Faltan campos obligatorios: " + faltan.join(", "));
          return false;
        }
        return body;
      }
    }).then(function (result) {
      if (!result.isConfirmed || !result.value) return;
      api.post("/api/eventos", result.value)
        .then(function () {
          toast("✅ Evento creado exitosamente", "green");
        })
        .catch(function (error) { toast("⚠️ " + error.message, "red"); });
    });
  };

  function formularioCrearHTML() {
    return '' +
      '<div class="uv-swal-form">' +
        '<div class="uv-swal-field">' +
          '<label for="swalNombreEvento">Nombre del Evento</label>' +
          '<input type="text" id="swalNombreEvento" class="uv-swal-input" placeholder="Ej. Jornada de Investigación">' +
        '</div>' +
        '<div class="uv-swal-field">' +
          '<label for="swalDescripcionEvento">Descripción</label>' +
          '<textarea id="swalDescripcionEvento" class="uv-swal-textarea" rows="3" placeholder="Describe el evento..."></textarea>' +
        '</div>' +
        '<div class="uv-swal-row">' +
          '<div class="uv-swal-field">' +
            '<label for="swalFechaEvento">Fecha</label>' +
            '<input type="date" id="swalFechaEvento" class="uv-swal-input" placeholder="Selecciona la fecha del evento">' +
          '</div>' +
          '<div class="uv-swal-field">' +
            '<label for="swalHoraInicio">Hora de Inicio</label>' +
            '<input type="text" id="swalHoraInicio" class="uv-swal-input" placeholder="Hora de inicio (ej. 08:00)">' +
          '</div>' +
        '</div>' +
        '<div class="uv-swal-row">' +
          '<div class="uv-swal-field">' +
            '<label for="swalHoraFin">Hora de Finalización</label>' +
            '<input type="text" id="swalHoraFin" class="uv-swal-input" placeholder="Hora de fin (ej. 12:00)">' +
          '</div>' +
          '<div class="uv-swal-field">' +
            '<label for="swalTipoUsuario">Destinatario</label>' +
            '<select id="swalTipoUsuario" class="uv-swal-select">' +
              '<option value="" disabled selected>Selecciona una opción</option>' +
              '<option value="estudiantes">Estudiantes</option>' +
              '<option value="administradores">Administradores</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="uv-swal-row">' +
          '<div class="uv-swal-field">' +
            '<label for="swalSedeEvento">Sede</label>' +
            '<select id="swalSedeEvento" class="uv-swal-select">' +
              '<option value="" disabled selected>Selecciona la sede</option>' +
              '<option value="Cali">Cali</option>' +
              '<option value="Caicedonia">Caicedonia</option>' +
              '<option value="Sevilla">Sevilla</option>' +
            '</select>' +
          '</div>' +
          '<div class="uv-swal-field">' +
            '<label for="swalLugarEvento">Lugar</label>' +
            '<select id="swalLugarEvento" class="uv-swal-select">' +
              '<option value="" disabled selected>Selecciona el lugar</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  window.abrirModalEditarEvento = function abrirModalEditarEvento() {
    if (!UV_SWAL) return;
    var htmlBusqueda = '' +
      '<div class="uv-swal-form">' +
        '<p style="margin:0 0 1rem;color:#5b6472;font-size:.9rem">Busca el evento por nombre y fecha para editarlo.</p>' +
        '<div class="uv-swal-row">' +
          '<div class="uv-swal-field">' +
            '<label for="swalNombreBusqueda">Nombre del evento</label>' +
            '<input type="text" id="swalNombreBusqueda" class="uv-swal-input" placeholder="Nombre exacto o parcial">' +
          '</div>' +
          '<div class="uv-swal-field">' +
            '<label for="swalFechaBusqueda">Fecha</label>' +
            '<input type="date" id="swalFechaBusqueda" class="uv-swal-input" placeholder="Fecha del evento a buscar">' +
          '</div>' +
        '</div>' +
      '</div>';

    function clasesModalAncho() {
      return Object.assign({}, SWAL_BASE_CLASSES, {
        popup: "uv-swal-popup uv-swal-ancho"
      });
    }

    UV_SWAL.fire({
      title: "Editar Evento",
      html: htmlBusqueda,
      imageUrl: "/img/universidad2.png",
      imageWidth: 56,
      imageHeight: 56,
      imageAlt: "Universidad del Valle",
      focusConfirm: false,
      showCancelButton: true,
      showDenyButton: false,
      denyButtonText: "",
      confirmButtonText: "Buscar",
      cancelButtonText: "Cerrar",
      customClass: clasesModalAncho(),
      buttonsStyling: false,
      didOpen: function () {
        var swal = Swal.getPopup();
        if (!swal) return;

        // Inicializar flatpickr en input de fecha de búsqueda
        if (window.flatpickr) {
          flatpickr(swal.querySelector("#swalFechaBusqueda"), {
            dateFormat: "Y-m-d",
            locale: "es",
            allowInput: true,
            clickOpens: true
          });
        }
      },
      preConfirm: function () {
        var swal = Swal.getPopup();
        if (!swal) return false;
        var nombre = (swal.querySelector("#swalNombreBusqueda") || {}).value || "";
        var fecha = (swal.querySelector("#swalFechaBusqueda") || {}).value || "";
        if (!nombre || !fecha) {
          Swal.showValidationMessage("Ingrese nombre y fecha");
          return false;
        }
        return { nombre: nombre, fecha: fecha };
      }
    }).then(function (result) {
      if (!result.isConfirmed || !result.value) return;
      buscarEventoParaEditar(result.value.nombre, result.value.fecha);
    });
  };

  function buscarEventoParaEditar(nombre, fecha) {
    api.get("/api/eventos/buscar?nombre=" + encodeURIComponent(nombre) + "&fecha=" + encodeURIComponent(fecha))
      .then(function (data) {
        if (!data || !data.success) return toast("Evento no encontrado", "red");
        abrirFormularioEdicion(data);
      })
      .catch(function (error) {
        toast(error.status === 404 ? "Evento no encontrado" : "Error en la búsqueda", "red");
      });
  }

  function abrirFormularioEdicion(evento) {
    if (!UV_SWAL) return;
    var lugares = lugaresPorSede(evento.sede);
    var htmlEdicion = '' +
      '<div class="uv-swal-form">' +
        '<input type="hidden" id="swalEditarIdEvento" value="' + escapeHtml(evento.id) + '">' +
        '<div class="uv-swal-field">' +
          '<label for="swalEditarNombreEvento">Nombre del Evento</label>' +
          '<input type="text" id="swalEditarNombreEvento" class="uv-swal-input" value="' + escapeHtml(evento.nombre || "") + '">' +
        '</div>' +
        '<div class="uv-swal-field">' +
          '<label for="swalEditarDescripcionEvento">Descripción</label>' +
          '<textarea id="swalEditarDescripcionEvento" class="uv-swal-textarea" rows="3">' + escapeHtml(evento.descripcion || "") + '</textarea>' +
        '</div>' +
        '<div class="uv-swal-row">' +
          '<div class="uv-swal-field">' +
            '<label for="swalEditarFechaEvento">Fecha</label>' +
            '<input type="date" id="swalEditarFechaEvento" class="uv-swal-input" value="' + escapeHtml(evento.fecha || "") + '" placeholder="Selecciona la fecha del evento">' +
          '</div>' +
          '<div class="uv-swal-field">' +
            '<label for="swalEditarHoraInicio">Hora de Inicio</label>' +
            '<input type="text" id="swalEditarHoraInicio" class="uv-swal-input" value="' + escapeHtml(evento.hora_inicio || "") + '" placeholder="Hora de inicio (ej. 08:00)">' +
          '</div>' +
        '</div>' +
        '<div class="uv-swal-row">' +
          '<div class="uv-swal-field">' +
            '<label for="swalEditarHoraFin">Hora de Finalización</label>' +
            '<input type="text" id="swalEditarHoraFin" class="uv-swal-input" value="' + escapeHtml(evento.hora_fin || "") + '" placeholder="Hora de fin (ej. 12:00)">' +
          '</div>' +
          '<div class="uv-swal-field">' +
            '<label for="swalEditarTipoEvento">Destinatario</label>' +
            '<select id="swalEditarTipoEvento" class="uv-swal-select">' +
              '<option value="" disabled' + (evento.tipo_usuario ? "" : " selected") + '>Seleccione destinatario</option>' +
              '<option value="estudiantes"' + (evento.tipo_usuario === "estudiantes" ? " selected" : "") + '>Estudiantes</option>' +
              '<option value="administradores"' + (evento.tipo_usuario === "administradores" ? " selected" : "") + '>Administradores</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="uv-swal-row">' +
          '<div class="uv-swal-field">' +
            '<label for="swalEditarSedeEvento">Sede</label>' +
            '<select id="swalEditarSedeEvento" class="uv-swal-select">' +
              '<option value="Cali"' + (evento.sede === "Cali" ? " selected" : "") + '>Cali</option>' +
              '<option value="Caicedonia"' + (evento.sede === "Caicedonia" ? " selected" : "") + '>Caicedonia</option>' +
              '<option value="Sevilla"' + (evento.sede === "Sevilla" ? " selected" : "") + '>Sevilla</option>' +
            '</select>' +
          '</div>' +
          '<div class="uv-swal-field">' +
            '<label for="swalEditarLugarEvento">Lugar</label>' +
            '<select id="swalEditarLugarEvento" class="uv-swal-select">' +
              '<option value="" disabled selected>Seleccione el lugar</option>' +
              selectOptionsHTML(lugares, evento.lugar) +
            '</select>' +
          '</div>' +
        '</div>' +
      '</div>';

    function clasesModalAncho() {
      return Object.assign({}, SWAL_BASE_CLASSES, {
        popup: "uv-swal-popup uv-swal-ancho"
      });
    }

    UV_SWAL.fire({
      title: "Editar Evento",
      html: htmlEdicion,
      imageUrl: "/img/universidad2.png",
      imageWidth: 56,
      imageHeight: 56,
      imageAlt: "Universidad del Valle",
      focusConfirm: false,
      showCancelButton: true,
      showDenyButton: false,
      denyButtonText: "",
      confirmButtonText: "Actualizar",
      cancelButtonText: "Cancelar",
      customClass: clasesModalAncho(),
      buttonsStyling: false,
      didOpen: function () {
        var swal = Swal.getPopup();
        if (!swal) return;

        // Inicializar flatpickr en inputs de fecha y hora
        if (window.flatpickr) {
          flatpickr(swal.querySelector("#swalEditarFechaEvento"), {
            dateFormat: "Y-m-d",
            locale: "es",
            allowInput: true,
            clickOpens: true
          });
          flatpickr(swal.querySelector("#swalEditarHoraInicio"), {
            enableTime: true,
            noCalendar: true,
            dateFormat: "h:i K",
            time_24hr: false,
            locale: "es",
            allowInput: true,
            clickOpens: true,
            minuteIncrement: 15
          });
          flatpickr(swal.querySelector("#swalEditarHoraFin"), {
            enableTime: true,
            noCalendar: true,
            dateFormat: "h:i K",
            time_24hr: false,
            locale: "es",
            allowInput: true,
            clickOpens: true,
            minuteIncrement: 15
          });
        }

        var sedeSelect = swal.querySelector("#swalEditarSedeEvento");
        var lugarSelect = swal.querySelector("#swalEditarLugarEvento");
        if (sedeSelect && lugarSelect) {
          sedeSelect.addEventListener("change", function () {
            var sede = this.value;
            lugarSelect.innerHTML = '<option value="" disabled selected>Seleccione el lugar</option>' + selectOptionsHTML(lugaresPorSede(sede));
          });
        }
      },
      preConfirm: function () {
        var swal = Swal.getPopup();
        if (!swal) return false;
        var body = {
          id: (swal.querySelector("#swalEditarIdEvento") || {}).value || "",
          nombre: (swal.querySelector("#swalEditarNombreEvento") || {}).value || "",
          descripcion: (swal.querySelector("#swalEditarDescripcionEvento") || {}).value || "",
          fecha: (swal.querySelector("#swalEditarFechaEvento") || {}).value || "",
          hora_inicio: (swal.querySelector("#swalEditarHoraInicio") || {}).value || "",
          hora_fin: (swal.querySelector("#swalEditarHoraFin") || {}).value || "",
          tipo_usuario: ((swal.querySelector("#swalEditarTipoEvento") || {}).value || "").toLowerCase(),
          sede: ((swal.querySelector("#swalEditarSedeEvento") || {}).value || "").toLowerCase(),
          lugar: (swal.querySelector("#swalEditarLugarEvento") || {}).value || ""
        };
        var faltan = [];
        if (!body.nombre) faltan.push("Nombre");
        if (!body.descripcion) faltan.push("Descripción");
        if (!body.fecha) faltan.push("Fecha");
        if (!body.hora_inicio) faltan.push("Hora de inicio");
        if (!body.hora_fin) faltan.push("Hora de fin");
        if (!body.tipo_usuario) faltan.push("Destinatario");
        if (!body.sede) faltan.push("Sede");
        if (!body.lugar) faltan.push("Lugar");
        if (faltan.length) {
          Swal.showValidationMessage("Faltan campos obligatorios: " + faltan.join(", "));
          return false;
        }
        return body;
      }
    }).then(function (result) {
      if (!result.isConfirmed || !result.value) return;
      var body = result.value;
      var id = body.id;
      delete body.id;
      api.put("/api/eventos/" + encodeURIComponent(id), body)
        .then(function () {
          toast("✅ Evento actualizado correctamente", "green");
          window.setTimeout(function () { window.location.reload(); }, 1500);
        })
        .catch(function (error) { toast("❌ " + error.message, "red"); });
    });
  }

  function init() {
    /* Materialize ya no se usa para modales; solo para selects si acaso */
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();