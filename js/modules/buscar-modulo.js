/* Filtro del buscador de módulos en los paneles. */
(function () {
  "use strict";

  function init() {
    var input = document.getElementById("searchInput");
    if (!input) return;
    input.addEventListener("input", function () {
      var needle = this.value.toLowerCase().trim();
      var boxes = document.querySelectorAll(".main-container .option-box");
      Array.prototype.forEach.call(boxes, function (box) {
        var title = box.querySelector("h3");
        var text = title ? title.textContent.toLowerCase() : box.textContent.toLowerCase();
        box.style.display = !needle || text.indexOf(needle) !== -1 ? "block" : "none";
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
