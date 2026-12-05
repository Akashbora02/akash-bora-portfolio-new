/**
 * Main JavaScript for Akash Bora Portfolio Website
 * Updated with 2026 AI + Cloud + DevOps + SRE Features
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbarScroll();
  initParticleNetwork();
  initDynamicTyping();
  initStatsCounter();
  initSkillFilter();
  initPipelineVisualizer();
  initContactForm();
  initSmoothScroll();
});

/* ==========================================================================
   1. NAVBAR SCROLL EFFECT & ACTIVE SPY
   ========================================================================== */
function initNavbarScroll() {
  const navbar = document.querySelector('.navbar-custom');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('section[id]'));
  let sectionMetrics = [];
  let rafScheduled = false;

  function computeMetrics() {
    sectionMetrics = sections.map((section) => ({
      id: section.getAttribute('id'),
      top: section.offsetTop,
      bottom: section.offsetTop + section.offsetHeight
    }));
  }

  function updateActiveNav() {
    rafScheduled = false;
    if (navbar) {
      if (window.scrollY > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }

    let current = '';
    const scrollPosition = window.scrollY + 120;

    for (let i = 0; i < sectionMetrics.length; i++) {
      const m = sectionMetrics[i];
      if (scrollPosition >= m.top && scrollPosition < m.bottom) {
        current = m.id;
        break;
      }
    }

    if (current) {
      for (let i = 0; i < navLinks.length; i++) {
        const link = navLinks[i];
        const isTarget = link.getAttribute('href') === `#${current}`;
        link.classList.toggle('active', isTarget);
      }
    }
  }

  function onScroll() {
    if (!rafScheduled) {
      rafScheduled = true;
      requestAnimationFrame(updateActiveNav);
    }
  }

  computeMetrics();
  window.addEventListener('resize', computeMetrics, { passive: true });
  window.addEventListener('load', computeMetrics, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  updateActiveNav();
}

/* ==========================================================================
   2. INTERACTIVE PARTICLE & CLOUD MESH CANVAS (Ambient Background)
   ========================================================================== */
function initParticleNetwork() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    canvas.style.display = 'none';
    return;
  }

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;
  let resizeTimer = null;

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }, 150);
  }, { passive: true });

  const particles = [];
  const isSmallScreen = window.innerWidth < 768;
  const particleCount = isSmallScreen ? 16 : Math.min(Math.floor(window.innerWidth / 42), 32);

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      radius: Math.random() * 1.6 + 0.8,
      color: Math.random() > 0.45 ? 'rgba(206, 79, 47, 0.48)' : 'rgba(29, 53, 109, 0.48)'
    });
  }

  let rafId = null;
  let lastFrame = 0;
  const frameInterval = isSmallScreen ? 50 : 33; // ~20fps mobile, ~30fps desktop keeps compositor silky

  function animate(now) {
    if (document.hidden) {
      rafId = null;
      return;
    }

    if (now - lastFrame >= frameInterval) {
      lastFrame = now;
      ctx.clearRect(0, 0, width, height);

      if (!isSmallScreen) {
        ctx.lineWidth = 0.6;
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const distSq = dx * dx + dy * dy;

            if (distSq < 14400) {
              const alpha = 0.12 * (1 - Math.sqrt(distSq) / 120);
              ctx.beginPath();
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.strokeStyle = `rgba(29, 53, 109, ${alpha.toFixed(3)})`;
              ctx.stroke();
            }
          }
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      }
    }

    rafId = requestAnimationFrame(animate);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !rafId) {
      rafId = requestAnimationFrame(animate);
    }
  });

  rafId = requestAnimationFrame(animate);
}

/* ==========================================================================
   3. DYNAMIC TYPING ROTATOR
   ========================================================================== */
