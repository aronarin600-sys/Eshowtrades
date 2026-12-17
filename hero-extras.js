/* ==========================================================================
   HOME PAGE EXTRAS (works together with hero-extras.css)
   To UNDO: delete the two lines  hero-extras.css  and  hero-extras.js  from index.html
   ========================================================================== */
(function () {
    "use strict";

    function addBrandStrip() {
        var old = document.querySelector(".hero-marquee");
        if (!old || document.querySelector(".hero-marquee2")) return;
        var item = '<span class="marquee-item">Eshow Trades</span>';
        var group = new Array(9).join(item);
        var strip = document.createElement("div");
        strip.className = "hero-marquee2";
        strip.setAttribute("aria-hidden", "true");
        strip.innerHTML = '<div class="marquee-track"><div class="marquee-group">' + group +
            '</div><div class="marquee-group">' + group + "</div></div>";
        old.parentNode.insertBefore(strip, old);
    }

    function addMentorshipPress() {
        var b = document.querySelector('.hero-cta a[href="#mentorship"]');
        var target = document.getElementById("mentorship");
        if (!b || !target) return;
        b.classList.add("mx-explore");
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

    function init() { addBrandStrip(); addMentorshipPress(); }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();
