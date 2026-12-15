/* Actualizar el estado de un espacio existente. */
(function () {
  "use strict";

  var api = window.UnivalleAPI;

  function $(id) { return document.getElementById(id); }
  function val(id) { var el = $(id); return el ? el.value : ""; }

  /* ---------- SweetAlert2 tema Univalle (igual que bandeja.js) ---------- */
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

  function swalConfirmar(opts) {
    if (!UV_SWAL) return Promise.resolve({ isConfirmed: window.confirm(opts.html || opts.titulo) });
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

  function swalExito(opts) {
    if (!UV_SWAL) return Promise.resolve();
    return UV_SWAL.fire({
      icon: "success",
      title: opts.titulo || "¡Listo!",
      text: opts.texto,
      timer: 2000,
      showConfirmButton: false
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

  function $(id) { return document.getElementById(id); }
  function val(id) { var el = $(id); return el ? el.value : ""; }

  function init() {
    var form = $("formulario-espacio");
    if (!form) return;

    // Verificar autenticación al cargar
    if (api) {
      swalProcesando({ titulo: "Verificando sesión…" });
      api.get("/api/auth/me")
        .then(function (data) {
          Swal.close();
          if (!data || !data.authenticated || !data.user) {
            mostrarLoginRequerido();
          }
        })
        .catch(function () {
          Swal.close();
          mostrarLoginRequerido();
        });
    } else {
      // Sin API, verificar con fetch
      fetch("/api/auth/me", { credentials: "same-origin" })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (!data || !data.authenticated || !data.user) {
            mostrarLoginRequerido();
          }
        })
        .catch(function () {
          mostrarLoginRequerido();
        });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var codigo = val("codigo-espacio").trim();
      if (!codigo) return swalError({ titulo: "Revisa el código", texto: "Selecciona un código de espacio." });

      var body = {
        nombre: val("nombre-espacio").trim(),
        descripcion: val("descripcion").trim(),
        capacidad: val("capacidad") || null,
        estado: val("estado") || "Disponible"
      };

      if (!body.nombre) return swalError({ titulo: "Revisa los datos", texto: "El nombre del espacio es obligatorio." });
      if (!body.descripcion) return swalError({ titulo: "Revisa los datos", texto: "La descripción es obligatoria." });
      if (!body.capacidad) return swalError({ titulo: "Revisa los datos", texto: "Selecciona una capacidad." });
      if (!body.estado) return swalError({ titulo: "Revisa los datos", texto: "Selecciona un estado." });

      var procesando = swalProcesando({ titulo: "Actualizando espacio…" });

      api.put("/api/espacios/" + encodeURIComponent(codigo), body)
        .then(function (data) {
          Swal.close();
          swalExito({ titulo: "¡Actualizado!", texto: (data && data.message) || "Espacio actualizado correctamente." });
          if (api) api.invalidate("/api/espacios");
          form.reset();
        })
        .catch(function (error) {
          Swal.close();
          swalError({ titulo: "Error", texto: error.message || "Hubo un error al actualizar el estado." });
        });
    });
  }

  function mostrarLoginRequerido() {
    swalConfirmar({
      titulo: "Inicia sesión para continuar",
      html: "Necesitas iniciar sesión para actualizar el estado de un espacio.",
      confirmText: "Ir a login",
      cancelText: "Cancelar",
      confirmColor: "#b71c1c"
    }).then(function (result) {
      if (result.isConfirmed) {
        window.location.href = "/pages/auth/login.html";
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();