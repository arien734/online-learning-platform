// ── State ────────────────────────────────────────────────────
let currentUser  = null;
let allCourses   = [];
let authMode     = 'login';   // 'login' | 'signup'

// ── Seed courses for demo when no backend is connected ───────
const DEMO_COURSES = [
  { _id:'1', emoji:'💻', tag:'Tech',        title:'Full-Stack Web Development', studentCount:3200, rating:4.8, duration:'42h', price:1499, isFree:false, bgColor:'#E6F1FB' },
  { _id:'2', emoji:'🐍', tag:'Programming', title:'Python for Beginners',        studentCount:5100, rating:4.9, duration:'20h', price:0,    isFree:true,  bgColor:'#EAF3DE' },
  { _id:'3', emoji:'🎨', tag:'Design',      title:'UI/UX Design Fundamentals',   studentCount:2800, rating:4.7, duration:'28h', price:999,  isFree:false, bgColor:'#FBEAF0' },
  { _id:'4', emoji:'📊', tag:'Data',        title:'Data Science with Python',    studentCount:1900, rating:4.6, duration:'36h', price:1999, isFree:false, bgColor:'#FAEEDA' },
  { _id:'5', emoji:'🤖', tag:'AI/ML',       title:'Machine Learning Basics',     studentCount:4000, rating:4.8, duration:'32h', price:2499, isFree:false, bgColor:'#EEEDFE' },
  { _id:'6', emoji:'📱', tag:'Mobile',      title:'React Native for Beginners',  studentCount:1400, rating:4.5, duration:'24h', price:0,    isFree:true,  bgColor:'#E1F5EE' },
];

// ── Init ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('lp_token');
  if (token) initAuthedState();
  loadCourses();
});

// ── Page routing ─────────────────────────────────────────────
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => {
    p.classList.toggle('active',  p.id === 'page-' + name);
    p.classList.toggle('hidden', p.id !== 'page-' + name);
  });
  document.querySelectorAll('.nav-link').forEach(a => {
    a.classList.toggle('active', a.dataset.page === name);
  });
  if (name === 'dashboard') {
    if (!currentUser) { openModal('login'); return; }
    loadDashboard();
  }
}

// ── Auth state helpers ────────────────────────────────────────
function initAuthedState() {
  try {
    const u = JSON.parse(localStorage.getItem('lp_user') || 'null');
    if (!u) return;
    currentUser = u;
    applyAuthUI();
  } catch (_) { logout(); }
}

function applyAuthUI() {
  document.querySelectorAll('.guest-only').forEach(el => el.classList.add('hidden'));
  document.querySelectorAll('.auth-only').forEach(el => el.classList.remove('hidden'));

  const initials = (currentUser.name || 'LP')
    .split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  document.getElementById('user-avatar').textContent = initials;
  document.getElementById('user-menu-name').textContent = currentUser.name || 'Learner';
}

function logout() {
  localStorage.removeItem('lp_token');
  localStorage.removeItem('lp_user');
  currentUser = null;
  document.querySelectorAll('.guest-only').forEach(el => el.classList.remove('hidden'));
  document.querySelectorAll('.auth-only').forEach(el => el.classList.add('hidden'));
  showPage('home');
  toast('Logged out successfully');
}

function toggleUserMenu() {
  document.getElementById('user-menu').classList.toggle('hidden');
}
document.addEventListener('click', (e) => {
  const menu = document.getElementById('user-menu');
  if (!menu.classList.contains('hidden') && !e.target.closest('.nav-actions')) {
    menu.classList.add('hidden');
  }
});

// ── Modal ─────────────────────────────────────────────────────
function openModal(mode) {
  authMode = mode;
  const isLogin = mode === 'login';
  document.getElementById('modal-title').textContent   = isLogin ? 'Log in' : 'Create account';
  document.getElementById('modal-sub').textContent     = isLogin ? 'Welcome back to LearnPath' : 'Join thousands of learners';
  document.getElementById('auth-btn').textContent      = isLogin ? 'Log in' : 'Sign up free';
  document.getElementById('signup-name-field').classList.toggle('hidden', isLogin);
  document.getElementById('modal-switch').innerHTML    = isLogin
    ? `Don't have an account? <a onclick="openModal('signup')">Sign up free</a>`
    : `Already have an account? <a onclick="openModal('login')">Log in</a>`;
  document.getElementById('auth-error').classList.add('hidden');
  document.getElementById('modal-overlay').classList.remove('hidden');
  setTimeout(() => document.getElementById(isLogin ? 'auth-email' : 'auth-name').focus(), 50);
}
function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}
function overlayClose(e) {
  if (e.target.id === 'modal-overlay') closeModal();
}

