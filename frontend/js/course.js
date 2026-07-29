/* Course detail page logic */
document.addEventListener('DOMContentLoaded', async () => {
  renderChrome('browse');
  const id = new URLSearchParams(window.location.search).get('id');
  const root = document.getElementById('course-root');

  if (!id) { window.location.href = '/browse'; return; }

  try {
    const { course: c, related } = await api(`/courses/${id}`);
    document.title = `${c.title} — Mohamed Al Ali Academy`;

    root.innerHTML = `
      <section class="course-hero">
        <div class="container course-hero-grid">
          <div>
            <p class="crumbs"><a href="/browse">Classes</a> / <a href="/browse?cat=${c.category}">${c.category.replace('-', ' ')}</a></p>
            <p class="seam">${c.flagship ? 'Flagship class' : 'Class'}</p>
            <h1>${c.title}</h1>
            <p class="lead">${c.short}</p>
            <div class="stat-row">
              <span><strong>★ ${c.rating}</strong> rating</span>
              <span><strong>${c.lessonsCount}</strong> lessons</span>
              <span><strong>${c.duration}</strong> total</span>
              <span><strong>${c.students.toLocaleString()}</strong> students</span>
              <span><strong>${c.level}</strong></span>
            </div>
            <p class="lead" style="max-width:64ch">${c.description}</p>

            <h2 class="mt-4" style="margin-bottom:20px">Class lessons</h2>
            <div class="lesson-list">
              ${c.lessons.map(l => `
                <div class="lesson">
                  <span class="num">${String(l.n).padStart(2, '0')}</span>
                  <span class="l-title">${l.title}</span>
                  <span class="l-dur">${l.duration}</span>
                  ${l.free ? '<span class="free-tag">Free preview</span>' : '<span class="lock" title="Members only">🔒</span>'}
                </div>`).join('')}
            </div>

            <h2 class="mt-4" style="margin-bottom:20px">Your instructor</h2>
            <div class="instructor-box reveal in">
              <div class="avatar">${initials(c.instructor)}</div>
              <div>
                <h3>${c.instructor}</h3>
                <p style="color:var(--brass);font-size:.82rem;letter-spacing:.12em;text-transform:uppercase;margin:4px 0 10px">${c.instructorTitle}</p>
                <p style="color:var(--ivory-dim);font-size:.94rem">${c.bio}</p>
              </div>
            </div>
          </div>

          <aside>
            <div class="trailer">
              <div class="trailer-screen" onclick="alert('Trailer playback will be connected to your video host (e.g. Vimeo/Mux/YouTube unlisted).')">
                <span class="play-ring" style="width:72px;height:72px;font-size:1.4rem">▶</span>
              </div>
              <div class="trailer-body">
                <a class="btn btn-gold btn-block btn-lg" href="/pricing">Get full access</a>
                <a class="btn btn-ghost btn-block" href="/signup">Watch free previews</a>
                <p class="note">All-access membership includes this class, its workbook, and every other class in the library.</p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      ${related.length ? `
      <section class="section section-alt">
        <div class="container">
          <div class="section-head">
            <div><p class="seam">Keep learning</p><h2>Related classes</h2></div>
          </div>
          <div class="course-grid">${related.map(courseCard).join('')}</div>
        </div>
      </section>` : ''}
    `;
    root.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
  } catch (err) {
    root.innerHTML = `<p class="skeleton" style="padding:120px 0">Class not found. <a href="/browse" style="color:var(--brass)">Browse all classes</a></p>`;
  }
});
