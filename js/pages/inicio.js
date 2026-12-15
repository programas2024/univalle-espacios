/* Portada: carrusel de sedes, menús desplegables y tarjetas informativas. */
(function () {
  "use strict";

  window.toggleInfo = function toggleInfo(infoId, btnId, cardId) {
    var info = document.getElementById(infoId);
    var btn = document.getElementById(btnId);
    var card = document.getElementById(cardId);
    if (!info || !btn) return;
    var abrir = info.style.display === "none" || info.style.display === "";
    info.style.display = abrir ? "block" : "none";
    btn.textContent = abrir ? "Cerrar" : "Ver más";
    if (card) card.style.minHeight = abrir ? "600px" : "";
  };

  function init() {
    if (!window.M) return;
    var carousel = document.querySelector(".carousel");
    if (carousel) {
      try {
        M.Carousel.init(document.querySelectorAll(".carousel"), { fullWidth: true, indicators: true });
        var instance = M.Carousel.getInstance(carousel);
        if (instance) window.setInterval(function () { instance.next(); }, 6000);
      } catch (error) {
        console.warn("[inicio] carrusel:", error.message);
      }
    }
    try {
      M.Dropdown.init(document.querySelectorAll(".dropdown-trigger"), { coverTrigger: false, constrainWidth: false });
      M.Modal.init(document.querySelectorAll(".modal"));
    } catch (error) {
      console.warn("[inicio] Materialize:", error.message);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