// ── Auth submit ───────────────────────────────────────────────
async function submitAuth() {
  const btn = document.getElementById('auth-btn');
  const errEl = document.getElementById('auth-error');
  errEl.classList.add('hidden');
  btn.textContent = 'Please wait…';
  btn.disabled = true;

  const email    = document.getElementById('auth-email').value.trim();
  const password = document.getElementById('auth-password').value;
  const name     = document.getElementById('auth-name')?.value.trim();

  try {
    let data;
    if (authMode === 'login') {
      data = await api.login({ email, password });
    } else {
      if (!name) { showAuthError('Please enter your full name'); return; }
      data = await api.register({ name, email, password });
    }
    localStorage.setItem('lp_token', data.token);
    localStorage.setItem('lp_user', JSON.stringify(data.user));
    currentUser = data.user;
    applyAuthUI();
    closeModal();
    toast(`Welcome${authMode === 'signup' ? ' to LearnPath' : ' back'}, ${data.user.name.split(' ')[0]}! 🎉`, 'success');
    loadDashboard();
  } catch (err) {
    showAuthError(err.message || 'Something went wrong. Please try again.');
  } finally {
    btn.disabled = false;
    btn.textContent = authMode === 'login' ? 'Log in' : 'Sign up free';
  }
}
function showAuthError(msg) {
  const el = document.getElementById('auth-error');
  el.textContent = msg;
  el.classList.remove('hidden');
}

// Allow Enter key in form
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !document.getElementById('modal-overlay').classList.contains('hidden')) {
    submitAuth();
  }
});

// ── Load courses ──────────────────────────────────────────────
async function loadCourses() {
  try {
    const data = await api.getCourses();
    allCourses = data.courses || [];
  } catch (_) {
    allCourses = DEMO_COURSES;  // fall back to demo data if backend not running
  }
  renderCourses(allCourses);
}

function renderCourses(list) {
  const grid = document.getElementById('courses-grid');
  if (!list.length) {
    grid.innerHTML = '<div class="loading-spinner">No courses found.</div>';
    return;
  }
  grid.innerHTML = list.map(c => {
    const price = c.isFree || c.price === 0 ? 'Free' : `₹${c.price.toLocaleString()}`;
    const badge = c.isFree || c.price === 0 ? 'free' : 'pro';
    const count = c.studentCount ?? (c.students?.length ?? 0);
    const countStr = count >= 1000 ? (count / 1000).toFixed(1) + 'k' : count;
    return `
    <div class="course-card" onclick="handleEnroll('${c._id}')">
      <div class="course-thumb" style="background:${c.bgColor || '#E1F5EE'}">
        ${c.emoji || '📚'}
        <span class="course-badge badge-${badge}">${badge === 'free' ? 'Free' : 'Pro'}</span>
      </div>
      <div class="course-body">
        <div class="course-tag">${c.tag}</div>
        <div class="course-title">${c.title}</div>
        <div class="course-meta">
          <span class="course-rating"><i class="ti ti-star-filled" style="font-size:11px"></i> ${c.rating}</span>
          <span>${countStr} students</span>
          <span><i class="ti ti-clock" style="font-size:11px;vertical-align:-1px"></i> ${c.duration}</span>
        </div>
        <div class="course-footer">
          <span class="course-price">${price}</span>
          <span class="course-enroll">Enrol now →</span>
        </div>
      </div>
    </div>`;
  }).join('');
}

function filterCourses() {
  const search = document.getElementById('course-search').value.toLowerCase();
  const tag    = document.getElementById('tag-filter').value;
  const filtered = allCourses.filter(c => {
    const matchSearch = !search || c.title.toLowerCase().includes(search) || c.tag.toLowerCase().includes(search);
    const matchTag    = !tag || c.tag === tag;
    return matchSearch && matchTag;
  });
  renderCourses(filtered);
}

// ── Enroll ────────────────────────────────────────────────────
async function handleEnroll(courseId) {
  if (!currentUser) { openModal('login'); return; }
  try {
    await api.enroll(courseId);
    toast('Enrolled successfully! 🎉', 'success');
    loadDashboard();
    showPage('dashboard');
  } catch (err) {
    if (err.message.includes('Already enrolled')) {
      showPage('dashboard');
    } else {
      toast(err.message, 'error');
    }
  }
}

