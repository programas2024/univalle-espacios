/* Consultar y actualizar un espacio (formulario2). */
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
    window.setTimeout(function () { el.style.display = "none"; }, 5000);
  }

  function init() {
    var consultar = $("btn-consultar");
    var form = $("formulario-espacio");
    if (!consultar || !form) return;

    consultar.addEventListener("click", function () {
      var codigo = val("codigo-espacio");
      if (!codigo) return mostrar("Ingresa el código del espacio.", "danger");
      api.get("/api/espacios/" + encodeURIComponent(codigo))
        .then(function (data) {
          if ($("nuevo-nombre")) $("nuevo-nombre").value = data.nombre || "";
          if ($("ubicacion")) $("ubicacion").value = data.ubicacion || data.sede || "";
          if ($("numero")) $("numero").value = data.capacidad || "";
          ["nuevo-nombre", "ubicacion", "numero"].forEach(function (id) {
            if ($(id)) $(id).disabled = false;
          });
          if ($("btn-guardar")) $("btn-guardar").style.display = "inline-block";
          if ($("btn-salir-consultar")) $("btn-salir-consultar").style.display = "none";
          if (consultar) consultar.style.display = "none";
          if ($("btn-salir-guardar")) $("btn-salir-guardar").style.display = "inline-block";
          if ($("espacio-info")) $("espacio-info").style.display = "block";
        })
        .catch(function (error) {
          mostrar(error.status === 404 ? "El código ingresado no existe." : "No se pudo consultar el espacio.", "danger");
        });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var codigo = val("codigo-espacio");
      var body = {
        nombre: val("nuevo-nombre"),
        ubicacion: val("ubicacion"),
        capacidad: val("numero") || null
      };
      api.put("/api/espacios/" + encodeURIComponent(codigo), body)
        .then(function () {
          mostrar("Espacio actualizado exitosamente.", "success");
          form.reset();
          if ($("espacio-info")) $("espacio-info").style.display = "none";
          if ($("btn-guardar")) $("btn-guardar").style.display = "none";
          if (consultar) consultar.style.display = "inline-block";
          if ($("btn-salir-consultar")) $("btn-salir-consultar").style.display = "inline-block";
          if ($("btn-salir-guardar")) $("btn-salir-guardar").style.display = "none";
          if (api) api.invalidate("/api/espacios");
        })
        .catch(function (error) { mostrar(error.message, "danger"); });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
