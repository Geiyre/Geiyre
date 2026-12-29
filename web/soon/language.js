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
}
