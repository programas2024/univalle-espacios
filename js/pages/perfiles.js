/* Directorio de administradores y estado de conexión. */
(function () {
  "use strict";

  function obtenerAdmins() {
    return fetch("/api/usuarios/admins?detalle=1&limit=200", { credentials: "same-origin" })
      .then(function (response) { return response.json(); })
      .then(function (json) { return Array.isArray(json) ? json : (json && json.data) || []; });
  }

  function escapar(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function cargarAdministradores() {
    var especiales = document.getElementById("adminEspecial");
    var normales = document.getElementById("adminNormales");
    var conectados = document.getElementById("adminConectados");
    if (!especiales || !normales) return;

    obtenerAdmins()
      .then(function (admins) {
        especiales.innerHTML = "";
        normales.innerHTML = "";
        if (conectados) conectados.innerHTML = "";

        admins.forEach(function (admin) {
          var imagen = admin.url && String(admin.url).trim() !== "" ? admin.url : "/img/universidad2.png";
          var tarjeta = document.createElement("div");
          tarjeta.className = "card white black-text hoverable admin-card";
          tarjeta.innerHTML =
            '<div class="card-content center-align">' +
              '<img src="' + escapar(imagen) + '" class="admin-avatar" alt="Foto de ' + escapar(admin.codigo_admin) + '">' +
              '<span class="card-title">Admin: ' + escapar(admin.codigo_admin) + "</span>" +
              "<p><strong>Correo:</strong> " + escapar(admin.correo) + "</p>" +
              '<p class="estado-admin">' + (admin.conectado ? '<span class="green-text">En línea</span>' : '<span class="red-text">Desconectado</span>') + "</p>" +
            "</div>";
          tarjeta.addEventListener("click", function () {
            window.mostrarInfo(admin.codigo_admin, admin.correo, admin.pais, admin.sede, imagen);
          });

          if (admin.codigo_admin === "202156016") especiales.appendChild(tarjeta);
          else normales.appendChild(tarjeta);
          if (conectados && admin.conectado) conectados.appendChild(tarjeta.cloneNode(true));
        });
      })
      .catch(function (error) { console.error("Error cargando administradores:", error); });
  }

  window.mostrarInfo = function mostrarInfo(codigo, correo, pais, sede, imagen) {
    var set = function (id, value) {
      var el = document.getElementById(id);
      if (el) el.textContent = value == null || value === "" ? "—" : value;
    };
    set("modalCodigo", codigo);
    set("modalCorreo", correo);
    set("modalPais", pais);
    set("modalSede", sede);
    var img = document.getElementById("modalImagen");
    if (img) img.src = imagen;

    var modalEl = document.getElementById("modalInfo");
    if (modalEl) {
      var modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
      modal.show();
    }
  };

  function init() {
    cargarAdministradores();
    window.setInterval(cargarAdministradores, 15000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
