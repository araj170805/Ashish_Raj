/* ═══════════════════════════════════════════════════════
   admin/script.js  —  Admin panel logic
   Depends on: ../config.js, ../firebase.js (FB)
   ═══════════════════════════════════════════════════════ */

FB.init();

// ── SHORTCUTS ────────────────────────────────────────
const $ = id => document.getElementById(id);

const loginScreen = $('loginScreen');
const dashboard   = $('dashboard');
const loginForm   = $('loginForm');
const loginError  = $('loginError');

let quill = null;
let pmFile = null; // pending project image file
let profileFile = null;
const STARTER_TECHNOLOGIES = [
  { name: 'HTML5', category: 'Markup', icon: '</>', level: 95 },
  { name: 'CSS3', category: 'Styling', icon: '{ }', level: 90 },
  { name: 'JavaScript', category: 'Language', icon: 'JS', level: 88 },
  { name: 'React', category: 'Frontend', icon: '⚛', level: 85 },
  { name: 'Node.js', category: 'Backend', icon: '⬡', level: 82 },
  { name: 'Express', category: 'Framework', icon: 'Ex', level: 80 },
  { name: 'FastAPI', category: 'Backend', icon: '⚡', level: 83 },
  { name: 'Python', category: 'Language', icon: 'Py', level: 90 },
  { name: 'C++', category: 'Language', icon: 'C++', level: 75 },
  { name: 'MongoDB', category: 'Database', icon: '🍃', level: 80 },
  { name: 'AI', category: 'Artificial Intelligence', icon: 'AI', level: 85 },
  { name: 'Machine Learning', category: 'AI / Machine Learning', icon: 'ML', level: 82 },
  { name: 'RAG', category: 'Generative AI', icon: 'RAG', level: 80 },
];

// ── TOAST ────────────────────────────────────────────
let toastTimer;
function toast(msg, isError = false) {
  const t = $('admToast');
  t.textContent = msg;
  t.className = 'adm-toast show ' + (isError ? 'error' : 'success');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}

// ── AUTH ─────────────────────────────────────────────
loginForm.addEventListener('submit', async e => {
  e.preventDefault();
  loginError.textContent = '';
  const email    = $('adminEmail').value.trim();
  const password = $('adminPassword').value;

  if (!email || !password) { loginError.textContent = 'Enter email and password.'; return; }

  const btn = $('loginBtn');
  btn.disabled = true;
  btn.querySelector('.btn-label').textContent = 'Signing in…';

  try {
    if (!FB.isReady()) throw new Error('Firebase not configured. Fill config.js first.');
    await FB.signIn(email, password);
  } catch (err) {
    loginError.textContent = prettyAuthError(err);
  } finally {
    btn.disabled = false;
    btn.querySelector('.btn-label').textContent = 'Sign In';
  }
});

function prettyAuthError(err) {
  const code = err?.code || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
    return 'Invalid email or password.';
  if (code.includes('too-many-requests')) return 'Too many attempts. Try again later.';
  if (code.includes('network')) return 'Network error. Check connection.';
  if (code.includes('operation-not-allowed')) return 'Enable Email/Password sign-in in Firebase Console.';
  return err?.message || 'Sign-in failed.';
}

FB.onAuthChange(user => {
  if (user) {
    loginScreen.style.display = 'none';
    dashboard.style.display = 'flex';
    $('sidebarUser').textContent = user.email;
    initQuill();
    loadProjects();
    loadProfile();
    loadTechnologies();
    loadBlogs();
    loadKnowledge();
    loadMessages();
  } else {
    loginScreen.style.display = 'flex';
    dashboard.style.display = 'none';
    $('adminPassword').value = '';
  }
});

$('logoutBtn').addEventListener('click', () => FB.signOut());

$('resetPasswordBtn').addEventListener('click', async () => {
  const email = $('adminEmail').value.trim();
  if (!email) {
    loginError.textContent = 'Enter your admin email first.';
    return;
  }
  try {
    await FB.sendPasswordReset(email);
    loginError.textContent = 'Password reset email sent.';
  } catch (err) {
    loginError.textContent = prettyAuthError(err);
  }
});

