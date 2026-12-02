/**
 * Framer Motion (Motion v11 DOM Engine) UI/UX Animation Choreography
 * Smooth hardware-accelerated spring entrances, scroll reveals, progress bar,
 * and tactile button micro-interactions for Akash Bora Portfolio.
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

    const springSmooth = { type: 'spring', stiffness: 260, damping: 24 };
    const springSnappy = { type: 'spring', stiffness: 420, damping: 26 };

    // 1. Top Scroll Progress Indicator
    const progressBar = document.getElementById('scroll-progress-bar');
    if (progressBar) {
      scroll(
        animate(progressBar, { scaleX: [0, 1] }, { ease: 'linear' })
      );
    }

    // 2. Hero Entrance Choreography (keeps panels opaque so WebGL never bleeds through)
    const heroLeftItems = document.querySelectorAll(
      '#hero .hero-status-badge, #hero .hero-title, #hero .hero-typing-box, #hero .hero-subtitle, #hero .hero-social-links'
    );
    if (heroLeftItems.length) {
      animate(
        heroLeftItems,
        { opacity: [0.8, 1], y: [10, 0] },
        { duration: 0.35, delay: stagger(0.04), ease: [0.16, 1, 0.3, 1] }
      );
    }

    const heroHighlights = document.querySelectorAll('#hero .hero-highlight-point');
    if (heroHighlights.length) {
      animate(
        heroHighlights,
        { opacity: [0.8, 1], x: [-10, 0] },
        { duration: 0.35, delay: stagger(0.05, { startDelay: 0.08 }), ease: [0.16, 1, 0.3, 1] }
      );
    }

    const heroTerminal = document.querySelector('#hero .terminal-window');
    if (heroTerminal) {
      animate(
        heroTerminal,
        { x: [14, 0], scale: [0.985, 1] },
        { ...springSmooth, delay: 0.06 }
      );
    }

    const heroStats = document.querySelector('#hero .hero-stats-strip');
    if (heroStats) {
      animate(
        heroStats,
        { y: [12, 0] },
        { ...springSmooth, delay: 0.12 }
      );
    }

    // Helper: Scroll-triggered stagger reveal (never leaves elements stuck at opacity: 0)
    const observeRevealGroup = (containerSelector, itemSelector, options = {}) => {
      const container = document.querySelector(containerSelector);
      if (!container) return;
      const items = container.querySelectorAll(itemSelector);
      if (!items.length) return;

      inView(
        container,
        () => {
          animate(
            items,
            {
              opacity: [0.25, 1],
              y: [options.y ?? 20, 0],
              scale: [options.scale ?? 0.98, 1]
            },
            {
              duration: options.duration ?? 0.5,
              delay: stagger(options.staggerDelay ?? 0.06),
              ease: [0.16, 1, 0.3, 1]
            }
          );
        },
        { amount: 0.02 }
      );
    };

    // 3. Section Headers
    document.querySelectorAll('.section-header').forEach((header) => {
      inView(
        header,
        () => {
          animate(
            header,
            { opacity: [0.25, 1], y: [16, 0] },
            { duration: 0.45, ease: [0.16, 1, 0.3, 1] }
          );
        },
        { amount: 0.05 }
      );
    });

    // 4. Page Sections & Staggered Card Grids
    observeRevealGroup('#about', '.glass-card, .pillar-card', { staggerDelay: 0.08 });
    observeRevealGroup('#skills', '.skill-category-card', { staggerDelay: 0.06 });
    observeRevealGroup('#pipeline', '.pipeline-visualizer-card', { y: 20, duration: 0.55 });
    observeRevealGroup('#pipeline .pipeline-steps-wrapper', '.pipeline-step-node', {
      y: 14,
      staggerDelay: 0.06
    });
    observeRevealGroup('#experience', '.timeline-item', { y: 24, staggerDelay: 0.12 });
    observeRevealGroup('#projects', '.project-card', { y: 24, staggerDelay: 0.09 });
    observeRevealGroup('#certifications', '.cert-card, .edu-card', { staggerDelay: 0.09 });
    observeRevealGroup('#hire-cta', '.cta-recruiter-banner', { y: 26, scale: 0.98 });
    observeRevealGroup('#hire-cta .cta-capability-strip', '.cta-cap-chip', {
      y: 12,
      staggerDelay: 0.06
    });
    observeRevealGroup('#contact', '.contact-info-card, .contact-form-card', {
      staggerDelay: 0.1
    });

    // 5. Tactile Spring Hover & Press Micro-Interactions
    const interactiveTargets = document.querySelectorAll(
      '.motion-btn, .btn-project-modal, .btn-about-action, .social-icon-btn, .footer-social-btn, .cta-cap-chip'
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

    // 6. Skill Filter Tab Animation Hook
    document.querySelectorAll('.skill-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const visibleCards = Array.from(
          document.querySelectorAll('.skill-category-card')
        ).filter((card) => card.style.display !== 'none');

        if (visibleCards.length) {
          animate(
            visibleCards,
            { opacity: [0.4, 1], scale: [0.96, 1], y: [10, 0] },
            { duration: 0.35, delay: stagger(0.04), ease: [0.16, 1, 0.3, 1] }
          );
        }
      });
    });
  } catch (err) {
    // Graceful fallback: ensure no element stays invisible if CDN fails offline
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
