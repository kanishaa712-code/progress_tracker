
let courses = JSON.parse(localStorage.getItem("learningOS_courses")) || [
  { id: 1, title: "Modern JavaScript", lessons: 10, completed: 0, icon: "fa-code" },
  { id: 2, title: "CSS Mastery", lessons: 8, completed: 0, icon: "fa-palette" }
];
let player = JSON.parse(localStorage.getItem("learningOS_player")) || { xp: 0, level: 1 };
let leaderboard = [
  { name: "NeoRacer",   xp: 2400, you: false },
  { name: "CodeWitch",  xp: 1900, you: false },
  { name: "YOU",        xp: 0,    you: true  },
  { name: "ByteHunter", xp: 800,  you: false },
  { name: "PixelSage",  xp: 400,  you: false }
];


let timerInterval = null;
let timeLeft      = 25 * 60;
let isRunning     = false;

function toggleFocus() {
  const o = document.getElementById('focusOverlay');
  o.style.display = o.style.display === 'flex' ? 'none' : 'flex';
  updateTimerDisplay();
}

function handleTimer() {
  const btn = document.getElementById('focusBtn');
  if (isRunning) {
    clearInterval(timerInterval);
    isRunning = false;
    btn.innerHTML = '▶ RESUME SESSION';
  } else {
    isRunning = true;
    btn.innerHTML = '⏸ PAUSE SESSION';
    timerInterval = setInterval(() => {
      timeLeft--;
      updateTimerDisplay();
      if (timeLeft <= 0) { clearInterval(timerInterval); finishFocus(); }
    }, 1000);
  }
}