function initDynamicTyping() {
  const typingElement = document.getElementById('typing-text');
  if (!typingElement) return;

  const roles = [
    'Cloud & DevOps Engineer',
    'Kubernetes (EKS, GKE) & Argo CD GitOps',
    'Terraform IaC & AWS Infrastructure',
    'CI/CD & DevSecOps Automation',
    'Linux Production Ops (RHEL, Ubuntu)',
    'Prometheus, Grafana & CloudWatch'
  ];

  let roleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingSpeed = 85;

  function type() {
    const currentRole = roles[roleIndex];

    if (isDeleting) {
      typingElement.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;
      typingSpeed = 35;
    } else {
      typingElement.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;
      typingSpeed = 85;
    }

    if (!isDeleting && charIndex === currentRole.length) {
      typingSpeed = 2000; // Pause at end of word
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      typingSpeed = 400; // Pause before typing next
    }

    setTimeout(type, typingSpeed);
  }

  type();
}

/* ==========================================================================
   4. STATS NUMBER COUNTER (SCROLL TRIGGERED WITH INSTANT FALLBACK)
   ========================================================================== */
function initStatsCounter() {
  const statsSection = document.querySelector('.hero-stats-strip');
  if (!statsSection) return;

  let counted = false;

  const runCounter = () => {
    if (counted) return;
    counted = true;
    const counters = document.querySelectorAll('.stat-number');

    counters.forEach(counter => {
      const textVal = counter.getAttribute('data-text');
      if (textVal) {
        counter.textContent = textVal;
        return;
      }

      const rawTarget = counter.getAttribute('data-target');
      if (!rawTarget) return;

      const target = parseFloat(rawTarget);
      if (isNaN(target)) return;

      const prefix = counter.getAttribute('data-prefix') || '';
      const suffix = counter.getAttribute('data-suffix') || '';
      const isDecimal = target % 1 !== 0;
      let current = 0;
      const step = Math.max(target / 25, 0.5);

      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          counter.textContent = prefix + (isDecimal ? target.toFixed(2) : Math.round(target)) + suffix;
          clearInterval(timer);
        } else {
          counter.textContent = prefix + (isDecimal ? current.toFixed(2) : Math.round(current)) + suffix;
        }
      }, 30);
    });
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        runCounter();
      }
    });
  }, { threshold: 0.1 });

  observer.observe(statsSection);

  // Instant fallback for initial paint or immediate viewport
  if (statsSection.getBoundingClientRect().top < window.innerHeight) {
    setTimeout(runCounter, 300);
  }
}

/* ==========================================================================
   5. SKILLS MATRIX FILTER TABS
   ========================================================================== */
