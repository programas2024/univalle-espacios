/* Modificar o eliminar una solicitud por ID (modificarSolicitud / EliminarSolicitud).
   Formulario unificado con el diseño de Univalle Espacios y SweetAlert2. */
(function () {
  "use strict";

  var api = window.UnivalleAPI;
  var esEliminar = /EliminarSolicitud/i.test(window.location.pathname);
  var solicitudActual = null;

  var CAMPOS_EDITABLES = [
    "codigoEspacio", "nombreEspacio", "lugar", "fecha",
    "horaInicio", "horaFin", "capacidad", "descripcion"
  ];

  function $(id) { return document.getElementById(id); }
  function val(id) { var el = $(id); return el ? String(el.value).trim() : ""; }

  /* ---------------------------- SweetAlert2 ------------------------------ */

  var SWAL = window.Swal
    ? Swal.mixin({
        customClass: {
          popup: "uv-swal-popup",
          title: "uv-swal-title",
          htmlContainer: "uv-swal-html",
          confirmButton: "uv-swal-confirm uv-btn uv-btn-primary",
          cancelButton: "uv-swal-cancel uv-btn uv-btn-ghost",
          actions: "uv-swal-actions"
        },
        buttonsStyling: false,
        background: "#fff",
        color: "#1f2430"
      })
    : null;

  function alerta(titulo, texto, icono) {
    if (SWAL) {
      return SWAL.fire({
        title: titulo,
        text: texto,
        icon: icono || "info",
        confirmButtonText: "Entendido",
        imageUrl: icono === "success" ? undefined : "/img/universidad2.png",
        imageWidth: 56,
        imageHeight: 56
      });
    }
    window.alert(texto || titulo);
    return Promise.resolve();
  }

  /* ------------------------------ Estados -------------------------------- */

  function claseEstado(estado) {
    if (estado === "Aprobado") return "is-aprobado";
    if (estado === "Rechazado") return "is-rechazado";
    return "is-pendiente";
  }

  function pintarEstado(solicitud) {
    var badge = $("solEstadoBadge");
    var texto = $("solEstadoTexto");
    var estado = (solicitud && solicitud.estado) || "Pendiente";

    if (badge) {
      badge.hidden = false;
      badge.className = "uv-sol-estado-chip " + claseEstado(estado);
      badge.textContent = estado;
    }
    if (texto) {
      var codigo = solicitud && solicitud.codigo_solicitud ? solicitud.codigo_solicitud + " · " : "";
      texto.textContent = codigo + ((solicitud && solicitud.nombre_espacio) || "Solicitud cargada");
    }
  }

  function limpiarEstado(mensaje) {
    var badge = $("solEstadoBadge");
    var texto = $("solEstadoTexto");
    if (badge) { badge.hidden = true; badge.textContent = "—"; }
    if (texto && mensaje) texto.textContent = mensaje;
  }

  /* --------------------------- Formulario -------------------------------- */

  function horaCorta(value) {
    return String(value || "").slice(0, 5);
  }

  function llenar(data) {
    var campos = {
      codigoSolicitud: data.codigo_solicitud,
      codigoEspacio: data.codigo_espacio,
      nombreEspacio: data.nombre_espacio,
      lugar: data.lugar,
      fecha: String(data.fecha || "").slice(0, 10),
      horaInicio: horaCorta(data.hora_inicio || data.hora),
      horaFin: horaCorta(data.hora_finalizacion),
      capacidad: data.capacidad,
      estado: data.estado || "Pendiente",
      descripcion: data.descripcion
    };
    Object.keys(campos).forEach(function (id) {
      var el = $(id);
      if (el) el.value = campos[id] == null ? "" : campos[id];
    });

    CAMPOS_EDITABLES.forEach(function (id) {
      var el = $(id);
      if (el) el.disabled = !!esEliminar;
    });

    var guardar = $("guardarBtn");
    if (guardar) guardar.disabled = !!esEliminar;

    var eliminar = $("eliminarBtn");
    if (eliminar) eliminar.hidden = !esEliminar;
  }

  function bloquearCampos() {
    CAMPOS_EDITABLES.forEach(function (id) {
      var el = $(id);
      if (el) el.disabled = true;
    });
    var guardar = $("guardarBtn");
    if (guardar) guardar.disabled = true;
    var eliminar = $("eliminarBtn");
    if (eliminar) eliminar.hidden = true;
  }

  function limpiarFormulario() {
    ["codigoSolicitud", "codigoEspacio", "nombreEspacio", "lugar", "fecha",
      "horaInicio", "horaFin", "capacidad", "descripcion"].forEach(function (id) {
      var el = $(id);
      if (el) el.value = "";
    });
    var estado = $("estado");
    if (estado) estado.value = "Pendiente";
    bloquearCampos();
    solicitudActual = null;
  }

  /* ----------------------------- Consultar ------------------------------- */

  window.consultarSolicitud = function consultarSolicitud() {
    var id = val("id");
    if (!/^\d+$/.test(id)) {
      return alerta("Revisa el ID", "Escribe un ID numérico, por ejemplo 8.", "error");
    }
    if (!api) {
      return alerta("Error", "No se pudo cargar el cliente de la API.", "error");
    }

    var boton = $("consultarBtn");
    var textoOriginal = boton ? boton.innerHTML : "";
    if (boton) {
      boton.disabled = true;
      boton.innerHTML = '<span class="material-icons">hourglass_top</span> Consultando…';
    }

    return api.get("/api/solicitudes/" + encodeURIComponent(id), false)
      .then(function (data) {
        if (!data || !data.id) throw new Error("La solicitud no tiene datos.");
        solicitudActual = data;
        llenar(data);
        pintarEstado(data);
      })
      .catch(function (error) {
        solicitudActual = null;
        limpiarFormulario();
        limpiarEstado("Escribe un ID y pulsa Consultar para cargar la solicitud.");
        alerta(
          "No encontramos la solicitud",
          error && error.status === 404
            ? "No existe una solicitud con el ID " + id + ". Revisa el número e intenta de nuevo."
            : (error && error.message) || "No se pudo consultar la solicitud.",
          "error"
        );
      })
      .then(function () {
        if (boton) {
          boton.disabled = false;
          boton.innerHTML = textoOriginal;
        }
      });
  };

  /* ------------------------------ Guardar -------------------------------- */

  function validar(body) {
    if (!body.nombre_espacio) return "El nombre del espacio es obligatorio.";
    if (!body.fecha) return "Selecciona la fecha de la solicitud.";
    if (!body.hora_inicio) return "Indica la hora de inicio.";
    if (body.hora_fin && body.hora_fin <= body.hora_inicio) {
      return "La hora de finalización debe ser posterior a la hora de inicio.";
    }
    if (body.capacidad !== null && Number(body.capacidad) < 1) {
      return "La capacidad debe ser mayor que cero.";
    }
    return "";
  }

  window.submitForm = function submitForm(event) {
    if (event) event.preventDefault();
    if (esEliminar) return false;

    if (!solicitudActual) {
      consultarSolicitud();
      return false;
    }

    var body = {
      codigo_espacio: val("codigoEspacio"),
      nombre_espacio: val("nombreEspacio"),
      descripcion: val("descripcion"),
      lugar: val("lugar"),
      capacidad: val("capacidad") || null,
      fecha: val("fecha"),
      hora_inicio: val("horaInicio"),
      hora_finalizacion: val("horaFin") || null,
      hora: val("horaInicio")
    };

    var problema = validar(body);
    if (problema) return alerta("Revisa los datos", problema, "error");

    if (!api) return alerta("Error", "No se pudo cargar el cliente de la API.", "error");

    var boton = $("guardarBtn");
    if (boton) {
      boton.disabled = true;
      boton.innerHTML = '<span class="material-icons">hourglass_top</span> Guardando…';
    }

    return api.put("/api/solicitudes/" + encodeURIComponent(solicitudActual.id), body)
      .then(function (res) {
        api.invalidate("/api/solicitudes");
        var data = (res && res.data) || null;
        if (data) {
          solicitudActual = data;
          llenar(data);
          pintarEstado(data);
        }
        alerta("¡Cambios guardados!", "La solicitud se actualizó correctamente en Supabase.", "success");
      })
      .catch(function (error) {
        alerta(
          "No se pudo guardar",
          (error && error.status === 403)
            ? "Solo un administrador puede modificar solicitudes. Inicia sesión con una cuenta administradora."
            : (error && error.message) || "Ocurrió un error al guardar los cambios.",
          "error"
        );
      })
      .then(function () {
        if (boton) {
          boton.disabled = esEliminar;
          boton.innerHTML = '<span class="material-icons">save</span> Guardar cambios';
        }
      });
  };

  /* ------------------------------ Eliminar ------------------------------- */

  window.eliminarSolicitud = function eliminarSolicitud() {
    if (!solicitudActual) return alerta("Error", "Primero consulta una solicitud.", "error");
    if (!api) return alerta("Error", "No se pudo cargar el cliente de la API.", "error");

    var nombre = solicitudActual.nombre_espacio || "esta solicitud";
    var confirmar = SWAL
      ? SWAL.fire({
          title: "¿Eliminar la solicitud?",
          html: "Se eliminará <strong>" + nombre + "</strong> de forma permanente. Esta acción no se puede deshacer.",
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Sí, eliminar",
          cancelButtonText: "Cancelar",
          reverseButtons: true
        })
      : Promise.resolve({ isConfirmed: window.confirm("¿Eliminar la solicitud?") });

    return confirmar.then(function (result) {
      if (!result.isConfirmed) return;

      var boton = $("eliminarBtn");
      if (boton) {
        boton.disabled = true;
        boton.innerHTML = '<span class="material-icons">hourglass_top</span> Eliminando…';
      }

      return api.del("/api/solicitudes/" + encodeURIComponent(solicitudActual.id))
        .then(function () {
          api.invalidate("/api/solicitudes");
          limpiarFormulario();
          limpiarEstado("La solicitud fue eliminada. Consulta otro ID si lo necesitas.");
          var input = $("id");
          if (input) input.value = "";
          alerta("Solicitud eliminada", "La solicitud se eliminó correctamente.", "success");
        })
        .catch(function (error) {
          alerta(
            "No se pudo eliminar",
            (error && error.status === 403)
              ? "Solo un administrador puede eliminar solicitudes."
              : (error && error.message) || "Ocurrió un error al eliminar la solicitud.",
            "error"
          );
        })
        .then(function () {
          if (boton) {
            boton.disabled = false;
            boton.innerHTML = '<span class="material-icons">delete_forever</span> Eliminar solicitud';
            boton.hidden = true;
          }
        });
    });
  };

  /* ------------------------------- Arranque ------------------------------ */

  var inputId = $("id");
  if (inputId) {
    inputId.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        consultarSolicitud();
      }
    });
  }

  var botonEliminar = $("eliminarBtn");
  if (botonEliminar) botonEliminar.addEventListener("click", eliminarSolicitud);

  bloquearCampos();
  limpiarEstado("Escribe un ID y pulsa Consultar para cargar la solicitud.");
})();
