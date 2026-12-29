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
        // Set data-payment-url independently on each paid page when checkout is ready.
        const button = document.querySelector('[data-payment-url]');
        if (button?.dataset.paymentUrl.startsWith('https://')) {
            button.disabled = false;
            button.nextElementSibling.hidden = true;
            button.addEventListener('click', () => location.assign(button.dataset.paymentUrl));
        }
    });
})();
