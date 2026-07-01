/* ===================================================================
   Service page — scroll-driven connection thread, active index, parallax
   Progressive enhancement: with no JS / reduced-motion the page is fully
   readable; this only adds the moving rail, active dots and parallax.
=================================================================== */
(() => {
  const section = document.getElementById('svpChapters');
  if (!section) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fill = section.querySelector('.svp-rail-fill');
  const dots = Array.from(section.querySelectorAll('.svp-rail-dot'));
  const chapters = Array.from(section.querySelectorAll('.svp-chapter'));
  const parallax = Array.from(document.querySelectorAll('[data-parallax] .svp-media-inner'));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // place each rail dot at the vertical centre of its chapter
  const placeDots = () => {
    const sh = section.offsetHeight || 1;
    chapters.forEach((c, i) => {
      if (!dots[i]) return;
      const centre = c.offsetTop + c.offsetHeight / 2 - section.offsetTop;
      dots[i].style.top = (centre / sh * 100) + '%';
    });
  };

  let ticking = false;
  const update = () => {
    ticking = false;
    const vh = window.innerHeight;
    const r = section.getBoundingClientRect();

    // rail fill: 0 when the section top hits viewport centre … 1 when its bottom does
    const prog = clamp((vh * 0.5 - r.top) / (r.height || 1), 0, 1);
    if (fill) fill.style.transform = 'scaleY(' + prog.toFixed(4) + ')';

    // active dot = last chapter whose top has passed viewport centre
    let active = 0;
    chapters.forEach((c, i) => { if (c.getBoundingClientRect().top < vh * 0.5) active = i; });
    dots.forEach((d, i) => d.classList.toggle('active', i === active));

    // subtle parallax on the chapter media
    if (!reduce) {
      for (const el of parallax) {
        const cr = el.getBoundingClientRect();
        const off = (cr.top + cr.height / 2 - vh / 2) / vh;     // -1 … 1
        el.style.setProperty('--py', (off * -30).toFixed(1) + 'px');
      }
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

  placeDots();
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { placeDots(); update(); }, { passive: true });
  window.addEventListener('load', () => { placeDots(); update(); });
})();
