/* Bandeja de solicitudes (administración). Consume /api/solicitudes.
   Tabla con acciones Aprobar / Rechazar y detalles en SweetAlert2. */
(function () {
  "use strict";

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  $(document).ready(function () {
    var api = window.UnivalleAPI;
    var solicitudes = [];
    var estadoFiltro = "";
    var lugaresSeleccionados = []; // vacío = todos los lugares
    var todosLosLugares = [];
    var filtroFecha = "";

    /* ---------- SweetAlert2 tema Univalle ---------- */
    var SWAL_BASE_CLASSES = {
      popup: "uv-swal-popup",
      title: "uv-swal-title",
      htmlContainer: "uv-swal-html",
      confirmButton: "uv-swal-confirm uv-btn uv-btn-primary",
      cancelButton: "uv-swal-cancel uv-btn uv-btn-ghost",
      denyButton: "uv-swal-cancel uv-btn uv-btn-ghost",
      loader: "uv-swal-loader",
      icon: "uv-swal-icon",
      actions: "uv-swal-actions"
    };

    var UV_SWAL = Swal.mixin({
      customClass: SWAL_BASE_CLASSES,
      buttonsStyling: false,
      background: "#fff",
      color: "#1f2430",
      showClass: { popup: "uv-swal-show" },
      hideClass: { popup: "uv-swal-hide" }
    });

    // Modales anchos (detalle y filtros) con contenido en dos columnas.
    function clasesModalAncho() {
      return Object.assign({}, SWAL_BASE_CLASSES, {
        popup: "uv-swal-popup uv-swal-ancho"
      });
    }

    function swalConfirmar(opts) {
      return UV_SWAL.fire({
        title: opts.titulo,
        html: opts.html,
        icon: false,
        showCancelButton: true,
        confirmButtonText: opts.confirmText || "Confirmar",
        cancelButtonText: opts.cancelText || "Cancelar",
        confirmButtonColor: opts.confirmColor || "#b71c1c",
        cancelButtonColor: "#6c757d",
        reverseButtons: true,
        allowOutsideClick: false,
        allowEscapeKey: true,
        imageUrl: opts.imageUrl || "/img/universidad2.png",
        imageWidth: 64,
        imageHeight: 64,
        imageAlt: "Universidad del Valle",
        buttonsStyling: false,
        customClass: SWAL_BASE_CLASSES
      });
    }

    function swalProcesando(opts) {
      return UV_SWAL.fire({
        title: opts.titulo,
        html: opts.html,
        icon: false,
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
        imageUrl: "/img/universidad2.png",
        imageWidth: 56,
        imageHeight: 56,
        didOpen: function () {
          Swal.showLoading();
        }
      });
    }

    function swalExito(opts) {
      return UV_SWAL.fire({
        icon: "success",
        title: opts.titulo || "¡Listo!",
        text: opts.texto,
        timer: 2000,
        showConfirmButton: false
      });
    }

    function swalError(opts) {
      return UV_SWAL.fire({
        icon: "error",
        title: opts.titulo || "Error",
        text: opts.texto,
        confirmButtonText: "Entendido",
        confirmButtonColor: "#b71c1c"
      });
    }
    /* ------------------------------------------------ */

    function apiGet(url) {
      if (api) return api.get(url, false);
      return fetch(url, { credentials: "same-origin" }).then(function (r) {
        return r.json();
      });
    }

    function cambiarEstadoApi(solicitud, nuevoEstado) {
      if (api && solicitud.id) {
        return api.request("/api/solicitudes/" + encodeURIComponent(solicitud.id) + "/estado", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado })
        });
      }
      var body = {
        codigo_solicitud: solicitud.codigo_solicitud,
        fecha: solicitud.fecha,
        estado: nuevoEstado
      };
      if (api) return api.post("/api/solicitudes/estado", body);
      return fetch("/api/solicitudes/estado", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      }).then(function (r) {
        return r.json();
      });
    }

    function cargarSolicitudes(silencioso) {
      return apiGet("/api/solicitudes?limit=500")
        .then(function (data) {
          if (Array.isArray(data)) solicitudes = data;
          else solicitudes = Array.isArray(data && data.data) ? data.data : [];
          if (!silencioso) construirListaLugares();
          mostrarSolicitudes(estadoFiltro);
          if (!$("#resumenContainer").hasClass("d-none")) cargarResumen();
        })
        .catch(function (error) {
          console.error("Error al cargar solicitudes:", error);
          if (!silencioso) {
            swalError({
              titulo: "Error",
              texto: "No se pudieron cargar las solicitudes."
            });
          }
        });
    }

    function construirListaLugares() {
      var lugares = [];
      solicitudes.forEach(function (s) {
        var lugar = (s.lugar || "").trim();
        if (lugar && lugares.indexOf(lugar) === -1) lugares.push(lugar);
      });
      lugares.sort();
      todosLosLugares = lugares;
    }

    function claseEstado(estado) {
      if (estado === "Aprobado") return "estado-badge--aprobado";
      if (estado === "Rechazado") return "estado-badge--rechazado";
      return "estado-badge--pendiente";
    }

    function rangoHora(s) {
      var inicio = s.hora_inicio || s.hora || "";
      var fin = s.hora_finalizacion || "";
      if (inicio && fin) return inicio + " – " + fin;
      return inicio || "—";
    }

    function filaHTML(s) {
      var codigo = escapeHtml(s.codigo_solicitud || "—");
      var espacio = escapeHtml(s.nombre_espacio || "—");
      var lugar = escapeHtml(s.lugar || "—");
      var fecha = escapeHtml(s.fecha || "—");
      var estado = escapeHtml(s.estado || "—");
      var id = escapeHtml(s.id);

      var acciones =
        '<button type="button" class="btn-accion btn-accion--ver" data-id="' + id + '" title="Ver detalles" aria-label="Ver detalles">' +
        '<i class="material-icons">visibility</i></button>';

      if (s.estado === "Pendiente") {
        acciones =
          '<button type="button" class="btn-accion btn-accion--ok" data-accion="Aprobado" data-id="' + id + '" title="Aprobar" aria-label="Aprobar">' +
          '<i class="material-icons">check_circle</i></button>' +
          '<button type="button" class="btn-accion btn-accion--no" data-accion="Rechazado" data-id="' + id + '" title="Rechazar" aria-label="Rechazar">' +
          '<i class="material-icons">cancel</i></button>' +
          acciones;
      }

      return (
        '<tr class="fila-solicitud" data-id="' + id + '">' +
        '<td class="col-id"><span class="id-solicitud">' + id + "</span></td>" +
        '<td class="col-codigo"><span class="codigo-solicitud">' + codigo + "</span></td>" +
        '<td class="col-espacio">' + espacio + "</td>" +
        '<td class="col-lugar">' + lugar + "</td>" +
        '<td class="col-fecha">' + fecha + "</td>" +
        '<td class="col-hora">' + escapeHtml(rangoHora(s)) + "</td>" +
        '<td class="col-estado"><span class="estado-badge ' + claseEstado(s.estado) + '">' + estado + "</span></td>" +
        '<td class="text-end acciones-cell col-acciones">' + acciones + "</td>" +
        "</tr>"
      );
    }

    function pasarFiltros(s) {
      if (estadoFiltro && s.estado !== estadoFiltro) return false;
      if (filtroFecha && String(s.fecha || "").indexOf(filtroFecha) !== 0) return false;
      if (lugaresSeleccionados.length > 0) {
        var lugar = (s.lugar || "").toLowerCase();
        var coincide = lugaresSeleccionados.some(function (sel) {
          return lugar === String(sel).toLowerCase();
        });
        if (!coincide) return false;
      }
      return true;
    }

    function estadoPlural(estado) {
      if (estado === "Aprobado") return "aprobadas";
      if (estado === "Rechazado") return "rechazadas";
      if (!estado) return "registradas";
      return "pendientes";
    }

    function mostrarSolicitudes(filtro) {
      estadoFiltro = filtro;
      var $contenedor = $("#requests-list");
      $contenedor.empty();

      var filtradas = solicitudes.filter(pasarFiltros);

      var $titulo = $("#tituloSolicitudes");
      if ($titulo.length) {
        $titulo.text("Solicitudes · " + filtradas.length);
      }

      if (filtradas.length === 0) {
        $contenedor.append(
          '<tr class="fila-vacia"><td colspan="8">' +
          '<div class="mensaje-no-solicitudes">' +
          '<i class="material-icons">inbox</i>' +
          "<p>No hay solicitudes " + estadoPlural(filtro) + " con los filtros actuales.</p>" +
          "</div></td></tr>"
        );
      } else {
        filtradas.forEach(function (solicitud) {
          $contenedor.append(filaHTML(solicitud));
        });
      }

      actualizarBadgeFiltros();
      actualizarBotonesEstado();
    }

    function actualizarBotonesEstado() {
      $(".btn-solicitud").each(function () {
        var id = this.id;
        var activo =
          (id === "btn-todas" && !estadoFiltro) ||
          (id === "btn-nuevas" && estadoFiltro === "Pendiente") ||
          (id === "btn-aprobadas" && estadoFiltro === "Aprobado") ||
          (id === "btn-rechazadas" && estadoFiltro === "Rechazado");
        $(this).toggleClass("activo", activo);
      });
    }

    function actualizarBadgeFiltros() {
      var $badge = $("#filtrosBadge");
      if (!$badge.length) return;
      if (lugaresSeleccionados.length > 0) {
        $badge.text(lugaresSeleccionados.length).removeClass("d-none");
        $("#btnFiltros").addClass("con-filtros");
      } else {
        $badge.addClass("d-none");
        $("#btnFiltros").removeClass("con-filtros");
      }
    }

    function buscarSolicitud(id) {
      for (var i = 0; i < solicitudes.length; i++) {
        if (String(solicitudes[i].id) === String(id)) return solicitudes[i];
      }
      return null;
    }

    function detalleHTML(s) {
      function fila(label, valor, icono, extraClass) {
        return (
          '<div class="detalle-item' + (extraClass ? " " + extraClass : "") + '">' +
          '<span class="detalle-label"><i class="material-icons">' + (icono || "chevron_right") + "</i>" + label + "</span>" +
          '<span class="detalle-valor">' + (valor || "—") + "</span>" +
          "</div>"
        );
      }
      return (
        '<div class="uv-detalle-solicitud">' +
        fila("Código", escapeHtml(s.codigo_solicitud), "confirmation_number") +
        fila("Espacio", escapeHtml(s.nombre_espacio), "meeting_room") +
        fila("Código del espacio", escapeHtml(s.codigo_espacio), "qr_code") +
        fila("Lugar / sede", escapeHtml(s.lugar), "place") +
        fila("Fecha", escapeHtml(s.fecha), "event") +
        fila("Horario", escapeHtml(rangoHora(s)), "schedule") +
        fila("Capacidad", escapeHtml(s.capacidad), "groups") +
        fila("Estado", '<span class="estado-badge ' + claseEstado(s.estado) + '">' + escapeHtml(s.estado) + "</span>", "flag") +
        fila("Descripción", escapeHtml(s.descripcion || "Sin descripción"), "notes", "detalle-item--full") +
        "</div>"
      );
    }

    function verDetalle(solicitud) {
      if (!solicitud) return;
      UV_SWAL.fire({
        title: "Detalle de la solicitud",
        html: detalleHTML(solicitud),
        imageUrl: "/img/universidad2.png",
        imageWidth: 60,
        imageHeight: 60,
        imageAlt: "Universidad del Valle",
        confirmButtonText: "Cerrar",
        customClass: clasesModalAncho(),
        buttonsStyling: false
      });
    }

    function confirmarCambioEstado(solicitud, nuevoEstado) {
      if (!solicitud) return;
      var esAprobar = nuevoEstado === "Aprobado";
      var accion = esAprobar ? "aprobar" : "rechazar";
      var accionPast = esAprobar ? "aprobada" : "rechazada";
      var codigoSeguro = escapeHtml(solicitud.codigo_solicitud);

      swalConfirmar({
        titulo: (esAprobar ? "Aprobar" : "Rechazar") + " solicitud",
        html:
          "¿Estás seguro de que deseas <strong>" + accion +
          "</strong> la solicitud <strong>" + codigoSeguro + "</strong>?",
        confirmText: "Sí, " + accion,
        confirmColor: esAprobar ? "#1b7f4b" : "#b71c1c",
        imageUrl: "/img/universidad2.png"
      }).then(function (result) {
        if (!result.isConfirmed) return;

        swalProcesando({
          titulo: esAprobar ? "Aprobando…" : "Rechazando…",
          html: (esAprobar ? "Aprobando" : "Rechazando") +
            " la solicitud <strong>" + codigoSeguro + "</strong>"
        });

        cambiarEstadoApi(solicitud, nuevoEstado)
          .then(function (response) {
            var ok = response && (response.success || response.data);
            if (!ok) {
              swalError({
                titulo: "No se pudo actualizar",
                texto: (response && response.message) || "No se pudo actualizar la solicitud."
              });
              return;
            }
            solicitud.estado = nuevoEstado;
            if (api) api.invalidate("/api/solicitudes");
            mostrarSolicitudes(estadoFiltro);
            if (!$("#resumenContainer").hasClass("d-none")) cargarResumen();
            swalExito({
              titulo: "¡Listo!",
              texto: "La solicitud ha sido " + accionPast + " correctamente."
            });
          })
          .catch(function (error) {
            console.error("Error al actualizar solicitud:", error);
            swalError({
              titulo: "Error de conexión",
              texto: (error && error.message) || "No se pudo comunicar con el servidor."
            });
          });
      });
    }

    /* ---------------- Filtros ---------------- */

    function htmlListaFiltros() {
      if (todosLosLugares.length === 0) {
        return '<p class="filtro-vacio">No hay lugares disponibles.</p>';
      }
      var html = '<div class="uv-filtro-swal">';
      html += '<div class="filtro-contador-wrapper"><small id="swalFiltrosContador" class="filtro-contador"></small></div>';
      html += '<div id="swalFiltrosLista" class="filtro-lugares-lista">';
      todosLosLugares.forEach(function (lugar) {
        var marcado = lugaresSeleccionados.length === 0 || lugaresSeleccionados.indexOf(lugar) !== -1;
        html += '<label class="filtro-lugar-item">';
        html += '<input type="checkbox" name="filtroLugar" value="' + escapeHtml(lugar) + '"' + (marcado ? " checked" : "") + ">";
        html += "<span>" + escapeHtml(lugar) + "</span>";
        html += "</label>";
      });
      html += "</div></div>";
      return html;
    }

    function contarFiltrosSwal() {
      var total = document.querySelectorAll('#swalFiltrosLista input[name="filtroLugar"]').length;
      var marcados = document.querySelectorAll('#swalFiltrosLista input[name="filtroLugar"]:checked').length;
      var contador = document.getElementById("swalFiltrosContador");
      if (!contador) return;
      if (marcados === 0) contador.textContent = "Ningún lugar seleccionado (se mostrarán todos)";
      else if (marcados === total) contador.textContent = "Todos los lugares seleccionados";
      else contador.textContent = marcados + " de " + total + " lugares seleccionados";
    }

    function abrirFiltros() {
      if (todosLosLugares.length === 0) construirListaLugares();

      UV_SWAL.fire({
        title: "Filtrar por lugar",
        html: htmlListaFiltros(),
        imageUrl: "/img/universidad2.png",
        imageWidth: 56,
        imageHeight: 56,
        imageAlt: "Universidad del Valle",
        showCancelButton: true,
        showDenyButton: true,
        confirmButtonText: "Aplicar",
        denyButtonText: "Limpiar",
        cancelButtonText: "Cancelar",
        focusConfirm: false,
        customClass: clasesModalAncho(),
        buttonsStyling: false,
        didOpen: function () {
          contarFiltrosSwal();
          var lista = document.getElementById("swalFiltrosLista");
          if (lista) {
            lista.addEventListener("change", contarFiltrosSwal);
          }
        },
        preDeny: function () {
          var checks = document.querySelectorAll('#swalFiltrosLista input[name="filtroLugar"]');
          checks.forEach(function (cb) { cb.checked = false; });
          contarFiltrosSwal();
          return false; // mantiene abierto el modal para pulsar Aplicar
        },
        preConfirm: function () {
          var checks = document.querySelectorAll('#swalFiltrosLista input[name="filtroLugar"]:checked');
          return Array.prototype.map.call(checks, function (cb) { return cb.value; });
        }
      }).then(function (result) {
        if (!result.isConfirmed) return;
        lugaresSeleccionados = Array.isArray(result.value) ? result.value : [];
        if (lugaresSeleccionados.length === todosLosLugares.length) lugaresSeleccionados = [];
        $("#resumenContainer").addClass("d-none");
        mostrarSolicitudes(estadoFiltro);
        UV_SWAL.fire({
          icon: "success",
          title: "Filtros aplicados",
          text: lugaresSeleccionados.length === 0
            ? "Mostrando solicitudes de todos los lugares."
            : "Mostrando " + lugaresSeleccionados.length + " lugar(es).",
          timer: 1400,
          showConfirmButton: false
        });
      });
    }

    /* ---------------- Eventos ---------------- */

    $("#btn-todas").on("click", function () {
      $("#resumenContainer").addClass("d-none");
      mostrarSolicitudes("");
    });

    $("#btn-nuevas").on("click", function () {
      $("#resumenContainer").addClass("d-none");
      mostrarSolicitudes("Pendiente");
    });

    $("#btn-aprobadas").on("click", function () {
      $("#resumenContainer").addClass("d-none");
      mostrarSolicitudes("Aprobado");
    });

    $("#btn-rechazadas").on("click", function () {
      $("#resumenContainer").addClass("d-none");
      mostrarSolicitudes("Rechazado");
    });

    $("#btnFiltros").on("click", abrirFiltros);

    $("#requests-list").on("click", "tr.fila-solicitud", function () {
      verDetalle(buscarSolicitud($(this).data("id")));
    });

    $("#requests-list").on("click", ".btn-accion", function (event) {
      event.stopPropagation();
      var $btn = $(this);
      var solicitud = buscarSolicitud($btn.data("id"));
      if (!solicitud) return;
      var accion = $btn.data("accion");
      if (accion) confirmarCambioEstado(solicitud, accion);
      else verDetalle(solicitud);
    });

    /* ---------------- Búsqueda por fecha ---------------- */

    var inputBusqueda = document.getElementById("busquedaCodigo");

    function aplicarBusquedaFecha(fecha) {
      var nuevaFecha = fecha && fecha.length === 10 ? fecha : "";
      var estabaFiltrando = filtroFecha !== "";

      filtroFecha = nuevaFecha;

      if (nuevaFecha === "" && estabaFiltrando) {
        // Al borrar la fecha se recarga todo desde el servidor para no dejar la tabla vacía.
        if (api) api.invalidate("/api/solicitudes");
        cargarSolicitudes(true);
        return;
      }

      mostrarSolicitudes(estadoFiltro);
    }

    if (inputBusqueda) {
      var buscarDebounced = (api
        ? api.debounce
        : function (fn, w) {
            var t;
            return function () {
              var a = arguments;
              clearTimeout(t);
              t = setTimeout(function () { fn.apply(null, a); }, w);
            };
          })(function (fecha) {
        aplicarBusquedaFecha(fecha);
      }, 250);

      inputBusqueda.addEventListener("change", function () {
        buscarDebounced(inputBusqueda.value.trim());
      });
      inputBusqueda.addEventListener("input", function () {
        buscarDebounced(inputBusqueda.value.trim());
      });
      inputBusqueda.addEventListener("keyup", function () {
        if (inputBusqueda.value.trim() === "") buscarDebounced("");
      });

      if (typeof flatpickr === "function") {
        flatpickr("#busquedaCodigo", {
          dateFormat: "Y-m-d",
          allowInput: true,
          onChange: function (selectedDates, dateStr) {
            aplicarBusquedaFecha(dateStr || "");
          },
          onClear: function () {
            aplicarBusquedaFecha("");
          }
        });
      }
    }

    /* ---------------- Resumen: todas / diario / mensual / anual ---------------- */

    var periodoResumen = "todas";
    var graficasResumen = { circular: null, barras: null };
    var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio",
      "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

    function dosDigitos(n) {
      return String(n).padStart(2, "0");
    }

    function datosPeriodo(periodo) {
      var hoy = new Date();
      var y = hoy.getFullYear();
      var m = dosDigitos(hoy.getMonth() + 1);
      var d = dosDigitos(hoy.getDate());

      if (periodo === "todas") {
        return { prefijo: "", etiqueta: "Todos los registros" };
      }
      if (periodo === "mensual") {
        return { prefijo: y + "-" + m, etiqueta: MESES[hoy.getMonth()] + " " + y };
      }
      if (periodo === "anual") {
        return { prefijo: String(y), etiqueta: "Año " + y };
      }
      return { prefijo: y + "-" + m + "-" + d, etiqueta: "Hoy · " + d + "/" + m + "/" + y };
    }

    function porcentaje(parte, total) {
      if (!total) return 0;
      return Math.round((parte / total) * 1000) / 10;
    }

    function formatoPct(p) {
      return (p % 1 === 0 ? p.toFixed(0) : p.toFixed(1)) + "%";
    }

    function setTexto(id, valor) {
      var el = document.getElementById(id);
      if (el) el.textContent = valor;
    }

    function contarPorLugar(lista) {
      var mapa = {};
      lista.forEach(function (s) {
        var lugar = (s.lugar || "").trim() || "Sin lugar";
        mapa[lugar] = (mapa[lugar] || 0) + 1;
      });
      return Object.keys(mapa)
        .map(function (k) { return { lugar: k, total: mapa[k] }; })
        .sort(function (a, b) { return b.total - a.total || a.lugar.localeCompare(b.lugar); });
    }

    function renderTablaEstados(c, total) {
      var tbody = document.getElementById("tablaResumenEstados");
      if (!tbody) return;

      var filas = [
        { nombre: "Aprobadas", valor: c.Aprobado, clase: "estado-badge--aprobado" },
        { nombre: "Rechazadas", valor: c.Rechazado, clase: "estado-badge--rechazado" },
        { nombre: "Pendientes", valor: c.Pendiente, clase: "estado-badge--pendiente" }
      ];

      tbody.innerHTML = filas.map(function (f) {
        return (
          "<tr>" +
          '<td><span class="estado-badge ' + f.clase + '">' + f.nombre + "</span></td>" +
          '<td class="text-end">' + f.valor + "</td>" +
          '<td class="text-end">' + formatoPct(porcentaje(f.valor, total)) + "</td>" +
          "</tr>"
        );
      }).join("");
    }

    function renderTablaLugares(lugares, total) {
      var tbody = document.getElementById("tablaResumenLugares");
      if (!tbody) return;

      if (!lugares.length) {
        tbody.innerHTML = '<tr><td colspan="3" class="resumen-tabla-vacia">Sin registros en este periodo.</td></tr>';
        return;
      }

      tbody.innerHTML = lugares.map(function (l) {
        return (
          "<tr>" +
          "<td>" + escapeHtml(l.lugar) + "</td>" +
          '<td class="text-end">' + l.total + "</td>" +
          '<td class="text-end">' + formatoPct(porcentaje(l.total, total)) + "</td>" +
          "</tr>"
        );
      }).join("");
    }

    function renderGraficasResumen(c, lugares) {
      if (typeof Chart === "undefined") return;

      if (graficasResumen.circular) {
        graficasResumen.circular.destroy();
        graficasResumen.circular = null;
      }
      if (graficasResumen.barras) {
        graficasResumen.barras.destroy();
        graficasResumen.barras = null;
      }

      var total = c.Aprobado + c.Rechazado + c.Pendiente;

      var canvasCircular = document.getElementById("graficaResumenCircular");
      if (canvasCircular) {
        graficasResumen.circular = new Chart(canvasCircular, {
          type: "doughnut",
          data: {
            labels: ["Aprobadas", "Rechazadas", "Pendientes"],
            datasets: [{
              data: [c.Aprobado, c.Rechazado, c.Pendiente],
              backgroundColor: ["#2e9d63", "#d84315", "#e0a800"],
              borderWidth: 0,
              hoverOffset: 6
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "62%",
            plugins: {
              legend: {
                position: "bottom",
                labels: {
                  usePointStyle: true,
                  boxWidth: 10,
                  padding: 16,
                  font: { size: 12 },
                  generateLabels: function (chart) {
                    var ds = chart.data.datasets[0];
                    return chart.data.labels.map(function (label, i) {
                      var v = ds.data[i] || 0;
                      return {
                        text: label + " · " + v + " (" + formatoPct(porcentaje(v, total)) + ")",
                        fillStyle: ds.backgroundColor[i],
                        strokeStyle: ds.backgroundColor[i],
                        lineWidth: 0,
                        hidden: false,
                        index: i
                      };
                    });
                  }
                }
              },
              tooltip: {
                callbacks: {
                  label: function (ctx) {
                    var v = ctx.parsed || 0;
                    return ctx.label + ": " + v + " (" + formatoPct(porcentaje(v, total)) + ")";
                  }
                }
              }
            }
          }
        });
      }

      var top = lugares.slice(0, 8);
      var canvasBarras = document.getElementById("graficaResumenBarras");
      if (canvasBarras) {
        var etiquetasBarras = {
          id: "etiquetasBarras",
          afterDatasetsDraw: function (chart) {
            var ctx = chart.ctx;
            var meta = chart.getDatasetMeta(0);
            ctx.save();
            ctx.font = "600 11px system-ui, sans-serif";
            ctx.fillStyle = "#5b6472";
            ctx.textBaseline = "middle";
            meta.data.forEach(function (bar, i) {
              var v = chart.data.datasets[0].data[i] || 0;
              ctx.fillText(v + " (" + formatoPct(porcentaje(v, total)) + ")", bar.x + 6, bar.y);
            });
            ctx.restore();
          }
        };

        graficasResumen.barras = new Chart(canvasBarras, {
          type: "bar",
          plugins: [etiquetasBarras],
          data: {
            labels: top.map(function (l) { return l.lugar; }),
            datasets: [{
              label: "Solicitudes",
              data: top.map(function (l) { return l.total; }),
              backgroundColor: "#b71c1c",
              borderRadius: 6,
              barThickness: 16
            }]
          },
          options: {
            indexAxis: "y",
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: function (ctx) {
                    return ctx.parsed.x + " (" + formatoPct(porcentaje(ctx.parsed.x, total)) + ")";
                  }
                }
              }
            },
            scales: {
              x: { beginAtZero: true, ticks: { precision: 0 } },
              y: { grid: { display: false }, ticks: { autoSkip: false } }
            },
            layout: { padding: { right: 60 } }
          }
        });
      }
    }

    function cargarResumen() {
      var info = datosPeriodo(periodoResumen);
      setTexto("resumenPeriodoLabel", info.etiqueta + (periodoResumen === "todas" ? " · " + solicitudes.length + " solicitudes" : ""));
      setTexto("resumenFuente", "Datos en vivo desde Supabase · " + solicitudes.length + " registros");

      var delPeriodo = solicitudes.filter(function (s) {
        if (!info.prefijo) return true;
        return String(s.fecha || "").slice(0, info.prefijo.length) === info.prefijo;
      });

      var c = { Aprobado: 0, Rechazado: 0, Pendiente: 0 };
      delPeriodo.forEach(function (s) {
        if (c[s.estado] !== undefined) c[s.estado]++;
      });

      var total = delPeriodo.length;

      setTexto("resumenTotal", total);
      setTexto("resumenAprobadas", c.Aprobado);
      setTexto("resumenRechazadas", c.Rechazado);
      setTexto("resumenPendientes", c.Pendiente);
      setTexto("resumenPctAprobadas", formatoPct(porcentaje(c.Aprobado, total)));
      setTexto("resumenPctRechazadas", formatoPct(porcentaje(c.Rechazado, total)));
      setTexto("resumenPctPendientes", formatoPct(porcentaje(c.Pendiente, total)));

      var aviso = document.getElementById("resumenSinDatos");
      if (aviso) aviso.classList.toggle("d-none", total > 0);

      renderTablaEstados(c, total);
      var lugares = contarPorLugar(delPeriodo);
      renderTablaLugares(lugares, total);
      renderGraficasResumen(c, lugares);
    }

    $("#btnResumen").on("click", function () {
      $("#resumenContainer").removeClass("d-none");
      cargarResumen();
    });

    $("#resumenContainer").on("click", ".resumen-tab", function () {
      periodoResumen = $(this).data("periodo") || "diario";
      $("#resumenContainer .resumen-tab").removeClass("activo");
      $(this).addClass("activo");
      cargarResumen();
    });

    /* ---------------- Carga inicial ---------------- */

    var swalCarga = UV_SWAL.fire({
      title: "Cargando solicitudes…",
      html: "Obteniendo datos del servidor",
      icon: false,
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      imageUrl: "/img/universidad2.png",
      imageWidth: 56,
      imageHeight: 56,
      didOpen: function () {
        Swal.showLoading();
      }
    });

    cargarSolicitudes().finally(function () {
      if (typeof Swal !== "undefined" && Swal.close) Swal.close();
    });
  });
})();