function updateTimerDisplay() {
  const m = Math.floor(timeLeft / 60);
  const s = timeLeft % 60;
  document.getElementById('timer').innerText =
    `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

function exitFocus() {
  clearInterval(timerInterval);
  isRunning = false;
  timeLeft  = 25 * 60;
  updateTimerDisplay();
  document.getElementById('focusBtn').innerHTML = '▶ START SESSION';
  document.getElementById('focusOverlay').style.display = 'none';
}

function finishFocus() {
  exitFocus();
  addXP(100);
  fireConfetti();
  showToast('🏆 Focus Session Done! +100 XP');
}


function renderCourses(list) {
  const container  = document.getElementById('courses-container');
  const toRender   = list || courses;

  container.innerHTML = toRender.map((course, i) => {
    const pct  = Math.round((course.completed / course.lessons) * 100);
    const done = course.completed >= course.lessons;
    return `
      <div class="course-card" style="animation-delay:${i * 0.06}s">
        <i class="fa-solid fa-trash delete-btn" onclick="deleteCourse(${course.id})"></i>
        <div class="course-icon-wrap">
          <i class="fa-solid ${course.icon}"></i>
        </div>
        <div class="course-title">${course.title}</div>
        <div class="course-meta">${course.completed} / ${course.lessons} LESSONS</div>
        <div class="progress-bg">
          <div class="progress-bar" style="width:${pct}%"></div>
        </div>
        <div class="progress-txt">
          <span>${pct}% complete</span>
          <span>${done ? '✓ DONE' : 'In Progress'}</span>
        </div>
        <button class="btn-complete ${done ? 'btn-done' : ''}"
          ${done ? '' : `onclick="completeLesson(${course.id})"`}>
          <span>${done ? '✓ COMPLETED' : 'Complete Lesson'}</span>
        </button>
      </div>`;
  }).join('') ||
  `<div style="color:var(--muted);font-size:14px;padding:30px;text-align:center;letter-spacing:1px;">
    NO COURSES FOUND
  </div>`;
}

function filterCourses(val) {
  const filtered = courses.filter(c =>
    c.title.toLowerCase().includes(val.toLowerCase())
  );
  renderCourses(filtered);
}

function completeLesson(id) {
  const c = courses.find(x => x.id === id);
  if (c && c.completed < c.lessons) {
    c.completed++;
    try { document.getElementById('popSound').play(); } catch(e) {}
    addXP(25);
    if (c.completed === c.lessons) showCert(c.title);
    saveAll();
    showToast(`+25 XP — Lesson Complete! 🔥`);
  }
}

function deleteCourse(id) {
  if (confirm('Remove this course?')) {
    courses = courses.filter(c => c.id !== id);
    saveAll();
  }
}

function addNewCourse() {
  const title   = document.getElementById('newCourseTitle').value.trim();
  const lessons = parseInt(document.getElementById('newCourseLessons').value) || 10;
  const icon    = document.getElementById('newCourseIcon').value;
  if (!title) { alert('Please enter a course title.'); return; }
  courses.push({ id: Date.now(), title, lessons, completed: 0, icon });
  document.getElementById('newCourseTitle').value = '';
  toggleCourseModal();
  saveAll();
  showToast('Course created! 🚀');
}


function addXP(amt) {
  player.xp += amt;
  if (player.xp >= 100) {
    player.level++;
    player.xp = player.xp - 100;
    fireConfetti();
    try { document.getElementById('levelSound').play(); } catch(e) {}
    showToast(`⚡ LEVEL UP! Now Level ${player.level}`);
  }
  updateUI();
}

/* ================= UI UPDATE ================= */
function updateUI() {
  const done  = courses.reduce((s, c) => s + c.completed, 0);
  const total = courses.reduce((s, c) => s + c.lessons, 0);
  const pct   = total ? Math.round((done / total) * 100) : 0;

  const levelNames = [
    '', 'Beginner', 'Explorer', 'Coder', 'Developer',
    'Expert', 'Master', 'Titan', 'Legend', 'Champion', 'Overlord'
  ];
  const lName = levelNames[player.level] || `Level ${player.level}`;

  // Stats grid
  document.getElementById('stats-grid').innerHTML = `
    <div class="stat-card">
      <div class="stat-num">${pct}%</div>
      <div class="stat-label">Completion Rate</div>
      <div class="stat-icon"><i class="fa-solid fa-chart-pie"></i></div>
    </div>
    <div class="stat-card">
      <div class="stat-num">${player.level}</div>
      <div class="stat-label">Current Level</div>
      <div class="stat-icon"><i class="fa-solid fa-crown"></i></div>
    </div>
    <div class="stat-card">
      <div class="stat-num">${done}</div>
      <div class="stat-label">Lessons Done</div>
      <div class="stat-icon"><i class="fa-solid fa-check-circle"></i></div>
    </div>`;

  // Header & sidebar XP
  document.getElementById('player-stats-header').innerText = `LVL ${player.level} · ${player.xp} XP`;
  document.getElementById('xp-num').innerText   = `${player.xp} / 100 XP`;
  document.getElementById('xp-fill').style.width = `${player.xp}%`;
  document.getElementById('level-txt').innerText = `Level ${player.level} — ${lName}`;

  // Leaderboard
  leaderboard.find(p => p.you).xp = player.xp + (player.level - 1) * 100;
  leaderboard.sort((a, b) => b.xp - a.xp);
  const rankClasses = ['gold', 'silver', 'bronze'];

  document.getElementById('leaderboard-list').innerHTML = leaderboard.map((p, i) => `
    <div class="lb-item ${p.you ? 'lb-you' : ''}">
      <div class="lb-rank ${rankClasses[i] || ''}">${i + 1}</div>
      <div class="lb-avatar">${p.name[0]}</div>
      <div class="lb-name">${p.name}${p.you ? ' (You)' : ''}</div>
      <div class="lb-score">${p.xp} XP</div>
    </div>`).join('');
}

/* ================= SAVE ================= */
function saveAll() {
  localStorage.setItem('learningOS_courses', JSON.stringify(courses));
  localStorage.setItem('learningOS_player',  JSON.stringify(player));
  renderCourses();
  updateUI();
}

/* ================= AI ASSISTANT ================= */
const aiReplies = {
  study: [
    "25 min focus + 5 min break = Pomodoro power! ⏱",
    "Consistency > intensity. Daily 30 mins beats weekend marathons.",
    "Review old lessons before new ones. Spaced repetition FTW! 🧠"
  ],
  tip: [
    "Use rubber duck debugging — explain code out loud.",
    "Take notes by hand. It wires concepts into long-term memory.",
    "Build real projects. Tutorials alone won't make you a developer."
  ],
  default: [
    "Keep pushing! Every lesson is a win. 🔥",
    "You're on your way to mastery. Trust the process!",
    "Stay consistent and the results will blow your mind. ⚡"
  ]
};

function askAI() {
  const input = document.getElementById('aiInput');
  const chat  = document.getElementById('aiChat');
  if (!input.value.trim()) return;

  chat.innerHTML += `<div class="msg user-msg">${input.value}</div>`;
  const q = input.value.toLowerCase();
  input.value = '';

  const pool =
    q.includes('study') || q.includes('learn') ? aiReplies.study :
    q.includes('tip')   || q.includes('help')  ? aiReplies.tip   :
    aiReplies.default;

  const response = pool[Math.floor(Math.random() * pool.length)];

  setTimeout(() => {
    const div = document.createElement('div');
    div.className = 'msg ai-msg';
    chat.appendChild(div);
    let i = 0;
    function type() {
      if (i < response.length) {
        div.innerHTML += response.charAt(i++);
        setTimeout(type, 22);
        chat.scrollTop = 9999;
      }
    }
    type();
  }, 400);

  chat.scrollTop = 9999;
}


function showCert(name) {
  document.getElementById('cert-course-name').innerText = name;
  document.getElementById('cert-date').innerText =
    new Date().toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' });
  document.getElementById('certModal').style.display = 'flex';
  fireConfetti();
}
function closeCert() {
  document.getElementById('certModal').style.display = 'none';
}


function toggleCourseModal() {
  const m = document.getElementById('courseModal');
  m.style.display = m.style.display === 'flex' ? 'none' : 'flex';
}
function toggleAI() {
  const p = document.getElementById('aiAssistant');
  p.style.display = p.style.display === 'flex' ? 'none' : 'flex';
}
function resetData() {
  if (confirm('Clear all progress? This cannot be undone.')) {
    localStorage.clear();
    location.reload();
  }
}


let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.innerText = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}


function fireConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx    = canvas.getContext('2d');
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors  = ['#00fff7', '#ff00aa', '#ffe600', '#ffffff', '#ff6600'];
  let particles = Array.from({ length: 120 }, () => ({
    x:   Math.random() * canvas.width,
    y:   -20,
    vx:  (Math.random() - 0.5) * 4,
    vy:  Math.random() * 6 + 2,
    c:   colors[Math.floor(Math.random() * colors.length)],
    r:   Math.random() * 5 + 2,
    rot: Math.random() * 360,
    spin:Math.random() * 10 - 5
  }));

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.rot += p.spin;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot * Math.PI / 180);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 2);
      ctx.restore();
    });
    particles = particles.filter(p => p.y < canvas.height + 50);
    if (particles.length > 0) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  draw();
}


function updateClock() {
  document.getElementById('time-display').innerText =
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}


window.onload = () => {
  saveAll();
  updateClock();
  setInterval(updateClock, 1000);

  
  ['focusOverlay', 'courseModal', 'certModal'].forEach(id => {
    document.getElementById(id).addEventListener('click', function(e) {
      if (e.target === this) this.style.display = 'none';
    });
  });
};

/* ================= RENDER COURSES WITH PROGRESSBAR.JS ================= */
function renderCourses(list) {
  const container = document.getElementById('courses-container');
  const toRender = list || courses;

  container.innerHTML = toRender.map((course, i) => {
    const pct = Math.round((course.completed / course.lessons) * 100);
    const done = course.completed >= course.lessons;

    return `
      <div class="course-card" style="animation-delay:${i * 0.06}s">
        <i class="fa-solid fa-trash delete-btn" onclick="deleteCourse(${course.id})"></i>
        <div class="course-icon-wrap">
          <i class="fa-solid ${course.icon}"></i>
        </div>
        <div class="course-title">${course.title}</div>
        <div class="course-meta">${course.completed} / ${course.lessons} LESSONS</div>
        <div class="progress-bg">
          <div id="progress-${course.id}" class="progress-js" style="height:5px;"></div>
        </div>
        <div class="progress-txt">
          <span>${pct}% complete</span>
          <span>${done ? '✓ DONE' : 'In Progress'}</span>
        </div>
        <button class="btn-complete ${done ? 'btn-done' : ''}"
          ${done ? '' : `onclick="completeLesson(${course.id})"`}>
          <span>${done ? '✓ COMPLETED' : 'Complete Lesson'}</span>
        </button>
      </div>
    `;
  }).join('') || `<div style="color:var(--muted);font-size:14px;padding:30px;text-align:center;letter-spacing:1px;">
      NO COURSES FOUND
    </div>`;

  
  toRender.forEach(course => {
    const container = document.getElementById(`progress-${course.id}`);
    if (!container) return;

   
    if (!container.bar) {
      container.bar = new ProgressBar.Line(container, {
        strokeWidth: 4,
        easing: 'easeInOut',
        duration: 800,
        color: '#00fff7',
        trailColor: 'rgba(255,255,255,0.06)',
        trailWidth: 4,
        svgStyle: { width: '100%', height: '100%' }
      });
    }

    
    container.bar.animate(course.completed / course.lessons);
  });
}