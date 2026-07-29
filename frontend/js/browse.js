/* Browse page logic — category chips, search, grid */
let ALL_COURSES = [];
let activeCat = new URLSearchParams(window.location.search).get('cat') || 'all';

function renderGrid() {
  const q = document.getElementById('search-input').value.trim().toLowerCase();
  let list = ALL_COURSES;

  if (activeCat !== 'all') list = list.filter(c => c.category === activeCat);
  if (q) list = list.filter(c =>
    c.title.toLowerCase().includes(q) ||
    c.instructor.toLowerCase().includes(q) ||
    c.short.toLowerCase().includes(q)
  );

  const grid = document.getElementById('course-grid');
  grid.innerHTML = list.length
    ? list.map(courseCard).join('')
    : '<p class="skeleton">No classes match that search yet. Try another term or category.</p>';
  grid.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
}

function renderChips(categories) {
  const rail = document.getElementById('cat-rail');
  const chips = [{ id: 'all', name: 'All classes' }, ...categories];
  rail.innerHTML = chips.map(c =>
    `<button class="cat-chip ${c.id === activeCat ? 'active' : ''}" data-cat="${c.id}">${c.name}</button>`
  ).join('');
  rail.querySelectorAll('.cat-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat;
      const url = new URL(window.location);
      activeCat === 'all' ? url.searchParams.delete('cat') : url.searchParams.set('cat', activeCat);
      history.replaceState(null, '', url);
      rail.querySelectorAll('.cat-chip').forEach(b => b.classList.toggle('active', b === btn));
      renderGrid();
    });
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  renderChrome('browse');
  try {
    const [{ categories }, { courses }] = await Promise.all([api('/categories'), api('/courses')]);
    ALL_COURSES = courses;
    renderChips(categories);
    renderGrid();
  } catch (err) {
    document.getElementById('course-grid').innerHTML =
      `<p class="skeleton">Could not load classes — is the API running? (${err.message})</p>`;
  }
  document.getElementById('search-input').addEventListener('input', renderGrid);
});