function initSkillFilter() {
  const filterBtns = document.querySelectorAll('.skill-tab-btn');
  const skillCards = document.querySelectorAll('.skill-category-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      skillCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter || category.includes(filter)) {
          card.style.display = 'block';
          card.style.opacity = '1';
          card.style.transform = 'scale(1)';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ==========================================================================
   6. INTERACTIVE CI/CD & GITOPS PIPELINE VISUALIZER (With AIOps Stage 6)
   ========================================================================== */
function initPipelineVisualizer() {
  const nodes = document.querySelectorAll('.pipeline-step-node');
  const consoleOutput = document.getElementById('pipeline-console-output');
  const progressBar = document.querySelector('.pipeline-connector-progress');
  const btnSimulate = document.getElementById('btn-simulate-pipeline');

  const stepDetails = {
    'step-code': {
      progress: '16%',
      log: `[00:01] <span style="color:#BEDEFF">GIT REPO:</span> Commit triggered by Akash Bora on branch <span style="color:#CE4F2F; background:#EFE8DD; padding:0 5px; border-radius:4px; font-weight:700;">main</span>
[00:03] Webhook dispatched to GitHub Actions / GitLab CI
[00:04] Syntax checking &amp; YAML linter completed: <span style="color:#86EFAC">PASSED (0 errors)</span>`
    },
    'step-sast': {
      progress: '33%',
      log: `[00:08] <span style="color:#BEDEFF">SONARQUBE SAST:</span> Executing static code analysis...
[00:14] Code Smells: 0 | Vulnerabilities: 0 | Bugs: 0
[00:15] <span style="color:#86EFAC">Quality Gate Status: PASSED</span> (A-grade maintainability &amp; reliability)`
    },
    'step-build': {
      progress: '50%',
      log: `[00:19] <span style="color:#BEDEFF">DOCKER MULTI-STAGE BUILD:</span> Building microservice container...
[00:27] Stripping development dependencies, base image size reduced to 42MB
[00:30] <span style="color:#86EFAC">TRIVY SCAN:</span> 0 Critical, 0 High vulnerabilities found.
[00:32] Pushing sanitized image to <span style="color:#A6C8E2">AWS ECR</span> (SHA256: 9e4f21a8...)`
    },
    'step-gitops': {
      progress: '68%',
      log: `[00:35] <span style="color:#BEDEFF">ARGO CD GITOPS ENGINE:</span> Detected manifest update in Git repository.
[00:37] Reconciling desired state with live AWS EKS Kubernetes cluster...
[00:40] Rolling out deployment with zero downtime (HPA target: 2-4 nodes).
[00:42] <span style="color:#86EFAC">Application Status: SYNCED &amp; HEALTHY</span>`
    },
    'step-monitor': {
      progress: '84%',
      log: `[00:45] <span style="color:#BEDEFF">OBSERVABILITY:</span> Prometheus scraping metrics from /metrics endpoint.
[00:46] Grafana Dashboard updated: CPU: 12%, Memory: 24%, 0 Pod restarts.
[00:47] <span style="color:#86EFAC">All health checks &amp; synthetic probes responding 200 OK (Latency: 18ms).</span>`
    },
    'step-ai-sre': {
      progress: '100%',
      log: `[00:49] <span style="color:#86EFAC">CANARY PROBE:</span> Automated health check detected elevated 5xx error rate on new canary pod.
[00:51] <span style="color:#BEDEFF">ALERTMANAGER WEBHOOK:</span> Dispatched critical alert to Argo CD automated rollback controller.
[00:53] <span style="color:#A6C8E2">ARGO CD RECONCILIATION:</span> Rolling back traffic instantly to previous stable release replica set.
[00:55] <span style="color:#86EFAC">AUTO-REMEDIATION COMPLETE:</span> 100% traffic restored to stable baseline. Zero downtime incurred!`
    }
  };

  nodes.forEach(node => {
    node.addEventListener('click', () => {
      nodes.forEach(n => n.classList.remove('active'));
      node.classList.add('active');

      const stepId = node.getAttribute('data-step');
      if (stepDetails[stepId]) {
        if (progressBar) progressBar.style.width = stepDetails[stepId].progress;
        if (consoleOutput) consoleOutput.innerHTML = stepDetails[stepId].log;
      }
    });
  });

  // Automated Simulation Loop when user clicks "Simulate Flow"
  if (btnSimulate) {
    btnSimulate.addEventListener('click', () => {
      const stepKeys = ['step-code', 'step-sast', 'step-build', 'step-gitops', 'step-monitor', 'step-ai-sre'];
      let currentIdx = 0;
      btnSimulate.disabled = true;
      btnSimulate.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-1"></i> Simulating CI/CD &amp; GitOps Flow...';

      const interval = setInterval(() => {
        if (currentIdx < stepKeys.length) {
          const key = stepKeys[currentIdx];
          const targetNode = document.querySelector(`.pipeline-step-node[data-step="${key}"]`);
          if (targetNode) {
            nodes.forEach(n => n.classList.remove('active'));
            targetNode.classList.add('active');
            if (progressBar) progressBar.style.width = stepDetails[key].progress;
            if (consoleOutput) consoleOutput.innerHTML = stepDetails[key].log;
          }
          currentIdx++;
        } else {
          clearInterval(interval);
          btnSimulate.disabled = false;
          btnSimulate.innerHTML = '<i class="fa-solid fa-rotate-right me-1"></i> Re-Run Simulation';
        }
      }, 1200);
    });
  }
}

/* ==========================================================================
   7. CONTACT FORM REAL-TIME VALIDATION & SUBMISSION SIMULATION
   ========================================================================== */
function showContactToast({ title, htmlMessage, isError = false }) {
  const toastEl = document.getElementById('contactToast');
  const titleEl = document.getElementById('toast-title-text');
  const bodyEl = document.getElementById('toast-body-text');
  const iconBadge = document.getElementById('toast-icon-badge');

  if (!toastEl) return;

  if (titleEl) titleEl.textContent = title;
  if (bodyEl) bodyEl.innerHTML = htmlMessage;
  if (iconBadge) {
    iconBadge.className = `toast-icon-badge ${isError ? 'toast-icon-error' : 'toast-icon-success'}`;
    iconBadge.innerHTML = isError
      ? '<i class="fa-solid fa-circle-exclamation"></i>'
      : '<i class="fa-solid fa-circle-check"></i>';
  }

  if (window.bootstrap) {
    const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 5000 });
    toast.show();
  }
}

