/* ==========================================================================
   BACKGROUND TRIAL — everything in this file can be undone in one step:
     1. no floating triangles / cubes / diamonds
     2. the moving stars are blue
     3. clean black background (no gold / green / blue glow)
     4. a slowly turning globe (a world made of fine lines) in the middle, behind everything
   The page design itself (text, cards, buttons, layout) is untouched.

   To UNDO: delete the line  <script src="bg-anim.js"></script>  from the pages
   (or delete this file). Without it the site is exactly as before.
   ========================================================================== */
(function () {
    "use strict";
    if (window.__eshowBgAnim) return;
    window.__eshowBgAnim = true;

    // read by site.js when the page starts (this file loads before that happens)
    window.ESHOW_NO_SHAPES = true;                                                        // 1. no triangles
    window.ESHOW_STAR_TINTS = ["147,197,253", "96,165,250", "125,211,252", "191,219,254"]; // 2. blue stars

    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const css = document.createElement("style");
    css.textContent =
        ".bg-globe{position:fixed;inset:0;width:100%;height:100%;z-index:-2;pointer-events:none;opacity:0;transition:opacity 2.4s ease}" +
        ".bg-globe.is-on{opacity:1}" +
        ":root[data-theme=\"light\"] .bg-globe.is-on{opacity:.5}" +
        ".bg3d{display:none!important}" +
        // 3. clean black: no coloured glows
        ".hero-orb{display:none!important}" +
        ":root:not([data-theme=\"light\"]) body::before{background:none!important}";
    document.head.appendChild(css);

    function start() {
        const cv = document.createElement("canvas");
        cv.className = "bg-globe";
        cv.setAttribute("aria-hidden", "true");
        document.body.prepend(cv);
        const ctx = cv.getContext("2d");
        if (!ctx) return;

        let W = 0, H = 0, dpr = 1;
        const resize = () => {
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            W = innerWidth; H = innerHeight;
            cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        addEventListener("resize", resize);

        const D = Math.PI / 180, TILT = 23.4 * D;          // the Earth's tilt
        const cT = Math.cos(TILT), sT = Math.sin(TILT);
        // a point on the globe (latitude, longitude) turned by `rot`, tilted, then seen from the front
        const P = (lat, lon, rot) => {
            const cl = Math.cos(lat);
            const x = cl * Math.sin(lon + rot), y0 = Math.sin(lat), z0 = cl * Math.cos(lon + rot);
            return [x, y0 * cT - z0 * sT, y0 * sT + z0 * cT];   // [x, y, z]; z > 0 = facing you
        };

        // a few hundred fixed "city light" dots spread over the globe
        const DOTS = [];
        for (let i = 0; i < 420; i++) {
            const u = (i + 0.5) / 420, lat = Math.asin(2 * u - 1), lon = i * 2.39996;   // even spread (golden angle)
            if (Math.sin(lat * 3 + lon * 2) + Math.cos(lon * 3 - lat) > 0.6) DOTS.push([lat, lon]);   // clumps, like land
        }

        const draw = (t) => {
            ctx.clearRect(0, 0, W, H);
            const R = Math.min(W, H) * (W < 700 ? 0.36 : 0.30);
            const cx = W / 2, cy = H * 0.52;
            const rot = t * 0.00006;                         // one full turn about every 100 seconds

            // soft atmosphere ring
            const g = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.25);
            g.addColorStop(0, "rgba(96,165,250,0.10)");
            g.addColorStop(1, "rgba(96,165,250,0)");
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2); ctx.fill();
            // dark body so stars do not show through the globe
            ctx.fillStyle = "rgba(5,8,14,0.85)";
            ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

            // grid lines: front half brighter, back half very faint
            const seg = (pts) => {
                for (let i = 1; i < pts.length; i++) {
                    const a = pts[i - 1], b = pts[i], z = (a[2] + b[2]) / 2;
                    ctx.strokeStyle = z > 0 ? `rgba(147,197,253,${0.10 + z * 0.22})` : `rgba(147,197,253,${0.035})`;
                    ctx.beginPath(); ctx.moveTo(cx + a[0] * R, cy - a[1] * R); ctx.lineTo(cx + b[0] * R, cy - b[1] * R); ctx.stroke();
                }
            };
            ctx.lineWidth = 0.8;
            for (let lon = 0; lon < 180; lon += 20) {           // meridians (pole to pole)
                const pts = []; for (let lat = -90; lat <= 270; lat += 6) pts.push(P(lat * D, lon * D, rot)); seg(pts);
            }
            for (let lat = -60; lat <= 60; lat += 20) {          // parallels (around)
                const pts = []; for (let lon = 0; lon <= 360; lon += 6) pts.push(P(lat * D, lon * D, rot)); seg(pts);
            }
            // land-like dots on the front side
            DOTS.forEach(([lat, lon]) => {
                const p = P(lat, lon, rot);
                if (p[2] <= 0.05) return;
                ctx.fillStyle = `rgba(191,219,254,${0.15 + p[2] * 0.5})`;
                ctx.beginPath(); ctx.arc(cx + p[0] * R, cy - p[1] * R, 1 + p[2] * 0.8, 0, Math.PI * 2); ctx.fill();
            });
            // outline
            ctx.strokeStyle = "rgba(147,197,253,0.28)"; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
        };

        if (reduce) { draw(0); cv.classList.add("is-on"); return; }   // reduce motion: one still picture

        let last = 0, raf = 0;
        const loop = (t) => {
            raf = requestAnimationFrame(loop);
            if (t - last < 33) return;      // ~30 frames a second is plenty for a slow turn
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
