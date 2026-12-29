{
  // News: news.json is made from the text files in posts/ by tools/build_news.py, which escapes the text.
  const box = document.getElementById('news'),
    list = document.getElementById('nl'),
    art = document.getElementById('np');
  const N = {
    en: {
      none: 'The first news item is coming soon.',
      back: 'All news',
      err: 'The news could not be loaded. Please reload the page.',
    },
    no: {
      none: 'Den første nyheten kommer snart.',
      back: 'Alle nyheter',
      err: 'Nyhetene kunne ikke lastes. Last siden på nytt.',
    },
    so: {
      none: 'Warka ugu horreeya dhowaan ayuu imanayaa.',
      back: 'Dhammaan wararka',
      err: 'Wararka lama soo rari karin. Fadlan bogga dib u cusboonaysii.',
    },
  };
  const MON = {
    en: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
    no: [
      'januar',
      'februar',
      'mars',
      'april',
      'mai',
      'juni',
      'juli',
      'august',
      'september',
      'oktober',
      'november',
      'desember',
    ],
    so: [
      'Janaayo',
      'Febraayo',
      'Maarso',
      'Abriil',
      'Maajo',
      'Juun',
      'Luulyo',
      'Agoosto',
      'Sebtembar',
      'Oktoobar',
      'Nofembar',
      'Disembar',
    ],
  };
  const el = (t, x, c) => {
    const e = document.createElement(t);
    if (x) e.textContent = x;
    if (c) e.className = c;
    return e;
  };
  const lang = () => document.documentElement.lang;
  const pick = p => {
    const k = [lang(), 'any', 'en', 'no', 'so'].find(k => p.text[k]);
    return { k, ...p.text[k] };
  };
  const day = d => {
    const e = el('time');
    const [y, m, n] = d.split('-').map(Number);
    e.dateTime = d;
    e.textContent = lang() === 'no' ? `${n}. ${MON.no[m - 1]} ${y}` : `${n} ${MON[lang()][m - 1]} ${y}`;
    return e;
  };
  let posts = null,
    bad = false;
  const card = p => {
    const t = pick(p),
      a = el('a');
    a.href = '#news-' + p.id;
    if (p.date) a.append(day(p.date));
    a.append(el('h3', t.title), el('p', t.intro));
    return a;
  };
  const draw = () => {
    const L = N[lang()],
      hn = document.getElementById('hn');
    if (posts || bad)
      hn.replaceChildren(
        ...(posts && posts.length ? posts.slice(0, 2).map(card) : [el('p', bad ? L.err : L.none, 'none')]),
      );
    const p = posts && posts.find(p => '#news-' + p.id === location.hash);
    box.toggleAttribute('data-open', !!p);
    list.hidden = !!p;
    art.hidden = !p;
    if (p) {
      const t = pick(p),
        b = el('a', '← ' + L.back, 'back'),
        h = el('h2', t.title),
        c = el('div', '', 't');
      b.href = '#news';
      if (t.k !== 'any') {
        h.lang = c.lang = t.k;
      }
      c.innerHTML = t.html;
      art.replaceChildren(b, ...(p.date ? [day(p.date)] : []), h, c);
      return;
    }
    if (bad || (posts && !posts.length)) {
      list.replaceChildren(el('p', bad ? L.err : L.none, 'none'));
      return;
    }
    if (posts)
      list.replaceChildren(
        ...posts.map(p => {
          const t = pick(p),
            a = el('a');
          a.href = '#news-' + p.id;
          if (p.date) a.append(day(p.date));
          a.append(el('h3', t.title), el('p', t.intro));
          return a;
        }),
      );
  };
  new MutationObserver(draw).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  });
  addEventListener('hashchange', draw);
  fetch('/assets/data/news.json', { cache: 'no-cache' })
    .then(r => {
      if (!r.ok) throw 0;
      return r.json();
    })
    .then(j => (posts = j))
    .catch(() => (bad = true))
    .then(draw);
}