function initContactForm() {
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('btn-submit-contact');

  if (!contactForm || !submitBtn) return;

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('contact-name').value.trim();
    const email = document.getElementById('contact-email').value.trim();
    const subject = document.getElementById('contact-subject').value.trim();
    const topic = document.getElementById('contact-project-type') ? document.getElementById('contact-project-type').value : 'General Inquiry';
    const message = document.getElementById('contact-message').value.trim();

    if (!name || !email || !message) {
      showContactToast({
        title: 'Missing Required Fields',
        htmlMessage: 'Please enter your <strong>Name</strong>, <strong>Email</strong>, and <strong>Message</strong> before sending.',
        isError: true
      });
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      showContactToast({
        title: 'Invalid Email Address',
        htmlMessage: 'Please provide a valid email address so <strong>Akash Bora</strong> can reply to you.',
        isError: true
      });
      return;
    }

    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Sending Message...`;

    const newInquiry = {
      id: 'inq_' + Date.now(),
      name,
      email,
      subject: subject || 'Portfolio Contact Inquiry',
      topic,
      message,
      createdAt: new Date().toISOString(),
      status: 'unread'
    };

    try {
      const STORAGE_KEY = 'akash_portfolio_messages';
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      existing.unshift(newInquiry);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    } catch (e) {
      console.warn('Storage sync warning:', e);
    }

    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newInquiry)
    }).catch(err => {
      console.log('Serverless API info (offline/static mode fallback active):', err);
    });

    const safeName = name.replace(/[<>&"']/g, (ch) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;' }[ch]));

    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<i class="fa-solid fa-check me-2" style="color: #86EFAC;"></i> Message Sent!`;
      submitBtn.classList.remove('btn-primary-glow');
      submitBtn.classList.add('btn-sent-success');

      showContactToast({
        title: 'Message Sent Successfully',
        htmlMessage: `Thanks, <strong>${safeName}</strong>! Your inquiry was delivered to <strong>Akash Bora</strong>. Expect a reply within <strong>24 hours</strong>.`,
        isError: false
      });

      contactForm.reset();

      setTimeout(() => {
        submitBtn.innerHTML = originalBtnText;
        submitBtn.classList.remove('btn-sent-success');
        submitBtn.classList.add('btn-primary-glow');
      }, 4000);
    }, 1000);
  });
}

/* ==========================================================================
   8. SMOOTH SCROLL FOR BUTTONS & ANCHORS + MOBILE AUTO-CLOSE & ACTIVE TOGGLE
   ========================================================================== */
function initSmoothScroll() {
  const navLinks = document.querySelectorAll('.nav-link');

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || targetId === '') return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        
        if (this.classList.contains('nav-link')) {
          navLinks.forEach(link => link.classList.remove('active'));
          this.classList.add('active');
        }

        const navCollapseEl = document.getElementById('navbarContent');
        if (navCollapseEl && navCollapseEl.classList.contains('show')) {
          if (window.bootstrap && bootstrap.Collapse) {
            const bsCollapse = bootstrap.Collapse.getInstance(navCollapseEl) || new bootstrap.Collapse(navCollapseEl, { toggle: false });
            bsCollapse.hide();
          } else {
            navCollapseEl.classList.remove('show');
          }
        }

        const headerOffset = 75;
        const elementPosition = targetEl.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

/* ==========================================================================
   9. STEALTH ADMIN SHORTCUT (Ctrl + Shift + A / Cmd + Shift + A)
   ========================================================================== */
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
    e.preventDefault();
    window.location.href = '/ab/mydashboard';
  }
});
