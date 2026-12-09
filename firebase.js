/* ═══════════════════════════════════════════════════════
   firebase.js  —  Firebase init + helper functions
   Depends on: config.js loaded before this file
═══════════════════════════════════════════════════════ */

// ── INIT ──────────────────────────────────────────────
let _db, _auth, _storage, _firebaseReady = false;

function initFirebase() {
  try {
    if (!CONFIG || !CONFIG.firebase || CONFIG.firebase.apiKey === 'YOUR_FIREBASE_API_KEY') {
      console.warn('[Firebase] config.js not filled in — running in static mode.');
      return false;
    }
    if (!firebase.apps.length) {
      firebase.initializeApp(CONFIG.firebase);
    }
    _db      = firebase.firestore();
    _auth    = firebase.auth();
    _storage = firebase.storage();
    _firebaseReady = true;
    return true;
  } catch (e) {
    console.error('[Firebase] Init failed:', e);
    return false;
  }
}

const isReady = () => _firebaseReady;

// ── PROJECTS ──────────────────────────────────────────
async function getProjects() {
  if (!_firebaseReady) return null;
  const snap = await _db.collection('projects').orderBy('order', 'asc').get();
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .filter(p => p.published !== false);
}

async function getAllProjects() {
  if (!_firebaseReady) return null;
  const snap = await _db.collection('projects').orderBy('order', 'asc').get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

async function addProject(data) {
  return _db.collection('projects').add({
    ...data,
    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
  });
}

async function updateProject(id, data) {
  return _db.collection('projects').doc(id).update(data);
}

async function deleteProject(id) {
  return _db.collection('projects').doc(id).delete();
}

// ── TECHNOLOGIES ──────────────────────────────────────
async function getTechnologies() {
  if (!_firebaseReady) return null;
  const snap = await _db.collection('technologies').get();
  return snap.docs
    .map(doc => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
}

async function addTechnology(data) {
  return _db.collection('technologies').add({
    ...data,
    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
  });
}

async function updateTechnology(id, data) {
  return _db.collection('technologies').doc(id).update({
    ...data,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
  });
}

async function deleteTechnology(id) {
  return _db.collection('technologies').doc(id).delete();
}

// ── PUBLIC PROFILE ────────────────────────────────────
async function getProfile() {
  if (!_firebaseReady) return null;
  const doc = await _db.collection('profile').doc('public').get();
  return doc.exists ? doc.data() : null;
}

async function saveProfile(data) {
  return _db.collection('profile').doc('public').set({
    ...data,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
  }, { merge: true });
}

// ── BLOGS ─────────────────────────────────────────────
async function getPublishedBlogs() {
  if (!_firebaseReady) return null;
  // No orderBy here — where+orderBy needs a composite index; sort client-side instead
  const snap = await _db.collection('blogs')
    .where('published', '==', true)
    .get();
  const blogs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  blogs.sort((a, b) => {
    const ta = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const tb = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return tb - ta;
  });
  return blogs;
}

async function getAllBlogs() {
  const snap = await _db.collection('blogs').orderBy('createdAt', 'desc').get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

async function getBlogById(id) {
  const doc = await _db.collection('blogs').doc(id).get();
  return doc.exists ? { id: doc.id, ...doc.data() } : null;
}

async function addBlog(data) {
  return _db.collection('blogs').add({
    ...data,
    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
  });
}

async function updateBlog(id, data) {
  return _db.collection('blogs').doc(id).update({
    ...data,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
  });
}

async function deleteBlog(id) {
  return _db.collection('blogs').doc(id).delete();
}

// ── KNOWLEDGE BASE ────────────────────────────────────
async function getKnowledge() {
  if (!_firebaseReady) return [];
  const snap = await _db.collection('knowledge').get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

async function addKnowledge(data) {
  return _db.collection('knowledge').add({
    ...data,
    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
  });
}

async function updateKnowledge(id, data) {
  return _db.collection('knowledge').doc(id).update(data);
}

async function deleteKnowledge(id) {
  return _db.collection('knowledge').doc(id).delete();
}

// ── MESSAGES ─────────────────────────────────────────
async function saveMessage(data) {
  if (!_firebaseReady) return null;
  return _db.collection('messages').add({
    ...data,
    read     : false,
    timestamp: firebase.firestore.FieldValue.serverTimestamp(),
  });
}

async function getMessages() {
  const snap = await _db.collection('messages').orderBy('timestamp', 'desc').get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

async function markMessageRead(id) {
  return _db.collection('messages').doc(id).update({ read: true });
}

async function deleteMessage(id) {
  return _db.collection('messages').doc(id).delete();
}

// ── STORAGE ──────────────────────────────────────────
async function uploadFile(file, path) {
  const ref  = _storage.ref(path);
  const snap = await ref.put(file);
  return snap.ref.getDownloadURL();
}

// ── AUTH ─────────────────────────────────────────────
async function signIn(email, password) {
  return _auth.signInWithEmailAndPassword(email, password);
}

async function signOut() {
  return _auth.signOut();
}

async function sendPasswordReset(email) {
  return _auth.sendPasswordResetEmail(email);
}

function onAuthChange(cb) {
  return _auth.onAuthStateChanged(cb);
}

function currentUser() {
  return _auth ? _auth.currentUser : null;
}

// ── EXPORT ───────────────────────────────────────────
const FB = {
  init      : initFirebase,
  isReady,
  getProjects, getAllProjects, addProject, updateProject, deleteProject,
  getTechnologies, addTechnology, updateTechnology, deleteTechnology,
  getProfile, saveProfile,
  getPublishedBlogs, getAllBlogs, getBlogById, addBlog, updateBlog, deleteBlog,
  getKnowledge, addKnowledge, updateKnowledge, deleteKnowledge,
  saveMessage, getMessages, markMessageRead, deleteMessage,
  uploadFile,
  signIn, signOut, sendPasswordReset, onAuthChange, currentUser,
  db: () => _db,
};
