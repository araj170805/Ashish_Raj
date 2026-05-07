/* ═══════════════════════════════════════════════════════
   CINEMATIC PORTFOLIO — script.js
═══════════════════════════════════════════════════════ */
gsap.registerPlugin(ScrollTrigger);

// ── LENIS SMOOTH SCROLL ──────────────────────────────
const lenis = new Lenis({
  duration: 1.4,
  easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
});
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(time => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
requestAnimationFrame(raf);

// ── LOADER ───────────────────────────────────────────
const loader = document.getElementById('loader');
lenis.stop();
document.documentElement.style.overflow = 'hidden';

gsap.fromTo('#loaderHello',
  { opacity: 0, y: 20 },
  { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', delay: 0.3 }
);

gsap.to(loader, {
  yPercent: -100,
  duration: 1,
  ease: 'power4.inOut',
  delay: 1.0,
  onComplete: () => {
    loader.style.display = 'none';
    document.documentElement.style.overflow = '';
    lenis.start();
    runHeroAnim();
    startQuoteRotation();
  }
});

// ── CUSTOM CURSOR ────────────────────────────────────
const dot  = document.getElementById('cursorDot');
const ring = document.getElementById('cursorRing');
let mx = 0, my = 0, rx = 0, ry = 0;

document.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  dot.style.left = mx + 'px';
  dot.style.top  = my + 'px';
});
(function trackRing() {
  rx += (mx - rx) * 0.1;
  ry += (my - ry) * 0.1;
  ring.style.left = rx + 'px';
  ring.style.top  = ry + 'px';
  requestAnimationFrame(trackRing);
})();
document.querySelectorAll('a,button,.work-card,.stack-card,.social-chip').forEach(el => {
  el.addEventListener('mouseenter', () => ring.classList.add('hovered'));
  el.addEventListener('mouseleave', () => ring.classList.remove('hovered'));
});

// ── SCROLL PROGRESS ──────────────────────────────────
const progressBar = document.getElementById('scrollProgress');
lenis.on('scroll', ({ progress }) => {
  progressBar.style.width = (progress * 100) + '%';
});

// ── NAVBAR ───────────────────────────────────────────
const nav = document.getElementById('nav');
ScrollTrigger.create({
  start: 'top -80',
  onEnter:     () => nav.classList.add('solid'),
  onLeaveBack: () => nav.classList.remove('solid'),
});

// ══════════════════════════════════════════════════════
//  CINEMATIC IRIS-WIPE THEME TRANSITION
// ══════════════════════════════════════════════════════
const themeCircle = document.getElementById('themeCircle');
let themeChanging = false;

function changeTheme(newTheme) {
  const current = document.documentElement.getAttribute('data-theme');
  if (current === newTheme || themeChanging) return;
  themeChanging = true;

  // Iris fill colour matches destination theme bg
  const fillColor = newTheme === 'dark' ? '#0c0c0b' : '#f4f3ef';
  const maxSize   = Math.max(window.innerWidth, window.innerHeight) * 2.8;

  // Reset circle: tiny, centred, invisible
  gsap.set(themeCircle, {
    background : fillColor,
    width      : 10,
    height     : 10,
    xPercent   : -50,
    yPercent   : -50,
  });

  const tl = gsap.timeline({
    defaults   : { ease: 'power2.inOut' },
    onComplete : () => { themeChanging = false; },
  });

  // 1 — Iris CLOSES (circle swallows the screen)
  tl.to(themeCircle, {
    width    : maxSize,
    height   : maxSize,
    xPercent : -50,
    yPercent : -50,
    duration : 0.52,
    ease     : 'power2.in',
    onComplete() {
      // Swap theme while covered
      document.documentElement.setAttribute('data-theme', newTheme);
    },
  })
  // 2 — Iris OPENS (circle retreats revealing new theme)
  .to(themeCircle, {
    width    : 10,
    height   : 10,
    xPercent : -50,
    yPercent : -50,
    duration : 0.65,
    ease     : 'power2.out',
    delay    : 0.02,
  });
}

// ── SCROLL THEME TRIGGERS ────────────────────────────
const themeMap = {
  works  : 'dark',
  stack  : 'dark',
  about  : 'light',
  resume : 'light',
  contact: 'light',
};
Object.entries(themeMap).forEach(([id, theme]) => {
  const el = document.getElementById(id);
  if (!el) return;
  ScrollTrigger.create({
    trigger   : el,
    start     : 'top 55%',
    end       : 'bottom 45%',
    onEnter      : () => changeTheme(theme),
    onEnterBack  : () => changeTheme(theme),
  });
});

