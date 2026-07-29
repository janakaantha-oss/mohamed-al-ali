/* ============================================================
   api.js — shared API client, auth state, nav/footer, helpers
   ============================================================ */

const API_BASE = window.location.origin.includes('file://') ? 'http://localhost:3000' : '';

async function api(path, options = {}) {
  const token = localStorage.getItem('maa_token');
  const res = await fetch(`${API_BASE}/api${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

const Auth = {
  get user() {
    try { return JSON.parse(localStorage.getItem('maa_user')); } catch { return null; }
  },
  save(token, user) {
    localStorage.setItem('maa_token', token);
    localStorage.setItem('maa_user', JSON.stringify(user));
  },
  logout() {
    localStorage.removeItem('maa_token');
    localStorage.removeItem('maa_user');
    window.location.href = '/';
  }
};

/* ---------- Shared nav + footer ---------- */
function renderChrome(active = '') {
  const user = Auth.user;
  const navEl = document.getElementById('site-nav');
  if (navEl) {
    navEl.innerHTML = `
      <div class="container nav-inner">
        <a class="brand" href="/">
          <span class="brand-name">Mohamed <em>Al Ali</em></span>
          <span class="brand-sub">Academy</span>
        </a>
        <nav class="nav-links" id="nav-links">
          <a href="/browse" class="${active === 'browse' ? 'active' : ''}">Browse Classes</a>
          ${user ? `<a href="/my-classes" class="${active === 'my-classes' ? 'active' : ''}">My Classes</a>` : ''}
          <a href="/pricing" class="${active === 'pricing' ? 'active' : ''}">Membership</a>
          <a href="/about" class="${active === 'about' ? 'active' : ''}">About</a>
          <a href="/contact" class="${active === 'contact' ? 'active' : ''}">Contact</a>
        </nav>
        <div class="nav-actions">
          ${user
            ? `<span style="color:var(--ivory-dim);font-size:.9rem">Ahlan, ${user.name.split(' ')[0]}</span>
               <button class="btn btn-ghost btn-sm" onclick="Auth.logout()">Sign out</button>`
            : `<a class="btn btn-ghost btn-sm" href="/login">Log in</a>
               <a class="btn btn-gold btn-sm" href="/signup">Get started</a>`}
          <button class="nav-toggle" id="nav-toggle" aria-label="Open menu">☰</button>
        </div>
      </div>`;
    document.getElementById('nav-toggle').addEventListener('click', () => {
      document.getElementById('nav-links').classList.toggle('open');
    });
  }

  const footEl = document.getElementById('site-footer');
  if (footEl) {
    footEl.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <span class="brand-name">Mohamed <em>Al Ali</em></span>
            <p class="about-text">World-class instruction from the region's most accomplished minds. Learn business, craft and discipline — anywhere, at your pace.</p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              <li><a href="/browse">All classes</a></li>
              <li><a href="/browse?cat=business">Business & Leadership</a></li>
              <li><a href="/browse?cat=entrepreneurship">Entrepreneurship</a></li>
              <li><a href="/pricing">Membership</a></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><a href="/about">About the academy</a></li>
              <li><a href="/contact">Contact us</a></li>
              <li><a href="/signup">Create account</a></li>
            </ul>
          </div>
          <div>
            <h4>Support</h4>
            <ul>
              <li><a href="/contact">Help centre</a></li>
              <li><a href="#">Terms of service</a></li>
              <li><a href="#">Privacy policy</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} Mohamed Al Ali Academy. All rights reserved.</span>
          <span>Dubai, United Arab Emirates</span>
        </div>
      </div>`;
  }

  // Scroll reveal
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
}

/* ---------- Shared render helpers ---------- */
function initials(name) {
  return name.split(' ').map(w => w[0]).slice(0, 2).join('');
}

function courseCard(c) {
  return `
    <a class="course-card reveal" href="/course?id=${c.id}">
      <div class="course-cover">
        <span class="initials">${initials(c.instructor)}</span>
        ${c.flagship ? '<span class="badge">Flagship</span>' : ''}
        <div class="play"><span class="play-ring">▶</span></div>
      </div>
      <div class="course-body">
        <span class="course-cat">${c.category.replace('-', ' ')}</span>
        <span class="course-title">${c.title}</span>
        <span class="course-instructor">${c.instructor} · ${c.instructorTitle}</span>
        <span class="course-short">${c.short}</span>
        <div class="course-meta">
          <span><span class="star">★</span> ${c.rating}</span>
          <span>${c.lessonsCount} lessons</span>
          <span>${c.duration}</span>
        </div>
      </div>
    </a>`;
}
