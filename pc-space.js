/* ==========================================================================
   PC BACKGROUND = PHONE BACKGROUND (trial)
   Turns on the same deep-space star field and quiet silver shapes that phones use,
   on computers too (dark theme only). Also loads pc-space.css.
   To UNDO: delete the line  <script src="pc-space.js"></script>  from the pages
   (or delete this file and pc-space.css). Nothing else depends on it.
   ========================================================================== */
(function () {
    "use strict";
    window.ESHOW_PC_SPACE = true;
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "pc-space.css";
    document.head.appendChild(link);
})();