// ── HERO ANIMATION ───────────────────────────────────
function runHeroAnim() {
  gsap.set('.hero-eyebrow .line-reveal', { y: 40, opacity: 0 });
  gsap.set('.name-serif', { y: '105%' });
  gsap.set('.name-sans',  { y: '105%' });
  gsap.set('.hero-descriptor .line-reveal', { y: 40, opacity: 0 });
  gsap.set(['.hero-scroll-cue', '.hero-cta-group', '.hero-year', '#heroTagline'], { opacity: 0, y: 20 });
  gsap.set('#heroMonitor', { opacity: 0, y: 30, scale: 0.92 });
  gsap.set(nav, { opacity: 0, y: -20 });

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.to(nav, { opacity: 1, y: 0, duration: 0.7 })
    .to('.hero-eyebrow .line-reveal', { y: 0, opacity: 1, duration: 0.8 }, '-=0.3')
    .to('.name-serif', { y: '0%', duration: 1.1, ease: 'expo.out' }, '-=0.4')
    .to('.name-sans',  { y: '0%', duration: 1.1, ease: 'expo.out' }, '-=0.85')
    .to('#heroMonitor', { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'back.out(1.4)' }, '-=0.5')
    .to('.hero-descriptor .line-reveal', { y: 0, opacity: 1, duration: 0.7 }, '-=0.4')
    .to(['.hero-scroll-cue', '.hero-cta-group', '.hero-year', '#heroTagline'], {
      opacity: 1, y: 0, duration: 0.7, stagger: 0.1
    }, '-=0.3');
}

// ── HERO PARALLAX ────────────────────────────────────
gsap.to('.hero-main', {
  yPercent: 30, ease: 'none',
  scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.5 }
});

// ── ROTATING HERO QUOTES ─────────────────────────────
function startQuoteRotation() {
  const quotes = document.querySelectorAll('.tagline-quote');
  if (!quotes.length) return;
  let idx = 0;

  setInterval(() => {
    quotes[idx].classList.remove('tagline-active');
    idx = (idx + 1) % quotes.length;
    quotes[idx].classList.add('tagline-active');
  }, 3800);
}

// ── SECTION HEADINGS ─────────────────────────────────
document.querySelectorAll('.section-heading').forEach(h => {
  const bg = h.querySelector('.heading-bg-text');
  const fg = h.querySelector('.heading-fg-text');
  if (bg) gsap.fromTo(bg, { x: -60, opacity: 0 }, {
    x: 0, opacity: 1, duration: 1.2, ease: 'power3.out',
    scrollTrigger: { trigger: h, start: 'top 80%', toggleActions: 'play none none none' }
  });
  if (fg) gsap.fromTo(fg, { x: 40, opacity: 0, clipPath: 'inset(0 100% 0 0)' }, {
    x: 0, opacity: 1, clipPath: 'inset(0 0% 0 0)', duration: 1, ease: 'power3.out', delay: 0.2,
    scrollTrigger: { trigger: h, start: 'top 80%', toggleActions: 'play none none none' }
  });
});

// ── WORKS CARDS ──────────────────────────────────────
gsap.utils.toArray('.work-card').forEach((card, i) => {
  gsap.fromTo(card, { y: 80, opacity: 0, scale: 0.96 }, {
    y: 0, opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out', delay: i * 0.15,
    scrollTrigger: { trigger: card, start: 'top 85%', toggleActions: 'play none none none' }
  });
});

// ── TECH STACK CARDS ─────────────────────────────────
const stackCards = document.querySelectorAll('.stack-card');

gsap.fromTo(stackCards,
  { y: 60, opacity: 0, rotateX: 15 },
  {
    y: 0, opacity: 1, rotateX: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06,
    scrollTrigger: {
      trigger: '.stack-grid', start: 'top 78%', toggleActions: 'play none none none',
      onEnter: () => {
        setTimeout(() => {
          document.querySelectorAll('.sc-fill').forEach(bar => {
            const card  = bar.closest('.stack-card');
            const level = card?.dataset.level;
            if (level) bar.style.width = level + '%';
          });
        }, 400);
      }
    }
  }
);

stackCards.forEach(card => {
  card.addEventListener('mousemove', e => {
    const r  = card.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width  / 2) / (r.width  / 2);
    const dy = (e.clientY - r.top  - r.height / 2) / (r.height / 2);
    gsap.to(card, { rotateY: dx * 8, rotateX: -dy * 8, duration: 0.4, ease: 'power2.out', transformPerspective: 600 });
  });
  card.addEventListener('mouseleave', () => {
    gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.6, ease: 'elastic.out(1,0.5)' });
  });
});

