/* Recuperación de contraseña en 3 pasos (sin email):
   1. forgot-password.html   -> ingresa código, verifica que existe
   2. forgot-password2.html  -> ingresa nombre, verifica que coincide
   3. change-password.html   -> ingresa nueva contraseña
*/
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  function showMessage(text, ok) {
    var el = $("message");
    if (!el) return;
    el.textContent = text;
    el.style.color = ok ? "#28a745" : "#dc3545";
  }

  function post(url, body) {
    return fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (data) {
        return { ok: response.ok, data: data };
      });
    });
  }

  function getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function initPaso1() {
    var form = $("forgot-form");
    if (!form) return;
    var input = $("user-code");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var codigo = input ? input.value.trim() : "";
      if (!codigo) return showMessage("Por favor ingresa tu código de usuario.", false);

      post("/api/auth/recuperar", { user_code: codigo })
        .then(function (result) {
          var data = result.data || {};
          if (data.status === "success") {
            showMessage("Código verificado. Continuando…", true);
            window.setTimeout(function () {
              window.location.href = "/pages/auth/forgot-password2.html?codigo=" + encodeURIComponent(codigo);
            }, 1000);
          } else {
            showMessage(data.message || "El código ingresado no es válido.", false);
          }
        })
        .catch(function () {
          showMessage("Hubo un error al procesar la solicitud.", false);
        });
    });
  }

  function initPaso2() {
    var form = $("forgot-form");
    if (!form) return;
    var inputCodigo = $("user-code");
    var inputNombre = $("user-nombre");
    var codigo = getQueryParam("codigo");

    // Precargar código (solo lectura)
    if (inputCodigo && codigo) {
      inputCodigo.value = codigo;
      inputCodigo.readOnly = true;
      inputCodigo.style.backgroundColor = "#f5f5f5";
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var codigo = inputCodigo ? inputCodigo.value.trim() : "";
      var nombre = inputNombre ? inputNombre.value.trim() : "";
      if (!codigo) return showMessage("Falta el código. Regresa al paso anterior.", false);
      if (!nombre) return showMessage("Por favor ingresa tu nombre completo.", false);

      post("/api/auth/verificar-nombre", { codigo: codigo, nombre: nombre })
        .then(function (result) {
          var data = result.data || {};
          if (data.success) {
            showMessage("Verificación exitosa. Continuando…", true);
            window.setTimeout(function () {
              window.location.href = "/pages/auth/change-password.html?codigo=" + encodeURIComponent(codigo);
            }, 1000);
          } else {
            showMessage(data.message || "El nombre no coincide.", false);
          }
        })
        .catch(function () {
          showMessage("Hubo un error al procesar la solicitud.", false);
        });
    });
  }

  function initPaso3() {
    var form = $("passwordForm") || $("forgot-form");
    if (!form) return;
    var inputNueva = $("nueva") || $("user-password");
    var inputConfirmar = $("confirmar");
    var codigo = getQueryParam("codigo");

    if (!codigo) {
      showMessage("Falta el código. Inicia el proceso desde el principio.", false);
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var nueva = inputNueva ? inputNueva.value : "";
      var confirmar = inputConfirmar ? inputConfirmar.value : "";
      if (!nueva || !confirmar) return showMessage("Completa ambos campos.", false);
      if (nueva !== confirmar) return showMessage("Las contraseñas no coinciden.", false);
      if (nueva.length < 8) return showMessage("La contraseña debe tener al menos 8 caracteres.", false);

      post("/api/auth/password", { codigo: codigo, new_password: nueva })
        .then(function (result) {
          var data = result.data || {};
          if (result.ok && data.success) {
            showMessage("Contraseña actualizada correctamente. Redirigiendo al login…", true);
            window.setTimeout(function () {
              window.location.href = "/pages/auth/login.html";
            }, 1500);
          } else {
            showMessage(data.message || "No se pudo actualizar la contraseña.", false);
          }
        })
        .catch(function () {
          showMessage("Hubo un error al procesar la solicitud.", false);
        });
    });
  }

  function init() {
    var path = window.location.pathname.toLowerCase();
    if (path.includes("forgot-password2")) initPaso2();
    else if (path.includes("change-password")) initPaso3();
    else initPaso1();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();