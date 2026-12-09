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
let queuedTheme = null;

function changeTheme(newTheme) {
  const current = document.documentElement.getAttribute('data-theme');
  if (current === newTheme && !themeChanging) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.setAttribute('data-theme', newTheme);
    return;
  }
  if (themeChanging) {
    queuedTheme = newTheme;
    return;
  }
  themeChanging = true;

  // Iris fill colour matches destination theme bg
  const fillColor = newTheme === 'dark' ? '#0c0c0b' : '#f4f3ef';
  const maxSize   = Math.max(window.innerWidth, window.innerHeight) * 2.8;

  // Keep the iris at a fixed size and animate its transform for smooth painting.
  gsap.set(themeCircle, {
    background : fillColor,
    width      : 10,
    height     : 10,
    opacity    : 1,
    scale      : 1,
    xPercent   : -50,
    yPercent   : -50,
  });

  const tl = gsap.timeline({
    defaults   : { ease: 'power2.inOut' },
    onComplete : () => {
      themeChanging = false;
      const nextTheme = queuedTheme;
      queuedTheme = null;
      if (nextTheme && nextTheme !== document.documentElement.getAttribute('data-theme')) {
        changeTheme(nextTheme);
      }
    },
  });

  // 1 — Iris CLOSES (circle swallows the screen)
  tl.to(themeCircle, {
    scale    : maxSize / 10,
    xPercent : -50,
    yPercent : -50,
    duration : 0.78,
    ease     : 'sine.inOut',
    onComplete() {
      // Swap theme while covered
      document.documentElement.setAttribute('data-theme', newTheme);
    },
  })
  // 2 — Iris OPENS (circle retreats revealing new theme)
  .to(themeCircle, {
    scale    : 1,
    opacity  : 0,
    xPercent : -50,
    yPercent : -50,
    duration : 0.88,
    ease     : 'sine.inOut',
    delay    : 0.06,
  });
}

// ── SCROLL THEME TRIGGERS ────────────────────────────
const themeMap = {
  works  : 'dark',
  blog   : 'dark',
  github : 'dark',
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

function addStackCardMotion(card) {
  card.addEventListener('mousemove', e => {
    const r  = card.getBoundingClientRect();
    const dx = (e.clientX - r.left - r.width  / 2) / (r.width  / 2);
    const dy = (e.clientY - r.top  - r.height / 2) / (r.height / 2);
    gsap.to(card, { rotateY: dx * 8, rotateX: -dy * 8, duration: 0.4, ease: 'power2.out', transformPerspective: 600 });
  });
  card.addEventListener('mouseleave', () => {
    gsap.to(card, { rotateY: 0, rotateX: 0, duration: 0.6, ease: 'elastic.out(1,0.5)' });
  });
}
stackCards.forEach(addStackCardMotion);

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
      el.dataset.countStarted = 'true';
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
validateForm();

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

  // Save to Firestore (shows in admin Messages inbox) — email via FormSubmit below
  let savedToDb = false;
  if (FB.isReady()) {
    try {
      await FB.saveMessage(data);
      savedToDb = true;
    } catch (err) {
      console.warn('[Contact] Firestore save failed:', err);
    }
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    const res = await fetch('https://formsubmit.co/ajax/araj170805@gmail.com', {
      method : 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept         : 'application/json',
      },
      body: JSON.stringify(data),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const json = await res.json();
    const emailOk = json.success === 'true' || json.success === true;

    if (emailOk || savedToDb) {
      formFeedback.style.color = 'var(--accent)';
      formFeedback.textContent = emailOk
        ? '✓ Message sent — I\'ll be in touch soon!'
        : '✓ Message received! (Email delivery pending activation)';
      contactForm.reset();
    } else {
      throw new Error('FormSubmit error');
    }
  } catch {
    formFeedback.style.color = savedToDb ? 'var(--accent)' : '#e53935';
    formFeedback.textContent = savedToDb
      ? '✓ Message received — I\'ll be in touch soon!'
      : '✕ Something went wrong. Try emailing directly.';
  } finally {
    label.textContent = 'Send Message';
    validateForm();
    setTimeout(() => { formFeedback.textContent = ''; }, 6000);
  }
});

