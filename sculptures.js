(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const reveal = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('arrived');
      reveal.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.course,.academy details,.academy figure,.academy .enroll,.academy header').forEach(el => {
    if (reveal) reveal.observe(el);
  });
  const visibility = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('offscreen', !entry.isIntersecting);
  });
  for (const el of document.querySelectorAll('.sculpture')) {
    if (visibility) visibility.observe(el);
    const type = Number(el.dataset.form);
    const rings = Array.from({length: 64}, (_, i) => {
      const t = i / 63, angle = t * Math.PI * 2;
      const [x,y,rx,ry,rotation] = [
        [240,94+t*162,122,43,32*Math.sin(angle)],
        [63+t*354,174+53*Math.sin(angle*1.5),29,76,-22+32*Math.cos(angle*1.5)],
        [240+63*Math.cos(angle),175+63*Math.sin(angle),77,39,t*360+38]
      ][type];
      return `<ellipse rx="${rx}" ry="${ry}" transform="translate(${x} ${y}) rotate(${rotation})" style="--i:${i}"/>`;
    });
    el.innerHTML = `<svg viewBox="0 0 480 350" fill="none" stroke="currentColor">
      <g opacity=".23" stroke-dasharray="2 6"><circle cx="240" cy="175" r="163"/><path d="M0 175H480M240 0V350"/></g>
      <g class="orbit"><circle cx="240" cy="12" r="4" fill="currentColor"/><circle cx="240" cy="338" r="3"/></g>
      <g class="wire">${rings.join('')}</g></svg>`;
    const host = el.closest('header,.course');
    host.addEventListener('pointermove', e => {
      if (!motion.matches || e.pointerType !== 'mouse') return;
      const box = host.getBoundingClientRect();
      el.style.transform = `perspective(650px) rotateY(${24*((e.clientX-box.left)/box.width-.5)}deg) rotateX(${20*(.5-(e.clientY-box.top)/box.height)}deg)`;
    });
    host.addEventListener('pointerleave', () => el.style.transform = '');
  }
})();
