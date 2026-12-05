/**
 * Framer Motion (Motion v11 DOM Engine) UI/UX & Scroll Animation Choreography
 * Continuous scroll-linked effects (progress bar, timeline draw, hero portrait parallax),
 * viewport-triggered directional entrances with safety visibility catch-up,
 * and tactile spring hover/press micro-interactions.
 */

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

async function initFramerMotion() {
  if (prefersReducedMotion) return;

  try {
    const { animate, inView, stagger, scroll } = await import(
      'https://cdn.jsdelivr.net/npm/motion@11.15.0/+esm'
    );

    const springSmooth = { type: 'spring', stiffness: 240, damping: 24 };
    const springSnappy = { type: 'spring', stiffness: 420, damping: 26 };

    // 1. Top Scroll Progress Bar
    const progressBar = document.getElementById('scroll-progress-bar');
    if (progressBar) {
      scroll(animate(progressBar, { scaleX: [0, 1] }, { ease: 'linear' }));
    }

    // 2. Experience Timeline Vertical Draw on Scroll
    const timelineContainer = document.querySelector('#experience .timeline-container');
    const timelineProgress = document.getElementById('timeline-scroll-progress');
    if (timelineContainer && timelineProgress) {
      scroll(
        animate(timelineProgress, { scaleY: [0.12, 1] }, { ease: 'linear' }),
        { target: timelineContainer, offset: ['start 80%', 'end 65%'] }
      );
    }

    // 3. Hero Subtle Portrait Parallax on Scroll
    const heroSection = document.getElementById('hero');
    const portraitBackdrop = document.querySelector('.hero-portrait-backdrop');
    const portraitChips = document.querySelectorAll('.hero-portrait-chip');
    if (heroSection && portraitBackdrop) {
      scroll(
        animate(portraitBackdrop, { y: [0, -26], x: [0, 8] }, { ease: 'linear' }),
        { target: heroSection, offset: ['start start', 'end start'] }
      );
    }
    if (heroSection && portraitChips.length) {
      portraitChips.forEach((chip, idx) => {
        scroll(
          animate(chip, { y: [0, idx === 0 ? -18 : -28] }, { ease: 'linear' }),
          { target: heroSection, offset: ['start start', 'end start'] }
        );
      });
    }

    // 4. Hero Immediate Above-the-Fold Entrance
    const heroLeftItems = document.querySelectorAll(
      '#hero .hero-status-badge, #hero .hero-title, #hero .hero-typing-box, #hero .hero-subtitle, #hero .hero-social-links'
    );
    if (heroLeftItems.length) {
      animate(
        heroLeftItems,
        { opacity: [0.65, 1], y: [14, 0] },
        { duration: 0.42, delay: stagger(0.05), ease: [0.16, 1, 0.3, 1] }
      );
    }

    const heroHighlights = document.querySelectorAll('#hero .hero-highlight-point');
    if (heroHighlights.length) {
      animate(
        heroHighlights,
        { opacity: [0.7, 1], x: [-16, 0] },
        { duration: 0.42, delay: stagger(0.06, { startDelay: 0.08 }), ease: [0.16, 1, 0.3, 1] }
      );
    }

    const heroPortraitFrame = document.querySelector('#hero .hero-portrait-frame');
    if (heroPortraitFrame) {
      animate(
        heroPortraitFrame,
        { scale: [0.95, 1], y: [18, 0] },
        { ...springSmooth, delay: 0.06 }
      );
    }

    if (portraitChips.length) {
      animate(
        portraitChips,
        { scale: [0.88, 1], y: [14, 0] },
        { ...springSnappy, delay: stagger(0.1, { startDelay: 0.22 }) }
      );
    }

    const heroStats = document.querySelector('#hero .hero-stats-strip');
    if (heroStats) {
      animate(heroStats, { y: [16, 0] }, { ...springSmooth, delay: 0.14 });
    }

    // Track scroll-animated nodes so fast jumps/hashes never stay unrevealed
    const revealRegistry = [];

    function registerScrollReveal(elements, keyframes, transitionOpts = {}, triggerOptions = {}) {
      const list = Array.from(elements || []).filter(Boolean);
      if (!list.length) return;

      const entry = {
        elements: list,
        revealed: false,
        play() {
          if (this.revealed) return;
          this.revealed = true;
          animate(list, keyframes, transitionOpts);
        }
      };

      // Pre-prepare elements currently below the fold cleanly
      list.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.96) {
          el.style.opacity = '0';
          el.style.willChange = 'transform, opacity';
        } else {
          entry.revealed = true;
        }
      });

      if (entry.revealed) return;
      revealRegistry.push(entry);

      const triggerEl = triggerOptions.container || list[0];
      inView(
        triggerEl,
        () => {
          entry.play();
        },
        { amount: triggerOptions.amount ?? 0.08, margin: '0px 0px -40px 0px' }
      );
    }

    // 5. Scroll-Triggered Directional Choreography Across All Sections
    document.querySelectorAll('.section-header').forEach((header) => {
      registerScrollReveal(
        [header],
        { opacity: [0, 1], y: [28, 0] },
        { duration: 0.55, ease: [0.16, 1, 0.3, 1] }
      );
    });

    // About Section: Identity from left, Pillars stagger upward
    const aboutCard = document.querySelector('#about .glass-card');
    if (aboutCard) {
      registerScrollReveal(
        [aboutCard],
        { opacity: [0, 1], x: [-30, 0], scale: [0.98, 1] },
        { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
      );
    }
    registerScrollReveal(
      document.querySelectorAll('#about .pillar-card'),
      { opacity: [0, 1], y: [30, 0], scale: [0.96, 1] },
      { duration: 0.55, delay: stagger(0.08), ease: [0.16, 1, 0.3, 1] },
      { container: document.querySelector('#about .col-lg-7') }
    );

    // Skills Section: Cards pop in staggered grid
    registerScrollReveal(
      document.querySelectorAll('#skills .skill-category-card'),
      { opacity: [0, 1], y: [32, 0], scale: [0.95, 1] },
      { duration: 0.52, delay: stagger(0.07), ease: [0.16, 1, 0.3, 1] },
      { container: document.querySelector('#skills .skill-card-grid'), amount: 0.05 }
    );

    // Pipeline & Cloud Shell Section
    const pipelineCard = document.querySelector('#pipeline .pipeline-visualizer-card');
    if (pipelineCard) {
      registerScrollReveal(
        [pipelineCard],
        { opacity: [0, 1], y: [30, 0], scale: [0.98, 1] },
        { duration: 0.55, ease: [0.16, 1, 0.3, 1] }
      );
    }
    registerScrollReveal(
      document.querySelectorAll('#pipeline .pipeline-step-node'),
      { opacity: [0, 1], y: [18, 0], scale: [0.94, 1] },
      { duration: 0.45, delay: stagger(0.07), ease: [0.16, 1, 0.3, 1] },
      { container: document.querySelector('#pipeline .pipeline-steps-wrapper') }
    );
    const pipelineShell = document.querySelector('#pipeline .terminal-window');
    if (pipelineShell) {
      registerScrollReveal(
        [pipelineShell],
        { opacity: [0, 1], y: [28, 0] },
        { duration: 0.55, ease: [0.16, 1, 0.3, 1] }
      );
    }

    // Experience Timeline Items slide smoothly from left
    document.querySelectorAll('#experience .timeline-item').forEach((item, idx) => {
      registerScrollReveal(
        [item],
        { opacity: [0, 1], x: [-34, 0] },
        { duration: 0.55, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }
      );
    });

    // Projects Cards stagger up with crisp lift
    registerScrollReveal(
      document.querySelectorAll('#projects .project-card'),
      { opacity: [0, 1], y: [36, 0], scale: [0.96, 1] },
      { duration: 0.58, delay: stagger(0.1), ease: [0.16, 1, 0.3, 1] },
      { container: document.querySelector('#projects .row'), amount: 0.05 }
    );

    // Certifications, Education & FAQ
    const certCard = document.querySelector('#certifications .cert-card');
    if (certCard) {
      registerScrollReveal(
        [certCard],
        { opacity: [0, 1], x: [-28, 0] },
        { duration: 0.55, ease: [0.16, 1, 0.3, 1] }
      );
    }
    registerScrollReveal(
      document.querySelectorAll('#certifications .edu-card'),
      { opacity: [0, 1], x: [28, 0] },
      { duration: 0.55, delay: stagger(0.1), ease: [0.16, 1, 0.3, 1] }
    );
    registerScrollReveal(
      document.querySelectorAll('#engineeringFaq .accordion-item'),
      { opacity: [0, 1], y: [18, 0] },
      { duration: 0.45, delay: stagger(0.08), ease: [0.16, 1, 0.3, 1] },
      { container: document.getElementById('engineeringFaq') }
    );

    // Recruiter CTA Section
    const ctaBanner = document.querySelector('#hire-cta .cta-recruiter-banner');
    if (ctaBanner) {
      registerScrollReveal(
        [ctaBanner],
        { opacity: [0, 1], y: [30, 0], scale: [0.96, 1] },
        { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
      );
    }
    registerScrollReveal(
      document.querySelectorAll('#hire-cta .cta-cap-chip'),
      { opacity: [0, 1], y: [12, 0], scale: [0.92, 1] },
      { duration: 0.4, delay: stagger(0.06, { startDelay: 0.15 }), ease: [0.16, 1, 0.3, 1] },
      { container: document.querySelector('#hire-cta .cta-capability-strip') }
    );

    // Contact Cards
    const contactLeft = document.querySelector('#contact .contact-info-card');
    const contactRight = document.querySelector('#contact .contact-form-card');
    if (contactLeft) {
      registerScrollReveal(
        [contactLeft],
        { opacity: [0, 1], x: [-26, 0] },
        { duration: 0.55, ease: [0.16, 1, 0.3, 1] }
      );
    }
    if (contactRight) {
      registerScrollReveal(
        [contactRight],
        { opacity: [0, 1], x: [26, 0] },
        { duration: 0.55, ease: [0.16, 1, 0.3, 1] }
      );
    }

    // Safety scroll listener: immediately reveal any item that has entered/passed viewport (e.g. fast scroll or anchor jump)
    const flushVisibleReveals = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      revealRegistry.forEach((entry) => {
        if (entry.revealed) return;
        const hit = entry.elements.some((el) => el.getBoundingClientRect().top < vh * 0.94);
        if (hit) entry.play();
      });
    };
    window.addEventListener('scroll', flushVisibleReveals, { passive: true });
    window.addEventListener('hashchange', () => setTimeout(flushVisibleReveals, 80));

    // 6. Tactile Spring Hover & Press Micro-Interactions
    const interactiveTargets = document.querySelectorAll(
      '.motion-btn, .btn-project-modal, .btn-about-action, .social-icon-btn, .footer-social-btn, .cta-cap-chip, .hero-portrait-chip'
    );

    interactiveTargets.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        animate(el, { scale: 1.03, y: -2 }, springSnappy);
      });
      el.addEventListener('mouseleave', () => {
        animate(el, { scale: 1, y: 0 }, springSnappy);
      });
      el.addEventListener('pointerdown', () => {
        animate(el, { scale: 0.96 }, { duration: 0.1 });
      });
      el.addEventListener('pointerup', () => {
        animate(el, { scale: 1.02 }, springSnappy);
      });
    });

    // 7. Skill Filter Tab Animation Hook
    document.querySelectorAll('.skill-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const visibleCards = Array.from(
          document.querySelectorAll('.skill-category-card')
        ).filter((card) => card.style.display !== 'none');

        if (visibleCards.length) {
          visibleCards.forEach((c) => {
            c.style.opacity = '1';
          });
          animate(
            visibleCards,
            { opacity: [0.4, 1], scale: [0.96, 1], y: [12, 0] },
            { duration: 0.35, delay: stagger(0.04), ease: [0.16, 1, 0.3, 1] }
          );
        }
      });
    });
  } catch (err) {
    document.querySelectorAll('[style*="opacity"]').forEach((el) => {
      el.style.opacity = '1';
    });
    console.warn('Motion animation fallback active:', err);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFramerMotion);
} else {
  initFramerMotion();
}