// ── SMOOTH ANCHOR LINKS ──────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.getElementById(a.getAttribute('href').slice(1));
    if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -80, duration: 2 }); }
  });
});

// ══════════════════════════════════════════════════════
//  FIREBASE DYNAMIC CONTENT
// ══════════════════════════════════════════════════════
FB.init();

let activePublicProfile = {};

function refreshAboutMetrics() {
  const projectGrid = document.querySelector('#works .works-grid');
  const projectTitles = new Set(
    Array.from(projectGrid?.querySelectorAll('.work-title') || [])
      .map(title => title.textContent.trim().toLowerCase())
      .filter(Boolean)
  );
  const projectCount = hasNumericProfileValue(activePublicProfile.projectsShipped)
    ? Number(activePublicProfile.projectsShipped)
    : projectTitles.size;
  const codingSinceYear = Number(activePublicProfile.codingSinceYear) || 2023;
  const yearsCoding = hasNumericProfileValue(activePublicProfile.yearsCoding)
    ? Number(activePublicProfile.yearsCoding)
    : Math.max(0, new Date().getFullYear() - codingSinceYear);
  const techStacks = hasNumericProfileValue(activePublicProfile.techStacks)
    ? Number(activePublicProfile.techStacks)
    : document.querySelectorAll('.stack-grid .stack-card').length;

  [
    ['aboutProjectCount', projectCount],
    ['aboutYearsCoding', yearsCoding],
    ['aboutTechStacks', techStacks],
  ].forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (!element) return;
    element.dataset.target = String(value);
    if (element.dataset.countStarted === 'true') element.textContent = String(value);
  });
}

function hasNumericProfileValue(value) {
  return value !== null && value !== undefined && String(value).trim() !== '' &&
    Number.isFinite(Number(value));
}

async function renderProfile() {
  if (!FB.isReady()) {
    refreshAboutMetrics();
    return;
  }
  try {
    activePublicProfile = await FB.getProfile() || {};
    const profile = activePublicProfile;
    const image = document.getElementById('aboutProfileImage');
    const name = profile.name || 'Ashish Raj';

    if (image && profile.imageUrl) image.src = profile.imageUrl;
    if (image) image.alt = name;
    const caption = document.getElementById('aboutImageCaption');
    if (caption) caption.textContent = `${name} — ${new Date().getFullYear()}`;

    const textBindings = [
      ['aboutHeadline', profile.headline],
      ['aboutIntro', profile.intro],
      ['aboutBody', profile.about],
      ['aboutCurrentFocus', profile.currentFocus],
      ['aboutVision', profile.vision],
    ];
    textBindings.forEach(([id, value]) => {
      const element = document.getElementById(id);
      if (element && typeof value === 'string' && value.trim()) element.textContent = value;
    });
    refreshAboutMetrics();
  } catch (error) {
    console.warn('[Profile] render failed:', error);
    refreshAboutMetrics();
  }
}

function createTechStackCard(technology) {
  const level = Math.max(0, Math.min(100, Number(technology.level) || 0));
  const card = document.createElement('div');
  card.className = 'stack-card';
  card.dataset.tech = technology.name;
  card.dataset.level = String(level);

  const header = document.createElement('div');
  header.className = 'sc-header';
  const icon = document.createElement('span');
  icon.className = 'sc-icon';
  icon.textContent = technology.icon || technology.name.slice(0, 3);
  const proficiency = document.createElement('span');
  proficiency.className = 'sc-level';
  proficiency.textContent = `${level}%`;
  header.append(icon, proficiency);

  const name = document.createElement('div');
  name.className = 'sc-name';
  name.textContent = technology.name;
  const category = document.createElement('div');
  category.className = 'sc-cat';
  category.textContent = technology.category || 'Technology';
  const dots = document.createElement('div');
  dots.className = 'sc-dots';
  const activeDots = Math.round(level / 20);
  for (let index = 0; index < 5; index++) {
    const dot = document.createElement('span');
    dot.className = `sc-dot${index < activeDots ? ' active' : ''}`;
    dots.appendChild(dot);
  }
  const bar = document.createElement('div');
  bar.className = 'sc-bar';
  const fill = document.createElement('div');
  fill.className = 'sc-fill';
  bar.appendChild(fill);

  card.append(header, name, category, dots, bar);
  addStackCardMotion(card);
  return card;
}

