(() => {
    const scheme = matchMedia('(prefers-color-scheme: light)');
    function applyTheme() {
        let saved;
        try {
            if (localStorage.getItem('SPACFX_ADMIN') === '1') saved = localStorage.getItem('SPACFX_THEME');
        } catch {}
        document.documentElement.dataset.theme = ['light', 'dark'].includes(saved)
            ? saved : scheme.matches ? 'light' : 'dark';
    }
    applyTheme();
    scheme.addEventListener('change', applyTheme);

    document.addEventListener('DOMContentLoaded', () => {
        // Two layers of stars, animated as a group without a rendering loop.
        const sky = document.querySelector('div.starfield');
        if (sky) for (const count of [110, 42]) {
            const layer = document.createElement('i');
            layer.style.boxShadow = Array.from({length: count}, () =>
                `${Math.random() * 100}vw ${Math.random() * 106}vh 1px currentColor`
            ).join(',');
            sky.append(layer);
        }
        // Set data-payment-url independently on each paid page when checkout is ready.
        const button = document.querySelector('[data-payment-url]');
        if (button?.dataset.paymentUrl.startsWith('https://')) {
            button.disabled = false;
            button.nextElementSibling.hidden = true;
            button.addEventListener('click', () => location.assign(button.dataset.paymentUrl));
        }
        if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const replay = document.body.dataset.page === "mentorship";
        if (replay) {
            // Keep words together and expose the original heading to screen readers.
            document.querySelectorAll('#benefits h3, .fee h2').forEach(heading => {
                const label = heading.lastChild;
                if (label.nodeType !== Node.TEXT_NODE) return;
                const title = label.textContent.trim();
                const number = heading.firstElementChild;
                heading.setAttribute('aria-label', number ? number.textContent + ' ' + title : title);
                const line = document.createElement('strong');
                line.className = 'letter-line';
                line.setAttribute('aria-hidden', 'true');
                let index = 0;
                for (const word of title.split(/\s+/)) {
                    const group = document.createElement('b');
                    for (const character of word) {
                        const glyph = document.createElement('i');
                        glyph.textContent = character;
                        glyph.style.setProperty('--delay', (110 + index++ * (number ? 14 : 85)) + 'ms');
                        group.append(glyph);
                    }
                    if (line.childNodes.length) line.append(' ');
                    line.append(group);
                }
                label.replaceWith(line);
            });
        }
        const observer = new IntersectionObserver(entries => {
            for (const {target, isIntersecting} of entries) {
                if (!isIntersecting) {
                    if (replay) target.classList.toggle("pending", target.getBoundingClientRect().top >= innerHeight);
                    continue;
                }
                target.classList.remove('pending');
                if (!replay) observer.unobserve(target);
            }
        });
        document.querySelectorAll('.topic, .enroll').forEach(section => {
            section.classList.add('pending');
            observer.observe(section);
        });
    });
})();
