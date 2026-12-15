/* Consultar y eliminar un espacio (formulario3). */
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
    var eliminar = $("btn-eliminar");
    if (!consultar) return;

    consultar.addEventListener("click", function () {
      var codigo = val("codigo-espacio");
      if (!codigo) return mostrar("Ingresa el código del espacio.", "danger");
      api.get("/api/espacios/" + encodeURIComponent(codigo))
        .then(function (data) {
          if ($("nuevo-nombre")) $("nuevo-nombre").value = data.nombre || "";
          if ($("ubicacion")) $("ubicacion").value = data.ubicacion || data.sede || "";
          if ($("numero")) $("numero").value = data.capacidad || "";
          if (eliminar) eliminar.style.display = "inline-block";
          if ($("btn-salir-consultar")) $("btn-salir-consultar").style.display = "none";
          consultar.style.display = "none";
          if ($("btn-salir-guardar")) $("btn-salir-guardar").style.display = "inline-block";
          if ($("espacio-info")) $("espacio-info").style.display = "block";
        })
        .catch(function (error) {
          mostrar(error.status === 404 ? "El código ingresado no existe." : "No se pudo consultar el espacio.", "danger");
        });
    });

    if (!eliminar) return;
    eliminar.addEventListener("click", function () {
      var codigo = val("codigo-espacio");
      if (!codigo) return mostrar("Ingresa el código del espacio.", "danger");
      if (!window.confirm("¿Estás seguro de eliminar este espacio?")) return;

      api.del("/api/espacios/" + encodeURIComponent(codigo))
        .then(function () {
          mostrar("Espacio eliminado exitosamente.", "success");
          var form = $("formulario-espacio");
          if (form) form.reset();
          if ($("espacio-info")) $("espacio-info").style.display = "none";
          eliminar.style.display = "none";
          consultar.style.display = "inline-block";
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