async function renderTechnologies() {
  if (!FB.isReady()) return;
  try {
    const technologies = await FB.getTechnologies();
    if (!technologies?.length) return;
    const grid = document.querySelector('.stack-grid');
    if (!grid) return;
    const cards = technologies.map(createTechStackCard);
    grid.replaceChildren(...cards);
    gsap.fromTo(cards, { y: 60, opacity: 0, rotateX: 15 }, {
      y: 0, opacity: 1, rotateX: 0, duration: 0.8, ease: 'power3.out', stagger: 0.06,
      scrollTrigger: {
        trigger: grid,
        start: 'top 78%',
        toggleActions: 'play none none none',
      },
    });
    ScrollTrigger.create({
      trigger: grid,
      start: 'top 78%',
      once: true,
      onEnter: () => setTimeout(() => {
        cards.forEach(card => {
          const fill = card.querySelector('.sc-fill');
          if (fill) fill.style.width = `${card.dataset.level}%`;
        });
      }, 400),
    });
    refreshAboutMetrics();
  } catch (error) {
    console.warn('[Tech Stack] dynamic content unavailable:', error);
  }
}

function animateCards(scope) {
  (scope || document).querySelectorAll('.work-card:not([data-anim])').forEach((card, i) => {
    card.setAttribute('data-anim', '1');
    gsap.fromTo(card, { y: 80, opacity: 0, scale: 0.96 }, {
      y: 0, opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out', delay: i * 0.12,
      scrollTrigger: { trigger: card, start: 'top 88%', toggleActions: 'play none none none' }
    });
  });
}

// ── PROJECTS ─────────────────────────────────────────
async function renderProjects() {
  if (!FB.isReady()) return;
  try {
    const projects = await FB.getProjects();
    if (!projects || !projects.length) {
      refreshAboutMetrics();
      return;
    }

    const grid = document.querySelector('.works-grid');

    // Titles of the hardcoded static cards — skip duplicates from admin
    const staticCards = new Map(
      Array.from(grid.querySelectorAll('.work-card')).map(card => [
        card.querySelector('.work-title')?.textContent.trim().toLowerCase(),
        card,
      ])
    );

    projects.forEach(p => {
      const key = (p.title || '').trim().toLowerCase();
      const existingCard = staticCards.get(key);
      if (existingCard) {
        const year = existingCard.querySelector('.work-year');
        const type = existingCard.querySelector('.work-type');
        const description = existingCard.querySelector('.work-desc');
        const tags = existingCard.querySelector('.work-tags');
        const image = existingCard.querySelector('.thumb-img');
        if (year && p.year) year.textContent = String(p.year);
        if (type && p.type) type.textContent = p.type;
        if (description && p.description) description.textContent = p.description;
        if (tags && Array.isArray(p.tags)) {
          tags.replaceChildren(...p.tags.map(tag => {
            const span = document.createElement('span');
            span.textContent = tag;
            return span;
          }));
        }
        if (p.imageUrl && image) image.src = p.imageUrl;
        else if (p.imageUrl) {
          const newImage = document.createElement('img');
          newImage.src = p.imageUrl;
          newImage.alt = p.title;
          newImage.className = 'thumb-img';
          existingCard.querySelector('.work-card-thumb')?.prepend(newImage);
        }
        const link = p.liveUrl || p.githubUrl;
        if (link && !existingCard.style.cursor) {
          existingCard.style.cursor = 'pointer';
          existingCard.addEventListener('click', () => window.open(link, '_blank', 'noopener'));
        }
        return;
      }
      const card = document.createElement('article');
      card.className = 'work-card';
      card.innerHTML = `
        <div class="work-card-thumb">
          ${p.imageUrl ? `<img src="${p.imageUrl}" alt="${escHtml(p.title)}" class="thumb-img" />` : ''}
          <div class="work-card-overlay"><span class="overlay-cta">View Project ↗</span></div>
        </div>
        <div class="work-card-info">
          <div class="work-meta"><span class="work-year mono">${escHtml(String(p.year || ''))}</span><span class="work-type">${escHtml(p.type || '')}</span></div>
          <h3 class="work-title">${escHtml(p.title)}</h3>
          <p class="work-desc">${escHtml(p.description)}</p>
          <div class="work-tags">${(p.tags || []).map(t => `<span>${escHtml(t)}</span>`).join('')}</div>
        </div>`;

      const link = p.liveUrl || p.githubUrl;
      if (link) {
        card.style.cursor = 'pointer';
        card.addEventListener('click', () => window.open(link, '_blank', 'noopener'));
      }
      grid.appendChild(card);
    });

    // Make static work cards interactive
    const staticLinks = [
      'https://github.com/araj170805',
      'https://github.com/araj170805/aqi-source-detection-system'
    ];
    grid.querySelectorAll('.work-card').forEach((card, idx) => {
      if (staticLinks[idx] && !card.style.cursor) {
        card.style.cursor = 'pointer';
        card.addEventListener('click', () => window.open(staticLinks[idx], '_blank', 'noopener'));
      }
    });

    animateCards(grid);
    refreshAboutMetrics();
  } catch (e) {
    console.warn('[Projects] render failed:', e);
    refreshAboutMetrics();
  }
}