// ── Dashboard ─────────────────────────────────────────────────
async function loadDashboard() {
  document.getElementById('dash-welcome').textContent =
    `Welcome back, ${currentUser?.name?.split(' ')[0] || 'Learner'} 👋`;

  try {
    const { dashboard: d } = await api.dashboard();

    document.getElementById('m-enrolled').textContent  = d.totalEnrolled;
    document.getElementById('m-completed').textContent = d.completed;
    document.getElementById('m-streak').textContent    = d.streak;
    document.getElementById('m-hours').textContent     = d.hoursLearned;

    // Progress list
    const pl = document.getElementById('progress-list');
    if (!d.enrolledCourses?.length) {
      pl.innerHTML = '<p class="empty-state">Enrol in a course to see progress here.</p>';
    } else {
      pl.innerHTML = d.enrolledCourses.map(e => {
        const title = e.course?.title || 'Course';
        const pct   = e.progress || 0;
        const color = pct >= 80 ? 'var(--brand)' : pct >= 50 ? 'var(--accent)' : 'var(--amber)';
        return `
        <div class="progress-item">
          <div class="progress-row">
            <span>${title}</span>
            <span class="progress-pct" style="color:${color}">${pct}%</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width:${pct}%;background:${color}"></div>
          </div>
        </div>`;
      }).join('');
    }

    // Player
    renderPlayer(d.enrolledCourses);

  } catch (_) {
    // Backend not connected — show placeholder dashboard
    document.getElementById('m-enrolled').textContent  = '0';
    document.getElementById('m-completed').textContent = '0';
    document.getElementById('m-streak').textContent    = '1';
    document.getElementById('m-hours').textContent     = '0';
  }
}

function renderPlayer(enrolled) {
  const area = document.getElementById('player-area');
  if (!enrolled?.length) {
    area.innerHTML = `
      <div class="player-empty">
        <i class="ti ti-books" style="font-size:40px;color:var(--text3)"></i>
        <p>You're not enrolled in any course yet.</p>
        <button class="btn btn-primary" onclick="showPage('courses')">Browse courses</button>
      </div>`;
    return;
  }
  const first = enrolled[0];
  const course = first.course;
  const lessons = course?.lessons?.length
    ? course.lessons
    : [
        { order:1, title:'Introduction',      duration:'10m' },
        { order:2, title:'Core Concepts',     duration:'18m' },
        { order:3, title:'Hands-on Practice', duration:'25m' },
        { order:4, title:'Project Work',      duration:'30m' },
        { order:5, title:'Final Assessment',  duration:'15m' },
      ];

  area.innerHTML = `
    <div class="player-layout">
      <div>
        <div class="video-box">
          <button class="play-btn" onclick="toast('Video player coming soon!', 'success')">
            <i class="ti ti-player-play"></i>
          </button>
          <span>${course?.title || 'Your course'} — Lesson 1</span>
        </div>
        <div class="player-controls">
          <button class="btn btn-ghost"><i class="ti ti-arrow-left"></i> Prev</button>
          <button class="btn btn-primary">Next <i class="ti ti-arrow-right"></i></button>
          <button class="btn btn-ghost" style="margin-left:auto"><i class="ti ti-download"></i> Resources</button>
        </div>
      </div>
      <div class="curriculum">
        <div class="curr-head"><i class="ti ti-list" style="vertical-align:-2px;margin-right:4px"></i>Curriculum</div>
        ${lessons.slice(0, 6).map((l, i) => `
          <div class="curr-item${i === 0 ? ' active' : ''}" onclick="selectLesson(this)">
            <div class="curr-num">${l.order ?? i + 1}</div>
            <span>${l.title}</span>
            <span class="curr-dur">${i < (first.completedLessons?.length ?? 0) ? '<i class="ti ti-check" style="color:var(--brand)"></i>' : (l.duration || '—')}</span>
          </div>`).join('')}
      </div>
    </div>`;
}

function selectLesson(el) {
  document.querySelectorAll('.curr-item').forEach(i => i.classList.remove('active'));
  el.classList.add('active');
}

// ── Toast ─────────────────────────────────────────────────────
let toastTimer;
function toast(msg, type = '') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'toast' + (type ? ' ' + type : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
}