async function loadProfile() {
  if (!FB.isReady()) return;
  try {
    const profile = await FB.getProfile() || {};
    $('pfName').value = profile.name || 'Ashish Raj';
    $('pfHeadline').value = profile.headline || 'Creative Technologist';
    $('pfIntro').value = profile.intro || 'who builds at the intersection of artificial intelligence, software engineering, and entrepreneurship.';
    $('pfAbout').value = profile.about || 'From training ML models to shipping full-stack web apps, I approach every problem with curiosity and craft. I believe the best technology is invisible — it just works, beautifully.';
    $('pfCurrent').value = profile.currentFocus || 'Currently exploring the frontiers of generative AI, building tools that empower people, and looking for my next big challenge.';
    $('pfVision').value = profile.vision || 'To build AI-powered products that solve real problems at scale, and inspire the next generation of builders.';
    $('pfCodingSince').value = profile.codingSinceYear || 2023;
    $('pfProjects').value = profile.projectsShipped ?? '';
    $('pfTechStacks').value = profile.techStacks ?? '';
    $('pfImageUrl').value = profile.imageUrl || '';
    $('pfImagePreview').src = profile.imageUrl || '../assets/araj.jpeg';
    profileFile = null;
  } catch (err) {
    console.error(err);
    toast(err?.code === 'permission-denied'
      ? 'Publish the profile Firestore rule from config.js, then reload.'
      : 'Failed to load profile', true);
  }
}

$('pfImage').addEventListener('change', event => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    event.target.value = '';
    return toast('Choose a JPEG, PNG, or WebP image.', true);
  }
  if (file.size > 5 * 1024 * 1024) {
    event.target.value = '';
    return toast('Profile photo must be 5 MB or smaller.', true);
  }
  profileFile = file;
  const reader = new FileReader();
  reader.onload = () => { $('pfImagePreview').src = reader.result; };
  reader.onerror = () => toast('Could not preview the selected image.', true);
  reader.readAsDataURL(file);
});

$('profileForm').addEventListener('submit', async event => {
  event.preventDefault();
  if (!FB.isReady()) return toast('Firebase not configured', true);

  const codingSinceYear = Number($('pfCodingSince').value);
  if (!Number.isInteger(codingSinceYear) || codingSinceYear < 1980 || codingSinceYear > new Date().getFullYear()) {
    return toast('Enter a valid coding start year.', true);
  }
  const projectOverride = parseMetricOverride($('pfProjects').value);
  const techOverride = parseMetricOverride($('pfTechStacks').value);
  if (projectOverride === undefined || techOverride === undefined) {
    return toast('Metric overrides must be whole numbers from 0 to 9999.', true);
  }

  const button = $('pfSaveBtn');
  button.disabled = true;
  button.textContent = 'Saving…';
  try {
    let imageUrl = $('pfImageUrl').value;
    if (profileFile) {
      imageUrl = await compressImage(profileFile, 1280, 0.82);
    }

    await FB.saveProfile({
      name: $('pfName').value.trim(),
      headline: $('pfHeadline').value.trim(),
      intro: $('pfIntro').value.trim(),
      about: $('pfAbout').value.trim(),
      currentFocus: $('pfCurrent').value.trim(),
      vision: $('pfVision').value.trim(),
      codingSinceYear,
      projectsShipped: projectOverride,
      techStacks: techOverride,
      imageUrl,
    });
    $('pfImageUrl').value = imageUrl;
    $('pfImagePreview').src = imageUrl || '../assets/araj.jpeg';
    profileFile = null;
    toast('Profile saved. Refresh the public portfolio to see changes.');
  } catch (err) {
    console.error(err);
    toast(err?.code === 'permission-denied'
      ? 'Publish the profile Firestore rule from config.js before saving.'
      : 'Profile save failed: ' + err.message, true);
  } finally {
    button.disabled = false;
    button.textContent = 'Save Profile';
  }
});

function parseMetricOverride(value) {
  if (value.trim() === '') return null;
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 && number <= 9999 ? number : undefined;
}

// ══════════════════════════════════════════════════════
//  TECHNOLOGIES
// ══════════════════════════════════════════════════════
async function loadTechnologies() {
  if (!FB.isReady()) return;
  const list = $('adminTechList');
  try {
    const technologies = await FB.getTechnologies();
    list.replaceChildren();
    if (!technologies?.length) {
      list.innerHTML = '<div class="adm-empty mono">Import the starter skills or add your first technology.</div>';
      return;
    }
    technologies.forEach(item => list.appendChild(technologyRow(item)));
  } catch (error) {
    console.error(error);
    list.innerHTML = '<div class="adm-empty mono">Could not load technologies. Check Firestore rules.</div>';
    toast('Failed to load tech stack', true);
  }
}