// ── ABOUT ────────────────────────────────────────────
gsap.fromTo('.about-img-frame', { x: -50, opacity: 0, scale: 0.95 }, {
  x: 0, opacity: 1, scale: 1, duration: 1.1, ease: 'power3.out',
  scrollTrigger: { trigger: '.about-grid', start: 'top 75%', toggleActions: 'play none none none' }
});
gsap.fromTo('.about-text-col > *', { y: 30, opacity: 0 }, {
  y: 0, opacity: 1, duration: 0.8, stagger: 0.12, ease: 'power2.out',
  scrollTrigger: { trigger: '.about-text-col', start: 'top 75%', toggleActions: 'play none none none' }
});

// Counter
ScrollTrigger.create({
  trigger: '.about-numbers', start: 'top 80%', once: true,
  onEnter: () => {
    document.querySelectorAll('.about-num-val').forEach(el => {
      const target = parseInt(el.dataset.target);
      const t0 = performance.now();
      const dur = 1600;
      (function step(now) {
        const p = Math.min((now - t0) / dur, 1);
        el.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * target);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target;
      })(performance.now());
    });
  }
});

// ── RESUME ───────────────────────────────────────────
gsap.fromTo('.resume-inner > *', { y: 40, opacity: 0 }, {
  y: 0, opacity: 1, duration: 0.9, stagger: 0.15, ease: 'power2.out',
  scrollTrigger: { trigger: '.resume-inner', start: 'top 78%', toggleActions: 'play none none none' }
});
const resumeBtn = document.getElementById('resumeBtn');
if (resumeBtn) {
  gsap.to(resumeBtn, {
    boxShadow: '0 0 30px rgba(217,95,10,0.35)',
    repeat: -1, yoyo: true, duration: 2, ease: 'power1.inOut',
    scrollTrigger: { trigger: '.resume-section', start: 'top 70%' }
  });
}

// ── CONTACT ──────────────────────────────────────────
gsap.fromTo('.contact-form-col, .contact-info-col', { y: 50, opacity: 0 }, {
  y: 0, opacity: 1, duration: 1, stagger: 0.2, ease: 'power3.out',
  scrollTrigger: { trigger: '.contact-grid', start: 'top 78%', toggleActions: 'play none none none' }
});

// ── CONTACT FORM — VALIDATION + FORMSUBMIT ───────────
const contactForm    = document.getElementById('contactForm');
const nameField      = document.getElementById('nameField');
const emailField     = document.getElementById('emailField');
const msgField       = document.getElementById('msgField');
const submitBtn      = document.getElementById('formSubmit');
const formFeedback   = document.getElementById('formFeedback');

// Disable submit initially
submitBtn.disabled = true;

function validateForm() {
  const ok =
    nameField.value.trim().length  > 0 &&
    emailField.value.trim().length > 0 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim()) &&
    msgField.value.trim().length   > 0;
  submitBtn.disabled = !ok;
}

[nameField, emailField, msgField].forEach(f =>
  f.addEventListener('input', validateForm)
);

contactForm.addEventListener('submit', async e => {
  e.preventDefault();
  if (submitBtn.disabled) return;

  const label = submitBtn.querySelector('.submit-label');
  label.textContent = 'Sending…';
  submitBtn.disabled = true;

  const data = {
    name   : nameField.value.trim(),
    email  : emailField.value.trim(),
    message: msgField.value.trim(),
  };

  try {
    const res = await fetch('https://formsubmit.co/ajax/araj170805@gmail.com', {
      method : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept         : 'application/json',
      },
      body: JSON.stringify(data),
    });

    const json = await res.json();

    if (json.success === 'true' || json.success === true) {
      formFeedback.style.color = 'var(--accent)';
      formFeedback.textContent = '✓ Message sent — I\'ll be in touch soon!';
      contactForm.reset();
    } else {
      throw new Error('FormSubmit error');
    }
  } catch {
    formFeedback.style.color = '#e53935';
    formFeedback.textContent = '✕ Something went wrong. Try emailing directly.';
  } finally {
    label.textContent = 'Send Message';
    setTimeout(() => { formFeedback.textContent = ''; validateForm(); }, 6000);
  }
});

// ── SMOOTH ANCHOR LINKS ──────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.getElementById(a.getAttribute('href').slice(1));
    if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -80, duration: 2 }); }
  });
});
