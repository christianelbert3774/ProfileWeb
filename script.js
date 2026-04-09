/* ═══════════════════════════════════════════════════
   PORTFOLIO — script.js
═══════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── DOM REFS ─────────────────────────────────── */
  const html        = document.documentElement;
  const navbar      = document.getElementById('navbar');
  const progressBar = document.getElementById('progress-bar');
  const backToTop   = document.getElementById('back-to-top');
  const themeToggle = document.getElementById('themeToggle');
  const hamburger   = document.getElementById('hamburger');
  const mobileMenu  = document.getElementById('mobileMenu');
  const rotTrack    = document.getElementById('rotatingTrack');

  /* ── THEME TOGGLE ─────────────────────────────── */
  themeToggle.addEventListener('click', () => {
    html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
  });

  /* ── HAMBURGER MENU ───────────────────────────── */
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });

  window.closeMenu = function () {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
  };

  /* ── SMOOTH SCROLL (anchor links) ────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      closeMenu();
      target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ── SCROLL EVENTS ────────────────────────────── */
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const scrollY   = window.scrollY;
    const maxScroll = document.body.scrollHeight - window.innerHeight;

    // Progress bar
    progressBar.style.width = ((scrollY / maxScroll) * 100) + '%';

    // Navbar glass effect
    navbar.classList.toggle('scrolled', scrollY > 20);

    // Back to top button
    backToTop.classList.toggle('visible', scrollY > 500);

    // Active nav link
    highlightActiveNav(scrollY);

    lastScroll = scrollY;
  }, { passive: true });

  function highlightActiveNav(scrollY) {
    document.querySelectorAll('section[id]').forEach(section => {
      const top    = section.offsetTop - 100;
      const bottom = top + section.offsetHeight;
      const link   = document.querySelector(`.nav-links a[href="#${section.id}"]`);
      if (link) {
        link.classList.toggle('active', scrollY >= top && scrollY < bottom);
      }
    });
  }

  /* ── BACK TO TOP ──────────────────────────────── */
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ── SCROLL REVEAL ────────────────────────────── */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px',
  });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right')
    .forEach(el => revealObserver.observe(el));

  /* ── ROTATING TEXT ────────────────────────────── */
  if (rotTrack) {
    const items    = Array.from(rotTrack.querySelectorAll('span'));
    const total    = items.length;
    let   current  = 0;
    const itemH    = 24; // px — matches 1.5em line-height at 16px

    function rotateTo(index) {
      rotTrack.style.transition = 'transform .55s cubic-bezier(.4,0,.2,1)';
      rotTrack.style.transform  = `translateY(-${index * itemH}px)`;
    }

    setInterval(() => {
      current = (current + 1) % total;
      rotateTo(current);
    }, 2400);
  }

  /* ── PROJECT CARD — SUBTLE 3-D TILT ──────────── */
  document.querySelectorAll('.pcard').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x    = ((e.clientX - rect.left) / rect.width  - .5) * 5;
      const y    = ((e.clientY - rect.top)  / rect.height - .5) * -5;
      card.style.transform = `translateY(-4px) rotateX(${y}deg) rotateY(${x}deg)`;
      card.style.transition = 'none';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transition = 'all .3s ease';
      card.style.transform  = '';
    });
  });

  /* ── SKILL ITEMS — STAGGER ENTRY WHEN VISIBLE ── */
  (function setupSkillStagger() {
    const groups = document.querySelectorAll('.skill-group');
    const staggerObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const items = entry.target.querySelectorAll('.skill-item');
          items.forEach((item, i) => {
            item.style.opacity   = '0';
            item.style.transform = 'translateY(10px)';
            setTimeout(() => {
              item.style.transition = 'opacity .35s ease, transform .35s ease';
              item.style.opacity    = '1';
              item.style.transform  = 'none';
            }, i * 50);
          });
          staggerObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    groups.forEach(g => staggerObserver.observe(g));
  })();

})();