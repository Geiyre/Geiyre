{
  // The language box. The texts stand in the page: English as it is, Norwegian in data-no, Somali in data-so.
  const els = [...document.querySelectorAll('[data-so]')],
    box = document.getElementById('lang'),
    KEY = 'geiyre-lang';
  els.forEach(e => (e.dataset.en = e.textContent));
  const set = l => {
    els.forEach(e => (e.textContent = e.dataset[l]));
    document.documentElement.lang = l;
    box.value = l;
    langbox(box);
  };
  box.onchange = () => {
    set(box.value);
    try {
      localStorage.setItem(KEY, box.value);
    } catch (e) {}
  };
  let saved;
  try {
    saved = localStorage.getItem(KEY);
  } catch (e) {}
  set(saved === 'no' || saved === 'so' ? saved : 'en');

  const links = [...document.querySelectorAll('nav a')],
    views = [...document.querySelectorAll('.view')];
  const show = move => {
    const h = location.hash.slice(1),
      v = h.startsWith('news-') ? 'news' : views.some(e => e.dataset.v === h) ? h : 'home';
    views.forEach(e => (e.hidden = e.dataset.v !== v));
    document.documentElement.dataset.page = v;
    links.forEach(a =>
      a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'),
    );
    if (move) scrollTo({ top: 0, behavior: 'instant' });
    slide();
  };
  const ind = document.getElementById('ind'),
    slide = () => {
      const a = document.querySelector('nav a[aria-current]');
      if (!a) return;
      ind.style.width = a.offsetWidth + 'px';
      ind.style.height = a.offsetHeight + 'px';
      ind.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop}px)`;
    };
  const navSize = new ResizeObserver(slide);
  links.forEach(a => navSize.observe(a));
  const mb = document.getElementById('mb'),
    nv = document.getElementById('nav'),
    side = o => {
      nv.classList.toggle('open', o);
      mb.setAttribute('aria-expanded', o);
      if (o) slide();
    };
  mb.onclick = () => side(!nv.classList.contains('open'));
  links.forEach(a => a.addEventListener('click', () => side(false)));
  box.parentElement.addEventListener('click', () => side(false));
  document.addEventListener('click', e => {
    if (!e.target.closest('header')) side(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nv.classList.contains('open')) {
      side(false);
      mb.focus();
    }
  });
  addEventListener('hashchange', () => show(true));
  show();
}
