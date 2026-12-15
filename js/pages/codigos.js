/* Catálogo de códigos de espacios: lista lateral, filtros y búsqueda. */
(function () {
  "use strict";

  var api = window.UnivalleAPI;
  var espacios = [];
  var codigoSeleccionado = null;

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

  function swalProcesando(opts) {
    if (!UV_SWAL) return Promise.resolve();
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
      didOpen: function () { Swal.showLoading(); }
    });
  }

  function swalError(opts) {
    if (!UV_SWAL) return Promise.resolve();
    return UV_SWAL.fire({
      icon: "error",
      title: opts.titulo || "Error",
      text: opts.texto,
      confirmButtonText: "Entendido",
      confirmButtonColor: "#b71c1c"
    });
  }
  /* ------------------------------------------------ */

  function getEspacios() {
    if (api) return api.get("/api/espacios?limit=200");
    return fetch("/api/espacios?limit=200", { credentials: "same-origin" }).then(function (r) { return r.json(); });
  }

  function normalizar(data) {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.data)) return data.data;
    return [];
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderLista(sede) {
    var lista = document.getElementById("lista-codigos");
    if (!lista) return;
    lista.innerHTML = "";
    var filtroSede = sede || (document.getElementById("filtro-sede") ? document.getElementById("filtro-sede").value : "todas");
    espacios.forEach(function (espacio) {
      if (filtroSede && filtroSede !== "todas" && String(espacio.sede).toLowerCase() !== String(filtroSede).toLowerCase()) return;
      var li = document.createElement("li");
      li.className = (codigoSeleccionado === espacio.codigo_espacio) ? "activo" : "";
      li.dataset.codigo = espacio.codigo_espacio;
      li.innerHTML = '<span class="material-icons">code</span>' + escapeHtml(espacio.codigo_espacio + " - " + espacio.nombre + " (" + (espacio.sede || "Sin sede") + ")");
      li.addEventListener("click", function () { seleccionarCodigo(espacio); });
      lista.appendChild(li);
    });
  }

  function seleccionarCodigo(espacio) {
    codigoSeleccionado = espacio.codigo_espacio;
    document.querySelectorAll("#lista-codigos li").forEach(function (li) {
      li.classList.toggle("activo", li.dataset.codigo === espacio.codigo_espacio);
    });
    var set = function (id, value) {
      var el = document.getElementById(id);
      if (el) el.value = value || "";
    };
    set("codigo-espacio", espacio.codigo_espacio);
    set("nombre-espacio", espacio.nombre);
    set("descripcion", espacio.descripcion);
    set("capacidad", espacio.capacidad);
    set("estado", espacio.estado);
  }

  function cargarEspacios() {
    var lista = document.getElementById("lista-codigos");
    var procesando = swalProcesando({ titulo: "Cargando códigos…" });

    getEspacios()
      .then(function (data) {
        Swal.close();
        espacios = normalizar(data);
        renderLista();
        llenarSelect();
      })
      .catch(function (error) {
        Swal.close();
        if (lista) lista.innerHTML = '<li style="padding:10px;color:var(--uv-red)">No se pudieron cargar los códigos.</li>';
        swalError({ titulo: "Error al cargar", texto: error.message || "No se pudieron cargar los códigos de espacios." });
      });
  }

  function llenarSelect() {
    var select = document.getElementById("codigo-espacio");
    if (!select || select.tagName !== "SELECT") return;
    if (select.options.length > 1) return; // Ya fue llenado.
    espacios.forEach(function (espacio) {
      var option = document.createElement("option");
      option.value = espacio.codigo_espacio;
      option.textContent = espacio.codigo_espacio;
      option.dataset.nombre = espacio.nombre || "";
      option.dataset.descripcion = espacio.descripcion || "";
      option.dataset.capacidad = espacio.capacidad || "";
      option.dataset.estado = espacio.estado || "";
      option.dataset.ubicacion = espacio.ubicacion || espacio.sede || "";
      select.appendChild(option);
    });
  }

  function init() {
    var filtroSede = document.getElementById("filtro-sede");
    if (filtroSede) {
      filtroSede.addEventListener("change", function () { renderLista(this.value); });
    }
    var buscar = document.getElementById("buscar-codigo");
    if (buscar) buscar.addEventListener("input", filtrarLista);

    cargarEspacios();

    var select = document.getElementById("codigo-espacio");
    if (select) {
      select.addEventListener("change", function () {
        var option = select.options[select.selectedIndex];
        if (!option || !option.value) return;
        var set = function (id, value) {
          var el = document.getElementById(id);
          if (el) el.value = value || "";
        };
        set("nombre-espacio", option.dataset.nombre);
        set("descripcion", option.dataset.descripcion);
        set("capacidad", option.dataset.capacidad);
        set("estado", option.dataset.estado);
        set("ubicacion", option.dataset.ubicacion);
      });
    }
  }

  function filtrarLista() {
    var input = document.getElementById("buscar-codigo");
    if (!input) return;
    var filtro = input.value.toLowerCase();
    document.querySelectorAll("#lista-codigos li").forEach(function (item) {
      item.style.display = item.textContent.toLowerCase().indexOf(filtro) !== -1 ? "block" : "none";
    });
  }

  function normalizar(data) {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.data)) return data.data;
    return [];
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();