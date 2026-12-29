{
  const els = [...document.querySelectorAll('[data-so]')],
    bs = [...document.querySelectorAll('#lang button')];
  els.forEach(e => (e.dataset.en = e.textContent));
  const set = l => {
    els.forEach(e => (e.textContent = e.dataset[l]));
    document.documentElement.lang = l;
    bs.forEach(b => b.setAttribute('aria-pressed', b.lang === l));
  };
  bs.forEach(b => (b.onclick = () => set(b.lang)));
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
}
