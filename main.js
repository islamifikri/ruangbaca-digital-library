/**
 * main.js
 * Public site bootstrap: nav, hero animation, scroll motion, init modules.
 *
 * The Three.js scene uses WebGL (with a graceful fallback if WebGL is
 * unavailable). The animation is disabled when the user has
 * prefers-reduced-motion enabled.
 */
(function (global) {
  'use strict';

  const RB = global.RuangBaca = global.RuangBaca || {};

  /* ---------- mobile nav ---------- */
  function initNav() {
    const toggle = document.querySelector('[data-action="nav-toggle"]');
    const menu = document.getElementById('nav-menu');
    if (!toggle || !menu) return;
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- scroll reveal ---------- */
  function initReveal() {
    const reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = document.querySelectorAll('[data-reveal]');
    if (reduced || !('IntersectionObserver' in global)) {
      targets.forEach(t => t.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    targets.forEach(t => io.observe(t));
  }

  /* ---------- header scroll state ---------- */
  function initHeaderScroll() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const onScroll = () => {
      if (global.scrollY > 12) header.classList.add('is-scrolled');
      else header.classList.remove('is-scrolled');
    };
    global.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- back-to-top ---------- */
  function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;
    const onScroll = () => {
      if (global.scrollY > 600) btn.classList.add('is-visible');
      else btn.classList.remove('is-visible');
    };
    global.addEventListener('scroll', onScroll, { passive: true });
    btn.addEventListener('click', () => {
      global.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- hero canvas animation (Three.js) ---------- */
  function initHero() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      canvas.style.display = 'none';
      return;
    }
    if (typeof THREE === 'undefined') {
      canvas.style.display = 'none';
      return;
    }

    let renderer = null;
    try {
      // Three.js r150+ uses WebGLRenderer by default.
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch (e) {
      console.warn('[RuangBaca] WebGL unavailable, hero animation disabled.');
      canvas.style.display = 'none';
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 6);

    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));

    // Floating "book spine" planes with the brand palette.
    const COLORS = [0x0F1B36, 0x8B865C, 0xD87355, 0xD3BBA3];
    const group = new THREE.Group();
    const planes = [];
    const COUNT = 14;

    for (let i = 0; i < COUNT; i++) {
      const w = 0.55 + Math.random() * 0.25;
      const h = 0.85 + Math.random() * 0.4;
      const geo = new THREE.PlaneGeometry(w, h);
      const mat = new THREE.MeshBasicMaterial({
        color: COLORS[i % COLORS.length],
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 4.5,
        (Math.random() - 0.5) * 3
      );
      mesh.rotation.set(
        (Math.random() - 0.5) * 0.6,
        (Math.random() - 0.5) * 0.6,
        (Math.random() - 0.5) * 1.2
      );
      mesh.userData = {
        floatSpeed: 0.2 + Math.random() * 0.4,
        floatPhase: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.15
      };
      planes.push(mesh);
      group.add(mesh);
    }
    scene.add(group);

    function resize() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    global.addEventListener('resize', resize);

    let scrollY = 0;
    global.addEventListener('scroll', () => { scrollY = global.scrollY; }, { passive: true });

    let mouseX = 0, mouseY = 0;
    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    });

    let running = true;
    const clock = new THREE.Clock();

    // Pause when canvas is off-screen to save battery.
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => { running = entry.isIntersecting; });
    }, { threshold: 0 });
    io.observe(canvas);

    function animate() {
      if (running) {
        const t = clock.getElapsedTime();
        const scrollFactor = Math.min(scrollY / 800, 1);

        planes.forEach((m) => {
          const ud = m.userData;
          m.position.y += Math.sin(t * ud.floatSpeed + ud.floatPhase) * 0.002;
          m.rotation.z += ud.rotSpeed * 0.002;
          m.rotation.y = ud.rotSpeed * t * 0.05 + mouseX * 0.3;
        });

        // Subtle parallax with scroll and mouse.
        group.rotation.x = scrollFactor * 0.3 + mouseY * 0.1;
        group.rotation.y = -scrollFactor * 0.4 + mouseX * 0.2;
        group.position.y = -scrollFactor * 1.2;

        camera.position.z = 6 + scrollFactor * 0.6;
        renderer.render(scene, camera);
      }
      global.requestAnimationFrame(animate);
    }
    animate();
  }

  /* ---------- year + hero stats ---------- */
  function initYear() {
    const el = document.getElementById('year');
    if (el) el.textContent = new Date().getFullYear();
  }

  function initHeroStats() {
    const el = document.getElementById('hero-stat-books');
    if (!el) return;
    const n = RB.Storage.getBooks().length;
    el.textContent = n + '+';
  }

  /* ---------- bootstrap ---------- */
  function init() {
    initNav();
    initHeaderScroll();
    initBackToTop();
    initYear();
    initHeroStats();
    initReveal();
    if (RB.Books && RB.Books.init) RB.Books.init();
    if (RB.Microblog && RB.Microblog.init) RB.Microblog.init();
    // Defer hero to next frame so the rest of the page is interactive first.
    global.requestAnimationFrame(initHero);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  RB.Main = { init };
})(window);