function technologyRow(item) {
  const row = document.createElement('div');
  row.className = 'adm-list-item';
  row.innerHTML = `
    <div class="adm-tech-icon">${esc(item.icon || '✦')}</div>
    <div class="adm-list-info">
      <div class="adm-list-title">${esc(item.name)}</div>
      <div class="adm-list-meta">${esc(item.category)} · ${Number(item.level) || 0}% · order ${Number(item.order) || 0}</div>
    </div>
    <div class="adm-list-actions">
      <button class="adm-btn adm-btn--ghost adm-btn--sm" type="button">Edit</button>
      <button class="adm-btn adm-btn--danger adm-btn--sm" type="button">Delete</button>
    </div>`;
  const [editButton, deleteButton] = row.querySelectorAll('.adm-list-actions button');
  editButton.addEventListener('click', () => openEditTechnology(item));
  deleteButton.addEventListener('click', () => confirmAndRun(
    `Delete "${item.name}" from the tech stack?`,
    () => FB.deleteTechnology(item.id)
  ).then(() => {
    toast('Skill deleted');
    loadTechnologies();
  }).catch(error => {
    if (error.message !== 'cancelled') toast('Delete failed: ' + error.message, true);
  }));
  return row;
}

function resetTechnologyForm() {
  $('techForm').reset();
  $('tmId').value = '';
  $('tmLevel').value = 80;
  $('tmOrder').value = 0;
  $('tmTitle').textContent = 'Add Skill';
  $('tmSaveBtn').textContent = 'Save Skill';
}

function openEditTechnology(item) {
  $('tmId').value = item.id;
  $('tmName').value = item.name || '';
  $('tmIcon').value = item.icon || '';
  $('tmCategory').value = item.category || '';
  $('tmLevel').value = Number(item.level) || 0;
  $('tmOrder').value = Number(item.order) || 0;
  $('tmTitle').textContent = 'Edit Skill';
  $('tmSaveBtn').textContent = 'Update Skill';
  openModal('techModal');
}

$('addTechBtn').addEventListener('click', () => {
  resetTechnologyForm();
  openModal('techModal');
});

$('techForm').addEventListener('submit', async event => {
  event.preventDefault();
  const name = $('tmName').value.trim();
  const category = $('tmCategory').value.trim();
  const level = Number($('tmLevel').value);
  const order = Number($('tmOrder').value);
  if (!name || !category) return toast('Technology name and category are required.', true);
  if (!Number.isInteger(level) || level < 0 || level > 100) {
    return toast('Proficiency must be a whole number from 0 to 100.', true);
  }
  if (!Number.isInteger(order) || order < 0) return toast('Display order must be a non-negative whole number.', true);

  const item = {
    name,
    category,
    icon: $('tmIcon').value.trim(),
    level,
    order,
  };
  const id = $('tmId').value;
  const button = $('tmSaveBtn');
  button.disabled = true;
  button.textContent = 'Saving…';
  try {
    let existing = await FB.getTechnologies() || [];
    if (!existing.length) {
      for (let index = 0; index < STARTER_TECHNOLOGIES.length; index++) {
        await FB.addTechnology({ ...STARTER_TECHNOLOGIES[index], order: index });
      }
      existing = await FB.getTechnologies() || [];
    }

    const duplicate = existing.find(technology =>
      technology.name.trim().toLowerCase() === name.toLowerCase() && technology.id !== id
    );
    if (duplicate && !id) {
      await FB.updateTechnology(duplicate.id, item);
    } else if (duplicate) {
      return toast('A skill with this name already exists.', true);
    } else if (id) {
      await FB.updateTechnology(id, item);
    } else {
      await FB.addTechnology(item);
    }
    toast(id ? 'Skill updated' : duplicate ? 'Starter skill updated' : 'Skill added');
    closeModal('techModal');
    loadTechnologies();
  } catch (error) {
    console.error(error);
    toast(error?.code === 'permission-denied'
      ? 'Publish the technologies Firestore rule from config.js before saving.'
      : 'Skill save failed: ' + error.message, true);
  } finally {
    button.disabled = false;
  }
});

