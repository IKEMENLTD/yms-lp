/* ===================== Starfield canvas ===================== */
(() => {
  const canvas = document.getElementById('stars');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  let w, h, dpr, stars = [], mx = 0, my = 0;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(220, Math.floor(w * h / 9000));
    stars = Array.from({ length: count }, () => {
      const depth = Math.random();           // 0 far … 1 near
      return {
        x: Math.random() * w, y: Math.random() * h,
        z: depth,
        r: depth * 1.4 + 0.25,
        base: 0.25 + depth * 0.6,
        tw: Math.random() * Math.PI * 2,
        tws: 0.6 + Math.random() * 1.6,
        vy: depth * 0.05 + 0.01
      };
    });
  };

  let t = 0;
  const draw = () => {
    t += 0.016;
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      s.y += s.vy; if (s.y > h + 2) s.y = -2;
      const px = s.x + mx * s.z * 26;
      const py = s.y + my * s.z * 26;
      const a = s.base * (0.55 + 0.45 * Math.sin(t * s.tws + s.tw));
      ctx.beginPath();
      ctx.arc(px, py, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${190 + s.z * 50},${205 + s.z * 40},255,${a})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  };

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('mousemove', (e) => {
    mx = (e.clientX / window.innerWidth - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });
  resize(); draw();
})();

/* ===================== Kinetic text split ===================== */
document.querySelectorAll('.split').forEach(el => {
  const nodes = Array.from(el.childNodes);
  el.innerHTML = '';
  let idx = 0;
  nodes.forEach(node => {
    if (node.nodeType === 3) {
      node.textContent.split('').forEach(ch => {
        if (ch === ' ') { el.appendChild(document.createTextNode(' ')); return; }
        const span = document.createElement('span');
        span.className = 'char'; span.textContent = ch;
        span.style.transitionDelay = (idx * 0.035) + 's';
        el.appendChild(span); idx++;
      });
    } else if (node.nodeName === 'BR') {
      el.appendChild(node.cloneNode(true));   // keep any class (e.g. .br-sp) so responsive <br> survives
    } else {
      el.appendChild(node);
    }
  });
});

/* ===================== Reveal on scroll ===================== */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
  }, { threshold: 0.18 });
  document.querySelectorAll('.split, .reveal, .reveal-stagger').forEach(el => io.observe(el));
} else {
  document.querySelectorAll('.split, .reveal, .reveal-stagger').forEach(el => el.classList.add('is-visible'));
}

/* ===================== Header + float buttons ===================== */
const header = document.getElementById('header');
const floatContact = document.getElementById('floatContact');
const toTop = document.getElementById('toTop');
const stageEarth = document.querySelector('.stage-earth');
const chaptersNav = document.getElementById('chapters');

const onScroll = () => {
  const y = window.scrollY;
  if (header) header.classList.toggle('scrolled', y > 20);
  const show = y > window.innerHeight * 0.85;
  if (floatContact) floatContact.classList.toggle('show', show);
  if (toTop) toTop.classList.toggle('show', show);
  // hide the side indicator while the hero (cover) is on screen
  if (chaptersNav) chaptersNav.classList.toggle('hidden', y < window.innerHeight * 0.6);
  if (stageEarth) stageEarth.style.transform = `translateX(-50%) translateY(${-y * 0.05}px)`;
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ===================== Active page highlight (multi-page) ===================== */
const currentPage = (location.pathname.split('/').pop() || 'index.html');
document.querySelectorAll('.gnav a, .mobile-menu a').forEach(a => {
  const href = a.getAttribute('href');
  if (href && !href.startsWith('#') && href === currentPage) a.classList.add('active');
});

/* ===================== Scroll-spy (in-page anchors only) ===================== */
const spyLinks = Array.from(document.querySelectorAll('.chapters a, .gnav a'))
  .filter(a => (a.getAttribute('href') || '').startsWith('#'));
const spyIds = [...new Set(spyLinks.map(a => a.getAttribute('href')))];
const targets = spyIds.map(id => document.querySelector(id)).filter(Boolean);
if ('IntersectionObserver' in window && targets.length) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const id = '#' + e.target.id;
        spyLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  targets.forEach(s => spy.observe(s));
}

/* ===================== Mobile menu ===================== */
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');
if (navToggle) {
  navToggle.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    navToggle.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    mobileMenu.classList.remove('open'); navToggle.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false'); document.body.style.overflow = '';
  }));
}

/* ===================== Works: drag to scroll ===================== */
const track = document.getElementById('worksTrack');
if (track) {
  let down = false, startX = 0, startScroll = 0, moved = 0;
  track.addEventListener('pointerdown', (e) => {
    if (document.getElementById('worksPin') && window.innerWidth > 760) return; // scroll-driven handles desktop
    down = true; moved = 0; startX = e.clientX; startScroll = track.scrollLeft;
    track.classList.add('dragging'); track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX; moved += Math.abs(dx);
    track.scrollLeft = startScroll - dx;
  });
  const end = () => { down = false; track.classList.remove('dragging'); };
  track.addEventListener('pointerup', end);
  track.addEventListener('pointercancel', end);
  // prevent click navigation after a drag
  track.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); } }, true);
}

/* ===================== Works: scroll-driven horizontal pin ===================== */
(() => {
  const pin = document.getElementById('worksPin');
  const track = document.getElementById('worksTrack');
  if (!pin || !track) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let distance = 0, enabled = false;

  const setup = () => {
    if (window.innerWidth <= 760 || reduce) {
      enabled = false; pin.style.height = ''; track.style.transform = '';
      return;
    }
    enabled = true;
    // Stop the horizontal pin once the LAST card's center reaches the viewport center,
    // then release to normal vertical scrolling.
    const last = track.lastElementChild;
    const lastCenter = last ? last.offsetLeft + last.offsetWidth / 2 : 0;
    distance = Math.max(0, lastCenter - window.innerWidth / 2);
    pin.style.height = (window.innerHeight + distance) + 'px';
    update();
  };
  const update = () => {
    if (!enabled) return;
    const total = pin.offsetHeight - window.innerHeight;
    const p = total > 0 ? Math.min(Math.max(-pin.getBoundingClientRect().top / total, 0), 1) : 0;
    track.style.transform = `translateX(${-distance * p}px)`;
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', setup, { passive: true });
  window.addEventListener('load', setup);
  setup();
})();

/* ===================== Stat count-up ===================== */
const easeOut = t => 1 - Math.pow(1 - t, 3);
const runCount = (el) => {
  const target = parseFloat(el.dataset.count);
  const decimals = (el.dataset.count.split('.')[1] || '').length;
  const dur = 1500; let s = null;
  const step = (ts) => {
    if (!s) s = ts;
    const p = Math.min((ts - s) / dur, 1);
    el.firstChild.textContent = Number((target * easeOut(p)).toFixed(decimals)).toLocaleString('en-US');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const counters = document.querySelectorAll('.stat-num[data-count]');
if ('IntersectionObserver' in window && counters.length) {
  const co = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } });
  }, { threshold: 0.6 });
  counters.forEach(c => co.observe(c));
}
