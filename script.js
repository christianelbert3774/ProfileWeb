/* ═══════════════════════════════════════════════════
   PORTFOLIO — script.js
═══════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── DOM REFS ─────────────────────────────────── */
  const html = document.documentElement;
  const navbar = document.getElementById('navbar');
  const progressBar = document.getElementById('progress-bar');
  const backToTop = document.getElementById('back-to-top');
  const themeToggle = document.getElementById('themeToggle');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const rotRole = document.getElementById('rotatingRole');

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
    const scrollY = window.scrollY;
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

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const id = entry.target.id;
      const link = document.querySelector(`.nav-links a[href="#${id}"]`);
      if (!link) return;

      if (entry.intersectionRatio >= 0.5) {
        document.querySelectorAll('.nav-links a.active')
          .forEach(a => a.classList.remove('active'));
        link.classList.add('active');
      }
    });
  }, {
    threshold: [0.5]
  });

  document.querySelectorAll('section[id]')
    .forEach(section => navObserver.observe(section));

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

  /* ── TYPEWRITER TEXT ───────────────────────────── */
  const rotTrack = document.getElementById('rotatingRole');

  if (rotTrack) {
    const roles = [
      'Full-Stack Web Developer',
      'Mobile Developer',
      'IT Enthusiast'
    ];

    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;

    function typeWriter() {
      const current = roles[roleIndex];

      if (!isDeleting) {
        rotTrack.textContent = current.slice(0, charIndex++);
        if (charIndex > current.length) {
          setTimeout(() => isDeleting = true, 500);
        }
      } else {
        rotTrack.textContent = current.slice(0, charIndex--);
        if (charIndex === 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
        }
      }

      const speed = isDeleting ? 60 : 90;
      setTimeout(typeWriter, speed);
    }

    typeWriter();
  }

  /* ── PROJECT CARD — SUBTLE 3-D TILT ──────────── */
  document.querySelectorAll('.pcard').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - .5) * 5;
      const y = ((e.clientY - rect.top) / rect.height - .5) * -5;
      card.style.transform = `translateY(-4px) rotateX(${y}deg) rotateY(${x}deg)`;
      card.style.transition = 'none';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transition = 'all .3s ease';
      card.style.transform = '';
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
            item.style.opacity = '0';
            item.style.transform = 'translateY(10px)';
            setTimeout(() => {
              item.style.transition = 'opacity .35s ease, transform .35s ease';
              item.style.opacity = '1';
              item.style.transform = 'none';
            }, i * 50);
          });
          staggerObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    groups.forEach(g => staggerObserver.observe(g));
  })();

  /* ── PROJECT DETAIL MODAL ──────────────────────── */
  const projectModal = document.getElementById('projectModal');
  const projectModalClose = document.getElementById('projectModalClose');
  const pmTitle = document.getElementById('pmTitle');
  const pmDesc = document.getElementById('pmDesc');
  const pmCategory = document.getElementById('pmCategory');
  const pmSourceBtn = document.getElementById('pmSourceBtn');
  const pmWebsiteBtn = document.getElementById('pmWebsiteBtn');
  const pmToast = document.getElementById('pmToast');
  const pmPlaceholder = document.getElementById('pmPlaceholder');
  const pmProjectImg = document.getElementById('pmProjectImg');
  let toastTimer = null;

  window.openProjectModal = function (btn) {
    const card = btn.closest('.pcard');
    if (!card) return;

    const name = card.dataset.projectName || 'Untitled Project';
    const desc = card.dataset.projectDesc || '';
    const category = card.dataset.projectCategory || 'Project';
    const source = card.dataset.projectSource || '#';
    const website = card.dataset.projectWebsite || '';
    const image = card.dataset.projectImage || '';
    const projectType = card.dataset.projectType || 'web';

    // Populate modal
    pmTitle.textContent = name;
    pmDesc.textContent = desc;
    pmCategory.textContent = category;
    pmSourceBtn.href = source;

    // Handle project image
    if (image && image.trim() !== '') {
      pmProjectImg.src = image;
      pmProjectImg.alt = name;
      pmProjectImg.style.display = 'block';
      pmPlaceholder.style.display = 'none';
    } else {
      pmProjectImg.style.display = 'none';
      pmPlaceholder.style.display = 'flex';
    }

    // Update button label & icon based on project type
    if (projectType === 'app-mobile') {
      pmWebsiteBtn.innerHTML = `
        <img src="icon/smartphone-call.png" alt="Mobile App" width="18" height="18" style="filter: brightness(0) invert(1);" />
        View Apps`;
    } else if (projectType === 'app-desktop') {
      pmWebsiteBtn.innerHTML = `
        <img src="icon/computer.png" alt="Desktop App" width="18" height="18" style="filter: brightness(0) invert(1);" />
        View Apps`;
    } else {
      pmWebsiteBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
        View Website`;
    }

    // Handle link button
    if (website && website.trim() !== '' && website.trim() !== '#') {
      // Has a valid link — normal behavior
      pmWebsiteBtn.href = website;
      pmWebsiteBtn.onclick = null;
    } else if (website.trim() === '#') {
      // Has "#" — still valid link
      pmWebsiteBtn.href = website;
      pmWebsiteBtn.onclick = null;
    } else {
      // No link — show toast
      pmWebsiteBtn.href = 'javascript:void(0)';
      pmWebsiteBtn.removeAttribute('target');
      pmWebsiteBtn.onclick = function (e) {
        e.preventDefault();
        showPmToast();
      };
    }

    // Show modal
    projectModal.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  function showPmToast() {
    if (toastTimer) clearTimeout(toastTimer);
    pmToast.classList.add('show');
    toastTimer = setTimeout(() => {
      pmToast.classList.remove('show');
    }, 3000);
  }

  function closeProjectModal() {
    projectModal.classList.remove('active');
    document.body.style.overflow = '';
    pmToast.classList.remove('show');
    if (toastTimer) clearTimeout(toastTimer);
  }

  projectModalClose.addEventListener('click', closeProjectModal);

  projectModal.addEventListener('click', (e) => {
    if (e.target === projectModal) closeProjectModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && projectModal.classList.contains('active')) {
      closeProjectModal();
    }
  });
  /* ── CERT IMAGE LIGHTBOX ──────────────────────────── */
  (function setupCertLightbox() {
    const lightbox = document.getElementById('certLightbox');
    const lightboxImg = document.getElementById('certLightboxImg');
    const lightboxClose = document.getElementById('certLightboxClose');
    if (!lightbox) return;

    document.querySelectorAll('.cert-img img').forEach(img => {
      img.addEventListener('click', () => {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
      });
    });

    function closeLightbox() {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
      lightboxImg.src = '';
    }

    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', e => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && lightbox.classList.contains('active')) closeLightbox();
    });
  })();
})();