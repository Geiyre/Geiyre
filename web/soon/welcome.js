{
  // Typed welcome, rocks that move with scroll and pointer, and the sign-up. Each sign-up reaches the owner by email.
  const L = () => document.documentElement.lang,
    rm = matchMedia('(prefers-reduced-motion:reduce)');
  // The words stand in content/texts/coming-soon.txt, and come here through the page
  const { en, no, so } = document.querySelector('.vh').dataset,
    WD = { en: [en, no, so], no: [no, en, so], so: [so, en, no] },
    wd = document.getElementById('wd'),
    ca = document.getElementById('ca'),
    t0 = performance.now();
  const type = () => {
    const w = WD[L()] || WD.en;
    if (rm.matches) {
      wd.textContent = w[0];
      ca.style.opacity = 0;
      return;
    }
    const len = w.reduce(
      (s, x, i) => s + 2.8 + x.length * 0.07 + 0.25 + w[(i + 1) % w.length].length * 0.1,
      0,
    );
    let p = ((performance.now() - t0) / 1000) % len,
      x = '',
      b = 1;
    for (let i = 0; i < w.length; i++) {
      const a = w[i],
        n = w[(i + 1) % w.length];
      if (p < 2.8) {
        x = a;
        b = p % 1.1 < 0.55 ? 1 : 0;
        break;
      }
      p -= 2.8;
      if (p < a.length * 0.07) {
        x = a.slice(0, a.length - 1 - Math.floor(p / 0.07));
        break;
      }
      p -= a.length * 0.07;
      if (p < 0.25) break;
      p -= 0.25;
      if (p < n.length * 0.1) {
        x = n.slice(0, 1 + Math.floor(p / 0.1));
        break;
      }
      p -= n.length * 0.1;
    }
    if (wd.textContent !== x) wd.textContent = x;
    ca.style.opacity = b;
  };
  setInterval(() => {
    if (!document.hidden) type();
  }, 50);
  type();
  const rk = [...document.querySelectorAll('.rk')],
    V = [
      [-0.16, 10],
      [-0.34, -16],
      [-0.55, -26],
    ];
  let mx = 0,
    my = 0,
    ex = 0,
    ey = 0,
    raf = 0;
  const mv = () => {
      raf = 0;
      if (rm.matches) {
        rk.forEach(e => (e.style.transform = ''));
        return;
      }
      ex += (mx - ex) * 0.07;
      ey += (my - ey) * 0.07;
      const y = Math.min(scrollY, innerHeight * 1.2);
      rk.forEach(
        (e, i) =>
          (e.style.transform = `translate3d(${ex * V[i][1]}px,${y * V[i][0] + ey * V[i][1] * 0.6}px,0)`),
      );
      if (Math.abs(mx - ex) + Math.abs(my - ey) > 0.004) go();
    },
    go = () => {
      if (!raf) raf = requestAnimationFrame(mv);
    };
  addEventListener('scroll', go, { passive: true });
  addEventListener(
    'pointermove',
    e => {
      if (e.pointerType === 'mouse') {
        mx = (e.clientX / innerWidth) * 2 - 1;
        my = (e.clientY / innerHeight) * 2 - 1;
        go();
      }
    },
    { passive: true },
  );
  rm.addEventListener('change', go);
  const T = {
    en: [
      'Enter a valid email address.',
      'Tick the box to join the list.',
      'Sending …',
      'That did not work. Please try again shortly.',
    ],
    no: [
      'Skriv en gyldig e-postadresse.',
      'Kryss av for å bli med på listen.',
      'Sender …',
      'Det gikk ikke. Prøv igjen om litt.',
    ],
    so: [
      'Qor iimayl sax ah.',
      'Calaamadee sanduuqa si aad liiska ugu biirto.',
      'Waa la dirayaa …',
      'Ma shaqayn. Fadlan mar kale isku day.',
    ],
  };
  const f = document.getElementById('s'),
    m = document.getElementById('s-mail'),
    k = document.getElementById('s-ok'),
    b = document.getElementById('s-send'),
    o = document.getElementById('s-msg'),
    say = (i, bad) => {
      o.textContent = i < 0 ? '' : (T[L()] || T.en)[i];
      o.className = bad ? 'bad' : '';
    };
  f.onsubmit = async e => {
    e.preventDefault();
    if (!m.value.trim() || !m.checkValidity()) {
      say(0, 1);
      m.focus();
      return;
    }
    if (!k.checked) {
      say(1, 1);
      k.focus();
      return;
    }
    const d = new FormData(f);
    d.set('name', 'Påmelding (interessert)');
    d.set(
      'message',
      'Ny påmelding fra «kommer snart»-siden.\nDenne personen vil ha beskjed når geiyre.com åpner.\nSpråk: ' +
        ({ no: 'norsk', so: 'somali' }[L()] || 'engelsk'),
    );
    b.disabled = true;
    say(2);
    try {
      const r = await fetch('/api/contact', {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: d,
        }),
        j = await r.json();
      if (!r.ok || !j.success) throw 0;
      f.reset();
      say(-1);
      f.hidden = true;
      const z = document.getElementById('s-done');
      z.hidden = false;
      z.focus({ preventScroll: true });
    } catch (x) {
      say(3, 1);
    }
    b.disabled = false;
  };
}
