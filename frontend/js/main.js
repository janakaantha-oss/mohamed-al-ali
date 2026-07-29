/* Home page logic */
document.addEventListener('DOMContentLoaded', async () => {
  renderChrome('home');

  try {
    const [{ categories }, { courses }] = await Promise.all([
      api('/categories'),
      api('/courses?featured=1')
    ]);

    document.getElementById('cat-grid').innerHTML = categories.map(cat => `
      <a class="cat-card reveal" href="/browse?cat=${cat.id}">
        <h3>${cat.name}</h3>
        <p>${cat.tagline}</p>
        <span class="count">${cat.courseCount} ${cat.courseCount === 1 ? 'class' : 'classes'}</span>
      </a>`).join('');

    document.getElementById('featured-grid').innerHTML = courses.map(courseCard).join('');
  } catch (err) {
    document.getElementById('featured-grid').innerHTML =
      `<p class="skeleton">Could not load classes — is the API running? (${err.message})</p>`;
  }

  // Re-observe newly injected reveal elements
  renderChrome._done || document.querySelectorAll('.reveal:not(.in)').forEach(el => {
    new IntersectionObserver((entries, io) => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.1 }).observe(el);
  });
});
