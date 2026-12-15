/* Registrar una solicitud de uso de espacio. */
(function () {
  "use strict";

  var api = window.UnivalleAPI;

  function $(id) { return document.getElementById(id); }
  function val(id) { var el = $(id); return el ? el.value.trim() : ""; }

  function mostrar(texto, tipo) {
    var el = $("mensaje");
    if (!el) return;
    el.className = "alert alert-" + tipo;
    el.textContent = texto;
    el.style.display = "block";
    window.setTimeout(function () { el.style.display = "none"; }, 4000);
  }

  function init() {
    var form = $("formulario-espacio");
    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var body = {
        codigo_espacio: val("codigo-espacio"),
        nombre_espacio: val("nombre-espacio"),
        descripcion: val("descripcion"),
        capacidad: val("capacidad") || null,
        hora_inicio: val("hora-inicio"),
        hora_finalizacion: val("hora-fin"),
        fecha: val("fecha"),
        estado: "Pendiente"
      };

      if (!body.codigo_espacio || !body.nombre_espacio || !body.descripcion || !body.capacidad || !body.hora_inicio || !body.hora_finalizacion || !body.fecha) {
        return mostrar("Todos los campos son obligatorios.", "danger");
      }

      api.post("/api/solicitudes", body)
        .then(function (data) {
          mostrar((data && data.message) || "Solicitud enviada con éxito.", "success");
          if (api) api.invalidate("/api/solicitudes");
          form.reset();
          if ($("estado")) $("estado").value = "Pendiente";
        })
        .catch(function (error) {
          mostrar(error.message || "Error al enviar la solicitud.", "danger");
        });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
