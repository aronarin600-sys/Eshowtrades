/* ==========================================================================
   BACKGROUND ANIMATION (trial) — slow "aurora": soft gold / teal / blue lights
   drifting behind the page, with two faint gold wave lines.
   Sits between the stars and the floating shapes; the page design is untouched.

   To UNDO: delete the line  <script src="bg-anim.js"></script>  from the pages
   (or delete this file). Nothing else depends on it.
   ========================================================================== */
(function () {
    "use strict";
    if (window.__eshowBgAnim) return;
    window.__eshowBgAnim = true;

    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const css = document.createElement("style");
    css.textContent =
        ".bg-aurora{position:fixed;inset:0;width:100%;height:100%;z-index:-2;pointer-events:none;opacity:0;transition:opacity 2.4s ease}" +
        ".bg-aurora.is-on{opacity:1}" +
        ":root[data-theme=\"light\"] .bg-aurora.is-on{opacity:.55}";
    document.head.appendChild(css);

    function start() {
        const cv = document.createElement("canvas");
        cv.className = "bg-aurora";
        cv.setAttribute("aria-hidden", "true");
        document.body.prepend(cv);
        const ctx = cv.getContext("2d");
        if (!ctx) return;

        // drawn at half resolution: the lights are soft, so this looks the same and costs far less
        const SCALE = 0.5;
        let W = 0, H = 0;
        const resize = () => {
            W = Math.max(1, Math.round(innerWidth * SCALE));
            H = Math.max(1, Math.round(innerHeight * SCALE));
            cv.width = W; cv.height = H;
        };
        resize();
        addEventListener("resize", resize);

        // lights: colour, size, and a slow looping path (different speeds so it never looks repeated)
        const LIGHTS = [
            { c: [212, 175, 55], a: 0.16, r: 0.55, px: 0.25, py: 0.30, ax: 0.22, ay: 0.18, sx: 0.00011, sy: 0.00008, ph: 0.0 },
            { c: [0, 224, 195],  a: 0.10, r: 0.50, px: 0.78, py: 0.25, ax: 0.20, ay: 0.22, sx: 0.00009, sy: 0.00012, ph: 1.7 },
            { c: [10, 87, 255],  a: 0.12, r: 0.60, px: 0.65, py: 0.80, ax: 0.25, ay: 0.15, sx: 0.00007, sy: 0.00010, ph: 3.1 },
            { c: [242, 220, 147], a: 0.08, r: 0.45, px: 0.15, py: 0.85, ax: 0.18, ay: 0.20, sx: 0.00012, sy: 0.00007, ph: 4.4 }
        ];

        const draw = (t) => {
            ctx.clearRect(0, 0, W, H);
            ctx.globalCompositeOperation = "lighter";
            const m = Math.max(W, H);
            LIGHTS.forEach((L) => {
                const x = (L.px + Math.sin(t * L.sx + L.ph) * L.ax) * W;
                const y = (L.py + Math.cos(t * L.sy + L.ph * 0.7) * L.ay) * H;
                const r = L.r * m * (0.9 + 0.1 * Math.sin(t * 0.0003 + L.ph));
                const g = ctx.createRadialGradient(x, y, 0, x, y, r);
                g.addColorStop(0, `rgba(${L.c[0]},${L.c[1]},${L.c[2]},${L.a})`);
                g.addColorStop(1, `rgba(${L.c[0]},${L.c[1]},${L.c[2]},0)`);
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, W, H);
            });
            // two faint gold wave lines drifting across
            ctx.globalCompositeOperation = "source-over";
            for (let k = 0; k < 2; k++) {
                ctx.beginPath();
                const base = H * (0.38 + k * 0.28), amp = H * (0.05 + k * 0.02), sp = t * (0.00018 + k * 0.00007);
                for (let x = 0; x <= W; x += 6) {
                    const y = base + Math.sin(x / W * Math.PI * 2 * (1.2 + k * 0.5) + sp) * amp + Math.sin(x / W * 9 + sp * 1.7) * amp * 0.25;
                    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                }
                ctx.strokeStyle = `rgba(212,175,55,${0.10 - k * 0.03})`;
                ctx.lineWidth = 1;
                ctx.stroke();
            }
        };

        if (reduce) { draw(0); cv.classList.add("is-on"); return; }   // reduce motion: one still picture

        let last = 0, raf = 0;
        const loop = (t) => {
            raf = requestAnimationFrame(loop);
            if (t - last < 33) return;      // ~30 frames a second is plenty for slow light
            last = t;
            draw(t);
        };
        raf = requestAnimationFrame(loop);
        requestAnimationFrame(() => cv.classList.add("is-on"));
        // pause while the tab is not visible (saves battery)
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) cancelAnimationFrame(raf);
            else { last = 0; raf = requestAnimationFrame(loop); }
        });
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
})();