$('seedTechBtn').addEventListener('click', async () => {
  const button = $('seedTechBtn');
  button.disabled = true;
  try {
    const existing = await FB.getTechnologies() || [];
    const names = new Set(existing.map(item => item.name.trim().toLowerCase()));
    for (let index = 0; index < STARTER_TECHNOLOGIES.length; index++) {
      const item = STARTER_TECHNOLOGIES[index];
      if (names.has(item.name.toLowerCase())) continue;
      await FB.addTechnology({ ...item, order: index });
    }
    toast('Starter skills imported');
    await loadTechnologies();
  } catch (error) {
    console.error(error);
    toast(error?.code === 'permission-denied'
      ? 'Publish the technologies Firestore rule from config.js before importing.'
      : 'Could not import starter skills: ' + error.message, true);
  } finally {
    button.disabled = false;
  }
});

// ── TABS ─────────────────────────────────────────────
document.querySelectorAll('.snav-item[data-tab]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.snav-item').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.adm-tab').forEach(t => t.classList.remove('active'));
    $('tab-' + btn.dataset.tab).classList.add('active');
  });
});

// ── MODALS ───────────────────────────────────────────
document.querySelectorAll('[data-modal]').forEach(btn => {
  btn.addEventListener('click', () => closeModal(btn.dataset.modal));
});
document.querySelectorAll('.adm-modal').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m) m.hidden = true; });
});

function openModal(id)  { $(id).hidden = false; }
function closeModal(id) {
  $(id).hidden = true;
  if (id === 'projectModal') resetProjectForm();
  if (id === 'blogModal')    resetBlogForm();
  if (id === 'techModal')    resetTechnologyForm();
}

// ══════════════════════════════════════════════════════
//  PROJECTS
// ══════════════════════════════════════════════════════
$('addProjectBtn').addEventListener('click', () => {
  resetProjectForm();
  $('pmTitle').textContent = 'Add Project';
  openModal('projectModal');
});

function resetProjectForm() {
  $('projectForm').reset();
  $('pmId').value = '';
  $('pmImgUrl').value = '';
  $('pmImgPreview').hidden = true;
  $('pmImgPreview').removeAttribute('src');
  $('pmImgZone').classList.remove('has-img');
  $('pmBtnLabel').textContent = 'Save Project';
  $('pmPublished').checked = true;
  pmFile = null;
}

async function loadProjects() {
  if (!FB.isReady()) return;
  const list = $('adminProjectsList');
  try {
    const projects = await FB.getAllProjects();
    list.innerHTML = '';
    if (!projects || !projects.length) {
      list.innerHTML = '<div class="adm-empty mono">No projects yet. Add your first one!</div>';
      return;
    }
    projects.forEach(p => list.appendChild(projectCard(p)));
  } catch (e) {
    console.error(e);
    toast('Failed to load projects', false);
  }
}

