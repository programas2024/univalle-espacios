/* Ayuda contextual del módulo de espacios.
   Cada página explica solo lo suyo: crear, actualizar, ver o el resumen general.
   Se enlaza automáticamente con cualquier botón que tenga [data-ayuda="clave"]. */
(function (global) {
  "use strict";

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

  var UV_SWAL = global.Swal
    ? Swal.mixin({
        customClass: SWAL_BASE_CLASSES,
        buttonsStyling: false,
        background: "#fff",
        color: "#1f2430",
        showClass: { popup: "uv-swal-show" },
        hideClass: { popup: "uv-swal-hide" }
      })
    : null;

  var ESTADOS = [
    ["is-disponible", "Disponible", "Libre para reservar."],
    ["is-ocupado", "Ocupado", "En uso o con reserva aprobada."],
    ["is-mantenimiento", "Mantenimiento", "Fuera de servicio; no se puede reservar."]
  ];

  var PAGINAS = {
    general: {
      titulo: "¿Qué puedes hacer con los espacios?",
      intro: "El catálogo reúne las aulas, salas, auditorios y laboratorios de Cali, Sevilla y Caicedonia. Elige una opción:",
      tarjetas: [
        ["add_circle", "Crear un espacio",
          "Verificas que el código esté libre y registras un espacio nuevo. Solo administradores."],
        ["edit", "Actualizar espacio",
          "Buscas un código, cambias sus datos o su estado y guardas."],
        ["fact_check", "Ver todos los espacios",
          "Consultas el catálogo con filtros por estado, sede y búsqueda."]
      ],
      nota: "Los estados posibles son <strong>Disponible</strong>, <strong>Ocupado</strong> y <strong>Mantenimiento</strong>."
    },

    crear: {
      titulo: "¿Cómo crear un espacio?",
      intro: "Solo un administrador puede crear espacios. El código se verifica antes de habilitar el resto del formulario.",
      pasos: [
        ["Escribe el código", "Debe ser único. En el panel izquierdo ves todos los códigos que ya están utilizados."],
        ["Verifícalo", "La página lo comprueba sola, o pulsa <strong>Verificar</strong>. Si está libre, se habilitan los campos."],
        ["Completa los datos", "Nombre, descripción, capacidad, estado, sede y ubicación."],
        ["Guarda", "El espacio queda registrado y aparece en el catálogo."]
      ],
      criterios: true,
      nota: "Si el código ya existe, el formulario sigue bloqueado y te indica a qué espacio pertenece."
    },

    actualizar: {
      titulo: "¿Cómo actualizar un espacio?",
      intro: "Busca el espacio por su código y guarda los cambios. El código lo identifica y no se modifica.",
      pasos: [
        ["Elige el código", "En la lista lateral o en el selector del formulario."],
        ["Revisa los datos", "Nombre, descripción, capacidad, estado y ubicación se cargan automáticamente."],
        ["Guarda", "Al guardar, el catálogo muestra la información nueva."]
      ],
      criterios: true,
      nota: "Solo administradores pueden guardar cambios; consultar el catálogo es público."
    },

    ver: {
      titulo: "¿Cómo consultar los espacios?",
      intro: "Este catálogo es público y de solo lectura: muestra todos los espacios registrados con sus datos actuales.",
      acciones: [
        ["search", "Busca por nombre, código, descripción o ubicación."],
        ["filter_alt", "Filtra por estado: disponibles, ocupados o en mantenimiento."],
        ["location_city", "Filtra por sede: Cali, Sevilla o Caicedonia."],
        ["visibility", "Abre <strong>Ver detalle</strong> para ver capacidad, ubicación y descripción completas."]
      ],
      criterios: true,
      nota: "Para crear o cambiar un espacio necesitas una sesión de administrador."
    }
  };

  var ANCHOS = {
    general: "uv-swal-ancho",
    crear: "uv-swal-medio",
    actualizar: "uv-swal-medio",
    ver: "uv-swal-medio"
  };

  /* --------------------------- Piezas de HTML -------------------------- */

  function tarjeta(icono, titulo, texto) {
    return (
      '<div class="uv-ayuda-card">' +
        '<span class="uv-ayuda-card-icon"><span class="material-icons">' + icono + "</span></span>" +
        "<div>" +
          "<h4>" + titulo + "</h4>" +
          "<p>" + texto + "</p>" +
        "</div>" +
      "</div>"
    );
  }

  function paso(indice, titulo, texto) {
    return (
      "<li>" +
        '<span class="uv-ayuda-paso-num">' + (indice + 1) + "</span>" +
        "<div>" +
          "<h4>" + titulo + "</h4>" +
          "<p>" + texto + "</p>" +
        "</div>" +
      "</li>"
    );
  }

  function accion(icono, texto) {
    return (
      "<li>" +
        '<span class="material-icons">' + icono + "</span>" +
        '<span class="uv-ayuda-regla-texto">' + texto + "</span>" +
      "</li>"
    );
  }

  function criterios() {
    return (
      '<h3 class="uv-ayuda-sub">Criterios de estado</h3>' +
      '<ul class="uv-ayuda-criterios">' +
        ESTADOS.map(function (e) {
          return '<li class="uv-ayuda-criterio">' +
            '<span class="uv-esp-estado ' + e[0] + '">' + e[1] + "</span>" +
            "<p>" + e[2] + "</p>" +
          "</li>";
        }).join("") +
      "</ul>"
    );
  }

  function contenido(clave) {
    var pagina = PAGINAS[clave] || PAGINAS.general;
    var html = '<div class="uv-ayuda">';
    html += '<p class="uv-ayuda-intro">' + pagina.intro + "</p>";

    if (pagina.tarjetas) {
      html += '<div class="uv-ayuda-lista">' +
        pagina.tarjetas.map(function (t) { return tarjeta(t[0], t[1], t[2]); }).join("") +
      "</div>";
    }

    if (pagina.pasos) {
      html += '<ol class="uv-ayuda-pasos">' +
        pagina.pasos.map(function (p, i) { return paso(i, p[0], p[1]); }).join("") +
      "</ol>";
    }

    if (pagina.acciones) {
      html += '<ul class="uv-ayuda-reglas uv-ayuda-acciones">' +
        pagina.acciones.map(function (a) { return accion(a[0], a[1]); }).join("") +
      "</ul>";
    }

    if (pagina.criterios) html += criterios();

    if (pagina.nota) {
      html += '<p class="uv-ayuda-nota"><span class="material-icons">info</span><span>' + pagina.nota + "</span></p>";
    }

    return html + "</div>";
  }

  function textoPlano(clave) {
    var pagina = PAGINAS[clave] || PAGINAS.general;
    var lineas = [pagina.intro, ""];
    (pagina.pasos || []).forEach(function (p, i) {
      lineas.push(i + 1 + ". " + p[0] + ": " + p[1].replace(/<[^>]+>/g, ""));
    });
    (pagina.acciones || []).forEach(function (a) {
      lineas.push("- " + a[1].replace(/<[^>]+>/g, ""));
    });
    if (pagina.criterios) {
      lineas.push("", "Estados: " + ESTADOS.map(function (e) { return e[1] + " (" + e[2] + ")"; }).join(" · "));
    }
    if (pagina.nota) lineas.push("", pagina.nota.replace(/<[^>]+>/g, ""));
    return lineas.join("\n");
  }

  /* ------------------------------ Abrir ------------------------------- */

  function abrir(clave) {
    var pagina = String(clave || "general");
    var ancho = ANCHOS[pagina] || ANCHOS.general;

    if (!UV_SWAL) {
      global.alert((PAGINAS[pagina] || PAGINAS.general).titulo + "\n\n" + textoPlano(pagina));
      return Promise.resolve();
    }

    return UV_SWAL.fire({
      title: (PAGINAS[pagina] || PAGINAS.general).titulo,
      html: contenido(pagina),
      imageUrl: "/img/universidad2.png",
      imageWidth: 64,
      imageHeight: 64,
      imageAlt: "Universidad del Valle",
      width: ancho === "uv-swal-ancho" ? "min(880px, 95vw)" : "min(720px, 95vw)",
      confirmButtonText: "Entendido",
      customClass: Object.assign({}, SWAL_BASE_CLASSES, {
        popup: "uv-swal-popup " + ancho + " uv-swal-ayuda"
      })
    });
  }

  /* --------------------------- Enlace automático ----------------------- */

  function enlazar() {
    var botones = document.querySelectorAll("[data-ayuda]");
    Array.prototype.forEach.call(botones, function (btn) {
      btn.addEventListener("click", function () {
        abrir(btn.getAttribute("data-ayuda"));
      });
    });
  }

  global.UnivalleEspaciosAyuda = {
    abrir: abrir,
    contenido: contenido,
    paginas: Object.keys(PAGINAS)
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", enlazar);
  else enlazar();
})(window);
