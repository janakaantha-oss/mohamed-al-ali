/* Course detail page — video player, lesson gating, progress tracking */
let COURSE = null;
let VIEWER = { loggedIn: false, hasPlan: false, completedLessons: [] };

function lessonRow(l) {
  const done = VIEWER.completedLessons.includes(l.n);
  const playable = l.unlocked && l.hasVideo;
  return `
    <div class="lesson ${playable ? 'lesson-playable' : ''} ${done ? 'lesson-done' : ''}" data-n="${l.n}">
      <span class="num">${done ? '✓' : String(l.n).padStart(2, '0')}</span>
      <span class="l-title">${l.title}</span>
      <span class="l-dur">${l.duration}</span>
      ${l.free ? '<span class="free-tag">Free preview</span>' : ''}
      ${!l.unlocked ? '<span class="lock" title="Members only">🔒</span>'
        : (l.hasVideo ? '<span class="l-play">▶</span>' : '<span class="lock" title="Video coming soon">•••</span>')}
    </div>`;
}

function progressBar() {
  if (!VIEWER.loggedIn) return '';
  const done = VIEWER.completedLessons.length;
  const pct = Math.round((done / COURSE.lessonsCount) * 100);
  return `
    <div class="progress-wrap">
      <div class="progress-head">
        <span>Your progress</span>
        <span>${done} of ${COURSE.lessonsCount} lessons · ${pct}%</span>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
    </div>`;
}

function attachLessonHandlers() {
  document.querySelectorAll('.lesson-playable').forEach(el => {
    el.addEventListener('click', () => playLesson(Number(el.dataset.n)));
  });
}

function refreshLessons() {
  document.getElementById('lesson-list').innerHTML = COURSE.lessons.map(lessonRow).join('');
  document.getElementById('progress-slot').innerHTML = progressBar();
  attachLessonHandlers();
}

function playLesson(n) {
  const l = COURSE.lessons.find(x => x.n === n);
  if (!l || !l.unlocked || !l.embed) return;

  document.getElementById('player-screen').innerHTML =
    `<iframe src="${l.embed}" title="${l.title}" frameborder="0"
      allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen></iframe>`;

  document.getElementById('player-title').textContent = `${String(l.n).padStart(2, '0')} · ${l.title}`;

  const btnSlot = document.getElementById('complete-slot');
  if (VIEWER.loggedIn) {
    const done = VIEWER.completedLessons.includes(n);
    btnSlot.innerHTML = done
      ? `<button class="btn btn-ghost btn-block" disabled>✓ Lesson completed</button>`
      : `<button class="btn btn-gold btn-block" id="mark-complete">Mark as complete</button>`;
    const btn = document.getElementById('mark-complete');
    if (btn) btn.addEventListener('click', () => markComplete(n));
  } else {
    btnSlot.innerHTML = `<a class="btn btn-ghost btn-block" href="/login">Log in to track progress</a>`;
  }

  document.querySelector('.player-card').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function markComplete(n) {
  try {
    await api('/progress', {
      method: 'POST',
      body: JSON.stringify({ courseId: COURSE.id, lessonN: n })
    });
    if (!VIEWER.completedLessons.includes(n)) VIEWER.completedLessons.push(n);
    refreshLessons();
    document.getElementById('complete-slot').innerHTML =
      `<button class="btn btn-ghost btn-block" disabled>✓ Lesson completed</button>`;
  } catch (err) {
    alert(err.message);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  renderChrome('browse');
  const id = new URLSearchParams(window.location.search).get('id');
  const root = document.getElementById('course-root');
  if (!id) { window.location.href = '/browse'; return; }

  try {
    const data = await api(`/courses/${id}`);
    COURSE = data.course;
    VIEWER = data.viewer;
    const related = data.related;
    document.title = `${COURSE.title} — Mohamed Al Ali Academy`;

    root.innerHTML = `
      <section class="course-hero">
        <div class="container course-hero-grid">
          <div>
            <p class="crumbs"><a href="/browse">Classes</a> / <a href="/browse?cat=${COURSE.category}">${COURSE.category.replace('-', ' ')}</a></p>
            <p class="seam">${COURSE.flagship ? 'Flagship class' : 'Class'}</p>
            <h1>${COURSE.title}</h1>
            <p class="lead">${COURSE.short}</p>
            <div class="stat-row">
              <span><strong>★ ${COURSE.rating}</strong> rating</span>
              <span><strong>${COURSE.lessonsCount}</strong> lessons</span>
              <span><strong>${COURSE.duration}</strong> total</span>
              <span><strong>${COURSE.students.toLocaleString()}</strong> students</span>
              <span><strong>${COURSE.level}</strong></span>
            </div>
            <p class="lead" style="max-width:64ch">${COURSE.description}</p>

            <div id="progress-slot"></div>

            <h2 class="mt-4" style="margin-bottom:8px">Class lessons</h2>
            <p class="muted-line">${VIEWER.hasPlan
              ? 'All lessons unlocked — click any lesson to play.'
              : 'Free previews play now. Membership unlocks every lesson.'}</p>
            <div class="lesson-list" id="lesson-list"></div>

            <h2 class="mt-4" style="margin-bottom:20px">Your instructor</h2>
            <div class="instructor-box">
              <div class="avatar">${initials(COURSE.instructor)}</div>
              <div>
                <h3>${COURSE.instructor}</h3>
                <p style="color:var(--brass);font-size:.82rem;letter-spacing:.12em;text-transform:uppercase;margin:4px 0 10px">${COURSE.instructorTitle}</p>
                <p style="color:var(--ivory-dim);font-size:.94rem">${COURSE.bio}</p>
              </div>
            </div>
          </div>

          <aside>
            <div class="trailer player-card">
              <div class="trailer-screen" id="player-screen">
                ${COURSE.trailerEmbed
                  ? `<iframe src="${COURSE.trailerEmbed}" title="Class trailer" frameborder="0"
                       allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
                  : `<span class="play-ring" style="width:72px;height:72px;font-size:1.4rem">▶</span>`}
              </div>
              <div class="trailer-body">
                <p class="player-title" id="player-title">${COURSE.trailerEmbed ? 'Class trailer' : 'Trailer coming soon'}</p>
                <div id="complete-slot"></div>
                ${VIEWER.hasPlan
                  ? `<p class="note">You have full access to this class.</p>`
                  : `<a class="btn btn-gold btn-block btn-lg" href="/pricing">Get full access</a>
                     ${VIEWER.loggedIn ? '' : '<a class="btn btn-ghost btn-block" href="/signup">Create free account</a>'}
                     <p class="note">Membership unlocks every lesson, workbook and future class.</p>`}
              </div>
            </div>
          </aside>
        </div>
      </section>

      ${related.length ? `
      <section class="section section-alt">
        <div class="container">
          <div class="section-head"><div><p class="seam">Keep learning</p><h2>Related classes</h2></div></div>
          <div class="course-grid">${related.map(courseCard).join('')}</div>
        </div>
      </section>` : ''}
    `;

    refreshLessons();
    root.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
  } catch (err) {
    root.innerHTML = `<p class="skeleton" style="padding:120px 0">Class not found. <a href="/browse" style="color:var(--brass)">Browse all classes</a></p>`;
  }
});
