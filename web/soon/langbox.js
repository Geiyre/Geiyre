// The language box, on the "coming soon" page and the full website: a small list that opens right under the box. Phones
// open a <select> as a window of their own. The <select> is still there, hidden: it holds the languages and the choice,
// and tells language.js with "change". The same as in RaadRaac.
function langbox(select) {
  const wrap = select.parentElement;
  let button = wrap.querySelector('button'),
    list = wrap.querySelector('[role=menu]');
  const items = () => [...list.children],
    open = yes => {
      list.hidden = !yes;
      button.setAttribute('aria-expanded', yes);
      if (yes) (list.querySelector('[aria-checked=true]') || list.firstElementChild).focus();
    };
  if (!button) {
    button = Object.assign(document.createElement('button'), { type: 'button' });
    button.setAttribute('aria-haspopup', 'menu');
    list = document.createElement('div');
    list.setAttribute('role', 'menu');
    wrap.append(button, list);
    open(false);
    button.onclick = () => open(list.hidden);
    list.onclick = e => {
      const x = e.target.closest('[data-code]');
      if (!x) return;
      open(false);
      button.focus();
      if (x.dataset.code === select.value) return;
      select.value = x.dataset.code;
      select.dispatchEvent(new Event('change'));
    };
    wrap.onkeydown = e => {
      const at = items().indexOf(document.activeElement),
        step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (e.key === 'Escape' && !list.hidden) {
        open(false);
        button.focus();
      } else if (step) {
        e.preventDefault();
        if (list.hidden) open(true);
        else
          items()
            .at((at + step) % items().length)
            .focus();
      }
    };
    // A touch or a tab outside closes it
    document.addEventListener('pointerdown', e => wrap.contains(e.target) || open(false));
    wrap.addEventListener('focusout', e => e.relatedTarget && !wrap.contains(e.relatedTarget) && open(false));
  }
  const now = select.selectedOptions[0];
  button.textContent = now.text;
  button.setAttribute('aria-label', `${select.getAttribute('aria-label')}: ${now.dataset.name}`);
  // Drawn again only when something is new, so that an open list stays open
  const key = select.value + select.options.length;
  if (list.dataset.key === key) return;
  list.dataset.key = key;
  list.replaceChildren(
    ...[...select.options].map(o => {
      const x = Object.assign(document.createElement('button'), {
        type: 'button',
        textContent: o.text,
        lang: o.value,
        tabIndex: -1,
      });
      x.dataset.code = o.value;
      x.setAttribute('role', 'menuitemradio');
      x.setAttribute('aria-label', o.dataset.name);
      x.setAttribute('aria-checked', o.selected);
      return x;
    }),
  );
}
