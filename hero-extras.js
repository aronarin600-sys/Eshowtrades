/* ==========================================================================
   HOME PAGE EXTRAS (works together with hero-extras.css)
   To UNDO: delete the two lines  hero-extras.css  and  hero-extras.js  from index.html
   ========================================================================== */
(function () {
    "use strict";

    function addMentorshipPress() {
        var b = document.querySelector('.hero-cta a[href="#mentorship"]');
        var target = document.getElementById("mentorship");
        if (!b || !target) return;
        b.classList.add("mx-explore");
        if (!b.querySelector(".mx-arrow")) b.insertAdjacentHTML("beforeend", '<span class="mx-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>');
        b.addEventListener("click", function (e) {
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
            e.preventDefault();
            var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            var r = b.getBoundingClientRect(), ring = document.createElement("span");
            ring.className = "jb-ring";
            ring.style.cssText = "left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px";
            document.body.appendChild(ring);
            ring.addEventListener("animationend", function () { ring.remove(); });
            b.classList.remove("jb-press"); void b.offsetWidth; b.classList.add("jb-press");
            setTimeout(function () {
                target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
                try { history.replaceState(null, "", "#mentorship"); } catch (err) { /* not important */ }
                // bring the button back once it is out of sight
                setTimeout(function () { b.classList.remove("jb-press"); }, 900);
            }, reduce ? 0 : 480);
        });
    }

    function init() { addMentorshipPress(); }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();