// ── BLOG ─────────────────────────────────────────────
async function renderBlogs() {
  if (!FB.isReady()) return;
  try {
    const blogs = await FB.getPublishedBlogs();
    const empty = document.getElementById('blogEmptyState');
    if (!blogs || !blogs.length) return;
    if (empty) empty.remove();

    const grid = document.getElementById('blogGrid');
    blogs.forEach(b => {
      const date = b.createdAt?.toDate ? b.createdAt.toDate().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
      const card = document.createElement('article');
      card.className = 'work-card';
      card.innerHTML = `
        <div class="work-card-thumb">
          ${b.coverUrl ? `<img src="${b.coverUrl}" alt="${escHtml(b.title)}" class="thumb-img" />` : ''}
          <div class="work-card-overlay"><span class="overlay-cta">Read Article ↗</span></div>
        </div>
        <div class="work-card-info">
          <div class="work-meta"><span class="work-year mono">${date}</span><span class="work-type">Article</span></div>
          <h3 class="work-title">${escHtml(b.title)}</h3>
          <p class="work-desc">${escHtml(b.excerpt || stripTags(b.contentHtml || '').slice(0, 140))}…</p>
          <div class="work-tags"><span>Read →</span></div>
        </div>`;
      card.style.cursor = 'pointer';
      card.addEventListener('click', () => openArticle(b));
      grid.appendChild(card);
    });
    animateCards(grid);
  } catch (e) {
    console.warn('[Blog] render failed:', e);
  }
}

// ── ARTICLE READER OVERLAY ───────────────────────────
const articleOverlay = document.getElementById('articleOverlay');

function openArticle(b) {
  document.getElementById('articleTitle').textContent   = b.title || '';
  document.getElementById('articleMeta').textContent     =
    (b.createdAt?.toDate ? b.createdAt.toDate().toLocaleDateString() : '') + ' · Ashish Raj';
  const cover = document.getElementById('articleCover');
  if (b.coverUrl) { cover.src = b.coverUrl; cover.hidden = false; }
  else            { cover.hidden = true; }
  document.getElementById('articleContent').innerHTML    = b.contentHtml || '';

  articleOverlay.classList.add('open');
  articleOverlay.setAttribute('aria-hidden', 'false');
  lenis.stop();
}

function closeArticle() {
  articleOverlay.classList.remove('open');
  articleOverlay.setAttribute('aria-hidden', 'true');
  lenis.start();
}
document.getElementById('articleClose').addEventListener('click', closeArticle);
document.getElementById('articleBackdrop').addEventListener('click', closeArticle);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && articleOverlay.classList.contains('open')) closeArticle();
});

