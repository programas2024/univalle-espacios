/* Crear un espacio nuevo (solo administradores).
   Flujo de seguridad: el código se verifica contra la base de datos y solo
   entonces se habilitan los demás campos del formulario. */
(function () {
  "use strict";

  var api = window.UnivalleAPI;

  var SWAL_BASE_CLASSES = {
    popup: "uv-swal-popup",
    title: "uv-swal-title",
    htmlContainer: "uv-swal-html",
    confirmButton: "uv-swal-confirm uv-btn uv-btn-primary",
    cancelButton: "uv-swal-cancel uv-btn uv-btn-ghost",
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

  var REGEX_CODIGO = /^[A-Za-z0-9._-]{1,20}$/;

  var usados = [];           // códigos existentes (lista lateral)
  var codigoVerificado = null; // código confirmado como libre
  var pedidoActual = 0;      // evita respuestas viejas
  var permiso = null;        // true = admin, false = sin permiso
  var temporizador = null;

  var TTL_EXISTE = 15000;            // evita consultar el mismo código mil veces
  var cacheExiste = Object.create(null);
  var enCurso = Object.create(null);

  function $(id) { return document.getElementById(id); }
  function val(id) { var el = $(id); return el ? String(el.value).trim() : ""; }

  function esc(valor) {
    return String(valor === null || valor === undefined ? "" : valor)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function mismoCodigo(a, b) {
    return String(a || "").toUpperCase() === String(b || "").toUpperCase();
  }

  /* ---------------------------- SweetAlert ---------------------------- */

  function swalProcesando(titulo, texto) {
    if (!UV_SWAL) return Promise.resolve();
    return UV_SWAL.fire({
      title: titulo,
      html: texto || "",
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      imageUrl: "/img/universidad2.png",
      imageWidth: 56,
      imageHeight: 56,
      didOpen: function () { Swal.showLoading(); }
    });
  }

  function swalError(titulo, texto) {
    if (!UV_SWAL) { window.alert(titulo + ": " + texto); return Promise.resolve(); }
    return UV_SWAL.fire({
      icon: "error",
      title: titulo || "Revisa los datos",
      text: texto || "No se pudo crear el espacio.",
      confirmButtonText: "Entendido",
      imageUrl: "/img/universidad2.png",
      imageWidth: 56,
      imageHeight: 56
    });
  }

  function swalAviso(opts) {
    if (!UV_SWAL) {
      window.alert(opts.titulo + "\n" + (opts.texto || ""));
      if (opts.ir) window.location.href = opts.ir;
      return Promise.resolve();
    }
    return UV_SWAL.fire({
      title: opts.titulo,
      html: opts.html || opts.texto,
      imageUrl: "/img/universidad2.png",
      imageWidth: 64,
      imageHeight: 64,
      imageAlt: "Universidad del Valle",
      confirmButtonText: opts.confirmText || "Entendido",
      showCancelButton: Boolean(opts.cancelText),
      cancelButtonText: opts.cancelText || "",
      allowOutsideClick: false,
      width: "min(620px, 95vw)",
      customClass: Object.assign({}, SWAL_BASE_CLASSES, { popup: "uv-swal-popup uv-swal-ancho" })
    }).then(function (r) {
      if (r.isConfirmed && opts.ir) window.location.href = opts.ir;
      return r;
    });
  }

  /* ------------------------ Estado del código ------------------------- */

  function estadoCodigo(tipo, icono, texto) {
    var el = $("codigoEstado");
    if (!el) return;
    el.className = "uv-esp-codigo-estado" + (tipo ? " is-" + tipo : "");
    el.innerHTML = '<span class="material-icons">' + icono + "</span> " + texto;
  }

  function bloquearCampos(bloqueado) {
    var fieldset = $("camposRestantes");
    var boton = $("btnCrearEspacio");
    if (fieldset) {
      fieldset.disabled = bloqueado || permiso === false;
      fieldset.classList.toggle("is-bloqueado", bloqueado || permiso === false);
    }
    if (boton) boton.disabled = bloqueado || permiso === false;
  }

  function liberarCampos() {
    var fieldset = $("camposRestantes");
    var boton = $("btnCrearEspacio");
    var puede = permiso !== false;
    if (fieldset) {
      fieldset.disabled = !puede;
      fieldset.classList.toggle("is-bloqueado", !puede);
    }
    if (boton) boton.disabled = !puede;
  }

  function invalidarCodigo(mensaje) {
    codigoVerificado = null;
    bloquearCampos(true);
    if (mensaje) estadoCodigo("bloqueado", "lock", mensaje);
    else estadoCodigo("bloqueado", "lock", "Escribe un código y verifícalo para habilitar el formulario.");
  }

  function marcarOcupado(codigo, datos) {
    codigoVerificado = null;
    bloquearCampos(true);
    var detalle = datos && datos.nombre
      ? " Ya pertenece a <strong>" + esc(datos.nombre) + "</strong>" + (datos.sede ? " (" + esc(datos.sede) + ")" : "") + "."
      : "";
    estadoCodigo("mal", "error", "El código <strong>" + esc(codigo) + "</strong> ya está utilizado." + detalle + " Prueba con otro.");
  }

  function consultarExiste(codigo, forzar) {
    var clave = String(codigo).toUpperCase();
    var guardado = cacheExiste[clave];

    if (!forzar && guardado && Date.now() - guardado.t < TTL_EXISTE) {
      return Promise.resolve(guardado.existe);
    }
    if (enCurso[clave]) return enCurso[clave];

    var url = "/api/espacios/" + encodeURIComponent(codigo) + "/existe";
    var pedido = (api
      ? api.get(url, false)
      : fetch(url, { credentials: "same-origin" }).then(function (r) {
          if (!r.ok) throw new Error("Error HTTP " + r.status);
          return r.json();
        })
    ).then(function (resp) {
      var existe = Boolean(resp && (resp.exists || resp.isValid));
      cacheExiste[clave] = { existe: existe, t: Date.now() };
      return existe;
    });

    enCurso[clave] = pedido;
    var limpiar = function () { delete enCurso[clave]; };
    pedido.then(limpiar, limpiar);
    return pedido;
  }

  function setBotonVerificar(habilitado) {
    var boton = $("btnVerificarCodigo");
    if (boton) boton.disabled = !habilitado;
  }

  function buscarUsado(codigo) {
    for (var i = 0; i < usados.length; i++) {
      if (mismoCodigo(usados[i].codigo, codigo)) return usados[i];
    }
    return null;
  }

  /* Verifica el código escrito. Devuelve una promesa que resuelve true si
     quedó libre y habilitado. */
  function verificarCodigo(opcion) {
    var input = $("codigo-espacio");
    var codigo = input ? String(input.value).trim() : "";
    var silencioso = opcion && opcion.silencioso;
    var numero = ++pedidoActual;

    if (!codigo) {
      invalidarCodigo();
      return Promise.resolve(false);
    }

    if (!REGEX_CODIGO.test(codigo)) {
      invalidarCodigo("");
      estadoCodigo("mal", "error", "El código solo admite letras, números, punto, guion o guion bajo (máximo 20 caracteres).");
      return Promise.resolve(false);
    }

    // Ya está confirmado: pulsar Verificar otra vez no consulta ni rompe nada.
    if (mismoCodigo(codigo, codigoVerificado)) {
      if (permiso === false) {
        estadoCodigo("bloqueado", "lock",
          "El código <strong>" + esc(codigo) + "</strong> está disponible, pero necesitas una sesión de administrador para crear el espacio.");
      } else {
        estadoCodigo("ok", "check_circle",
          "Código <strong>" + esc(codigo) + "</strong> disponible. Ya puedes completar los datos.");
      }
      return Promise.resolve(true);
    }

    var local = buscarUsado(codigo);
    if (local) {
      marcarOcupado(codigo, local);
      return Promise.resolve(false);
    }

    codigoVerificado = null;
    bloquearCampos(true);
    if (!silencioso) estadoCodigo("revisando", "hourglass_top", "Comprobando el código <strong>" + esc(codigo) + "</strong>…");

    return consultarExiste(codigo)
      .then(function (existe) {
        if (numero !== pedidoActual) return false; // respuesta vieja
        var actual = $("codigo-espacio");
        if (!actual || !mismoCodigo(actual.value.trim(), codigo)) return false;

        if (existe) {
          marcarOcupado(codigo, buscarUsado(codigo));
          return false;
        }

        codigoVerificado = codigo;
        liberarCampos();
        if (permiso === false) {
          estadoCodigo("bloqueado", "lock",
            "El código <strong>" + esc(codigo) + "</strong> está disponible, pero necesitas una sesión de administrador para crear el espacio.");
        } else {
          estadoCodigo("ok", "check_circle",
            "Código <strong>" + esc(codigo) + "</strong> disponible. Ya puedes completar los datos.");
        }
        return true;
      })
      .catch(function (err) {
        if (numero !== pedidoActual) return false;
        invalidarCodigo("");
        estadoCodigo("mal", "wifi_off",
          "No se pudo verificar el código. " + esc(err && err.message ? err.message : "Revisa la conexión."));
        return false;
      });
  }

  /* ----------------------- Lista de códigos usados --------------------- */

  function normalizar(data) {
    var lista = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);
    return lista.map(function (e) {
      return {
        codigo: String(e.codigo_espacio || e.codigo || ""),
        nombre: String(e.nombre || "Sin nombre"),
        sede: String(e.sede || ""),
        estado: String(e.estado || "")
      };
    }).filter(function (e) { return e.codigo; });
  }

  function pintarLista() {
    var lista = $("lista-codigos");
    var total = $("codigosTotal");
    if (!lista) return;

    var sede = $("filtro-sede") ? $("filtro-sede").value : "todas";
    var texto = $("buscar-codigo") ? $("buscar-codigo").value.trim().toLowerCase() : "";

    var visibles = usados.filter(function (e) {
      if (sede !== "todas" && e.sede !== sede) return false;
      if (!texto) return true;
      return (e.codigo + " " + e.nombre + " " + e.sede).toLowerCase().indexOf(texto) !== -1;
    });

    if (total) total.textContent = String(usados.length);

    if (!visibles.length) {
      lista.innerHTML = '<li class="uv-esp-panel-vacio">' +
        '<span class="material-icons">search_off</span> No hay códigos con ese filtro.</li>';
      return;
    }

    lista.innerHTML = visibles.map(function (e) {
      return '<li data-codigo="' + esc(e.codigo) + '" tabindex="0" role="button" ' +
        'title="Código ya registrado: ' + esc(e.codigo) + '">' +
        '<span class="material-icons">block</span>' +
        '<span class="uv-esp-panel-item">' +
          '<strong>' + esc(e.codigo) + "</strong>" +
          '<small>' + esc(e.nombre) + " · " + esc(e.sede || "Sin sede") + "</small>" +
        "</span>" +
      "</li>";
    }).join("");
  }

  function cargarCodigos() {
    var pedido = api
      ? api.get("/api/espacios?limit=200", false)
      : fetch("/api/espacios?limit=200", { credentials: "same-origin" }).then(function (r) {
          if (!r.ok) throw new Error("Error HTTP " + r.status);
          return r.json();
        });

    return pedido
      .then(function (data) {
        usados = normalizar(data);
        pintarLista();
        var codigo = val("codigo-espacio");
        if (codigo) verificarCodigo({ silencioso: true });
      })
      .catch(function () {
        var lista = $("lista-codigos");
        if (lista) {
          lista.innerHTML = '<li class="uv-esp-panel-vacio">' +
            '<span class="material-icons">cloud_off</span> No se pudieron cargar los códigos.</li>';
        }
        var total = $("codigosTotal");
        if (total) total.textContent = "—";
      });
  }

  function elegirCodigo(codigo) {
    var input = $("codigo-espacio");
    if (!input) return;
    input.value = codigo;
    setBotonVerificar(true);
    var item = buscarUsado(codigo);
    marcarOcupado(codigo, item);
    input.focus();
    input.select();
  }

  /* ------------------------------ Sesión ------------------------------ */

  function sesionActual() {
    var pedido = api
      ? api.get("/api/auth/me", false)
      : fetch("/api/auth/me", { credentials: "same-origin" }).then(function (r) { return r.json(); });
    return pedido.catch(function () { return null; });
  }

  function bloquearPorPermiso(motivo) {
    permiso = false;
    bloquearCampos(true);
    var boton = $("btnCrearEspacio");
    if (boton) boton.disabled = true;

    if (motivo === "login") {
      swalAviso({
        titulo: "Inicia sesión para continuar",
        html: "Para crear un espacio necesitas una sesión de <strong>administrador</strong>.",
        confirmText: "Ir a login",
        cancelText: "Cancelar",
        ir: "/pages/auth/login.html"
      });
    } else {
      swalAviso({
        titulo: "Solo administradores",
        html: "Tu sesión no tiene permisos para crear espacios. Puedes consultar el catálogo completo sin problema.",
        confirmText: "Ver todos los espacios",
        ir: "/pages/espacios/consulta-espacios.html"
      });
    }
  }

  function verificarSesion() {
    return sesionActual().then(function (data) {
      if (!data || !data.authenticated || !data.user) {
        bloquearPorPermiso("login");
        return false;
      }
      if (data.user.tipo !== "admin") {
        bloquearPorPermiso("permiso");
        return false;
      }
      permiso = true;
      if (codigoVerificado) liberarCampos();
      return true;
    });
  }

  /* ---------------------------- Validación ---------------------------- */

  function validar(datos) {
    if (!datos.codigo) return "El código del espacio es obligatorio.";
    if (!REGEX_CODIGO.test(datos.codigo)) {
      return "El código solo admite letras, números, punto, guion o guion bajo (máximo 20 caracteres).";
    }
    if (datos.nombre.length < 3) return "El nombre debe tener al menos 3 caracteres.";
    if (datos.descripcion.length < 10) return "La descripción debe tener al menos 10 caracteres.";
    if (!/^\d+$/.test(datos.capacidad) || Number(datos.capacidad) < 1) {
      return "La capacidad debe ser un número entero mayor que cero.";
    }
    if (["Cali", "Sevilla", "Caicedonia"].indexOf(datos.sede) === -1) return "Selecciona una sede válida.";
    if (datos.ubicacion.length < 3) return "Indica la ubicación (bloque o zona) del espacio.";
    return "";
  }

  function leerDatos() {
    return {
      codigo: val("codigo-espacio"),
      nombre: val("nombre-espacio"),
      descripcion: val("descripcion"),
      capacidad: val("capacidad"),
      estado: val("estado") || "Disponible",
      sede: val("sede"),
      ubicacion: val("ubicacion")
    };
  }

  function crearEspacio(body) {
    if (api) return api.post("/api/espacios", body);
    return fetch("/api/espacios", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body)
    }).then(function (r) {
      return r.json().then(function (d) {
        if (!r.ok) throw new Error((d && d.message) || "Error HTTP " + r.status);
        return d;
      });
    });
  }

  /* ------------------------------- Init ------------------------------- */

  function init() {
    var form = $("formulario-crear-espacio");
    var input = $("codigo-espacio");
    var verificar = $("btnVerificarCodigo");
    var lista = $("lista-codigos");
    var sede = $("filtro-sede");
    var buscar = $("buscar-codigo");

    bloquearCampos(true);
    setBotonVerificar(Boolean(input && input.value.trim()));
    verificarSesion();
    cargarCodigos();

    if (input) {
      input.addEventListener("input", function () {
        clearTimeout(temporizador);
        setBotonVerificar(Boolean(input.value.trim()));
        if (!mismoCodigo(input.value.trim(), codigoVerificado)) {
          invalidarCodigo(input.value.trim() ? "El código cambió. Verifícalo de nuevo." : "");
        }
        if (!input.value.trim()) return;
        temporizador = setTimeout(function () {
          verificarCodigo({ silencioso: false });
        }, 550);
      });

      input.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          event.preventDefault();
          clearTimeout(temporizador);
          verificarCodigo({});
        }
      });

      input.addEventListener("blur", function () {
        var codigo = input.value.trim();
        if (codigo && !mismoCodigo(codigo, codigoVerificado)) {
          clearTimeout(temporizador);
          verificarCodigo({ silencioso: true });
        }
      });
    }

    if (verificar) {
      verificar.addEventListener("click", function () {
        clearTimeout(temporizador);
        verificarCodigo({});
      });
    }

    if (sede) sede.addEventListener("change", pintarLista);
    if (buscar) buscar.addEventListener("input", pintarLista);

    if (lista) {
      lista.addEventListener("click", function (event) {
        var item = event.target.closest ? event.target.closest("li[data-codigo]") : null;
        if (item) elegirCodigo(item.getAttribute("data-codigo"));
      });
      lista.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        var item = event.target.closest ? event.target.closest("li[data-codigo]") : null;
        if (item) {
          event.preventDefault();
          elegirCodigo(item.getAttribute("data-codigo"));
        }
      });
    }

    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (permiso === false) return;

      var datos = leerDatos();

      var asegurar = mismoCodigo(datos.codigo, codigoVerificado)
        ? Promise.resolve(true)
        : verificarCodigo({});

      asegurar.then(function (libre) {
        if (!libre) {
          if (!datos.codigo) swalError("Falta el código", "Escribe el código del espacio antes de continuar.");
          return;
        }

        var problema = validar(datos);
        if (problema) return swalError("Revisa los datos", problema);

        return verificarSesion().then(function (esAdmin) {
          if (!esAdmin) return;

          swalProcesando("Comprobando el código…", "Verificando que <strong>" + esc(datos.codigo) + "</strong> no esté registrado.");

          return consultarExiste(datos.codigo, true).then(function (existe) {
            if (existe) {
              Swal.close();
              marcarOcupado(datos.codigo, buscarUsado(datos.codigo));
              return swalError("Código repetido",
                "Ya existe un espacio con el código " + datos.codigo + ". Usa otro código o actualízalo desde la página de actualización.");
            }

            swalProcesando("Creando el espacio…", "Guardando los datos en la base de datos.");

            var body = {
              codigo_espacio: datos.codigo,
              nombre: datos.nombre,
              descripcion: datos.descripcion,
              capacidad: Number(datos.capacidad),
              estado: datos.estado,
              sede: datos.sede,
              ubicacion: datos.ubicacion
            };

            return crearEspacio(body)
              .then(function () {
                Swal.close();
                if (api) api.invalidate("/api/espacios");
                form.reset();
                invalidarCodigo();
                setBotonVerificar(false);
                cacheExiste[String(datos.codigo).toUpperCase()] = { existe: true, t: Date.now() };
                usados.push({
                  codigo: datos.codigo,
                  nombre: datos.nombre,
                  sede: datos.sede,
                  estado: datos.estado
                });
                pintarLista();
                cargarCodigos();
                return swalAviso({
                  titulo: "¡Espacio creado!",
                  html: "<strong>" + esc(datos.nombre) + "</strong> (código " + esc(datos.codigo) +
                    ") quedó registrado en la sede " + esc(datos.sede) + ".",
                  confirmText: "Ver todos los espacios",
                  cancelText: "Crear otro",
                  ir: "/pages/espacios/consulta-espacios.html"
                });
              })
              .catch(function (err) {
                Swal.close();
                return swalError("No se pudo crear",
                  err && err.message ? err.message : "Inténtalo de nuevo en unos segundos.");
              });
          });
        });
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