function projectCard(p) {
  const card = document.createElement('div');
  card.className = 'adm-card';
  card.innerHTML = `
    <div class="adm-card-thumb-placeholder">
      ${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="${esc(p.title)}"
          style="width:100%;height:100%;object-fit:cover;" />` : '🖼'}
    </div>
    <div class="adm-card-body">
      <div class="adm-card-meta">${esc(p.year || '')} · order ${p.order ?? 0}</div>
      <h4 class="adm-card-title">${esc(p.title)}</h4>
      <p class="adm-card-desc">${esc(p.description || '')}</p>
      <div class="adm-card-tags">${(p.tags || []).map(t => `<span class="adm-card-tag">${esc(t)}</span>`).join('')}</div>
      <div class="adm-card-actions">
        <button class="adm-btn adm-btn--ghost adm-btn--sm">Edit</button>
        <button class="adm-btn adm-btn--danger adm-btn--sm">Delete</button>
      </div>
    </div>`;

  const [editBtn, delBtn] = card.querySelectorAll('.adm-card-actions .adm-btn');
  editBtn.addEventListener('click', () => openEditProject(p));
  delBtn.addEventListener('click', () => confirmAndRun(
    `Delete "${p.title}"?`, () => FB.deleteProject(p.id))
    .then(() => { toast('Project deleted'); loadProjects(); })
    .catch(() => {}));
  return card;
}

function openEditProject(p) {
  $('pmTitle').textContent = 'Edit Project';
  $('pmId').value        = p.id;
  $('pmTitle2').value    = p.title || '';
  $('pmYear').value      = p.year || new Date().getFullYear();
  $('pmDesc').value      = p.description || '';
  $('pmGithub').value    = p.githubUrl || '';
  $('pmLive').value      = p.liveUrl || '';
  $('pmTags').value      = (p.tags || []).join(', ');
  $('pmType').value      = p.type || '';
  $('pmOrder').value     = p.order ?? 0;
  $('pmPublished').checked = p.published !== false;
  $('pmImgUrl').value    = p.imageUrl || '';
  pmFile = null;
  if (p.imageUrl) {
    const prev = $('pmImgPreview');
    prev.src = p.imageUrl; prev.hidden = false;
    $('pmImgZone').classList.add('has-img');
  } else {
    $('pmImgPreview').hidden = true;
    $('pmImgZone').classList.remove('has-img');
  }
  $('pmBtnLabel').textContent = 'Update Project';
  openModal('projectModal');
}

// image upload zone
const imgZone = $('pmImgZone');
imgZone.addEventListener('click', e => {
  if (e.target !== $('pmImg')) $('pmImg').click();
});
$('pmImg').addEventListener('change', e => pickImage(e.target.files[0]));
['dragover', 'dragenter'].forEach(ev => imgZone.addEventListener(ev, e => {
  e.preventDefault(); imgZone.classList.add('drag');
}));
['dragleave', 'drop'].forEach(ev => imgZone.addEventListener(ev, e => {
  e.preventDefault(); imgZone.classList.remove('drag');
}));
imgZone.addEventListener('drop', e => pickImage(e.dataTransfer.files[0]));

function pickImage(file) {
  if (!file) return;
  if (!file.type.startsWith('image/')) return toast('Not an image file', true);
  pmFile = file;
  const reader = new FileReader();
  reader.onload = ev => {
    const prev = $('pmImgPreview');
    prev.src = ev.target.result; prev.hidden = false;
    $('pmImgZone').classList.add('has-img');
  };
  reader.readAsDataURL(file);
}

$('projectForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!FB.isReady()) return toast('Firebase not configured', false);

  const title = $('pmTitle2').value.trim();
  const desc  = $('pmDesc').value.trim();
  if (!title || !desc) return toast('Title and description required', false);

  const saveBtn = $('pmSaveBtn');
  saveBtn.disabled = true;
  $('pmBtnLabel').textContent = 'Saving…';

  try {
    let imageUrl = $('pmImgUrl').value;
    if (pmFile) imageUrl = await uploadImage(pmFile);

    const data = {
      title,
      year         : parseInt($('pmYear').value) || new Date().getFullYear(),
      description : desc,
      githubUrl   : $('pmGithub').value.trim(),
      liveUrl     : $('pmLive').value.trim(),
      tags        : splitCsv($('pmTags').value),
      type        : $('pmType').value.trim(),
      order       : parseInt($('pmOrder').value) || 0,
      published   : $('pmPublished').checked,
      imageUrl,
    };

    const id = $('pmId').value;
    if (id) await withTimeout(FB.updateProject(id, data), 15000, 'Save');
    else    await withTimeout(FB.addProject(data), 15000, 'Save');

    toast(id ? 'Project updated' : 'Project added');
    closeModal('projectModal');
    loadProjects();
  } catch (err) {
    console.error(err);
    toast('Save failed: ' + err.message, false);
  } finally {
    saveBtn.disabled = false;
    $('pmBtnLabel').textContent = $('pmId').value ? 'Update Project' : 'Save Project';
  }
});

// ══════════════════════════════════════════════════════
//  BLOG
// ══════════════════════════════════════════════════════
function initQuill() {
  if (quill || typeof Quill === 'undefined') return;
  quill = new Quill('#bmEditor', {
    theme : 'snow',
    placeholder : 'Write your article here…',
    modules : {
      toolbar : [
        [{ header: [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        ['blockquote', 'code-block'],
        [{ list: 'ordered' }, { list: 'bullet' }],
        ['link'], ['clean'],
      ],
    },
  });
}

$('addBlogBtn').addEventListener('click', () => {
  resetBlogForm();
  openModal('blogModal');
});

function resetBlogForm() {
  $('blogForm').reset();
  $('bmId').value = '';
  $('bmCoverUrl').value = '';
  $('bmCoverPreview').hidden = true;
  $('bmCoverPreview').removeAttribute('src');
  $('bmCoverZone').classList.remove('has-img');
  $('bmPublished').checked = false;
  coverZone._file = null;
  if (quill) quill.setContents([]);
  $('bmBtnLabel').textContent = 'Save Post';
}

async function loadBlogs() {
  if (!FB.isReady()) return;
  const list = $('adminBlogList');
  try {
    const blogs = await FB.getAllBlogs();
    list.innerHTML = '';
    if (!blogs.length) {
      list.innerHTML = '<div class="adm-empty mono">No posts yet. Write your first article!</div>';
      return;
    }
    blogs.forEach(b => list.appendChild(blogRow(b)));
  } catch (e) {
    console.error(e);
    toast('Failed to load posts', false);
  }
}

function blogRow(b) {
  const row = document.createElement('div');
  row.className = 'adm-list-item';
  const date = b.createdAt?.toDate ? b.createdAt.toDate().toLocaleDateString() : '—';
  row.innerHTML = `
    ${b.coverUrl ? `<img class="adm-list-thumb" src="${esc(b.coverUrl)}" alt="" />` : ''}
    <div class="adm-list-info">
      <div class="adm-list-title">${esc(b.title)}</div>
      <div class="adm-list-meta">${date} ·
        <span class="adm-badge ${b.published ? 'adm-badge--pub' : 'adm-badge--draft'}">${b.published ? 'Published' : 'Draft'}</span>
      </div>
    </div>
    <div class="adm-list-actions">
      <button class="adm-btn adm-btn--ghost adm-btn--sm">Edit</button>
      <button class="adm-btn adm-btn--danger adm-btn--sm">Delete</button>
    </div>`;

  const [editBtn, delBtn] = row.querySelectorAll('.adm-list-actions .adm-btn');
  editBtn.addEventListener('click', () => openEditBlog(b));
  delBtn.addEventListener('click', () => confirmAndRun(
    `Delete "${b.title}"?`, () => FB.deleteBlog(b.id))
    .then(() => { toast('Post deleted'); loadBlogs(); })
    .catch(() => {}));
  return row;
}

async function openEditBlog(b) {
  $('bmTitle').textContent = 'Edit Post';
  $('bmId').value       = b.id;
  $('bmPostTitle').value = b.title || '';
  $('bmExcerpt').value   = b.excerpt || '';
  $('bmPublished').checked = !!b.published;
  $('bmCoverUrl').value  = b.coverUrl || '';
  if (b.coverUrl) {
    const prev = $('bmCoverPreview');
    prev.src = b.coverUrl; prev.hidden = false;
    $('bmCoverZone').classList.add('has-img');
  }
  if (quill) {
    quill.setContents([]);
    if (b.contentHtml) {
      quill.clipboard.dangerouslyPasteHTML(b.contentHtml);
    }
  }
  $('bmBtnLabel').textContent = 'Update Post';
  openModal('blogModal');
}

// cover upload zone
const coverZone = $('bmCoverZone');
coverZone.addEventListener('click', e => {
  if (e.target !== $('bmCover')) $('bmCover').click();
});
$('bmCover').addEventListener('change', e => pickCover(e.target.files[0]));
['dragover', 'dragenter'].forEach(ev => coverZone.addEventListener(ev, e => {
  e.preventDefault(); coverZone.classList.add('drag');
}));
['dragleave', 'drop'].forEach(ev => coverZone.addEventListener(ev, e => {
  e.preventDefault(); coverZone.classList.remove('drag');
}));
coverZone.addEventListener('drop', e => pickCover(e.dataTransfer.files[0]));

function pickCover(file) {
  if (!file) return;
  if (!file.type.startsWith('image/')) return toast('Not an image file', true);
  const reader = new FileReader();
  reader.onload = ev => {
    const prev = $('bmCoverPreview');
    prev.src = ev.target.result; prev.hidden = false;
    coverZone.classList.add('has-img');
  };
  reader.readAsDataURL(file);
  coverZone._file = file;
}

$('blogForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!FB.isReady()) return toast('Firebase not configured', false);

  const title = $('bmPostTitle').value.trim();
  const html  = quill ? quill.root.innerHTML.trim() : '';
  if (!title) return toast('Post title required', false);
  if (quill && quill.getText().trim().length < 5) return toast('Write some content first', false);

  const saveBtn = $('bmSaveBtn');
  saveBtn.disabled = true;
  $('bmBtnLabel').textContent = 'Saving…';

  try {
    let coverUrl = $('bmCoverUrl').value;
    if (coverZone._file) {
      coverUrl = await uploadImage(coverZone._file);
    }

    const data = {
      title,
      excerpt    : $('bmExcerpt').value.trim() || stripHtml(html).slice(0, 160),
      contentHtml: html,
      coverUrl,
      published  : $('bmPublished').checked,
    };

    const id = $('bmId').value;
    if (id) await withTimeout(FB.updateBlog(id, data), 15000, 'Save');
    else    await withTimeout(FB.addBlog(data), 15000, 'Save');

    toast(id ? 'Post updated' : 'Post published');
    closeModal('blogModal');
    loadBlogs();
  } catch (err) {
    console.error(err);
    toast('Save failed: ' + err.message, false);
  } finally {
    saveBtn.disabled = false;
    $('bmBtnLabel').textContent = $('bmId').value ? 'Update Post' : 'Save Post';
  }
});

// ══════════════════════════════════════════════════════
//  KNOWLEDGE BASE
// ══════════════════════════════════════════════════════
$('reindexKnowledgeBtn').addEventListener('click', async () => {
  const token = window.prompt('Enter the admin re-index token configured on the server.');
  if (!token) return;
  try {
    const res = await withTimeout(fetch(window.portfolioApiUrl('/api/knowledge/reindex'), {
      method: 'POST',
      headers: { 'x-admin-reindex-token': token },
    }).then(r => r.json()), 15000, 'Re-index');
    if (!res.success) throw new Error(res.error || 'Re-index failed');
    toast('Knowledge cache cleared');
  } catch (err) {
    toast(err.message || 'Re-index failed', true);
  }
});

$('addKnowledgeBtn').addEventListener('click', () => {
  $('knowledgeForm').reset();
  $('kmId').value = '';
  openModal('knowledgeModal');
});

async function loadKnowledge() {
  if (!FB.isReady()) return;
  const list = $('adminKnowledgeList');
  try {
    const entries = await FB.getKnowledge();
    list.innerHTML = '';
    if (!entries.length) {
      list.innerHTML = '<div class="adm-empty mono">No entries yet. Add Q&A pairs for the chatbot!</div>';
      return;
    }
    entries.forEach(k => {
      const row = document.createElement('div');
      row.className = 'adm-list-item';
      row.innerHTML = `
        <div class="adm-list-info">
          <div class="adm-list-title">${esc(k.question)}</div>
          <div class="adm-list-meta">${esc((k.answer || '').slice(0, 90))}…</div>
        </div>
        <div class="adm-list-actions">
          <button class="adm-btn adm-btn--ghost adm-btn--sm">Edit</button>
          <button class="adm-btn adm-btn--danger adm-btn--sm">Delete</button>
        </div>`;
      const [editBtn, delBtn] = row.querySelectorAll('.adm-list-actions .adm-btn');
      editBtn.addEventListener('click', () => {
        $('kmId').value      = k.id;
        $('kmQuestion').value = k.question || '';
        $('kmAnswer').value   = k.answer || '';
        $('kmKeywords').value = (k.keywords || []).join(', ');
        openModal('knowledgeModal');
      });
      delBtn.addEventListener('click', () => confirmAndRun(
        `Delete entry "${k.question}"?`, () => FB.deleteKnowledge(k.id))
        .then(() => { toast('Entry deleted'); loadKnowledge(); })
        .catch(() => {}));
      list.appendChild(row);
    });
  } catch (e) {
    console.error(e);
    toast('Failed to load knowledge base', false);
  }
}

$('knowledgeForm').addEventListener('submit', async e => {
  e.preventDefault();
  if (!FB.isReady()) return toast('Firebase not configured', false);

  const question = $('kmQuestion').value.trim();
  const answer   = $('kmAnswer').value.trim();
  if (!question || !answer) return toast('Question and answer required', false);

  const data = {
    question,
    answer,
    keywords: splitCsv($('kmKeywords').value),
  };
  const id = $('kmId').value;
  try {
    if (id) await withTimeout(FB.updateKnowledge(id, data), 15000, 'Save');
    else    await withTimeout(FB.addKnowledge(data), 15000, 'Save');
    toast(id ? 'Entry updated' : 'Entry added');
    closeModal('knowledgeModal');
    loadKnowledge();
  } catch (err) {
    console.error(err);
    toast('Save failed: ' + err.message, false);
  }
});

// ══════════════════════════════════════════════════════
//  MESSAGES
// ══════════════════════════════════════════════════════
$('refreshMsgsBtn').addEventListener('click', loadMessages);

async function loadMessages() {
  if (!FB.isReady()) return;
  const list = $('adminMessagesList');
  try {
    const msgs = await FB.getMessages();
    list.innerHTML = '';
    const unread = msgs.filter(m => !m.read).length;
    updateMsgBadge(unread);
    if (!msgs.length) {
      list.innerHTML = '<div class="adm-empty mono">No messages yet.</div>';
      return;
    }
    msgs.forEach(m => list.appendChild(messageRow(m)));
  } catch (e) {
    console.error(e);
    toast('Failed to load messages', false);
  }
}

function updateMsgBadge(n) {
  const badge = $('msgBadge');
  badge.hidden = n === 0;
  badge.textContent = n;
}

function messageRow(m) {
  const date = m.timestamp?.toDate ? m.timestamp.toDate().toLocaleString() : '—';
  const row = document.createElement('div');
  row.className = 'adm-list-item' + (m.read ? '' : ' adm-list-item--unread');
  row.innerHTML = `
    <div class="adm-list-info">
      <div class="adm-list-title">${esc(m.name)}</div>
      <div class="adm-list-meta">${esc(m.email)} · ${date} ·
        <span class="adm-badge ${m.read ? 'adm-badge--read' : 'adm-badge--unread'}">${m.read ? 'Read' : 'New'}</span>
      </div>
    </div>
    <div class="adm-list-actions">
      <button class="adm-btn adm-btn--ghost adm-btn--sm">Open</button>
      <button class="adm-btn adm-btn--danger adm-btn--sm">Delete</button>
    </div>`;

  const [openBtn, delBtn] = row.querySelectorAll('.adm-list-actions .adm-btn');
  openBtn.addEventListener('click', async () => {
    $('msgModalBody').innerHTML = `
      <div class="adm-msg-field">
        <span class="adm-msg-field-label">From</span>
        <span class="adm-msg-field-val"><strong>${esc(m.name)}</strong><br />${esc(m.email)} · ${date}</span>
      </div>
      <div class="adm-msg-field">
        <span class="adm-msg-field-label">Message</span>
        <p class="adm-msg-field-val">${esc(m.message).replace(/\n/g, '<br>')}</p>
      </div>
      <a class="adm-btn adm-btn--primary" href="mailto:${esc(m.email)}?subject=Re: Your message on my portfolio">Reply ↗</a>`;
    openModal('messageModal');
    if (!m.read) {
      await FB.markMessageRead(m.id);
      row.classList.remove('adm-list-item--unread');
      loadBadgeOnly();
    }
  });
  delBtn.addEventListener('click', () => confirmAndRun(
    `Delete message from ${m.name}?`, () => FB.deleteMessage(m.id))
    .then(() => { toast('Message deleted'); loadMessages(); })
    .catch(() => {}));
  return row;
}

async function loadBadgeOnly() {
  try {
    const msgs = await FB.getMessages();
    updateMsgBadge(msgs.filter(m => !m.read).length);
  } catch (_) {}
}

// ══════════════════════════════════════════════════════
//  HELPERS
// ══════════════════════════════════════════════════════
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function splitCsv(s) {
  return String(s || '').split(',').map(x => x.trim()).filter(Boolean);
}

function stripHtml(html) {
  const d = document.createElement('div');
  d.innerHTML = html;
  return d.textContent || '';
}

function confirmAndRun(msg, fn) {
  if (window.confirm(msg)) return fn();
  return Promise.reject(new Error('cancelled'));
}

// Fails loudly if Firestore never responds (e.g. database not created / rules deny)
function withTimeout(promise, ms = 15000, label = 'Request') {
  return Promise.race([
    promise,
    new Promise((_, rej) => setTimeout(() =>
      rej(new Error(label + ' timed out — check Firestore Database is created and rules are published.')), ms)),
  ]);
}

// Compress images below Firestore's document-size limit.
function compressImage(file, maxDim = 1280, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          if (!context) return reject(new Error('Image compression is unavailable in this browser.'));

          for (const dimensionScale of [1, 0.85, 0.7, 0.55]) {
            canvas.width = Math.round(img.width * scale * dimensionScale);
            canvas.height = Math.round(img.height * scale * dimensionScale);
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.drawImage(img, 0, 0, canvas.width, canvas.height);
            for (const qualityScale of [1, 0.82, 0.65, 0.5]) {
              const dataUrl = canvas.toDataURL('image/jpeg', quality * qualityScale);
              if (dataUrl.length <= 900000) return resolve(dataUrl);
            }
          }
          reject(new Error('Image is still too large after compression. Choose a smaller image.'));
        } catch (err) { reject(err); }
      };
      img.onerror = () => reject(new Error('Could not read image file'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

// Upload an image as a compressed data URL stored in Firestore.
async function uploadImage(file) {
  return compressImage(file);
}
