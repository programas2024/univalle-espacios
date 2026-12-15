/* UniBot: asistente conversacional de la portada y el panel.
   No consume datos: responde con guiones y enlaces internos. */
(function () {
  "use strict";

  var respuestas = {
    bandeja: "📥 En la bandeja encuentras las solicitudes enviadas por los estudiantes. Puedes aprobarlas o rechazarlas.",
    entorno: "🏫 En «Espacios» puedes actualizar aulas, laboratorios y zonas comunes de la universidad.",
    biblioteca: "📚 En la biblioteca encontrarás guías y artículos para actualizar espacios o crear eventos.",
    noticias: "📰 En eventos puedes ver las actividades más recientes y los comunicados importantes.",
    calendario: "📆 En el calendario puedes crear y gestionar eventos de forma responsable.",
    repositorio: "📁 En el repositorio puedes descargar documentos útiles o usarlos en informes académicos.",
    hola: "👋 ¡Hola! ¿En qué puedo ayudarte hoy?",
    gracias: "¡Con gusto! 😊",
    "guía de univerbot": "📘 Comandos disponibles: bandeja, entorno, biblioteca, noticias, calendario, repositorio, ver solicitudes, aprobar, rechazar, descargar info, ver informes, crear evento, actualizar espacio.",
    default: "No entendí eso 🤔. Puedes preguntar por bandeja, entorno, biblioteca, noticias, calendario o repositorio."
  };

  var sugerenciasIniciales = ["Bandeja", "Entorno", "Biblioteca", "Noticias", "Calendario", "Repositorio", "Guía de UniverBot"];
  var modoSilencio = false;

  function $(id) { return document.getElementById(id); }

  function agregarMensaje(tipo, texto) {
    var chatBody = $("chat-body");
    if (!chatBody) return;
    var msg = document.createElement("div");
    msg.className = tipo === "bot"
      ? "card-panel teal lighten-5 left-align z-depth-1"
      : "card-panel green lighten-5 right-align z-depth-1";
    msg.style.margin = "10px";
    msg.innerHTML = texto;
    chatBody.appendChild(msg);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  function hablar(texto) {
    if (modoSilencio || !("speechSynthesis" in window)) return;
    var voz = new SpeechSynthesisUtterance(texto);
    voz.lang = "es-ES";
    voz.rate = 1;
    window.speechSynthesis.speak(voz);
  }

  function mostrarSugerencias(lista) {
    var contenedor = $("sugerencias");
    if (!contenedor) return;
    contenedor.innerHTML = "";
    lista.forEach(function (txt) {
      var btn = document.createElement("button");
      btn.className = "btn suggestion-button";
      btn.innerText = txt;
      btn.style.cssText = "background:#fff;border:2px solid #000;color:#000;margin:5px;border-radius:20px;font-weight:bold;box-shadow:2px 2px 5px rgba(0,0,0,.2)";
      btn.onclick = function () {
        agregarMensaje("user", txt);
        responder(txt.toLowerCase());
      };
      contenedor.appendChild(btn);
    });
  }

  function enlace(ruta) {
    return '<br>👉 <a href="' + ruta + '">' + ruta + "</a>";
  }

  function responder(mensaje) {
    var respondido = true;
    if (mensaje === "biblioteca") {
      agregarMensaje("bot", respuestas.biblioteca);
      hablar(respuestas.biblioteca);
      mostrarSugerencias(["Guías", "Actualizar espacio", "Crear evento"]);
    } else if (mensaje === "bandeja") {
      agregarMensaje("bot", respuestas.bandeja);
      hablar(respuestas.bandeja);
      mostrarSugerencias(["Ver solicitudes", "Aprobar", "Rechazar"]);
    } else if (mensaje === "ver solicitudes") {
      agregarMensaje("bot", "📄 En la bandeja puedes consultar el estado de cada solicitud y decidir si aprobarla o rechazarla.");
    } else if (mensaje === "aprobar") {
      agregarMensaje("bot", "✅ La solicitud aprobada pasa al listado de reservas confirmadas.");
    } else if (mensaje === "rechazar") {
      agregarMensaje("bot", "❌ La solicitud rechazada se descarta y no se toma en cuenta.");
    } else if (mensaje === "repositorio") {
      agregarMensaje("bot", respuestas.repositorio);
      hablar(respuestas.repositorio);
      mostrarSugerencias(["Descargar info", "Ver informes"]);
    } else if (mensaje === "descargar info") {
      agregarMensaje("bot", "📥 Puedes acceder a la información en el repositorio." + enlace("/pages/informacion/repositorio.html"));
    } else if (mensaje === "ver informes") {
      agregarMensaje("bot", "📊 La sección de informes te permite llevar una contabilidad organizada de eventos y actividades.");
    } else if (mensaje === "entorno") {
      agregarMensaje("bot", respuestas.entorno);
      hablar(respuestas.entorno);
      mostrarSugerencias(["Actualizar espacio"]);
    } else if (mensaje === "actualizar espacio") {
      agregarMensaje("bot", "🔧 Aquí puedes actualizar los espacios disponibles." + enlace("/pages/espacios/formulario.html"));
    } else if (mensaje === "calendario") {
      agregarMensaje("bot", respuestas.calendario);
      hablar(respuestas.calendario);
      mostrarSugerencias(["Crear evento"]);
    } else if (mensaje === "crear evento") {
      agregarMensaje("bot", "📆 Para crear eventos académicos y administrativos entra al calendario." + enlace("/pages/eventos/calendario.html"));
    } else if (mensaje === "noticias") {
      agregarMensaje("bot", respuestas.noticias);
      hablar(respuestas.noticias);
      mostrarSugerencias(["Ver noticias"]);
    } else if (mensaje === "ver noticias") {
      agregarMensaje("bot", "📰 Para ver todas las noticias, entra a eventos." + enlace("/pages/eventos/eventos.html"));
    } else {
      respondido = false;
    }

    if (!respondido) {
      var texto = respuestas[mensaje] || respuestas.default;
      agregarMensaje("bot", texto);
      hablar(texto);
      mostrarSugerencias(sugerenciasIniciales);
    }
  }

  function init() {
    var botBtn = $("unibot-btn");
    var overlay = $("unibot-chat-overlay");
    var enviarBtn = $("enviar-btn");
    var userInput = $("user-input");
    var silencioBtn = $("silencio-btn");
    var cerrarChat = $("cerrar-chat");
    var mostrarSugerenciasBtn = $("mostrar-sugerencias-btn");

    if (!botBtn || !overlay) return; // Página sin UniBot.

    mostrarSugerencias(sugerenciasIniciales);

    botBtn.addEventListener("click", function () {
      overlay.style.display = overlay.style.display === "flex" ? "none" : "flex";
    });
    if (mostrarSugerenciasBtn) {
      mostrarSugerenciasBtn.addEventListener("click", function () { mostrarSugerencias(sugerenciasIniciales); });
    }
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) overlay.style.display = "none";
    });
    if (cerrarChat) cerrarChat.addEventListener("click", function () { overlay.style.display = "none"; });

    if (silencioBtn) {
      silencioBtn.addEventListener("click", function () {
        modoSilencio = !modoSilencio;
        silencioBtn.textContent = modoSilencio ? "🔇" : "🔊";
        silencioBtn.title = modoSilencio ? "El bot está en silencio" : "El bot hablará en voz alta";
      });
    }

    if (enviarBtn && userInput) {
      enviarBtn.addEventListener("click", function () {
        var texto = userInput.value.trim();
        if (!texto) return;
        agregarMensaje("user", texto);
        responder(texto.toLowerCase());
        userInput.value = "";
      });
      userInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          event.preventDefault();
          enviarBtn.click();
        }
      });
    }

    var audioBtn = $("audio-btn");
    var Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (audioBtn) {
      if (!Recognition) {
        audioBtn.disabled = true;
        audioBtn.title = "Tu navegador no soporta reconocimiento de voz";
      } else {
        var recognition = new Recognition();
        recognition.lang = "es-ES";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        audioBtn.addEventListener("click", function () { recognition.start(); });
        recognition.onresult = function (event) {
          var texto = event.results[0][0].transcript;
          if (userInput) userInput.value = texto;
          agregarMensaje("user", texto);
          responder(texto.toLowerCase());
          if (userInput) userInput.value = "";
        };
      }
    }

    // Mantén el botón flotante por encima del pie de página.
    function ajustarPosicionBoton() {
      var footer = $("main-footer");
      if (!footer) return;
      var rect = footer.getBoundingClientRect();
      var alto = botBtn.offsetHeight;
      if (rect.top < window.innerHeight - alto - 20) {
        botBtn.style.position = "absolute";
        botBtn.style.top = window.scrollY + rect.top - alto - 20 + "px";
      } else {
        botBtn.style.position = "fixed";
        botBtn.style.top = "";
      }
    }
    window.addEventListener("scroll", ajustarPosicionBoton);
    window.addEventListener("resize", ajustarPosicionBoton);
    window.setTimeout(ajustarPosicionBoton, 50);
  }

  window.responder = responder;
  window.agregarMensaje = agregarMensaje;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
