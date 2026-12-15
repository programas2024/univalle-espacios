/* Información de la sede Cali: reloj y componentes de Materialize. */
(function () {
  "use strict";

  function actualizarHora() {
    var target = document.getElementById("hora-cali");
    if (!target) return;
    target.innerText = new Date().toLocaleTimeString("es-CO", {
      timeZone: "America/Bogota",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  }

  function init() {
    actualizarHora();
    window.setInterval(actualizarHora, 1000);
    if (!window.M) return;
    try {
      M.Materialbox.init(document.querySelectorAll(".materialboxed"));
      M.FloatingActionButton.init(document.querySelectorAll(".fixed-action-btn"), { direction: "top", hoverEnabled: true });
      M.Tooltip.init(document.querySelectorAll(".tooltipped"));
    } catch (error) {
      console.warn("[info-cali] Materialize:", error.message);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
