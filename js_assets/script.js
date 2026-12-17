/* ============================================================
   MDK Motsuenyane — js_assets/script.js
   Shared across index.html, projects.html, about.html, experience.html, contact.html
   Full mobile + desktop support
   ============================================================ */

/* ============================================================
   0. PAGE LOADER (runs immediately, before DOMContentLoaded)
   ============================================================ */
(function initPageLoader() {
  if (document.getElementById('pageLoader')) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const loader = document.createElement('div');
  loader.id = 'pageLoader';
  loader.className = 'page-loader';
  loader.setAttribute('aria-hidden', 'true');
  loader.innerHTML = `
    <div class="loader-inner">
      <img class="loader-logo" src="_images/logo.png" alt="MDK Logo">
      <div class="loader-bar">
        <span class="loader-bar-fill"></span>
      </div>
    </div>
  `;

  document.documentElement.appendChild(loader);

  const finish = () => {
    loader.classList.add('is-done');
    setTimeout(() => loader.remove(), reducedMotion ? 0 : 550);
  };

  if (reducedMotion) {
    finish();
    return;
  }

  const timeout = setTimeout(finish, 1800);
  window.addEventListener('load', () => {
    clearTimeout(timeout);
    setTimeout(finish, 350);
  });
})();

/* ============================================================
   MAIN SITE SCRIPTS
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* ---------- 1. Scroll Progress Bar ---------- */
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.appendChild(progressBar);

  const updateProgress = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = pct + '%';
  };

  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  /* ---------- 2. Scroll-direction Hide/Show Header (mobile) ---------- */
  const header = document.querySelector('header');
  let lastScrollY = window.scrollY;

  if (header) {
    window.addEventListener('scroll', () => {
      const currentY = window.scrollY;
      if (!isTouch) {
        header.classList.remove('header-hidden');
        return;
      }
      if (currentY > lastScrollY && currentY > 80) {
        header.classList.add('header-hidden');
      } else {
        header.classList.remove('header-hidden');
      }
      lastScrollY = currentY;
    }, { passive: true });
  }

  /* ---------- 3. Mobile Navigation Toggle + Backdrop + Swipe ---------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    const backdrop = document.createElement('div');
    backdrop.className = 'nav-backdrop';
    document.body.appendChild(backdrop);

    const closeMenu = () => {
      navLinks.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      document.body.classList.remove('nav-open');
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      backdrop.classList.toggle('is-open', isOpen);
      document.body.classList.toggle('nav-open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    backdrop.addEventListener('click', closeMenu);

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });

    // Swipe up/left on open menu to close it (touch)
    let touchStartX = 0;
    let touchStartY = 0;
    navLinks.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      touchStartX = t.clientX;
      touchStartY = t.clientY;
    }, { passive: true });

    navLinks.addEventListener('touchend', (e) => {
      if (!navLinks.classList.contains('is-open')) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;

      if (Math.abs(dx) > 60 && dx < 0) closeMenu();
      if (Math.abs(dy) > 60 && dy < 0) closeMenu();
    }, { passive: true });
  }

  /* ---------- 4. Dynamic Footer Year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 5. Auto-highlight Current Page in Nav ---------- */
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .nav-contact, .nav-contact-mobile').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath) {
      link.setAttribute('aria-current', 'page');
    } else if (link.hasAttribute('aria-current')) {
      link.removeAttribute('aria-current');
    }
  });

  /* ---------- 6. Scroll Reveal Animations ---------- */
  const autoRevealTargets = document.querySelectorAll(
    '.about-grid, .process-steps, .projects-grid, .projects-list, .card-grid, .stack-list, .stats-list, .experience-timeline, .stack-groups'
  );
  autoRevealTargets.forEach(el => el.classList.add('reveal-stagger'));

  document.querySelectorAll(
    '.about-hero, .about-lab, .about-bottom, .contact-top, .contact-social, .cta-band, .experience-hero, .experience-summary'
  ).forEach(el => el.classList.add('reveal'));

  const revealEls = document.querySelectorAll('.reveal, .reveal-stagger');

  if ('IntersectionObserver' in window && revealEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => observer.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------- 7. Card Cursor Glow + 3D Tilt (desktop) / Touch Glow (mobile) ---------- */
  const interactiveCards = document.querySelectorAll('.card, .project, .project-card');

  interactiveCards.forEach(card => {
    if (isTouch) {
      card.addEventListener('touchstart', (e) => {
        const rect = card.getBoundingClientRect();
        const t = e.touches[0];
        card.style.setProperty('--mx', `${t.clientX - rect.left}px`);
        card.style.setProperty('--my', `${t.clientY - rect.top}px`);
      }, { passive: true });
    } else {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);

        if (!reducedMotion && window.innerWidth > 960) {
          const centerX = rect.width / 2;
          const centerY = rect.height / 2;
          const rotateX = ((y - centerY) / centerY) * -2.5;
          const rotateY = ((x - centerX) / centerX) * 2.5;
          card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px)`;
        }
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    }
  });

  /* ---------- 8. Touch Ripple Feedback + Haptic ---------- */
  const rippleTargets = document.querySelectorAll(
    '.cta-button, .lab-btn, .social-button, .nav-links a, .oval-button'
  );

  rippleTargets.forEach(el => {
    el.addEventListener('pointerdown', (e) => {
      if (reducedMotion) return;
      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'tap-ripple';
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      el.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);

      if (isTouch && navigator.vibrate) {
        navigator.vibrate(8);
      }
    });
  });

  /* ---------- 9. Touch-friendly Stack Chips ---------- */
  const stackChips = document.querySelectorAll('.stack-list li');

  if (isTouch) {
    stackChips.forEach(chip => {
      chip.setAttribute('tabindex', '0');
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        const wasActive = chip.classList.contains('is-active');
        stackChips.forEach(c => c.classList.remove('is-active'));
        if (!wasActive) chip.classList.add('is-active');
      });
    });

    document.addEventListener('click', () => {
      stackChips.forEach(c => c.classList.remove('is-active'));
    });
  }

  /* ---------- 10. Pull-down Glow on Mobile ---------- */
  if (isTouch) {
    const topGlow = document.createElement('div');
    topGlow.className = 'pull-glow';
    document.body.appendChild(topGlow);

    let touchStartY = 0;
    window.addEventListener('touchstart', (e) => {
      if (window.scrollY === 0) {
        touchStartY = e.touches[0].clientY;
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (window.scrollY !== 0) {
        topGlow.style.opacity = '0';
        return;
      }
      const dy = e.touches[0].clientY - touchStartY;
      if (dy > 0 && dy < 160) {
        topGlow.style.opacity = String(Math.min(dy / 120, 1));
      }
    }, { passive: true });

    window.addEventListener('touchend', () => {
      topGlow.style.opacity = '0';
    }, { passive: true });
  }

  /* ---------- 11. Animated Number Counters on Stats ---------- */
  const statValues = document.querySelectorAll('.stat dd');

  const animateCount = (el) => {
    const text = el.textContent.trim();

    // Year range like "Since 2025" — animate from 1965 to 2025
    const yearMatch = text.match(/(19\d{2}|20\d{2})/);
    if (yearMatch && text.toLowerCase().includes('since')) {
      const targetYear = parseInt(yearMatch[1], 10);
      const startYear = 1965;
      let current = startYear;

      el.classList.add('counting');

      const step = () => {
        el.textContent = `Since ${current}`;
        if (current < targetYear) {
          current++;
          setTimeout(step, 22);
        } else {
          el.textContent = `Since ${targetYear}`;
          el.classList.remove('counting');
        }
      };

      el.textContent = `Since ${startYear}`;
      setTimeout(step, 250);
      return;
    }

    // Standard numeric count (e.g. "9+ systems")
    const match = text.match(/(\d+)/);
    if (!match) return;

    const target = parseInt(match[1], 10);
    const suffix = text.replace(match[1], '');
    let current = 0;
    const duration = 900;
    const stepTime = Math.max(16, duration / target);

    el.classList.add('counting');

    const timer = setInterval(() => {
      current++;
      el.textContent = `${current}${suffix}`;
      if (current >= target) {
        clearInterval(timer);
        el.textContent = text;
        el.classList.remove('counting');
      }
    }, stepTime);
  };

  if ('IntersectionObserver' in window && !reducedMotion) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });

    statValues.forEach(el => counterObserver.observe(el));
  }

  /* ---------- 12. Home Hero Terminal Typing Effect ---------- */
  const heroRole = document.querySelector('.hero-role');
  if (heroRole && heroRole.textContent.includes('Software Developer')) {
    const fullText = '// SOFTWARE DEVELOPER';

    if (!reducedMotion) {
      heroRole.textContent = '';
      const textSpan = document.createElement('span');
      const cursor = document.createElement('span');
      cursor.className = 'cursor';
      heroRole.append(textSpan, cursor);

      let i = 0;
      const type = () => {
        if (i <= fullText.length) {
          textSpan.textContent = fullText.slice(0, i);
          i++;
          setTimeout(type, 55);
        }
      };
      setTimeout(type, 600);
    }
  }

  /* ---------- 13. About Page — Interactive SQL Sandbox ---------- */
  const tableBody = document.getElementById('projectTableBody');
  const sqlOutput = document.getElementById('sqlOutput');
  const rowCount = document.getElementById('rowCount');
  const dbStatus = document.getElementById('dbStatus');

  if (tableBody && sqlOutput) {
    const initialProjects = [
      { id: 1, name: 'iNdlela', stack: 'C# / ASP.NET / SQL', status: 'Shipped', featured: true },
      { id: 2, name: 'SecureIQ_Africa', stack: 'Python / NLP', status: 'Shipped', featured: true },
      { id: 3, name: 'NCOME', stack: 'ASP.NET Core / C# / SQL', status: 'Shipped', featured: false },
      { id: 4, name: 'SmartBank', stack: 'Java / MySQL', status: 'Shipped', featured: false }
    ];

    let projects = [...initialProjects];
    let nextId = 5;

    function renderTable(rows) {
      tableBody.innerHTML = '';
      if (rows.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="4" class="table-empty">No rows returned.</td></tr>';
      } else {
        rows.forEach(p => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>${p.id}</td>
            <td><strong>${p.name}</strong></td>
            <td>${p.stack}</td>
            <td><span class="status-pill ${p.featured ? 'pill-accent' : ''}">${p.status}</span></td>
          `;
          tableBody.appendChild(tr);
        });
      }
      if (rowCount) rowCount.textContent = `ROWS: ${rows.length}`;
    }

    function logSQL(message, className = 'c-accent') {
      sqlOutput.innerHTML = `<span class="${className}">${message}</span>`;
    }

    renderTable(projects);

    document.querySelectorAll('[data-sql]').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.sql;

        if (action === 'all') {
          renderTable(projects);
          logSQL(`> SELECT * FROM projects;\n-- ${projects.length} rows returned successfully.`);
          if (dbStatus) dbStatus.textContent = 'DB: ONLINE';
        }
        else if (action === 'featured') {
          const filtered = projects.filter(p => p.featured);
          renderTable(filtered);
          logSQL(`> SELECT * FROM projects WHERE featured = 1;\n-- ${filtered.length} featured rows.`);
        }
        else if (action === 'insert') {
          const newProj = {
            id: nextId++,
            name: 'Vehicle Rental',
            stack: 'Kotlin / Firebase',
            status: 'In Progress',
            featured: false
          };
          projects.push(newProj);
          renderTable(projects);
          logSQL(`> INSERT INTO projects (name, stack) VALUES ('Vehicle Rental', 'Kotlin / Firebase');\n-- 1 row inserted (id=${newProj.id}).`);
        }
        else if (action === 'reset') {
          projects = [...initialProjects];
          nextId = 5;
          renderTable(projects);
          logSQL('> TRUNCATE projects; RESET;\n-- Database restored to initial state.', 'c-warn');
        }
      });
    });
  }

  /* ---------- 14. Copy-to-Clipboard Toast ---------- */
  const toast = document.createElement('div');
  toast.className = 'copy-toast';
  document.body.appendChild(toast);

  document.querySelectorAll('[data-copy]').forEach(el => {
    el.addEventListener('click', async (e) => {
      e.preventDefault();
      const text = el.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
        toast.textContent = `Copied: ${text}`;
        toast.classList.add('is-visible');
        setTimeout(() => toast.classList.remove('is-visible'), 2000);
      } catch (err) {
        console.warn('Clipboard failed', err);
      }
    });
  });

  /* ---------- 15. Page Exit Transition (desktop only) ---------- */
  if (!reducedMotion && !isTouch) {
    document.querySelectorAll('a[href$=".html"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (!href || href.startsWith('http') || href.startsWith('#') || link.target === '_blank') return;

        e.preventDefault();
        document.body.style.opacity = '0';
        document.body.style.transition = 'opacity 0.25s ease';
        setTimeout(() => {
          window.location.href = href;
        }, 250);
      });
    });
  }

  /* ---------- 16. Keyboard Shortcuts (g + h/p/a/e/c) ---------- */
  let gPressed = false;
  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea')) return;

    if (e.key === 'g') {
      gPressed = true;
      setTimeout(() => { gPressed = false; }, 600);
      return;
    }

    if (gPressed) {
      const routes = {
        h: 'index.html',
        p: 'projects.html',
        a: 'about.html',
        e: 'experience.html',
        c: 'contact.html'
      };
      const dest = routes[e.key.toLowerCase()];
      if (dest) window.location.href = dest;
      gPressed = false;
    }
  });

  /* ---------- 17. Contact Form Validation, Loading State & Char Counter ---------- */
  const contactForm = document.getElementById('contactForm');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const messageInput = document.getElementById('message');
  const submitBtn = document.getElementById('submitBtn');
  const formStatus = document.getElementById('formStatus');
  const charCount = document.getElementById('charCount');

  if (contactForm) {
    // Character counter
    if (messageInput && charCount) {
      const updateCount = () => {
        charCount.textContent = `${messageInput.value.length} / 1000`;
      };
      messageInput.addEventListener('input', updateCount);
      updateCount();
    }

    // Live clear errors as user types
    [nameInput, emailInput, messageInput].forEach(input => {
      if (!input) return;
      input.addEventListener('input', () => {
        input.classList.remove('is-invalid');
        const errEl = document.getElementById(input.id + 'Error');
        if (errEl) errEl.textContent = '';
      });
    });

    contactForm.addEventListener('submit', (e) => {
      let valid = true;

      const setError = (input, errId, msg) => {
        valid = false;
        input.classList.add('is-invalid');
        const el = document.getElementById(errId);
        if (el) el.textContent = msg;
      };

      if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
        setError(nameInput, 'nameError', 'Please enter your name.');
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailInput.value.trim())) {
        setError(emailInput, 'emailError', 'Enter a valid email address.');
      }

      if (messageInput.value.trim().length < 10) {
        setError(messageInput, 'messageError', 'Message must be at least 10 characters.');
      }

      if (!valid) {
        e.preventDefault();
        if (formStatus) {
          formStatus.textContent = 'Please fix the highlighted fields.';
          formStatus.className = 'form-status is-error';
        }
        return;
      }

      // Show sending state
      if (submitBtn) {
        submitBtn.classList.add('is-loading');
        submitBtn.disabled = true;
      }
      if (formStatus) {
        formStatus.textContent = 'Sending your message...';
        formStatus.className = 'form-status is-sending';
      }
    });
  }

});