// ── CONTACT — also save to Firestore for admin inbox ──
// (inside existing submit handler below via monkey-patch-free edit)

// ── GITHUB LIVE ACTIVITY ─────────────────────────────
function relTime(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  if (isNaN(diff)) return '';
  const mins = Math.floor(diff / 60000);
  if (mins < 1)      return 'Just now';
  if (mins < 60)     return `${mins} minute${mins === 1 ? '' : 's'} ago`;
  const hrs  = Math.floor(mins / 60);
  if (hrs < 24)      return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1)    return 'Yesterday';
  if (days < 30)     return `${days} days ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months === 1 ? '' : 's'} ago`;
}

let tooltipEl = null;

function showTooltip(e, text) {
  if (!tooltipEl) {
    tooltipEl = document.createElement('div');
    tooltipEl.className = 'gh-tooltip';
    document.body.appendChild(tooltipEl);
  }
  tooltipEl.textContent = text;
  tooltipEl.style.left = e.clientX + 'px';
  tooltipEl.style.top = e.clientY + 'px';
  tooltipEl.classList.add('show');
}

function hideTooltip() {
  if (tooltipEl) tooltipEl.classList.remove('show');
}

function formatDateFull(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${monthNames[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

function renderContributionCalendar(calendar) {
  const inner = document.getElementById('ghGraphInner');
  const countEl = document.getElementById('ghTotalCount');
  if (!inner) return;

  if (!calendar || !calendar.weeks || !calendar.weeks.length) {
    inner.innerHTML = '<div class="gh-state mono">No contribution heatmap data available.</div>';
    return;
  }

  if (countEl) countEl.textContent = Number.isFinite(calendar.totalContributions)
    ? calendar.totalContributions
    : '--';

  const layout = document.createElement('div');
  layout.className = 'gh-heatmap-layout';

  // 1. Month Row with non-overlapping spacing
  const monthRow = document.createElement('div');
  monthRow.className = 'gh-month-row';

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let lastMonth = -1;
  let lastLabelWeekIdx = -10;

  calendar.weeks.forEach((w, wIdx) => {
    const firstDay = w.contributionDays?.[0];
    if (firstDay && firstDay.date) {
      const m = new Date(firstDay.date).getUTCMonth();
      if (m !== lastMonth && (wIdx - lastLabelWeekIdx) >= 3) {
        lastMonth = m;
        lastLabelWeekIdx = wIdx;
        const lbl = document.createElement('span');
        lbl.className = 'gh-month-label';
        lbl.textContent = monthNames[m];
        lbl.style.left = (wIdx * 13) + 'px';
        monthRow.appendChild(lbl);
      }
    }
  });
  layout.appendChild(monthRow);

  // 2. Heatmap Body
  const body = document.createElement('div');
  body.className = 'gh-heatmap-body';

  // Day Labels Column
  const dayLabels = document.createElement('div');
  dayLabels.className = 'gh-day-labels';
  dayLabels.innerHTML = `
    <span class="gh-day-label"></span>
    <span class="gh-day-label">Mon</span>
    <span class="gh-day-label"></span>
    <span class="gh-day-label">Wed</span>
    <span class="gh-day-label"></span>
    <span class="gh-day-label">Fri</span>
    <span class="gh-day-label"></span>`;
  body.appendChild(dayLabels);

  // Weeks Matrix
  const grid = document.createElement('div');
  grid.className = 'gh-weeks-grid';

  calendar.weeks.forEach(w => {
    const col = document.createElement('div');
    col.className = 'gh-week-col';

    (w.contributionDays || []).forEach(day => {
      const sq = document.createElement('div');
      sq.className = 'gh-day-square';

      const count = day.contributionCount || 0;
      let level = 0;
      if (count > 0 && count <= 2) level = 1;
      else if (count >= 3 && count <= 5) level = 2;
      else if (count >= 6 && count <= 9) level = 3;
      else if (count >= 10) level = 4;

      sq.setAttribute('data-level', level);
      sq.setAttribute('data-date', day.date);
      sq.setAttribute('data-count', count);

      const labelText = count === 0
        ? `No contributions on ${formatDateFull(day.date)}`
        : `${count} contribution${count === 1 ? '' : 's'} on ${formatDateFull(day.date)}`;

      sq.addEventListener('mouseenter', e => showTooltip(e, labelText));
      sq.addEventListener('mousemove', e => showTooltip(e, labelText));
      sq.addEventListener('mouseleave', hideTooltip);

      col.appendChild(sq);
    });

    grid.appendChild(col);
  });

  body.appendChild(grid);
  layout.appendChild(body);

  inner.innerHTML = '';
  inner.appendChild(layout);

  // Auto scroll to right (most recent contributions)
  const scrollContainer = document.querySelector('.gh-graph-scroll');
  if (scrollContainer) scrollContainer.scrollLeft = scrollContainer.scrollWidth;
}

function renderOfficialHTMLGraph(html, totalCount) {
  const inner = document.getElementById('ghGraphInner');
  const countEl = document.getElementById('ghTotalCount');
  if (!inner) return;

  if (countEl) countEl.textContent = Number.isFinite(Number(totalCount))
    ? Number(totalCount)
    : '--';

  inner.innerHTML = html;

  // Tooltips on official GitHub calendar cells
  inner.querySelectorAll('.ContributionCalendar-day, td[data-date]').forEach(td => {
    const date = td.getAttribute('data-date');
    const aria = td.getAttribute('aria-label');
    const labelText = aria || (date ? `Contributions on ${formatDateFull(date)}` : '');
    if (labelText) {
      td.addEventListener('mouseenter', e => showTooltip(e, labelText));
      td.addEventListener('mousemove', e => showTooltip(e, labelText));
      td.addEventListener('mouseleave', hideTooltip);
    }
  });

  const scrollContainer = document.querySelector('.gh-graph-scroll');
  if (scrollContainer) scrollContainer.scrollLeft = scrollContainer.scrollWidth;
}

async function renderGitHub() {
  try {
    const res  = await fetch('/api/github-commits');
    const json = await res.json();

    if (!json.success) throw new Error(json.error || 'Failed to load');

    if (json.officialHtml) {
      renderOfficialHTMLGraph(json.officialHtml, json.totalContributions);
    } else if (json.calendar) {
      renderContributionCalendar(json.calendar);
    }

    const viewAll = document.getElementById('ghViewAll');
    if (viewAll) {
      viewAll.href = json.username
        ? `https://github.com/${encodeURIComponent(json.username)}`
        : 'https://github.com';
      viewAll.hidden = false;
    }

    const p = json.profile;
    if (p) {
      const profEl = document.getElementById('ghProfile');
      if (profEl) {
        profEl.innerHTML = `<strong>${p.publicRepos}</strong> public repos · <strong>${p.followers}</strong> followers`;
      }
      const reposEl = document.getElementById('ghRepos');
      if (reposEl) {
        reposEl.innerHTML = (p.repos || []).map(repo => `
          <a class="gh-repo-card" href="${escHtml(repo.url)}" target="_blank" rel="noopener">
            <span class="gh-repo-name">${escHtml(repo.name)}</span>
            ${repo.description ? `<span class="gh-repo-desc">${escHtml(repo.description)}</span>` : ''}
            <span class="gh-repo-meta mono">${escHtml(repo.language)}${repo.language ? ' · ' : ''}★ ${repo.stars}</span>
          </a>
        `).join('');
      }
    }
  } catch (e) {
    console.warn('[GitHub] load failed:', e);
    const inner = document.getElementById('ghGraphInner');
    if (inner) inner.innerHTML = '<div class="gh-state mono">Unable to load live GitHub activity right now.</div>';
  }
}

// ── BOOT ─────────────────────────────────────────────
renderProjects();
renderProfile();
renderTechnologies();
renderBlogs();
renderGitHub();
initChatbot();

function escHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function stripTags(html) {
  const d = document.createElement('div');
  d.innerHTML = html;
  return d.textContent || '';
}
