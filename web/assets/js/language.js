{
  const els = [...document.querySelectorAll('[data-so]')],
    bs = [...document.querySelectorAll('#lang button')];
  els.forEach(e => (e.dataset.en = e.textContent));
  const set = l => {
    els.forEach(e => (e.textContent = e.dataset[l]));
    document.documentElement.lang = l;
    bs.forEach(b => b.setAttribute('aria-pressed', b.lang === l));
    try {
      localStorage.setItem('geiyre-lang', l);
    } catch (e) {}
  };
  bs.forEach(b => (b.onclick = () => set(b.lang)));
  let s;
  try {
    s = localStorage.getItem('geiyre-lang');
  } catch (e) {}
  if (s === 'so' || s === 'no') set(s);
  const lb = document.getElementById('lgb'),
    lm = document.getElementById('lang');
  const openMenu = o => {
    lm.hidden = !o;
    lb.setAttribute('aria-expanded', o);
  };
  const mark = () => {
    const b = bs.find(b => b.lang === document.documentElement.lang);
    lb.replaceChildren(b.querySelector('svg').cloneNode(true), b.textContent);
    lb.setAttribute('aria-label', 'Language: ' + b.textContent);
  };
  lb.onclick = () => openMenu(lm.hidden);
  bs.forEach(b =>
    b.addEventListener('click', () => {
      mark();
      openMenu(false);
      lb.focus();
    }),
  );
  document.addEventListener('click', e => {
    if (!e.target.closest('.lg')) openMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !lm.hidden) {
      openMenu(false);
      lb.focus();
    }
  });
  mark();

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
      if (o) {
        openMenu(false);
        slide();
      }
    };
  mb.onclick = () => side(!nv.classList.contains('open'));
  links.forEach(a => a.addEventListener('click', () => side(false)));
  lb.addEventListener('click', () => side(false));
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
